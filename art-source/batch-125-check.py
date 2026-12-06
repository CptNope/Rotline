# Run from repository root: python art-source/batch-125-check.py
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(h)) for h in (root/'assets/palette/rotline.hex').read_text().split()]
old=Image.open(root/'art-source/ui_menu_cursor/raw.png').convert('RGBA')
new=Image.open(root/'art-source/ui_menu_cursor/raw-v2.png').convert('RGBA')
assert old.size==new.size==(1774,887)
def amber(p):return p[3]>=200 and p[0]>160 and p[1]>110 and p[2]<190 and p[0]>p[1]*.9
roi=(1510,520,1610,690)
before=sum(amber(p) for p in old.crop(roi).getdata())
after=sum(amber(p) for p in new.crop(roi).getdata())
assert before==0 and after>5000,'Corrected source must contain the restored lower-right arm'
assert amber(new.getpixel((1560,600)))
frames=[];tips=[[(13,9),(13,10)],[(12,9)]]
for f in range(2):
 file=f'assets/ui/ui_menu_cursor_f{f+1}.png'
 im=Image.open(root/file).convert('RGBA');assert im.size==(16,16)
 assert all(p[3] in [0,255] and (not p[3] or p[:3] in [pal[0],pal[36]]) for p in im.getdata())
 for p in tips[f]:assert im.getpixel(p)==(*pal[36],255),'Missing repaired native arm tip'
 x0,y0,x1,y1=im.getbbox();assert x0>=1 and y0>=1 and x1<=15 and y1<=15
 frames.append({'file':file,'canvas':[16,16],'amberPixels':sum(p==(*pal[36],255) for p in im.getdata()),'opaquePixels':sum(p[3]==255 for p in im.getdata()),'repairedTipPixels':[list(p) for p in tips[f]],'tipChecksPassed':True,'clearMargins':True})
report={'activeSource':'art-source/ui_menu_cursor/raw-v2.png','originalSourceRetained':'art-source/ui_menu_cursor/raw.png','originalSourceSha256':hashlib.sha256((root/'art-source/ui_menu_cursor/raw.png').read_bytes()).hexdigest(),'sourceArmRoi':list(roi),'originalSourceArmAmberPixels':before,'correctedSourceArmAmberPixels':after,'bothRepairedSourceCellsExported':True,'exactPalette':True,'binaryAlpha':True,'frames':frames}
(root/'art-source/batch-125-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))

