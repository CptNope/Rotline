# Run from repo root: python art-source/batch-136-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/int_terminal/raw-v1.png').convert('RGB')
small=raw.resize((64,64),Image.Resampling.NEAREST);base=Image.new('RGB',(64,64))
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
for y in range(64):
 for x in range(64):
  rgb=small.getpixel((x,y));red,green,blue=rgb
  k=38 if 12<=x<=51 and 15<=y<=42 and green>110 and green>red*1.6 and green>blue*1.6 else near(rgb)
  base.putpixel((x,y),pal[k])
# Native screen cleanup: a flat blank dark-green field for future runtime lettering.
for y in range(18,41):
 for x in range(14,50):base.putpixel((x,y),pal[19])
# Matched opposite concrete-edge texels, no separate border.
src=base.copy()
for y in range(1,63):
 a=src.getpixel((0,y));b=src.getpixel((63,y));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 base.putpixel((0,y),c);base.putpixel((63,y),c)
for x in range(1,63):
 a=src.getpixel((x,0));b=src.getpixel((x,63));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 base.putpixel((x,0),c);base.putpixel((x,63),c)
corners=[src.getpixel(p) for p in [(0,0),(63,0),(0,63),(63,63)]]
c=pal[near(tuple(sum(p[k] for p in corners)//4 for k in range(3)))]
for p in [(0,0),(63,0),(0,63),(63,63)]:base.putpixel(p,c)
base.save(r/'art-source/int_terminal/native-base.png')
frames=[];report=[]
for i,row in enumerate([20,35],1):
 im=base.copy()
 for x in range(15,49):im.putpixel((x,row),pal[38])
 frames.append(im)
 path=f'assets/sprites/doors/int_terminal_f{i}.png';im.convert('RGBA').save(r/path)
 report.append({'frame':i,'file':path,'scanline':[15,row,48,row],'fullbrightPixels':sum(p==pal[38] for p in im.getdata())})
changes=[]
for y in range(64):
 for x in range(64):
  a=frames[0].getpixel((x,y));b=frames[1].getpixel((x,y))
  if a!=b:changes.append({'x':x,'y':y,'from':pal.index(a),'to':pal.index(b)})
(r/'art-source/int_terminal/scanline-edits.json').write_text(json.dumps({'frame2Edits':changes},indent=2)+'\n')
(r/'art-source/batch-136-processing.json').write_text(json.dumps({'id':'int_terminal','raw':'art-source/int_terminal/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'nearest-neighbour; palette with green-only emission; blank flat field cleanup; native paired seam cleanup; hand-authored scanline rows20/35','blankScreenField':[14,18,50,41],'permanentlyBlankCentre':[16,24,48,32],'changedPixels':len(changes),'frames':report},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-136/previews'
sheet=Image.new('RGB',(128,64));sheet.paste(frames[0],(0,0));sheet.paste(frames[1],(64,0));sheet.resize((768,384),Image.Resampling.NEAREST).save(out/'terminal-frames.png')
frames[0].resize((512,512),Image.Resampling.NEAREST).save(out/'terminal-animation.gif',save_all=True,append_images=[frames[1].resize((512,512),Image.Resampling.NEAREST)],duration=500,loop=0)
for i,im in enumerate(frames,1):
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(im,(x*64,y*64))
 tiled.resize((576,576),Image.Resampling.NEAREST).save(out/f'frame-{i}-tiled.png')
print(json.dumps({'changes':len(changes),'frames':report}))

