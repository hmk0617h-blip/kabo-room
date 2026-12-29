"use strict";
// 방·가구 상태와 평면도. 좌표는 모두 cm, r은 시계 방향 각도, r=0이면 헤드보드가 위쪽 벽.
const $=id=>document.getElementById(id),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const from=n=>`₩ ${n.toLocaleString("ko-KR")} ~`; // 시작 가격 표시
const SIZES={S:"싱글",SS:"슈퍼싱글",Q:"퀸",K:"킹",K3:"라지킹"};
const COLORS={딥블루:"#2b3b63",애쉬그레이:"#9a9a98",화이트크림:"#e6dfd3",올리브그린:"#3d5238",얼그레이오렌지:"#a8562f",엘리펀트차콜:"#5a6068",포레스트그린:"#1f5a50",스노우실버:"#dcd5c9",다크나잇블랙:"#26272b",크림화이트:"#e5ddd0",오트밀그레이:"#b9afa5",다크블랙:"#26272b",카멜오렌지:"#b0672f",아이보리:"#e0d6c8",그레이:"#8e8d8c",그린:"#35563f"};
// 제품 소개 줄에는 공식몰에 있는 사이즈만 적음
const sizeText=x=>{const k=[...new Set(x.f.flatMap(f=>Object.keys(f.sku)))];return Object.keys(SIZES).filter(z=>k.includes(z)).map(z=>SIZES[z]).concat(k.filter(z=>!SIZES[z])).join(", ")};
const ALL=[...BEDS.map(x=>({...x,t:sizeText(x),type:"bed"})),...SOFAS.map(x=>({...x,t:sizeText(x),type:"sofa"}))],byId=id=>ALL.find(x=>x.id===id);
const Bd=id=>BOARDS.find(b=>b.id===id);

