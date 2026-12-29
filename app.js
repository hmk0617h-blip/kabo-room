"use strict";
const MALL="https://kabobed.com/product/detail.html?product_no=";
const cell=(file,i,c=3,r=2)=>`background:url(images/${file}.webp) ${i%c/(c-1)*100}% ${Math.floor(i/c)/(r-1)*100}%/${c*100}% ${r*100}%`;
const CUTS={bed:["cut-bed",7,7],sofa:["cut-sofa",6,5]},cutOf=(type,i)=>cell(CUTS[type][0],i,CUTS[type][1],CUTS[type][2]);
// 고화질 사진(hd.js, 2026-12-29). 고화질이 없는 칸은 images/low에 한 장씩 있음
const low=(file,i)=>`background:url(images/low/${file}-${i}.webp) center/cover no-repeat`;
const hdKey=(x,f)=>`${x.type==="bed"?"":"쇼파 "}${x.c}/${x.f.indexOf(f)}`,hdOf=(x,f)=>HD[hdKey(x,f)];
const hdPic=k=>`background:url(images/hd/${k}.webp) ${HDP[k][0]}% ${HDP[k][1]}%/cover no-repeat`,small=p=>p.replace("images/hd/","images/hd/s/");
const lowCells=(f,h)=>Array.from({length:f.pic[2]},(_,i)=>i).filter(i=>!h.c?.[i]&&(i||(f.col||[]).some(v=>v[1]===0&&!h.col?.[v[0]])));
const shotOf=(x,f,col)=>col&&(hdOf(x,f)?.col?.[col[0]]??col[1]);
const gallery=(x,f,shot)=>{const h=hdOf(x,f);
 if(!h){const a=Array.from({length:f.pic[2]},(_,i)=>i),s=typeof shot==="number"?shot:0;if(s>0)a.unshift(...a.splice(s,1));return a.map(i=>low(f.pic[0],f.pic[1]+i))}
 const c=h.c||{},all=[...(h.add||[]),...Object.values(c)],first=shot==null?h.lead:c[shot]||shot;
 return[...new Set([first,...all,...(h.more||[]),...lowCells(f,h)])].map(k=>typeof k==="number"?low(f.pic[0],f.pic[1]+k):hdPic(k))};
const cover=(x,f)=>{const g=hdOf(x,f)?f:x.f.find(v=>hdOf(x,v));return g?small(hdPic(hdOf(x,g).lead)):low(f.pic[0],f.pic[1]+(f.pic[2]>1?1:0))};
const paint=n=>{const c=n.split("+").map(v=>COLORS[v.trim()]||"#ccc");return c[1]?`linear-gradient(90deg,${c[0]} 50%,${c[1]} 50%)`:c[0]};
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c%28?a:b)};
const seg=(items,val,key)=>items.map(([v,t,off])=>`<button type="button" data-${key}="${esc(v)}" aria-pressed="${v===val}"${off?" disabled":""}>${esc(t)}</button>`).join("");
let saying;const say=t=>{$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(saying);saying=setTimeout(()=>$("toast").classList.remove("on"),4200)};

// ── 화면 전환 ──
let tab="room",view="2d",swap=0,before=null;const F={bed:"",sofa:""};
const wide=()=>matchMedia("(min-width:1300px)").matches;
function setView(v){
 if(v!=="2d"&&!D3.ok)v="2d";view=v;$("stage").dataset.v=v;
 $("view").innerHTML=seg([["3d","3D로 보기",!D3.ok],["2d","평면도"],...(wide()?[["both","같이 보기",!D3.ok]]:[])],v,"v");
 if(v!=="2d")D3.build();draw2()}
function setMode(m){mode=m;if(m!=="scale"&&m!=="tape")line=null;if(m){sel=null;if(view==="3d")setView("2d")}drawGuide();refresh();if(m)requestAnimationFrame(()=>fit2())}
function drawGuide(){
 const g=$("guide");g.hidden=!mode;$$(".panel")[0].inert=mode==="scale"||mode==="room";$("tape").setAttribute("aria-pressed",mode==="tape");if(!mode)return;
 g.innerHTML=mode==="scale"?`<b>길이를 아는 벽에 파란 선을 맞춰 주세요</b><span>선 양 끝의 동그라미를 벽 끝으로 끌고, 도면에 적힌 길이를 넣으면 돼요. 숫자가 없으면 벽 하나만 줄자로 재 주세요.</span><div><label for="len">실제 길이</label><input id="len" inputmode="decimal" autocomplete="off" required placeholder="3600"><select id="unit" aria-label="단위"><option value=".1">mm</option><option value="1">cm</option><option value="100">m</option></select><button class="go">맞추기</button><button type="button" data-k="spin">도면 돌리기</button><button type="button" data-k="cancel">취소</button></div>`
 :mode==="room"?`<b>침대를 놓을 방을 네모로 그려 주세요</b><span>방 모서리에서 반대쪽 모서리까지 끌면 그 자리에 3D 벽이 생겨요.</span><div><button type="button" data-k="skip">${doc.rooms.length?"그만 그리기":"벽 없이 놓기"}</button></div>`
 :`<b>재고 싶은 두 곳을 끌어 보세요</b><div><button type="button" data-k="skip">끝내기</button></div>`}
