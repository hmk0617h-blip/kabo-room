"use strict";
// 실제처럼 보기 (2026-12-29): 언리얼 엔진으로 24방향에서 미리 그린 그림을 지금 방 배치대로 놓아 보여 줌.
// 그림은 색을 뺀 가구(c), 가죽 자리(l), 돌판 자리(s), 바닥 그림자(h) 네 장이 한 벌이고, 가죽 색과 판재는 여기서 입힘.
const REAL=(()=>{
 // 준비된 제품: "종류/이름/사이즈". top = 돌판 [반폭, 머리 쪽 y, 발 쪽 y, 높이] (cm, 침대 가운데 기준)
 const SET={"bed/728/Q":{dir:"images/real/728",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[74.55,-74.55,104.55,44.25]},
  "bed/716/Q":{dir:"images/real/716",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[70.3,-91.3,102.3,40.4]},
  "bed/757/Q":{dir:"images/real/757",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[70.5,-91.0,101.0,44.4]},
  "bed/767/Q":{dir:"images/real/767",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[75.5,-93.5,103.5,44.4]},
  "bed/720/Q":{dir:"images/real/720",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[72.0,-89.0,101.0,41.4]},
  "bed/715/Q":{dir:"images/real/715",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[70.3,-91.3,102.3,40.4]},
  "bed/708/Q":{dir:"images/real/708",n:24,el:32,wcm:440,w:1120,h:880,tz:48,top:[74.0,-89.0,107.0,44.4]}};
 const FL={oak:"#d2ab7f",walnut:"#8f6543",tile:"#d9d7d2",jang:"#dcc08c"},HI=230,EL=32*Math.PI/180,SE=Math.sin(EL),CE=Math.cos(EL);
 let box,cv,g,A=3,W=0,H=0,S=1,OX=0,OY=0,CX=0,CY=0,on=false,due=0;
 const imgs=new Map(),made=new Map(),tmp=document.createElement("canvas"),t=tmp.getContext("2d");
 const img=u=>{let i=imgs.get(u);if(!i){i=new Image();i.onload=i.onerror=()=>on&&ask();i.src=u;imgs.set(u,i)}return i},ok=i=>i.complete&&i.naturalWidth>0,dead=i=>i.complete&&!i.naturalWidth;
 // 잘게 되풀이할 그림은 미리 곱게 줄여 둔다 (큰 그림을 그대로 줄여 깔면 무늬가 뭉쳐 굵게 보인다)
 const minis=new Map(),mini=(im,w)=>{let c=minis.get(im.src);if(c)return c;let sw=im.naturalWidth,sh=im.naturalHeight,src=im;
  while(sw>w){const nw=Math.max(w,Math.ceil(sw/2)),nh=Math.round(sh*nw/sw),d=document.createElement("canvas");d.width=nw;d.height=nh;const x=d.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(src,0,0,nw,nh);src=d;sw=nw;sh=nh}
  minis.set(im.src,src);return src};
 const ang=()=>A*2*Math.PI/24;
 const P=(x,y,z=0)=>{const a=ang(),dx=x-CX,dy=y-CY;return[OX+S*(dx*Math.cos(a)-dy*Math.sin(a)),OY+S*((dx*Math.sin(a)+dy*Math.cos(a))*SE-z*CE)]};
 const near=(x,y)=>{const a=ang();return(x-CX)*Math.sin(a)+(y-CY)*Math.cos(a)};
 const inRoom=(x,y)=>doc.rooms.some(r=>x>r.x-2&&x<r.x+r.w+2&&y>r.y-2&&y<r.y+r.h+2);
 const keyOf=it=>{if(it.type!=="bed"&&it.type!=="sofa")return null;const x=byId(it.ref);return x?`${it.type}/${x.c}/${it.z}`:null};
 const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255]},shade=(c,k)=>{const[r,g_,b]=hex(c);return`rgb(${Math.min(255,r*k)|0},${Math.min(255,g_*k)|0},${Math.min(255,b*k)|0})`};
 const poly=(pts,fill)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill()};
 // 가구 한 장 만들기: 색 뺀 그림에 가죽 색과 판재를 곱해 입힘
 function sprite(it,q,i){
  const s=spec(it),k=`${s.key}|${i}`,hit=made.get(k);if(hit)return hit;
  const f=String(i).padStart(2,"0"),c=img(`${q.dir}/c${f}.webp`),l=img(`${q.dir}/l${f}.webp`),st=img(`${q.dir}/s${f}.webp`),b=img(`images/board-${it.b}.webp`);
  if(dead(c)||dead(l)||dead(st)){q.bad=1;return null}                                             // 그림이 아직 안 올라온 제품은 상자로
  if(!ok(c)||!ok(l)||!ok(st)||!ok(b))return null;
  const o=document.createElement("canvas");o.width=tmp.width=q.w;o.height=tmp.height=q.h;const d=o.getContext("2d");d.drawImage(c,0,0);
  t.globalCompositeOperation="source-over";t.clearRect(0,0,q.w,q.h);t.fillStyle=s.color;t.fillRect(0,0,q.w,q.h);t.globalCompositeOperation="destination-in";t.drawImage(l,0,0);
  d.globalCompositeOperation="multiply";d.drawImage(tmp,0,0);
  // 판재: 그림을 돌판 윗면(평행사변형)에 맞춰 눕힘
  const a=i*2*Math.PI/q.n,k2=q.w/q.wcm,[hx,y0,y1,z]=q.top,pt=(x,y)=>[q.w/2+k2*(x*Math.cos(a)-y*Math.sin(a)),q.h/2+k2*((x*Math.sin(a)+y*Math.cos(a))*SE-(z-q.tz)*CE)];
  const th=b.naturalHeight,tw=Math.min(b.naturalWidth,th*(y1-y0)/(2*hx)),u0=(b.naturalWidth-tw)/2,p00=pt(-hx,y0),p10=pt(-hx,y1),p01=pt(hx,y0);
  const ta=(p10[0]-p00[0])/tw,tb=(p10[1]-p00[1])/tw,tc=(p01[0]-p00[0])/th,td=(p01[1]-p00[1])/th;
  t.globalCompositeOperation="source-over";t.clearRect(0,0,q.w,q.h);const rep=/ceramic$/.test(it.b)?11:/air$/.test(it.b)?8:1;                                          // 육각 조각과 알갱이 판재는 사진이 가까이 찍은 것이라 잘게 되풀이해 깐다
  t.save();if(rep>1){const m=mini(b,160),f=b.naturalWidth/m.width/rep;t.setTransform(ta,tb,tc,td,p00[0],p00[1]);t.scale(f,f);t.fillStyle=t.createPattern(m,"repeat");t.fillRect(0,0,tw/f,th/f)}else{t.setTransform(ta,tb,tc,td,p00[0]-ta*u0,p00[1]-tb*u0);t.drawImage(b,0,0)}t.restore();t.globalCompositeOperation="destination-in";t.drawImage(st,0,0);
  d.drawImage(tmp,0,0);d.globalCompositeOperation="destination-in";d.drawImage(c,0,0);d.globalCompositeOperation="source-over";
  made.set(k,o);return o}
 // 준비 안 된 가구: 크기만 맞춘 단순한 상자
 function plain(it){
  const s=spec(it),r=it.r*Math.PI/180,co=Math.cos(r),si=Math.sin(r),w=s.w/2,d=s.d/2,bed=it.type==="bed",h=bed?Math.min(s.h,45):it.type==="sofa"?Math.min(s.h,42):s.h;
  const at=(lx,ly,z)=>P(it.x+lx*co-ly*si,it.y+lx*si+ly*co,z),col=s.color||"#c9c4ba";
  const block=(x0,y0,x1,y1,z0,z1,c)=>{const cs=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
   for(let e=0;e<4;e++){const[ax,ay]=cs[e],[bx,by]=cs[(e+1)%4],mx=(ax+bx)/2,my=(ay+by)/2,nx=mx-(x0+x1)/2,ny=my-(y0+y1)/2,wx=nx*co-ny*si,wy=nx*si+ny*co,a=ang();
    if(wx*Math.sin(a)+wy*Math.cos(a)>0)poly([at(ax,ay,z0),at(bx,by,z0),at(bx,by,z1),at(ax,ay,z1)],shade(c,.62+.2*Math.abs(wx*Math.cos(a)-wy*Math.sin(a))/Math.hypot(wx,wy)))}
   poly(cs.map(([x,y])=>at(x,y,z1)),shade(c,1.04))};
  const parts=[[-w,-d,w,d,0,h]];if(bed||it.type==="sofa")parts.push([-w,-d,w,-d+14,0,Math.max(h,s.h)]);
  parts.sort((p,q)=>{const m=v=>{const lx=(v[0]+v[2])/2,ly=(v[1]+v[3])/2;return near(it.x+lx*co-ly*si,it.y+lx*si+ly*co)};return m(p)-m(q)}).forEach(p=>block(...p,col))}
 function fit(){
  const b=[];for(const r of doc.rooms)for(const z of[0,HI])b.push([r.x,r.y,z],[r.x+r.w,r.y,z],[r.x+r.w,r.y+r.h,z],[r.x,r.y+r.h,z]);
  for(const it of doc.items){if(it.type==="door"||it.type==="win")continue;const s=spec(it),m=Math.hypot(s.w,s.d)/2;b.push([it.x-m,it.y-m,0],[it.x+m,it.y+m,0],[it.x-m,it.y+m,0],[it.x+m,it.y-m,0],[it.x,it.y,Math.min(s.h||0,HI)])}
  if(!b.length)b.push([0,0,0],[400,400,0]);
  CX=(Math.min(...b.map(p=>p[0]))+Math.max(...b.map(p=>p[0])))/2;CY=(Math.min(...b.map(p=>p[1]))+Math.max(...b.map(p=>p[1])))/2;S=1;OX=OY=0;
  const q=b.map(p=>P(...p)),x0=Math.min(...q.map(p=>p[0])),x1=Math.max(...q.map(p=>p[0])),y0=Math.min(...q.map(p=>p[1])),y1=Math.max(...q.map(p=>p[1]));
  S=Math.min((W-40)/(x1-x0),(H-150)/(y1-y0));OX=W/2-S*(x0+x1)/2;OY=(H-40)/2-S*(y0+y1)/2+10}
 function draw(){
  due=0;if(!on)return;const r=cv.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;if(!W||!H)return;
  if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp)}
  g.setTransform(dp,0,0,dp,0,0);g.imageSmoothingQuality="high";g.fillStyle="#d8d6d1";g.fillRect(0,0,W,H);fit();const a=ang(),cd=[Math.sin(a),Math.cos(a)],wall=doc.wall||"#f1efea",fl=FL[doc.floor]||FL.oak;
  const rooms=[...doc.rooms].sort((p,q)=>near(p.x+p.w/2,p.y+p.h/2)-near(q.x+q.w/2,q.y+q.h/2));
  for(const m of rooms){
   const c=[[m.x,m.y],[m.x+m.w,m.y],[m.x+m.w,m.y+m.h],[m.x,m.y+m.h]],nr=[[0,-1],[1,0],[0,1],[-1,0]];
   for(let e=0;e<4;e++){const[nx,ny]=nr[e];if(nx*cd[0]+ny*cd[1]>=-.02)continue;const p=c[e],q=c[(e+1)%4];   // 카메라에서 먼 쪽 벽만, 뒤에 다른 방이 있으면 가리지 않게 세우지 않음
    if(inRoom((p[0]+q[0])/2+nx*45,(p[1]+q[1])/2+ny*45))continue;
    poly([P(p[0],p[1]),P(q[0],q[1]),P(q[0],q[1],HI),P(p[0],p[1],HI)],shade(wall,nx*Math.cos(a)-ny*Math.sin(a)>0?.93:1.02));
    poly([P(p[0],p[1]),P(q[0],q[1]),P(q[0],q[1],7),P(p[0],p[1],7)],shade(wall,.84))}
   const fp=c.map(p=>P(p[0],p[1]));poly(fp,fl);
   if(doc.floor!=="tile"&&doc.floor!=="jang"){g.save();g.beginPath();fp.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();g.strokeStyle="rgba(60,35,10,.09)";g.lineWidth=1;g.beginPath();
    for(let y=m.y+12;y<m.y+m.h;y+=12){const p=P(m.x,y),q=P(m.x+m.w,y);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();g.restore()}}
  const list=doc.items.filter(i=>i.type!=="door"&&i.type!=="win").map(it=>{const q=SET[keyOf(it)];return{it,q:q&&!q.bad?q:null}}).sort((p,q)=>near(p.it.x,p.it.y)-near(q.it.x,q.it.y));let wait=0,miss=0;
  const place=(q,im)=>{const k=S*q.wcm/q.w;return[im,-q.w/2*k,-(q.h/2+q.w/q.wcm*q.tz*CE)*k,q.w*k,q.h*k]},idx=(it,q)=>((A+Math.round(it.r/15))%q.n+q.n)%q.n;
  for(const{it,q}of list){const[x,y]=P(it.x,it.y);                                                   // 바닥 그림자 먼저
   if(q){const h=img(`${q.dir}/h${String(idx(it,q)).padStart(2,"0")}.webp`);if(ok(h)){const[im,dx,dy,w,hh]=place(q,h);g.drawImage(im,x+dx,y+dy,w,hh)}}
   else{const s=spec(it),r=it.r*Math.PI/180,co=Math.cos(r),si=Math.sin(r);g.save();g.filter="blur(7px)";poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>P(it.x+u*s.w/2*co-v*s.d/2*si,it.y+u*s.w/2*si+v*s.d/2*co)),"rgba(40,30,20,.22)");g.restore()}}
  for(const{it,q}of list){const[x,y]=P(it.x,it.y);
   if(q){const o=sprite(it,q,idx(it,q));if(o){const[im,dx,dy,w,hh]=place(q,o);g.drawImage(im,x+dx,y+dy,w,hh)}else{wait++;plain(it)}}else{miss++;plain(it)}}
  $("realNote").textContent=wait?"언리얼 그림을 불러오는 중이에요":miss?"상자로 보이는 가구는 아직 언리얼 그림이 없어요. 침대 퀸부터 하나씩 늘리고 있어요.":"언리얼 엔진으로 그린 그림이에요"}
 const ask=()=>{if(!due)due=requestAnimationFrame(draw)};
 function show(){
  if(!box){box=document.createElement("div");box.className="real";box.id="real";box.innerHTML=`<canvas id="realC" aria-label="실제처럼 본 방"></canvas><p id="realNote" role="status"></p><div class="realBar" role="group" aria-label="방 돌려 보기"><button type="button" data-k="l" aria-label="왼쪽으로 돌리기">‹</button><span>돌려 보기</span><button type="button" data-k="r" aria-label="오른쪽으로 돌리기">›</button><button type="button" data-k="x">배치로 돌아가기</button></div>`;
   $("stage").append(box);cv=$("realC");g=cv.getContext("2d");new ResizeObserver(ask).observe(cv);
   box.onclick=e=>{const k=e.target.closest("button")?.dataset.k;if(k==="x")hide();else if(k){A=(A+(k==="r"?1:23))%24;ask()}};
   let px=null;cv.onpointerdown=e=>{px=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(px==null)return;const d=Math.trunc((e.clientX-px)/36);if(d){A=((A-d)%24+24)%24;px+=d*36;ask()}};cv.onpointerup=cv.onpointercancel=()=>px=null;
   addEventListener("keydown",e=>{if(!on)return;if(e.key==="Escape")hide();else if(e.key==="ArrowLeft"){A=(A+23)%24;ask()}else if(e.key==="ArrowRight"){A=(A+1)%24;ask()}})}
  on=true;box.hidden=false;$("stage").classList.add("realOn");ask()}
 const hide=()=>{on=false;if(box)box.hidden=true;$("stage").classList.remove("realOn")};
 return{show,hide,get on(){return on},has:it=>!!SET[keyOf(it)]}})();
