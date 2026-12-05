from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'../../outputs/rotline-comic-issue-01';plan=json.loads((Path(__file__).parent/'plan.json').read_text());paths=[]
for j in plan['references']+[j for j in plan['jobs'] if j.get('kind')=='generate']:
 paths.extend((ROOT/j['raw']).glob('candidate-*.png'))
paths.extend((ROOT/'art-source/promo/issue-01-production').glob('*'))
paths.extend((ROOT/'promo/comic/references').glob('*.png'))
paths.extend((ROOT/'promo/comic/fonts').glob('*'))
paths.extend((ROOT/'promo/comic/issue-01').rglob('*'))
paths=sorted({p for p in paths if p.is_file() and p.suffix!='.b64' and 'qa' not in p.parts and '__pycache__' not in p.parts and p.name!='rotline-issue-01-day-zero.pdf'},key=lambda p:p.as_posix())
items=[];groups={}
for p in paths:
 data=p.read_bytes();sha=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest();rel=p.relative_to(ROOT).as_posix();items.append({'path':rel,'sha':sha,'bytes':len(data)});groups.setdefault(sha,{'sha':sha,'source':rel,'bytes':len(data),'paths':[]})['paths'].append(rel)
result={'files':items,'groups':list(groups.values())};(OUT/'upload-plan.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({'paths':len(items),'uniqueBlobs':len(groups),'uniqueBytes':sum(g['bytes'] for g in groups.values()),'largest':sorted(items,key=lambda x:-x['bytes'])[:5]},indent=2))

