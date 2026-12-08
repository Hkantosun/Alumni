import sys,numpy as np
from PIL import Image
src,dst,W,H,q,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); d=np.hypot(xx-W/2,(yy-H*.54))/np.hypot(W/2,H*.54)
rng=np.random.default_rng(3); grain=rng.normal(0,1.0,(H,W,1)).astype(np.float32)
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(min(1,max(0,(v-a)/(b-a))))
for i in range(n):
    p=i/(n-1); im=np.asarray(Image.open(f'{src}/{i:03d}.png').convert('RGB').resize((W,H),Image.LANCZOS),np.float32)
    k=sm(.82,1,p)
    if k>0:
        core=np.clip((k*1.9-d)/(0.55+0.5*k),0,1); core=(core*core*(3-2*core))[...,None]
        halo=np.exp(-(d/(0.12+0.9*k))**2)[...,None]*min(1,k*2.2)*0.55
        a=1-(1-core)*(1-halo); col=np.array([255,243,218],np.float32)*(1-k)+np.array([247,242,232],np.float32)*k
        im=im*(1-a)+col*a
    if k<.9: im=im+grain
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'{dst}/{i:02d}.webp',quality=q,method=6)
