from pathlib import Path
import json, math, textwrap, io
from PIL import Image,ImageDraw,ImageFont,ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'promo/comic/issue-01'
PLAN=json.loads((Path(__file__).parent/'plan.json').read_text())
JOBS={j['id']:j for j in PLAN['jobs']}
W,H=2063,3131
NIGHT='#0B0A0C';BONE='#F2ECE0';FIRE='#FF9A2E';GREEN='#3BFF6A'
FONT=ROOT/'promo/comic/fonts/ComicNeue-Bold.ttf';SFX=ROOT/'promo/comic/fonts/Bangers-Regular.ttf'
audit=[]
def font(size,sfx=False):return ImageFont.truetype(str(SFX if sfx else FONT),size)
def wrap(text,ft,width):
 words=text.upper().split();lines=[];line=''
 for word in words:
  n=(line+' '+word).strip()
  if ft.getlength(n)>width and line:lines.append(line);line=word
  else:line=n
 if line:lines.append(line)
 assert all(ft.getlength(l)<=width for l in lines),(text,width)
 return lines
def textlines(d,lines,xy,ft,fill='black',gap=1.12,center=None):
 x,y=xy
 for line in lines:
  xx=x if center is None else center-ft.getlength(line)/2
  d.text((xx,y),line,font=ft,fill=fill,stroke_width=0)
  y+=int(ft.size*gap)
 return y
def panel(job,size,phone=False):
 w,h=map(int,size);im=Image.new('RGB',(w,h),NIGHT);d=ImageDraw.Draw(im);ft=font(44 if phone else 38);pad=24 if phone else 112 if job['id']=='i01_p01_1' else 26
 copy=job['copy'];y=pad;units=[]
 if copy['caption']:
  lines=[]
  for s in copy['caption']:lines+=wrap(s,ft,w-4*pad)
  hh=len(lines)*int(ft.size*1.12)+pad*1.25
  units.append(('caption',(pad,y,w-pad,y+hh),lines,None))
  y+=hh+pad*.65
 targets={'i01_p01_2':{'DANA':.23,'MORROW':.78},'i01_p02_2':{'DANA':.28,'MORROW':.72},'i01_p04_1':{'MORROW':.55},'i01_p05_4':{'DANA':.25,'MORROW':.78},'i01_p06_1':{'MORROW':.72},'i01_p07_1':{'DANA':.25,'MORROW':.72},'i01_p07_2':{'DANA':.25}}
 dialogs=copy['dialogue'];groups=[]
 if job['id']=='i01_p01_2':groups=[[x] for x in dialogs]
 elif len(dialogs)==3 and dialogs[0][0]=='RADIO':groups=[[dialogs[0]],dialogs[1:]]
 elif len(dialogs)>2:groups=[dialogs[:2],dialogs[2:]]
 elif dialogs:groups=[dialogs]
 for group in groups:
  count=len(group);bw=(w-(count+1)*pad)/count;measured=[]
  if count==1 and group[0][0]!='RADIO':
   trial=wrap(group[0][1],ft,w*.72*.72);tw=max(ft.getlength(t) for t in trial);bw=min(w*.72,max(w*.24,tw/.72+pad*.8))
  for speaker,s in group:
   lines=wrap(s,ft,bw*.72);bh=len(lines)*int(ft.size*1.12)+pad*2.8;measured.append((speaker,lines,bh))
  rowh=max(x[2] for x in measured)
  for i,(speaker,lines,bh) in enumerate(measured):
   x=max(pad,min(w-pad-bw,w*targets.get(job['id'],{}).get(speaker,.5)-bw/2)) if count==1 and speaker!='RADIO' else pad+i*(bw+pad);units.append(('radio' if speaker=='RADIO' else 'dialogue',(x,y,x+bw,y+rowh),lines,speaker))
  y+=rowh+pad*.8
 reserve=int(y+pad if units else 4)
 assert reserve<h*(.67 if phone else .56),(job['id'],reserve,h)
 art=Image.open(ROOT/job['file']).convert('RGB')
 aw,ah=w-8,h-reserve-8
 fitted=ImageOps.contain(art,(aw,ah),Image.Resampling.LANCZOS) if phone else ImageOps.fit(art,(aw,ah),Image.Resampling.LANCZOS,centering=(.15 if job['id']=='i01_p08_3' else .5,.6));ax=(w-fitted.width)//2;ay=reserve+(ah-fitted.height)//2
 im.paste(fitted,(ax,ay));d=ImageDraw.Draw(im)
 for kind,box,lines,speaker in units:
  x0,y0,x1,y1=map(int,box)
  if kind=='caption':
   d.rectangle((x0,y0,x1,y1),fill=BONE,outline='black',width=3);textlines(d,lines,(x0+pad/1.5,y0+pad/2),ft)
  elif kind=='radio':
   d.polygon([(x1-70,y1-2),(x1-40,y1+12),(x1-58,y1+8),(x1-35,y1+28),(x1-83,y1-2)],fill='white',outline='black')
   d.rectangle((x0,y0,x1,y1),fill='white',outline='black',width=3);textlines(d,lines,(x0+pad,y0+pad/2),ft)
  else:
   cx=(x0+x1)/2
   tipx=w*targets.get(job['id'],{}).get(speaker,.5)
   tail=[(cx-18,y1-7),(cx+18,y1-7),(max(12,min(w-12,tipx)),reserve+25)]
   d.polygon(tail,fill='white',outline='black');d.ellipse((x0,y0,x1,y1),fill='white',outline='black',width=3)
   textlines(d,lines,(0,(y0+y1-len(lines)*int(ft.size*1.12))/2-4),ft,center=cx)
  audit.append({'panel':job['id'],'kind':kind,'box':[x0,y0,x1,y1],'canvas':[w,h],'text':lines,'phone':phone})
 if copy.get('sfx'):
  sf=font(100 if phone else 116,True);s=copy['sfx'];tw=sf.getlength(s)
  while tw>w*.75:sf=font(sf.size-4,True);tw=sf.getlength(s)
  d.text((w-tw-32,h-sf.size-38),s,font=sf,fill=FIRE,stroke_width=5,stroke_fill='black')
  audit.append({'panel':job['id'],'kind':'sfx','box':[int(w-tw-32),h-sf.size-38,w-32,h-38],'canvas':[w,h],'text':[s],'phone':phone})
 d.rectangle((0,0,w-1,h-1),outline='black',width=4)
 return im
