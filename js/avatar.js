"use strict";
/* avatar.js — 「捏人」: the player's own little character on My island.
   A cute, soft Animal-Crossing-style villager (big round head with painted face, stubby limbs, shell hair, chunky garments): body, skin, face, hair, outfit + colour, accessories.
   Outfits are named in Chinese with their measure words ("一件红色的衬衫"), and the ones from chapter 8 are
   unlocked by collecting the matching word, so dressing up is also vocabulary practice. */
(()=>{
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;
const SKINS=[0xfde0c8,0xf5cba7,0xe3b08a,0xc68642,0xa86e3a,0x8a5a36];
const HAIRC=[0x1b1b1b,0x4a2c1a,0x8b5a2b,0xd9a441,0xb3261e,0x3b5bdb,0xe56fa8,0xdddddd,0x7c3aed,0x2fb7a8,0xf0d98a,0xff8a3d];
const HAIRS=[["short","短发","Short"],["long","长发","Long"],["bun","丸子头","Bun"],["curly","卷发","Curly"],["pony","马尾","Ponytail"],["bald","光头","No hair"],["bob","波波头","Bob"],["twin","双马尾","Twin tails"],["braid","麻花辫","Braid"],["spiky","刺猬头","Spiky"],["afro","爆炸头","Afro puff"]];
const COLORS=[["红色","red",0xd62828],["橙色","orange",0xf08a24],["黄色","yellow",0xf7d117],["绿色","green",0x2f9e44],["蓝色","blue",0x1d4ed8],["紫色","purple",0x7c3aed],["粉红色","pink",0xf783ac],["棕色","brown",0x8b5a2b],["白色","white",0xf4f4f4],["米色","cream",0xf1e6c8],["灰色","grey",0x868e96],["黑色","black",0x2a2a2a]];
/* outfits: need = a word that unlocks it, or n = how many words collected; bt = the second piece (for "我穿一件…的…和一条…的…")  */
const OUTFITS=[
  {g:"常见",bot:true,id:"tee",     zh:"T恤",      en:"T-shirt",       mw:"件", need:null, bt:["条","短裤","shorts"]},
  {g:"常见",bot:true,id:"hoodie",  zh:"连帽衫",   en:"Hoodie",        mw:"件", need:"上衣", bt:["条","裤子","trousers"]},
  {g:"常见",bot:true,id:"sport",   zh:"运动服",   en:"Sports kit",    mw:"套", need:null, bt:["条","短裤","shorts"]},
  {g:"常见",one:true,id:"overalls",zh:"背带裤",   en:"Dungarees",     mw:"条", need:"裤子", bt:["件","T恤","T-shirt"]},
  {g:"常见",one:true,id:"raincoat",zh:"雨衣",     en:"Raincoat",      mw:"件", n:15},
  {g:"课程",bot:true,id:"school",  zh:"校服",     en:"School uniform",mw:"套", need:null, tz:["件","校服上衣"]},
  {g:"课程",id:"shirt",   zh:"衬衫",     en:"Shirt",         mw:"件", need:"衬衫", bt:["条","裤子","trousers"]},
  {g:"课程",one:true,id:"dress",   zh:"连衣裙",   en:"Dress",         mw:"条", need:"连衣裙", bt:["条","腰带","sash"]},
  {g:"课程",bot:true,id:"skirtset",zh:"上衣",     en:"Blouse & skirt",mw:"件", need:"裙子", bt:["条","裙子","skirt"]},
  {g:"东盟",one:true,id:"kurung",  zh:"Baju Kurung",en:"Baju Kurung (Brunei, Malaysia)",mw:"件", need:"传统"},
  {g:"东盟",bot:true,id:"melayu",  zh:"Baju Melayu",en:"Baju Melayu (Brunei, Malaysia)",mw:"件", need:"开斋节", bt:["条","Samping","samping"]},
  {g:"东盟",id:"batik",   zh:"蜡染衬衫", en:"Batik shirt (Indonesia)",mw:"件", n:25, bt:["条","裤子","trousers"]},
  {g:"东盟",one:true,id:"aodai",   zh:"奥黛",     en:"Áo dài (Vietnam)",mw:"件", n:35, bt:["条","裤子","trousers"]},
  {g:"东盟",bot:true,id:"barong",  zh:"巴隆衫",   en:"Barong Tagalog (Philippines)",mw:"件", n:45, bt:["条","裤子","trousers"]},
  {g:"东盟",bot:true,id:"longyi",  zh:"上衣",     en:"Longyi (Myanmar)",mw:"件", n:55, bt:["条","笼基","longyi"]},
  {g:"东盟",bot:true,id:"sabai",   zh:"泰式上衣", en:"Thai outfit (Thailand)",mw:"件", n:65, bt:["条","泰式裤子","Thai trousers"]},
  {g:"中华",one:true,id:"qipao",   zh:"旗袍",     en:"Qipao",         mw:"件", need:"旗袍"},
  {g:"中华",id:"tang",    zh:"唐装",     en:"Tang suit",     mw:"件", need:"唐装", bt:["条","裤子","trousers"]},
  {g:"中华",one:true,id:"hanfu",   zh:"汉服",     en:"Hanfu",         mw:"件", n:75, bt:["条","裙子","skirt"]}];
const ACCS=[["songkok","宋谷帽","Songkok","顶"],["tudung","短头巾","Tudung",""],["hijab","长头巾","Hijab",""],["nonla","越南斗笠","Nón lá","顶"],["salakot","菲律宾斗笠","Salakot","顶"],["blangkon","蜡染帽","Blangkon","顶"],["guapi","瓜皮帽","Chinese cap","顶"],["cap","帽子","Cap","顶"],["strawhat","草帽","Straw hat","顶"],["glasses","眼镜","Glasses","副"],["flower","小花","Flower",""],["bow","蝴蝶结","Bow","个"],["hband","发带","Headband","条"],["necklace","项链","Necklace","条"],["scarf","围巾","Scarf","条"],["watch","手表","Watch","块"],["bracelet","手链","Bracelet","条"]];
const HEADW=["songkok","tudung","hijab","nonla","salakot","blangkon","guapi","cap","strawhat"], HCOL=["tudung","hijab","nonla","salakot","guapi","cap","bow","hband","scarf","necklace","bracelet"];
const BAGS=[["","没有","None"],["书包","书包","Backpack"],["斜挎包","斜挎包","Shoulder bag"],["竹篮","竹篮","Rattan basket"],["手提包","手提包","Handbag"],["腰包","腰包","Waist bag"],["小熊书包","小熊书包","Bear backpack"]], BAGC=[0x3b6fd4,0xc0141d,0x8b5a2b,0xf783ac,0x2f9e44,0xb5793c];
const outfitOf = id => OUTFITS.find(o=>o.id===id)||OUTFITS[0];
const nWords=()=>Object.keys(state.srs||{}).length;
function unlocked(o){ if(state.teacher) return true; if(o.n) return nWords()>=o.n; if(!o.need) return true; const w=M1X.allWords().find(x=>x.zh===o.need); return !!(w&&state.srs&&state.srs[w.k]); }
const needText=o=>o.n?[`收集 ${o.n} 个词`,`Collect ${o.n} words`]:[`收集「${o.need}」`,`Collect “${o.need}”`];

/* ---------------------------------------------------------------- the model
   A cute, soft "villager" figure in the Animal-Crossing spirit: big round head with a painted face (glossy dot eyes, blush, tiny smile),
   a small egg-shaped body, stubby limbs with mitten hands, puffy shell hair and chunky, tidy garments. About 1 unit tall, scaled up. */
const DS=()=>THREE.DoubleSide;
const mat=(c,ds)=>typeof c==='object'?c:ds?M(c,{side:DS()}):M(c);
const place3=(m,x,y,z)=>{ m.position.set(x,y,z); return m; };
const cyl=(rt,rb,h,c,x,y,z,seg=14,ds)=>place3(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat(c,ds)),x,y,z);
const ell=(rx,ry,rz,c,x,y,z,ws=16,hs=12)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1,ws,hs),M(c)); m.scale.set(rx,ry,rz); return place3(m,x,y,z); };
const bx=(w,h,d,c,x,y,z)=>place3(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c)),x,y,z);
const seg=(rt,rb,len,c,n=14,ds)=>{ const g=new THREE.CylinderGeometry(rt,rb,len,n); g.translate(0,-len/2,0); return new THREE.Mesh(g,mat(c,ds)); };
const lathe=(pts,c,zs=1,n=28,x=0,y=0,z=0)=>{ const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n),mat(c,true)); m.scale.z=zs; return place3(m,x,y,z); };
const shell=(rx,ry,rz,t0,t1,p0,p1,c,x=0,y=0,z=0,ws=30,hs=16)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1,ws,hs,p0,p1-p0,t0,t1-t0),mat(c,true)); m.scale.set(rx,ry,rz); return place3(m,x,y,z); };
const PI=Math.PI;
const DEF={bd:0,sk:2,fc:0,es:0,ec:0,bw:0,fk:0,fw:0,hs:0,hc:0,ou:"tee",ob:"",oc:4,oc2:-1,shc:-1,sht:0,ahc:-1,em:0,bag:0,bgc:-1,ac:[],nm:""};
const EYEC=[0x3a2a24,0x1d4ed8,0x2f9e44,0x7c3aed,0x9a6330], SHOES=[["自动","Auto"],["运动鞋","Sneakers"],["靴子","Boots"],["凉鞋","Sandals"],["平底鞋","Flats"],["人字拖","Flip-flops"],["皮鞋","Leather shoes"],["雨靴","Rain boots"]];
const spec = () => Object.assign({}, DEF, state.avatar||{});
/* body silhouettes [radius, height above the hip line]: a soft egg */
const PROF=[ [[0,-.03],[.1,-.03],[.15,.03],[.162,.12],[.15,.21],[.115,.285],[.06,.31]],
             [[0,-.03],[.095,-.03],[.14,.03],[.15,.12],[.14,.21],[.108,.285],[.056,.31]] ];
const sample=(p,y)=>{ for(let i=1;i<p.length;i++){ if(y<=p[i][1]||i===p.length-1){ const a=p[i-1],b=p[i],t=b[1]===a[1]?0:Math.min(1,Math.max(0,(y-a[1])/(b[1]-a[1]))); return a[0]+(b[0]-a[0])*t; } } return p[p.length-1][0]; };
const torsoPts=(p,y0,y1,off)=>{ const out=[]; const n=Math.max(2,Math.round((y1-y0)/.03)); for(let i=0;i<=n;i++){ const y=y0+(y1-y0)*i/n; out.push([sample(p,y)+off,y]); } return out; };
const rgb=(c,k,a)=>{ const o=new THREE.Color(c); return `rgba(${Math.round(255*Math.min(1,o.r*k[0]+k[3]))},${Math.round(255*Math.min(1,o.g*k[1]+k[3]))},${Math.round(255*Math.min(1,o.b*k[2]+k[3]))},${a==null?1:a})`; };

