import sys,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
src,out=sys.argv[1],Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
im=Image.open(src).convert("RGB"); im=im.resize((1200,round(im.height*1200/im.width)),Image.LANCZOS)
a=np.asarray(im).astype(np.float32)/255
bg=np.median(np.concatenate([a[:60].reshape(-1,3),a[:, :60].reshape(-1,3)]),0)
d=np.abs(a-bg).max(2); ch=nd.gaussian_filter(a[...,0]-a[...,2],2.5); cb=float(bg[0]-bg[2]); dd=nd.gaussian_filter(d,1.2)
print("croma fundo",cb,"croma peca",float(np.median(ch[dd>.15])))
m=(dd>0.10)|((ch<cb*.5)&(dd>.025))
l,n=nd.label(m); m=l==(np.argmax(nd.sum(m,l,range(1,n+1)))+1)
m=nd.binary_fill_holes(nd.binary_closing(m,iterations=3)); m=nd.binary_opening(m,iterations=5); l,n=nd.label(m); m=l==(np.argmax(nd.sum(m,l,range(1,n+1)))+1)
m=nd.binary_erosion(m,iterations=2); al=np.clip(nd.gaussian_filter(m.astype(np.float32),1.1),0,1)
print("bg",bg,"cobertura",m.mean(),"bbox",[ (s.start,s.stop) for s in nd.find_objects(m.astype(int))[0]])
L=(a@np.array([.2126,.7152,.0722],np.float32)); med=np.median(L[m]); r=L/med
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055)
cores=[("preto","Preto","#262626"),("off-white","Off-white","#EDE8DC"),("cinza","Cinza","#A9AAAB"),("marinho","Marinho","#232D42"),("azul-claro","Azul-claro","#A9C2DE"),("verde-militar","Verde-militar","#535A41"),("vinho","Vinho","#5A2430"),("marrom","Marrom","#59443A")]
BG=np.array([0xEA,0xE7,0xE0])/255
sh=nd.gaussian_filter(np.roll(al,14,0),16)*.20
tiles=[]
for s,nome,h in cores:
  c=lin(np.array([int(h[i:i+2],16) for i in (1,3,5)])/255)
  dark=c.mean()<.12
  x=c*(np.clip(r,.05,1.6)[...,None]**(2.0 if dark else 1.9))
  if dark: x=x+np.clip(r-.95,0,.4)[...,None]*.035
  g=np.clip(srgb(x),0,1)
  Image.fromarray((np.dstack([g,al])*255).round().astype("uint8"),"RGBA").resize((800,round(im.height*800/1200)),Image.LANCZOS).save(out/f"moletom-{s}.webp",quality=90,method=4)
  b=BG*(1-sh[...,None]); t=g*al[...,None]+b*(1-al[...,None])
  tiles.append((nome,Image.fromarray((t*255).round().astype("uint8"))))
W=600;H=round(tiles[0][1].height*W/1200);f=ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf",24)
S=Image.new("RGB",(W*4+36,(H+64)*2),"#FAF9F6");D=ImageDraw.Draw(S)
for i,(nm,t) in enumerate(tiles):
  x=(i%4)*(W+12);y=(i//4)*(H+64);S.paste(t.resize((W,H),Image.LANCZOS),(x,y));D.text((x+16,y+H+14),nm,fill="#222",font=f)
S.save(out/"paleta.png");

z=Image.new("RGB",(1200,600))
for i,k in enumerate((0,1)): z.paste(tiles[k][1].crop((60,120,660,720)),(i*600,0))
z.save(out.parent.parent/"zoom_tmp.png") if False else z.save("zoom.png")