def logo_on(im,x,y,scale=1):
 logo=Image.open(ROOT/'promo/out/logo_x8.png').convert('RGBA')
 # Use a whole-number pixel logo scale relative to the native256x64 wordmark.
 logo=logo.resize((256*scale,64*scale),Image.Resampling.NEAREST)
 im.paste(logo,(int(x),int(y)),logo)
def cover():
 art=Image.open(OUT/'cover.png').convert('RGB');im=ImageOps.fit(art,(W,H),Image.Resampling.LANCZOS);d=ImageDraw.Draw(im)
 # Native logo x6 leaves generous clear space inside the page.
 logo_on(im,(W-1536)//2,130,6)
 d.text((118,570),'#1  /  DAY ZERO',font=font(90,True),fill=BONE,stroke_width=3,stroke_fill='black')
 d.text((120,H-170),'A ROTLINE PREQUEL',font=font(38),fill=BONE,stroke_width=2,stroke_fill='black')
 return im
def page(n):
 ids=[j for j in PLAN['jobs'] if j['id'].startswith(f'i01_p{n:02d}_')]
 im=Image.new('RGB',(W,H),BONE);d=ImageDraw.Draw(im);m=112;cw=W-2*m;g=37;half=(cw-g)//2
 if n==1:
  bg=panel(ids[0],(W,H));im.paste(bg,(0,0));inset=panel(ids[1],(cw,1000));im.paste(inset,(m,390))
 elif n in [2,4,6]:
  top=1160;mid=900;bottom=772
  boxes=[(m,m,cw,top),(m,m+top+g,half,mid),(m+half+g,m+top+g,half,mid),(m,m+top+g+mid+g,cw,bottom)]
  for j,(x,y,w,h) in zip(ids,boxes):im.paste(panel(j,(w,min(h,H-170-y))),(x,y))
 elif n==3:
  # Tall descent, large boiler reveal, two close-ups.
  boxes=[(m,m,half,1790),(m+half+g,m,half,1790),(m,m+1827,half,1079),(m+half+g,m+1827,half,1079)]
  for j,(x,y,w,h) in zip(ids,boxes):im.paste(panel(j,(w,min(h,H-170-y))),(x,y))
 elif n==5:
  boxes=[(m,m,cw,1020),(m,m+1057,half,900),(m+half+g,m+1057,half,1849),(m,m+1994,half,912)]
  for j,(x,y,w,h) in zip(ids,boxes):im.paste(panel(j,(w,min(h,H-170-y))),(x,y))
 elif n==7:
  boxes=[(m,m,cw,955),(m,m+992,half,900),(m+half+g,m+992,half,900),(m,m+1929,cw,977)]
  for j,(x,y,w,h) in zip(ids,boxes):im.paste(panel(j,(w,min(h,H-170-y))),(x,y))
 else:
  # Three establishing shots then the final intimate close-up.
  boxes=[(m,m,cw,940),(m,m+977,cw,940),(m,m+1954,half,952),(m+half+g,m+1954,half,952)]
  for j,(x,y,w,h) in zip(ids,boxes):im.paste(panel(j,(w,min(h,H-170-y))),(x,y))
 d=ImageDraw.Draw(im);ft=font(31);s=f'ROTLINE / DAY ZERO / {n:02d}';d.text(((W-ft.getlength(s))/2,H-148),s,font=ft,fill=BONE if n==1 else NIGHT)
 return im
def back():
 im=Image.new('RGB',(W,H),NIGHT);logo_on(im,(W-1536)//2,220,6);d=ImageDraw.Draw(im)
 for text,y,size,col in [('THE STORY CONTINUES.',860,112,BONE),('NEXT: THE WALL',1070,145,FIRE),('CROSS THE DEAD CITY.',1570,90,BONE),('REACH THE WALL.',1690,90,BONE),('PLAY ROTLINE FREE',2110,125,GREEN),('A 1990S-STYLE ZOMBIE SHOOTER.',2320,47,BONE),('FREE IN YOUR BROWSER. NO INSTALL.',2400,47,BONE),('cptnope.github.io/Rotline/',2600,62,BONE)]:
  ft=font(size,True) if size>80 else font(size);d.text(((W-ft.getlength(text))/2,y),text,font=ft,fill=col)
 return im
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
  slide=Image.new('RGB',(1080,1440),NIGHT);art=panel(j,(960,1140),True);slide.paste(art,(60,150));slide.save(OUT/f'social/slide-{i:02d}.png')
 # Add cover/end slides to each of the two ready-to-post carousel folders.
 for part,subset in [(1,list(range(1,15))),(2,list(range(15,31)))]:
  dest=OUT/f'social/part-{part:02d}';dest.mkdir(exist_ok=True)
  cv=Image.new('RGB',(1080,1440),NIGHT);thumb=ImageOps.contain(Image.open(OUT/'cover.png').convert('RGB'),(960,1140),Image.Resampling.LANCZOS);cv.paste(thumb,((1080-thumb.width)//2,150+(1140-thumb.height)//2));logo_on(cv,156,180,3);cd=ImageDraw.Draw(cv);cf=font(62,True);ct='#1 / DAY ZERO';cd.text(((1080-cf.getlength(ct))/2,400),ct,font=cf,fill=BONE,stroke_width=2,stroke_fill='black');cv.save(dest/'slide-01.png')
  for k,idx in enumerate(subset,2):
   Image.open(OUT/f'social/slide-{idx:02d}.png').save(dest/f'slide-{k:02d}.png')
  end=Image.new('RGB',(1080,1440),NIGHT);dd=ImageDraw.Draw(end)
  lines=['CONTINUED IN PART TWO' if part==1 else 'TO BE CONTINUED','NEXT: THE WALL' if part==2 else 'DAY ZERO / PAGES 5-8','PLAY ROTLINE FREE','LINK IN BIO']
  for k,s in enumerate(lines):
   ft=font(56 if k<2 else 44);dd.text(((1080-ft.getlength(s))/2,390+k*140),s,font=ft,fill=GREEN if k==2 else BONE)
  end.save(dest/f'slide-{len(subset)+2:02d}.png')
 (OUT/'layout-audit.json').write_text(json.dumps({'pageSize':[W,H],'dpi':300,'pages':10,'lettering':audit},indent=2)+'\n')
 print('Built10 print pages, PDF,30 lettered panel slides and two carousels.')
if __name__=='__main__':main()