// 시작 가격 = (정가 + 판재 + 가장 저렴한 보료) × 할인율. 단단한 판재는 SE, SE가 없거나 쿠션형이면 추가금 없는 보료
const table=(f,z)=>f.opt||z,fits=(t,id)=>ADD[t][id]!=null;
const extra=(t,id)=>ADD[t][id]+(Bd(id).feel!=="쿠션"&&BORYO[t].SE<0?BORYO[t].SE:0);
const price=(f,z,id)=>{const[,p,s]=f.sku[z];return Math.round((p+extra(table(f,z),id))*s/p)};
const baseBoard=(f,z)=>{const t=table(f,z);return Object.keys(ADD[t]).sort((a,b)=>extra(t,a)-extra(t,b))[0]};
// 상품 페이지에서 확인한 규격만 사용. 없으면 방에 놓을 수 없음
const rawDim=(x,f,z)=>f.dims?.[z];
const dimOf=(x,f,z)=>{const m=(rawDim(x,f,z)||"").match(/^(\d+)\(W\) × (\d+)\(D\) × (\d+)[^(]*\(H\)(?:\((\d+)\))?/);return m&&{w:m[1]/10,d:m[2]/10,h:m[3]/10,s:m[4]?m[4]/10:0}};
// 카우치는 꺾인 부분의 크기가 공식몰에 없어서 방에는 놓지 않음
const okSizes=(x,f)=>Object.keys(f.sku).filter(z=>z!=="카우치"&&dimOf(x,f,z)).sort((a,b)=>Object.keys(SIZES).indexOf(a)-Object.keys(SIZES).indexOf(b));
const okFins=x=>x.f.map((f,i)=>i).filter(i=>okSizes(x,x.f[i]).length);

// 놓인 물건 → 크기·색·이름
const cacheSpec=new Map();
function spec(it){
 const k=JSON.stringify([it.type,it.ref,it.f,it.z,it.b,it.c,it.n,it.w,it.d,it.h]);let s=cacheSpec.get(k);if(s)return s;
 if(it.type==="bed"||it.type==="sofa"){const x=byId(it.ref),f=x.f[it.f],c=f.col&&f.col[it.c]?.[0].split("+").map(v=>COLORS[v.trim()]||"#bbb");
  s={type:it.type,c:x.c,z:it.z,fin:f.n,kind:f.k,...dimOf(x,f,it.z),board:it.b,color:c?c[c.length-1]:"#c9c4ba",accent:c&&c[1]?c[0]:null,name:`${x.c} ${it.type==="bed"?SIZES[it.z]:Object.keys(f.sku).length>1?it.z:"쇼파"}`,price:price(f,it.z,it.b)}}
 else s={type:it.type,w:it.w,d:it.type==="own"?it.d:10,h:it.h||205,name:it.n,price:0};
 s.key=k;cacheSpec.set(k,s);return s}

const doc={plan:null,rooms:[],items:[],floor:"oak",wall:"#f1efea",ex:0};
let sel=null,nid=1,past=[],next=[]; // sel: {t:"item"|"room",id}
const item=id=>doc.items.find(i=>i.id===id),room=id=>doc.rooms.find(r=>r.id===id),cur=()=>sel?.t==="item"?item(sel.id):null;
const snap=()=>JSON.stringify({rooms:doc.rooms,items:doc.items,floor:doc.floor,wall:doc.wall,ex:doc.ex});
let last={plan:null,s:snap()};
function commit(){const s=snap();if(s!==last.s||doc.plan!==last.plan){past.push(last);if(past.length>60)past.shift();next=[];last={plan:doc.plan,s}}store();refresh()}
function load(v){doc.plan=v.plan;Object.assign(doc,JSON.parse(v.s));last=v;nid=Math.max(0,...doc.items.map(i=>i.id),...doc.rooms.map(r=>r.id))+1;if(sel&&!(sel.t==="item"?item(sel.id):room(sel.id)))sel=null}
const undo=()=>{if(past.length){next.push(last);load(past.pop());store();refresh()}},redo=()=>{if(next.length){past.push(last);load(next.pop());store();refresh()}};
let storing;const store=()=>{clearTimeout(storing);storing=setTimeout(()=>{try{localStorage.setItem("kabo-room",JSON.stringify({plan:doc.plan&&{...doc.plan,img:undefined},s:last.s}))}catch{try{localStorage.removeItem("kabo-room")}catch{}}},400)};

// ── 배치 계산 ──
const rad=a=>a*Math.PI/180;
const half=(s,r)=>{const c=Math.abs(Math.cos(rad(r))),n=Math.abs(Math.sin(rad(r)));return[(s.w*c+s.d*n)/2,(s.w*n+s.d*c)/2]};
const inRoom=(x,y)=>doc.rooms.find(r=>x>=r.x-8&&x<=r.x+r.w+8&&y>=r.y-8&&y<=r.y+r.h+8);
const corners=(it,s=spec(it),y0=-s.d/2,y1=s.d/2)=>{const c=Math.cos(rad(it.r)),n=Math.sin(rad(it.r));return[[-s.w/2,y0],[s.w/2,y0],[s.w/2,y1],[-s.w/2,y1]].map(([a,b])=>[it.x+a*c-b*n,it.y+a*n+b*c])};
const cross=(A,B)=>{for(const P of[A,B])for(let i=0;i<4;i++){const[a,b]=[P[i],P[(i+1)%4]],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny);const pa=A.map(p=>(p[0]*nx+p[1]*ny)/l),pb=B.map(p=>(p[0]*nx+p[1]*ny)/l);if(Math.max(...pa)<Math.min(...pb)+.6||Math.max(...pb)<Math.min(...pa)+.6)return false}return true};
// 문은 열리는 자리까지 차지하는 것으로 봄
const area=it=>it.type==="door"&&!it.o?corners(it,spec(it),0,spec(it).w):corners(it);
const hits=it=>it.type==="win"?[]:doc.items.filter(o=>o!==it&&o.type!=="win"&&!(it.type==="door"&&o.type==="door")&&cross(area(it),area(o)));
const gaps=it=>{const r=inRoom(it.x,it.y);if(!r)return null;const[a,b]=half(spec(it),it.r);return{r,left:it.x-a-r.x,right:r.x+r.w-it.x-a,top:it.y-b-r.y,bottom:r.y+r.h-it.y-b}};
const tooBig=it=>{const r=inRoom(it.x,it.y);if(!r)return false;const[a,b]=half(spec(it),it.r);return a*2>r.w+.1||b*2>r.h+.1};
// 문·창문은 가장 가까운 벽에, 가구는 방 안에. 벽 가까이 가면 붙음
let lock=0; // 3D에서 방 하나만 보고 있을 때는 그 방 안에서만 움직임
function place(it,x,y,stick=8){
 const s=spec(it);
 if(it.type==="door"||it.type==="win"){let best;for(const r of doc.rooms)if(!lock||r.id===lock)for(const[px,py,a,lo,hi,v]of[[x,r.y,0,r.x,r.x+r.w],[r.x+r.w,y,90,r.y,r.y+r.h,1],[x,r.y+r.h,180,r.x,r.x+r.w],[r.x,y,270,r.y,r.y+r.h,1]]){if(hi-lo<s.w)continue;const q=Math.min(hi-s.w/2,Math.max(lo+s.w/2,v?py:px)),X=v?px:q,Y=v?q:py,D=Math.hypot(X-x,Y-y);if(!best||D<best.D)best={D,X,Y,a}}
  if(best){it.x=best.X;it.y=best.Y;it.r=best.a}else{it.x=x;it.y=y}return}
 const r=lock?room(lock):inRoom(x,y),[a,b]=half(s,it.r);
 if(r){const fix=(v,h,lo,len)=>h*2>=len?lo+len/2:v-h<lo+stick?lo+h:v+h>lo+len-stick?lo+len-h:v;x=fix(x,a,r.x,r.w);y=fix(y,b,r.y,r.h)}
 it.x=Math.round(x*10)/10;it.y=Math.round(y*10)/10}
