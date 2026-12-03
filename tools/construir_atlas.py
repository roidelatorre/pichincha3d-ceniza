"""Reconstruye los atlas de texturas desde fuentes/ (Python 3 + Pillow + numpy).
   walls.jpg   : 8 materiales de muro (4x2, 512 px c/u), bordes suavizados para repetir.
   frentes.webp: atlas 4x4 de frentes (street-v2) reescalado a 2048.
   autos.webp + paint_*.jpg: ver autos_rectificar.py (este script lo llama).
Uso: python tools/construir_atlas.py   (desde la carpeta del proyecto)"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math, random, sys, os
sys.path.insert(0, os.path.dirname(__file__))
R = 'fuentes/'
def tileable(a):
    a = np.asarray(a).astype(float); C = a.shape[0]
    yy, xx = np.mgrid[0:C, 0:C]/(C-1); d = np.minimum(np.minimum(xx, 1-xx), np.minimum(yy, 1-yy))
    w = np.clip(d/.16, 0, 1)[..., None]; w = w*w*(3-2*w)
    return a*w + np.roll(np.roll(a, C//2, 0), C//2, 1)*(1-w)
# Muros
names = ['lime','terracotta','sage','rose','limestone','cement','exposed-brick','ceramic']
C = 512; atlas = np.zeros((2*C, 4*C, 3))
for k, n in enumerate(names):
    t = np.asarray(Image.open(R+'rosario-facades-v1/'+n+'.jpg').convert('RGB').resize((C, C), Image.LANCZOS))/255.
    atlas[(k//4)*C:(k//4+1)*C, (k%4)*C:(k%4+1)*C] = tileable(t)
Image.fromarray((atlas*255).astype('uint8')).save('walls.jpg', quality=82)
# Frentes
Image.open(R+'street-v2/frentes.webp').convert('RGB').resize((2048, 2048), Image.LANCZOS).save('frentes.webp', quality=80)
# Autos
from autos_rectificar import F, SIDE, Q, persp, side
B = R+'autos-png/'
import autos_rectificar; autos_rectificar.B = B
PATCH = {'hatch':(.42,.62,.62,.86),'van':(.1,.36,.12,.5),'sedan':(.45,.62,.66,.8),'compact':(.5,.7,.6,.82)}
ATL = Image.new('RGB', (2048, 2048), (40, 38, 36)); glass = (118, 128, 132, 255)
for k, n in enumerate(['hatch','sedan','van','compact']):
    im = Image.open(B+F[n]).convert('RGBA'); ox, oy = (k%2)*1024, (k//2)*1024
    s = side(im, SIDE[n]); bg = Image.new('RGBA', s.size, (60,52,44,255)); bg.alpha_composite(s); ATL.paste(bg.convert('RGB'), (ox, oy))
    w = persp(im, Q[n][0], 512, 256); bg = Image.new('RGBA', w.size, glass); bg.alpha_composite(w); ATL.paste(bg.convert('RGB'), (ox, oy+512))
    f = persp(im, Q[n][1], 512, 256); bg = Image.new('RGBA', f.size, (40,36,32,255)); bg.alpha_composite(f); ATL.paste(bg.convert('RGB'), (ox+512, oy+512))
    x0, x1, y0, y1 = PATCH[n]
    p = Image.fromarray(tileable(s.crop((int(x0*1024), int(y0*512), int(x1*1024), int(y1*512))).convert('RGB').resize((256,256), Image.LANCZOS)).astype('uint8'))
    p.save('paint_%s.jpg' % n, quality=82)
    r = Image.new('RGB', (512, 256)); r.paste(p.resize((512, 256))); d = ImageDraw.Draw(r)
    for x in (30, 382):
        d.rounded_rectangle([x,70,x+100,135], 8, fill=(110,28,22)); d.rounded_rectangle([x+8,78,x+50,127], 5, fill=(150,45,30)); d.rounded_rectangle([x+54,78,x+92,127], 5, fill=(170,120,60))
    d.rectangle([196,150,316,190], fill=(205,200,185)); d.rectangle([196,150,316,160], fill=(40,60,110)); d.text((222,165), 'AB 123', fill=(30,30,30))
    d.rectangle([0,200,512,256], fill=(36,33,30)); ATL.paste(r.filter(ImageFilter.GaussianBlur(.6)), (ox, oy+768))
    rm = Image.new('RGB', (256,256), (22,21,20)); d = ImageDraw.Draw(rm); d.ellipse([20,20,236,236], fill=(30,29,28))
    d.ellipse([58,58,198,198], fill=(96,82,64)); d.ellipse([70,70,186,186], fill=(120,100,76))
    for a in range(6):
        t = a/6*6.283; cx = 128+math.cos(t)*38; cy = 128+math.sin(t)*38; d.ellipse([cx-11,cy-11,cx+11,cy+11], fill=(40,34,28))
    d.ellipse([108,108,148,148], fill=(84,70,54))
    ATL.paste(rm.filter(ImageFilter.GaussianBlur(.7)), (ox+512, oy+768))
    ATL.paste((20,19,18), (ox+768, oy+768, ox+1024, oy+896)); ATL.paste((70,66,60), (ox+768, oy+896, ox+1024, oy+1024))
ATL.save('autos.webp', quality=80)
print('listo')