/* the painted face: 512x256 wrap round the head, front centre at x=128 */
function faceTex(sp,skin,hair){
  const cv=document.createElement("canvas"); cv.width=512; cv.height=256; const x=cv.getContext("2d");
  x.fillStyle=rgb(skin,[1,1,1,0]); x.fillRect(0,0,512,256);
  const girl=sp.bd===1, cx=128, ey=134, ex=31;
  /* rosy cheeks */
  [-1,1].forEach(s=>{ const gx=cx+s*(ex+19), gy=ey+17, g=x.createRadialGradient(gx,gy,1,gx,gy,19); g.addColorStop(0,rgb(skin,[.95,.5,.52,.14],.7)); g.addColorStop(1,rgb(skin,[.95,.5,.52,.14],0)); x.fillStyle=g; x.fillRect(gx-22,gy-20,44,40); });
  /* small brows */
  if(sp.bw!==2){ x.strokeStyle=rgb(hair===0xdddddd?0x888888:hair,[.85,.85,.85,0]); x.lineCap="round"; x.lineWidth=sp.bw===1?5.6:3.4;
    [-1,1].forEach(s=>{ x.beginPath(); if(sp.bw===1){ x.moveTo(cx+s*(ex-9),ey-27); x.lineTo(cx+s*(ex+10),ey-28+(girl?-1:0)); } else { x.moveTo(cx+s*(ex-7),ey-27); x.quadraticCurveTo(cx+s*ex,ey-31,cx+s*(ex+8),ey-27); } x.stroke(); }); }
  /* freckles */
  if(sp.fk){ x.fillStyle=rgb(skin,[.7,.5,.4,0],.75); [[-34,20],[-28,26],[-22,19],[-40,27],[-15,25],[34,20],[28,26],[22,19],[40,27],[15,25],[0,16]].forEach(([dx,dy])=>{ x.beginPath(); x.arc(cx+dx,ey+dy,1.8,0,7); x.fill(); }); }
  /* eyes: four styles */
  const ic=EYEC[(sp.ec||0)%EYEC.length], icss="#"+ic.toString(16).padStart(6,"0"), es=sp.es||0;
  [-1,1].forEach(s=>{ const c=cx+s*ex;
    if(es===4){ x.fillStyle="#fbf7f2"; x.beginPath(); x.ellipse(c,ey,11,13,0,0,7); x.fill(); x.fillStyle=icss; x.beginPath(); x.ellipse(c,ey+1,9,11,0,0,7); x.fill(); x.fillStyle="#120c08"; x.beginPath(); x.ellipse(c,ey+1,4.2,5,0,0,7); x.fill();
      x.fillStyle="#fff"; const star=(a,b,r)=>{ x.beginPath(); for(let k=0;k<8;k++){ const q=k*Math.PI/4, rr=k%2?r*.32:r; x.lineTo(a+Math.cos(q-Math.PI/2)*rr,b+Math.sin(q-Math.PI/2)*rr); } x.closePath(); x.fill(); }; star(c+3.5,ey-4,5.2); star(c-3.5,ey+5,2.6);
      x.strokeStyle="#1b1412"; x.lineWidth=2.6; x.beginPath(); x.ellipse(c,ey,11,13,0,Math.PI*1.1,Math.PI*1.9); x.stroke(); return; }
    if(es===5){ x.strokeStyle="#1b1412"; x.lineWidth=3.6; x.lineCap="round"; x.beginPath(); x.moveTo(c-9,ey-1); x.quadraticCurveTo(c,ey+8,c+9,ey-1); x.stroke(); if(girl){ x.lineWidth=2.4; x.beginPath(); x.moveTo(c+s*9,ey); x.lineTo(c+s*14,ey-4); x.stroke(); } return; }
    if(es===6){ x.fillStyle="#120c08"; x.beginPath(); x.ellipse(c,ey+1,8.6,10.4,0,0,7); x.fill(); x.fillStyle="#fff"; x.beginPath(); x.ellipse(c+3.2,ey-3.4,3.6,4,0,0,7); x.fill(); x.beginPath(); x.ellipse(c-3,ey+5.4,1.8,1.8,0,0,7); x.fill(); return; }
    if(es===2){ x.strokeStyle="#1b1412"; x.lineWidth=3.6; x.beginPath(); x.moveTo(c-10,ey+3); x.quadraticCurveTo(c,ey-12,c+10,ey+3); x.stroke(); if(girl){ x.lineWidth=2.4; x.beginPath(); x.moveTo(c+s*9,ey+1); x.lineTo(c+s*14,ey-4); x.stroke(); } return; }
    if(es===1){ x.fillStyle="#fbf7f2"; x.beginPath(); x.ellipse(c,ey,10.5,12,0,0,7); x.fill(); x.fillStyle=icss; x.beginPath(); x.ellipse(c,ey+1,8,9.5,0,0,7); x.fill();
      const gr=x.createLinearGradient(0,ey-8,0,ey+11); gr.addColorStop(0,"rgba(0,0,0,.45)"); gr.addColorStop(.55,"rgba(0,0,0,0)"); x.fillStyle=gr; x.beginPath(); x.ellipse(c,ey+1,8,9.5,0,0,7); x.fill();
      x.fillStyle="#120c08"; x.beginPath(); x.ellipse(c,ey+1,4,4.6,0,0,7); x.fill(); x.fillStyle="#fff"; x.beginPath(); x.ellipse(c+3,ey-4,3,3.4,0,0,7); x.fill(); x.beginPath(); x.ellipse(c-3,ey+5,1.5,1.5,0,0,7); x.fill();
      x.strokeStyle="#1b1412"; x.lineWidth=2.6; x.beginPath(); x.ellipse(c,ey,10.5,12,0,Math.PI*1.12,Math.PI*1.88); x.stroke(); if(girl){ x.lineWidth=2.4; x.beginPath(); x.moveTo(c+s*9,ey-6); x.lineTo(c+s*14.5,ey-11); x.stroke(); } return; }
    x.fillStyle="#1b1412"; x.beginPath(); x.ellipse(c,ey,6.8,10.2,0,0,7); x.fill();
    x.fillStyle=es===3?icss:"#3a2a24"; x.beginPath(); x.ellipse(c,ey+4,5,5,0,0,7); x.fill();
    x.fillStyle="#fff"; x.beginPath(); x.ellipse(c+2,ey-4.4,2.7,3.4,0,0,7); x.fill(); x.beginPath(); x.ellipse(c-2,ey+4.6,1.3,1.3,0,0,7); x.fill();
    if(es===3){ x.fillStyle=rgb(skin,[1,1,1,0]); x.fillRect(c-9,ey-12,18,11.5); x.strokeStyle="#1b1412"; x.lineWidth=3.2; x.beginPath(); x.moveTo(c-8,ey-.5); x.quadraticCurveTo(c,ey+2.5,c+8,ey-.5); x.stroke(); }
    else if(girl){ x.strokeStyle="#1b1412"; x.lineWidth=2.6; x.beginPath(); x.moveTo(c+s*5.5,ey-7); x.lineTo(c+s*11,ey-12); x.moveTo(c+s*6.5,ey-2); x.lineTo(c+s*12.5,ey-4.5); x.stroke(); } });
  /* tiny mouth */
  const lip=rgb(skin,[.62,.32,.34,.12]), my=ey+30; x.lineCap="round"; x.lineJoin="round";
  if(sp.fc===1){ x.fillStyle="#7a2230"; x.beginPath(); x.moveTo(cx-12,my-5); x.quadraticCurveTo(cx,my+19,cx+12,my-5); x.quadraticCurveTo(cx,my-1,cx-12,my-5); x.fill();
    x.save(); x.clip(); x.fillStyle="#f27c8c"; x.beginPath(); x.ellipse(cx,my+9,7,5,0,0,7); x.fill(); x.restore(); x.strokeStyle=lip; x.lineWidth=2.4; x.beginPath(); x.moveTo(cx-12,my-5); x.quadraticCurveTo(cx,my-1,cx+12,my-5); x.stroke(); }
  else if(sp.fc===3){ x.fillStyle="#7a2230"; x.beginPath(); x.ellipse(cx,my+3,6.5,8.5,0,0,7); x.fill(); x.fillStyle="#f27c8c"; x.beginPath(); x.ellipse(cx,my+8,4.4,3.2,0,0,7); x.fill(); }
  else if(sp.fc===4){ x.strokeStyle=lip; x.lineWidth=3; x.beginPath(); x.moveTo(cx-11,my-2); x.quadraticCurveTo(cx-6,my+8,cx,my); x.quadraticCurveTo(cx+6,my+8,cx+11,my-2); x.stroke(); x.beginPath(); x.moveTo(cx,my-6); x.lineTo(cx,my); x.stroke(); }
  else if(sp.fc===5){ x.strokeStyle=lip; x.lineWidth=3.2; x.beginPath(); x.moveTo(cx-11,my-3); x.quadraticCurveTo(cx,my+9,cx+11,my-3); x.stroke(); x.fillStyle="#f27c8c"; x.beginPath(); x.ellipse(cx+3,my+8,4.6,5.4,0,0,Math.PI); x.fill(); x.strokeStyle="#d9566a"; x.lineWidth=1.2; x.beginPath(); x.moveTo(cx+3,my+4); x.lineTo(cx+3,my+10); x.stroke(); }
  else if(sp.fc===2){ x.strokeStyle=lip; x.lineWidth=3; x.beginPath(); x.moveTo(cx-6,my); x.lineTo(cx+6,my); x.stroke(); }
  else { x.strokeStyle=lip; x.lineWidth=3.2; x.beginPath(); x.moveTo(cx-10,my-3); x.quadraticCurveTo(cx-5,my+6,cx,my+1); x.quadraticCurveTo(cx+5,my+6,cx+10,my-3); x.stroke(); }
  const em=sp.em||0;
  if(em){ const clr=(a,b,w,h)=>{ x.fillStyle=rgb(skin,[1,1,1,0]); x.fillRect(a,b,w,h); }, ink="#1b1412";
    const heart=(a,b,r,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(a,b+r*.9); x.bezierCurveTo(a-r*1.5,b-r*.2,a-r*.7,b-r*1.3,a,b-r*.4); x.bezierCurveTo(a+r*.7,b-r*1.3,a+r*1.5,b-r*.2,a,b+r*.9); x.fill(); };
    if(em===1){ clr(cx+ex-15,ey-16,30,32); x.strokeStyle=ink; x.lineWidth=3.8; x.beginPath(); x.moveTo(cx+ex-10,ey+3); x.quadraticCurveTo(cx+ex,ey-10,cx+ex+10,ey+3); x.stroke(); clr(cx-18,my-9,36,34); x.strokeStyle=lip; x.lineWidth=3.4; x.beginPath(); x.moveTo(cx-11,my-3); x.quadraticCurveTo(cx,my+10,cx+11,my-3); x.stroke(); x.fillStyle="#f27c8c"; x.beginPath(); x.ellipse(cx+4,my+6,4.4,5,0,0,Math.PI); x.fill(); }
    if(em===2){ [-1,1].forEach(q=>{ clr(cx+q*ex-15,ey-17,30,34); x.fillStyle="#fff"; x.beginPath(); x.ellipse(cx+q*ex,ey,11.5,13.5,0,0,7); x.fill(); x.strokeStyle=ink; x.lineWidth=2.4; x.stroke(); x.fillStyle="#120c08"; x.beginPath(); x.ellipse(cx+q*ex,ey+1,3.8,4.4,0,0,7); x.fill(); });
      clr(cx-18,my-9,36,34); x.fillStyle="#7a2230"; x.beginPath(); x.ellipse(cx,my+4,5.8,8,0,0,7); x.fill(); }
    if(em===3){ [-1,1].forEach(q=>{ clr(cx+q*ex-15,ey-17,30,34); heart(cx+q*ex,ey+1,10,"#ff4f7b"); x.fillStyle="rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(cx+q*ex-3,ey-4,2.4,2,0,0,7); x.fill(); });
      clr(cx-18,my-9,36,34); x.strokeStyle=lip; x.lineWidth=3.4; x.beginPath(); x.moveTo(cx-11,my-3); x.quadraticCurveTo(cx,my+10,cx+11,my-3); x.stroke(); }
    if(em===4){ [-1,1].forEach(q=>{ x.fillStyle="rgba(120,190,255,.9)"; x.beginPath(); x.moveTo(cx+q*(ex+2),ey+12); x.quadraticCurveTo(cx+q*(ex+9),ey+24,cx+q*(ex+2),ey+31); x.quadraticCurveTo(cx+q*(ex-5),ey+24,cx+q*(ex+2),ey+12); x.fill(); });
      clr(cx-18,my-9,36,34); x.strokeStyle=lip; x.lineWidth=3.2; x.beginPath(); x.moveTo(cx-9,my+5); x.quadraticCurveTo(cx,my-6,cx+9,my+5); x.stroke(); } }
  const t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }

/* little canvas patterns for batik and woven cloth */
function patMat(kind,hex,texs){
  const S=128, cv=document.createElement("canvas"); cv.width=cv.height=S; const x=cv.getContext("2d"), c=new THREE.Color(hex);
  const mix=(k,a)=>`rgba(${Math.round(255*Math.min(1,c.r*k))},${Math.round(255*Math.min(1,c.g*k))},${Math.round(255*Math.min(1,c.b*k))},${a==null?1:a})`;
  const dia=(cx,cy,r)=>{ x.beginPath(); x.moveTo(cx,cy-r); x.lineTo(cx+r*.75,cy); x.lineTo(cx,cy+r); x.lineTo(cx-r*.75,cy); x.closePath(); };
  if(kind==="batik"){ x.fillStyle=mix(.82); x.fillRect(0,0,S,S);                       /* parang: slanting wave ribbons + kawung dots */
    x.strokeStyle=mix(1.5); x.lineWidth=7; x.lineCap="round"; for(let k=-2;k<6;k++){ x.beginPath(); for(let i=0;i<=S;i+=4){ const px=i, py=k*32+i*.5+Math.sin(i/10)*7; i?x.lineTo(px,py):x.moveTo(px,py); } x.stroke(); }
    x.strokeStyle="rgba(232,185,35,.95)"; x.lineWidth=2.2; for(let k=-2;k<6;k++){ x.beginPath(); for(let i=0;i<=S;i+=4){ const px=i, py=k*32+16+i*.5+Math.sin(i/10)*7; i?x.lineTo(px,py):x.moveTo(px,py); } x.stroke(); }
    x.fillStyle="rgba(255,244,214,.9)"; [[20,24],[84,56],[52,104],[110,10],[8,90]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,3.2,0,7); x.fill(); x.fillStyle="rgba(232,185,35,.95)"; x.beginPath(); x.arc(a,b,1.4,0,7); x.fill(); x.fillStyle="rgba(255,244,214,.9)"; }); }
  else if(kind==="songket"){ x.fillStyle=mix(.7); x.fillRect(0,0,S,S);
    x.strokeStyle="rgba(232,185,35,.95)"; x.fillStyle="rgba(232,185,35,.95)"; x.lineWidth=2.2;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){ const cx=32+i*64, cy=32+j*64; dia(cx,cy,26); x.stroke(); dia(cx,cy,14); x.stroke(); dia(cx,cy,5); x.fill(); }
    x.fillRect(0,0,S,5); x.fillRect(0,S-5,S,5); [0,64].forEach(a=>{ x.beginPath(); x.arc(a,64,4,0,7); x.fill(); x.beginPath(); x.arc(a+64,0,4,0,7); x.fill(); }); }
  else if(kind==="brocade"){ x.fillStyle=mix(.92); x.fillRect(0,0,S,S);
    x.strokeStyle=mix(1.45); x.lineWidth=3; for(let i=0;i<2;i++)for(let j=0;j<2;j++){ const cx=32+i*64, cy=32+j*64; x.beginPath(); x.arc(cx,cy,18,0,7); x.stroke(); x.strokeRect(cx-7,cy-7,14,14); x.beginPath(); x.arc(cx,cy,3,0,7); x.fillStyle=mix(1.45); x.fill(); }
    x.strokeStyle="rgba(232,185,35,.85)"; x.lineWidth=2; [[0,0],[64,64]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,10,0,7); x.stroke(); x.beginPath(); x.arc(a+64,b,10,0,7); x.stroke(); }); }
  else if(kind==="floral"){ x.fillStyle=mix(1); x.fillRect(0,0,S,S);
    [[32,32],[96,96],[96,24],[28,92]].forEach(([cx,cy],n)=>{ x.fillStyle=n<2?mix(1.55):mix(.7); for(let k=0;k<5;k++){ const a=k/5*Math.PI*2+n; x.beginPath(); x.ellipse(cx+Math.cos(a)*9,cy+Math.sin(a)*9,7,5,a,0,7); x.fill(); } x.fillStyle="rgba(232,185,35,.95)"; x.beginPath(); x.arc(cx,cy,4,0,7); x.fill(); });
    x.strokeStyle=mix(.65); x.lineWidth=2; x.beginPath(); x.moveTo(32,44); x.quadraticCurveTo(64,64,96,84); x.stroke(); }
  else { x.fillStyle=mix(1); x.fillRect(0,0,S,S);                                                   /* woven check (longyi) */
    x.fillStyle="rgba(255,255,255,.3)"; for(let i=0;i<S;i+=32) x.fillRect(i,0,10,S); x.fillStyle="rgba(0,0,0,.22)"; for(let j=0;j<S;j+=32) x.fillRect(0,j+16,S,8); x.fillStyle="rgba(232,185,35,.85)"; x.fillRect(0,56,S,5); x.fillRect(0,100,S,3); }
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; const R={batik:[5,2],songket:[6,1.5],brocade:[5,2.5],floral:[6,2.5],check:[4,1.5]}[kind]||[5,2]; t.repeat.set(R[0],R[1]); t.anisotropy=4; if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace; texs.push(t);
  return new THREE.MeshStandardMaterial({map:t,roughness:.85,metalness:0,side:THREE.DoubleSide}); }

