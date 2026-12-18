"""Stamp or check the identical PennyPing header on first-party HTML pages."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHELL = (ROOT / "analysis/site/pennyping-header.html").read_text().strip()
CSS = '<link rel="stylesheet" href="/pennyping-header.css">'
STAMP = re.compile(r"<!-- pennyping-shell:start -->.*?<!-- pennyping-shell:end -->", re.S)
HEADER = re.compile(r"<header\b[^>]*>.*?</header>", re.S)
NAV = re.compile(r"<nav\b[^>]*>(.*?)</nav>", re.S)
SKIP = re.compile(r'<a\b[^>]*class="(?:skip-link|skip)"[^>]*href="#main"[^>]*>[^<]*</a>')
REDIRECT = re.compile(r'http-equiv=["\x27]refresh["\x27]', re.I)
BODY = re.compile(r"<body\b[^>]*>", re.I)
MAIN = re.compile(r"<main\b[^>]*>", re.I)

def output(html, relative):
    if STAMP.search(html):
        html = STAMP.sub(lambda _: SHELL, html, count=1)
    else:
        original = HEADER.search(html)
        if not original:
            raise ValueError(f"{relative}: no header to replace")
        prior = original.group()
        # DPC and the report explorer keep their existing live organization
        # selectors and logic in a separate, page-specific control strip.
        if "organization-bar" in prior:
            scoped = re.sub(r"\bheader(?=\s|,|\{|\.)", ".pp-dataset-controls", html[:original.start()])
            original_start = len(scoped)
            html = scoped + prior + html[original.end():]
            stripped = re.sub(r'<a class="brand"[^>]*>.*?</a>', '', prior, count=1, flags=re.S)
            local = re.sub(r"<header\b[^>]*>(.*)</header>", r'<div class="pp-dataset-controls" role="region" aria-label="Report options">\1</div>', stripped, flags=re.S)
            html = html[:original_start] + SHELL + local + html[original_start+len(prior):]
        else:
            nav = NAV.search(prior)
            if relative in ("budget/index.html","public-safety/index.html") and nav:
                local = '<nav class="pp-page-links" aria-label="On this page">'+nav[1]+'</nav>'
            elif relative == "spending-review/index.html":
                local = '<div class="pp-page-links"><span class="review-label">Working analysis</span></div>'
            elif relative.startswith("spending-review/"):
                local = '<nav class="pp-page-links" aria-label="On this page"><a href="./">Findings overview</a></nav>'
            else:
                local = ""
            html = html[:original.start()] + SHELL + local + html[original.end():]
        html = SKIP.sub("", html, count=1)
    if not MAIN.search(html):
        raise ValueError(f"{relative}: no main content for skip link")
    if not re.search(r'\bid=["\x27]main["\x27]', MAIN.search(html)[0]):
        m = MAIN.search(html)
        found = re.search(r'\bid="([^"]+)"',m[0])
        if found:
            # Preserve local anchor/JavaScript IDs.
            if '<span id="main" tabindex="-1"></span>' not in html:
                pos = m.start()
                html = html[:pos] + '<span id="main" tabindex="-1"></span>' + html[pos:]
        else:
            html = html[:m.start()] + m[0][:-1]+' id="main" tabindex="-1">' + html[m.end():]
    elif "tabindex=" not in MAIN.search(html)[0]:
        m = MAIN.search(html)
        html = html[:m.start()]+m[0][:-1]+' tabindex="-1">'+html[m.end():]
    if CSS not in html:
        if "</head>" in html:
            html = html.replace("</head>", CSS+"</head>", 1)
        else:
            body = BODY.search(html)
            if body:
                html = html[:body.start()] + CSS + html[body.start():]
            else:
                before_style = html.find("<style")
                if before_style < 0:
                    raise ValueError(f"{relative}: missing place for CSS")
                html = html[:before_style] + CSS + html[before_style:]
    return html

def site_pages(docs):
    for path in sorted(docs.rglob("*.html")):
        relative = path.relative_to(docs)
        if "previews" in relative.parts or str(relative).endswith("-preview.html"):
            continue  # Document-viewer renderings and standalone historical prototypes.
        html = path.read_text()
        if REDIRECT.search(html):
            continue
        yield path, str(relative), html

def sync_site(docs, check=False):
    count = 0
    for path, relative, html in site_pages(docs):
        expected = output(html,relative)
        if expected != html:
            if check:
                raise ValueError(f"{relative}: shared header out of date")
            path.write_text(expected)
        if expected.count(SHELL)!=1 or expected.count(CSS)!=1:
            raise ValueError(f"{relative}: duplicate shared header")
        count += 1
    print(f"Checked {count} PennyPing pages: matching shared header, stylesheet and skip link.")
    return count

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--docs", type=Path, default=ROOT / "docs")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    sync_site(args.docs,args.check)
