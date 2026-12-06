"use strict";
/* avatar.js — 「捏人」: the player's own little character on My island.
   A cute, soft Animal-Crossing-style villager (big round head with painted face, stubby limbs, shell hair, chunky garments): body, skin, face, hair, outfit + colour, accessories.
   Outfits are named in Chinese with their measure words ("一件红色的衬衫"), and the ones from chapter 8 are
   unlocked by collecting the matching word, so dressing up is also vocabulary practice. */
(()=>{
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;
const SKINS=[0xfde0c8,0xf5cba7,0xe3b08a,0xc68642,0xa86e3a,0x8a5a36];
const HAIRC=[0x1b1b1b,0x4a2c1a,0x8b5a2b,0xd9a441,0xb3261e,0x3b5bdb,0xe56fa8,0xdddddd];
const HAIRS=[["short","短发","Short"],["long","长发","Long"],["bun","丸子头","Bun"],["curly","卷发","Curly"],["pony","马尾","Ponytail"],["bald","光头","No hair"]];
const COLORS=[["红色","red",0xd62828],["橙色","orange",0xf08a24],["黄色","yellow",0xf7d117],["绿色","green",0x2f9e44],["蓝色","blue",0x1d4ed8],["紫色","purple",0x7c3aed],["粉红色","pink",0xf783ac],["棕色","brown",0x8b5a2b],["白色","white",0xf4f4f4],["米色","cream",0xf1e6c8],["灰色","grey",0x868e96],["黑色","black",0x2a2a2a]];
/* outfits: need = a word that unlocks it, or n = how many words collected; bt = the second piece (for "我穿一件…的…和一条…的…")  */
const OUTFITS=[
  {g:"常见",id:"tee",     zh:"T恤",      en:"T-shirt",       mw:"件", need:null, bt:["条","短裤","shorts"]},
  {g:"常见",id:"hoodie",  zh:"连帽衫",   en:"Hoodie",        mw:"件", need:"上衣", bt:["条","裤子","trousers"]},
  {g:"常见",id:"sport",   zh:"运动服",   en:"Sports kit",    mw:"套", need:null, bt:["条","短裤","shorts"]},
  {g:"常见",id:"overalls",zh:"背带裤",   en:"Dungarees",     mw:"条", need:"裤子", bt:["件","T恤","T-shirt"]},
  {g:"常见",id:"raincoat",zh:"雨衣",     en:"Raincoat",      mw:"件", n:15},
  {g:"课程",id:"school",  zh:"校服",     en:"School uniform",mw:"套", need:null},
  {g:"课程",id:"shirt",   zh:"衬衫",     en:"Shirt",         mw:"件", need:"衬衫", bt:["条","裤子","trousers"]},
  {g:"课程",id:"dress",   zh:"连衣裙",   en:"Dress",         mw:"条", need:"连衣裙", bt:["条","腰带","sash"]},
  {g:"课程",id:"skirtset",zh:"上衣",     en:"Blouse & skirt",mw:"件", need:"裙子", bt:["条","裙子","skirt"]},
  {g:"东盟",id:"kurung",  zh:"Baju Kurung",en:"Baju Kurung (Brunei, Malaysia)",mw:"件", need:"传统"},
  {g:"东盟",id:"melayu",  zh:"Baju Melayu",en:"Baju Melayu (Brunei, Malaysia)",mw:"件", need:"开斋节", bt:["条","Samping","samping"]},
  {g:"东盟",id:"batik",   zh:"蜡染衬衫", en:"Batik shirt (Indonesia)",mw:"件", n:25, bt:["条","裤子","trousers"]},
  {g:"东盟",id:"aodai",   zh:"奥黛",     en:"Áo dài (Vietnam)",mw:"件", n:35, bt:["条","裤子","trousers"]},
  {g:"东盟",id:"barong",  zh:"巴隆衫",   en:"Barong Tagalog (Philippines)",mw:"件", n:45, bt:["条","裤子","trousers"]},
  {g:"东盟",id:"longyi",  zh:"上衣",     en:"Longyi (Myanmar)",mw:"件", n:55, bt:["条","笼基","longyi"]},
  {g:"东盟",id:"sabai",   zh:"泰式上衣", en:"Thai outfit (Thailand)",mw:"件", n:65, bt:["条","裤子","trousers"]},
  {g:"中华",id:"qipao",   zh:"旗袍",     en:"Qipao",         mw:"件", need:"旗袍"},
  {g:"中华",id:"tang",    zh:"唐装",     en:"Tang suit",     mw:"件", need:"唐装", bt:["条","裤子","trousers"]},
  {g:"中华",id:"hanfu",   zh:"汉服",     en:"Hanfu",         mw:"件", n:75, bt:["条","裙子","skirt"]}];
const ACCS=[["songkok","宋谷帽","Songkok","顶"],["tudung","头巾","Tudung",""],["nonla","斗笠","Conical hat","顶"],["cap","帽子","Cap","顶"],["glasses","眼镜","Glasses","副"],["strawhat","草帽","Straw hat","顶"],["flower","小花","Flower",""]];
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
const DEF={bd:0,sk:2,fc:0,hs:0,hc:0,ou:"tee",oc:4,oc2:-1,ac:[],nm:""};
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
  x.strokeStyle=rgb(hair===0xdddddd?0x888888:hair,[.85,.85,.85,0]); x.lineCap="round"; x.lineWidth=3.4;
  [-1,1].forEach(s=>{ x.beginPath(); x.moveTo(cx+s*(ex-7),ey-27); x.quadraticCurveTo(cx+s*ex,ey-31,cx+s*(ex+8),ey-27); x.stroke(); });
  /* glossy dot eyes */
  [-1,1].forEach(s=>{ const c=cx+s*ex; x.fillStyle="#1b1412"; x.beginPath(); x.ellipse(c,ey,6.8,10.2,0,0,7); x.fill();
    x.fillStyle="#3a2a24"; x.beginPath(); x.ellipse(c,ey+4,5,5,0,0,7); x.fill();
    x.fillStyle="#fff"; x.beginPath(); x.ellipse(c+2,ey-4.4,2.7,3.4,0,0,7); x.fill(); x.beginPath(); x.ellipse(c-2,ey+4.6,1.3,1.3,0,0,7); x.fill();
    if(girl){ x.strokeStyle="#1b1412"; x.lineWidth=2.6; x.beginPath(); x.moveTo(c+s*5.5,ey-7); x.lineTo(c+s*11,ey-12); x.moveTo(c+s*6.5,ey-2); x.lineTo(c+s*12.5,ey-4.5); x.stroke(); } });
  /* tiny mouth */
  const lip=rgb(skin,[.62,.32,.34,.12]), my=ey+30; x.lineCap="round"; x.lineJoin="round";
  if(sp.fc===1){ x.fillStyle="#7a2230"; x.beginPath(); x.moveTo(cx-12,my-5); x.quadraticCurveTo(cx,my+19,cx+12,my-5); x.quadraticCurveTo(cx,my-1,cx-12,my-5); x.fill();
    x.save(); x.clip(); x.fillStyle="#f27c8c"; x.beginPath(); x.ellipse(cx,my+9,7,5,0,0,7); x.fill(); x.restore(); x.strokeStyle=lip; x.lineWidth=2.4; x.beginPath(); x.moveTo(cx-12,my-5); x.quadraticCurveTo(cx,my-1,cx+12,my-5); x.stroke(); }
  else if(sp.fc===2){ x.strokeStyle=lip; x.lineWidth=3; x.beginPath(); x.moveTo(cx-6,my); x.lineTo(cx+6,my); x.stroke(); }
  else { x.strokeStyle=lip; x.lineWidth=3.2; x.beginPath(); x.moveTo(cx-10,my-3); x.quadraticCurveTo(cx-5,my+6,cx,my+1); x.quadraticCurveTo(cx+5,my+6,cx+10,my-3); x.stroke(); }
  const t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }

/* little canvas patterns for batik and woven cloth */
function patMat(kind,hex,texs){
  const cv=document.createElement("canvas"); cv.width=cv.height=64; const x=cv.getContext("2d"), c=new THREE.Color(hex), css=`rgb(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)})`;
  x.fillStyle=css; x.fillRect(0,0,64,64);
  if(kind==="batik"){ x.fillStyle="rgba(232,185,35,.9)"; x.strokeStyle="rgba(20,20,20,.35)"; x.lineWidth=2;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){ const cx=16+i*32+(j%2?16:0)-8, cy=16+j*32; x.beginPath(); x.moveTo(cx,cy-9); x.lineTo(cx+7,cy); x.lineTo(cx,cy+9); x.lineTo(cx-7,cy); x.closePath(); x.fill(); x.stroke(); x.fillStyle="rgba(255,255,255,.55)"; x.beginPath(); x.arc(cx,cy,2.4,0,7); x.fill(); x.fillStyle="rgba(232,185,35,.9)"; }
    x.fillStyle="rgba(255,255,255,.35)"; [[8,40],[40,8],[56,56],[24,56]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,2,0,7); x.fill(); }); }
  else { x.fillStyle="rgba(255,255,255,.28)"; for(let i=0;i<64;i+=16) x.fillRect(i,0,5,64); x.fillStyle="rgba(0,0,0,.2)"; for(let j=0;j<64;j+=16) x.fillRect(0,j+8,64,4); x.fillStyle="rgba(232,185,35,.8)"; x.fillRect(0,28,64,3); }
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(kind==="batik") t.repeat.set(8,2.5); else t.repeat.set(5,2); if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace; texs.push(t);
  return new THREE.MeshStandardMaterial({map:t,roughness:.85,metalness:0,side:THREE.DoubleSide}); }