$("guide").onclick=async e=>{
 const k=e.target.dataset?.k;
 if(k==="skip"){const r=mode==="room";setMode("");if(r&&!doc.rooms.length){tab="bed";refresh()}}
 if(k==="spin"){const v=$("len").value;await spinPlan();$("len").value=v}
 if(k==="cancel"){if(before)load(before);before=null;line=null;setMode("");fit2();D3.fit()}};
$("guide").onsubmit=e=>{
 e.preventDefault();if(mode!=="scale")return;
 const v=parseFloat($("len").value.replace(/[,\s]/g,""))*+$("unit").value,l=Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1]);if(!(v>0)||l<1)return say("실제 길이를 숫자로 넣어 주세요.");
 const f=v/l,w=doc.plan.w*doc.plan.k*f;if(w<150||w>15000)return say(`이대로면 도면 가로가 ${w<150?Math.round(w)+"cm":Math.round(w/100)+"m"}가 돼요. 길이와 단위를 다시 봐 주세요.`);
 const im=doc.plan.img;doc.plan={src:doc.plan.src,w:doc.plan.w,h:doc.plan.h,k:doc.plan.k*f};Object.defineProperty(doc.plan,"img",{value:im,enumerable:false,writable:true});
 for(const r of doc.rooms){r.x*=f;r.y*=f;r.w*=f;r.h*=f}for(const i of doc.items){i.x*=f;i.y*=f}
 settle();line=null;before=null;commit();say(`도면 전체가 가로 ${(w/100).toFixed(1)}m로 맞춰졌어요.`);setMode(doc.rooms.length?"":"room");fit2()};
async function openPlan(file){
 if(!file)return;if(file.size>40e6)return say("파일이 너무 커요. 40MB보다 작은 파일로 올려 주세요.");say("도면을 여는 중이에요.");
 try{const p=await readPlan(file);before={plan:doc.plan,s:last.s};Object.assign(doc,{plan:p,rooms:[],items:[],ex:0,active:0});route("room");startScale();setMode("scale");$("toast").classList.remove("on")}
 catch{say("이 파일은 열 수 없었어요. JPG, PNG 사진이나 PDF로 다시 올려 주세요.")}}
$("file").onchange=e=>{openPlan(e.target.files[0]);e.target.value=""};
const stage=$("stage");
stage.ondragover=e=>{e.preventDefault();$("drop").hidden=false};
stage.ondragleave=e=>{if(!stage.contains(e.relatedTarget))$("drop").hidden=true};
stage.ondrop=e=>{e.preventDefault();$("drop").hidden=true;openPlan(e.dataTransfer.files[0])};
const roomMade=r=>{tab="bed";setMode("");if(D3.ok){setView(view==="both"?"both":"3d");D3.fit(r)}drawPanel(true);say("방이 만들어졌어요. 놓을 침대를 골라 보세요.")};

// ── 고르기, 다시 그리기 ──
function choose(s){if(JSON.stringify(s)===JSON.stringify(sel))return;sel=s;swap=0;if(s?.t==="room"){doc.active=s.id;tab="room"}D3.mark();D3.ask();draw2();drawPanel(s?.t==="item")}
function live(){D3.build();draw2();const it=cur(),q=it&&gaps(it);if(q)for(const k of["left","top"]){const e=$("g-"+k);if(e&&e!==document.activeElement)e.value=Math.round(q[k])}drawState()}
function refresh(){D3.build();draw2();drawPanel();$("undo").disabled=!past.length;$("redo").disabled=!next.length}
const trouble=it=>{const o=hits(it);return tooBig(it)?"이 방에는 이 크기가 들어가지 않아요.":!o.length?"":it.type==="door"?`문을 열면 ${josa(spec(o[0]).name,"과","와")} 부딪혀요.`:o[0].type==="door"?"문이 열리는 자리와 겹쳐요.":`${josa(spec(o[0]).name,"과","와")} 겹쳐요.`};
const drawState=()=>{const e=$("state"),it=cur();if(e&&it){const t=trouble(it);e.hidden=!t;const o=hits(it)[0],out=t&&!tooBig(it)&&o&&o.type!=="door"&&it.type!=="door";e.innerHTML=esc(t)+(out?` <button type="button" data-k="clear" data-id="${o.id}">${esc(spec(o).name)} 빼기</button>`:"")}};
const TABS=[["room","방"],["bed","침대"],["sofa","쇼파"],["etc","문·내 가구"]];
const total=()=>doc.items.filter(i=>i.ref).reduce((a,i)=>a+spec(i).price,0);
function drawPanel(top){
 const keep=document.activeElement?.id,it=cur(),p=$("pane"),y=p.scrollTop,n=doc.items.filter(i=>i.ref).length;
 $("tabs").innerHTML=seg(TABS,it?"":tab,"t");$("bar").hidden=!it||!!mode;
 p.innerHTML=it?itemPane(it):{room:roomPane,bed:()=>listPane("bed"),sofa:()=>listPane("sofa"),etc:etcPane}[tab]();
 p.scrollTop=top===true?0:y;if(keep&&$(keep)&&p.contains($(keep)))$(keep).focus({preventScroll:true});drawState();
 $("sum").innerHTML=`<p>${n?`가보 가구 ${n}개<b>${from(total())}</b>`:"아직 놓은 가보 가구가 없어요"}</p><button type="button" id="save">사진으로 저장</button>`;$("save").onclick=savePhoto}
