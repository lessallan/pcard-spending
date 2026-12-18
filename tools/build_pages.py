"""Build the public dashboard with approved cardholder names and leadership profiles."""
from pathlib import Path
import json
import shutil
import subprocess
import argparse
import sys
from sync_site_header import output
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--code-only', action='store_true', help='Rebuild explorer code while preserving all reviewed public data')
args = parser.parse_args()
OUT = ROOT / 'docs/review'
if not args.code_only and not (ROOT / 'app/data.json').is_file():
    sys.exit('Missing app/data.json; no files changed. For a code-only release, use --code-only.')
OUT.mkdir(exist_ok=True)
for name in ('index.html', 'style.css', 'app.js', 'assets.js', 'merchant-context.js', 'radar.js', 'penny-ping-logo.png', 'porchping-logo.svg'):
    shutil.copyfile(ROOT / 'app' / name, OUT / name)
explorer = OUT / 'index.html'
explorer.write_text(output(explorer.read_text(), 'review/index.html'))
if args.code_only:
    subprocess.run([sys.executable, 'tools/check_budget_release.py'], cwd=ROOT, check=True)
    print('Built explorer code at /review/; budget pages and reviewed datasets preserved.')
    sys.exit(0)
private = json.loads((ROOT / 'app/data.json').read_text())
leadership = json.loads((ROOT / 'app/leadership.json').read_text())
fields = ('id', 'fy', 'date', 'post', 'merchant', 'raw', 'category', 'amount', 'allocations', 'source', 'sheet', 'rows', 'travel', 'mixed', 'historical')
public = {key: private[key] for key in ('checks', 'generated', 'policyStart')}
public['staff'] = []
for name, title in leadership['profiles']:
    profile = next(p for p in private['staff'] if p['name'] == name and p['title'] == title)
    public['staff'].append({key: profile[key] for key in ('name', 'title', 'departments', 'source_url')})
    public['staff'][-1]['email'] = None
    photo = leadership.get('photos', {}).get(name)
    if photo:
        if Path(photo).name != photo:
            raise ValueError('Leadership photo must be a filename')
        (OUT / 'photos').mkdir(exist_ok=True)
        shutil.copyfile(ROOT / 'assets/leadership' / photo, OUT / 'photos' / photo)
        public['staff'][-1]['photo_file'] = 'photos/' + photo
# Explicitly approved: extracted purchase notes may contain names/details from comments.
# Raw histories, flags, accounting fields stay unchanged; all recorded cardholder names were approved November 10, 2026.
notes_by_id = json.loads(subprocess.check_output(['node', '-e', "const fs=require('fs');const {purchaseNotes}=require('./app/merchant-context.js');const d=JSON.parse(fs.readFileSync('app/data.json'));process.stdout.write(JSON.stringify(Object.fromEntries(d.transactions.map(t=>[t.id,purchaseNotes(t.comments)]))));"], cwd=ROOT))
public['transactions'] = []
for original in private['transactions']:
    transaction = {key: original[key] for key in fields}
    transaction.update(person=original['person'], hasSourceContext=bool(original['flags']), comments=[], flags=[])
    if transaction['category'] == 'Outside first-pass scope':
        transaction['category'] = 'Other purchases'
    transaction['purchaseNotes'] = notes_by_id[original['id']]
    public['transactions'].append(transaction)
(OUT / 'data.json').write_text(json.dumps(public, ensure_ascii=False, separators=(',', ':')))
policy = Path('policies/panama-city/purchasing-card-policy-2025-06-24.pdf')
(OUT / policy).parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(ROOT / policy, OUT / policy)
(OUT / '.nojekyll').touch()
# Keep the explorer at /review/ and redirect only its retired report.
# The hand-authored budget pages in docs/ and docs/budget/ are never overwritten.
for relative, target in [('reports/merchant-review.html', '../')]:
    legacy = OUT / relative
    legacy.parent.mkdir(parents=True, exist_ok=True)
    legacy.write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>Penny Ping</title><meta http-equiv="refresh" content="0;url=' + target + '"><p><a href="' + target + '">Explore City spending</a></p></html>')
print('Built public dashboard: all approved cardholders; leadership profiles; extracted purchase notes included; raw comments and flags excluded.')

subprocess.run(['node', 'tools/build_travel.cjs'], cwd=ROOT, check=True)

subprocess.run(['node', 'tools/build_leadership_associations.cjs'], cwd=ROOT, check=True)

subprocess.run(['node', 'tools/build_assets.cjs'], cwd=ROOT, check=True)
