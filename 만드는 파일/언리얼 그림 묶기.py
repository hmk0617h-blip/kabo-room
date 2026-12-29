# 언리얼이 뽑은 그림(E:/Unreal/Projects/Kabo728/Out/s_*)을 사이트용 네 장 한 벌로 묶는다.
# 쓰는 법: python "언리얼 그림 묶기.py" 728      → images/real/728/ 에 c(가구), l(가죽 자리), s(돌 자리), h(그림자)
import sys,os,numpy as np
from PIL import Image,ImageFilter
name=sys.argv[1];O='E:/Unreal/Projects/Kabo728/Out/'+('' if name=='728' else name+'/');out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','images','real',name);os.makedirs(out,exist_ok=True)
W,H=1120,880;GAIN=1/0.893      # 색 뺀 가죽·돌(밝기 0.78)을 1로 올려 두면 사이트에서 색을 그대로 곱하면 된다
def load(m,i,mode='RGB'):return np.asarray(Image.open(f'{O}s_{m}/{i:03d}.png').convert(mode).resize((W,H),Image.LANCZOS),dtype=np.float32)
def save(a,p,q):Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').save(p,quality=q,method=4,exact=True)
tot=0
for i in range(24):
    N=load('neutral',i);F=load('floor',i);M=load('mask',i,'L');L=load('leather',i,'L');St=load('stone',i,'L')
    sil=np.clip((1-M/M.max())*1.25-.12,0,1);l=np.clip(L/max(L.max(),1),0,1);s=np.clip(St/max(St.max(),1),0,1)
    k=1+(GAIN-1)*np.clip(l+s,0,1)[...,None];c=np.dstack([N*k,sil*255]);save(c,f'{out}/c{i:02d}.webp',86)
    for a,n in((l,'l'),(s,'s')):save(np.dstack([np.full((H,W,3),255.),a*255]),f'{out}/{n}{i:02d}.webp',80)
    lum=lambda x:x@np.array([.299,.587,.114],dtype=np.float32)
    sh=np.clip(1-lum(N)/np.maximum(lum(F),1),0,1);sh=np.where(sil>.5,np.maximum(sh,.5),sh)
    him=Image.fromarray((sh*255).astype(np.uint8)).resize((W//2,H//2),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2));ha=np.asarray(him,dtype=np.float32)
    ha=np.where(ha<5,0,ha);save(np.dstack([np.full((H//2,W//2,3),18.),ha]),f'{out}/h{i:02d}.webp',70)
    tot+=sum(os.path.getsize(f'{out}/{n}{i:02d}.webp') for n in'clsh')
print('묶음',name,'24방향',round(tot/1e6,2),'MB')