/* ---------------------------------------------------------------- merging + cartoon outline
   The figure is built from ~150 little meshes. Rendering that costs ~150 draw calls, which is what hurts phones, not the triangles.
   So after building, every animated part (head, torso, each arm/leg segment) has its plain-coloured meshes baked into ONE mesh with
   vertex colours; textured pieces (face, patterns) stay separate. Each mesh then gets an inverted-hull outline for the toon look. */
let AVMAT=null, AVOUT=null, TOONG=null, TOONF=null; const toonCache=new Map();
/* cartoon shading: a few soft bands instead of a smooth gradient (window.AV_TOON=false switches it off) */
function bandTex(b){ const t=new THREE.DataTexture(new Uint8Array(b),b.length,1,THREE.RedFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.generateMipmaps=false; t.needsUpdate=true; return t; }
function toonGrad(face){ if(face) return TOONF||(TOONF=bandTex([175,200,222,240,255])); return TOONG||(TOONG=bandTex(window.AV_BANDS||[110,165,220,255])); }
function toonify(o){ if(window.AV_TOON===false||!o.isMesh||o.userData.outline||Array.isArray(o.material)) return; const m=o.material; if(!m||!m.isMeshStandardMaterial) return;
  const mk=()=>{ const t=new THREE.MeshToonMaterial({color:m.color.clone(),map:m.map||null,gradientMap:toonGrad(!!m.emissiveMap),side:m.side,transparent:m.transparent,opacity:m.opacity}); if(m.emissiveMap){ t.emissive=m.emissive.clone(); t.emissiveMap=m.emissiveMap; t.emissiveIntensity=m.emissiveIntensity; } return t; };
  if(m.userData&&m.userData.shared){ let t=toonCache.get(m.uuid); if(!t){ t=mk(); t.userData.shared=true; toonCache.set(m.uuid,t); } o.material=t; } else { const t=mk(); m.dispose(); o.material=t; } }
function avMats(){
  if(!AVMAT){ AVMAT=window.AV_TOON===false?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:0,side:THREE.DoubleSide}):new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad(),side:THREE.DoubleSide}); AVMAT.userData.shared=true;
    AVOUT=new THREE.ShaderMaterial({ side:THREE.BackSide, uniforms:{oc:{value:new THREE.Color(0x3b2a2a)},ot:{value:window.AV_OUTLINE_W||1}},
      vertexShader:`attribute float ow; uniform float ot; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); float t=(.0075+.0011*(-mv.z))*ow*ot; mv.xyz+=n*t; gl_Position=projectionMatrix*mv; }`,
      fragmentShader:`uniform vec3 oc; void main(){ gl_FragColor=vec4(oc,1.); }` }); AVOUT.userData.shared=true; }
  return [AVMAT,AVOUT]; }
const plain = m => m.isMesh && !m.userData.keep && m.material && !Array.isArray(m.material) && m.material.userData && m.material.userData.shared && !m.material.map;
function addOutline(grp,mesh){ if(window.AV_OUTLINE===false) return; const g=mesh.geometry; if(!g.attributes.ow){ g.setAttribute("ow",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1)); }
  const ol=new THREE.Mesh(g,avMats()[1]); ol.position.copy(mesh.position); ol.quaternion.copy(mesh.quaternion); ol.scale.copy(mesh.scale); ol.castShadow=false; ol.receiveShadow=false; ol.userData.outline=true; grp.add(ol); }
function mergeGroup(grp){
  const meshes=grp.children.filter(plain); const pos=[], nor=[], col=[], ow=[];
  const v=new THREE.Vector3(), n=new THREE.Vector3(), bb=new THREE.Box3(), sz=new THREE.Vector3();
  meshes.forEach(m=>{ m.updateMatrix(); const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(); geo.applyMatrix4(m.matrix);
    geo.computeBoundingBox(); bb.copy(geo.boundingBox); bb.getSize(sz); const w=Math.min(sz.x,sz.y,sz.z)>=.04?1:0;
    const P=geo.attributes.position, N=geo.attributes.normal, c=m.material.color;
    for(let i=0;i<P.count;i++){ pos.push(P.getX(i),P.getY(i),P.getZ(i)); nor.push(N.getX(i),N.getY(i),N.getZ(i)); col.push(c.r,c.g,c.b); ow.push(w); }
    geo.dispose(); grp.remove(m); m.geometry.dispose(); });
  if(!pos.length) return;
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  const mm=new THREE.Mesh(g,avMats()[0]); mm.castShadow=true; mm.receiveShadow=false; mm.userData.merged=true; grp.add(mm);
  if(window.AV_OUTLINE!==false){ /* the outline hull only needs the big pieces, not buttons and trims */
    const op=[], on=[]; for(let i=0;i<ow.length;i+=3){ if(ow[i]){ for(let k=i;k<i+3;k++){ op.push(pos[k*3],pos[k*3+1],pos[k*3+2]); on.push(nor[k*3],nor[k*3+1],nor[k*3+2]); } } }
    if(op.length){ const og=new THREE.BufferGeometry(); og.setAttribute("position",new THREE.Float32BufferAttribute(op,3)); og.setAttribute("normal",new THREE.Float32BufferAttribute(on,3)); og.setAttribute("ow",new THREE.BufferAttribute(new Float32Array(op.length/3).fill(1),1));
      const ol=new THREE.Mesh(og,avMats()[1]); ol.castShadow=false; ol.receiveShadow=false; ol.userData.outline=true; grp.add(ol); } } }
function finalize(g){
  if(window.AV_MERGE===false) return;
  const groups=[]; g.traverse(o=>{ if(o.isGroup||o===g) groups.push(o); });
  groups.forEach(mergeGroup);
  /* leftover textured meshes (face, patterns) get their own outline */
  const left=[]; g.traverse(o=>{ if(o.isMesh&&!o.userData.merged&&!o.userData.outline&&o.parent) left.push(o); });
  left.forEach(o=>{ toonify(o); addOutline(o.parent,o); }); }

