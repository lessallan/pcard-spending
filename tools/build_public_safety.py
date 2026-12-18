#!/usr/bin/env python3
"""Build the static PennyPing preview from normalized, verified JSON arrays."""
import argparse, json, collections
from pathlib import Path
from urllib.parse import urlparse
ap=argparse.ArgumentParser()
ap.add_argument('--statewide',required=True,type=Path)
ap.add_argument('--local',required=True,type=Path)
ap.add_argument('--regional',type=Path)
ap.add_argument('--staffing',type=Path)
ap.add_argument('--extras',type=Path)
ap.add_argument('--audited-gf',type=Path)
ap.add_argument('--template',required=True,type=Path)
ap.add_argument('--docs',required=True,type=Path)
args=ap.parse_args()
def rows(path):
  data=json.loads(path.read_text())
  assert isinstance(data,list)
  return data
def require_numbers(data,regional=False):
  for r in data:
    assert isinstance(r['city'],str) and (regional or 15000<=r['pop']<=80000) and 2020<=r['fy']<=2027, r
    assert urlparse(r['src']).scheme=='https', r
    for k in ('tax','pd','fd','ems','ass','pp','fp','jp','ph','fh','pw','fw','pi','fi'):
      assert r.get(k) is None or type(r[k]) in (int,float), (r['city'],r['fy'],k)
state=rows(args.statewide); local=rows(args.local)
require_numbers(state);require_numbers(local)
unique={(x['city'],x['fy']) for x in state}
assert len(unique)==len(state), 'duplicate statewide keys'
per_year=collections.defaultdict(set)
for r in state:
  if all(type(r.get(x)) in (int,float) for x in ('tax','pd','fd')) and r['tax']>0:
    per_year[r['fy']].add(r['city'])
all_cities={r['city'] for r in state}
complete=[y for y,cities in per_year.items() if cities==all_cities]
latest=max(complete or list(per_year),default=None)
payload={'statewide':state,'local':local,'latestCommonYear':latest}
if args.regional and args.regional.is_file():
  regional=rows(args.regional)
  require_numbers(regional,regional=True)
  assert len({(r['city'],r['fy']) for r in regional})==len(regional)
  payload['regional']=regional
if args.staffing and args.staffing.is_file():
  staffing=rows(args.staffing)
  for r in staffing:
    assert r.get('city') and r.get('basis') and (not r.get('src') or urlparse(r['src']).scheme=='https'),r
    for name in ('police','fire'):
      assert all(x.get('label') and type(x.get('count')) in (int,float) and (not x.get('src') or urlparse(x['src']).scheme=='https') for x in (r.get(name) or [])),r
  payload['staffing']=staffing
if args.extras and args.extras.is_file():payload['extras']=rows(args.extras)
if args.audited_gf:
  audited=rows(args.audited_gf)
  for r in audited:
    assert r['fy']==2024 and r['population']>0 and r['gfExpenditures']>0 and urlparse(r['src']).scheme=='https',r
  payload['auditedGf']=audited
# Escape script-breaking characters even though every input source is separately vetted.
txt=json.dumps(payload,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
root=args.docs/'public-safety'
root.mkdir(exist_ok=True,parents=True)
template=args.template.read_text()
assert template.count('__PENNYPING_DATA__')==1
(root/'index.html').write_text(template.replace('__PENNYPING_DATA__',txt))
home=args.docs/'index.html'
if home.is_file():
  original=home.read_text()
  prior='<a href="./insurance/">Insurance analysis</a>'
  link='<a href="./public-safety/">Public safety comparisons</a>'
  assert original.count(prior)==1, 'homepage navigation changed; inspect before inserting the link'
  if link not in original:home.write_text(original.replace(prior,prior+link,1))
print(f'Built {root}/index.html: {len(all_cities)} distinct state cities and {len(local)} local rows. Latest common eligible FY: {latest}.')
