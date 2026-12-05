"use strict";
/* avatar.js — 「捏人」: the player's own little character on My island.
   A human-proportioned 3D figure (jointed limbs, painted face, shell hair, garments): body, skin, face, hair, outfit + colour, accessories.
   Outfits are named in Chinese with their measure words ("一件红色的衬衫"), and the ones from chapter 8 are
   unlocked by collecting the matching word, so dressing up is also vocabulary practice. */
(()=>{
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;
const SKINS=[0xfde0c8,0xf5cba7,0xe3b08a,0xc68642,0x8d5524,0x5b3a21];
const HAIRC=[0x1b1b1b,0x4a2c1a,0x8b5a2b,0xd9a441,0xb3261e,0x3b5bdb,0xe56fa8,0xdddddd];
const HAIRS=[["short","短发","Short"],["long","长发","Long"],["bun","丸子头","Bun"],["curly","卷发","Curly"],["pony","马尾","Ponytail"],["bald","光头","No hair"]];
const COLORS=[["红色","red",0xd62828],["黄色","yellow",0xf7d117],["蓝色","blue",0x1d4ed8],["白色","white",0xf4f4f4],["黑色","black",0x2a2a2a],["绿色","green",0x2f9e44],["粉红色","pink",0xf783ac],["灰色","grey",0x868e96]];
/* outfits: need = the word (in chapter 8) that unlocks it; mw = measure word */
const OUTFITS=[
  {id:"tee",    zh:"T恤",        en:"T-shirt",        mw:"件", need:null},
  {id:"school", zh:"校服",       en:"School uniform", mw:"套", need:null},
  {id:"shirt",  zh:"衬衫",       en:"Shirt",          mw:"件", need:"衬衫"},
  {id:"dress",  zh:"连衣裙",     en:"Dress",          mw:"条", need:"连衣裙"},
  {id:"kurung", zh:"Baju Kurung", en:"Baju Kurung",   mw:"件", need:"传统"},
  {id:"melayu", zh:"Baju Melayu", en:"Baju Melayu",   mw:"件", need:"开斋节"},
  {id:"qipao",  zh:"旗袍",       en:"Qipao",          mw:"件", need:"旗袍"},
  {id:"tang",   zh:"唐装",       en:"Tang suit",      mw:"件", need:"唐装"}];
const ACCS=[["songkok","宋谷帽","Songkok","顶"],["tudung","头巾","Tudung",""],["cap","帽子","Cap","顶"],["glasses","眼镜","Glasses","副"],["strawhat","草帽","Straw hat","顶"],["flower","小花","Flower",""]];
const outfitOf = id => OUTFITS.find(o=>o.id===id)||OUTFITS[0];
function unlocked(o){ if(state.teacher||!o.need) return true; const w=M1X.allWords().find(x=>x.zh===o.need); return !!(w&&state.srs&&state.srs[w.k]); }

/* ---------------------------------------------------------------- the model
   A human-proportioned figure (about 1.7 m, built in metres then scaled): lathe torso, jointed limbs (hip/knee, shoulder/elbow),
   a head with a painted face texture, shell-built hair and garments that are slightly larger copies of the body. */
const DS=()=>THREE.DoubleSide;
const mat=(c,ds)=>ds?M(c,{side:DS()}):M(c);
const place3=(m,x,y,z)=>{ m.position.set(x,y,z); return m; };
const cyl=(rt,rb,h,c,x,y,z,seg=12,ds)=>place3(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat(c,ds)),x,y,z);
const ell=(rx,ry,rz,c,x,y,z,ws=14,hs=10)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1,ws,hs),M(c)); m.scale.set(rx,ry,rz); return place3(m,x,y,z); };
const bx=(w,h,d,c,x,y,z)=>place3(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c)),x,y,z);
/* a limb segment whose pivot is at its top */
const seg=(rt,rb,len,c,seg=10,ds)=>{ const g=new THREE.CylinderGeometry(rt,rb,len,seg); g.translate(0,-len/2,0); return new THREE.Mesh(g,mat(c,ds)); };
const lathe=(pts,c,zs=1,seg=22,x=0,y=0,z=0)=>{ const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat(c,true)); m.scale.z=zs; return place3(m,x,y,z); };
const shell=(rx,ry,rz,t0,t1,p0,p1,c,x=0,y=0,z=0,ws=26,hs=14)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1,ws,hs,p0,p1-p0,t0,t1-t0),mat(c,true)); m.scale.set(rx,ry,rz); return place3(m,x,y,z); };
const PI=Math.PI;
const DEF={bd:0,sk:2,fc:0,hs:0,hc:0,ou:"tee",oc:2,ac:[],nm:""};
const spec = () => Object.assign({}, DEF, state.avatar||{});
/* torso silhouettes: [radius, height above the hip line] */
const PROF=[ [[0,-.07],[.135,-.06],[.155,0],[.14,.12],[.135,.25],[.15,.38],[.17,.48],[.17,.52],[.1,.555],[.045,.575]],
             [[0,-.07],[.13,-.06],[.165,0],[.135,.14],[.112,.25],[.14,.38],[.15,.47],[.15,.5],[.095,.548],[.042,.568]] ];
