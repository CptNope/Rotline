"""Issue-one comic layout standard: full art, overlaid lettering, original90s cover."""
from pathlib import Path
import json,math
from PIL import Image,ImageDraw,ImageFont,ImageOps
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'promo/comic/issue-01'
PLAN=json.loads((Path(__file__).parent/'plan.json').read_text());W,H=2063,3131
NIGHT='#0B0A0C';BONE='#F2ECE0';FIRE='#FF9A2E';GREEN='#3BFF6A';RED='#C03028'
FONT=ROOT/'promo/comic/fonts/ComicNeue-Bold.ttf';SFX=ROOT/'promo/comic/fonts/Bangers-Regular.ttf'
audit=[];art_audit=[]
def font(size,sfx=False):return ImageFont.truetype(str(SFX if sfx else FONT),int(size))
def wrap(text,ft,width):
 lines=[];line=''
 for word in text.upper().split():
  n=(line+' '+word).strip()
  if line and ft.getlength(n)>width:lines.append(line);line=word
  else:line=n
 if line:lines.append(line)
 assert all(ft.getlength(l)<=width for l in lines),(text,width)
 return lines
def lines_at(d,lines,box,ft,fill='black',center=False):
 x0,y0,x1,y1=box;lh=round(ft.size*1.12);y=(y0+y1-len(lines)*lh)/2-4
 for s in lines:
  x=(x0+x1-ft.getlength(s))/2 if center else x0+20
  d.text((x,y),s,font=ft,fill=fill);y+=lh
# Explicit balloon positions: left, top, maximum width, target mouth x/y.
PLACEMENTS={
'i01_p01_1':[(.065,.045,.82)],
'i01_p01_2':[(.035,.025,.51),(.62,.15,.34,.80,.58),(.035,.23,.46,.22,.59)],
'i01_p02_1':[(.045,.04,.76)],
'i01_p02_2':[(.035,.04,.40,.25,.53),(.56,.04,.40,.74,.51)],
'i01_p02_3':[(.06,.045,.87,.48,.50)],
'i01_p03_1':[(.07,.045,.84)],
'i01_p03_3':[(.06,.04,.67,.52,.58)],
'i01_p04_1':[(.42,.04,.54,.56,.52)],
'i01_p04_4':[(.04,.04,.67,.56,.56)],
'i01_p05_1':[(.04,.035,.74)],
'i01_p05_4':[(.04,.04,.44,.25,.51),(.66,.045,.30,.78,.50)],
'i01_p06_1':[(.65,.045,.27,.73,.52)],
'i01_p06_4':[(.04,.04,.75)],
'i01_p07_1':[(.04,.035,.36,.26,.43),(.59,.035,.37,.72,.44),(.04,.79,.47,.26,.43)],
'i01_p07_2':[(.04,.035,.66,.26,.46)],
'i01_p07_4':[(.04,.04,.77)],
'i01_p08_1':[(.045,.04,.75)],
'i01_p08_2':[(.045,.04,.60)],
'i01_p08_3':[(.05,.04,.84)],
'i01_p08_4':[(.07,.05,.75),(.10,.88,.78)]
}
ANCHORS={'i01_p04_4':(.82,.45),'i01_p08_3':(.15,.45),'i01_p03_2':(.73,.50),'i01_p06_4':(.35,.5)}
def tail(d,box,target,radio=False):
 x0,y0,x1,y1=box;cx=(x0+x1)/2;cy=(y0+y1)/2;rx=(x1-x0)/2;ry=(y1-y0)/2
 vx=target[0]-cx;vy=target[1]-cy;dist=math.hypot(vx,vy)
 if dist<1:return
 t=1/math.sqrt((vx/rx)**2+(vy/ry)**2);bx=cx+vx*t;by=cy+vy*t
 if t>=1:return
 length=min(dist*(1-t)*.82,90);ux=vx/dist;uy=vy/dist;px=-uy*13;py=ux*13
 tip=(bx+ux*length,by+uy*length)
 if radio:
  pts=[(bx+px,by+py),(bx+ux*length*.46+px,by+uy*length*.46+py),(bx+ux*length*.32-px*.1,by+uy*length*.32-py*.1),tip,(bx-px,by-py)]
 else:pts=[(bx+px,by+py),tip,(bx-px,by-py)]
 d.polygon(pts,fill='white',outline='black',width=3)
