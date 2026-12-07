# Run from repository root: python art-source/batch-131-draw.py
# Original native pixel lettering. No fonts, resampling, or generated lettering.
from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(h)) for h in (root/'assets/palette/wallrot.hex').read_text().split()]
old=json.loads((root/'art-source/ui_logo/the-line-construction.json').read_text())
s={'word':'WALLROT','canvas':[256,64],'capTop':5,'capHeight':40,'stroke':9,'gap':5,'outline':2,'lineRows':[27,31],'glyphs':{k:v for k,v in old['glyphs'].items() if k in 'LROT'}}
s['glyphs']['T']={'width':28,'rects':[[0,0,27,8],[10,0,18,39]]}
s['glyphs']['W']={'width':37,'polygons':[[[0,0],[8,0],[8,28],[14,28],[14,13],[22,13],[22,28],[28,28],[28,0],[36,0],[36,31],[29,39],[23,39],[18,32],[13,39],[7,39],[0,31]]]}
s['glyphs']['A']={'width':31,'polygons':[[[6,0],[24,0],[30,6],[30,39],[22,39],[22,21],[8,21],[8,39],[0,39],[0,6]]],'holes':[[9,9,21,13]]}
s['drips']=[[0,10,2,8],[0,27,1,3],[1,3,1,12],[1,25,2,5],[2,16,2,9],[3,5,1,3],[3,22,2,7],[4,4,2,6],[4,25,1,13],[5,6,1,4],[5,23,2,10],[6,14,2,14]]
s['notches']=[[0,0,30,2,3],[1,29,34,2,3],[2,14,39,2,1],[3,0,34,2,2],[4,28,34,2,3],[5,0,35,2,2],[6,18,35,1,2]]
s['cracks']=[[0,31,5,30,9],[1,5,7,6,10],[2,4,10,3,14],[4,22,1,21,4],[5,24,2,23,5]]
(root/'art-source/ui_logo/wallrot-construction.json').write_text(json.dumps(s,indent=2)+'\n')
def dilate(m,r):return {(x+dx,y+dy) for x,y in m for dx in range(-r,r+1) for dy in range(-r,r+1)}
def chamfer(m,r):
 d=[(x,y) for y in range(-r,r+1) for x in range(-r,r+1) if abs(x)+abs(y)<=r]
 e={p for p in m if all((p[0]+x,p[1]+y) in m for x,y in d)}
 return {(p[0]+x,p[1]+y) for p in e for x,y in d}
def raster(g,h=40,r=3):
 im=Image.new('1',(g['width'],h));d=ImageDraw.Draw(im)
 for a in g.get('rects',[]):d.rectangle(a,fill=1)
 for a in g.get('polygons',[]):d.polygon([tuple(p) for p in a],fill=1)
 for a in g.get('holes',[]):d.rectangle(a,fill=0)
 m={(x,y) for y in range(h) for x in range(g['width']) if im.getpixel((x,y))}
 return chamfer(m,r) if r else m
def move(m,x,y):return {(a+x,b+y) for a,b in m}
def shade(p,m,rot):
 x,y=p
 if (x-1,y) not in m or (x,y-1) not in m:return 22 if rot else 7
 if (x+1,y) not in m or (x,y+1) not in m:return 19 if rot else 4
 return 21 if rot else 6
def render(size,m,c,outline):
 im=Image.new('RGBA',size)
 for x,y in dilate(m,outline):
  if 0<=x<size[0] and 0<=y<size[1]:im.putpixel((x,y),(*pal[0],255))
 for p,k in c.items():im.putpixel(p,(*pal[k],255))
 return im
width=sum(s['glyphs'][c]['width'] for c in s['word'])+30
x=(256-width)//2;positions=[];letters=[]
for c in s['word']:
 positions.append(x);letters.append(move(raster(s['glyphs'][c],r=0 if c in 'WA' else 3),x,5));x+=s['glyphs'][c]['width']+5
# Chamfer W's exposed upper corners without rounding its deliberate interior steps.
for dx in range(3):
 for dy in range(3-dx):
  letters[0].discard((positions[0]+dx,5+dy));letters[0].discard((positions[0]+36-dx,5+dy))
for i,nx,ny,nw,nh in s['notches']:
 for dx in range(nw):
  for dy in range(nh):letters[i].discard((positions[i]+nx+dx,5+ny+dy))
glyph=set().union(*letters);rot={p for p in glyph if p[1]>=32}
for i in [4,5,6]:
 for x,y in letters[i]:
  top=5+[9,10,8,9,11,10,9,8,10,11,9][(x-positions[i])%11]
  if y>=top:rot.add((x,y))
