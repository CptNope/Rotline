# Run from repository root: python art-source/batch-122-draw.py
# Original hand-authored pixel geometry, no fonts or generated lettering.
from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1]
s=json.loads((root/'art-source/ui_logo/the-line-construction.json').read_text())
pal=[tuple(bytes.fromhex(h)) for h in (root/'assets/palette/rotline.hex').read_text().split()]
def diamond(r):return [(x,y) for y in range(-r,r+1) for x in range(-r,r+1) if abs(x)+abs(y)<=r]
def chamfer(mask,r):
 d=diamond(r)
 eroded={p for p in mask if all((p[0]+x,p[1]+y) in mask for x,y in d)}
 return {(p[0]+x,p[1]+y) for p in eroded for x,y in d}
def dilate(mask,r):
 return {(x+dx,y+dy) for x,y in mask for dx in range(-r,r+1) for dy in range(-r,r+1)}
def raster(g,height=40,cut=3):
 im=Image.new('1',(g['width'],height));d=ImageDraw.Draw(im)
 for r in g.get('rects',[]):d.rectangle(r,fill=1)
 for p in g.get('polygons',[]):d.polygon([tuple(v) for v in p],fill=1)
 for r in g.get('holes',[]):d.rectangle(r,fill=0)
 return chamfer({(x,y) for y in range(height) for x in range(g['width']) if im.getpixel((x,y))},cut)
def translate(mask,x,y):return {(a+x,b+y) for a,b in mask}
def edged_colour(p,mask,rot=False):
 x,y=p
 if (x-1,y) not in mask or (x,y-1) not in mask:return 22 if rot else 7
 if (x+1,y) not in mask or (x,y+1) not in mask:return 19 if rot else 4
 return 21 if rot else 6
def render(size,body,colours,outline=2):
 im=Image.new('RGBA',size)
 for x,y in dilate(body,outline):
  if 0<=x<size[0] and 0<=y<size[1]:im.putpixel((x,y),(*pal[0],255))
 for p,k in colours.items():
  x,y=p
  if 0<=x<size[0] and 0<=y<size[1]:im.putpixel(p,(*pal[k],255))
 return im
def save(id,im):
 target=root/f'assets/ui/{id}.png';im.save(target)
 folder=root/f'art-source/{id}';folder.mkdir(parents=True,exist_ok=True)
 chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcd'
 grid=[''.join('.' if im.getpixel((x,y))[3]==0 else chars[pal.index(im.getpixel((x,y))[:3])] for x in range(im.width)) for y in range(im.height)]
 (folder/'the-line-grid.txt').write_text('\n'.join(grid)+'\n')
 return {'id':id,'file':str(target.relative_to(root)).replace('\\','/'),'canvas':list(im.size),'opaquePixels':sum(p[3]==255 for p in im.getdata()),'paletteIndices':sorted({pal.index(p[:3]) for p in im.getdata() if p[3]}),'source':f'art-source/{id}/the-line-grid.txt'}
# Wordmark construction.
width=sum(s['glyphs'][c]['width'] for c in s['word'])+s['gap']*(len(s['word'])-1)
start=(256-width)//2;x=start;positions={};glyph=set()
for c in s['word']:
 positions[c]=x;glyph|=translate(raster(s['glyphs'][c]),x,s['capTop']);x+=s['glyphs'][c]['width']+s['gap']
for c,nx,ny,nw,nh in s['notches']:
 for xx in range(nw):
  for yy in range(nh):glyph.discard((positions[c]+nx+xx,s['capTop']+ny+yy))