function buildAvatar(sp){
  const g=new THREE.Group(), girl=sp.bd===1, P0=PROF[girl?1:0], skin=SKINS[sp.sk%SKINS.length], hair=HAIRC[sp.hc%HAIRC.length], col=COLORS[sp.oc%COLORS.length][2], o=outfitOf(sp.ou);
  const B=(sp.oc2>=0&&sp.oc2<COLORS.length)?COLORS[sp.oc2][2]:null, bc=d=>B==null?d:B, texs=[]; g.userData.texs=texs;
  const TB=.2, gold=0xe8b923, body=new THREE.Group(); g.add(body);
  let top=col, topM=null, topY0=-.02, sleeve="short", pants=null, pantsKind="long", skirt=null, collar=false, shoe=0x8a5a3a, extra=null, tunic=null, trim=gold;
  const navy=0x1f3a73;
  switch(o.id){
    case "tee": pants=bc(girl?0x6a8fc4:0x3f64a0); pantsKind="short"; shoe=0xf4f4f4; break;
    case "hoodie": sleeve="long"; pants=bc(0x5a6272); topY0=-.05; extra="hood"; shoe=0xf4f4f4; break;
    case "sport": pants=bc(0x2a2a2a); pantsKind="short"; extra="sport"; shoe=0xf4f4f4; break;
    case "overalls": top=bc(0xf4f4f4); pants=col; extra="bib"; shoe=0xc0392b; break;
    case "raincoat": sleeve="long"; tunic={hem:-.09,r:.225}; extra="hood"; shoe=0xf2c200; break;
    case "school": top=0xf4f4f4; collar=true; extra="tie"; shoe=0x2a2a2a; if(girl) skirt={hem:-.085,r:.215,c:navy,pleat:true}; else { pants=navy; pantsKind="short"; } break;
    case "shirt": sleeve="long"; collar=true; pants=bc(0x3a4660); topY0=-.03; break;
    case "dress": skirt={hem:-.085,r:.235,c:col}; topY0=.1; extra="sash"; break;
    case "skirtset": collar=true; skirt={hem:-.085,r:.215,c:bc(0x2f3a52),pleat:true}; topY0=.06; break;
    case "kurung": sleeve="long"; tunic={hem:-.2,r:.228}; skirt={hem:-.165,r:.225,c:col,band:true}; shoe=0xc9a24a; break;
    case "melayu": sleeve="long"; collar=true; pants=col; extra="samping"; topY0=-.06; shoe=0x2a2a2a; break;
    case "batik": topM=patMat("batik",col,texs); sleeve="long"; collar=true; pants=bc(0x2a2a2a); topY0=-.05; shoe=0x2a2a2a; break;
    case "aodai": sleeve="long"; collar=true; tunic={hem:-.11,r:.2}; pants=bc(0xf4f4f4); extra="aodai"; shoe=0xf4f4f4; break;
    case "barong": sleeve="long"; collar=true; tunic={hem:-.06,r:.195}; pants=bc(0x2a2a2a); extra="barong"; shoe=0x2a2a2a; break;
    case "longyi": collar=true; skirt={hem:-.15,r:.19,c:patMat("check",bc(0x2f7a6b),texs)}; topY0=.05; shoe=0xc9a24a; break;
    case "sabai": pants=bc(0x8a2f9b); pantsKind="wide"; extra="sabai"; shoe=0xc9a24a; break;
    case "qipao": collar=true; extra="frog"; skirt={hem:-.15,r:.19,c:col,slit:true}; topY0=.1; shoe=0xb22a2a; trim=bc(gold); break;
    case "tang": sleeve="long"; collar=true; extra="frog"; pants=bc(0x2a2a2a); topY0=-.05; shoe=0x2a2a2a; break;
    case "hanfu": sleeve="wide"; collar=true; extra="hanfu"; skirt={hem:-.17,r:.235,c:bc(0xf4f4f4)}; topY0=.1; shoe=0xb22a2a; break; }
  const TOP=topM||top;
  g.userData.stride = (skirt&&skirt.hem<-.14)||pantsKind==="wide" ? .5 : 1;
  const chest=new THREE.Group(); chest.position.y=TB; body.add(chest);
  /* stubby legs, round shoes */
  const legs=[], knees=[], wide=pantsKind==="wide";
  [-1,1].forEach(s=>{ const H=new THREE.Group(); H.position.set(s*.075,.22,0);
    H.add(seg(.062,.056,.11,skin)); if(pants&&pantsKind!=="short") H.add(wide?seg(.105,.1,.11,pants):seg(.07,.064,.11,pants)); else if(pants) H.add(seg(.076,.074,.085,pants));
    const K=new THREE.Group(); K.position.y=-.11; H.add(K);
    K.add(seg(.056,.05,.1,skin)); if(pants&&pantsKind!=="short") K.add(wide?seg(.1,.095,.098,pants):seg(.064,.058,.098,pants)); if(wide) K.add(cyl(.097,.097,.014,gold,0,-.09,0,16));
    K.add(ell(.066,.044,.092,shoe,0,-.086,.026,16,12)); if(["tee","school","sport","hoodie"].includes(o.id)) K.add(ell(.058,.012,.082,0xf1f1f1,0,-.123,.028,12,6));
    body.add(H); legs.push(H); knees.push(K); });
  /* hips, trousers, garment */
  if(pants) chest.add(lathe([[0,-.045],[.115,-.045],[.16,.015],[.168,.07],[.155,.12],[.14,.13+(o.id==="overalls"?.1:0)]],pants,.86,26));
  else if(!skirt) chest.add(lathe([[0,-.04],[.105,-.04],[.14,.02],[.14,.1]],skin,.86,22));
  chest.add(lathe(torsoPts(P0,topY0,.31,.01),TOP,.86,28));
  if(tunic){ const w=sample(P0,.1)+.012, r=tunic.r, h=tunic.hem; chest.add(lathe([[w,.1],[.175,-.02],[.175+(r-.175)*.6,(h-.02)/2],[r,h]],TOP,.9,30)); }
  if(skirt){ const w=sample(P0,.14)+.012, hm=skirt.hem, r=skirt.r; const pts=[[w,.15],[.18,.04],[.2,-.02]]; if(skirt.slit) pts.push([r+.004,hm+.1],[r,hm]); else pts.push([r*.95,hm+.04],[r,hm]);
    chest.add(lathe(pts,skirt.c,.92,32));
    if(skirt.band) chest.add(lathe([[r+.004,hm+.05],[r+.006,hm]],gold,.92,32));
    if(skirt.slit) chest.add(lathe([[r+.006,hm+.012],[r+.006,hm]],trim,.92,32));
    if(skirt.pleat) for(let i=0;i<16;i++){ const a=i/16*PI*2; chest.add(bx(.005,.1,.005,0x16305f,Math.sin(a)*r*.96,hm+.055,Math.cos(a)*r*.96*.92)); } }
  const w14=sample(P0,.14);
  if(extra==="sash") chest.add(lathe([[w14+.016,.152],[w14+.016,.118]],bc(0xf4f4f4),.88,28));
  if(extra==="samping"){ chest.add(lathe([[.17,.06],[.19,-.01],[.205,-.095],[.19,-.12]],bc(0xc0392b),.88,28)); chest.add(lathe([[.192,-.005],[.195,-.02]],gold,.88,28)); }
  if(extra==="sport"){ chest.add(lathe([[sample(P0,.2)+.014,.215],[sample(P0,.17)+.014,.185]],0xf4f4f4,.86,28)); chest.add(ell(.035,.04,.012,0xf4f4f4,0,.15,.145,10,8)); }
  if(extra==="bib"){ chest.add(bx(.2,.16,.03,col,0,.17,.12)); [-1,1].forEach(s=>{ const st=bx(.034,.2,.02,col,s*.075,.255,.088); st.rotation.x=-.3; chest.add(st); chest.add(ell(.014,.014,.01,gold,s*.075,.19,.14,8,6)); }); }
  if(extra==="hood"){ chest.add(ell(.13,.07,.07,TOP,0,.285,-.1,16,10)); const dr=bx(.012,.07,.01,0xf4f4f4,.04,.23,.147); chest.add(dr); chest.add(bx(.012,.07,.01,0xf4f4f4,-.04,.23,.147)); if(o.id==="hoodie") chest.add(bx(.19,.07,.02,top,0,.04,.14)); else [.2,.14,.08].forEach(y=>chest.add(ell(.014,.014,.01,gold,0,y,.147,8,6))); }
  if(extra==="aodai"){ [0,1,2,3].forEach(i=>chest.add(ell(.011,.011,.008,gold,.06-i*.015,.25-i*.05,.13,8,6))); }
  if(extra==="barong"){ [-1,1].forEach(s=>chest.add(bx(.028,.24,.01,0xfffbe8,s*.03,.14,.148))); }
  if(extra==="sabai"){ const sb=bx(.05,.4,.012,gold,0,.17,.138); sb.rotation.z=.85; chest.add(sb); chest.add(lathe([[.16,.07],[.165,.04]],gold,.86,24)); }
  if(extra==="hanfu"){ chest.add(lathe([[w14+.018,.19],[w14+.018,.1]],0xc0141d,.9,28)); [-1,1].forEach(s=>{ const v=bx(.022,.14,.01,0xf4f4f4,s*.034,.245,.134); v.rotation.z=-s*.5; chest.add(v); }); }
  if(collar) chest.add(cyl(.066,.074,.034,TOP,0,.295,0,20,true));
  if(extra==="tie"&&!girl){ chest.add(bx(.04,.1,.012,0xc0141d,0,.19,.148)); chest.add(ell(.026,.022,.014,0xc0141d,0,.255,.142)); }
  if(extra==="tie"&&girl){ chest.add(ell(.04,.026,.016,0xc0141d,-.036,.268,.136)); chest.add(ell(.04,.026,.016,0xc0141d,.036,.268,.136)); chest.add(ell(.017,.017,.014,0x9a0f17,0,.268,.142)); }
  if(extra==="frog"){ for(let i=0;i<3;i++) chest.add(ell(.016,.016,.011,trim,.012,.235-i*.06,.138,10,8)); chest.add(cyl(.068,.076,.012,trim,0,.31,0,20,true)); }
  /* arms: short and plump with mitten hands */
  const arms=[], elbows=[], wsl=sleeve==="wide";
  [-1,1].forEach(s=>{ const S=new THREE.Group(); S.position.set(s*.168,TB+.235,0);
    S.add(seg(.052,.046,.12,skin)); S.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.054,14,10),mat(sleeve?TOP:skin)),0,0,0));
    if(sleeve==="short") S.add(seg(.062,.058,.075,TOP)); else if(wsl) S.add(seg(.062,.085,.12,TOP,14,true)); else S.add(seg(.062,.054,.12,TOP));
    const E=new THREE.Group(); E.position.y=-.12; S.add(E);
    E.add(seg(.047,.04,.1,skin)); E.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.047,12,8),mat(sleeve==="long"||wsl?TOP:skin)),0,0,0));
    if(sleeve==="long"){ E.add(seg(.055,.05,.092,TOP)); if(["tang","melayu","kurung","aodai"].includes(o.id)) E.add(cyl(.052,.052,.014,gold,0,-.088,0,12)); }
    if(wsl){ E.add(seg(.085,.115,.1,TOP,14,true)); E.add(cyl(.116,.116,.012,0xc0141d,0,-.1,0,14,true)); }
    E.add(ell(.046,.05,.04,skin,0,-.125,.004,14,10)); E.add(ell(.017,.026,.018,skin,-s*.035,-.115,.02,8,6));
    body.add(S); arms.push(S); elbows.push(E); });
  /* the big round head */
  const head=new THREE.Group(); head.position.y=.745; body.add(head);
  const hx=.245, hy=.215, hz=.225, hg=new THREE.SphereGeometry(1,36,26), pa=hg.attributes.position;
  for(let i=0;i<pa.count;i++){ let X=pa.getX(i),Y=pa.getY(i),Z=pa.getZ(i); if(Y<0){ const k=1-.13*Math.pow(-Y,1.6); X*=k; Z*=k; } pa.setXYZ(i,X*hx,Y*hy,Z*hz); }
  hg.computeVertexNormals();
  const tex=faceTex(sp,skin,hair); g.userData.tex=tex;
  head.add(new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:tex,roughness:.78,metalness:0,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.16})));
  [-1,1].forEach(s=>{ const e=ell(.026,.05,.036,skin,s*(hx-.004),-.012,-.01,10,8); e.rotation.z=-s*.1; head.add(e); });
  /* hair: a soft helmet of shells */
  const hairy=HAIRS[sp.hs%HAIRS.length][0], tud=(sp.ac||[]).includes("tudung"), A=.014;
  if(hairy!=="bald" && !tud){
    const end = hairy==="short"?(girl?.62:.52)*PI : .62*PI;
    head.add(shell(hx+A,hy+A,hz+A,0,.4*PI,0,2*PI,hair));
    head.add(shell(hx+A,hy+A,hz+A,.4*PI,end,PI*.76,PI*2.24,hair));
    const fr=ell(.19,.05,.085,hair,girl?-.02:.0,.14,.15,16,8); fr.rotation.set(-.55,0,girl?.2:.12); head.add(fr);
    [-1,1].forEach(s=>{ const l=ell(.03,girl?.09:.055,.05,hair,s*(hx-.004),girl?-.06:-.02,.08,10,8); l.rotation.x=-.1; head.add(l); });
    if(hairy==="long"){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.215,.24,.34,26,1,true,PI*.3,PI*1.4),mat(hair,true)); c.position.set(0,-.12,-.03); head.add(c); head.add(shell(hx+A+.006,.12,hz+A+.006,.5*PI,PI,PI*.62,PI*2.38,hair,0,-.12,-.03)); }
    if(hairy==="bun"){ head.add(ell(.095,.09,.095,hair,0,.225,-.05,18,14)); head.add(cyl(.062,.066,.02,0xff6b8b,0,.17,-.05,14)); }
    if(hairy==="pony"){ const p=seg(.06,.022,.3,hair,12); p.position.set(0,.08,-.23); p.rotation.x=-.6; head.add(p); head.add(ell(.04,.04,.04,0xff6b8b,0,.095,-.22,10,8)); head.add(ell(.1,.07,.07,hair,0,.2,-.08,14,10)); }
    if(hairy==="curly") for(let k=0;k<16;k++){ const a=k/16*PI*2+(k%2?.2:0), ph=k%3; if(ph<2&&Math.abs(Math.atan2(Math.sin(a-PI/2),Math.cos(a-PI/2)))<.8) continue; const r=.2+(k%2)*.02; head.add(ell(.085,.085,.085,hair,Math.cos(a)*r*(1+ph*.04),.06+ph*.075,Math.sin(a)*r*1.02-.01,12,10)); }
  }
  /* accessories */
  (sp.ac||[]).forEach(a=>{
    if(a==="songkok"){ const c=cyl(.16,.168,.115,0x16161a,0,.2,-.005,24); c.rotation.x=-.08; head.add(c); head.add(cyl(.17,.17,.016,trim,0,.153,-.007,24)); }
    else if(a==="tudung"){ const sc=col===0xf4f4f4?0xe9e1d0:col, B=.02;
      head.add(shell(hx+B,hy+B,hz+B,0,.34*PI,0,2*PI,sc)); head.add(shell(hx+B,hy+B,hz+B,.34*PI,.88*PI,PI*.72,PI*2.28,sc));
      head.add(lathe([[.2,-.12],[.235,-.2],[.27,-.3],[.285,-.4]],sc,.82,30,0,0,-.01)); head.add(shell(hx+B,.09,hz+B,.5*PI,PI,PI*.28,PI*.72,sc,0,-.1,0)); }
    else if(a==="nonla"){ const c=new THREE.Mesh(new THREE.ConeGeometry(.36,.2,32,1,true),M(0xe6c36a,{side:THREE.DoubleSide})); c.position.set(0,.3,0); head.add(c); head.add(cyl(.095,.095,.02,0xc0141d,0,.2,0,14)); [-1,1].forEach(q=>head.add(bx(.008,.2,.008,0xc0141d,q*.19,.08,.07))); }
    else if(a==="cap"){ head.add(shell(hx+.022,hy+.022,hz+.022,0,.46*PI,0,2*PI,0xc0141d)); const br=ell(.14,.012,.11,0xc0141d,0,.075,.22,18,6); br.rotation.x=.1; head.add(br); head.add(ell(.025,.025,.02,0xf4f4f4,0,.21,0,8,6)); }
    else if(a==="glasses"){ [-1,1].forEach(s=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.058,.0065,8,24),M(0x1b1b1b)); t.position.set(s*.08,-.02,.205); t.rotation.y=s*.3; head.add(t); head.add(bx(.006,.006,.17,0x1b1b1b,s*.222,-.02,.11)); }); head.add(bx(.03,.006,.006,0x1b1b1b,0,-.005,.222)); }
    else if(a==="strawhat"){ head.add(cyl(.38,.38,.014,0xe6c36a,0,.13,0,32)); head.add(cyl(.16,.18,.13,0xe6c36a,0,.2,0,24)); head.add(cyl(.183,.183,.028,0xc0141d,0,.14,0,24)); }
    else if(a==="flower"){ const f=new THREE.Group(); f.position.set(-.16,.14,.12); f.rotation.set(-.2,-.8,0); f.add(ell(.026,.026,.018,0xffd34d,0,0,.01,10,8)); for(let k=0;k<6;k++){ const q=k/6*PI*2; f.add(ell(.027,.027,.011,0xff7aa5,Math.cos(q)*.04,Math.sin(q)*.04,0,10,8)); } head.add(f); } });
  g.userData.parts={legs,knees,arms,elbows,head,body,chest};
  g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } });
  g.scale.setScalar(3.1); return g; }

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
  if(st.wave>0){ st.wave-=dt; P.arms[1].rotation.x=PI*.86; P.arms[1].rotation.z=.12; P.elbows[1].rotation.x=-.5; P.elbows[1].rotation.z=Math.sin(t*13)*.45; } else P.elbows[1].rotation.z=0;
  P.body.position.y=Math.abs(Math.sin(ph))*(walking?.03:0); P.chest.scale.y=1+Math.sin(t*2)*.004; P.head.rotation.y=st.tx==null&&!st.pose?Math.sin(t*.8)*.25:0;
  av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); }