function buildAvatar(sp){
  const g=new THREE.Group(), girl=sp.bd===1, P0=PROF[girl?1:0], skin=SKINS[sp.sk%SKINS.length], hair=HAIRC[sp.hc%HAIRC.length], col=COLORS[sp.oc%COLORS.length][2], o=outfitOf(sp.ou), obx=sp.ob?outfitOf(sp.ob):o, ob=(!o.one&&obx.bot&&!obx.one)?obx:o;
  const B=(sp.oc2>=0&&sp.oc2<COLORS.length)?COLORS[sp.oc2][2]:null, bc=d=>B==null?d:B, texs=[]; g.userData.texs=texs;
  const TB=.2, gold=0xe8b923, body=new THREE.Group(); g.add(body);
  let extraB=null, sampM=null, top=col, topM=null, topY0=-.02, sleeve="short", pants=null, pantsKind="long", skirt=null, collar=false, shoe=0x8a5a3a, extra=null, tunic=null, trim=gold;
  const navy=0x1f3a73;
  const run=id=>{ top=col; topM=null; topY0=-.02; sleeve="short"; pants=null; pantsKind="long"; skirt=null; collar=false; shoe=0x8a5a3a; extra=null; tunic=null; trim=gold; sampM=null;
  switch(id){
    case "tee": pants=bc(girl?0x6a8fc4:0x3f64a0); pantsKind="short"; shoe=0xf4f4f4; break;
    case "hoodie": sleeve="long"; pants=bc(0x5a6272); topY0=-.05; extra="hood"; shoe=0xf4f4f4; break;
    case "sport": pants=bc(0x2a2a2a); pantsKind="short"; extra="sport"; shoe=0xf4f4f4; break;
    case "overalls": top=bc(0xf4f4f4); pants=col; extra="bib"; shoe=0xc0392b; break;
    case "raincoat": sleeve="long"; tunic={hem:-.09,r:.225}; extra="hood"; shoe=0xf2c200; break;
    case "school": top=0xf4f4f4; collar=true; extra="tie"; shoe=0x2a2a2a; if(girl) skirt={hem:-.085,r:.215,c:navy,pleat:true}; else { pants=navy; pantsKind="short"; } break;
    case "shirt": sleeve="long"; collar=true; pants=bc(0x3a4660); topY0=-.03; break;
    case "dress": skirt={hem:-.085,r:.235,c:col}; topY0=.1; extra="sash"; break;
    case "skirtset": collar=true; skirt={hem:-.085,r:.215,c:bc(0x2f3a52),pleat:true}; topY0=.06; break;
    case "kurung": sleeve="long"; tunic={hem:-.2,r:.228}; skirt={hem:-.165,r:.225,c:col,band:true,bandM:patMat("songket",col,texs)}; shoe=0xc9a24a; break;
    case "melayu": sleeve="long"; collar=true; pants=col; extra="samping"; sampM=patMat("songket",bc(0xc0392b),texs); topY0=-.06; shoe=0x2a2a2a; break;
    case "batik": topM=patMat("batik",col,texs); sleeve="long"; collar=true; pants=bc(0x2a2a2a); topY0=-.05; shoe=0x2a2a2a; break;
    case "aodai": sleeve="long"; collar=true; tunic={hem:-.11,r:.2}; pants=bc(0xf4f4f4); extra="aodai"; shoe=0xf4f4f4; break;
    case "barong": sleeve="long"; collar=true; tunic={hem:-.06,r:.195}; pants=bc(0x2a2a2a); extra="barong"; shoe=0x2a2a2a; break;
    case "longyi": collar=true; skirt={hem:-.15,r:.19,c:patMat("check",bc(0x2f7a6b),texs)}; topY0=.05; shoe=0xc9a24a; break;
    case "sabai": pants=bc(0x8a2f9b); pantsKind="wide"; extra="sabai"; shoe=0xc9a24a; break;
    case "qipao": topM=patMat("floral",col,texs); collar=true; extra="frog"; skirt={hem:-.15,r:.19,c:topM,slit:true}; topY0=.1; shoe=0xb22a2a; trim=bc(gold); break;
    case "tang": topM=patMat("brocade",col,texs); sleeve="long"; collar=true; extra="frog"; pants=bc(0x2a2a2a); topY0=-.05; shoe=0x2a2a2a; break;
    case "hanfu": sleeve="wide"; collar=true; extra="hanfu"; skirt={hem:-.17,r:.235,c:bc(0xf4f4f4)}; topY0=.1; shoe=0xb22a2a; break; } };
  run(o.id); extraB=extra;
  if(ob!==o){ const T={top,topM,topY0,sleeve,collar,extra,tunic,trim}; run(ob.id); extraB=extra; ({top,topM,topY0,sleeve,collar,extra,tunic,trim}=T); if(skirt){ topY0=Math.max(topY0,.07); tunic=null; } }
  if(sp.shc>=0&&sp.shc<COLORS.length) shoe=COLORS[sp.shc][2];
  const TOP=topM||top;
  g.userData.stride = (skirt&&skirt.hem<-.14)||pantsKind==="wide" ? .5 : 1;
  const chest=new THREE.Group(); chest.position.y=TB; body.add(chest);
  /* stubby legs, round shoes */
  const legs=[], knees=[], wide=pantsKind==="wide";
  [-1,1].forEach(s=>{ const H=new THREE.Group(); H.position.set(s*.075,.22,0);
    H.add(seg(.062,.056,.11,skin)); if(pants&&pantsKind!=="short") H.add(wide?seg(.105,.1,.11,pants):seg(.07,.064,.11,pants)); else if(pants) H.add(seg(.076,.074,.085,pants));
    const K=new THREE.Group(); K.position.y=-.11; H.add(K);
    K.add(seg(.056,.05,.1,skin)); if(pants&&pantsKind!=="short") K.add(wide?seg(.1,.095,.098,pants):seg(.064,.058,.098,pants)); if(wide) K.add(cyl(.097,.097,.014,gold,0,-.09,0,16));
    const st=sp.sht||0;
    const own=sp.shc>=0&&sp.shc<COLORS.length, shx=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
    if(st===4){ const sc=own?shoe:0x2a2a2a; K.add(ell(.064,.04,.09,sc,0,-.088,.026,16,12)); K.add(bx(.12,.012,.016,sc,0,-.07,.04)); K.add(ell(.012,.012,.01,0xf4f4f4,s*.0,-.07,.05,6,5)); }
    else if(st===5){ const sc=own?shoe:0x2f9e44; K.add(ell(.064,.012,.094,sc,0,-.12,.026,16,6)); K.add(bx(.012,.012,.07,0xf4f4f4,.022,-.108,.07)); K.add(bx(.012,.012,.07,0xf4f4f4,-.022,-.108,.07)); K.add(ell(.012,.016,.012,0xf4f4f4,0,-.11,.1,6,5)); }
    else if(st===6){ const sc=own?shoe:0x2a2a2a; K.add(ell(.064,.04,.092,sc,0,-.088,.028,16,12)); K.add(bx(.07,.016,.02,shx(sc,1.3),0,-.065,.07)); K.add(bx(.07,.02,.03,0x1a1a1a,0,-.118,-.045)); }
    else if(st===7){ const sc=own?shoe:0xf7d117; K.add(seg(.066,.063,.098,sc,16)); K.add(cyl(.068,.068,.014,shx(sc,.8),0,-.006,0,16)); K.add(ell(.068,.044,.094,sc,0,-.086,.026,16,12)); K.add(ell(.06,.012,.086,0x2a2a2a,0,-.123,.028,12,6)); }
    else if(st===3){ K.add(ell(.058,.034,.088,skin,0,-.09,.026,14,10)); K.add(ell(.064,.01,.094,shoe,0,-.122,.026,14,6)); K.add(bx(.12,.012,.016,shoe,0,-.07,.03)); K.add(bx(.01,.04,.05,shoe,.0,-.08,-.03)); }
    else if(st<4){ if(st===2){ K.add(seg(.062,.058,.062,shoe,14)); K.children[K.children.length-1].position.y=-.034; } K.add(ell(.066,.044,.092,shoe,0,-.086,.026,16,12));
      if(st===1||(st===0&&["tee","school","sport","hoodie"].includes(ob.id))){ K.add(ell(.058,.012,.082,0xf1f1f1,0,-.123,.028,12,6)); if(st===1) K.add(ell(.05,.03,.04,0xf4f4f4,0,-.1,.074,10,8)); } }
    body.add(H); legs.push(H); knees.push(K); });
  /* hips, trousers, garment */
  if(pants) chest.add(lathe([[0,-.045],[.115,-.045],[.16,.015],[.168,.07],[.155,.12],[.14,.13+(o.id==="overalls"?.1:0)]],pants,.86,26));
  else if(!skirt) chest.add(lathe([[0,-.04],[.105,-.04],[.14,.02],[.14,.1]],skin,.86,22));
  chest.add(lathe(torsoPts(P0,topY0,.31,.01),TOP,.86,28));
  if(tunic){ const w=sample(P0,.1)+.012, r=tunic.r, h=tunic.hem; chest.add(lathe([[w,.1],[.175,-.02],[.175+(r-.175)*.6,(h-.02)/2],[r,h]],TOP,.9,30)); }
  if(skirt){ const w=sample(P0,.14)+.012, hm=skirt.hem, r=skirt.r; const pts=[[w,.15],[.18,.04],[.2,-.02]]; if(skirt.slit) pts.push([r+.004,hm+.1],[r,hm]); else pts.push([r*.95,hm+.04],[r,hm]);
    chest.add(lathe(pts,skirt.c,.92,32));
    if(skirt.band) chest.add(lathe([[r+.004,hm+.075],[r+.006,hm]],skirt.bandM||gold,.92,32));
    if(skirt.slit) chest.add(lathe([[r+.006,hm+.012],[r+.006,hm]],trim,.92,32));
    if(skirt.pleat) for(let i=0;i<16;i++){ const a=i/16*PI*2; chest.add(bx(.005,.1,.005,0x16305f,Math.sin(a)*r*.96,hm+.055,Math.cos(a)*r*.96*.92)); } }
  const w14=sample(P0,.14);
  if(extra==="sash") chest.add(lathe([[w14+.016,.152],[w14+.016,.118]],bc(0xf4f4f4),.88,28));
  if(extraB==="samping"){ chest.add(lathe([[.17,.06],[.19,-.01],[.205,-.095],[.19,-.12]],sampM||bc(0xc0392b),.88,28)); chest.add(lathe([[.192,-.005],[.195,-.02]],gold,.88,28)); }
  if(extra==="sport"){ chest.add(lathe([[sample(P0,.2)+.014,.215],[sample(P0,.17)+.014,.185]],0xf4f4f4,.86,28)); chest.add(ell(.035,.04,.012,0xf4f4f4,0,.15,.145,10,8)); }
  if(extra==="bib"){ chest.add(bx(.2,.16,.03,col,0,.17,.12)); [-1,1].forEach(s=>{ const st=bx(.034,.2,.02,col,s*.075,.255,.088); st.rotation.x=-.3; chest.add(st); chest.add(ell(.014,.014,.01,gold,s*.075,.19,.14,8,6)); }); }
  if(extra==="hood"){ chest.add(ell(.13,.07,.07,TOP,0,.285,-.1,16,10)); const dr=bx(.012,.07,.01,0xf4f4f4,.04,.23,.147); chest.add(dr); chest.add(bx(.012,.07,.01,0xf4f4f4,-.04,.23,.147)); if(o.id==="hoodie") chest.add(bx(.19,.07,.02,top,0,.04,.14)); else [.2,.14,.08].forEach(y=>chest.add(ell(.014,.014,.01,gold,0,y,.147,8,6))); }
  if(extra==="aodai"){ [0,1,2,3].forEach(i=>chest.add(ell(.011,.011,.008,gold,.06-i*.015,.25-i*.05,.13,8,6))); }
  if(extra==="barong"){ [-1,1].forEach(s=>chest.add(bx(.028,.24,.01,0xfffbe8,s*.03,.14,.148))); }
  if(extra==="sabai"){ const sb=bx(.05,.4,.012,gold,0,.17,.138); sb.rotation.z=.85; chest.add(sb); }
  if(extraB==="sabai") chest.add(lathe([[.16,.07],[.165,.04]],gold,.86,24));
  if(extra==="hanfu"){ chest.add(lathe([[w14+.018,.19],[w14+.018,.1]],0xc0141d,.9,28)); [-1,1].forEach(s=>{ const v=bx(.022,.14,.01,0xf4f4f4,s*.034,.245,.134); v.rotation.z=-s*.5; chest.add(v); }); }
  if(collar) chest.add(cyl(.066,.074,.034,TOP,0,.295,0,20,true));
  if(extra==="tie"&&!girl){ chest.add(bx(.04,.1,.012,0xc0141d,0,.19,.148)); chest.add(ell(.026,.022,.014,0xc0141d,0,.255,.142)); }
  if(extra==="tie"&&girl){ chest.add(ell(.04,.026,.016,0xc0141d,-.036,.268,.136)); chest.add(ell(.04,.026,.016,0xc0141d,.036,.268,.136)); chest.add(ell(.017,.017,.014,0x9a0f17,0,.268,.142)); }
  if(extra==="frog"){ for(let i=0;i<3;i++) chest.add(ell(.016,.016,.011,trim,.012,.235-i*.06,.138,10,8)); chest.add(cyl(.068,.076,.012,trim,0,.31,0,20,true)); }
  /* ---- finishing details: plackets, buttons, pockets, trims, collars ---- */
  const sh=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex(), base=topM?col:top, WH=0xf4f4f4;
  const fz=y=>(sample(P0,Math.max(0,y))+.012)*.86;
  const btn=(y,x=0,c=gold,r=.011,z)=>chest.add(ell(r,r,r*.7,c,x,y,(z==null?fz(y):z)+.003,8,6));
  const vline=(x,y0,y1,c,w=.006)=>{ const n=Math.max(1,Math.round((y1-y0)/.035)); for(let i=0;i<n;i++){ const a=y0+(y1-y0)*i/n, b=y0+(y1-y0)*(i+1)/n, m=(a+b)/2; chest.add(bx(w,(b-a)+.003,.006,c,x,m,fz(m)+.002)); } };
  const pocket=(x,y,c,w=.055,h=.05)=>chest.add(bx(w,h,.01,c,x,y,fz(y)+.004));
  const flaps=c=>[-1,1].forEach(s=>{ const f=bx(.05,.012,.034,c,s*.036,.288,.07); f.rotation.set(.35,0,-s*.55); chest.add(f); });
  const hemBand=(y0,c)=>chest.add(lathe([[sample(P0,y0)+.0105,y0+.024],[sample(P0,y0)+.0125,y0]],c,.86,28));
  const cuffsAt=cuffC=>cuffC;
  let cuffC=sh(base,.78), hemC=sh(base,.78);
  const details=(id,PT,PB)=>{
  switch(id){
    case "tee": if(PT){ chest.add(cyl(.066,.072,.022,sh(base,.72),0,.298,0,20,true)); hemBand(topY0,sh(base,.82));
      chest.add(ell(.04,.04,.01,WH,0,.17,fz(.17)+.003,14,10)); chest.add(ell(.022,.022,.006,0xf7d117,0,.17,fz(.17)+.01,10,6)); } if(PB&&pants) [-1,1].forEach(s=>chest.add(bx(.04,.035,.008,sh(pants,.8),s*.07,.095,.141))); break;
    case "hoodie": if(!PT) break; hemBand(topY0,sh(base,.8)); { const rim=new THREE.Mesh(new THREE.TorusGeometry(.07,.022,10,24),M(top)); rim.position.set(0,.285,.012); rim.rotation.x=PI/2; rim.scale.y=.9; chest.add(rim); } cuffC=sh(base,.8); break;
    case "sport": if(PB&&pants) [-1,1].forEach(s=>{ chest.add(bx(.012,.13,.06,WH,s*.162,.05,0)); }); if(PT){ chest.add(lathe([[sample(P0,.3)+.012,.3],[sample(P0,.26)+.012,.26]],WH,.86,24)); cuffC=WH; hemC=WH; hemBand(topY0,WH); chest.add(bx(.05,.012,.01,0xd62828,0,.215,fz(.215)+.004)); } break;
    case "overalls": if(!PT) break; pocket(0,.15,sh(col,.85),.07,.055); chest.add(bx(.06,.006,.006,0xf4f4f4,0,.168,fz(.15)+.012)); hemC=sh(base,.78); break;
    case "raincoat": if(!PT) break; [.24,.16,.08].forEach(y=>btn(y,0,0xf4f4f4,.012)); btn(-.03,0,0xf4f4f4,.013,.178); [-1,1].forEach(s=>chest.add(bx(.07,.035,.014,sh(top,.85),s*.09,-.035,.172))); chest.add(lathe([[tunic.r+.003,tunic.hem+.035],[tunic.r+.005,tunic.hem+.014]],0xf4f4f4,.9,30)); { const rim=new THREE.Mesh(new THREE.TorusGeometry(.075,.026,10,24),M(top)); rim.position.set(0,.285,.012); rim.rotation.x=PI/2; chest.add(rim); } cuffC=sh(base,.8); break;
    case "school": if(PT){ pocket(.075,.17,0xf4f4f4,.05,.045); chest.add(ell(.012,.012,.006,gold,.075,.175,fz(.17)+.01,8,6)); flaps(0xdddddd); [.27,.22].forEach(y=>btn(y,0,0xcccccc,.009)); hemBand(topY0,0xe2e2e2); hemC=navy; cuffC=navy; }
      if(PB&&!girl){ chest.add(lathe([[.159,.128],[.161,.105]],0x2a2a2a,.86,24)); chest.add(bx(.03,.026,.01,gold,0,.116,.143)); } break;
    case "shirt": if(!PT) break; vline(0,.0,.29,sh(base,.72),.007); [.27,.21,.15,.09,.03].forEach(y=>btn(y,0,sh(base,.55),.009)); pocket(.07,.18,sh(base,.9),.05,.05); flaps(sh(base,1.12)); hemBand(topY0,sh(base,.85)); cuffC=sh(base,.72); break;
    case "dress": if(!PT) break; { flaps(WH); [.27,.225].forEach(y=>btn(y,0,WH,.01)); const bw=w14=>0; chest.add(ell(.04,.028,.014,WH,-.04,.135,fz(.14)+.012,10,8)); chest.add(ell(.04,.028,.014,WH,.04,.135,fz(.14)+.012,10,8)); chest.add(ell(.016,.016,.012,sh(WH,.85),0,.135,fz(.14)+.016,8,6)); chest.add(lathe([[skirt.r+.004,skirt.hem+.03],[skirt.r+.006,skirt.hem]],WH,.92,32)); } hemC=WH; break;
    case "skirtset": if(PT){ flaps(sh(base,1.1)); vline(0,.07,.29,sh(base,.78),.006); [.26,.2,.14].forEach(y=>btn(y,0,WH,.009)); chest.add(ell(.034,.022,.012,0xc0141d,-.032,.282,fz(.28)+.012,10,8)); chest.add(ell(.034,.022,.012,0xc0141d,.032,.282,fz(.28)+.012,10,8)); chest.add(ell(.014,.014,.01,0x9a0f17,0,.282,fz(.28)+.016,8,6)); hemC=sh(base,.8); }
      if(PB&&skirt){ chest.add(lathe([[sample(P0,.16)+.018,.16],[sample(P0,.14)+.019,.135]],sh(skirt.c,.7),.9,28)); chest.add(lathe([[skirt.r+.004,skirt.hem+.02],[skirt.r+.005,skirt.hem]],0xf4f4f4,.92,32)); } break;
    case "kurung": if(!PT) break; chest.add(cyl(.068,.075,.014,gold,0,.289,0,20,true)); chest.add(lathe([[tunic.r+.003,tunic.hem+.03],[tunic.r+.005,tunic.hem]],gold,.9,30)); [.2,.14,.08].forEach(y=>btn(y,0,gold,.008,.18)); cuffC=gold; hemC=gold; break;
    case "melayu": if(!PT) break; [.275,.245].forEach(y=>btn(y,0,gold,.009)); chest.add(cyl(.07,.076,.012,gold,0,.306,0,20,true)); vline(0,.06,.3,sh(base,.8),.006); cuffC=gold; break;
    case "batik": if(!PT) break; vline(0,.0,.29,0xffffff,.006); [.27,.21,.15,.09,.03].forEach(y=>btn(y,0,0xf1e6c8,.009)); pocket(.07,.18,sh(col,.75),.05,.05); chest.add(cyl(.068,.076,.036,sh(col,.6),0,.296,0,20,true)); cuffC=sh(col,.6); break;
    case "aodai": if(!PT) break; chest.add(cyl(.068,.076,.016,gold,0,.29,0,20,true)); { const d=bx(.006,.2,.006,gold,0,0,0); for(let i=0;i<9;i++){ const t=i/8, y=.28-t*.28, xx=.045+t*.095; chest.add(bx(.012,.012,.006,gold,xx,y,fz(y)+.002)); } }
      [-1,1].forEach(s=>chest.add(bx(.004,.11,.1,sh(base,.75),s*.2,-.04,0))); chest.add(lathe([[tunic.r+.002,tunic.hem+.02],[tunic.r+.003,tunic.hem]],gold,.9,30)); cuffC=gold; break;
    case "barong": if(!PT) break; [.27,.21,.15,.09].forEach(y=>btn(y,0,sh(base,.7),.008)); { const dots=[.26,.2,.14,.08,.02]; [-1,1].forEach(s=>dots.forEach(y=>chest.add(ell(.007,.007,.005,0xe8d9a8,s*.03,y,fz(y)+.006,6,5)))); } chest.add(cyl(.068,.076,.03,sh(base,.9),0,.296,0,20,true)); hemBand(-.06,sh(base,.82)); cuffC=sh(base,.85); break;
    case "longyi": if(PT){ flaps(sh(base,1.12)); [.27,.21,.15].forEach(y=>btn(y,0,WH,.009)); hemC=sh(base,.8); }
      if(PB&&skirt){ chest.add(ell(.06,.04,.03,sh(bc(0x2f7a6b),.8),-.03,.11,.168,12,8)); chest.add(ell(.05,.035,.03,0xe8b923,.045,.1,.17,10,8)); chest.add(lathe([[skirt.r+.004,skirt.hem+.04],[skirt.r+.006,skirt.hem]],0x16302b,.92,32)); } break;
    case "sabai": { if(PT){ const nk=new THREE.Mesh(new THREE.TorusGeometry(.075,.012,8,24),M(gold)); nk.position.set(0,.285,.012); nk.rotation.x=PI/2; nk.scale.y=.9; chest.add(nk); chest.add(ell(.014,.022,.01,0xc0141d,0,.255,fz(.26)+.01,8,6)); hemBand(topY0,gold); cuffC=gold; hemC=gold; } if(PB&&pants){ chest.add(bx(.08,.17,.012,sh(pants,1.15),0,.0,.152)); chest.add(bx(.084,.012,.014,gold,0,-.085,.152)); chest.add(bx(.012,.17,.014,gold,-.04,.0,.152)); chest.add(bx(.012,.17,.014,gold,.04,.0,.152)); } } break;
    case "qipao": if(!PT) break; { [-1,1,0].forEach((s,i)=>{}); for(let i=0;i<4;i++){ const t=i/3, y=.28-t*.15, xx=.03+t*.1; chest.add(ell(.015,.015,.009,trim,xx,y,fz(y)+.004,8,6)); const kn=new THREE.Mesh(new THREE.TorusGeometry(.016,.004,6,10),M(trim)); kn.position.set(xx+.018,y,fz(y)+.004); chest.add(kn); } chest.add(lathe([[skirt.r+.003,skirt.hem+.03],[skirt.r+.005,skirt.hem]],trim,.92,32)); cuffC=trim; hemC=trim; } break;
    case "tang": if(!PT) break; for(let i=0;i<5;i++){ const y=.275-i*.06; chest.add(ell(.014,.014,.01,gold,0,y,fz(y)+.004,8,6)); [-1,1].forEach(s=>{ const lp=new THREE.Mesh(new THREE.TorusGeometry(.013,.003,6,10),M(gold)); lp.position.set(s*.02,y,fz(y)+.004); chest.add(lp); }); } chest.add(cyl(.068,.076,.03,sh(col,.7),0,.296,0,20,true)); hemBand(topY0,sh(col,.7)); cuffC=sh(col,.7); break;
    case "hanfu": if(!PT) break; { const v=(c,off,w)=>[-1,1].forEach(s=>{ const b=bx(w,.17,.008,c,s*(.04+off),.235,fz(.235)+.004+off*.1); b.rotation.z=-s*.5; chest.add(b); }); v(WH,.004,.026); v(sh(col,.8),.012,.014); v(gold,.02,.008);
      chest.add(bx(.1,.026,.012,0xc0141d,0,.14,fz(.14)+.012)); [-1,1].forEach(s=>{ const rb=bx(.018,.14,.008,0xc0141d,s*.03,.04,fz(.14)+.01); rb.rotation.z=s*.15; chest.add(rb); chest.add(bx(.018,.012,.01,gold,s*.034,-.025,fz(.14)+.012)); });
      chest.add(lathe([[skirt.r+.003,skirt.hem+.045],[skirt.r+.005,skirt.hem]],col,.92,32)); cuffC=0xc0141d; } break; } };
  details(o.id,true,o===ob); if(ob!==o) details(ob.id,false,true);
  g.userData.detail=true;
  /* arms: short and plump with mitten hands */
  const arms=[], elbows=[], wsl=sleeve==="wide";
  [-1,1].forEach(s=>{ const S=new THREE.Group(); S.position.set(s*.168,TB+.235,0);
    S.add(seg(.052,.046,.12,skin)); S.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.054,14,10),mat(sleeve?TOP:skin)),0,0,0));
    if(sleeve==="short"){ S.add(seg(.062,.058,.075,TOP)); S.add(cyl(.0625,.0625,.012,hemC,0,-.07,0,14,true)); } else if(wsl) S.add(seg(.062,.085,.12,TOP,14,true)); else S.add(seg(.062,.054,.12,TOP));
    const E=new THREE.Group(); E.position.y=-.12; S.add(E);
    E.add(seg(.047,.04,.1,skin)); E.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.047,12,8),mat(sleeve==="long"||wsl?TOP:skin)),0,0,0));
    if(sleeve==="long"){ E.add(seg(.055,.05,.092,TOP)); E.add(cyl(.0525,.0525,.018,cuffC,0,-.084,0,14,true)); }
    if(wsl){ E.add(seg(.085,.115,.1,TOP,14,true)); E.add(cyl(.116,.116,.012,0xc0141d,0,-.1,0,14,true)); }
    E.add(ell(.046,.05,.04,skin,0,-.125,.004,14,10)); E.add(ell(.017,.026,.018,skin,-s*.035,-.115,.02,8,6));
    body.add(S); arms.push(S); elbows.push(E); });
  /* the big round head */
  const head=new THREE.Group(); head.position.y=.745; body.add(head);
  const fwS=[1,1.07,.94][sp.fw||0], hx=.245*fwS, hy=.215, hz=.225, hg=new THREE.SphereGeometry(1,36,26), pa=hg.attributes.position;
  for(let i=0;i<pa.count;i++){ let X=pa.getX(i),Y=pa.getY(i),Z=pa.getZ(i); if(Y<0){ const k=1-.13*Math.pow(-Y,1.6); X*=k; Z*=k; } pa.setXYZ(i,X*hx,Y*hy,Z*hz); }
  hg.computeVertexNormals();
  const tex=faceTex(sp,skin,hair); g.userData.tex=tex;
  head.add(new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:tex,roughness:.78,metalness:0,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.16})));
  [-1,1].forEach(s=>{ const e=ell(.026,.05,.036,skin,s*(hx-.004),-.012,-.01,10,8); e.rotation.z=-s*.1; head.add(e); });
  /* hair: a soft helmet of shells */
  const hairy=HAIRS[sp.hs%HAIRS.length][0], tud=(sp.ac||[]).includes("tudung")||(sp.ac||[]).includes("hijab"), A=.014, HC=(sp.ahc>=0&&sp.ahc<COLORS.length)?COLORS[sp.ahc][2]:0;
  if(hairy!=="bald" && !tud){
    const end = hairy==="short"?(girl?.62:.52)*PI : .62*PI;
    head.add(shell(hx+A,hy+A,hz+A,0,.4*PI,0,2*PI,hair));
    head.add(shell(hx+A,hy+A,hz+A,.4*PI,end,PI*.76,PI*2.24,hair));
    { const hp=(th,ph,o=0)=>[(hx+A+o)*Math.sin(th)*Math.cos(ph),(hy+A+o)*Math.cos(th),(hz+A+o)*Math.sin(th)*Math.sin(ph)];   // a point on the hair surface: rounds off the square hairline corners
      [.24*PI,.76*PI].forEach(ph=>{ [[.41,.056],[.45,.056],[.49,.052],[.53,.046]].concat(girl||hairy!=="short"?[[.57,.04],[.61,.034]]:[]).forEach(([t,r],k)=>{ if(t*PI>end+.02) return; const q=hp(t*PI,ph,-.004); head.add(ell(r*1.05,r*1.15,r*.95,hair,q[0],q[1],q[2],10,8)); }); });
      [-3,-2,-1,0,1,2,3].forEach(k=>{ const q=hp((.4+Math.abs(k)*.004)*PI,.5*PI+k*.06*PI,-.004); head.add(ell(.072,.03,.05,hair,q[0],q[1],q[2],10,8)); }); }
    const fr=ell(.19,.05,.085,hair,girl?-.02:.0,.14,.15,16,8); fr.rotation.set(-.55,0,girl?.2:.12); head.add(fr);
    [-1,1].forEach(s=>{ const l=ell(.03,girl?.09:.055,.05,hair,s*(hx-.004),girl?-.06:-.02,.08,10,8); l.rotation.x=-.1; head.add(l); });
    if(hairy==="long"){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.215,.24,.34,26,1,true,PI*.3,PI*1.4),mat(hair,true)); c.position.set(0,-.12,-.03); head.add(c); head.add(shell(hx+A+.006,.12,hz+A+.006,.5*PI,PI,PI*.8,PI*2.2,hair,0,-.12,-.03)); }
    if(hairy==="bob"){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.222,.238,.17,26,1,true,PI*.32,PI*1.36),mat(hair,true)); c.position.set(0,-.06,-.02); head.add(c); head.add(shell(hx+A+.004,.1,hz+A+.004,.5*PI,PI,PI*.82,PI*2.18,hair,0,-.06,-.02)); }
    if(hairy==="twin"){ [-1,1].forEach(q=>{ const t=seg(.055,.02,.3,hair,12); t.position.set(q*.22,.06,-.04); t.rotation.z=q*.25; head.add(t); head.add(ell(.05,.05,.05,0xff6b8b,q*.2,.1,-.04,10,8)); head.add(ell(.04,.04,.04,hair,q*.25,-.24,-.04,10,8)); }); }
    if(hairy==="braid"){ head.add(ell(.11,.08,.08,hair,0,.1,-.15,12,8)); for(let k=0;k<5;k++){ head.add(ell(.05,.05,.05,hair,(k%2?.012:-.012),.0-k*.07,-.2-k*.012,10,8)); } head.add(ell(.035,.035,.035,0xff6b8b,0,-.34,-.26,8,6)); }
    if(hairy==="spiky") for(let k=0;k<9;k++){ const a=k/9*PI*2, r=.13+.04*(k%2), cn=new THREE.Mesh(new THREE.ConeGeometry(.052,.17,8),mat(hair)); cn.position.set(Math.cos(a)*r,.22+.02*(k%2),Math.sin(a)*r*.9-.02); cn.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5); head.add(cn); }
    if(hairy==="afro"){ head.add(ell(.31,.27,.27,hair,0,.14,-.07,22,16)); }
    if(hairy==="bun"){ head.add(ell(.095,.09,.095,hair,0,.225,-.05,18,14)); head.add(cyl(.062,.066,.02,0xff6b8b,0,.17,-.05,14)); }
    if(hairy==="pony"){ const p=seg(.06,.022,.3,hair,12); p.position.set(0,.08,-.23); p.rotation.x=-.6; head.add(p); head.add(ell(.04,.04,.04,0xff6b8b,0,.095,-.22,10,8)); head.add(ell(.1,.07,.07,hair,0,.2,-.08,14,10)); }
    if(hairy==="curly") for(let k=0;k<16;k++){ const a=k/16*PI*2+(k%2?.2:0), ph=k%3; if(ph<2&&Math.abs(Math.atan2(Math.sin(a-PI/2),Math.cos(a-PI/2)))<.8) continue; const r=.2+(k%2)*.02; head.add(ell(.085,.085,.085,hair,Math.cos(a)*r*(1+ph*.04),.06+ph*.075,Math.sin(a)*r*1.02-.01,12,10)); }
  }
  /* accessories */
  (sp.ac||[]).forEach(a=>{
    if(a==="songkok"){ const c=cyl(.16,.168,.115,0x16161a,0,.2,-.005,24); c.rotation.x=-.08; head.add(c); head.add(cyl(.17,.17,.016,trim,0,.153,-.007,24)); }
    else if(a==="tudung"){ const sc=HC||(col===0xf4f4f4?0xe9e1d0:col), B=.02;
      head.add(shell(hx+B,hy+B,hz+B,0,.34*PI,0,2*PI,sc)); head.add(shell(hx+B,hy+B,hz+B,.34*PI,.88*PI,PI*.72,PI*2.28,sc));
      head.add(lathe([[.2,-.12],[.235,-.2],[.27,-.3],[.285,-.4]],sc,.82,30,0,0,-.01)); head.add(shell(hx+B,.09,hz+B,.5*PI,PI,PI*.28,PI*.72,sc,0,-.1,0)); }
    else if(a==="hijab"){ const sc=HC||(col===0xf4f4f4?0xe9e1d0:col), B=.022;
      head.add(shell(hx+B,hy+B,hz+B,0,.34*PI,0,2*PI,sc)); head.add(shell(hx+B,hy+B,hz+B,.34*PI,.9*PI,PI*.7,PI*2.3,sc));
      head.add(lathe([[.2,-.08],[.235,-.17],[.26,-.26],[.262,-.34]],sc,.86,30,0,0,-.012));
      head.add(shell(hx+B,.1,hz+B,.5*PI,PI,PI*.3,PI*.7,sc,0,-.12,0)); const ch=ell(.2,.05,.19,sc,0,-.17,.02,20,8); head.add(ch); head.add(ell(.022,.022,.016,0xe8b923,.11,-.12,.2,8,6)); }
    else if(a==="salakot"){ const sc=HC||0xd9b96b, c=new THREE.Mesh(new THREE.ConeGeometry(.42,.12,36,1,true),M(sc,{side:THREE.DoubleSide})); c.position.set(0,.19,0); head.add(c); head.add(shell(.2,.15,.2,0,.5*PI,0,2*PI,sc,0,.2,0)); head.add(cyl(.2,.2,.026,0x8b3a2b,0,.215,0,24)); head.add(ell(.022,.022,.022,0xe8b923,0,.355,0,8,6)); }
    else if(a==="blangkon"){ const m=new THREE.Mesh(new THREE.CylinderGeometry(.16,.175,.17,26),patMat("batik",0x6b4423,texs)); m.position.set(0,.22,-.005); head.add(m); head.add(cyl(.178,.178,.014,0xe8b923,0,.145,-.005,26)); head.add(ell(.075,.07,.06,0x6b4423,0,.23,-.2,12,10)); head.add(ell(.165,.035,.155,0x6b4423,0,.305,-.005,18,6)); }
    else if(a==="guapi"){ const sc=HC||0x24304f; head.add(shell(hx+.026,hy+.026,hz+.026,0,.46*PI,0,2*PI,sc)); head.add(cyl(.238,.246,.02,0xc0141d,0,.088,-.006,26)); head.add(ell(.026,.026,.026,0xc0141d,0,.285,0,8,6)); }
    else if(a==="nonla"){ const c=new THREE.Mesh(new THREE.ConeGeometry(.36,.2,32,1,true),M(0xe6c36a,{side:THREE.DoubleSide})); c.position.set(0,.3,0); head.add(c); head.add(cyl(.095,.095,.02,HC||0xc0141d,0,.2,0,14)); head.add(ell(.1,.045,.1,0xe6c36a,0,.325,0,10,6)); [-1,1].forEach(q=>head.add(bx(.01,.24,.01,HC||0xc0141d,q*.2,.06,.06))); head.add(bx(.4,.008,.008,HC||0xc0141d,0,-.07,.1)); }
    else if(a==="cap"){ const hc2=HC||0xc0141d; head.add(shell(hx+.022,hy+.022,hz+.022,0,.46*PI,0,2*PI,hc2)); const br=ell(.14,.012,.11,hc2,0,.075,.22,18,6); br.rotation.x=.1; head.add(br); head.add(ell(.025,.025,.02,0xf4f4f4,0,.21,0,8,6)); }
    else if(a==="glasses"){ [-1,1].forEach(s=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.058,.0065,8,24),M(0x1b1b1b)); t.position.set(s*.08,-.02,.205); t.rotation.y=s*.3; head.add(t); head.add(bx(.006,.006,.17,0x1b1b1b,s*.222,-.02,.11)); }); head.add(bx(.03,.006,.006,0x1b1b1b,0,-.005,.222)); }
    else if(a==="strawhat"){ head.add(cyl(.38,.38,.014,0xe6c36a,0,.13,0,32)); head.add(cyl(.16,.18,.13,0xe6c36a,0,.2,0,24)); head.add(cyl(.183,.183,.028,0xc0141d,0,.14,0,24)); }
    else if(a==="bow"){ const bc3=HC||0xff6b8b, f=new THREE.Group(); f.position.set(.15,.15,.12); f.rotation.set(-.3,.7,0); [-1,1].forEach(q=>f.add(ell(.06,.04,.018,bc3,q*.058,0,0,12,8))); f.add(ell(.02,.02,.02,sh(bc3,.8),0,0,.004,8,6)); head.add(f); }
    else if(a==="hband"){ const tb=new THREE.Mesh(new THREE.TorusGeometry(.246,.015,8,36),M(HC||0xc0141d)); tb.rotation.x=PI/2-.28; tb.position.set(0,.115,-.015); tb.scale.set(1,.94,1); head.add(tb); }
    else if(a==="flower"){ const f=new THREE.Group(); f.position.set(-.16,.14,.12); f.rotation.set(-.2,-.8,0); f.add(ell(.026,.026,.018,0xffd34d,0,0,.01,10,8)); for(let k=0;k<6;k++){ const q=k/6*PI*2; f.add(ell(.027,.027,.011,0xff7aa5,Math.cos(q)*.04,Math.sin(q)*.04,0,10,8)); } head.add(f); } });
  if(sp.bag){ const bc2=(sp.bgc>=0&&sp.bgc<COLORS.length)?COLORS[sp.bgc][2]:BAGC[sp.bag-1], B=new THREE.Group(); chest.add(B);
    if(sp.bag===1){ B.add(ell(.15,.19,.075,bc2,0,.0,-.2,16,12)); B.add(ell(.1,.07,.04,bc2,0,-.06,-.27,12,8)); B.add(bx(.018,.02,.17,0xf1f1f1,0,.15,-.2)); [-1,1].forEach(q=>{ const st=bx(.028,.2,.016,bc2,q*.1,.08,.13); B.add(st); B.add(bx(.028,.016,.4,bc2,q*.1,.17,-.03)); }); }
    else if(sp.bag===2){ const st=bx(.022,.5,.012,bc2,0,.0,0); st.rotation.z=.9; st.position.set(.0,.04,.2); B.add(st); const st2=bx(.022,.5,.012,bc2,0,.0,0); st2.rotation.z=.9; st2.position.set(.0,.04,-.2); B.add(st2); B.add(ell(.09,.075,.045,bc2,-.19,-.1,.04,14,10)); B.add(ell(.092,.03,.048,0xe8b923,-.19,-.07,.04,14,6)); }
    else if(sp.bag===4){ const E=elbows[1], hb=new THREE.Mesh(new THREE.TorusGeometry(.04,.006,6,16),M(sh(bc2,.7))); hb.position.set(0,-.17,0);  E.add(hb); E.add(bx(.075,.1,.05,bc2,0,-.25,0)); E.add(bx(.077,.014,.052,0xe8b923,0,-.2,0)); }
    else if(sp.bag===5){ const r=sample(P0,.02)+.014; B.add(cyl(r,r,.026,0x2a2a2a,0,.02,0,24,true)); B.add(ell(.075,.05,.04,bc2,0,.025,r,14,10)); B.add(bx(.14,.01,.02,0xf4f4f4,0,.045,r+.01)); }
    else if(sp.bag===6){ B.add(ell(.15,.19,.08,bc2,0,.0,-.2,16,12)); B.add(ell(.06,.06,.04,bc2,-.09,.19,-.2,10,8)); B.add(ell(.06,.06,.04,bc2,.09,.19,-.2,10,8)); B.add(ell(.04,.04,.02,sh(bc2,1.3),-.09,.19,-.235,8,6)); B.add(ell(.04,.04,.02,sh(bc2,1.3),.09,.19,-.235,8,6)); B.add(ell(.07,.05,.03,sh(bc2,1.3),0,-.03,-.27,10,8)); [-1,1].forEach(q=>{ B.add(bx(.028,.2,.016,bc2,q*.1,.08,.13)); B.add(bx(.028,.016,.4,bc2,q*.1,.17,-.03)); }); }
    else { const bk=seg(.13,.1,.26,bc2,16); bk.position.set(0,.12,-.24); B.add(bk); const rim=new THREE.Mesh(new THREE.TorusGeometry(.13,.013,6,20),M(0x6b4423)); rim.rotation.x=Math.PI/2; rim.position.set(0,.12,-.24); B.add(rim); [-1,1].forEach(q=>{ B.add(bx(.016,.016,.34,0x6b4423,q*.1,.17,-.05)); }); } }
  { const ac=sp.ac||[], HCc=(sp.ahc>=0&&sp.ahc<COLORS.length)?COLORS[sp.ahc][2]:0;
    if(ac.includes("watch")){ const E=elbows[1]; E.add(cyl(.0495,.0495,.026,0x2a2a2a,0,-.088,0,16,true)); E.add(cyl(.052,.052,.012,0xe8b923,0,-.088,0,16,true)); E.add(ell(.026,.01,.026,0xf4f4f4,0,-.088,.052,12,6)); E.children[E.children.length-1].rotation.x=PI/2; }
    if(ac.includes("bracelet")){ const E=elbows[0]; [0xff6b8b,0xf7d117,0x3b6fd4,0x2f9e44].forEach((c,k)=>E.add(cyl(.0495,.0495,.012,HCc||c,0,-.07-k*.0135,0,16,true))); }
    if(ac.includes("necklace")){ const n=new THREE.Mesh(new THREE.TorusGeometry(.096,.008,8,28),M(0xe8b923)); n.rotation.x=PI/2; n.position.set(0,.292,.012); chest.add(n); chest.add(ell(.022,.028,.014,HCc||0xc0141d,0,.252,.1,10,8)); }
    if(ac.includes("scarf")){ const sc2=HCc||0xc0141d, n=new THREE.Mesh(new THREE.TorusGeometry(.088,.026,10,28),M(sc2)); n.rotation.x=PI/2; n.position.set(0,.29,.01); chest.add(n); const t1=bx(.05,.15,.016,sc2,.045,.2,.095); t1.rotation.z=.1; chest.add(t1); chest.add(bx(.05,.012,.018,sh(sc2,.7),.045,.13,.096)); } }
  g.userData.parts={legs,knees,arms,elbows,head,body,chest};
  g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } });
  finalize(g);
  g.scale.setScalar(3.1); return g; }


