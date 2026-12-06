from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1]
out=root.parent.parent/'outputs'/'rotline-art-batch-116'
def blob(p):
 d=p.read_bytes()
 return hashlib.sha1(b'blob '+str(len(d)).encode()+b'\0'+d).hexdigest()
im=Image.open(root/'assets/ui/ui_title_bg.png').convert('RGBA')
assert im.size==(384,216)
pal=[tuple(bytes.fromhex(h)) for h in (root/'assets/palette/rotline.hex').read_text().split()]
assert all(p[3]==255 and p[:3] in pal[:35] for p in im.getdata())
baseline=json.loads((out/'baseline.json').read_text())
remote=json.loads((out/'remote-baseline.json').read_text())
baseline.pop('assets-hd/report.json',None)
remote.pop('assets-hd/report.json',None)
assert baseline==remote,'Local HD baseline differs from current remote'
assert all(blob(root/p)==sha for p,sha in baseline.items()),'Prior HD data changed'
present=json.loads((root/'assets/present.json').read_text())
before=json.loads((out/'remote-present.json').read_text())
assert set(present)-set(before)=={'assets/ui/ui_title_bg.png'}
assert not set(before)-set(present)
preview=out/'previews';preview.mkdir(exist_ok=True)
im.resize((1152,648),Image.Resampling.NEAREST).save(preview/'title-background.png')
comp=im.copy();logo=Image.open(root/'assets/ui/ui_logo.png').convert('RGBA')
comp.alpha_composite(logo,((384-logo.width)//2,18))
comp.resize((1152,648),Image.Resampling.NEAREST).save(preview/'title-with-logo.png')
report={'canvas':[384,216],'opaquePixels':384*216,'offPalettePixels':0,'softAlphaPixels':0,'fullbrightPixels':0,'priorHdPngsUnchanged':sum(p.endswith('.png') for p in baseline),'hdMapAndIndexUnchanged':True,'presentAdded':['assets/ui/ui_title_bg.png'],'currentRemoteBase':'62fde699cce6a7bcbc44f84edbad0dada706d8d8','tier2':[396,448],'logoPreview':'Existing logo at the engine drawTitle position: x=64,y=18; offline layout preview, no menu or browser capture'}
(root/'art-source/batch-116-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))

