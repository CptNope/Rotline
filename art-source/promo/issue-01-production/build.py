from pathlib import Path
import json,io
from PIL import Image,ImageDraw,ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from layout_v2 import ROOT,OUT,PLAN,W,H,NIGHT,BONE,GREEN,font,logo_on,panel,cover,page,back,cover_slide,end_slide,audit,art_audit

def main():
 (OUT/'pages').mkdir(parents=True,exist_ok=True);(OUT/'social').mkdir(exist_ok=True)
 images=[cover()]+[page(i) for i in range(1,9)]+[back()]
 paths=[]
 for i,im in enumerate(images):
  name='cover-lettered.png' if i==0 else 'back-cover.png' if i==9 else f'pages/page-{i:02d}.png'
  p=OUT/name;im.save(p,dpi=(300,300));paths.append(p)
 pdf=canvas.Canvas(str(OUT/'rotline-issue-01-day-zero.pdf'),pagesize=(W*72/300,H*72/300));pdf.setTitle('ROTLINE #1: DAY ZERO');pdf.setAuthor('Jeremy Anderson');pdf.setSubject('A ROTLINE prequel comic')
 for idx,p in enumerate(paths):
  jpg=io.BytesIO();Image.open(p).convert('RGB').save(jpg,format='JPEG',quality=95,subsampling=0);jpg.seek(0)
  pdf.drawImage(ImageReader(jpg),0,0,width=W*72/300,height=H*72/300)
  if idx==9:pdf.linkURL('https://cptnope.github.io/Rotline/',(200*72/300,(H-2720)*72/300,(W-200)*72/300,(H-2540)*72/300),relative=0)
  pdf.showPage()
 pdf.save()
 reader=canvas.Canvas(str(OUT/'rotline-issue-01-day-zero-reader.pdf'),pagesize=(W*72/300,H*72/300));reader.setTitle('ROTLINE #1: DAY ZERO - reading edition');reader.setAuthor('Jeremy Anderson')
 for idx,im in enumerate(images):
  jpg=io.BytesIO();im.resize((1032,1566),Image.Resampling.LANCZOS).save(jpg,format='JPEG',quality=82,subsampling=0);jpg.seek(0);reader.drawImage(ImageReader(jpg),0,0,width=W*72/300,height=H*72/300)
  if idx==9:reader.linkURL('https://cptnope.github.io/Rotline/',(200*72/300,(H-2720)*72/300,(W-200)*72/300,(H-2540)*72/300),relative=0)
  reader.showPage()
 reader.save()
 panels=[j for j in PLAN['jobs'] if j['id'].startswith('i01_') and j.get('kind')=='generate']
 for i,j in enumerate(panels,1):
  src=Image.open(ROOT/j['file']);ph=min(1140,max(640,round(960*src.height/src.width)))
  slide=Image.new('RGB',(1080,1440),NIGHT);art=panel(j,(960,ph),True);slide.paste(art,(60,150+(1140-ph)//2));slide.save(OUT/f'social/slide-{i:02d}.png')
 # Add cover/end slides to each of the two ready-to-post carousel folders.
 for part,subset in [(1,list(range(1,15))),(2,list(range(15,31)))]:
  dest=OUT/f'social/part-{part:02d}';dest.mkdir(exist_ok=True)
  cover_slide().save(dest/'slide-01.png')
  for k,idx in enumerate(subset,2):
   Image.open(OUT/f'social/slide-{idx:02d}.png').save(dest/f'slide-{k:02d}.png')
  end_slide(part).save(dest/f'slide-{len(subset)+2:02d}.png')
 (OUT/'layout-audit.json').write_text(json.dumps({'pageSize':[W,H],'dpi':300,'pages':10,'lettering':audit,'artPanels':art_audit,'version':2,'reservedHeader':0},indent=2)+'\n')
 print('Built10 print pages, PDF,30 lettered panel slides and two carousels.')
if __name__=='__main__':main()