const turn=(it,a)=>{it.r=((a%360)+360)%360;if(it.type!=="door"&&it.type!=="win")place(it,it.x,it.y,0)};
const home=()=>{const c=cur();return c&&inRoom(c.x,c.y)||(sel?.t==="room"&&room(sel.id))||doc.active&&room(doc.active)||doc.rooms.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0]};
// 빈 벽을 찾아 헤드보드를 붙여 놓기
function drop(it){
 const r=home(),s=spec(it);if(!r){const p=planBox();place(it,p?p[0]+p[2]/2:0,p?p[1]+p[3]/2:0);it.r=0;return}
 if(it.type==="door"||it.type==="win"){place(it,r.x+r.w/2,it.type==="win"?r.y:r.y+r.h);return}
 const try1=[];for(const a of[0,90,270,180]){const[hx,hy]=half(s,a);if(hx*2>r.w||hy*2>r.h)continue;const v=a%180,len=v?r.h-hy*2:r.w-hx*2;for(const t of[.5,0,1,.25,.75])try1.push([a,a===90?r.x+r.w-hx:a===270?r.x+hx:r.x+hx+len*t,a===180?r.y+r.h-hy:a===0?r.y+hy:r.y+hy+len*t])}
 let best;for(const[a,x,y]of try1){Object.assign(it,{r:a,x,y});const n=doc.items.filter(o=>o!==it&&o.type!=="win"&&cross(area(it),area(o))).length;if(!best||n<best[0])best=[n,a,x,y];if(!n)break}
 if(best)Object.assign(it,{r:best[1],x:best[2],y:best[3]});else Object.assign(it,{r:0,x:r.x+r.w/2,y:r.y+r.h/2})}
function add(o){const it={id:nid++,x:0,y:0,r:0,...o};drop(it);doc.items.push(it);sel={t:"item",id:it.id};commit();return it}
function newRoom(w,h,n){const x=doc.rooms.length?Math.max(...doc.rooms.map(r=>r.x+r.w))+16:0,y=doc.rooms.length?doc.rooms[0].y:0,r={id:nid++,x,y,w,h,n};doc.rooms.push(r);doc.active=r.id;return r}
const planBox=()=>doc.plan&&[0,0,doc.plan.w*doc.plan.k,doc.plan.h*doc.plan.k];
const bounds=()=>{const b=doc.rooms.map(r=>[r.x,r.y,r.x+r.w,r.y+r.h]),p=planBox();if(p)b.push([p[0],p[1],p[2],p[3]]);for(const i of doc.items){const[a,c]=half(spec(i),i.r);b.push([i.x-a,i.y-c,i.x+a,i.y+c])}if(!b.length)b.push([0,0,400,400]);return[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...b.map(v=>v[i])))};