const num=(id,label,v,extra="")=>`<label class="num" for="${id}">${label}<span><input id="${id}" type="number" inputmode="numeric" min="0" step="1" value="${v}" ${extra}>cm</span></label>`;
const WALLS=[["#f1efea","아이보리"],["#ffffff","흰색"],["#d5d3ce","연회색"],["#b9c2b4","세이지"],["#c9b8a4","베이지"],["#8e959c","블루그레이"]];
function roomPane(){
 return`<h1>우리 집에 침대를<br>놓아보세요</h1><p>도면이나 방 크기만 있으면 3D 방이 만들어지고, 침대를 실제 크기로 놓을 수 있어요.${doc.ex?" 지금 보이는 집은 예시예요.":""}</p>
 <button type="button" class="big" data-k="file">내 도면 올리기<small>사진이나 PDF. 도면은 이 기기 밖으로 나가지 않아요</small></button>
 <form id="sizeForm"><h2>도면이 없으면 방 크기로</h2><div class="two">${num("rw","가로",360,'required max="3000"')}${num("rh","세로",320,'required max="3000"')}<button class="go">방 만들기</button></div></form>
 ${doc.rooms.length?`<h2>방 ${doc.rooms.length}개<span>가로 × 세로 cm</span></h2><ul class="rooms">${doc.rooms.map(r=>`<li${sel?.t==="room"&&sel.id===r.id?' class="on"':""}><input id="n${r.id}" data-r="${r.id}" data-f="n" value="${esc(r.n)}" aria-label="방 이름" maxlength="12"><input id="w${r.id}" data-r="${r.id}" data-f="w" type="number" min="100" max="3000" value="${Math.round(r.w)}" aria-label="${esc(r.n)} 가로 cm"><input id="h${r.id}" data-r="${r.id}" data-f="h" type="number" min="100" max="3000" value="${Math.round(r.h)}" aria-label="${esc(r.n)} 세로 cm"><button type="button" data-del="${r.id}" aria-label="${esc(r.n)} 지우기">지우기</button></li>`).join("")}</ul>`:""}
 <div class="acts"><button type="button" data-k="more">${doc.plan?"도면에 방 더 그리기":"방 하나 더"}</button>${doc.plan?`<button type="button" data-k="scale">길이 다시 맞추기</button>`:""}${doc.ex?"":`<button type="button" data-k="ex">예시 집 보기</button>`}</div>
 <h2>바닥</h2><div class="sw">${Object.entries(M3.floors).map(([k,[n,c]])=>`<button type="button" data-floor="${k}" aria-pressed="${doc.floor===k}"><i style="background:${c}"></i>${n}</button>`).join("")}</div><h2>벽</h2><div class="sw">${WALLS.map(([c,n])=>`<button type="button" data-wall="${c}" aria-pressed="${doc.wall===c}"><i style="background:${c}"></i>${n}</button>`).join("")}</div>`}
const fit1=(x,z)=>okFins(x).find(i=>!z||okSizes(x,x.f[i]).includes(z));
// 처음 놓을 때의 선택: 퀸(없으면 첫 사이즈), 가장 저렴한 판재, 대표 사진 색
const START=(x,z="")=>{const i=fit1(x,z)??okFins(x)[0],f=x.f[i],zs=okSizes(x,f),q=zs.includes(z)?z:zs.includes("Q")?"Q":zs[0];return{type:x.type,ref:x.id,f:i,z:q,b:baseBoard(f,q),c:Math.max(0,f.mc??0)}};
function listPane(type){
 const n=type==="bed"?"침대":"쇼파",list=ALL.filter(x=>x.type===type&&fit1(x,F[type])!=null),w=swap&&item(swap);
 return`${w?`<p class="swap">${esc(spec(w).name)} 자리에 놓을 ${josa(n,"을","를")} 골라 주세요. <button type="button" data-k="unswap">그만두기</button></p>`:`<h2 class="first">${josa(n,"을","를")} 누르면 방에 놓여요</h2>`}
 ${type==="bed"?`<div class="seg" role="group" aria-label="사이즈">${seg([["","전체"],...Object.entries(SIZES)],F.bed,"z")}</div>`:""}
 <div class="cards">${list.map(x=>{const o=START(x,F[type]),f=x.f[o.f];return`<button type="button" data-add='${esc(JSON.stringify(o))}'><span style="${cutOf(type,f.cut)}"></span><b>${esc(x.c)}</b><small>${esc(type==="bed"?SIZES[o.z]:o.z)}</small><small>${from(price(f,o.z,o.b))}</small></button>`}).join("")}</div>
 <p class="note">크기는 모두 공식몰 상품 페이지에 적힌 규격이에요. 사진은 <a href="#${type}s">${n} 보기</a>에서 크게 볼 수 있어요.</p>`}