def panel(job,size,phone=False,global_box=None):
 w,h=map(int,size);art=Image.open(ROOT/job['file']).convert('RGB')
 im=ImageOps.fit(art,(w,h),Image.Resampling.LANCZOS,centering=ANCHORS.get(job['id'],(.5,.45)));d=ImageDraw.Draw(im)
 art_audit.append({'panel':job['id'],'phone':phone,'canvas':[w,h],'artBox':[0,0,w,h],'reservedHeader':0})
 copy=job['copy'];units=[]
 if job['id']=='i01_p08_4':
  units+=[('closing',[s],None) for s in copy['caption']]
 elif copy['caption']:units.append(('caption',copy['caption'],None))
 units+=[('radio' if who=='RADIO' else 'dialogue',[s],who) for who,s in copy['dialogue']]
 poses=PLACEMENTS.get(job['id'],[])
 if units:assert len(poses)==len(units),job['id']
 if phone and job['id']=='i01_p01_2':poses=[(.035,.025,.92),(.62,.18,.34,.80,.58),(.035,.18,.46,.22,.59)]
 if phone and job['id']=='i01_p07_1':poses=[poses[0],poses[1],(.52,.74,.44,.26,.45)]
 for idx,((kind,strings,speaker),pos) in enumerate(zip(units,poses)):
  fs=34 if phone and job['id'] in ['i01_p01_2','i01_p07_1'] else 44 if phone else 38
  if phone and job['id']=='i01_p01_2':fs=26
  if kind=='closing':fs=48 if phone else 56
  ft=font(fs,kind=='closing');pad=17 if phone else 22
  left,top,frac=pos[:3];bw=w*frac
  xmin,ymin,xmax,ymax=24,24,w-24,h-24
  if global_box and not phone:
   gx,gy,_,_=global_box;xmin=max(xmin,113-gx);ymin=max(ymin,113-gy);xmax=min(xmax,1950-gx);ymax=min(ymax,3018-gy)
  bw=min(bw,xmax-xmin)
  lines=[]
  for s in strings:lines+=wrap(s,ft,bw*(.73 if kind=='dialogue' else .90))
  tw=max(ft.getlength(s) for s in lines)
  bw=min(bw,tw/(.73 if kind=='dialogue' else 1)+pad*2)
  bh=len(lines)*round(ft.size*1.12)+pad*(2.6 if kind=='dialogue' else 1.65)
  x=max(xmin,min(xmax-bw,w*left));y=max(ymin,min(ymax-bh,h*top))
  box=tuple(map(int,(x,y,x+bw,y+bh)));x0,y0,x1,y1=box
  assert x1<=xmax+1 and y1<=ymax+1 and x0>=0 and y0>=0,(job['id'],box)
  if kind in ['dialogue','radio']:
   target=(w*pos[3],h*pos[4]) if len(pos)>3 else (w*.5,h*.55)
   tail(d,box,target,kind=='radio')
   if kind=='radio':d.rectangle(box,fill='white',outline='black',width=4)
   else:d.ellipse(box,fill='white',outline='black',width=4)
   lines_at(d,lines,box,ft,center=kind=='dialogue')
  else:
   d.rectangle(box,fill=FIRE if kind=='closing' and idx else BONE,outline='black',width=4)
   lines_at(d,lines,box,ft,center=kind=='closing')
  audit.append({'panel':job['id'],'kind':'caption' if kind=='closing' else kind,'box':list(box),'canvas':[w,h],'text':lines,'phone':phone,'overArt':True,'fontSize':fs})
 if copy.get('sfx'):
  sf=font(100 if phone else 126,True);s=copy['sfx']
  while sf.getlength(s)>w*.72:sf=font(sf.size-4,True)
  tw=sf.getlength(s);x=w-tw-40;y=h-sf.size-55
  if global_box and not phone:
   gx,gy,_,_=global_box;x=min(x,1950-gx-tw-5);y=min(y,3018-gy-sf.size-12)
  d.text((x,y),s,font=sf,fill=FIRE,stroke_width=5,stroke_fill='black')
  audit.append({'panel':job['id'],'kind':'sfx','box':[int(x),int(y),int(x+tw),int(y+sf.size)],'canvas':[w,h],'text':[s],'phone':phone,'overArt':True,'fontSize':sf.size})
 d.rectangle((0,0,w-1,h-1),outline='black',width=7 if phone else 9)
 return im
