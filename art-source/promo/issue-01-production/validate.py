from pathlib import Path
import json,re,hashlib,shutil
from PIL import Image
from pypdf import PdfReader,PdfWriter
from pypdf.generic import RectangleObject
import pypdfium2 as pdfium
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'promo/comic/issue-01';QA=OUT/'qa';QA.mkdir(exist_ok=True)
plan=json.loads((Path(__file__).parent/'plan.json').read_text());jobs=[j for j in plan['jobs'] if j.get('kind')=='generate'];audit=json.loads((OUT/'layout-audit.json').read_text())
for j in jobs:
 p=ROOT/j['file'];assert p.exists(),str(p);im=Image.open(p);im.verify()
for r in plan['references']:assert (ROOT/r['file']).exists(),r['file']
assert len(jobs)==31
norm=lambda s:re.sub(r'\s+',' ',s).strip().upper()
for j in jobs:
 if not j['id'].startswith('i01_'):continue
 for phone in [False,True]:
  units=[u for u in audit['lettering'] if u['panel']==j['id'] and u['phone']==phone]
  actual=' '.join(' '.join(u['text']) for u in units)
  expected=' '.join(j['copy']['caption']+[s for _,s in j['copy']['dialogue']]+([j['copy']['sfx']] if j['copy']['sfx'] else []))
  assert norm(actual)==norm(expected),(j['id'],phone,actual,expected)
assert audit['version']==2 and audit['reservedHeader']==0
assert len(audit['artPanels'])==60
for a in audit['artPanels']:
 assert a['artBox']==[0,0,*a['canvas']] and a['reservedHeader']==0,a
for u in audit['lettering']:
 assert u['overArt'],u
 x0,y0,x1,y1=u['box'];w,h=u['canvas'];assert 0<=x0<x1<=w and 0<=y0<y1<=h,u
for panel_id,phone in {(u['panel'],u['phone']) for u in audit['lettering']}:
 boxes=[u['box'] for u in audit['lettering'] if u['panel']==panel_id and u['phone']==phone and u['kind']!='sfx']
 for i,a in enumerate(boxes):
  for b in boxes[i+1:]:
   assert min(a[2],b[2])<=max(a[0],b[0]) or min(a[3],b[3])<=max(a[1],b[1]),(panel_id,phone,'lettering overlap',a,b)
files=[OUT/'cover-lettered.png']+[OUT/f'pages/page-{i:02d}.png' for i in range(1,9)]+[OUT/'back-cover.png']
for p in files:
 im=Image.open(p);assert im.size==(2063,3131);assert im.mode=='RGB'
social=list((OUT/'social').rglob('*.png'))
for p in social:assert Image.open(p).size==(1080,1440)
assert len(list((OUT/'social').glob('slide-*.png')))==30
assert len(list((OUT/'social/part-01').glob('*.png')))==16
assert len(list((OUT/'social/part-02').glob('*.png')))==18
pdf=OUT/'wallrot-issue-01-day-zero.pdf';reader=PdfReader(pdf);assert len(reader.pages)==10
writer=PdfWriter()
for page in reader.pages:
 w=float(page.mediabox.width);h=float(page.mediabox.height);page.trimbox=RectangleObject([9,9,w-9,h-9]);page.bleedbox=RectangleObject([0,0,w,h]);writer.add_page(page)
writer.add_metadata({'/Title':'ROTLINE #1: Day Zero','/Author':'Jeremy Anderson','/Subject':'A ROTLINE prequel comic; generated art, scripted lettering'})
temp=OUT/'preflight.tmp.pdf'
with temp.open('wb') as f:writer.write(f)
temp.replace(pdf)
doc=pdfium.PdfDocument(str(pdf))
renders=[]
for i in range(len(doc)):
 im=doc[i].render(scale=1.5).to_pil().convert('RGB');p=QA/f'pdf-page-{i+1:02d}.png';im.save(p);renders.append(im)
for i in range(0,10,2):
 pair=Image.new('RGB',(renders[i].width*2,renders[i].height),'#202024');pair.paste(renders[i],(0,0));pair.paste(renders[i+1],(renders[i].width,0));pair.save(QA/f'pair-{i//2+1:02d}.jpg',quality=95)
report={'passed':True,'unletteredArt':31,'references':12,'printPages':10,'printCanvas':[2063,3131],'trimInches':[6.625,10.1875],'bleedInches':.125,'panelSlides':30,'carouselSlides':[16,18],'scriptText':'all captions, dialogue and SFX match source in print and phone layouts','letteringBounds':'all within panel bounds','layoutVersion':2,'artCoverage':'all 60 print and phone panels fill their frames; no reserved lettering headers','pdfPagesRendered':10,'pdfBytes':pdf.stat().st_size,'note':'RGB artwork at300dpi page dimensions; native generated panels are resampled for print.'}
(OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))