function etcPane(){
 return`<h2 class="first">문과 창문</h2><p>문과 창문을 달아 두면 침대가 문에 걸리는지 알 수 있어요.</p><div class="acts"><button type="button" data-k="door">문 달기</button><button type="button" data-k="win">창문 달기</button></div>
 <form id="ownForm"><h2>집에 있는 가구</h2><p>옷장이나 책상 크기를 재서 넣으면 침대와 같이 놓아볼 수 있어요.</p><label class="num wide" for="on">이름<span><input id="on" maxlength="10" required placeholder="옷장"></span></label><div class="two">${num("ow","폭","",'required max="600"')}${num("od","깊이","",'required max="600"')}${num("oh","높이","",'required max="260"')}</div><button class="go">방에 놓기</button></form>`}
const stones=(t,b,id="")=>`<div class="stones">${BOARDS.map(v=>`<button type="button"${id?` id="${id}${v.id}"`:""} data-board="${v.id}" aria-pressed="${v.id===b}" aria-label="${esc(v.n)}" title="${esc(v.n)}" style="background-image:url(images/board-${v.id}.webp)"${fits(t,v.id)?"":" disabled"}></button>`).join("")}</div>`;
const feel=b=>`${esc(b.n)}, ${b.note||(b.feel==="쿠션"?"폭신함":"단단함")}`;
function itemPane(it){
 const s=spec(it),q=it.type==="door"||it.type==="win"?null:gaps(it),head=`<button type="button" class="back" data-k="back">목록으로</button>`,state=`<p class="state" id="state" role="status" hidden></p>`;
 const where=q?`<h2>벽까지 거리</h2><div class="two">${num("g-left","왼쪽",Math.round(q.left))}${num("g-top","위쪽",Math.round(q.top))}</div><p class="note">평면도에서 본 왼쪽과 위쪽이에요. 숫자를 바꾸면 그 자리로 옮겨져요.</p>`:"";
 if(!it.ref){const own=it.type==="own";return`${head}<h1>${esc(s.name)}</h1>${state}<div class="two">${num("i-w","폭",it.w,'max="600"')}${own?num("i-d","깊이",it.d,'max="600"')+num("i-h","높이",it.h,'max="260"'):""}</div>${own?"":"<p>끌면 벽을 따라 움직여요.</p>"}${it.type==="door"?`<h2>여는 방향</h2><div class="seg">${seg([["","방 안쪽으로"],["1","방 바깥으로"]],it.o?"1":"","out")}</div>`:""}${where}`}
 const x=byId(it.ref),f=x.f[it.f],zs=okSizes(x,f),all=Object.keys(f.sku),fins=okFins(x),c=f.col?.[it.c],bed=it.type==="bed";
 return`${head}<div class="hero" style="${gallery(x,f,shotOf(x,f,c))[0]}" role="img" aria-label="${esc(x.c)} 사진"></div><h1>${esc(x.c)}</h1><p>${esc(x.t)}</p>${state}
 <h2>${bed?"사이즈":"크기"}<span>${s.w} × ${s.d}cm, 높이 ${s.h}cm</span></h2>${bed||zs.length>1?`<div class="seg">${seg(zs.map(z=>[z,SIZES[z]||z]),it.z,"size")}</div>`:""}${all.length>zs.length?`<p class="note">카우치는 꺾인 부분의 크기가 공식몰에 없어 방에 놓을 수 없어요.</p>`:""}
 ${f.x?.includes("별도")?`<p class="note">${esc(josa(f.x.replace(" 별도",""),"은","는"))} 따로 파는 제품이라 이 크기에 들어 있지 않아요.</p>`:""}
 ${fins.length>1?`<h2>마감</h2><div class="seg">${seg(fins.map(i=>[String(i),x.f[i].n]),String(it.f),"fin")}</div>`:""}
 ${f.col?`<h2>색상<span>${esc(c[0])}</span></h2><div class="dots">${f.col.map((v,i)=>`<button type="button" data-col="${i}" aria-pressed="${i===it.c}" aria-label="${esc(v[0])}" title="${esc(v[0])}" style="background:${paint(v[0])}"></button>`).join("")}</div>`:""}
 <h2>판재<span>${feel(Bd(it.b))}</span></h2>${stones(table(f,it.z),it.b)}
 ${where}<p class="price"><b>${from(s.price)}</b>가장 저렴한 보료 기준 시작가</p><div class="acts"><button type="button" data-k="swap">다른 ${bed?"침대":"쇼파"}로 바꾸기</button><a href="${MALL+f.sku[it.z][0]}" target="_blank" rel="noopener">공식몰에서 보기</a></div>`}