// ── 도면 파일 ──
const pics={},pic=src=>pics[src]||(pics[src]=Object.assign(new Image(),{onload:()=>draw2(),src}));
const planImg=()=>{const p=doc.plan;if(!p)return;if(!p.img){Object.defineProperty(p,"img",{value:new Image(),enumerable:false,writable:true});p.img.onload=()=>refresh();p.img.src=p.src}return p.img};
const script=(src,integrity)=>new Promise((ok,no)=>{const s=document.createElement("script");Object.assign(s,{src,integrity,crossOrigin:"anonymous",onload:ok,onerror:()=>no(Error("load"))});document.head.append(s)});
async function readPlan(file){
 const c=document.createElement("canvas"),g=c.getContext("2d"),size=(w,h)=>{const k=Math.min(1,2200/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height)};
 if(file.type==="application/pdf"||/\.pdf$/i.test(file.name)){
  if(!window.pdfjsLib){await script("https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js","sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e");pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"}
  const p=await(await pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise).getPage(1),v=p.getViewport({scale:1}),k=2200/Math.max(v.width,v.height),q=p.getViewport({scale:k});
  size(q.width,q.height);await p.render({canvasContext:g,viewport:q}).promise;
 }else{const u=URL.createObjectURL(file),im=new Image();im.src=u;try{await im.decode()}finally{URL.revokeObjectURL(u)}size(im.naturalWidth,im.naturalHeight);g.drawImage(im,0,0,c.width,c.height)}
 return{src:c.toDataURL("image/jpeg",.86),w:c.width,h:c.height,k:1000/Math.max(c.width,c.height)}}
async function spinPlan(){const p=doc.plan,im=planImg();await im.decode();const c=document.createElement("canvas");c.width=p.h;c.height=p.w;const g=c.getContext("2d");g.translate(p.h,0);g.rotate(Math.PI/2);g.drawImage(im,0,0);doc.plan={src:c.toDataURL("image/jpeg",.9),w:p.h,h:p.w,k:p.k};startScale();fit2();draw2()}

// ── 평면도 화면 ──
const P={x:0,y:0,s:1};let mode="",line=null,grab=null,loupe=null; // mode: ""|scale|room|tape
const c2=$("c2"),g2=c2.getContext("2d");let W2=0,H2=0;
const toS=(x,y)=>[(x-P.x)*P.s,(y-P.y)*P.s],toW=(x,y)=>[x/P.s+P.x,y/P.s+P.y];
function fit2(b=bounds()){if(!W2)return;const m=Math.min(90,W2*.12),q=$("guide"),top=mode&&!q.hidden?q.offsetTop+q.offsetHeight+4:64;P.s=Math.min((W2-m*2)/(b[2]-b[0]||1),(H2-top-70)/(b[3]-b[1]||1),4);P.x=(b[0]+b[2])/2-W2/2/P.s;P.y=(b[1]+b[3])/2-(H2+top-70)/2/P.s}
const startScale=()=>{const p=planBox();mode="scale";line=[[p[2]*.25,p[3]*.5],[p[2]*.75,p[3]*.5]]};
const round=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,Math.min(r,w/2,h/2)):g.rect(x,y,w,h)};
const FONT="'SUIT Variable','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const tag=(g,t,x,y,bg="#1b5cff",fg="#fff",z=13)=>{g.font=`700 ${z}px ${FONT}`;const w=g.measureText(t).width+14;g.fillStyle=bg;round(g,x-w/2,y-z*.85,w,z*1.7,z);g.fill();g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";g.fillText(t,x,y+.5)};
const WALL=8;
function drawItem(g,it,px){
 const s=spec(it),{w,d}=s;g.save();g.translate(it.x,it.y);g.rotate(rad(it.r));const L=-w/2,T=-d/2;
 if(it.type==="door"){g.fillStyle="#fff";g.fillRect(L,-WALL-1,w,WALL+2);if(it.o){g.translate(0,-WALL);g.scale(1,-1)}g.strokeStyle="#8a5f3c";g.lineWidth=2.4;g.beginPath();g.moveTo(L,0);g.lineTo(L,w);g.stroke();g.lineWidth=.9;g.setLineDash([4,4]);g.beginPath();g.arc(L,0,w,0,Math.PI/2);g.stroke();g.restore();return}
 if(it.type==="win"){g.fillStyle="#fff";g.fillRect(L,-WALL-1,w,WALL+2);g.strokeStyle="#5f8fb0";g.lineWidth=1.4;for(const y of[-WALL,-WALL/2,0]){g.beginPath();g.moveTo(L,y);g.lineTo(-L,y);g.stroke()}g.restore();return}
 g.shadowColor="rgba(20,18,14,.35)";g.shadowBlur=9;g.shadowOffsetY=3;
 const wd=s.kind==="원목"||/목|나무/.test(s.fin||""),col=it.type==="own"?"#e9e5dd":wd?WOOD[s.c]||"#a9764e":s.color;g.fillStyle=col;round(g,L,T,w,d,it.type==="own"?2:5);g.fill();g.shadowColor="transparent";
 if(it.type==="own"){g.strokeStyle="#8f8a80";g.lineWidth=1;g.stroke();g.beginPath();g.moveTo(L,T);g.lineTo(-L,-T);g.moveTo(-L,T);g.lineTo(L,-T);g.strokeStyle="rgba(90,84,74,.25)";g.stroke();g.restore();return}
 const tp=(x,y,w,h,r)=>{const air=/air$/.test(it.b),im=pic(`images/board-${it.b}.webp`);g.save();round(g,x,y,w,h,r);g.clip();if(air){g.fillStyle="#ece6db";g.fillRect(x,y,w,h)}else if(im.complete&&im.naturalWidth&&/ceramic$/.test(it.b)){const p=g.createPattern(im,"repeat"),k=24/im.naturalWidth;p.setTransform(new DOMMatrix([k,0,0,k,x,y]));g.fillStyle=p;g.fillRect(x,y,w,h)}else if(im.complete&&im.naturalWidth){const k=Math.max(w/im.naturalWidth,h/im.naturalHeight);if(h>w){g.translate(x+w/2,y+h/2);g.rotate(Math.PI/2);const q=Math.max(h/im.naturalWidth,w/im.naturalHeight);g.drawImage(im,-im.naturalWidth*q/2,-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q)}else g.drawImage(im,x+w/2-im.naturalWidth*k/2,y+h/2-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k)}else{g.fillStyle="#bbb";g.fillRect(x,y,w,h)}g.restore();round(g,x,y,w,h,r);g.strokeStyle="rgba(0,0,0,.22)";g.lineWidth=.8;g.stroke()};
 const soft=(x,y,w,h,r,c)=>{g.fillStyle=c;round(g,x,y,w,h,r);g.fill();g.strokeStyle="rgba(0,0,0,.18)";g.lineWidth=.8;g.stroke()};
 if(it.type==="bed"){const hb=STYLE[s.c]?.hb,t=hb?(hb==="roll"?30:13):0;tp(L+6,T+t+3,w-12,d-t-9,3);if(hb){g.fillStyle="rgba(0,0,0,.16)";g.fillRect(L,T+t-1.5,w,1.5);const n=w>135?2:1,pw=n>1?w*.4:w*.6;for(let i=0;i<n;i++)soft(n>1?(i?w*.035:-w*.035-pw):-pw/2,T+t+7,pw,36,9,"#f8f6f1")}}
 else{const q=SOFA[s.c]||{},a=q.bed||q.day?5:wd?9:q.arm||4,t=q.bed||q.day?5:wd?10:26;tp(L+a+1,T+t+1,w-a*2-2,d-t-6,3);if(q.day)soft(L+13,T+6,w-26,q.bolster?18:34,8,s.color);else if(!q.bed){if(!wd)for(const i of[0,1])soft(i?1:L+a+1,T+5,w/2-a-2,22,6,s.accent||s.color);else{g.fillStyle="rgba(0,0,0,.2)";g.fillRect(L,T+7,w,2)}}}
 g.restore()}