drips=set();beads=set()
for i,dx,dw,n in s['drips']:
 x=positions[i]+dx
 for y in range(45,45+n-1):
  for u in range(dw):drips.add((x+u,y))
 tip=(x+dw//2,44+n);drips.add(tip);beads.add(tip)
body=glyph|drips;rot|=drips
col={p:shade(p,body,p in rot) for p in body}
for p in rot:
 if (p[0],p[1]-1) in glyph and (p[0],p[1]-1) not in rot:col[p]=38
for p in beads:col[p]=38
for i,x1,y1,x2,y2 in s['cracks']:
 im=Image.new('1',(256,64));ImageDraw.Draw(im).line([(positions[i]+x1,5+y1),(positions[i]+x2,5+y2)],fill=1)
 for p in glyph-rot:
  if im.getpixel(p):col[p]=4
line=set();amber=set();fray=set()
# The seam is the sole breach; duplicate Ls have separate indexed positions.
seam=(positions[3]+26+positions[4])//2
for y in range(27,32):
 for x in range(2,254):
  if seam-5<=x<=seam+6:continue
  p=(x,y);line.add(p);k=0 if y in [27,31] else 36 if ((x-y)//3)%2==0 else 1
  col[p]=k
  if k==36:amber.add(p)
for p in [(seam-6,28),(seam-7,29),(seam+7,29),(seam+8,30)]:
 line.add(p);col[p]=35;fray.add(p)
word=render((256,64),body|line,col,2)
# Same masks, one ink; infection is hollow and the hazard line is cut.
mono=Image.new('RGBA',(256,64))
mm=(glyph-rot)-line
mm|={p for p in rot if p not in line and any(q not in rot for q in [(p[0]-1,p[1]),(p[0]+1,p[1]),(p[0],p[1]-1),(p[0],p[1]+1)])}
mm|=amber|fray
for p in mm:mono.putpixel(p,(*pal[7],255))
# Independently constructed W marks at their native canvases.
mg={'width':24,'polygons':[[[0,0],[5,0],[5,16],[9,16],[9,8],[14,8],[14,16],[18,16],[18,0],[23,0],[23,18],[19,22],[14,22],[11,18],[8,22],[4,22],[0,18]]]}
m=move(raster(mg,23,0),4,3);mr={p for p in m if p[1]>=20};drops={(9,26),(9,27),(9,28),(24,26),(24,27)};m|=drops;mr|=drops
mc={p:shade(p,m,p in mr) for p in m}
for p in mr:
 if p[1]==20:mc[p]=38
for p in [(9,28),(24,27)]:mc[p]=38
ml=set()
for y in range(16,20):
 for x in range(2,30):
  p=(x,y);ml.add(p);mc[p]=0 if y in [16,19] else 36 if ((x-y)//2)%2==0 else 1
mark=render((32,32),m|ml,mc,1)
rows=['................','................','..11........11..','..11........11..','..11........11..','..11..1111..11..','..11..1111..11..','..11..1111..11..','..111111111111..','..111111111111..','...1111111111...','...1111111111...','....11....11....','................','................','................']
sm={(x,y) for y,row in enumerate(rows) for x,v in enumerate(row) if v=='1'}
sc={p:21 if p[1]>=10 else 7 if p[1]==2 or (p[0],p[1]-1) not in sm else 6 for p in sm}
for y in [8,9]:
 for x in range(1,15):sm.add((x,y));sc[(x,y)]=36
for p in [(4,13),(11,13)]:sm.add(p);sc[p]=38
small=render((16,16),sm,sc,1)
report=[]
for id,im in [('ui_logo',word),('ui_logo_mono',mono),('ui_logo_mark',mark),('ui_logo_mark_small',small)]:
 target=root/f'assets/ui/{id}.png';im.save(target)
 chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcd'
 grid=[''.join('.' if im.getpixel((x,y))[3]==0 else chars[pal.index(im.getpixel((x,y))[:3])] for x in range(im.width)) for y in range(im.height)]
 (root/f'art-source/{id}/wallrot-grid.txt').write_text('\n'.join(grid)+'\n')
 assert all(p[3] in [0,255] and (p[3]==0 or p[:3] in pal) for p in im.getdata())
 report.append({'id':id,'canvas':list(im.size),'file':str(target.relative_to(root)).replace('\\','/'),'source':f'art-source/{id}/wallrot-grid.txt'})
(root/'art-source/batch-131-processing.json').write_text(json.dumps({'method':'original hand-authored native pixel geometry','construction':'art-source/ui_logo/wallrot-construction.json','wordWidth':width,'letterPositions':positions,'soleBreach':[seam-5,seam+6],'assets':report},indent=2)+'\n')
print(json.dumps({'width':width,'positions':positions,'breach':[seam-5,seam+6]}))