const setItem=(it,o)=>{Object.assign(it,o);place(it,it.x,it.y,0);commit()};
const startRoom=(w,h)=>{Object.assign(doc,{plan:null,rooms:[],items:[],ex:0});newRoom(w,h,"내 방");tab="bed";sel=null;commit();drawPanel(true);if(D3.ok&&view==="2d")setView("3d");D3.fit();fit2();say("방이 만들어졌어요. 놓을 침대를 골라 보세요.")};
const focusRoom=()=>{const r=home();if(r&&D3.ok)D3.fit(r)};
$("pane").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;const d=k.dataset,it=cur(),K=d.k;
 if(d.add){const o=JSON.parse(d.add),w=swap&&item(swap);if(w){Object.assign(w,o);place(w,w.x,w.y,0);swap=0;sel={t:"item",id:w.id};commit()}else{add(o);focusRoom()}drawPanel(true);return}
 if(d.z!=null){F.bed=d.z;drawPanel();return}
 if(d.del){const r=room(+d.del);doc.items=doc.items.filter(i=>inRoom(i.x,i.y)!==r);doc.rooms=doc.rooms.filter(q=>q!==r);sel=null;commit();return}
 if(d.floor){doc.floor=d.floor;commit()}if(d.wall){doc.wall=d.wall;commit()}
 if(it?.ref){const x=byId(it.ref),f=x.f[it.f];
  if(d.size)setItem(it,{z:d.size,b:fits(table(f,d.size),it.b)?it.b:baseBoard(f,d.size)});
  if(d.fin){const v=x.f[+d.fin],zs=okSizes(x,v),z=zs.includes(it.z)?it.z:zs[0];setItem(it,{f:+d.fin,z,c:Math.max(0,v.mc??0),b:fits(table(v,z),it.b)?it.b:baseBoard(v,z)})}
  if(d.col)setItem(it,{c:+d.col});if(d.board)setItem(it,{b:d.board})}
 if(it&&d.out!=null)setItem(it,{o:d.out?1:0});
 if(K==="clear"){doc.items=doc.items.filter(i=>i.id!==+d.id);commit();return}
 if(K==="file")$("file").click();
 if(K==="ex"){example();commit();D3.fit();fit2()}
 if(K==="scale"){before={plan:doc.plan,s:last.s};startScale();setMode("scale")}
 if(K==="more"){if(doc.plan)setMode("room");else{const r=newRoom(300,300,`방 ${doc.rooms.length+1}`);sel={t:"room",id:r.id};commit();D3.fit();fit2()}}
 if(K==="back"){tab=it.ref?it.type:"etc";choose(null);drawPanel(true)}
 if(K==="swap"){tab=it.type;const id=it.id;choose(null);swap=id;drawPanel(true)}
 if(K==="unswap"){swap=0;drawPanel()}
 if(K==="door"||K==="win"){if(!doc.rooms.length)return say("벽이 있어야 달 수 있어요. 먼저 방을 만들어 주세요.");add(K==="door"?{type:"door",n:"문",w:90}:{type:"win",n:"창문",w:180});focusRoom();drawPanel(true)}};
$("pane").onsubmit=e=>{
 e.preventDefault();const v=id=>+$(id).value;
 if(e.target.id==="sizeForm"){const w=v("rw"),h=v("rh");if(w<100||h<100)return say("방은 가로세로 100cm보다 커야 해요.");startRoom(w,h)}
 if(e.target.id==="ownForm"){const[w,d,h]=["ow","od","oh"].map(v);if(Math.min(w,d,h)<5)return say("크기를 5cm보다 크게 넣어 주세요.");add({type:"own",n:$("on").value.trim()||"가구",w,d,h});focusRoom();drawPanel(true)}};
$("pane").onchange=e=>{
 const t=e.target,d=t.dataset,it=cur(),v=+t.value;
 if(d.r){const r=room(+d.r);if(d.f==="n")r.n=t.value.trim()||"방";else r[d.f]=Math.min(3000,Math.max(100,v||r[d.f]));settle();commit();if(d.f!=="n"){D3.fit();fit2()}return}
 if(!it)return;const q=gaps(it);
 if(t.id==="g-left"&&q){place(it,it.x+v-q.left,it.y,0);commit()}if(t.id==="g-top"&&q){place(it,it.x,it.y+v-q.top,0);commit()}
 if(/^i-[wdh]$/.test(t.id)){if(v>=5)setItem(it,{[t.id[2]]:Math.min(v,t.id==="i-h"?260:600)});else drawPanel()}};