const gapLines=it=>{const q=gaps(it);if(!q)return[];const[a,b]=half(spec(it),it.r);return[[q.left,it.x-a,it.y,q.r.x,it.y],[q.right,it.x+a,it.y,q.r.x+q.r.w,it.y],[q.top,it.x,it.y-b,it.x,q.r.y],[q.bottom,it.x,it.y+b,it.x,q.r.y+q.r.h]].filter(v=>v[0]>=1)};
const meter=v=>v>=100?(v/100).toFixed(2).replace(/0$/,"")+"m":Math.round(v)+"cm";
function paint2(g,W,H,clean){
 const px=1/P.s;g.fillStyle="#ecebe8";g.fillRect(0,0,W,H);g.save();g.scale(P.s,P.s);g.translate(-P.x,-P.y);
 const p=doc.plan,[x0,y0]=toW(0,0),[x1,y1]=toW(W,H);
 if(!p){g.strokeStyle="rgba(0,0,0,.05)";g.lineWidth=px;g.beginPath();for(let x=Math.ceil(x0/50)*50;x<x1;x+=50){g.moveTo(x,y0);g.lineTo(x,y1)}for(let y=Math.ceil(y0/50)*50;y<y1;y+=50){g.moveTo(x0,y);g.lineTo(x1,y)}g.stroke()}
 else{const im=planImg(),b=planBox();g.shadowColor="rgba(0,0,0,.16)";g.shadowBlur=18;g.fillStyle="#fff";g.fillRect(...b);g.shadowColor="transparent";if(im.complete&&im.naturalWidth)g.drawImage(im,...b)}
 for(const r of doc.rooms){const on=sel?.t==="room"&&sel.id===r.id;
  if(!p){g.fillStyle="#2c2b2a";g.fillRect(r.x-WALL,r.y-WALL,r.w+WALL*2,r.h+WALL*2);const f=g.createPattern(M3.floorPaper(doc.floor),"repeat");f.setTransform(new DOMMatrix().translate(r.x,r.y).scale(.17));g.fillStyle=f;g.fillRect(r.x,r.y,r.w,r.h);g.fillStyle="rgba(255,255,255,.28)";g.fillRect(r.x,r.y,r.w,r.h)}
  else{g.fillStyle=on?"rgba(27,92,255,.1)":"rgba(27,92,255,.05)";g.fillRect(r.x,r.y,r.w,r.h);if(!clean){g.strokeStyle="#1b5cff";g.lineWidth=(on?2.5:1.5)*px;g.setLineDash(on?[]:[7*px,5*px]);g.strokeRect(r.x,r.y,r.w,r.h);g.setLineDash([])}}}
 const order=[...doc.items].sort((a,b)=>(a.type==="door"||a.type==="win"?0:1)-(b.type==="door"||b.type==="win"?0:1));for(const it of order)drawItem(g,it,px);
 g.restore();
 for(const r of doc.rooms){const[a,b]=toS(r.x,r.y),w=r.w*P.s,h=r.h*P.s,on=sel?.t==="room"&&sel.id===r.id;if(w<54||h<40)continue;
  if(!p){g.font=`700 13px ${FONT}`;g.fillStyle="#55524c";g.textAlign="center";g.textBaseline="middle";const alone=doc.rooms.length<2;if(alone){g.fillText(`${Math.round(r.w)}cm`,a+w/2,b-WALL*P.s-14);g.save();g.translate(a-WALL*P.s-14,b+h/2);g.rotate(-Math.PI/2);g.fillText(`${Math.round(r.h)}cm`,0,0);g.restore()}}
  tag(g,w>120?`${r.n} ${Math.round(r.w)}×${Math.round(r.h)}`:r.n,a+w/2,b+h-16,on?"#1b5cff":"rgba(255,255,255,.88)",on?"#fff":"#222",12);
  if(on&&!clean)for(const[x,y]of[[a+w/2,b],[a+w,b+h/2],[a+w/2,b+h],[a,b+h/2]]){g.beginPath();g.arc(x,y,8,0,7);g.fillStyle="#fff";g.fill();g.strokeStyle="#1b5cff";g.lineWidth=3;g.stroke()}}
 for(const it of doc.items){const s=spec(it);if(it.type==="door"||it.type==="win"||Math.min(s.w,s.d)*P.s<46)continue;const[x,y]=toS(it.x,it.y);if(!clean&&sel?.t==="item"&&sel.id===it.id)continue;tag(g,s.name,x,y,"rgba(255,255,255,.93)","#1a1a1a",12)}
 const it=cur();if(it&&!clean&&!mode){const bad=hits(it).length||tooBig(it),col=bad?"#e02d1b":"#1b5cff",s=spec(it);
  g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();corners(it).forEach((c,i)=>g[i?"lineTo":"moveTo"](...toS(...c)));g.closePath();g.stroke();
  if(it.type!=="door"&&it.type!=="win"){for(const[v,ax,ay,bx,by]of gapLines(it)){const A=toS(ax,ay),B=toS(bx,by);g.strokeStyle="#1b5cff";g.lineWidth=2;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();if(Math.hypot(A[0]-B[0],A[1]-B[1])>26)tag(g,meter(v),(A[0]+B[0])/2,(A[1]+B[1])/2)}
   tag(g,`${s.name}  ${Math.round(s.w)}×${Math.round(s.d)}`,...toS(it.x,it.y),col);const h=knob(it);g.beginPath();g.moveTo(...h.from);g.lineTo(...h.at);g.strokeStyle=col;g.lineWidth=2;g.stroke();g.beginPath();g.arc(...h.at,11,0,7);g.fillStyle=col;g.fill();g.strokeStyle="#fff";g.lineWidth=2;g.beginPath();g.arc(...h.at,5,-2.4,2);g.stroke();g.beginPath();const[a,b]=[h.at[0]+5*Math.cos(2),h.at[1]+5*Math.sin(2)];g.moveTo(a+4,b+1);g.lineTo(a-1,b);g.lineTo(a+.5,b-5);g.stroke()}}
 if(line&&!clean){const[A,B]=line.map(v=>toS(...v));if(mode==="room"){g.fillStyle="rgba(27,92,255,.16)";g.strokeStyle="#1b5cff";g.lineWidth=2.5;g.fillRect(A[0],A[1],B[0]-A[0],B[1]-A[1]);g.strokeRect(A[0],A[1],B[0]-A[0],B[1]-A[1]);tag(g,`${Math.abs(Math.round(line[1][0]-line[0][0]))}×${Math.abs(Math.round(line[1][1]-line[0][1]))}cm`,(A[0]+B[0])/2,(A[1]+B[1])/2)}
  else{g.lineWidth=7;g.strokeStyle="#fff";g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();g.lineWidth=3;g.strokeStyle="#1b5cff";g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();for(const[x,y]of[A,B]){g.beginPath();g.arc(x,y,13,0,7);g.fillStyle="rgba(27,92,255,.18)";g.fill();g.strokeStyle="#1b5cff";g.lineWidth=2.5;g.stroke();g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.lineWidth=1.5;g.stroke()}
   if(mode==="tape")tag(g,meter(Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1])),(A[0]+B[0])/2,(A[1]+B[1])/2-24,"#1b5cff","#fff",15)}}}
