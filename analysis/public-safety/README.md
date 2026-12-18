# Public safety comparisons

Preview route: /public-safety/. This is a static page for the existing PennyPing site. Data are embedded at build time so the page opens without a backend or a public spreadsheet.

Rebuild from the repository root:

    python tools/build_public_safety.py --statewide analysis/public-safety/statewide-benchmark.json --local analysis/public-safety/local-detail.json --regional analysis/public-safety/regional-benchmark.json --staffing analysis/public-safety/staffing-benchmark.json --template analysis/public-safety/page.template.html --docs docs

Inputs are UTF-8 JSON arrays of city/year records. Required: city (string), pop (Census eligibility estimate, numeric), fy (integer), basis (string), src (official HTTPS URL). tax, pd, fd, ems, ass, pp, fp, jp, ph, fh, pw, fw, pi and fi are dollars, with null or absent records for unavailable amounts. src2/src3, pages, notes, scope, ret and ins provide source and accounting context. Statewide records must be unique per city/year. For the local view, different bases can coexist for one city/year. Keep these data series separate. Regional matches cover Bay County and four nearby municipalities, and deliberately do not enforce the statewide population band. Set pdComparable or fdComparable to false when a department line is incomplete due to an external provider, and keep it visible as non-comparable. A tax denominator of zero never produces a ratio. Staffing records are city metadata with independent figure dates and labels, not year-matched to the financial data. Do not use the local view to rank budget and actual data in one list. Show further years only after validating official sources and consistency.

Data inputs contain sourced municipal figures, not user-private or transaction-level content. The user provided the population band; this is a selected sample, not all eligible Florida cities.

Preview locally:

    python -m http.server 8931 --directory docs

Open /, click Public safety comparisons, then test city/year, sort, and the data-series switch. Review on phone and desktop before publishing. The baseline is the separately sourced FY2027 Panama City adopted budget; update its hard-coded values only after reverifying the official source and underlying measures.