$("tabs").onclick=e=>{const k=e.target.closest("button");if(!k)return;tab=k.dataset.t;swap=0;sel=null;D3.mark();D3.ask();draw2();drawPanel(true)};
$("view").onclick=e=>{const k=e.target.closest("button");if(!k)return;if(mode==="scale")return say("먼저 도면 길이를 맞춰 주세요.");if(mode)setMode("");setView(k.dataset.v)};
$("realBtn").onclick=()=>{if(!doc.items.some(i=>i.type==="bed"||i.type==="sofa"))return say("침대나 쇼파를 먼저 방에 놓아 주세요.");REAL.show()};$("undo").onclick=undo;$("redo").onclick=redo;$("tape").onclick=()=>mode==="scale"?say("먼저 도면 길이를 맞춰 주세요."):setMode(mode==="tape"?"":"tape");
const act=k=>{
 const it=cur();if(!it)return;
 if(k==="turn"){const r=inRoom(it.x,it.y);if(it.type==="door"||it.type==="win"){if(r)place(it,...{0:[r.x+r.w,r.y+r.h/2],90:[r.x+r.w/2,r.y+r.h],180:[r.x,r.y+r.h/2],270:[r.x+r.w/2,r.y]}[it.r])}else{const side={0:"top",90:"right",180:"bottom",270:"left"},q=gaps(it),stuck=it.ref&&q&&q[side[it.r]]<3;turn(it,Math.round(it.r/90)*90+90);
  // 헤드보드가 벽에 붙어 있었으면 돌린 뒤에도 다음 벽에 붙임
  if(stuck){const n=gaps(it),g=n[side[it.r]]||0;place(it,it.x+({90:g,270:-g}[it.r]||0),it.y+({0:-g,180:g}[it.r]||0),0)}}commit()}
 if(k==="copy"){const{id,x,y,r,...o}=it;add(o)}
 if(k==="del"){doc.items=doc.items.filter(i=>i!==it);sel=null;tab=it.ref?it.type:"etc";commit();say(`${josa(spec(it).name,"을","를")} 뺐어요. 되돌리기를 누르면 다시 놓여요.`)}};
$("bar").onclick=e=>act(e.target.closest("button")?.dataset.k);
$("cam").onclick=e=>{
 const k=e.target.closest("button")?.dataset.k;if(!k)return;
 if(k==="+"||k==="-"){const f=k==="+"?1.25:.8;if(view!=="3d")zoom2(f);if(view!=="2d")D3.zoom(f);return}
 if(view!=="3d")fit2();if(view!=="2d"){if(k==="all"){D3.G.p=.92;D3.G.a=.62;D3.G.y=20;D3.fit()}else D3.look(k)}};
addEventListener("keydown",e=>{
 if($("p-room").hidden||$("box").open||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const it=cur(),z=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
 if(z){if(mode==="scale")return;if(key==="z"){e.preventDefault();e.shiftKey?redo():undo()}if(key==="y"){e.preventDefault();redo()}return}
 if(e.key==="Escape"){if(mode&&mode!=="scale")setMode("");else if(sel)choose(null);return}if(!it||mode)return;
 const s=e.shiftKey?10:1,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];
 if(m){e.preventDefault();place(it,it.x+m[0],it.y+m[1],0);commit()}else if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();act("del")}else if(key==="r")act("turn")});

// ── 사진 저장: 지금 화면 + 놓은 가구와 가격 ──
function photo(){
 let src;if(view!=="2d"&&D3.ok)src=D3.shot();else{src=document.createElement("canvas");src.width=W2*2;src.height=H2*2;const g=src.getContext("2d");g.scale(2,2);paint2(g,W2,H2,true)}
 const L=doc.items.filter(i=>i.ref).map(i=>{const s=spec(i);return[`${s.name}   ${s.w} × ${s.d}cm   ${Bd(i.b).n}`,from(s.price)]}),c=document.createElement("canvas"),w=Math.max(1200,src.width),u=w/1200,h=src.height*w/src.width,g=c.getContext("2d");
 c.width=w;c.height=h+(L.length?L.length*40+124:76)*u;g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0,w,h);g.textBaseline="middle";g.fillStyle="#17171a";let y=h+46*u;
 const row=(a,b,f)=>{g.font=`${f*u}px ${FONT}`.replace(/^/,"700 ");g.textAlign="left";g.fillText(a,40*u,y);g.textAlign="right";g.fillText(b,w-40*u,y);y+=40*u};
 for(const[a,b]of L)row(a,b,21);y+=10*u;if(L.length)row("합계",from(total()),27);else{y-=20*u;row("가보건강침대","",22)}return c}
const savePhoto=()=>photo().toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="내 방 배치.png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say("지금 화면을 사진으로 저장했어요.")},"image/png");

// ── 침대·쇼파 보기 ──
const L={type:"bed",z:"",k:""},ORDER=Object.keys(SIZES),bySize=(a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b);
function drawList(){
 const bed=L.type==="bed",all=ALL.filter(x=>x.type===L.type),kinds=[...new Set(all.flatMap(x=>x.f.map(f=>f.k)))];$("listName").textContent=bed?"침대":"쇼파";
 $("filters").innerHTML=`${bed?`<div class="seg" role="group" aria-label="사이즈">${seg([["","모든 사이즈"],...Object.entries(SIZES)],L.z,"z")}</div>`:""}<div class="seg" role="group" aria-label="소재">${seg([["","모든 소재"],...kinds.map(k=>[k,k])],L.k,"m")}</div>`;
 const R=all.map(x=>({x,i:x.f.findIndex(f=>(!L.z||f.sku[L.z])&&(!L.k||f.k===L.k))})).filter(o=>o.i>=0);$("count").textContent=`${R.length}종`;
 $("grid").innerHTML=R.map(({x,i})=>{const f=x.f[i],z=L.z||(f.sku.Q?"Q":Object.keys(f.sku).sort(bySize)[0]),put=x.f.findIndex(v=>(!L.k||v.k===L.k)&&(L.z?okSizes(x,v).includes(L.z):okSizes(x,v).length));return`<article><a href="#${x.id}"><span style="${cover(x,f)}"></span><h2>${esc(x.c)}</h2><p>${esc(x.t)}</p><b>${esc(SIZES[z]||z)} ${from(price(f,z,baseBoard(f,z)))}</b></a>${put>=0?`<button type="button" data-put="${x.id}" data-fi="${put}">내 방에 놓기</button>`:""}</article>`}).join("")||`<p>조건에 맞는 제품이 없어요. 사이즈나 소재를 바꿔 보세요.</p>`}