/* ---------------------------------------------------------------- portraits (for the dress-up game and the share card): render a still of the figure with the game's own renderer */
let snapRig=null; const snapCache={};
function snapCanvas(sp,w,h,yaw,pose){
  if(typeof renderer==="undefined"||!renderer) return null;
  if(!snapRig){ const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x9ab88a,1.7)); const dl=new THREE.DirectionalLight(0xffffff,2.4); dl.position.set(3,6,7); sc.add(dl); snapRig={sc,cam:new THREE.PerspectiveCamera(28,1,.1,60)}; }
  const {sc,cam}=snapRig, g=buildAvatar(Object.assign({},DEF,sp)); g.rotation.y=yaw==null?-.25:yaw;
  { const P=g.userData.parts; if(P&&pose){ const A=P.arms, E=P.elbows, L=P.legs;
    if(pose===1){ A[1].rotation.z=2.6; E[1].rotation.z=.25; }
    else if(pose===2){ A[0].rotation.z=-2.7; A[1].rotation.z=2.7; }
    else if(pose===3){ g.position.y=.3; A[0].rotation.z=-2.2; A[1].rotation.z=2.2; L[0].rotation.x=-.5; L[1].rotation.x=.3; P.knees[0].rotation.x=.8; P.knees[1].rotation.x=.5; }
    else if(pose===4){ A[0].rotation.x=-1.2; A[1].rotation.x=-1.2; E[0].rotation.x=-.8; E[1].rotation.x=-.8; } } }
  sc.add(g);
  cam.aspect=w/h; cam.position.set(0,1.75,8.4); cam.lookAt(0,1.5,0); cam.updateProjectionMatrix();
  const rt=new THREE.WebGLRenderTarget(w,h,{samples:4}), buf=new Uint8Array(w*h*4), cc=new THREE.Color(), ca=renderer.getClearAlpha(), prevT=renderer.getRenderTarget(); renderer.getClearColor(cc);
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(sc,cam); renderer.readRenderTargetPixels(rt,0,0,w,h,buf); renderer.setRenderTarget(prevT); renderer.setClearColor(cc,ca);
  sc.remove(g); if(g.userData.tex) g.userData.tex.dispose(); (g.userData.texs||[]).forEach(t=>t.dispose()); disposeTree(g); rt.dispose();
  const cv=document.createElement("canvas"); cv.width=w; cv.height=h; const x=cv.getContext("2d"), im=x.createImageData(w,h);
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ const si=((h-1-yy)*w+xx)*4, di=(yy*w+xx)*4; for(let k=0;k<3;k++) im.data[di+k]=Math.min(255,Math.pow(buf[si+k]/255,1/2.2)*255*1.05); im.data[di+3]=buf[si+3]; }
  x.putImageData(im,0,0); return cv; }