const sample=(p,y)=>{ for(let i=1;i<p.length;i++){ if(y<=p[i][1]||i===p.length-1){ const a=p[i-1],b=p[i],t=b[1]===a[1]?0:Math.min(1,Math.max(0,(y-a[1])/(b[1]-a[1]))); return a[0]+(b[0]-a[0])*t; } } return p[p.length-1][0]; };
const torsoPts=(p,y0,y1,off)=>{ const out=[]; const n=Math.max(2,Math.round((y1-y0)/.045)); for(let i=0;i<=n;i++){ const y=y0+(y1-y0)*i/n; out.push([sample(p,y)+off,y]); } return out; };
const rgb=(c,k)=>{ const o=new THREE.Color(c); return `rgb(${Math.round(255*Math.min(1,o.r*k[0]+k[3]))},${Math.round(255*Math.min(1,o.g*k[1]+k[3]))},${Math.round(255*Math.min(1,o.b*k[2]+k[3]))})`; };

/* the painted face: 512x256 wrap round the head, front centre at x=128 */
function faceTex(sp,skin,hair){
  const cv=document.createElement("canvas"); cv.width=512; cv.height=256; const x=cv.getContext("2d");
  x.fillStyle=rgb(skin,[1,1,1,0]); x.fillRect(0,0,512,256);
  const girl=sp.bd===1, cx=128, ey=124, ex=36;
  /* soft cheek blush, nose shadow */
  [-1,1].forEach(s=>{ const g=x.createRadialGradient(cx+s*50,ey+26,2,cx+s*50,ey+26,20); g.addColorStop(0,rgb(skin,[.95,.55,.55,.1]).replace("rgb","rgba").replace(")",",.55)")); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(cx+s*50-24,ey+2,48,48); });
  x.strokeStyle=rgb(skin,[.78,.7,.66,0]); x.lineWidth=2; x.lineCap="round"; x.globalAlpha=.55;
  [-1,1].forEach(s=>{ x.beginPath(); x.moveTo(cx+s*3,ey+10); x.quadraticCurveTo(cx+s*8,ey+24,cx+s*7,ey+31); x.stroke(); }); x.globalAlpha=1;
  /* brows */
  x.strokeStyle=rgb(hair===0xdddddd?0x888888:hair,[.8,.8,.8,0]); x.lineCap="round"; x.lineWidth=girl?3:4.2;
  [-1,1].forEach(s=>{ x.beginPath(); x.moveTo(cx+s*(ex-16),ey-17+(girl?1:0)); x.quadraticCurveTo(cx+s*(ex+1),ey-26-(girl?1:0),cx+s*(ex+17),ey-18); x.stroke(); });
  /* eyes: almond, iris, pupil, highlight, lashes */
  [-1,1].forEach(s=>{ const c=cx+s*ex, w=15;
    x.save(); x.beginPath(); x.moveTo(c-w,ey+1); x.quadraticCurveTo(c,ey-14,c+w,ey+1); x.quadraticCurveTo(c,ey+9,c-w,ey+1); x.closePath(); x.fillStyle="#fbf7f2"; x.fill(); x.clip();
    x.fillStyle="#4a2e1c"; x.beginPath(); x.ellipse(c,ey-1,8.5,8.5*.95,0,0,7); x.fill();
    x.fillStyle="#120c08"; x.beginPath(); x.ellipse(c,ey-1,4.4,4.4,0,0,7); x.fill();
    x.fillStyle="#fff"; x.beginPath(); x.ellipse(c+3,ey-4,2.5,2.2,0,0,7); x.fill(); x.beginPath(); x.ellipse(c-3,ey+2,1.2,1.1,0,0,7); x.fill();
    x.restore();
    x.strokeStyle="#1d1410"; x.lineWidth=girl?3.6:3; x.beginPath(); x.moveTo(c-w,ey+1); x.quadraticCurveTo(c,ey-14,c+w,ey+1); x.stroke();
    if(girl){ x.lineWidth=2.6; x.beginPath(); x.moveTo(c+s*w,ey+1); x.lineTo(c+s*(w+5),ey-4); x.stroke(); }
    x.strokeStyle=rgb(skin,[.7,.6,.58,0]); x.lineWidth=1.6; x.globalAlpha=.7; x.beginPath(); x.moveTo(c-w+3,ey+9); x.quadraticCurveTo(c,ey+13,c+w-3,ey+9); x.stroke(); x.globalAlpha=1; });
  /* mouth */
  const lip=rgb(skin,[.72,.42,.46,.2]), my=165;
  if(sp.fc===1){ x.fillStyle="#7a1f2b"; x.beginPath(); x.moveTo(cx-17,my-4); x.quadraticCurveTo(cx,my+26,cx+17,my-4); x.quadraticCurveTo(cx,my+2,cx-17,my-4); x.fill();
    x.save(); x.clip(); x.fillStyle="#fff"; x.fillRect(cx-17,my-5,34,8); x.fillStyle="#e86f7e"; x.beginPath(); x.ellipse(cx,my+12,9,5,0,0,7); x.fill(); x.restore();
    x.strokeStyle=lip; x.lineWidth=2.6; x.beginPath(); x.moveTo(cx-17,my-4); x.quadraticCurveTo(cx,my+2,cx+17,my-4); x.stroke(); }
  else if(sp.fc===2){ x.strokeStyle=lip; x.lineWidth=3.6; x.beginPath(); x.moveTo(cx-12,my); x.quadraticCurveTo(cx,my+3,cx+12,my); x.stroke(); x.fillStyle=lip; x.globalAlpha=.55; x.beginPath(); x.ellipse(cx,my+5,8,3.2,0,0,7); x.fill(); x.globalAlpha=1; }
  else { x.strokeStyle=lip; x.lineWidth=3.6; x.beginPath(); x.moveTo(cx-14,my-3); x.quadraticCurveTo(cx,my+10,cx+14,my-3); x.stroke(); x.fillStyle=lip; x.globalAlpha=.5; x.beginPath(); x.ellipse(cx,my+6,7,2.8,0,0,7); x.fill(); x.globalAlpha=1; }
  const t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }

