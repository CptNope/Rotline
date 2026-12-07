# Run from repository root: python art-source/batch-135-process.py
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/int_alarm/raw-v1.png').convert('RGB')
small=raw.resize((64,64),Image.Resampling.NEAREST);on=Image.new('RGB',(64,64));lens=set()
def near(rgb,allowed=range(35)):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
for y in range(64):
 for x in range(64):
  rgb=small.getpixel((x,y));red,green,blue=rgb
  inside=((x-31.5)/13.5)**2+((y-27.5)/13.5)**2<=1
  is_lens=inside and ((red>green*1.4 and red>blue*1.3 and red>60) or (red>210 and green>150 and red>blue*1.1))
  allowed=list(range(35))
  if is_lens:
   lens.add((x,y))
   if red>190 and green>85:allowed += [35,36,37]
  on.putpixel((x,y),pal[near(rgb,allowed)])
# Paired edge cleanup keeps opposite concrete border texels equal.
src=on.copy()
for y in range(1,63):
 a=src.getpixel((0,y));b=src.getpixel((63,y));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 on.putpixel((0,y),c);on.putpixel((63,y),c)
for x in range(1,63):
 a=src.getpixel((x,0));b=src.getpixel((x,63));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 on.putpixel((x,0),c);on.putpixel((x,63),c)
corners=[src.getpixel(p) for p in [(0,0),(63,0),(0,63),(63,63)]]
c=pal[near(tuple(sum(p[k] for p in corners)//4 for k in range(3)))]
for p in [(0,0),(63,0),(0,63),(63,63)]:on.putpixel(p,c)
# Native hand cleanup: only the red lens gets a dark, non-emissive second state.
off=on.copy();changes=[]
remap={23:23,24:23,25:24,26:25,35:25,36:25,37:25}
for p in sorted(lens,key=lambda p:(p[1],p[0])):
 k=pal.index(on.getpixel(p));dest=remap.get(k,k)
 if dest!=k:off.putpixel(p,pal[dest]);changes.append([*p,k,dest])
mask=Image.new('L',(64,64));mask.putdata([255 if (x,y) in lens else 0 for y in range(64) for x in range(64)])
mask.save(r/'art-source/int_alarm/lens-edit-mask.png')
(r/'art-source/int_alarm/lens-edits.json').write_text(json.dumps({'frame2LensEdits':[{'x':x,'y':y,'from':a,'to':b} for x,y,a,b in changes]},indent=2)+'\n')
report=[]
for i,im in enumerate([on,off],1):
 path=f'assets/sprites/doors/int_alarm_f{i}.png';im.convert('RGBA').save(r/path)
 bright=sum(p in pal[35:] for p in im.getdata());report.append({'frame':i,'file':path,'fullbrightPixels':bright})
 assert all(im.getpixel((0,y))==im.getpixel((63,y)) for y in range(64))
 assert all(im.getpixel((x,0))==im.getpixel((x,63)) for x in range(64))
assert report[0]['fullbrightPixels']>0 and report[1]['fullbrightPixels']==0
assert all(on.getpixel((x,y))==off.getpixel((x,y)) for y in range(64) for x in range(64) if (x,y) not in lens)
(r/'art-source/batch-135-processing.json').write_text(json.dumps({'id':'int_alarm','raw':'art-source/int_alarm/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'nearest-neighbour, normal palette with warm emission confined to red lens, no dithering; paired concrete edge cleanup; hand-authored lens remap for frame2','editedPixels':len(changes),'frames':report},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-135/previews'
sheet=Image.new('RGB',(128,64));sheet.paste(on,(0,0));sheet.paste(off,(64,0));sheet.resize((768,384),Image.Resampling.NEAREST).save(out/'alarm-on-off.png')
on.resize((512,512),Image.Resampling.NEAREST).save(out/'alarm-preview.gif',save_all=True,append_images=[off.resize((512,512),Image.Resampling.NEAREST)],duration=350,loop=0)
for i,im in enumerate([on,off],1):
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(im,(x*64,y*64))
 tiled.resize((576,576),Image.Resampling.NEAREST).save(out/f'frame-{i}-tiled.png')
print(json.dumps({'editedPixels':len(changes),'frames':report}))