/* ---------------------------------------------------------------- the dressing-up panel (the 「小人」 tab on My island) */
let cat="outfit";
const CATS=[["body","体型","Body"],["skin","肤色","Skin"],["face","表情","Face"],["hair","发型","Hair"],["hairc","发色","Hair colour"],["outfit","服装","Outfit"],["color","颜色","Colour"],["color2","搭配","Match"],["acc","配饰","Accessories"],["name","名字","Name"]];
function sentence(sp){ const o=outfitOf(sp.ou), c=COLORS[sp.oc%COLORS.length], acc=(sp.ac||[]).map(a=>ACCS.find(x=>x[0]===a)).filter(Boolean);
  const lat=n=>/[A-Za-z]/.test(n)?` ${n}`:n, B=o.bt&&COLORS[(sp.oc2>=0&&sp.oc2<COLORS.length)?sp.oc2:BDEF[o.id]];
  const worn=`一${o.mw}${c[0]}的${lat(o.zh)}`+(B?`和一${o.bt[0]}${B[0]}的${lat(o.bt[1])}`:"");
  const enMain=o.zh==="上衣"?"top":o.en.replace(/ \(.*\)/,"").toLowerCase();
  const en=`${c[1]} ${enMain}`+(B?` and ${B[1]} ${o.bt[2]}`:"");
  return {zh:`我穿${worn}${acc.length?`，戴${acc.map(a=>a[1]).join("、")}`:""}。`, en:`I'm wearing a ${en}${acc.length?` and ${acc.map(a=>a[2].toLowerCase()).join(", ")}`:""}.`}; }