function buildAvatar(sp){
  const g=new THREE.Group(), girl=sp.bd===1, P0=PROF[girl?1:0], skin=SKINS[sp.sk%SKINS.length], hair=HAIRC[sp.hc%HAIRC.length], col=COLORS[sp.oc%COLORS.length][2], o=outfitOf(sp.ou);
  const TB=.88, trim=0xe8b923, ink=0x16161a, body=new THREE.Group(); g.add(body);
  /* what each outfit is made of */
  let top=col, topY0=-.03, sleeve="short", pants=null, pantsKind="long", skirt=null, collar=false, shoe=0x4a3426, extra=null, tunic=false;
  const navy=0x1f3a73;
  if(o.id==="tee"){ pants=girl?0x5b7fb5:0x3a5a8c; pantsKind=girl?"short":"long"; shoe=0xf4f4f4; }
  else if(o.id==="school"){ top=0xf4f4f4; collar=true; extra="tie"; shoe=0x1b1b1b; if(girl) skirt={hem:-.34,r:.27,c:navy,pleat:true}; else pants=navy; }
  else if(o.id==="shirt"){ sleeve="long"; collar=true; pants=0x2f3a52; topY0=-.06; }
  else if(o.id==="dress"){ skirt={hem:-.34,r:.31,c:col}; topY0=.22; }
  else if(o.id==="kurung"){ sleeve="long"; tunic=true; skirt={hem:-.74,r:.255,c:col,band:true}; shoe=0x6b4a2b; }
  else if(o.id==="melayu"){ sleeve="long"; collar=true; pants=col; extra="samping"; topY0=-.1; shoe=0x1b1b1b; }
  else if(o.id==="qipao"){ sleeve="short"; collar=true; extra="frog"; skirt={hem:-.62,r:.215,c:col,slit:true}; topY0=.22; shoe=0x8a1c1c; }
  else if(o.id==="tang"){ sleeve="long"; collar=true; extra="frog"; pants=0x2a2a2a; topY0=-.09; shoe=0x1b1b1b; }
  const longSkirt = skirt && skirt.hem<-.5; g.userData.stride = longSkirt?.45:1;
  const chest=new THREE.Group(); chest.position.y=TB; body.add(chest);
  /* legs */
  const legs=[], knees=[];
  [-1,1].forEach(s=>{ const H=new THREE.Group(); H.position.set(s*(girl?.082:.078),.92,0);
    H.add(seg(.079,.06,.43,skin)); if(pants&&pantsKind==="long"){ H.add(seg(.086,.068,.43,pants)); } else if(pants){ H.add(seg(.092,.086,.25,pants)); }
    const K=new THREE.Group(); K.position.y=-.43; H.add(K);
    K.add(seg(.06,.04,.41,skin)); K.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.062,10,8),M(pants&&pantsKind==="long"?pants:skin)),0,0,0));
    if(pants&&pantsKind==="long") K.add(seg(.069,.059,.405,pants));
    K.add(ell(.043,.04,.105,shoe,0,-.443,.036)); if(o.id==="tee") K.add(ell(.045,.012,.108,0xdddddd,0,-.478,.036));
    body.add(H); legs.push(H); knees.push(K); });
  /* pelvis + trousers */
  if(pants) chest.add(lathe([[0,-.115],[.145,-.115],[.172,-.04],[.174,.03],[.16,.12],[.15,.14]],pants,.74,22));
  else if(!skirt) chest.add(lathe([[0,-.1],[.14,-.1],[.16,0],[.15,.1]],skin,.74,18));
  /* torso garment */
  const tp=torsoPts(P0,topY0,.572,.009);
  chest.add(lathe(tp,top,.72,24));
  if(tunic) chest.add(lathe([[sample(P0,.12)+.012,.12],[.19,-.12],[.225,-.34],[.24,-.5]],top,.82,24));
  if(skirt){ const w=sample(P0,.3)+.014, hm=skirt.hem, r=skirt.r; const pts=[[w,.3],[.185,.1],[.205,-.08]];
    if(skirt.slit||skirt.hem<-.5) pts.push([r+.005,hm+.25],[r,hm]); else pts.push([r*.92,hm+.14],[r,hm]);
    chest.add(lathe(pts,skirt.c,.84,28));
    if(skirt.band) chest.add(lathe([[r+.004,hm+.09],[r+.006,hm]],trim,.84,28));
    if(skirt.slit) chest.add(lathe([[r+.008,hm+.02],[r+.008,hm]],trim,.84,28));
    if(skirt.pleat) for(let i=0;i<14;i++){ const a=i/14*PI*2; chest.add(bx(.006,.18,.006,0x16305f,Math.sin(a)*.27*.9,hm+.1,Math.cos(a)*.27*.9*.84)); } }
  if(extra==="samping") chest.add(lathe([[.186,.1],[.206,-.05],[.215,-.26],[.2,-.3]],0xc0392b,.76,24)), chest.add(lathe([[.208,-.01],[.211,-.045]],trim,.76,24));
  if(collar) chest.add(cyl(.05,.056,.038,top,0,.553,0,16,true));
  if(extra==="tie"&&!girl){ chest.add(bx(.032,.17,.008,0xc0141d,0,.36,.125)); chest.add(ell(.02,.018,.012,0xc0141d,0,.455,.12)); }
  if(extra==="tie"&&girl){ chest.add(ell(.032,.02,.014,0xc0141d,-.03,.46,.115)); chest.add(ell(.032,.02,.014,0xc0141d,.03,.46,.115)); chest.add(ell(.014,.014,.012,0x9a0f17,0,.46,.12)); }
  if(extra==="frog"){ for(let i=0;i<4;i++){ chest.add(ell(.013,.013,.01,trim,.012,.5-i*.075,.108,8,6)); } chest.add(cyl(.0525,.0585,.012,trim,0,.545,0,16,true)); }
  /* neck */
  chest.add(cyl(.037,.043,.1,skin,0,.585,0,12));
  /* arms */
  const arms=[], elbows=[], sx=girl?.176:.192;
  [-1,1].forEach(s=>{ const S=new THREE.Group(); S.position.set(s*sx,TB+.5,0);
    S.add(seg(.05,.041,.29,skin)); S.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),M(sleeve?top:skin)),0,0,0));
    if(sleeve==="short") S.add(seg(.056,.052,.14,top)); else S.add(seg(.055,.047,.29,top));
    const E=new THREE.Group(); E.position.y=-.29; S.add(E);
    E.add(seg(.04,.03,.26,skin)); E.add(place3(new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),M(sleeve==="long"?top:skin)),0,0,0));
    if(sleeve==="long"){ E.add(seg(.048,.038,.235,top)); if(o.id==="tang"||o.id==="melayu"||o.id==="kurung") E.add(cyl(.039,.039,.02,trim,0,-.235,0,10)); }
    E.add(ell(.03,.05,.02,skin,0,-.305,.004,10,8)); E.add(ell(.011,.026,.012,skin,-s*.027,-.285,.014,6,5));
    body.add(S); arms.push(S); elbows.push(E); });
  /* head */
  const head=new THREE.Group(); head.position.y=1.612; body.add(head);
  const hx=.085, hy=.115, hz=.097, hg=new THREE.SphereGeometry(1,30,22), pa=hg.attributes.position;
  for(let i=0;i<pa.count;i++){ let X=pa.getX(i),Y=pa.getY(i),Z=pa.getZ(i); if(Y<0){ const k=1-.3*Math.pow(-Y,1.35); X*=k; Z*=k*(Z>0?1:1); } pa.setXYZ(i,X*hx,Y*hy,Z*hz); }
  hg.computeVertexNormals();
  const tex=faceTex(sp,skin,hair); g.userData.tex=tex;
  const hm=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:tex,roughness:.72,metalness:0})); head.add(hm);
  [-1,1].forEach(s=>{ const e=ell(.011,.03,.02,skin,s*.087,-.004,-.004,8,6); e.rotation.z=-s*.12; head.add(e); });
  head.add(ell(.0105,.017,.014,skin,0,-.012,.094,8,6));
  /* hair */
  const hairy=HAIRS[sp.hs%HAIRS.length][0], tud=(sp.ac||[]).includes("tudung"), A=.009;
  if(hairy!=="bald" && !tud){
    const end = hairy==="short"?(girl?.62:.55)*PI : .6*PI;
    head.add(shell(hx+A,hy+A,hz+A,0,.36*PI,0,2*PI,hair));                                   /* top cap */
    head.add(shell(hx+A,hy+A,hz+A,.36*PI,end,PI*.79,PI*2.21,hair));                         /* sides + back, open at the face */
    const fr=ell(.075,.032,.05,hair,girl?.012:0,.082,.07,14,8); fr.rotation.set(-.35,0,girl?.18:.1); head.add(fr);          /* fringe */
    if(girl||hairy==="long"||hairy==="curly"){ [-1,1].forEach(s=>{ const l=ell(.016,.07,.03,hair,s*.087,-.01,.035,8,6); l.rotation.x=-.1; head.add(l); }); }
    if(hairy==="long"){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.108,.3,22,1,true,PI*.3,PI*1.4),mat(hair,true)); c.position.set(0,-.1,-.014); c.scale.z=1.06; head.add(c);
      head.add(shell(hx+A+.004,.1,hz+A+.004,.5*PI,PI,PI*.62,PI*2.38,hair,0,-.09,-.012)); }
    if(hairy==="bun"){ head.add(ell(.05,.045,.05,hair,0,.128,-.045)); head.add(cyl(.03,.03,.012,0xff6b8b,0,.098,-.04,10)); }
    if(hairy==="pony"){ const p=seg(.03,.012,.26,hair,10); p.position.set(0,.04,-.105); p.rotation.x=-.5; head.add(p); head.add(ell(.022,.022,.022,0xff6b8b,0,.045,-.1,8,6)); }
    if(hairy==="curly") for(let k=0;k<16;k++){ const a=k/16*PI*2+(k%2?.2:0), ph=k%3, r=.082+(k%2)*.012; if(ph<2&&Math.abs(Math.atan2(Math.sin(a-PI/2),Math.cos(a-PI/2)))<.8) continue; head.add(ell(.04,.04,.04,hair,Math.cos(a)*r*(1+ph*.04),.03+ph*.036,Math.sin(a)*r*1.05-.005,10,8)); }
    if(hairy==="short"&&!girl){ [-1,1].forEach(s=>{ const sb=ell(.008,.03,.016,hair,s*.087,-.025,.045,6,5); head.add(sb); }); }
  }
  /* accessories */
  (sp.ac||[]).forEach(a=>{
    if(a==="songkok"){ const c=cyl(.088,.092,.085,0x16161a,0,.098,.0,20); c.rotation.x=-.05; head.add(c); head.add(cyl(.0925,.0925,.012,trim,0,.062,.0,20)); }
    else if(a==="tudung"){ const sc=col===0xf4f4f4?0xe9e1d0:col, B=.012;
      head.add(shell(hx+B,hy+B,hz+B,0,.3*PI,0,2*PI,sc)); head.add(shell(hx+B,hy+B,hz+B,.3*PI,.86*PI,PI*.75,PI*2.25,sc));
      head.add(lathe([[.1,-.075],[.118,-.13],[.158,-.22],[.19,-.31],[.2,-.36]],sc,.8,26,0,0,-.005)); head.add(shell(hx+B,.05,hz+B,.5*PI,PI,PI*.3,PI*.7,sc,0,-.075,0)); }
    else if(a==="cap"){ head.add(shell(hx+.016,hy+.016,hz+.016,0,.44*PI,0,2*PI,0xc0141d)); const br=ell(.075,.007,.065,0xc0141d,0,.04,.115,16,6); br.rotation.x=.12; head.add(br); }
    else if(a==="glasses"){ [-1,1].forEach(s=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.027,.0034,6,18),M(0x1b1b1b)); t.position.set(s*.037,.001,.097); t.rotation.y=s*.28; head.add(t); const tm=bx(.0035,.0035,.085,0x1b1b1b,s*.082,.006,.05); head.add(tm); }); head.add(bx(.018,.003,.003,0x1b1b1b,0,.007,.1)); }
    else if(a==="strawhat"){ head.add(cyl(.2,.2,.008,0xe6c36a,0,.065,0,28)); head.add(cyl(.082,.092,.075,0xe6c36a,0,.1,0,20)); head.add(cyl(.0925,.0925,.016,0xc0141d,0,.075,0,20)); }
    else if(a==="flower"){ const f=new THREE.Group(); f.position.set(-.07,.075,.05); f.rotation.set(-.2,-.5,0); f.add(ell(.014,.014,.01,0xffd34d,0,0,.006,8,6)); for(let k=0;k<6;k++){ const q=k/6*PI*2; f.add(ell(.014,.014,.006,0xff7aa5,Math.cos(q)*.02,Math.sin(q)*.02,0,8,6)); } head.add(f); } });
  g.userData.parts={legs,knees,arms,elbows,head,body,chest};
  g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } });
  g.scale.setScalar(1.9); return g; }