$("filters").onclick=e=>{const k=e.target.closest("button");if(!k)return;const d=k.dataset;if(d.z!=null)L.z=d.z;if(d.m!=null)L.k=d.m;drawList()};
const putIn=o=>{history.pushState(null,"","#room");route("room");if(mode==="scale"){load(before);before=null;line=null}if(mode)setMode("");if(view==="2d")setView("3d");tab=o.type;add(o);focusRoom();drawPanel(true);say(`${josa(spec(cur()).name,"을","를")} 방에 놓았어요. 끌어서 옮겨 보세요.`)};
$("grid").onclick=e=>{const k=e.target.closest("[data-put]");if(!k)return;const x=byId(k.dataset.put),i=+k.dataset.fi,f=x.f[i],zs=okSizes(x,f),z=zs.includes(L.z)?L.z:zs.includes("Q")?"Q":zs[0];putIn({type:x.type,ref:x.id,f:i,z,b:baseBoard(f,z),c:Math.max(0,f.mc??0)})};
let one=null; // 제품 창: x 제품, f 마감, z 사이즈, b 판재, c 색, p 사진
function openOne(x){let i=x.f.findIndex(f=>(!L.z||f.sku[L.z])&&(!L.k||f.k===L.k));if(i<0)i=0;const f=x.f[i],z=f.sku[L.z]?L.z:f.sku.Q?"Q":Object.keys(f.sku).sort(bySize)[0];one={x,f:i,z,b:baseBoard(f,z),c:Math.max(0,f.mc??0),p:0};drawOne();if(!$("box").open)$("box").showModal();$("box").scrollTop=0}
function drawOne(){
 const{x,z}=one,f=x.f[one.f],bed=x.type==="bed",m=dimOf(x,f,z),keep=document.activeElement?.id,P=gallery(x,f),n=P.length,wide=P.some(p=>p.includes("images/hd/"));one.p=Math.min(one.p,n-1);
 $("box").innerHTML=`<button type="button" class="close" id="close">닫기</button><div class="shots${wide?" wide":""}"><div class="main" style="${P[one.p]}" role="img" aria-label="${esc(x.c)} 사진 ${one.p+1}"></div>${n>1?`<div class="thumbs" style="grid-template-columns:repeat(${n<=6?6:n<=8?n:Math.ceil(n/2)},1fr)">${P.map((p,i)=>`<button type="button" id="ph${i}" data-p="${i}" aria-pressed="${i===one.p}" aria-label="사진 ${i+1}" style="${small(p)}"></button>`).join("")}</div>`:""}</div>
 <div class="info"><h1 id="boxName">${esc(x.c)}</h1><p>${esc(x.t)}</p>
 ${x.f.length>1?`<h2>마감</h2><div class="seg">${seg(x.f.map((v,i)=>[String(i),v.n]),String(one.f),"fin")}</div>`:""}
 <h2>${bed?"사이즈":"구성"}</h2><div class="seg">${seg(Object.keys(f.sku).sort(bySize).map(k=>[k,SIZES[k]||k]),z,"size")}</div>
 <h2>판재<span>${feel(Bd(one.b))}</span></h2>${stones(table(f,z),one.b,"bx-")}
 <dl>${f.m?`<div><dt>소재</dt><dd>${esc(f.m)}</dd></div>`:""}${m?`<div><dt>크기</dt><dd>폭 ${m.w} × 길이 ${m.d} × 높이 ${m.h}cm</dd></div>`:""}${f.x?`<div><dt>구성</dt><dd>${esc(f.x)}</dd></div>`:""}</dl>
 <p class="price"><b>${from(price(f,z,one.b))}</b>가장 저렴한 보료 기준 시작가</p>${okSizes(x,f).includes(z)?`<button type="button" class="big" id="put">내 방에 놓아보기</button>`:""}<div class="acts"><a href="${MALL+f.sku[z][0]}" target="_blank" rel="noopener">공식몰에서 보기</a></div></div>`;
 if(keep&&$(keep)&&$("box").contains($(keep)))$(keep).focus({preventScroll:true})}