// 돌리기 손잡이: 발치 오른쪽 모서리 바깥
const knob=it=>{const[x,y]=toS(...corners(it)[2]),[cx,cy]=toS(it.x,it.y),l=Math.hypot(x-cx,y-cy)||1;return{from:[x,y],at:[x+(x-cx)/l*24,y+(y-cy)/l*24]}};
let due2=0;const draw2=()=>{if(due2)return;due2=requestAnimationFrame(()=>{due2=0;if(!W2)return;const d=Math.min(2,devicePixelRatio||1);g2.setTransform(d,0,0,d,0,0);paint2(g2,W2,H2);
 if(loupe){const[x,y]=loupe,R=62,cx=Math.max(R+6,Math.min(W2-R-6,x)),cy=y>R*2+50?y-R-42:y+R+42;g2.save();g2.beginPath();g2.arc(cx,cy,R,0,7);g2.clip();const z=2.4,q=R/z;g2.drawImage(c2,(x-q)*d,(y-q)*d,q*2*d,q*2*d,cx-R,cy-R,R*2,R*2);g2.restore();g2.beginPath();g2.arc(cx,cy,R,0,7);g2.lineWidth=4;g2.strokeStyle="#fff";g2.stroke();g2.lineWidth=1.5;g2.strokeStyle="#1b5cff";g2.stroke()}})};
