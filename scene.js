"use strict";
// 3D 화면: 평면도와 같은 상태(doc)를 그대로 입체로 보여 줌
const D3=(()=>{
 const el=$("c3"),tags=$("tags");let ren,sc,cam,W=0,H=0,due=0,ok=false,sun;
 const V={a:.62,p:.92,r:1100,x:0,z:0,y:30,h:.5},G={...V},walls=[],items=new Map(),floorG=[];let only=0,roomKey="",ground,marks,planTex;
 const HI=230;
 function init(){
  if(!window.THREE)return false;
  if(THREE.ColorManagement){THREE.ColorManagement.legacyMode=false;THREE.ColorManagement.enabled=true}
  try{ren=new THREE.WebGLRenderer({canvas:el,antialias:true,preserveDrawingBuffer:false})}catch{return false}
  ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.NoToneMapping;ren.localClippingEnabled=true;
  sc=new THREE.Scene();sc.background=new THREE.Color("#e9e8e5");cam=new THREE.PerspectiveCamera(34,1,10,9000);
  // 부드러운 실내 반사
  const e=new THREE.Scene(),box=(c,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);e.add(m)};
  box("#b4b2ae",20,20,20,0,0,0);box("#ffffff",8,.2,8,0,9.6,0);box("#ffffff",.2,9,11,-9.6,2,0);box("#d9d6cf",.2,7,7,9.6,1,0);box("#6f6a62",20,.2,20,0,-9.7,0);
  const pm=new THREE.PMREMGenerator(ren);sc.environment=pm.fromScene(e,.04).texture;
  sc.add(new THREE.HemisphereLight("#ffffff","#f3ece2",.42));sun=new THREE.DirectionalLight("#fff6ea",.62);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=5;sc.add(sun,sun.target);
  ground=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:"#fff"}));ground.position.y=-1.5;ground.visible=false;sc.add(ground);
  const far=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.1}));far.position.y=-1.2;far.receiveShadow=true;sc.add(far);
  marks=new THREE.Group();sc.add(marks);ray=new THREE.Raycaster();flat=new THREE.Plane(new THREE.Vector3(0,1,0),0);M3.onload=()=>ask();ok=true;
  el.addEventListener("webglcontextlost",e=>{e.preventDefault();ok=false;say("3D 화면이 잠시 멈췄어요. 새로고침하면 배치가 그대로 다시 열려요.")});
  new ResizeObserver(size).observe(el);size();return true}
 function size(){const r=el.parentElement.getBoundingClientRect(),c=el.getBoundingClientRect();if(!c.width||!ok)return;const first=!W;W=c.width;H=c.height;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(first)fit(null,true);ask()}
 const ask=()=>{if(!due&&ok)due=requestAnimationFrame(tick)};
 const free=g=>g.traverse(o=>o.geometry&&o.geometry.dispose());

 function build(){
  if(!ok)return;
  const k=JSON.stringify([doc.rooms,doc.floor,doc.wall]);
  if(k!==roomKey){roomKey=k;for(const o of[...walls.map(w=>w.m),...floorG]){sc.remove(o);free(o)}walls.length=floorG.length=0;
   const paint=M3.plain(doc.wall,.95),cap=M3.plain("#4a4845",.9),base=M3.plain("#faf9f6",.6);
   for(const r of doc.rooms){
    const g=new THREE.PlaneGeometry(r.w,r.h).rotateX(-Math.PI/2);g.translate(r.x+r.w/2,0,r.y+r.h/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)-r.x,p.getZ(i)-r.y);
    const f=new THREE.Mesh(g,M3.floorMat(doc.floor));f.receiveShadow=true;f.userData.r=r.id;sc.add(f);floorG.push(f);
    for(const[x,z,len,a]of[[r.x+r.w/2,r.y,r.w,0],[r.x+r.w,r.y+r.h/2,r.h,90],[r.x+r.w/2,r.y+r.h,r.w,180],[r.x,r.y+r.h/2,r.h,270]]){
     const m=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(len+WALL*2,HI,WALL),[paint,paint,cap,paint,paint,paint]);b.position.set(0,HI/2,-WALL/2);b.receiveShadow=true;m.add(b);
     const s=new THREE.Mesh(new THREE.BoxGeometry(len,8,1.2),base);s.position.set(0,4,.6);s.receiveShadow=true;m.add(s);
     m.position.set(x,0,z);m.rotation.y=-rad(a);sc.add(m);walls.push({m,x,z,n:[-Math.sin(rad(a)),Math.cos(rad(a))],r,a})}}}
  const p=doc.plan;if(p){const im=planImg();if(planTex?.src!==p.src&&im.complete&&im.naturalWidth){planTex?.t.dispose();const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;planTex={src:p.src,t};ground.material.map=t;ground.material.needsUpdate=true}const b=planBox();ground.scale.set(b[2],1,b[3]);ground.position.x=b[2]/2;ground.position.z=b[3]/2}
  ground.visible=!!p&&!!planTex&&planTex.src===p.src;
  const seen=new Set;for(const it of doc.items){seen.add(it.id);const s=spec(it);let g=items.get(it.id);if(!g||g.userData.k!==s.key){if(g){sc.remove(g);free(g)}g=M3.make(s);g.userData={k:s.key,id:it.id};items.set(it.id,g);sc.add(g)}g.position.set(it.x,0,it.y);g.rotation.y=-rad(it.r)}
  for(const[id,g]of items)if(!seen.has(id)){sc.remove(g);free(g);items.delete(id)}
  const b=bounds(),cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,q=Math.max(b[2]-b[0],b[3]-b[1],300)*.78;sun.target.position.set(cx,0,cz);sun.position.set(cx+q*.5,q*1.7+300,cz+q*.62);const c=sun.shadow.camera;c.left=c.bottom=-q;c.right=c.top=q;c.near=50;c.far=q*4+900;c.updateProjectionMatrix();
  if(only&&(!room(only)||cur()&&inRoom(cur().x,cur().y)?.id!==only)){const r=cur()&&inRoom(cur().x,cur().y);fit(r||null)}mark();ask()}
 // 고른 가구 둘레와 벽까지의 거리
 let labels=[];
 function mark(){
  if(!ok)return;
  while(marks.children.length){const o=marks.children[0];marks.remove(o);o.geometry.dispose()}labels=[];const it=cur();if(!it)return;
  const bad=hits(it).length||tooBig(it),m=new THREE.MeshBasicMaterial({color:bad?"#e02d1b":"#1b5cff"}),bar=(x0,z0,x1,z1,w,y)=>{const l=Math.hypot(x1-x0,z1-z0);if(l<.5)return;const o=new THREE.Mesh(new THREE.BoxGeometry(l,.6,w),m);o.position.set((x0+x1)/2,y,(z0+z1)/2);o.rotation.y=-Math.atan2(z1-z0,x1-x0);marks.add(o)};
  if(it.type==="door"||it.type==="win"){labels.push([it.x,it.type==="win"?225:222,it.y,spec(it).name,bad]);return}
  const s=spec(it),c=corners(it,{...s,w:s.w+5,d:s.d+5},-s.d/2-2.5,s.d/2+2.5);c.forEach((a,i)=>bar(...a,...c[(i+1)%4],2.4,.8));
  for(const[v,ax,ay,bx,by]of gapLines(it)){bar(ax,ay,bx,by,1.8,.8);if(v>=12)labels.push([(ax+bx)/2,2,(ay+by)/2,meter(v),false])}
  labels.push([it.x,Math.max(s.h,60)+26,it.y,`${s.name}  ${Math.round(s.w)}×${Math.round(s.d)}cm`,bad,1])}
 const v3=()=>new THREE.Vector3(),pos=(q=V)=>[q.x+Math.sin(q.a)*Math.sin(q.p)*q.r,q.y+Math.cos(q.p)*q.r,q.z+Math.cos(q.a)*Math.sin(q.p)*q.r];
 function aim(q){cam.position.set(...pos(q));cam.lookAt(q.x,q.y,q.z);cam.updateMatrixWorld()}
 function tick(){
  due=0;if(!ok||!W)return;let far=0;for(const k in V){const d=G[k]-V[k];V[k]+=d*.2;if(Math.abs(d)>(/[aph]/.test(k)?.0008:.2))far=1;else V[k]=G[k]}
  aim(V);const C=cam.position;M3.cut.constant=HI*V.h+.5;
  for(const w of walls)w.m.children[0].scale.y=V.h,w.m.children[0].position.y=HI*V.h/2,w.m.visible=(!only||w.r.id===only)&&(C.x-w.x)*w.n[0]+(C.z-w.z)*w.n[1]>0;
  for(const f of floorG)f.visible=!only||f.userData.r===only;
  for(const it of doc.items){const g=items.get(it.id);if(!g)continue;if(it.type!=="door"&&it.type!=="win"){const r=only&&inRoom(it.x,it.y);g.visible=!only||!r||r.id===only;continue}{const w=walls.find(w=>w.a===it.r&&Math.abs((it.x-w.x)*w.n[0]+(it.y-w.z)*w.n[1])<1&&it.x>=w.r.x-1&&(!only||w.r.id===only)&&it.x<=w.r.x+w.r.w+1&&it.y>=w.r.y-1&&it.y<=w.r.y+w.r.h+1);g.visible=w?w.m.visible:!only&&!doc.rooms.length}}
  ren.render(sc,cam);drawTags();if(far)ask()}
 function drawTags(){
  while(tags.children.length<labels.length)tags.append(document.createElement("span"));while(tags.children.length>labels.length)tags.lastChild.remove();
  labels.forEach(([x,y,z,t,bad,big],i)=>{const v=v3().set(x,y,z).project(cam),e=tags.children[i];if(e.textContent!==t)e.textContent=t;e.className=(bad?"bad ":"")+(big?"big":"");e.style.display=v.z>1?"none":"";e.style.transform=`translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px) translate(-50%,-50%)`})}
 // 시점
 function fit(r,now){
  if(!ok)return;only=r&&doc.rooms.length>1?r.id:0;
  const b=r?[r.x,r.y,r.x+r.w,r.y+r.h]:doc.rooms.length?doc.rooms.reduce((b,r)=>[Math.min(b[0],r.x),Math.min(b[1],r.y),Math.max(b[2],r.x+r.w),Math.max(b[3],r.y+r.h)],[1e9,1e9,-1e9,-1e9]):bounds();
  const q={...G,x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,y:r?50:20,h:r||doc.rooms.length<2?1:.48};
  // 네 모서리가 화면 안에 들어올 때까지 거리를 조절
  const pts=[];for(const x of[b[0],b[2]])for(const z of[b[1],b[3]])for(const y of[0,r?170:120])pts.push([x,y,z]);let lo=100,hi=7000;for(let i=0;i<22;i++){q.r=(lo+hi)/2;aim(q);const t=pts.every(p=>{const v=v3().set(...p).project(cam);return Math.abs(v.x)<.93&&v.y<.84&&v.y>-.86&&v.z<1});t?hi=q.r:lo=q.r}q.r=hi;Object.assign(G,q);if(now)Object.assign(V,G);ask()}
 function look(k){
  if(!ok)return;
  const it=cur(),r=home();
  if(k==="top"){G.p=.06;G.a=0;fit(r&&it?r:null)}
  else if(k==="in"&&r){only=doc.rooms.length>1?r.id:0;let a=.5;if(it&&it.type!=="own")a=rad(180-it.r)+Math.PI+.5;Object.assign(G,{x:it?it.x:r.x+r.w/2,z:it?it.y:r.y+r.h/2,y:62,h:1,p:1.36,a,r:Math.max(330,Math.hypot(r.w,r.h)*.95)});ask()}
  else{G.p=.92;G.a=.62;fit(r&&it?r:null)}}
 // 조작
 let ray,flat;const fing=new Map();let g=null;
 const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},shoot=(x,y)=>ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam);
 const pick=(x,y)=>{shoot(x,y);const h=ray.intersectObjects([...items.values()].filter(o=>o.visible),true)[0];if(!h)return;let o=h.object;while(o&&!o.userData.id)o=o.parent;return o&&{it:item(o.userData.id),y:h.point.y}};
 const onFloor=(x,y,h=0)=>{shoot(x,y);flat.constant=-h;const p=v3();return ray.ray.intersectPlane(flat,p)&&[p.x,p.z]};
 el.onpointerdown=e=>{if(!ok)return;el.setPointerCapture(e.pointerId);const[x,y]=at(e);fing.set(e.pointerId,[x,y]);
  if(fing.size===2){const[a,b]=[...fing.values()];g={k:"two",d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}
  const h=e.button===0&&pick(x,y);if(h?.it){const f=onFloor(x,y,h.y);g={k:"item",it:h.it,h:h.y,ox:h.it.x-f[0],oy:h.it.y-f[1],x,y};choose({t:"item",id:h.it.id});return}
  g={k:e.button===2||e.shiftKey?"pan":"orbit",x,y,sx:x,sy:y}};
 const slide=(dx,dy)=>{const k=G.r*.00115,s=Math.sin(G.a),c=Math.cos(G.a);G.x-=(dx*c+dy*s*1)*k;G.z-=(-dx*s+dy*c)*k};
 el.onpointermove=e=>{if(!ok)return;const[x,y]=at(e);if(!g){if(e.pointerType==="mouse")el.style.cursor=pick(x,y)?"grab":"default";return}if(fing.has(e.pointerId))fing.set(e.pointerId,[x,y]);
  if(g.k==="two"){const v=[...fing.values()];if(v.length<2)return;const d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]),m=[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2];zoom(d/g.d);slide(m[0]-g.m[0],m[1]-g.m[1]);g.d=d;g.m=m;V.x=G.x;V.z=G.z;ask();return}
  if(g.k==="item"){if(!g.go&&Math.hypot(x-g.x,y-g.y)<4)return;g.go=1;el.style.cursor="grabbing";const f=onFloor(x,y,g.h);if(f){lock=only;place(g.it,f[0]+g.ox,f[1]+g.oy,10);lock=0;live()}return}
  const dx=x-g.x,dy=y-g.y;g.x=x;g.y=y;if(Math.hypot(x-g.sx,y-g.sy)>5)g.moved=1;if(g.k==="pan")slide(dx,dy);else{G.a-=dx*.0062;V.a=G.a;G.p=Math.min(1.48,Math.max(.05,G.p-dy*.005));V.p=G.p}ask()};
 const up=e=>{fing.delete(e.pointerId);const q=g;if(q?.k==="two"&&fing.size){const[k,v]=[...fing][0];g={k:"orbit",x:v[0],y:v[1],sx:v[0],sy:v[1],moved:1};return}g=null;el.style.cursor="";if(q?.k==="item"&&q.go)commit();if(q?.k==="orbit"&&!q.moved){const f=onFloor(q.x,q.y),r=f&&doc.rooms.find(r=>f[0]>r.x&&f[0]<r.x+r.w&&f[1]>r.y&&f[1]<r.y+r.h);const pickRoom=r&&!cur()&&r.id!==only;choose(pickRoom?{t:"room",id:r.id}:null);if(pickRoom)fit(r)}};
 el.onpointerup=up;el.onpointercancel=up;el.oncontextmenu=e=>e.preventDefault();
 const zoom=f=>{G.r=Math.max(160,Math.min(7000,G.r/f));ask()};
 el.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0011))},{passive:false});
 const shot=()=>{const s=marks.visible;marks.visible=false;aim(V);ren.render(sc,cam);const c=document.createElement("canvas");c.width=el.width;c.height=el.height;c.getContext("2d").drawImage(el,0,0);marks.visible=s;ask();return c};
 const screen=it=>{if(!ok||!W)return;const v=v3().set(it.x,0,it.y).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
 return{init,build,mark,ask,fit,look,zoom,shot,screen,V,G,get ok(){return ok},get only(){return only}};
})();
