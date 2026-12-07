# Run from repo root: python art-source/batch-134-process.py
# Generated endpoints; native intermediate frames hand-composed from authored slab masks.
from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (root/'assets/palette/wallrot.hex').read_text().split()]
def nearest(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
def quant(path):
 raw=Image.open(root/path).convert('RGB');out=raw.resize((64,64),Image.Resampling.NEAREST)
 out.putdata([pal[nearest(p)] for p in out.getdata()])
 return out
first=quant('art-source/tex_z0_collapse/cracked-raw-v1.png')
last=quant('art-source/tex_z0_collapse/rubble-raw-v1.png')
s=json.loads((root/'art-source/tex_z0_collapse/paint-construction.json').read_text())
frames=[first]
for key in ['f2','f3']:
 # Exposed rubble stays darkest while the large cracked slabs still occupy the wall.
 im=last.copy()
 if key=='f2':im.putdata([pal[2] if sum(p)>150 else pal[1] for p in im.getdata()])
 for piece in s[key]:
  mask=Image.new('1',(64,64));ImageDraw.Draw(mask).polygon([tuple(p) for p in piece['polygon']],fill=1)
  dx,dy=piece['delta'];im.paste(first,(dx,dy),mask)
 frames.append(im)
frames.append(last)
def seam_cleanup(im):
 # Native pixel seam cleanup: pair opposite border texels, with nearest-palette colour.
 src=im.copy()
 for y in range(1,63):
  a=src.getpixel((0,y));b=src.getpixel((63,y));c=pal[nearest(tuple((a[k]+b[k])//2 for k in range(3)))]
  im.putpixel((0,y),c);im.putpixel((63,y),c)
 for x in range(1,63):
  a=src.getpixel((x,0));b=src.getpixel((x,63));c=pal[nearest(tuple((a[k]+b[k])//2 for k in range(3)))]
  im.putpixel((x,0),c);im.putpixel((x,63),c)
 corners=[src.getpixel(p) for p in [(0,0),(63,0),(0,63),(63,63)]]
 c=pal[nearest(tuple(sum(p[k] for p in corners)//4 for k in range(3)))]
 for p in [(0,0),(63,0),(0,63),(63,63)]:im.putpixel(p,c)
 return im
report=[]
for i,im in enumerate(frames,1):
 im=seam_cleanup(im);frames[i-1]=im
 path=f'assets/textures/walls/tex_z0_collapse_f{i}.png';im.convert('RGBA').save(root/path)
 assert all(im.getpixel((0,y))==im.getpixel((63,y)) for y in range(64))
 assert all(im.getpixel((x,0))==im.getpixel((x,63)) for x in range(64))
 report.append({'frame':i,'file':path,'method':'generated endpoint with native seam cleanup' if i in [1,4] else 'hand-authored slab masks; original cracked surface translated down over rubble; native seam cleanup'})
(root/'art-source/batch-134-processing.json').write_text(json.dumps({'id':'tex_z0_collapse','canvas':[64,64],'raws':['art-source/tex_z0_collapse/cracked-raw-v1.png','art-source/tex_z0_collapse/rubble-raw-v1.png'],'construction':'art-source/tex_z0_collapse/paint-construction.json','pipeline':'nearest-neighbour, palette0-34 no dithering; opaque; authored masks for frames2/3; paired-edge seam cleanup','frames':report},indent=2)+'\n')
out=root.parent.parent/'outputs/wallrot-art-batch-134/previews'
sheet=Image.new('RGB',(64*4,64))
for i,im in enumerate(frames):sheet.paste(im,(i*64,0))
sheet.resize((1024,256),Image.Resampling.NEAREST).save(out/'collapse-frames.png')
big=[im.resize((512,512),Image.Resampling.NEAREST) for im in frames]
big[0].save(out/'collapse-animation.gif',save_all=True,append_images=big[1:],duration=[500,150,150,1000],loop=0,disposal=2)
for i,im in enumerate(frames,1):
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(im,(x*64,y*64))
 tiled.resize((576,576),Image.Resampling.NEAREST).save(out/f'frame-{i}-tiled.png')
print(json.dumps({'frames':4,'oppositeEdgesMatch':True}))