new ResizeObserver(()=>{const r=c2.getBoundingClientRect(),first=!W2;if(!r.width)return;const same=Math.abs(r.width-W2)<1&&Math.abs(r.height-H2)<1;W2=r.width;H2=r.height;const d=Math.min(2,devicePixelRatio||1);c2.width=Math.round(W2*d);c2.height=Math.round(H2*d);if(first||!same)fit2();draw2()}).observe(c2);

// 마우스·손가락
const inside=(it,x,y)=>{const s=spec(it),a=-rad(it.r),dx=x-it.x,dy=y-it.y,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a),m=Math.max(0,11/P.s-Math.min(s.w,s.d)/2+2),t=it.type==="door"||it.type==="win"?12/P.s+6:m;return Math.abs(u)<s.w/2+m&&Math.abs(v)<s.d/2+t};
const at2=e=>{const r=c2.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},fingers=new Map();
const edges=r=>[["t",r.x+r.w/2,r.y],["r",r.x+r.w,r.y+r.h/2],["b",r.x+r.w/2,r.y+r.h],["l",r.x,r.y+r.h/2]];
const zoom2=(f,x=W2/2,y=H2/2)=>{const[a,b]=toW(x,y);P.s=Math.max(.15,Math.min(12,P.s*f));P.x=a-x/P.s;P.y=b-y/P.s;draw2()};
c2.onpointerdown=e=>{
 c2.setPointerCapture(e.pointerId);const[x,y]=at2(e),[wx,wy]=toW(x,y);fingers.set(e.pointerId,[x,y]);
 if(fingers.size===2){const[a,b]=[...fingers.values()];if(grab?.k==="room0")line=null;grab={k:"pinch",d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};loupe=null;return}
 const pan={k:"pan",x,y,px:P.x,py:P.y};
 if(mode==="scale"||mode==="tape"){if(line){const i=line.map(v=>toS(...v)).findIndex(v=>Math.hypot(v[0]-x,v[1]-y)<30);if(i>=0){const q=toS(...line[i]);grab={k:"end",i,ox:q[0]-x,oy:q[1]-y};loupe=q;draw2();return}}
  if(mode==="tape"){line=[[wx,wy],[wx,wy]];grab={k:"end",i:1,ox:0,oy:0};return}grab=pan;return}
 if(mode==="room"){line=[[wx,wy],[wx,wy]];grab={k:"room0"};return}
 const c=cur();if(c&&c.type!=="door"&&c.type!=="win"){const h=knob(c).at;if(Math.hypot(h[0]-x,h[1]-y)<24){grab={k:"turn",it:c};return}}
 if(sel?.t==="room"){const r=room(sel.id),h=r&&edges(r).find(v=>{const q=toS(v[1],v[2]);return Math.hypot(q[0]-x,q[1]-y)<22});if(h){grab={k:"edge",r,e:h[0]};return}}
 const it=[...doc.items].reverse().sort((a,b)=>(a.type==="door"||a.type==="win"?1:0)-(b.type==="door"||b.type==="win"?1:0)).find(i=>inside(i,wx,wy));
 if(it){grab={k:"item",it,ox:it.x-wx,oy:it.y-wy,sx:x,sy:y};choose({t:"item",id:it.id});return}
 grab={...pan,tap:doc.rooms.find(r=>wx>r.x&&wx<r.x+r.w&&wy>r.y&&wy<r.y+r.h)}};