def logo_on(im,x,y,scale):
 logo=Image.open(ROOT/'promo/out/logo_x8.png').convert('RGBA').resize((256*scale,64*scale),Image.Resampling.NEAREST);im.paste(logo,(int(x),int(y)),logo)
def ink(d,xy,s,size,fill=BONE,width=1500,stroke=7):
 ft=font(size,True)
 while ft.getlength(s)>width:ft=font(ft.size-2,True)
 d.text(xy,s,font=ft,fill=fill,stroke_width=stroke,stroke_fill='black')
def issue_box(im,box):
 x,y,w,h=map(int,box);d=ImageDraw.Draw(im);d.rectangle((x,y,x+w,y+h),fill=BONE,outline='black',width=7)
 ref=Image.open(ROOT/'promo/comic/references/morrow_then.png').convert('RGB')
 portrait=ref.crop((int(ref.width*.797),0,ref.width,int(ref.height*.323)))
 portrait=ImageOps.fit(portrait,(w-20,int(h*.48)),Image.Resampling.LANCZOS)
 im.paste(portrait,(x+10,y+int(h*.10)));d=ImageDraw.Draw(im)
 f=font(int(w*.15),True);s='ROTLINE COMICS';d.text((x+(w-f.getlength(s))/2,y+8),s,font=f,fill='black')
 f=font(int(h*.31),True);s='#1';d.text((x+(w-f.getlength(s))/2,y+h*.57),s,font=f,fill='black')
 f=font(int(w*.17));s='DAY ZERO';d.text((x+(w-f.getlength(s))/2,y+h*.91),s,font=f,fill='black')
def burst(im,center,r,text):
 d=ImageDraw.Draw(im);cx,cy=center;pts=[]
 for i in range(28):
  a=-math.pi/2+i*math.pi/14;rr=r if i%2==0 else r*.79;pts.append((cx+math.cos(a)*rr,cy+math.sin(a)*rr))
 d.polygon(pts,fill=FIRE,outline='black',width=8);ft=font(int(r*.35),True)
 for k,s in enumerate(text):
  d.text((cx-ft.getlength(s)/2,cy-r*.47+k*ft.size*1.05),s,font=ft,fill='black')
def cover():
 im=ImageOps.fit(Image.open(OUT/'cover.png').convert('RGB'),(W,H),Image.Resampling.LANCZOS);d=ImageDraw.Draw(im)
 logo_on(im,390,145,6);issue_box(im,(105,130,245,560));d=ImageDraw.Draw(im)
 ink(d,(395,565),'DAY ZERO',235,RED,width=1160,stroke=11)
 ink(d,(400,845),'THE NIGHT THE CITY',76,width=1250,stroke=5)
 ink(d,(400,930),'STOPPED BREATHING.',76,width=1250,stroke=5)
 burst(im,(1755,820),185,['FIRST','ISSUE!']);d=ImageDraw.Draw(im)
 ink(d,(120,H-320),'FIND THE WAY OUT.',136,width=W-240,stroke=10)
 ink(d,(128,H-155),'A ROTLINE PREQUEL',43,width=W-240,stroke=3)
 d.rectangle((0,0,W-1,H-1),outline='black',width=10);return im
