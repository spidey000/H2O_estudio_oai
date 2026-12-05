from pathlib import Path
import argparse
import io
import zipfile
import numpy as np
from PIL import Image
parser=argparse.ArgumentParser(description='Pack the original 1K JPG street texture downloads for the runner.')
parser.add_argument('source',type=Path)
root=parser.parse_args().source
out=Path(__file__).resolve().parents[1]/'public/assets/runner/surfaces'
out.mkdir(parents=True,exist_ok=True)
for source, name in [('Asphalt010','asphalt-010'), ('Asphalt012','asphalt-012'), ('Concrete034','concrete-034'), ('metal','metal-plate-02')]:
    def load(kind):
        if source=='metal':
            return Image.open(root/f'metal-{kind}.jpg').convert('RGB')
        with zipfile.ZipFile(root/f'{source}.zip') as archive:
            return Image.open(io.BytesIO(archive.read(f'{source}_1K-JPG_{kind}.jpg'))).convert('RGB')
    base=load('Diffuse' if source=='metal' else 'Color')
    normal=load('nor_gl' if source=='metal' else 'NormalGL')
    if source=='metal':
        packed=np.asarray(load('arm'),dtype=float)
        data=Image.fromarray(np.round(np.round(packed*15/255)*255/15).astype('uint8'))
    else:
        rough=np.asarray(load('Roughness').convert('L'),dtype=float)/255
        rough=(.60 + .34*rough) if source.startswith('Asphalt') else (.68 + .29*rough)
        channel=Image.fromarray(np.round(np.round(rough*31)*255/31).astype('uint8'))
        data=Image.merge('RGB',(Image.new('L',channel.size,255),channel,Image.new('L',channel.size,0)))
    base.save(out/f'{name}-color.webp',quality=83,method=6)
    normal.save(out/f'{name}-normal.webp',quality=86,method=6)
    data.save(out/f'{name}-orm.webp',lossless=True,method=6)
