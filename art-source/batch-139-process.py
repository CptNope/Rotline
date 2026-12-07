# Run from repository root: python art-source/batch-139-process.py
from pathlib import Path
from PIL import Image,ImageDraw
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/fx_ceiling_dust/raw-v1.png').convert('RGB')
cw=raw.width//4;top=(raw.height-cw)//2
assert raw.width%4==0 and top>=0
def nearest(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
frames=[];report=[]
for i in range(4):
 box=(i*cw,top,(i+1)*cw,top+cw)
 cell=raw.crop(box).resize((32,32),Image.Resampling.NEAREST)
 im=Image.new('RGBA',(32,32));points=[]
 for y in range(32):
  for x in range(32):
   rgb=cell.getpixel((x,y));red,green,blue=rgb
   if red>170 and blue>170 and green<110:continue
   im.putpixel((x,y),(*pal[nearest(rgb)],255));points.append((x,y))
 assert points
 path=f'assets/sprites/fx/fx_ceiling_dust_f{i+1}.png';im.save(r/path);frames.append(im)
 report.append({'frame':i+1,'file':path,'rawBox':list(box),'opaquePixels':len(points),'bounds':list(im.getbbox()),'centroidY':round(sum(p[1] for p in points)/len(points),3)})
assert all(report[i]['centroidY']<report[i+1]['centroidY'] for i in range(3))
assert report[3]['opaquePixels']<report[2]['opaquePixels']
(r/'art-source/batch-139-processing.json').write_text(json.dumps({'id':'fx_ceiling_dust','raw':'art-source/fx_ceiling_dust/raw-v1.png','rawCanvas':list(raw.size),'canvas':[32,32],'pipeline':'equal horizontal cells with one shared square vertical crop; whole-cell nearest-neighbour; magenta key before palette quantisation; normal palette0-34; no dithering; binary alpha','sharedCellSize':cw,'sharedVerticalCrop':[top,top+cw],'independentFrameRecentring':False,'fullbrightPixels':0,'frames':report},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-139/previews'
def checker():
 bg=Image.new('RGBA',(32,32));d=ImageDraw.Draw(bg)
 for y in range(0,32,4):
  for x in range(0,32,4):d.rectangle((x,y,x+3,y+3),fill='#45434D' if (x//4+y//4)%2 else '#6B6873')
 return bg
display=[]
for im in frames:
 bg=checker();bg.alpha_composite(im);display.append(bg.convert('RGB').resize((256,256),Image.Resampling.NEAREST))
sheet=Image.new('RGB',(1024,256))
for i,im in enumerate(display):sheet.paste(im,(i*256,0))
sheet.save(out/'dust-frames.png')
blank=checker().convert('RGB').resize((256,256),Image.Resampling.NEAREST)
display[0].save(out/'dust-slow-review.gif',save_all=True,append_images=display[1:]+[blank],duration=[300,300,300,300,700],loop=0,disposal=2)
display[0].save(out/'dust-runtime-speed.gif',save_all=True,append_images=display[1:]+[blank],duration=[71,71,71,71,500],loop=0,disposal=2)
print(json.dumps(report))