def page(n):
 ids=[j for j in PLAN['jobs'] if j['id'].startswith(f'i01_p{n:02d}_')];im=Image.new('RGB',(W,H),'black');g=22;half=(W-g)//2
 if n==1:
  im.paste(panel(ids[0],(W,H),global_box=(0,0,W,H)),(0,0));box=(72,420,W-144,1080);im.paste(panel(ids[1],box[2:],global_box=box),box[:2])
 else:
  if n in [2,4,6]:boxes=[(0,0,W,1170),(0,1192,half,1060),(half+g,1192,W-half-g,1060),(0,2274,W,H-2274)]
  elif n==3:boxes=[(0,0,half,1940),(half+g,0,W-half-g,1940),(0,1962,half,H-1962),(half+g,1962,W-half-g,H-1962)]
  elif n==5:boxes=[(0,0,W,1050),(0,1072,half,980),(half+g,1072,W-half-g,H-1072),(0,2074,half,H-2074)]
  elif n==7:boxes=[(0,0,W,1040),(0,1062,half,1020),(half+g,1062,W-half-g,1020),(0,2104,W,H-2104)]
  else:boxes=[(0,0,W,1020),(0,1042,W,1020),(0,2084,half,H-2084),(half+g,2084,W-half-g,H-2084)]
  for j,b in zip(ids,boxes):im.paste(panel(j,b[2:],global_box=b),b[:2])
 d=ImageDraw.Draw(im);x=145 if n==8 else W-145;y=H-145
 d.ellipse((x-29,y-29,x+29,y+29),fill=BONE,outline='black',width=3);ft=font(30,True);s=str(n);d.text((x-ft.getlength(s)/2,y-20),s,font=ft,fill='black')
 return im
def back():
 art=Image.open(OUT/'panels/i01_p08_1.png').convert('RGB');im=ImageOps.fit(art,(W,H),Image.Resampling.LANCZOS,centering=(.25,.5));d=ImageDraw.Draw(im)
 logo_on(im,(W-1536)//2,140,6);ink(d,(115,610),'THE CITY IS DEAD.',166,width=W-230,stroke=10)
 ink(d,(115,810),"YOU'RE NOT.",205,FIRE,width=W-230,stroke=10)
 ink(d,(120,1100),'SEVEN ZONES. ONE NIGHT.',85,width=W-240,stroke=7)
 # A printed house-ad offer card sits over the illustration, with no empty black poster field.
 d.polygon([(105,2385),(1950,2325),(1930,2840),(125,2900)],fill=BONE,outline='black',width=9)
 ink(d,(190,2435),'PLAY ROTLINE FREE',145,'black',width=1670,stroke=0)
 ft=font(64);s='cptnope.github.io/Rotline/';d.text(((W-ft.getlength(s))/2,2660),s,font=ft,fill='black')
 ft=font(44);s='FREE IN YOUR BROWSER. NO INSTALL.';d.text(((W-ft.getlength(s))/2,2770),s,font=ft,fill='black')
 ink(d,(120,H-155),'CONTINUED IN #2: THE WALL',58,width=W-240,stroke=4);d.rectangle((0,0,W-1,H-1),outline='black',width=10);return im
def cover_slide():
 im=ImageOps.fit(Image.open(OUT/'cover.png').convert('RGB'),(1080,1440),Image.Resampling.LANCZOS)
 issue_box(im,(60,155,150,330));logo_on(im,240,165,3);d=ImageDraw.Draw(im)
 ink(d,(250,390),'DAY ZERO',128,RED,width=750,stroke=6);ink(d,(65,1185),'FIND THE WAY OUT.',82,width=950,stroke=6)
 return im
def end_slide(part):
 im=ImageOps.fit(Image.open(OUT/'panels/i01_p08_3.png').convert('RGB'),(1080,1440),Image.Resampling.LANCZOS,centering=(.15,.5));logo_on(im,156,170,3);d=ImageDraw.Draw(im)
 for s,y,col in [('CONTINUED IN PART TWO' if part==1 else 'TO BE CONTINUED',445,BONE),('DAY ZERO / PAGES 5-8' if part==1 else 'NEXT: THE WALL',555,FIRE)]:
  ft=font(72,True)
  while ft.getlength(s)>920:ft=font(ft.size-2,True)
  d.text(((1080-ft.getlength(s))/2,y),s,font=ft,fill=col,stroke_width=5,stroke_fill='black')
 d.rectangle((75,1020,1005,1235),fill=BONE,outline='black',width=6)
 for s,y,fs in [('PLAY ROTLINE FREE',1045,82),('LINK IN BIO',1160,46)]:
  ft=font(fs,True);d.text(((1080-ft.getlength(s))/2,y),s,font=ft,fill='black')
 return im