rot={p for p in glyph if p[1]>=32};drips=set();beads=set()
for c,dx,dw,length in s['drips']:
 xx=positions[c]+dx
 for y in range(45,45+length-1):
  for u in range(dw):drips.add((xx+u,y))
 tip=(xx+dw//2,44+length);drips.add(tip);beads.add(tip)
rot|=drips
# A single irregular 9..12-pixel climb through the I's stem.
ix=positions['I']
growth=[18,17,16,17,15,16,18,19,20]
for j,top in enumerate(growth):
 rot|={(ix+8+j,y) for y in range(top,32) if (ix+8+j,y) in glyph}
body=glyph|drips;colours={p:edged_colour(p,body,p in rot) for p in body}
for p in rot:
 if p[1]==32 or ((p[0],p[1]-1) in glyph and (p[0],p[1]-1) not in rot):colours[p]=38
for p in beads:colours[p]=38
for c,points in s['cracks']:
 crack=Image.new('1',(256,64));ImageDraw.Draw(crack).line([(positions[c]+dx,s['capTop']+dy) for dx,dy in points],fill=1,width=1)
 for p in glyph:
  if not crack.getpixel(p):continue
  if p in glyph and p not in rot:colours[p]=4
line=set();amber=set();fray=set()
left=start-6;right=start+width-1+6
for y in range(27,32):
 for x in range(left,right+1):
  if ix+5<=x<=ix+19:continue
  p=(x,y);line.add(p)
  k=0 if y in [27,31] else (36 if ((x-y)//3)%2==0 else 1)
  colours[p]=k
  if k==36:amber.add(p)
for p in [(ix+4,28),(ix+3,29),(ix+20,29),(ix+21,30)]:
 colours[p]=35;fray.add(p);line.add(p)
body|=line
word=render((256,64),body,colours,s['outline'])
# One ink, the same authored geometry: concrete solid, lower rot hollow, stripe cuts.
mono=Image.new('RGBA',(256,64));mono_mask=(glyph-rot)-line
mono_mask|={p for p in rot if any(q not in rot for q in [(p[0]-1,p[1]),(p[0]+1,p[1]),(p[0],p[1]-1),(p[0],p[1]+1)])}
mono_mask|=amber|fray
for p in mono_mask:mono.putpixel(p,(*pal[7],255))
# The 32-pixel R is redrawn, not resampled from the wordmark.
mg={'width':22,'rects':[[0,0,5,22],[0,0,17,5],[16,3,21,12],[0,9,18,14]],'polygons':[[[7,12],[13,12],[21,22],[15,22]]]}
m=translate(raster(mg,23,2),5,3);mr={p for p in m if p[1]>=21};mb={(8,26),(8,27),(8,28),(24,26),(24,27)};mr|=mb;m|=mb
mc={p:edged_colour(p,m,p in mr) for p in m}
for p in mr:
 if p[1]==21:mc[p]=38
for p in [(8,28),(24,27)]:mc[p]=38
ml=set()
for y in range(17,21):
 for x in range(3,29):
  p=(x,y);ml.add(p);mc[p]=0 if y in [17,20] else (36 if ((x-y)//2)%2==0 else 1)
mark=render((32,32),m|ml,mc,2)
# Explicit native 16-pixel shape, no cracks or resampled detail.
rows=['0000000000000000','0000000000000000','0001111111110000','0011111111111000','0011100001111000','0011100001111000','0011100001111000','0011111111110000','0011111111100000','0011111111000000','0011100011100000','0011100001110000','0011100000111000','0000000000000000','0000000000000000','0000000000000000']
sm={(x,y) for y,row in enumerate(rows) for x,v in enumerate(row) if v=='1'}
sc={p:(21 if p[1]>=10 else 7 if p[1]==2 or p[0]==2 else 6) for p in sm}
for y in [8,9]:
 for x in range(1,15):sm.add((x,y));sc[(x,y)]=36
for p in [(3,13),(12,13)]:sm.add(p);sc[p]=38
small=render((16,16),sm,sc,1)
report=[save('ui_logo',word),save('ui_logo_mark',mark),save('ui_logo_mark_small',small),save('ui_logo_mono',mono)]
report={'method':'original hand-authored native pixel geometry; no AI generation or font rendering','construction':'art-source/ui_logo/the-line-construction.json','wordWidth':width,'letterPositions':positions,'capFaceRows':[5,44],'stroke':9,'lineRows':[27,31],'outline':2,'breachOnly':'I','monoUsesSameLetterAndDripGeometry':True,'frames':report}
(root/'art-source/batch-122-processing.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))