function snapURL(sp,w=220,h=275,yaw,pose){ const k=JSON.stringify([sp,w,h,yaw,pose]); if(snapCache[k]) return snapCache[k]; const cv=snapCanvas(sp,w,h,yaw,pose); if(!cv) return ""; const u=cv.toDataURL("image/png"); const ks=Object.keys(snapCache); if(ks.length>60) delete snapCache[ks[0]]; return snapCache[k]=u; }

/* ---------------------------------------------------------------- on the island: walks about, waves, stands still while being dressed */
let av=null, st={x:0,z:0,tx:null,tz:null,pause:1.5,wave:0,heading:0,walk:0,lastT:0,pose:false,wasPose:false};
function stage(){ const o=isles[HOME_I]; return [0, o.r*.44]; }
function avSpawn(){ const o=isles[HOME_I]; if(!o||av) return; av=buildAvatar(spec()); o.group.add(av); [st.x,st.z]=stage(); place(); }
function place(){ const o=isles[HOME_I]; av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); av.rotation.y=st.heading; }
function avRebuild(){ const o=isles[HOME_I]; if(!o) return; if(av){ o.group.remove(av); if(av.userData.tex) av.userData.tex.dispose(); (av.userData.texs||[]).forEach(t=>t.dispose()); disposeTree(av); } av=buildAvatar(spec()); o.group.add(av); place(); refreshShadows&&refreshShadows(); }
function target(){ const o=isles[HOME_I]; for(let n=0;n<30;n++){ const a=Math.random()*6.283, e=islandEdge(o.sh,a), d=o.r*.3+Math.random()*(e*.62-o.r*.3), x=Math.cos(a)*d, z=Math.sin(a)*d;
    if(terrainH(o.sh,x,z)<1.5||Math.hypot(x,z)<8.5) continue; if(Math.hypot(x-st.x,z-st.z)<5) continue; return [x,z]; } return [st.x,st.z]; }