$("box").onclick=e=>{
 if(e.target===$("box"))return $("box").close();const k=e.target.closest("button");if(!k)return;const d=k.dataset,x=one.x;
 if(k.id==="close")return $("box").close();if(k.id==="put"){const{f,z,b,c}=one;$("box").close();return putIn({type:x.type,ref:x.id,f,z,b,c})}
 if(d.p)one.p=+d.p;if(d.size)one.z=d.size;if(d.board)one.b=d.board;
 if(d.fin){one.f=+d.fin;one.p=0;one.c=Math.max(0,x.f[one.f].mc??0);const q=x.f[one.f].sku;if(!q[one.z])one.z=q.Q?"Q":Object.keys(q).sort(bySize)[0]}
 if(!fits(table(x.f[one.f],one.z),one.b))one.b=baseBoard(x.f[one.f],one.z);drawOne()};
$("box").onclose=()=>{if(/^#(bed|sofa)-/.test(location.hash)){history.replaceState(null,"","#"+L.type+"s")}};

// ── 매장 ──
let reg="";const REG=[...new Set(STORES.map(s=>s[0]))];
function drawStores(){$("region").innerHTML=seg([["","전체"],...REG.map(r=>[r,r])],reg,"r");$("storeList").innerHTML=STORES.filter(s=>!reg||s[0]===reg).map(([,n,a,t,h])=>`<li><h2>${esc(n)}</h2><p>${esc(a)}<br>${esc(h)}</p><div class="acts"><a href="tel:${esc(t.replace(/\D/g,""))}">${esc(t)}</a><a href="https://map.naver.com/p/search/${encodeURIComponent(a)}" target="_blank" rel="noopener">지도 보기</a></div></li>`).join("")}
$("region").onclick=e=>{const k=e.target.closest("button");if(k){reg=k.dataset.r;drawStores()}};

function route(h=location.hash.slice(1)||"room"){
 const x=byId(h),p=x||h==="beds"||h==="sofas"?"list":h==="stores"?"stores":"room",key="#"+(p==="room"?"room":x?x.type+"s":h);
 for(const n of["room","list","stores"])$("p-"+n).hidden=n!==p;document.body.classList.toggle("app",p==="room");
 $$("header nav a").forEach(a=>a.getAttribute("href")===key?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 if(p==="list"){const t=x?x.type:h==="beds"?"bed":"sofa";if(t!==L.type)Object.assign(L,{type:t,z:"",k:""});drawList();if(!x&&!$("box").open)scrollTo(0,0)}
 if(x)openOne(x);else if($("box").open)$("box").close();
 if(p==="stores"){drawStores();scrollTo(0,0)}if(p==="room"){scrollTo(0,0);draw2();D3.ask()}}
addEventListener("hashchange",()=>route());

// ── 처음 보이는 예시 집 ──
function example(){
 const R=[["안방",0,0,420,380],["거실·주방",436,0,420,640],["작은방",872,0,300,330],["서재",872,346,300,294],["드레스룸",216,396,204,244],["욕실",0,396,200,244]].map(([n,x,y,w,h],i)=>({id:i+1,n,x,y,w,h}));let id=10;
 const D=(x,y,r,w=90)=>({id:id++,type:"door",n:"문",w,x,y,r}),N=(x,y,w,r=0)=>({id:id++,type:"win",n:"창문",w,x,y,r}),put=(c,z,col,b,x,y,r)=>({id:id++,type:c.split("-")[0],ref:c,f:0,z,b,c:col,x,y,r}),own=(n,w,d,h,x,y,r)=>({id:id++,type:"own",n,w,d,h,x,y,r});
 Object.assign(doc,{plan:null,rooms:R,floor:"oak",wall:"#f1efea",ex:1,active:1,items:[N(210,0,220),N(646,0,280),N(1022,0,160),N(1172,490,130,90),D(420,325,90),D(786,640,180,100),D(872,280,270),D(872,400,270),D(216,450,270,80),D(200,590,90,80),
  put("bed-757","K",2,"sujeong",108.5,180,270),put("bed-728","S",3,"mudair",1056,120,90),put("sofa-772","3인용",2,"sujeong",492,210,270),own("옷장",200,60,210,318,610,180),own("책상",130,60,73,1022,610,180)]});sel=null;nid=id}

// 시작: 평면도를 먼저 보여 주고, 3D가 준비되면 바꿈
(async()=>{
 let saved;try{saved=JSON.parse(localStorage.getItem("kabo-room"))}catch{}
 try{if(!saved?.s)throw 0;load(saved);for(const i of doc.items)spec(i)}catch{example();last={plan:null,s:snap()}}
 past=[];route();setView("2d");refresh();
 document.fonts?.ready.then(()=>draw2());
 try{await script("https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js","sha384-RRHfJ6w1mTlKUBMYT/hvnRiOzEB/vyRV3DrQOseb6oYfvaZSfdd0byS4bHps0k2R");if(!D3.init())throw 0;$("wait").hidden=true;setView(mode||view!=="2d"?view:"3d");D3.build();D3.fit(null,true);drawPanel()}
 catch(e){$("wait").hidden=true;setView("2d");say("이 기기에서는 3D를 열 수 없어 평면도로 보여 드려요.");console.warn(e)}
})();
