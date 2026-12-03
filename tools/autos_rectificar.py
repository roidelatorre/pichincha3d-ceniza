from PIL import Image,ImageDraw;import numpy as np
B='fuentes/autos-png/'
F={'hatch':'01-hatchback-quemado.png','sedan':'02-sedan-abandonado.png','van':'03-furgon-abandonado.png','compact':'04-compacto-abandonado.png'}
SIDE={'hatch':dict(RB=(8,330),FB=(610,600),RT=(8,71)),'van':dict(RB=(20,450),FB=(650,770),RT=(20,145)),
 'sedan':dict(FB=(300,575),RB=(935,352),FT=(300,293)),'compact':dict(FB=(270,600),RB=(880,371),FT=(270,291))}
Q={'hatch':[[(200,117),(285,80),(340,147),(230,192)],[(310,240),(422,202),(435,260),(310,305)]],
 'sedan':[[(177,62),(265,97),(235,167),(125,122)],[(12,197),(142,247),(145,305),(5,250)]],
 'compact':[[(150,65),(255,102),(235,167),(117,125)],[(15,200),(132,252),(142,310),(2,250)]],
 'van':[[(250,172),(350,128),(400,200),(270,252)],[(320,310),(465,267),(470,345),(330,395)]]}
def persp(im,pts,W,H):
  src=pts;dst=[(0,0),(W,0),(W,H),(0,H)];A=[];b=[]
  for (x,y),(X,Y) in zip(dst,src):
    A.append([x,y,1,0,0,0,-X*x,-X*y]);b.append(X);A.append([0,0,0,x,y,1,-Y*x,-Y*y]);b.append(Y)
  c=np.linalg.solve(np.array(A,float),np.array(b,float))
  return im.transform((W,H),Image.PERSPECTIVE,tuple(c),Image.BICUBIC)
def side(im,p,W=1024,H=512):
  P={a:np.array(b)/2. for a,b in p.items()}
  if 'RT' not in P:P['RT']=P['FT']+(P['RB']-P['FB'])
  RT,RB,FB=P['RT'],P['RB'],P['FB'];xa=FB-RB;ya=RB-RT;x0,x1,y0,y1=-.05,1.05,-.35,1.1
  org=RT+x0*xa+y0*ya;XA=xa*(x1-x0);YA=ya*(y1-y0)
  return im.transform((W,H),Image.AFFINE,(XA[0]/W,YA[0]/H,org[0],XA[1]/W,YA[1]/H,org[1]),Image.BICUBIC)