const origLife=window.updateLife;
window.updateLife=function(t){ origLife.apply(this,arguments); try{ avTick(t); }catch(e){ if(!avTick.err){ avTick.err=1; console.warn("avatar",e); } } };
function avTick(t){ const o=isles[HOME_I]; if(o&&!av){ avSpawn(); st.lastT=t; return; }   /* spawned on the first frame, i.e. after the static scenery has been baked */
  if(!av||!o) return; const dt=Math.min(.1,Math.max(0,t-st.lastT)); st.lastT=t; if(!dt) return;
  const me=cur===HOME_I && !panel.hidden && window.M1H && M1H.tab()==="me"; st.pose=!!me;
  const P=av.userData.parts;
  if(st.pose){ const [sx,sz]=stage(); const dx=sx-st.x, dz=sz-st.z, d=Math.hypot(dx,dz); if(d>.4){ const v=Math.min(d,4*dt); st.x+=dx/d*v; st.z+=dz/d*v; st.heading=Math.atan2(dx,dz); st.walk+=dt*9; } else { st.heading=Math.atan2(camera.position.x-av.position.x, camera.position.z-av.position.z); st.walk=0; }
    if(!st.wasPose){ st.wasPose=true; const w=new THREE.Vector3(); av.getWorldPosition(w); const tg=new THREE.Vector3(HOME.pos[0]+sx,4.5,HOME.pos[1]+sz); go(tg.clone().add(new THREE.Vector3(0,1.4,15.5)), tg, 900); } }
  else { st.wasPose=false;
    if(st.tx==null){ st.pause-=dt; if(st.pause<=0){ [st.tx,st.tz]=target(); } else if(st.pause<.9&&st.wave<=0&&Math.random()<dt*.35) st.wave=1.6; }
    else { const dx=st.tx-st.x, dz=st.tz-st.z, d=Math.hypot(dx,dz); if(d<.3){ st.tx=null; st.pause=2+Math.random()*4; st.walk=0; } else { const v=Math.min(d,1.7*dt); st.x+=dx/d*v; st.z+=dz/d*v; st.heading=Math.atan2(dx,dz); st.walk+=dt*8; } } }
  /* heading eases round; legs and arms swing while walking */
  let dh=st.heading-av.rotation.y; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); av.rotation.y+=dh*Math.min(1,dt*8);
  const k=av.userData.stride||1, ph=st.walk, sw=Math.sin(ph)*(st.walk?.55:0)*k, walking=!!st.walk;
  P.legs[0].rotation.x=sw; P.legs[1].rotation.x=-sw;
  P.knees[0].rotation.x=walking?.5*Math.max(0,-Math.cos(ph))*k:0; P.knees[1].rotation.x=walking?.5*Math.max(0,Math.cos(ph))*k:0;
  P.arms[0].rotation.x=-sw*.75; P.arms[1].rotation.x=sw*.75; P.arms[0].rotation.z=-.1; P.arms[1].rotation.z=.1;
  P.elbows[0].rotation.x=-(.14+.5*Math.max(0,sw*.75)); P.elbows[1].rotation.x=-(.14+.5*Math.max(0,-sw*.75));
  if(st.hop>0){ st.hop-=dt; const u=1-st.hop/.9; P.arms[0].rotation.x=P.arms[1].rotation.x=PI*.9; P.arms[0].rotation.z=-.25; P.arms[1].rotation.z=.25; P.elbows[0].rotation.x=P.elbows[1].rotation.x=-.3; P.legs[0].rotation.x=P.legs[1].rotation.x=0; P.knees[0].rotation.x=P.knees[1].rotation.x=0; st.lift=Math.abs(Math.sin(u*PI*2))*.9; if(st.hop<=0) st.lift=0; } else st.lift=0;
  if(st.wave>0){ st.wave-=dt; P.arms[1].rotation.x=PI*.86; P.arms[1].rotation.z=.12; P.elbows[1].rotation.x=-.5; P.elbows[1].rotation.z=Math.sin(t*13)*.45; } else P.elbows[1].rotation.z=0;
  P.body.position.y=Math.abs(Math.sin(ph))*(walking?.03:0); P.chest.scale.y=1+Math.sin(t*2)*.004; P.head.rotation.y=st.tx==null&&!st.pose?Math.sin(t*.8)*.25:0;
  av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02+(st.lift||0), st.z); }

/* tap the little person on the island: it turns to you, waves or hops, and says something */
const TAPS=[["wave","你好！"],["hop","耶！"],["wave","谢谢！"],["hop","老师好！"],["wave","再见！"]]; let tapN=0;
(function(){ let ray=null, v=null, d=null;
  addEventListener("pointerdown",e=>{ d=[e.clientX,e.clientY]; },true);
  addEventListener("pointerup",e=>{ if(!d||!av||e.target!==renderer.domElement) return; const dx=e.clientX-d[0], dy=e.clientY-d[1]; d=null; if(dx*dx+dy*dy>49||cur!==HOME_I) return;
    if(!ray){ ray=new THREE.Raycaster(); v=new THREE.Vector2(); } const rc=renderer.domElement.getBoundingClientRect(); v.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1); ray.setFromCamera(v,camera);
    if(!ray.intersectObject(av,true).length) return; e.stopImmediatePropagation(); e.preventDefault();
    const [k,w]=TAPS[tapN++%TAPS.length]; st.tx=null; st.walk=0; st.pause=Math.max(st.pause,3.5); st.heading=Math.atan2(camera.position.x-av.position.x, camera.position.z-av.position.z);
    if(k==="hop") st.hop=.9; else st.wave=1.8; try{ speak(w); }catch(_){} },true); })();

/* ---------------------------------------------------------------- the dressing-up panel (the 「小人」 tab on My island) */
let cat="set";
const CATS=[["set","套装","Sets"],["top","上衣","Top"],["bottom","下装","Bottom"],["shoes","鞋","Shoes"],["color","颜色","Colour"],["acc","配饰","Accessories"],["face","脸","Face"],["hair","头发","Hair"],["name","名字","Name"]];
/* default colour (index into COLORS) of each outfit's second piece, shown in the sentence when the player has not picked one */
const BDEF={tee:4,hoodie:10,sport:11,overalls:8,school:4,shirt:11,dress:8,skirtset:10,melayu:0,batik:11,aodai:8,barong:11,longyi:3,sabai:5,tang:11,hanfu:8};
/* the name of an outfit's second piece */
const botName=(o,sp)=>o.id==="school"?(sp.bd===1?["条","裙子","skirt"]:["条","短裤","shorts"]):o.bt;
function parts(sp){ const o=outfitOf(sp.ou), bx0=sp.ob?outfitOf(sp.ob):o, ob=(!o.one&&bx0.bot&&!bx0.one)?bx0:o; return {o,ob}; }
function sentence(sp){ const {o,ob}=parts(sp), c=COLORS[sp.oc%COLORS.length], acc=(sp.ac||[]).map(a=>ACCS.find(x=>x[0]===a)).filter(Boolean);
  const lat=n=>/[A-Za-z]/.test(n)?` ${n}`:n, mixed=ob!==o, bn=botName(ob,sp);
  const B=bn&&COLORS[(sp.oc2>=0&&sp.oc2<COLORS.length)?sp.oc2:(BDEF[ob.id]==null?0:BDEF[ob.id])];
  const tz=mixed&&o.tz?o.tz:[o.mw,o.zh];
  const worn=`一${tz[0]}${c[0]}的${lat(tz[1])}`+(B?`和一${bn[0]}${B[0]}的${lat(bn[1])}`:"");
  const enMain=(mixed&&o.tz)?"school top":o.zh==="上衣"?"top":o.en.replace(/ \(.*\)/,"").toLowerCase();
  const en=`${c[1]} ${enMain}`+(B?` and ${B[1]} ${bn[2]}`:"");
  const bg=BAGS[sp.bag||0];
  const pp=[`我穿一${tz[0]}${c[0]}的`,tz[1]].concat(B?[`和一${bn[0]}${B[0]}的`,bn[1]]:[],acc.map(a=>`戴${a[1]}`),bg[0]?[`背着${bg[1]}`]:[]);
  return {p:pp, zh:`我穿${worn}${acc.length?`，戴${acc.map(a=>a[1]).join("、")}`:""}${bg[0]?`，背着${bg[1]}`:""}。`, en:`I'm wearing a ${en}${acc.length?` and ${acc.map(a=>a[2].toLowerCase()).join(", ")}`:""}${bg[0]?`, carrying a ${bg[2].toLowerCase()}`:""}.`}; }
