"use strict";
// 3D 가구 모형. 폭·길이·높이·앉는 높이는 실제 규격(cm), 모양은 제품 사진을 보고 단순화했습니다.
const WOOD={"204":"#a9764e","250":"#bd8e63","260":"#b67647","223":"#a66f47","2755":"#5f4636","103":"#5c332a","205":"#cda97b","5221":"#9a6937","6652":"#6d462e",B223:"#a9764f",S104:"#54261e",
 "230":"#a4693f","103R":"#4a2320","106":"#4f231a","105":"#a8743a","804":"#57392b","608":"#42191a","6006":"#8a4a2a","6083":"#8f6c40","6081":"#a87a48","6650":"#6f4a32","6111":"#7d4e39","7637":"#8c5f33","7631":"#95602f","7770":"#5d4331","8204":"#94602f","9505":"#83482a","154":"#c08f50",S154:"#c08f50"};
const STYLE={
 "757":{hb:"tiers",base:"lid",leg:"steel"},"767":{hb:"tiers",base:"lid",leg:"steel"},
 "716":{hb:"flat",light:1,base:"lid",leg:"steel"},"715":{hb:"flat",base:"lid",leg:"steel"},
 "728":{hb:"channel",n:8,wing:1,base:"block",leg:"pin"},"708":{hb:"channel",n:6,wing:1,base:"block",leg:"pin"},
 "720":{hb:"arch",base:"round",leg:"steel"},"590":{hb:"puff",base:"lid",leg:"pin"},
 "770":{hb:"loose",base:"low"},"594":{hb:"channel",n:6,slat:1,base:"lid",leg:"pin"},
 "595":{hb:"channel",n:9,base:"lid",leg:"pin"},"703":{hb:"arch",trim:1,base:"lid",leg:"block"},
 "204":{hb:"plank",light:1,base:"plank"},"250":{hb:"slat",base:"thin",leg:"taper"},
 "260":{hb:"tall",base:"plinth"},"223":{hb:"plank",light:1,base:"thin",leg:"post"},
 "2755":{hb:"moon",base:"classic",leg:"post"},"103":{hb:"wave",base:"classic",leg:"curve"},
 "307":{hb:"roll",base:"low"},B708:{base:"block",leg:"pin"},
 // sleigh: up 윗선이 솟는 높이, foot 발치 모양, top 헤드보드 꼭대기 장식
 "230":{hb:"drawer",base:"bow",leg:"post"},"103R":{hb:"wave",base:"classic",leg:"curve",tuft:1},
 "106":{hb:"poster",base:"classic",leg:"turned"},"105":{hb:"wave",base:"classic",leg:"curve"},
 "804":{hb:"sleigh",up:14,base:"classic",leg:"curve"},"608":{hb:"panel",base:"foot"},
 "6006":{hb:"sleigh",up:22,ball:1,base:"classic",foot:"roll",leg:"stump"},"6083":{hb:"sleigh",up:5,base:"rail",foot:"roll",leg:"stump"},
 "6081":{hb:"sleigh",up:6,base:"rail",foot:"roll",leg:"stump"},"6650":{hb:"frames",n:2,up:9,base:"rail",leg:"stump"},
 "6111":{hb:"frames",n:1,up:0,base:"rail",leg:"block"},"7637":{hb:"sleigh",up:0,base:"rail",foot:"roll",leg:"stump"},
 "7631":{hb:"sleigh",up:7,base:"rail",leg:"stump"},"7770":{hb:"sleigh",up:9,ball:1,base:"rail",leg:"stump"},
 "8204":{hb:"sleigh",up:3,base:"rail",leg:"stump"},"9505":{hb:"sleigh",up:5,pad:"#7a3a2c",base:"rail",foot:"roll",leg:"stump"},
 B715:{base:"lid",leg:"steel"},B223:{base:"float",leg:"taper"},보료:{base:"mat"}
};
const SOFA={
 "772":{arm:30,up:18,back:2,leg:"pin",soft:1},"921":{arm:26,up:20,back:2,leg:"low"},"922":{arm:22,up:20,back:2,leg:"low"},
 "609":{arm:34,up:22,back:2,leg:"low",tuft:1},"604":{arm:16,up:16,back:2,leg:"pin"},
 "205":{wood:"pads",pads:["#2b3b63","#9a9a98"]},"5221":{wood:"plank"},"6652":{wood:"slat"},B223:{bed:1},
 S355:{arm:24,one:1,up:14,back:2,leg:"pin"},S104:{wood:"pads",pads:["#4a4440","#4a4440"],wave:1},
 "770":{arm:30,up:16,back:2,leg:"pin"},"353":{arm:26,up:26,back:2,leg:"low",soft:1},"355":{arm:24,one:1,up:14,back:2,leg:"pin"},
 "925":{arm:26,up:18,back:2,leg:"pin",soft:1},"928":{arm:28,up:20,back:2,leg:"pin"},"606":{arm:30,up:16,back:2,leg:"low"},
 S711:{day:1,leg:"pin"},S712:{day:1,bolster:1,leg:"pin"},
 "6650":{wood:"frames"},"154":{wood:"cloth"},S154:{wood:"cloth"},"204":{wood:"planks"},"103R":{wood:"tuft"},"804":{wood:"plank"},"2755":{wood:"moon"}
};