/* ---------------------------------------------------------------- on the island: walks about, waves, stands still while being dressed */
let av=null, st={x:0,z:0,tx:null,tz:null,pause:1.5,wave:0,heading:0,walk:0,lastT:0,pose:false,wasPose:false};
function stage(){ const o=isles[HOME_I]; return [0, o.r*.44]; }
function avSpawn(){ const o=isles[HOME_I]; if(!o||av) return; av=buildAvatar(spec()); o.group.add(av); [st.x,st.z]=stage(); place(); }
function place(){ const o=isles[HOME_I]; av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); av.rotation.y=st.heading; }
function avRebuild(){ const o=isles[HOME_I]; if(!o) return; if(av){ o.group.remove(av); if(av.userData.tex) av.userData.tex.dispose(); disposeTree(av); } av=buildAvatar(spec()); o.group.add(av); place(); refreshShadows&&refreshShadows(); }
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
  const k=av.userData.stride||1, ph=st.walk, sw=Math.sin(ph)*(st.walk?.62:0)*k, walking=!!st.walk;
  P.legs[0].rotation.x=sw; P.legs[1].rotation.x=-sw;
  P.knees[0].rotation.x=walking?.75*Math.max(0,-Math.cos(ph))*k:0; P.knees[1].rotation.x=walking?.75*Math.max(0,Math.cos(ph))*k:0;
  P.arms[0].rotation.x=-sw*.75; P.arms[1].rotation.x=sw*.75; P.arms[0].rotation.z=-.07; P.arms[1].rotation.z=.07;
  P.elbows[0].rotation.x=-(.14+.5*Math.max(0,sw*.75)); P.elbows[1].rotation.x=-(.14+.5*Math.max(0,-sw*.75));
  if(st.wave>0){ st.wave-=dt; P.arms[1].rotation.x=PI*.86; P.arms[1].rotation.z=.12; P.elbows[1].rotation.x=-.5; P.elbows[1].rotation.z=Math.sin(t*13)*.45; } else P.elbows[1].rotation.z=0;
  P.body.position.y=Math.abs(Math.sin(ph))*(walking?.022:0); P.chest.scale.y=1+Math.sin(t*2)*.004; P.head.rotation.y=st.tx==null&&!st.pose?Math.sin(t*.8)*.25:0;
  av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); }