/* speak a sentence built from short pre-generated clips (one per piece); falls back to the normal voice if any piece has no clip */
let seqTok=0, seqEl=null;
window.speakSeq=function(parts,text){ const C=window.AUDIO_CLIPS||{}, urls=(parts||[]).map(x=>typeof clipOf==="function"?clipOf(x):C[String(x).trim()]);
  if(!urls.length||urls.some(u=>!u)) return speak(text);
  const tok=++seqTok; try{ if(typeof hasTTS!=="undefined"&&hasTTS) speechSynthesis.cancel(); }catch(e){}
  seqEl=seqEl||new Audio(); let i=0;
  const next=()=>{ if(tok!==seqTok) return; if(i>=urls.length){ Music.duck(false); return; }
    seqEl.src=urls[i]+(i>0?"#t=0.15":""); i++;   /* every clip starts with 150 ms of silence: keep it before the first piece, skip it between pieces */ seqEl.onended=()=>setTimeout(next,30); seqEl.onerror=()=>{ Music.duck(false); if(tok===seqTok){ seqTok++; speak(text); } };
    const pr=seqEl.play(); if(pr&&pr.catch) pr.catch(()=>{ Music.duck(false); }); };
  Music.duck(true); next(); };
{ const os=window.speak; if(typeof os==="function") window.speak=function(){ seqTok++; try{ if(seqEl) seqEl.pause(); }catch(e){} return os.apply(this,arguments); }; }
function sw(color,on,attr){ return `<button type="button" class="avsw ${on?"on":""}" ${attr} style="background:#${color.toString(16).padStart(6,"0")}" aria-label="颜色"></button>`; }
const opt=(on,attr,zh,en)=>`<button type="button" class="avopt ${on?"on":""}" ${attr}>${T(zh,en)}</button>`;
const hx=c=>"#"+c.toString(16).padStart(6,"0");
const cSw=(k,cur)=>COLORS.map(([zh,en,c],i)=>`<button type="button" class="avsw big ${cur===i?"on":""}" data-${k}="${i}" style="background:${hx(c)}" aria-label="${zh}"><span ${c===0xf4f4f4||c===0xf1e6c8||c===0xf7d117?'style="color:#333;text-shadow:none"':''}>${zh}</span></button>`).join("");
const gp=(zh,en)=>`<div class="avgrp">${zh} <span class=ui-en>${en}</span></div>`;
function outfitBtn(o,attr,on,name,sub){ const ok=unlocked(o), nt=needText(o); return `<button type="button" class="avopt ${on?"on":""} ${ok?"":"lock"}" ${attr}>${ok?"":ICON("ic-lock")+" "}<b>${name}</b><small>${sub}</small>${ok?"":`<small class="need">${nt[0]}</small>`}</button>`; }
window.avatarView=function(view){
  const sp=spec(), s=sentence(sp), {o,ob}=parts(sp);
  const catBar=`<div class="cats avcats" role="group">${CATS.map(([k,zh,en])=>`<button type="button" class="cat" data-cat="${k}" aria-pressed="${cat===k}"><b>${zh}</b><span class=ui-en>${en}</span></button>`).join("")}</div>`;
  const groups=[...new Set(OUTFITS.map(x=>x.g))];
  const grid=(list,mk)=>groups.map(gn=>{ const l=list.filter(x=>x.g===gn); return l.length?`${gp(gn,"")}<div class="avrow">${l.map(mk).join("")}</div>`:""; }).join("");
  const en0=x=>x.en.replace(/ \(.*\)/,"");
  let opts="";
  if(cat==="set") opts=grid(OUTFITS,x=>outfitBtn(x,`data-set="${x.id}"`,sp.ou===x.id&&!sp.ob,x.id==="skirtset"?"上衣+裙子":x.id==="longyi"?"笼基套装":x.zh,en0(x)));
  else if(cat==="top") opts=grid(OUTFITS,x=>outfitBtn(x,`data-top="${x.id}"`,sp.ou===x.id,x.tz?x.tz[1]:x.zh,en0(x)+(x.one?" · 连身":"")));
  else if(cat==="bottom"){ if(o.one) opts=`<p class="sw-msg" style="margin:0 0 8px">${T(`「${o.zh}」是连身的，下装配不换。换成上衣就能自由搭配下装。`,"This outfit is one piece. Pick a top to mix your own bottom.")}</p><button type="button" class="avopt" data-top="tee">${T("换成 T恤","Switch to a T-shirt")}</button>`;
    else { const bots=OUTFITS.filter(x=>x.bot&&!x.one); opts=`<div class="avrow"><button type="button" class="avopt ${!sp.ob||ob===o?"on":""}" data-bot="">${T("跟上衣一套","Matching")}</button></div>`+grid(bots,x=>{ const bn=botName(x,sp); return outfitBtn(x,`data-bot="${x.id}"`,sp.ob===x.id&&ob===x,bn[1],en0(x)); }); } }
  else if(cat==="shoes") opts=gp("鞋子样式","Style")+`<div class="avrow">${SHOES.map(([zh,en],i)=>opt((sp.sht||0)===i,`data-sht="${i}"`,zh,en)).join("")}</div>`+gp("鞋子颜色","Colour")+`<div class="avrow">${opt(sp.shc<0,'data-shc="-1"',"默认","Default")}${COLORS.map(([zh,en,c],i)=>sw(c,sp.shc===i,`data-shc="${i}"`)).join("")}</div>`;
  else if(cat==="color") opts=gp("上衣颜色","Top")+`<div class="avrow">${cSw("oc",sp.oc)}</div>`+(botName(ob,sp)?gp(`${botName(ob,sp)[1]}颜色`,`${botName(ob,sp)[2]} colour`)+`<div class="avrow">${opt(sp.oc2<0,'data-oc2="-1"',"默认","Default")}${cSw("oc2",sp.oc2)}</div>`:"");
  else if(cat==="acc"){ const cur3=(sp.ac||[]), hw=HEADW.find(h=>cur3.includes(h)), cs=(on,attr,c)=>c<0?`<button type="button" class="avsw ${on?"on":""}" ${attr} style="background:repeating-linear-gradient(45deg,#fff,#fff 4px,#ddd 4px,#ddd 8px)" aria-label="默认"></button>`:sw(COLORS[c][2],on,attr);
    const ab=([id,zh,en])=>`<button type="button" class="avopt ${cur3.includes(id)?"on":""}" data-ac="${id}"><b>${zh}</b><small>${en}</small></button>`;
    opts=gp("头饰","Head")+`<div class="avrow">${opt(!hw,'data-ac="none"',"没有","None")}${ACCS.filter(a=>HEADW.includes(a[0])).map(ab).join("")}</div>`
      +(cur3.some(a=>HCOL.includes(a))?`<div class="avrow" style="margin-top:6px">${cs((sp.ahc==null||sp.ahc<0),'data-ahc="-1"',-1)}${COLORS.map((c,i)=>cs(sp.ahc===i,`data-ahc="${i}"`,i)).join("")}</div>`:"")
      +gp("脸与发饰","Face")+`<div class="avrow">${ACCS.filter(a=>!HEADW.includes(a[0])).map(ab).join("")}</div>`
      +gp("背包","Bag")+`<div class="avrow">${BAGS.map(([id,zh,en],i)=>opt((sp.bag||0)===i,`data-bag="${i}"`,zh,en)).join("")}</div>`
      +((sp.bag||0)?`<div class="avrow" style="margin-top:6px">${cs((sp.bgc==null||sp.bgc<0),'data-bgc="-1"',-1)}${COLORS.map((c,i)=>cs(sp.bgc===i,`data-bgc="${i}"`,i)).join("")}</div>`:""); }
  else if(cat==="face") opts=gp("体型","Body")+`<div class="avrow">${opt(sp.bd===0,'data-bd="0"',"男孩","Boy")}${opt(sp.bd===1,'data-bd="1"',"女孩","Girl")}</div>`
    +gp("肤色","Skin")+`<div class="avrow">${SKINS.map((c,i)=>sw(c,sp.sk===i,`data-sk="${i}"`)).join("")}</div>`
    +gp("脸型","Face shape")+`<div class="avrow">${[["圆脸","Round"],["宽脸","Wide"],["瘦脸","Slim"]].map(([zh,en],i)=>opt((sp.fw||0)===i,`data-fw="${i}"`,zh,en)).join("")}</div>`
    +gp("眼睛","Eyes")+`<div class="avrow">${[["圆眼","Round"],["大眼","Big"],["笑眼","Smiling"],["困眼","Sleepy"],["星星眼","Sparkle"],["弯弯眼","Curved"],["豆豆眼","Bead"]].map(([zh,en],i)=>opt((sp.es||0)===i,`data-es="${i}"`,zh,en)).join("")}</div>`
    +`<div class="avrow" style="margin-top:6px">${EYEC.map((c,i)=>sw(c,(sp.ec||0)===i,`data-ec="${i}"`)).join("")}</div>`
    +gp("眉毛","Brows")+`<div class="avrow">${[["细眉","Thin"],["粗眉","Thick"],["没有","None"]].map(([zh,en],i)=>opt((sp.bw||0)===i,`data-bw="${i}"`,zh,en)).join("")}</div>`
    +gp("表情","Mouth")+`<div class="avrow">${[["微笑","Smile"],["大笑","Big smile"],["平静","Calm"],["哇","Wow"],["小猫嘴","Cat"],["吐舌","Tongue"]].map(([zh,en],i)=>opt(sp.fc===i,`data-fc="${i}"`,zh,en)).join("")}</div>`+gp("表情","Emote")+`<div class="avrow">${[["自然","Normal"],["眨眼","Wink"],["惊讶","Surprised"],["爱心眼","Love"],["哭哭","Cry"]].map(([zh,en],i)=>opt((sp.em||0)===i,`data-em="${i}"`,zh,en)).join("")}</div>`
    +gp("雀斑","Freckles")+`<div class="avrow">${opt(!sp.fk,'data-fk="0"',"没有","None")}${opt(!!sp.fk,'data-fk="1"',"有","Some")}</div>`;
  else if(cat==="hair") opts=gp("发型","Style")+`<div class="avrow">${HAIRS.map(([id,zh,en],i)=>opt(sp.hs===i,`data-hs="${i}"`,zh,en)).join("")}</div>`+gp("发色","Colour")+`<div class="avrow">${HAIRC.map((c,i)=>sw(c,sp.hc===i,`data-hc="${i}"`)).join("")}</div>`;
  else opts=`<div class="row"><input id="avName" class="petin" maxlength="12" value="${esc(sp.nm||"")}" placeholder="给小人取个名字" data-nopy><button class="btn" type="button" id="avNameGo">${T("保存","Save")}</button></div>`;
  setHTML(view, `<div class="avsay"><span data-nopy>${esc(s.zh)}</span><small>${esc(s.en)}</small><button class="btn sm" type="button" id="avSpeak">▶</button></div>${catBar}<div class="avopts">${opts}</div>
    <p class="sw-msg" style="margin:0">${T("在「探索」里点词汇卡、做「今日 5 分钟」收集词，就能解锁更多衣服。","Collect words in Explore and Today's 5 minutes to unlock more outfits.")}</p>`);
  const apply=(patch,say)=>{ state.avatar=Object.assign(spec(),patch); save(); avRebuild(); window.avatarView(view); if(say){ const q=sentence(spec()); speakSeq(q.p,q.zh); } };
  const lockedMsg=x=>toast(x.n?`再多收集一些词（一共 ${x.n} 个），就能解锁。在「探索」和「今日 5 分钟」里收集。`:`先在「探索」里点一下「${x.need}」，收集这个词，就能解锁。`,x.n?`Collect ${x.n} words in Explore and Today's 5 minutes to unlock this.`:`Tap “${x.need}” in Explore to collect it and unlock this.`);
  const on=(sel,f)=>view.querySelectorAll(sel).forEach(b=>b.onclick=()=>f(b));
  on("[data-cat]",b=>{ cat=b.dataset.cat; window.avatarView(view); });
  on("[data-set]",b=>{ const x=outfitOf(b.dataset.set); if(!unlocked(x)) return lockedMsg(x); apply({ou:x.id,ob:""},true); });
  on("[data-top]",b=>{ const x=outfitOf(b.dataset.top); if(!unlocked(x)) return lockedMsg(x); apply({ou:x.id,ob:x.one?"":spec().ob},true); });
  on("[data-bot]",b=>{ const id=b.dataset.bot; if(!id) return apply({ob:""},true); const x=outfitOf(id); if(!unlocked(x)) return lockedMsg(x); apply({ob:id},true); });
  [["bd","bd"],["fc","fc"],["fw","fw"],["es","es"],["ec","ec"],["bw","bw"],["fk","fk"],["sk","sk"],["hs","hs"],["hc","hc"],["sht","sht"]].forEach(([k,key])=>on(`[data-${k}]`,b=>apply({[key]:+b.dataset[k]})));
  on("[data-shc]",b=>apply({shc:+b.dataset.shc},true));
  on("[data-oc]",b=>apply({oc:+b.dataset.oc},true));
  on("[data-oc2]",b=>apply({oc2:+b.dataset.oc2},true));
  on("[data-ac]",b=>{ const a=b.dataset.ac, cur2=(spec().ac||[]).slice(), i=cur2.indexOf(a); const clearH=()=>HEADW.forEach(h=>{ const j=cur2.indexOf(h); if(j>=0) cur2.splice(j,1); });
    if(a==="none") clearH(); else if(i>=0) cur2.splice(i,1); else { if(HEADW.includes(a)) clearH(); cur2.push(a); } apply({ac:cur2},true); });
  on("[data-ahc]",b=>apply({ahc:+b.dataset.ahc},false)); on("[data-bag]",b=>apply({bag:+b.dataset.bag},true)); on("[data-bgc]",b=>apply({bgc:+b.dataset.bgc},false)); on("[data-em]",b=>apply({em:+b.dataset.em},false));
  const sp2=document.getElementById("avSpeak"); if(sp2) sp2.onclick=()=>{ const q=sentence(spec()); speakSeq(q.p,q.zh); };
  const ng=document.getElementById("avNameGo"); if(ng) ng.onclick=()=>{ state.avatar=Object.assign(spec(),{nm:String($("#avName").value||"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,12)}); save(); toast("名字保存了","Name saved"); };
  rubify(view); };
window.M1A={allParts:()=>{ const S=new Set(), cs=COLORS.map(c=>c[0]); OUTFITS.forEach(o=>{ [[o.mw,o.zh],o.tz].filter(Boolean).forEach(([m,n])=>{ cs.forEach(c=>S.add(`我穿一${m}${c}的`)); S.add(n); }); if(o.bt){ cs.forEach(c=>S.add(`和一${o.bt[0]}${c}的`)); S.add(o.bt[1]); } }); ["裙子","短裤"].forEach(n=>{ cs.forEach(c=>S.add(`和一条${c}的`)); S.add(n); }); ACCS.forEach(a=>S.add("戴"+a[1])); BAGS.slice(1).forEach(b=>S.add("背着"+b[1])); return [...S]; }, buildAvatar, spec, sentence, avRebuild, unlocked, snapCanvas, snapURL, COLORS, OUTFITS};

const css=document.createElement("style"); css.textContent=`
.avsay{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:var(--panel-2);position:relative;font-size:17px;font-weight:700}
.avsay{padding-right:104px}.avsay small{font-weight:400;color:var(--muted);font-size:12.5px}.avsay .btn{position:absolute;right:8px;top:8px;padding:4px 10px}
.drawer.me-tab .avsay+*+*+.sw-msg,.drawer.me-tab .avopts+.sw-msg{display:none}.avgrp{font-weight:800;font-size:13px;color:var(--muted);margin:8px 0 4px}.avgrp:first-child{margin-top:0}
.avopts{overflow-y:auto;min-height:0;flex:1;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
.avrow{display:flex;flex-wrap:wrap;gap:8px}
.avsw{width:40px;height:40px;border-radius:50%;border:2px solid var(--line);padding:0}.avsw.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}
.avsw.big{width:74px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.6);font-size:13px}
.avopt{display:block;text-align:center;min-width:84px;height:auto!important;padding:6px 8px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);font-size:14px}
.avopt b,.avopt small{display:block}.avopt .lock-i{display:inline-block}
.avopt.on{border-color:var(--gold);background:var(--gold-soft)}.avopt small{color:var(--muted);font-size:11.5px}.avopt.lock{opacity:.6}.avopt .need{color:var(--red)}
`; document.head.appendChild(css);
})();