const M3=(()=>{
 const cache={},keep=(k,f)=>cache[k]||(cache[k]=f());
 const paper=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const tex=(c,u,v,color=true)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/u,1/v);t.anisotropy=8;if(color)t.encoding=THREE.sRGBEncoding;return t};
 const grain=()=>keep("cGrain",()=>paper(1024,256,(g,w,h)=>{g.fillStyle="#f3ece6";g.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){const y=rnd()*h,a=2+rnd()*7,p=rnd()*6;g.strokeStyle=`rgba(70,36,14,${.04+rnd()*.13})`;g.lineWidth=.5+rnd()*2;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/w*Math.PI*2+p)*a);g.stroke()}}));
 const weave=()=>keep("cWeave",()=>paper(128,128,(g,w,h)=>{g.fillStyle="#f1f1f1";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){const v=200+rnd()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x+((y/4)%2)*2,y,3,3)}}));
 const mat=(k,o)=>keep("m"+k,()=>new THREE.MeshStandardMaterial(o()));
 const fabric=c=>mat("f"+c,()=>({color:c,map:tex(weave(),9,9),bumpMap:tex(weave(),9,9,false),bumpScale:.25,roughness:.96}));
 const leather=c=>mat("l"+c,()=>({color:c,roughness:.42,envMapIntensity:.8}));
 const wood=(c,dark=1)=>mat("w"+c+dark,()=>({color:new THREE.Color(c).multiplyScalar(dark),map:tex(grain(),150,36),roughness:.52,envMapIntensity:.6}));
 const plain=(c,r=.8,m=0)=>mat("p"+c+r+m,()=>({color:c,roughness:r,metalness:m}));
 const glow=()=>mat("glow",()=>({color:"#ffe2ae",emissive:"#ffc46b",emissiveIntensity:1.1}));
 const steel=()=>plain("#d3d4d6",.25,.85),pin=()=>plain("#232324",.5,.3);

 // 텍스처가 실제 크기(cm)로 붙도록 좌표를 다시 매김
 const uv=(g,turn)=>{const p=g.attributes.position,n=g.attributes.normal,a=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));let u,v;
   if(Y>=X&&Y>=Z){u=p.getX(i);v=p.getZ(i)}else if(X>=Z){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}
   a[i*2]=turn?v:u;a[i*2+1]=turn?u:v}
  g.setAttribute("uv",new THREE.BufferAttribute(a,2));return g};
 // 모서리를 둥글린 상자. soft면 쿠션처럼 전체가 부풀어 보임
 const rbox=(w,h,d,r=.6,soft,turn)=>{const k=r>2?4:2,s=2*k+1,g=new THREE.BoxGeometry(1,1,1,s,s,s),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=new THREE.Vector3();
  r=Math.min(r,w/2,h/2,d/2);
  for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],q=[],e=[];
   c.forEach((x,j)=>{const m=Math.round((x+.5)*s);e[j]=m<=k?-1:1;q[j]=soft?x*2:m<=k?m/k-1:(m-k-1)/k});
   v.set(...q).normalize();const o=[v.x,v.y,v.z];p.setXYZ(i,...o.map((x,j)=>e[j]*(H[j]-r)+x*r));n.setXYZ(i,...o)}
  return uv(g,turn)};
 const plate=(shape,depth,b=1.4,turn)=>uv(new THREE.ExtrudeGeometry(shape,{depth:Math.max(.2,depth-2*b),bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:28}).translate(0,0,b),turn);
 const put=(g,geo,m,x=0,y=0,z=0,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,18);

 // 판재: 윗면에 실제 판재 사진. 아이르는 알갱이가 속에 있고 겉은 원단이라 화이트크림 원단으로 덮음
 const stone=id=>keep("s"+id,()=>{const t=new THREE.TextureLoader().load(`images/board-${id}.webp`,()=>M3.onload&&M3.onload());t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.center.set(.5,.5);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;if(/ceramic$/.test(id))t.repeat.set(9,9);return new THREE.MeshStandardMaterial({map:t,roughness:.32,envMapIntensity:.7})});
 const board=(g,id,w,d,y,z)=>{if(/air$/.test(id)){put(g,rbox(w,3.6,d,1.2),fabric("#ece6db"),0,y-.6,z);return}const t=2.4,geo=new THREE.BoxGeometry(w,t,d),u=geo.attributes.uv,n=geo.attributes.normal;
  for(let i=0;i<u.count;i++)if(n.getY(i)>.5){const a=u.getX(i),b=u.getY(i);u.setXY(i,(b-.5)*d/210*.98+.5,(a-.5)*w/210*1.7+.5)}
  put(g,geo,stone(id),0,y-t/2,z)};

 const leg=(g,kind,w,d,L,m,z0)=>{const xs=[-w/2+10,w/2-10],zs=[z0+12,d/2-12];
  for(const x of xs)for(const z of zs){
   if(kind==="steel")put(g,cyl(2,2,L),steel(),x,L/2,z);
   else if(kind==="pin")put(g,cyl(1.7,.8,L),pin(),x,L/2,z,0,x<0?-.12:.12);
   else if(kind==="block")put(g,rbox(13,L+16,13,2),m,x*1.02,(L+16)/2,z);
   else if(kind==="post")put(g,rbox(7,L,7,.8,0,1),m,x*1.04,L/2,z);
   else if(kind==="stump"){const s=x<0?-1:1;put(g,rbox(14,L+9,16,4.5),m,s*(w/2-7),(L+9)/2,z<0?z0+9:d/2-8);put(g,rbox(17,8,19,3.5),m,s*(w/2-8.5),4,z<0?z0+10:d/2-9.5)}
   else if(kind==="turned"){const s=x<0?-1:1,X=s*(w/2-5),Z=z<0?z0+5:d/2-5;put(g,cyl(4.6,3.4,L+20),m,X,(L+20)/2,Z);put(g,new THREE.SphereGeometry(5,16,12),m,X,5,Z);if(z>0){put(g,cyl(5,4,5),m,X,L+21,Z);put(g,new THREE.SphereGeometry(5,16,12),m,X,L+27,Z)}}
   else if(kind==="taper")put(g,cyl(3.6,1.8,L),m,x,L/2,z,z<0?-.1:.1,x<0?-.16:.16);
   else if(kind==="curve"){const s=x<0?-1:1,c=new THREE.CatmullRomCurve3([new THREE.Vector3(s*(w/2-5),L+8,z),new THREE.Vector3(s*(w/2-1),L*.75,z+2),new THREE.Vector3(s*(w/2-6),L*.3,z),new THREE.Vector3(s*(w/2-2),1.5,z+3)]);put(g,uv(new THREE.TubeGeometry(c,20,4.2,10)),m);put(g,new THREE.SphereGeometry(4.6,14,10),m,s*(w/2-2),3.4,z+3)}
  }};
 const arch=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-r);s.quadraticCurveTo(-w/2,h,-w/2+r,h);s.lineTo(w/2-r,h);s.quadraticCurveTo(w/2,h,w/2,h-r);s.lineTo(w/2,0);s.closePath();return s};
 const crown=(w,h,dip)=>{const s=new THREE.Shape(),a=w/2;s.moveTo(-a+5,0);s.bezierCurveTo(-a+9,h*.35,-a+1,h*.6,-a,h-dip);s.bezierCurveTo(-a+w*.1,h-dip*.95,-a+w*.2,h-dip*.55,-w*.2,h-dip*.28);s.bezierCurveTo(-w*.1,h,w*.1,h,w*.2,h-dip*.28);s.bezierCurveTo(a-w*.2,h-dip*.55,a-w*.1,h-dip*.95,a,h-dip);s.bezierCurveTo(a-1,h*.6,a-9,h*.35,a-5,0);s.closePath();return s};
 const apron=(w,h)=>{const s=new THREE.Shape(),a=w/2;s.moveTo(-a,h);s.lineTo(a,h);s.lineTo(a,h*.2);s.bezierCurveTo(a-w*.1,0,a-w*.14,h*.5,a-w*.26,h*.42);s.bezierCurveTo(w*.12,h*.3,w*.08,h*.05,0,h*.05);s.bezierCurveTo(-w*.08,h*.05,-w*.12,h*.3,-a+w*.26,h*.42);s.bezierCurveTo(-a+w*.14,h*.5,-a+w*.1,0,-a,h*.2);s.closePath();return s};
 // 조명이 들어간 선반
 const shelf=(g,w,h,y,z,m)=>{put(g,rbox(w,h,1,.3),plain("#8b6a4b",.8),0,y,z-4);put(g,rbox(w,1.4,9,.4),m,0,y+h/2,z);put(g,rbox(w,1.4,9,.4),m,0,y-h/2,z);for(const s of[-1,1])put(g,rbox(1.4,h,9,.4),m,s*w/2,y,z);const l=put(g,rbox(w-6,1,2,.3),glow(),0,y+h/2-1.4,z-2);l.castShadow=false};

 const skin=o=>o.kind==="원목"?wood(WOOD[o.c]||"#a9764e"):o.kind==="가죽"?leather:fabric;
 function bed(o){
  const g=new THREE.Group(),st=STYLE[o.c]||{},{w,d}=o,none=!st.hb,H=o.h,S=none?H:o.s||45,wd=o.kind==="원목",tint=WOOD[o.c]||"#a9764e";
  const m=wd?wood(tint):skin(o)(o.color),m2=wd?wood(tint,.72):o.accent?skin(o)(o.accent):m,z0=-d/2,f=d/2;
  const T=none?0:({roll:34,puff:20,channel:12,loose:16,tall:5,wave:7,moon:7,plank:7,slat:6,drawer:6,poster:8,sleigh:13,panel:9,frames:8}[st.hb]||12),z=z0+T,zc=(z+f)/2,D=f-z,L={lid:14,block:13,round:9,low:0,plank:0,plinth:0,thin:S-21,classic:S-22,rail:S-22,bow:S-22,foot:0,float:S-21,mat:0}[st.base]??14;
  // 하부
  const frame=(h,ww=w,dd=D)=>put(g,rbox(ww,h,dd,Math.min(3.2,h/2)),m,0,S-.8-h/2,zc);
  if(st.base==="lid"){frame(13);put(g,rbox(w-3,S-14-L,D-2,3),m,0,L+(S-14-L)/2,zc)}
  if(st.base==="round"){frame(12,w-10,D-5);put(g,rbox(w,S-13-L+4,D+2,11),m,0,L+(S-13-L+4)/2,zc-1)}
  if(st.base==="block"){frame(12);const h=S-13-L,n=Math.max(3,Math.round(w/33)),k=Math.max(4,Math.round(D/36));put(g,rbox(w-8,h,D-6,2),m,0,L+h/2,zc);for(let i=0;i<n;i++)put(g,rbox(w/n-.6,h,8,3.4,1),m,-w/2+w/n*(i+.5),L+h/2,f-5);for(let i=0;i<k;i++)for(const s of[-1,1])put(g,rbox(8,h,D/k-.6,3.4,1),m,s*(w/2-4),L+h/2,z+D/k*(i+.5))}
  if(st.base==="low"){put(g,rbox(w-8,8,D-6,1),o.accent?m2:plain("#2a2a2b",.7),0,4,zc);frame(13);put(g,rbox(w-1,S-21,D-1,3.5),m,0,7+(S-21)/2,zc)}
  if(st.base==="plank"){put(g,rbox(w-3,S-4,D-3,.5),m2,0,(S-4)/2,zc);const n=Math.round(w/14),k=Math.round(D/18);for(let i=0;i<n;i++)put(g,rbox(w/n-.5,S-8,2.4,.4,0,1),m,-w/2+w/n*(i+.5),(S-8)/2+1,f-1.2);for(let i=0;i<k;i++)for(const s of[-1,1])put(g,rbox(2.4,S-8,D/k-.5,.4,0,1),m,s*(w/2-1.2),(S-8)/2+1,z+D/k*(i+.5));for(const s of[-1,1])put(g,rbox(5,5,D,.6),m,s*(w/2-2.5),S-3,zc);put(g,rbox(w,5,5,.6),m,0,S-3,f-2.5)}
  if(st.base==="thin"||st.base==="plinth"){const h=13,pl=st.base==="plinth";put(g,rbox(w-(pl?0:5),h,D-3,2),fabric(pl?"#cfccc6":"#5b4c41"),0,S-.8-h/2,zc);if(pl){for(const s of[-1,1])put(g,rbox(w/2-1,S-16,D-4,.6),m,s*w/4,(S-16)/2,zc)}else put(g,rbox(w,7,D,.8),m,0,S-17.5,zc)}
  if(st.base==="classic"){for(const s of[-1,1])put(g,rbox(6,18,D,1),m,s*(w/2-5),S-10,zc);put(g,rbox(w-12,6,D-4,.5),m2,0,S-6,zc);put(g,plate(apron(w-6,22),6,1.2),m,0,S-21,f-6)}
  if(st.base==="rail"){for(const s of[-1,1])put(g,rbox(7,20,D,1.2),m,s*(w/2-5),S-11,zc);if(st.foot!=="roll")put(g,rbox(w-8,20,7,1.2),m,0,S-11,f-5);put(g,rbox(w-12,6,D-4,.5),m2,0,S-6,zc)}
  if(st.foot==="roll"){const o=put(g,cyl(8,8,w-4),m,0,S-9,f-8,0,Math.PI/2);o.geometry=uv(o.geometry,1);put(g,rbox(w-10,12,5,1),m,0,S-18,f-8)}
  if(st.base==="bow"){const q=new THREE.Shape(),a=w/2;q.moveTo(-a,0);q.lineTo(-a,22);q.lineTo(a,22);q.lineTo(a,0);q.quadraticCurveTo(0,13,-a,0);put(g,plate(q,4,.6),m,0,S-23,f-5);for(const s of[-1,1])put(g,rbox(4,20,D,.6),m,s*(w/2-2),S-11,zc);put(g,rbox(w-8,6,D-4,.5),m2,0,S-6,zc)}
  if(st.base==="foot"){for(const s of[-1,1])put(g,rbox(5,20,D,.8),m,s*(w/2-6),S-11,zc);put(g,rbox(w-12,6,D-4,.5),m2,0,S-6,zc);put(g,rbox(w-4,S+8,6,1),m,0,(S+8)/2+6,f-6);put(g,rbox(w,4,11,1.2),m,0,S+16,f-6);put(g,rbox(w,4,11,1.2),m,0,9,f-6);put(g,rbox(w-30,S-16,3,1.4,1),fabric(o.color),0,S/2+11,f-2.4);for(const s of[-1,1])for(const z of[f-6,z0+6])put(g,new THREE.SphereGeometry(5.4,16,12),m,s*(w/2-8),5,z)}
  if(st.base==="float"){put(g,rbox(w-6,11,D-6,1.6),fabric("#5f564d"),0,S-6.3,zc);put(g,rbox(w,3,D,1),m,0,S-13,zc);put(g,rbox(w-12,10,D-12,.8),m,0,S-19,zc)}
  if(st.base==="mat"){put(g,rbox(w,H,D,2.5),m,0,H/2,zc);put(g,rbox(w-12,1.2,D-26,.5),plain("#ece6da",.95),0,H+.2,zc+8);return g}
  if(st.leg)leg(g,st.leg,w,d,st.leg==="curve"||st.leg==="stump"||st.leg==="turned"?S-20:st.base==="float"?S-21:st.base==="bow"||st.base==="rail"?S-18:L+1,st.leg==="block"?m2:m,z0+(/^(thin|classic|rail|bow)$/.test(st.base)?0:T*.4));
  board(g,o.board,w-(st.base==="foot"?18:st.base==="thin"||st.base==="plinth"||st.base==="float"?9:13),D-(st.base==="foot"?16:st.foot==="roll"?18:st.base==="thin"?8:9),S,zc-(st.base==="foot"?5:st.foot==="roll"?6:T?1:0));
  // 헤드보드
  const y0=Math.max(4,S-16),h=H-y0,zh=z0+T/2;
  if(st.hb==="tiers"){for(let i=0;i<2;i++)put(g,rbox(w,h/2-.3,T,4.6),m,0,y0+h/4+i*h/2,zh)}
  if(st.hb==="flat"){if(st.light){const a=w*.62,b=15,y=H-22,s=(w-a)/2;put(g,rbox(w,y-b/2-y0,T,2.4),m,0,(y0+y-b/2)/2,zh);put(g,rbox(w,H-y-b/2,T,2.4),m,0,(H+y+b/2)/2,zh);for(const q of[-1,1])put(g,rbox(s+2,b+4,T,2.2),m,q*(w/2-s/2-.2),y,zh);shelf(g,a,b,y,zh+1,wood("#8a5f3c"))}else put(g,rbox(w,h,T,2.6),m,0,y0+h/2,zh)}
  if(st.hb==="channel"){const a=st.wing?w-14:w,c=a/st.n,top=st.slat?H-5:H;put(g,rbox(a,top-y0,5,1.5),m,0,(top+y0)/2,z0+2.5);for(let i=0;i<st.n;i++)put(g,rbox(c-(st.slat?3:.5),top-y0-(st.slat?5:0),T-3,4,1),m,-a/2+c*(i+.5),(top+y0)/2,z0+4+T/2-1.5);
   if(st.wing)for(const s of[-1,1])put(g,rbox(7.5,h,27,3.4),m,s*(w/2-3.75),y0+h/2,z0+13.5);
   if(st.slat){for(let i=1;i<st.n;i++)put(g,rbox(1.4,top-y0-8,T-2,.4,0,1),wood("#b98a4e"),-a/2+c*i,(top+y0)/2,z0+4+T/2-1);put(g,rbox(w,5,T+7,.8),wood("#b98a4e"),0,H-2.5,z0+(T+7)/2)}}
  if(st.hb==="arch"){const r=Math.min(w*.24,h*.62);if(st.trim){put(g,plate(arch(w,h,r),T-2,1.6),m2,0,y0,z0);put(g,plate(arch(w-7,h-3.5,r-3),5,2),m,0,y0,z0+T-5);for(const s of[-1,0,1])put(g,new THREE.SphereGeometry(2,14,10),m2,s*w*.2,H-26,z0+T)}else put(g,plate(arch(w,h,r),T,3.4),m,0,y0,z0)}
  if(st.hb==="puff"){const q=(H-S+9)/2;for(let i=0;i<2;i++)for(const s of[-1,1])put(g,rbox(w/2-.4,q+3,T-i*3,8.5,1),m,s*w/4,S-9+q*(i+.5),z0+T/2+(i?-1:1),-.04);put(g,rbox(w-8,h,5,2),m,0,y0+h/2-2,z0+2.5)}
  if(st.hb==="loose"){put(g,rbox(w,S-8,T+2,3),m,0,8+(S-8)/2,zh);for(const s of[-1,1])put(g,rbox(w*.48,H-S+2,16,7.5,1),o.accent?fabric(o.color):m,s*w*.25,S+(H-S)/2-1,z0+12,-.16)}
  if(st.hb==="roll"){put(g,rbox(w,S,T,6),m,0,S/2,zh);for(let i=0;i<2;i++)put(g,rbox(w-2,(H-S)/2+6,T-4-i*6,10,1),m,0,S+(H-S)/4*(1+2*i)-1,z0+T/2-i*2,-.06)}
  if(st.hb==="plank"){const b=st.light?17:0,top=H-b-2;put(g,rbox(w,top,3,.4),m2,0,top/2,z0+1.5);const n=Math.round(w/15);for(let i=0;i<n;i++)put(g,rbox(w/n-.5,top-4,3,.4,0,1),m,-w/2+w/n*(i+.5),top/2+2,z0+4);if(b)shelf(g,w-1.4,b,H-b/2-1,z0+5,m)}
  if(st.hb==="slat"){put(g,rbox(w,H-12,2.5,.4),m2,0,(H-12)/2+12,z0+1.3);const n=Math.round(w/6.5);for(let i=0;i<n;i++)put(g,rbox(w/n-1.7,H-14,3,.5,0,1),m,-w/2+w/n*(i+.5),(H-14)/2+13,z0+4);put(g,rbox(w,2,T,.5),m,0,H-1,zh)}
  if(st.hb==="tall"){for(let i=0;i<3;i++)put(g,rbox(w/3-.5,H,T,.6,0,1),m,-w/2+w/3*(i+.5),H/2,zh)}
  if(st.hb==="moon"){const s=new THREE.Shape();s.moveTo(-w/2+3,0);s.lineTo(-w/2,H-4);s.quadraticCurveTo(0,H-11,w/2,H-4);s.lineTo(w/2-3,0);s.closePath();const k=new THREE.Path();const cy=H+w*.2,R=w*.44;k.absarc(0,cy,R,Math.PI*1.24,Math.PI*1.76,false);k.absarc(0,cy+5.5,R,Math.PI*1.76,Math.PI*1.24,true);s.holes.push(k);put(g,plate(s,T,.8),m,0,1,z0)}
  if(st.hb==="wave"){put(g,plate(crown(w,H-12,17),T-1,1.3),m2,0,12,z0);put(g,plate(crown(w-18,H-y0-10,14),3,1),m,0,y0+3,z0+T-2.6);for(const s of[-1,1])put(g,rbox(7,H-18,8,1.6,0,1),m2,s*(w/2-4.5),(H-18)/2,z0+4)}
  if(st.hb==="drawer"){put(g,rbox(w-10,H-12,3,.4),m2,0,(H-12)/2+12,z0+1.5);const b=S-4,q=(H-b-3)/3;for(let i=0;i<3;i++)put(g,rbox(w-16,q-1.2,3,.6),m,0,b+q*(i+.5),z0+4);for(const s of[-1,1])put(g,rbox(4,H-10,T,.6,0,1),m,s*(w/2-7),(H-10)/2+10,zh);put(g,rbox(w-10,3,T,.6),m,0,H-1.5,zh)}
  if(st.hb==="poster"){put(g,plate(crown(w-18,H-14,17),5,1.2),m,0,14,z0+1);put(g,plate(crown(w-38,H-S-12,11),2,.8),m2,0,S+3,z0+6);for(const s of[-1,1]){const X=s*(w/2-5);put(g,cyl(3.2,4.4,H-26),m,X,(H-26)/2+14,z0+5);for(const[y,q]of[[S+12,5],[H-24,4.6],[H-9,3.4]])put(g,new THREE.SphereGeometry(q,16,12),m,X,y,z0+5)}}
  if(st.hb==="sleigh"){const t=st.up||0,p=new THREE.Shape(),a=w/2-5,h=H-12;p.moveTo(-a,0);p.lineTo(-a,h-t);if(t)p.bezierCurveTo(-a*.6,h-t,-a*.45,h,0,h),p.bezierCurveTo(a*.45,h,a*.6,h-t,a,h-t);else p.lineTo(a,h);p.lineTo(a,0);p.closePath();put(g,plate(p,6,1),m,0,12,z0+5);
   const i=new THREE.Shape(),b=a-9,k=h-S-2;i.moveTo(-b,0);i.lineTo(-b,k-t*.9-5);if(t)i.bezierCurveTo(-b*.6,k-t*.9-5,-b*.45,k-5,0,k-5),i.bezierCurveTo(b*.45,k-5,b*.6,k-t*.9-5,b,k-t*.9-5);else i.lineTo(b,k-5);i.lineTo(b,0);i.closePath();put(g,plate(i,2.4,.8),st.pad?leather(st.pad):m2,0,S+5,z0+11);
   for(const s of[-1,1]){put(g,rbox(9,H-t-4,11,3.4,0,1),m,s*(w/2-4.5),(H-t-4)/2,z0+7);const o=put(g,cyl(5.6,5.6,10),m,s*(w/2-5),H-t-5,z0+5.6,0,Math.PI/2);o.geometry=uv(o.geometry)}
   if(!t){const o=put(g,cyl(5.6,5.6,w-8),m,0,H-5.6,z0+5.6,0,Math.PI/2);o.geometry=uv(o.geometry,1)}if(st.ball)for(const s of[-1,1])put(g,new THREE.SphereGeometry(6.4,18,14),m,s*(w/2-6),H-t-5,z0+6.4)}
  if(st.hb==="panel"){put(g,rbox(w-8,H-8,5,.8),m,0,(H-8)/2+6,z0+3);put(g,rbox(w,4,T+3,1.2),m,0,H-2,zh+1);put(g,rbox(w-4,3,T+1,1),m,0,H-5.5,zh+.5);put(g,rbox(w-34,H-S-26,3.4,1.6,1),fabric(o.color),0,(H+S)/2-1,z0+6);for(const s of[-1,1])put(g,rbox(9,H-8,T-1,1.2,0,1),m,s*(w/2-8.5),(H-8)/2+4,zh)}
  if(st.hb==="frames"){const t=st.up||0,y=S+2,n=st.n,c=n>1?(w-44)/n:w-64;put(g,rbox(w-8,9,6,1),m,0,y+2,zh);if(t)put(g,plate(crown(w-10,19,t),5,1),m,0,H-19,z0+2);else put(g,rbox(w,8,7,.8),m,0,H-4,zh);
   for(let i=0;i<n;i++)put(g,rbox(c-5,H-y-18,3.4,1),m2,(i-(n-1)/2)*c,(H+y)/2-5,zh);for(const s of[-1,1])for(const q of n>1?[0,18]:[0,12,24])put(g,rbox(q?4:8,H-(q?y+6:t*.5),q?5:8,1.2,0,1),m,s*(w/2-4-q),q?(H+y)/2-3:(H-t*.5)/2,zh);if(n>1)put(g,rbox(5,H-y-14,5,1,0,1),m,0,(H+y)/2-5,zh)}
  if(st.tuft){const a=w-24,b=H-S-15,c=leather(o.color&&o.kind!=="원목"?o.color:"#1d5566");put(g,rbox(a,b,5,2.4,1),c,0,S+b/2+4,z0+T);for(let y=0;y<3;y++)for(let i=0;i<7-(y%2);i++)put(g,new THREE.SphereGeometry(1.1,8,6),c,(i-(6-(y%2))/2)*a/7.4,S+b/2+4+(y-1)*b*.27,z0+T+2.6);put(g,rbox(w-34,11,2,1,1),c,0,S-10,f-1)}
  // 베개
  if(!none){const n=w>135?2:1,pw=Math.min(62,w*.4),pm=mat("pillow",()=>({color:"#f6f3ec",roughness:1}));for(let i=0;i<n;i++)put(g,rbox(n>1?pw:Math.min(64,w*.58),13,38,6.4,1),pm,n>1?(i?1:-1)*(w*.235):0,S+7,z+24,.16)}
  return g}

 function sofa(o){
  const g=new THREE.Group(),st=SOFA[o.c]||{arm:20,up:18,back:2,leg:"pin"},{w,d}=o,H=o.h,S=o.s||(st.bed?H:Math.min(43,H*.46)),z0=-d/2,f=d/2,wd=!!st.wood||st.bed;
  const tint=WOOD[o.c]||"#a9764e",m=wd?wood(tint):skin(o)(o.color),c2=wd?wood(tint,.75):skin(o)(o.accent||o.color);
  if(st.bed){put(g,rbox(w-5,13,d-5,2),fabric("#5b4c41"),0,S-7.3,0);put(g,rbox(w,6,d,.8),m,0,S-17,0);leg(g,"taper",w,d,S-19,m,z0);board(g,o.board,w-12,d-12,S,0);return g}
  if(st.day){const L=13;put(g,rbox(w,S-L-1,d,2.6),m,0,L+(S-L-1)/2,0);leg(g,"pin",w,d,L,m,z0);board(g,o.board,w-12,d-12,S,0);if(st.bolster){const r=(H-S)/2,o=put(g,cyl(r,r,w-30),c2,0,S+r,z0+14,0,Math.PI/2);o.geometry=uv(o.geometry)}else put(g,rbox(w-26,H-S,34,4.4,1),c2,0,(S+H)/2,z0+20);return g}
  if(wd){const a=9,B=8;
   put(g,rbox(w-4,13,d-6,1),m,0,S-8,1);put(g,plate(apron(w-8,15),4,1),m,0,S-18,f-5);
   for(const s of[-1,1]){put(g,rbox(a,S+20,a,1.4,0,1),m,s*(w/2-a/2),(S+20)/2,f-a/2);put(g,rbox(a,H-5,a,1.4,0,1),m,s*(w/2-a/2),(H-5)/2,z0+a/2);put(g,rbox(a+2,4,d-4,1.4),m,s*(w/2-a/2),S+20,1);for(let i=1;i<4;i++)put(g,rbox(3,18,4,.6,0,1),m,s*(w/2-a/2),S+9,z0+d*i/4)}
   const bw=w-a*2,bh=H-S,by=S-2;
   if(st.wood==="planks"){put(g,rbox(bw+4,bh+6,4,.6),c2,0,S+bh/2-4,z0+2.5);const n=Math.round(bw/13);for(let i=0;i<n;i++)put(g,rbox(bw/n-.6,bh-20,2.4,.5,0,1),m,-bw/2+bw/n*(i+.5),S+(bh-20)/2+1,z0+5.4);shelf(g,bw,12,H-9,z0+6,m)}
   else if(st.wood==="frames"){put(g,plate(crown(bw+4,16,7),5,1),m,0,H-16,z0+1);put(g,rbox(bw,7,5,1),m,0,S+3,z0+4);for(const s of[-1,1]){put(g,rbox(bw/2-34,bh-18,4,1),c2,s*(bw/4-2),S+bh/2-2,z0+4);put(g,rbox(5,bh-10,5,1,0,1),m,s*(bw/2-14),S+bh/2-2,z0+4)}put(g,rbox(6,bh-10,5,1,0,1),m,0,S+bh/2-2,z0+4)}
   else if(st.wood==="cloth"){put(g,rbox(bw,7,5,1),m,0,H-5,z0+4);put(g,rbox(bw*.6,3,5,1),m,0,H-1.5,z0+4);put(g,rbox(bw,7,5,1),m,0,S+3,z0+4);put(g,rbox(16,bh-9,4,.8,0,1),m,0,S+bh/2,z0+4);const c=bw*.3,h=bh-14;for(const s of[-1,1]){put(g,rbox(4,bh-9,4,.8,0,1),m,s*(c+11),S+bh/2,z0+4);for(let i=0;i<5;i++)put(g,rbox(c/5-.3,h,8,3,1),fabric(o.color),s*(9+c/5*(i+.5)),S+bh/2,z0+8)}}
   else if(st.wood==="tuft"){const c=leather("#2d5f6c"),q=bh*.66;put(g,plate(crown(bw+8,bh+4,13),5,1),m,0,by-2,z0+1);put(g,rbox(bw-16,q,6,2.6,1),c,0,S+q/2+3,z0+8);for(let y=0;y<3;y++)for(let i=0;i<9-(y%2);i++)put(g,new THREE.SphereGeometry(1.1,8,6),c,(i-(8-(y%2))/2)*(bw-16)/9.4,S+q/2+3+(y-1)*q*.27,z0+11)}
   else if(st.wood==="moon"){const s=new THREE.Shape(),k=new THREE.Path(),R=bw*.46,cy=bh+bw*.24;s.moveTo(-bw/2+2,0);s.lineTo(-bw/2-3,bh-1);s.quadraticCurveTo(0,bh-11,bw/2+3,bh-1);s.lineTo(bw/2-2,0);s.closePath();k.absarc(0,cy,R,Math.PI*1.3,Math.PI*1.7,false);k.absarc(0,cy+5,R,Math.PI*1.7,Math.PI*1.3,true);s.holes.push(k);put(g,plate(s,5,.8),m,0,S,z0+1)}
   else if(st.wood==="slat"){put(g,rbox(bw,9,5,1),m,0,H-5,z0+B/2);put(g,rbox(bw,6,5,1),m,0,S+3,z0+B/2);const n=Math.round(bw/13);for(let i=0;i<n;i++)put(g,rbox(bw/n*.62,bh-10,3,.6,0,1),m,-bw/2+bw/n*(i+.5),S+bh/2,z0+B/2)}
   else{put(g,plate(crown(bw+6,bh+2,12),5,1),st.wood==="pads"?m:c2,0,by,z0+1);if(st.wood==="plank")put(g,plate(crown(bw-16,bh-10,9),2.5,.8),m,0,by+4,z0+5);else for(const[i,s]of[[0,-1],[1,1]])put(g,rbox(bw/2-8,bh*.62,9,4,1),(o.c==="S104"?leather:fabric)(st.pads[i]),s*bw/4,S+bh*.42,z0+10,-.06)}
   board(g,o.board,bw-4,d-20,S,5);return g}
  const L=st.leg==="pin"?13:4,A=st.arm,bt=20,iw=w-A*2;
  put(g,rbox(w,S-L-1,d-2,3.4),m,0,L+(S-L-1)/2,0);
  if(A){for(const s of[-1,1])if(st.one&&s>0)put(g,rbox(A,S-L-4,d-4,2.4),c2,s*(w/2-A/2),L+(S-L-4)/2+6,0);else put(g,rbox(A,S+st.up-L,d,st.soft?9:4.5),m,s*(w/2-A/2),L+(S+st.up-L)/2,0);put(g,rbox(iw+4,S+st.up-L,10,4),m,0,L+(S+st.up-L)/2,z0+5)}
  for(const s of iw>250?[-1.4,0,1.4]:[-1,1])put(g,rbox(Math.min(iw/(iw>250?3:2)-1,92),H-S+3,bt,8.5,1),c2,iw>250?s/1.4*iw/3:s*Math.min(iw/4,iw/2-30),S+(H-S)/2,z0+(A?16:12),-.14);
  if(st.leg==="pin")leg(g,"pin",w,d,L,m,z0);else for(const x of[-1,1])for(const z of[z0+8,f-8])put(g,rbox(12,L,6,.6),steel(),x*(w/2-14),L/2,z);
  board(g,o.board,iw-4,d-(A?32:28),S,A?13:11);return g}

 // 내 가구, 문, 창문
 function own(o){const g=new THREE.Group(),{w,d,h}=o,m=plain("#e4e0d8",.7),n=Math.max(1,Math.round(w/55));put(g,rbox(w,h,d,.8),m,0,h/2,0);
  if(h>60)for(let i=0;i<n;i++){put(g,rbox(w/n-1,h-6,1,.3),plain("#efece6",.6),-w/2+w/n*(i+.5),h/2+1,d/2);put(g,rbox(1,Math.min(24,h*.2),1.6,.4),plain("#8d8a84",.4),-w/2+w/n*(i+.5)+(i%2?-1:1)*(w/n/2-5),h*.5,d/2+1)}return g}
 let cut;const clip=m=>{if(!m.clippingPlanes){m.clippingPlanes=[cutPlane()]}return m},cutPlane=()=>cut||(cut=new THREE.Plane(new THREE.Vector3(0,-1,0),231));
 function door(o){const g=new THREE.Group(),{w}=o,h=205;for(const s of[-1,1])put(g,rbox(5,h+5,6,.5),clip(plain("#f7f6f3",.61)),s*(w/2+1),(h+5)/2,0);put(g,rbox(w+7,6,6,.5),clip(plain("#f7f6f3",.61)),0,h+3,0);put(g,rbox(w-3,h,3,.4,0,1),clip(wood("#c9a57d")),0,h/2,0);put(g,rbox(9,2,5,.8),clip(plain("#57565a",.3,.6)),w/2-11,98,3);return g}
 function win(o){const g=new THREE.Group(),{w}=o,h=125,y=85,fr=clip(plain("#f7f6f3",.5));const p=put(g,new THREE.PlaneGeometry(w,h),clip(keep("pane",()=>new THREE.MeshBasicMaterial({color:"#d6e7f2"}))),0,y+h/2,1.4);p.castShadow=false;
  for(const s of[-1,0,1])put(g,rbox(4,h+4,5,.5),fr,s*(w/2),y+h/2,1);for(const t of[0,1])put(g,rbox(w+4,4,t?5:9,.5),fr,0,y+t*h,t?1:2.5);return g}

 const floors={oak:["밝은 마루","#d2ab7f"],walnut:["진한 마루","#8f6543"],tile:["타일","#d9d7d2"],jang:["장판","#dcc08c"]};
 const floorPaper=t=>keep("cf"+t,()=>paper(1024,1024,(g,w,h)=>{const c=floors[t][1];g.fillStyle=c;g.fillRect(0,0,w,h);
  if(t==="tile"){const n=4,q=w/n;for(let i=0;i<n*n;i++){g.fillStyle=`rgba(${rnd()>.5?"255,255,255":"90,84,76"},${rnd()*.07})`;g.fillRect(i%n*q,(i/n|0)*q,q,q)}g.strokeStyle="rgba(120,114,106,.5)";g.lineWidth=3;for(let i=0;i<n;i++){g.strokeRect(i*q,-5,q,h+10);g.strokeRect(-5,i*q,w+10,q)}return}
  if(t==="jang"){for(let i=0;i<500;i++){g.fillStyle=`rgba(120,80,20,${rnd()*.05})`;g.fillRect(rnd()*w,rnd()*h,60+rnd()*200,1+rnd()*2)}return}
  const rows=8,q=h/rows;for(let r=0;r<rows;r++){let x=-rnd()*400;while(x<w){const l=300+rnd()*330;g.save();g.beginPath();g.rect(x,r*q,l,q);g.clip();g.fillStyle=`rgba(${rnd()>.5?"255,240,215":"70,38,14"},${rnd()*.15})`;g.fillRect(x,r*q,l,q);
   for(let i=0;i<14;i++){g.strokeStyle=`rgba(80,44,16,${.03+rnd()*.1})`;g.lineWidth=.6+rnd()*1.8;const y=r*q+rnd()*q,a=rnd()*9;g.beginPath();for(let s=0;s<=l;s+=24)g.lineTo(x+s,y+Math.sin(s/l*4+a)*5);g.stroke()}
   g.strokeStyle="rgba(50,28,10,.34)";g.lineWidth=2;g.strokeRect(x,r*q,l,q);g.restore();x+=l}}}));
 const floorMat=t=>mat("fl"+t,()=>({map:tex(floorPaper(t),t==="tile"?240:120*1.4,t==="tile"?240:120*1.4),roughness:t==="tile"?.35:.6,envMapIntensity:.5}));
 // 침대·쇼파 모형의 바깥 크기를 제품 치수에 정확히 맞춤
 const exact=(g,o)=>{g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),v=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=[o.w/v.x,o.h/v.y,o.d/v.z],w=new THREE.Group();g.scale.set(...k);g.position.set(-c.x*k[0],-b.min.y*k[1],-c.z*k[2]);w.add(g);return w};
 return{make:o=>{const g=({bed,sofa,own,door,win})[o.type](o);return o.type==="bed"||o.type==="sofa"?exact(g,o):g},floors,floorPaper,floorMat,plain,rbox,uv,get cut(){return cutPlane()}};
})();