/* ---------------------------------------------------------------- the dressing-up panel (the 「小人」 tab on My island) */
let cat="outfit";
const CATS=[["body","体型","Body"],["skin","肤色","Skin"],["face","表情","Face"],["hair","发型","Hair"],["hairc","发色","Hair colour"],["outfit","服装","Outfit"],["color","颜色","Colour"],["acc","配饰","Accessories"],["name","名字","Name"]];
function sentence(sp){ const o=outfitOf(sp.ou), c=COLORS[sp.oc%COLORS.length], acc=(sp.ac||[]).map(a=>ACCS.find(x=>x[0]===a)).filter(Boolean);
  const worn = o.id==="kurung"||o.id==="melayu" ? `一${o.mw}${c[0]}的 ${o.zh}` : `一${o.mw}${c[0]}的${o.zh}`;
  const en=`${c[1]} ${o.en.toLowerCase()}`; return {zh:`我穿${worn}${acc.length?`，戴${acc.map(a=>a[1]).join("、")}`:""}。`, en:`I'm wearing a ${en}${acc.length?` and ${acc.map(a=>a[2].toLowerCase()).join(", ")}`:""}.`}; }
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
  else if(cat==="color") opts=`<div class="avrow">${COLORS.map(([zh,en,c],i)=>`<button type="button" class="avsw big ${sp.oc===i?"on":""}" data-oc="${i}" style="background:#${c.toString(16).padStart(6,"0")}" aria-label="${zh}"><span>${zh}</span></button>`).join("")}</div>`;
  else if(cat==="outfit") opts=`<div class="avrow">${OUTFITS.map(o=>{ const ok=unlocked(o); return `<button type="button" class="avopt ${sp.ou===o.id?"on":""} ${ok?"":"lock"}" data-ou="${o.id}">${ok?"":ICON("ic-lock")+" "}<b>${o.zh}</b><small>${o.en}</small>${ok?"":`<small class="need">收集「${o.need}」</small>`}</button>`; }).join("")}</div>`;
  else if(cat==="acc") opts=`<div class="avrow">${ACCS.map(([id,zh,en])=>`<button type="button" class="avopt ${(sp.ac||[]).includes(id)?"on":""}" data-ac="${id}"><b>${zh}</b><small>${en}</small></button>`).join("")}</div>`;
  else opts=`<div class="row"><input id="avName" class="petin" maxlength="12" value="${esc(sp.nm||"")}" placeholder="给小人取个名字" data-nopy><button class="btn" type="button" id="avNameGo">${T("保存","Save")}</button></div>`;
  setHTML(view, `<div class="avsay"><span data-nopy>${esc(s.zh)}</span><small>${esc(s.en)}</small><button class="btn sm" type="button" id="avSpeak">▶</button></div>${catBar}<div class="avopts">${opts}</div>
    <p class="sw-msg" style="margin:0">${T("在「探索」里点词汇卡收集 C8 的词，就能解锁更多衣服。","Collect chapter 8 words in Explore to unlock more outfits.")}</p>`);
  const apply=(patch,say)=>{ state.avatar=Object.assign(spec(),patch); save(); avRebuild(); window.avatarView(view); if(say) speak(sentence(spec()).zh); };
  view.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ cat=b.dataset.cat; window.avatarView(view); });
  view.querySelectorAll("[data-bd]").forEach(b=>b.onclick=()=>apply({bd:+b.dataset.bd}));
  view.querySelectorAll("[data-fc]").forEach(b=>b.onclick=()=>apply({fc:+b.dataset.fc}));
  view.querySelectorAll("[data-sk]").forEach(b=>b.onclick=()=>apply({sk:+b.dataset.sk}));
  view.querySelectorAll("[data-hs]").forEach(b=>b.onclick=()=>apply({hs:+b.dataset.hs}));
  view.querySelectorAll("[data-hc]").forEach(b=>b.onclick=()=>apply({hc:+b.dataset.hc}));
  view.querySelectorAll("[data-oc]").forEach(b=>b.onclick=()=>apply({oc:+b.dataset.oc},true));
  view.querySelectorAll("[data-ou]").forEach(b=>b.onclick=()=>{ const o=outfitOf(b.dataset.ou); if(!unlocked(o)){ toast(`先在 C8 的「探索」里点一下「${o.need}」，收集这个词，就能解锁。`,`Tap “${o.need}” in chapter 8's Explore to collect it and unlock this.`); return; } apply({ou:o.id},true); });
  view.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>{ const a=b.dataset.ac, cur2=(spec().ac||[]).slice(), i=cur2.indexOf(a); if(i>=0) cur2.splice(i,1); else { if(a==="songkok"||a==="tudung"||a==="cap"||a==="strawhat"){ ["songkok","tudung","cap","strawhat"].forEach(h=>{ const j=cur2.indexOf(h); if(j>=0) cur2.splice(j,1); }); } cur2.push(a); } apply({ac:cur2},true); });
  const sp2=document.getElementById("avSpeak"); if(sp2) sp2.onclick=()=>speak(sentence(spec()).zh);
  const ng=document.getElementById("avNameGo"); if(ng) ng.onclick=()=>{ state.avatar=Object.assign(spec(),{nm:String($("#avName").value||"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,12)}); save(); toast("名字保存了","Name saved"); };
  rubify(view); };
window.M1A={buildAvatar, spec, sentence, avRebuild, unlocked};

const css=document.createElement("style"); css.textContent=`
.avsay{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:var(--panel-2);position:relative;font-size:17px;font-weight:700}
.avsay small{font-weight:400;color:var(--muted);font-size:12.5px}.avsay .btn{position:absolute;right:8px;top:8px;padding:4px 10px}
.avopts{overflow-y:auto;min-height:0;flex:1;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
.avrow{display:flex;flex-wrap:wrap;gap:8px}
.avsw{width:40px;height:40px;border-radius:50%;border:2px solid var(--line);padding:0}.avsw.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}
.avsw.big{width:74px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.6);font-size:13px}
.avopt{display:block;text-align:center;min-width:92px;height:auto!important;padding:8px 10px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);font-size:14px}
.avopt b,.avopt small{display:block}.avopt .lock-i{display:inline-block}
.avopt.on{border-color:var(--gold);background:var(--gold-soft)}.avopt small{color:var(--muted);font-size:11.5px}.avopt.lock{opacity:.6}.avopt .need{color:var(--red)}
`; document.head.appendChild(css);
})();