/* default second colour (index into COLORS) shown in the sentence when the player has not picked one */
const BDEF={tee:4,hoodie:10,sport:11,overalls:8,shirt:11,dress:8,skirtset:10,melayu:0,batik:11,aodai:8,barong:11,longyi:3,sabai:5,tang:11,hanfu:8};
function sw(color,on,attr){ return `<button type="button" class="avsw ${on?"on":""}" ${attr} style="background:#${color.toString(16).padStart(6,"0")}" aria-label="颜色"></button>`; }
window.avatarView=function(view){
  const sp=spec(), s=sentence(sp), free=state.teacher;
  const catBar=`<div class="cats avcats" role="group">${CATS.map(([k,zh,en])=>`<button type="button" class="cat" data-cat="${k}" aria-pressed="${cat===k}"><b>${zh}</b><span class=ui-en>${en}</span></button>`).join("")}</div>`;
  let opts="";
  if(cat==="body") opts=`<div class="avrow">${[["男孩","Boy"],["女孩","Girl"]].map(([zh,en],i)=>`<button type="button" class="avopt ${sp.bd===i?"on":""}" data-bd="${i}">${T(zh,en)}</button>`).join("")}</div>`;
  else if(cat==="face") opts=`<div class="avrow">${[["微笑","Smile"],["大笑","Big smile"],["平静","Calm"]].map(([zh,en],i)=>`<button type="button" class="avopt ${sp.fc===i?"on":""}" data-fc="${i}">${T(zh,en)}</button>`).join("")}</div>`;
  else if(cat==="skin") opts=`<div class="avrow">${SKINS.map((c,i)=>sw(c,sp.sk===i,`data-sk="${i}"`)).join("")}</div>`;
  else if(cat==="hair") opts=`<div class="avrow">${HAIRS.map(([id,zh,en],i)=>`<button type="button" class="avopt ${sp.hs===i?"on":""}" data-hs="${i}">${T(zh,en)}</button>`).join("")}</div>`;
  else if(cat==="hairc") opts=`<div class="avrow">${HAIRC.map((c,i)=>sw(c,sp.hc===i,`data-hc="${i}"`)).join("")}</div>`;
  else if(cat==="color"||cat==="color2"){ const k=cat==="color"?"oc":"oc2", cur=sp[k], o=outfitOf(sp.ou); const sws=COLORS.map(([zh,en,c],i)=>`<button type="button" class="avsw big ${cur===i?"on":""}" data-${k}="${i}" style="background:#${c.toString(16).padStart(6,"0")}" aria-label="${zh}"><span ${c===0xf4f4f4||c===0xf1e6c8||c===0xf7d117?'style="color:#333;text-shadow:none"':''}>${zh}</span></button>`).join("");
    opts= cat==="color2"&&!o.bt ? `<p class="sw-msg" style="margin:0">${T("这套衣服只有一种颜色。","This outfit has just one colour.")}</p>` : `${cat==="color2"?`<p class="sw-msg" style="margin:0 0 6px">${T(`选「${o.bt[1]}」的颜色`,`Pick the colour of the ${o.bt[2]}`)}</p><button type="button" class="avopt ${cur<0?"on":""}" data-oc2="-1" style="margin-bottom:6px">${T("默认","Default")}</button>`:""}<div class="avrow">${sws}</div>`; }
  else if(cat==="outfit"){ const gs=[...new Set(OUTFITS.map(o=>o.g))]; opts=gs.map(gn=>`<div class="avgrp">${gn}</div><div class="avrow">${OUTFITS.filter(o=>o.g===gn).map(o=>{ const ok=unlocked(o), nt=needText(o); return `<button type="button" class="avopt ${sp.ou===o.id?"on":""} ${ok?"":"lock"}" data-ou="${o.id}">${ok?"":ICON("ic-lock")+" "}<b>${o.id==="skirtset"?"上衣+裙子":o.id==="longyi"?"笼基套装":o.zh}</b><small>${o.en.replace(/ \(.*\)/,"")}</small>${ok?"":`<small class="need">${nt[0]}</small>`}</button>`; }).join("")}</div>`).join(""); }
  else if(cat==="acc") opts=`<div class="avrow">${ACCS.map(([id,zh,en])=>`<button type="button" class="avopt ${(sp.ac||[]).includes(id)?"on":""}" data-ac="${id}"><b>${zh}</b><small>${en}</small></button>`).join("")}</div>`;
  else opts=`<div class="row"><input id="avName" class="petin" maxlength="12" value="${esc(sp.nm||"")}" placeholder="给小人取个名字" data-nopy><button class="btn" type="button" id="avNameGo">${T("保存","Save")}</button></div>`;
  setHTML(view, `<div class="avsay"><span data-nopy>${esc(s.zh)}</span><small>${esc(s.en)}</small><button class="btn sm" type="button" id="avSpeak">▶</button></div>${catBar}<div class="avopts">${opts}</div>
    <p class="sw-msg" style="margin:0">${T("在「探索」里点词汇卡、做「今日 5 分钟」收集词，就能解锁更多衣服。","Collect words in Explore and Today's 5 minutes to unlock more outfits.")}</p>`);
  const apply=(patch,say)=>{ state.avatar=Object.assign(spec(),patch); save(); avRebuild(); window.avatarView(view); if(say) speak(sentence(spec()).zh); };
  view.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ cat=b.dataset.cat; window.avatarView(view); });
  view.querySelectorAll("[data-bd]").forEach(b=>b.onclick=()=>apply({bd:+b.dataset.bd}));
  view.querySelectorAll("[data-fc]").forEach(b=>b.onclick=()=>apply({fc:+b.dataset.fc}));
  view.querySelectorAll("[data-sk]").forEach(b=>b.onclick=()=>apply({sk:+b.dataset.sk}));
  view.querySelectorAll("[data-hs]").forEach(b=>b.onclick=()=>apply({hs:+b.dataset.hs}));
  view.querySelectorAll("[data-hc]").forEach(b=>b.onclick=()=>apply({hc:+b.dataset.hc}));
  view.querySelectorAll("[data-oc]").forEach(b=>b.onclick=()=>apply({oc:+b.dataset.oc},true));
  view.querySelectorAll("[data-oc2]").forEach(b=>b.onclick=()=>apply({oc2:+b.dataset.oc2},true));
  view.querySelectorAll("[data-ou]").forEach(b=>b.onclick=()=>{ const o=outfitOf(b.dataset.ou); if(!unlocked(o)){ toast(o.n?`再多收集一些词（一共 ${o.n} 个），就能解锁。在「探索」和「今日 5 分钟」里收集。`:`先在「探索」里点一下「${o.need}」，收集这个词，就能解锁。`,o.n?`Collect ${o.n} words in Explore and Today's 5 minutes to unlock this.`:`Tap “${o.need}” in Explore to collect it and unlock this.`); return; } apply({ou:o.id},true); });
  view.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>{ const a=b.dataset.ac, cur2=(spec().ac||[]).slice(), i=cur2.indexOf(a); if(i>=0) cur2.splice(i,1); else { if(a==="songkok"||a==="tudung"||a==="nonla"||a==="cap"||a==="strawhat"){ ["songkok","tudung","nonla","cap","strawhat"].forEach(h=>{ const j=cur2.indexOf(h); if(j>=0) cur2.splice(j,1); }); } cur2.push(a); } apply({ac:cur2},true); });
  const sp2=document.getElementById("avSpeak"); if(sp2) sp2.onclick=()=>speak(sentence(spec()).zh);
  const ng=document.getElementById("avNameGo"); if(ng) ng.onclick=()=>{ state.avatar=Object.assign(spec(),{nm:String($("#avName").value||"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,12)}); save(); toast("名字保存了","Name saved"); };
  rubify(view); };
window.M1A={buildAvatar, spec, sentence, avRebuild, unlocked};

const css=document.createElement("style"); css.textContent=`
.avsay{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:var(--panel-2);position:relative;font-size:17px;font-weight:700}
.avsay small{font-weight:400;color:var(--muted);font-size:12.5px}.avsay .btn{position:absolute;right:8px;top:8px;padding:4px 10px}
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