c2.onpointermove=e=>{
 const[x,y]=at2(e),[wx,wy]=toW(x,y);if(!grab){const it=!mode&&doc.items.some(i=>inside(i,wx,wy));c2.style.cursor=mode==="room"||mode==="tape"?"crosshair":it?"grab":"default";return}
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,[x,y]);
 if(grab.k==="pinch"){const v=[...fingers.values()];if(v.length<2)return;const d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]),m=[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2];P.x-=(m[0]-grab.m[0])/P.s;P.y-=(m[1]-grab.m[1])/P.s;zoom2(d/grab.d,...m);grab.d=d;grab.m=m;return}
 if(grab.k==="pan"){if(Math.hypot(x-grab.x,y-grab.y)>5)grab.moved=1;P.x=grab.px-(x-grab.x)/P.s;P.y=grab.py-(y-grab.y)/P.s}
 if(grab.k==="end"){let q=toW(x+grab.ox,y+grab.oy);const o=line[1-grab.i],tol=6/P.s;if(Math.abs(q[0]-o[0])<tol)q[0]=o[0];if(Math.abs(q[1]-o[1])<tol)q[1]=o[1];line[grab.i]=q;loupe=toS(...q)}
 if(grab.k==="room0")line[1]=[wx,wy];
 if(grab.k==="item"){if(!grab.go&&Math.hypot(x-grab.sx,y-grab.sy)<4)return;grab.go=1;c2.style.cursor="grabbing";place(grab.it,wx+grab.ox,wy+grab.oy,Math.min(14,10/P.s));live()}
 if(grab.k==="turn"){const[a,b]=toS(grab.it.x,grab.it.y);let r=(Math.atan2(y-b,x-a)-Math.atan2(spec(grab.it).d,spec(grab.it).w))*180/Math.PI;const n=Math.round(r/15)*15;r=Math.abs(r-Math.round(r/90)*90)<9?Math.round(r/90)*90:n;turn(grab.it,r);live()}
 if(grab.k==="edge"){const r=grab.r,m=100;if(grab.e==="r")r.w=Math.max(m,Math.round(wx-r.x));if(grab.e==="b")r.h=Math.max(m,Math.round(wy-r.y));if(grab.e==="l"){const q=Math.min(r.x+r.w-m,Math.round(wx));r.w+=r.x-q;r.x=q}if(grab.e==="t"){const q=Math.min(r.y+r.h-m,Math.round(wy));r.h+=r.y-q;r.y=q}live()}
 draw2()};
const up2=e=>{fingers.delete(e.pointerId);const g=grab;if(g?.k==="pinch"&&fingers.size)return;grab=null;loupe=null;c2.style.cursor="";
 if(g?.k==="room0"&&line){const[a,b]=line,w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1]);line=null;if(w>=100&&h>=100){const r={id:nid++,x:Math.round(Math.min(a[0],b[0])),y:Math.round(Math.min(a[1],b[1])),w:Math.round(w),h:Math.round(h),n:doc.rooms.length?`방 ${doc.rooms.length+1}`:"내 방"};doc.rooms.push(r);doc.active=r.id;mode="";sel=null;commit();roomMade(r)}else if(w>4||h>4)say("방을 더 크게 그려 주세요. 가로세로 1m보다 커야 해요.");}
 else if(g?.k==="pan"&&!g.moved&&!mode)choose(g.tap?{t:"room",id:g.tap.id}:null);
 else if(g&&["item","turn","edge"].includes(g.k)){if(g.k==="edge")settle();commit()}
 draw2()};
c2.onpointerup=up2;c2.onpointercancel=up2;
c2.addEventListener("wheel",e=>{e.preventDefault();zoom2(Math.exp(-e.deltaY*.0014),...at2(e))},{passive:false});
// 방 크기가 바뀌면 안에 있던 물건을 다시 맞춤
const settle=()=>{for(const it of doc.items)place(it,it.x,it.y,0)};
