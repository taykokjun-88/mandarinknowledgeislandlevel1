"use strict";
/* avatar.js — 「捏人」: the player's own little character on My island.
   A low-poly 3D chibi built from primitives (like the decorations): skin, hair, face, outfit + colour, accessories.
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

/* ---------------------------------------------------------------- the model */
const cyl=(rt,rb,h,c,x,y,z,seg=12)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),M(c)); m.position.set(x,y,z); return m; };
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1,ws=14,hs=10)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),M(c)); m.position.set(x,y,z); m.scale.set(sx,sy,sz); return m; };
const bx=(w,h,d,c,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c)); m.position.set(x,y,z); return m; };
const DEF={sk:2,hs:0,hc:0,ou:"tee",oc:2,ac:[],nm:""};
const spec = () => Object.assign({}, DEF, state.avatar||{});

function buildAvatar(sp){
  const g=new THREE.Group(), skin=SKINS[sp.sk%SKINS.length], hair=HAIRC[sp.hc%HAIRC.length], col=COLORS[sp.oc%COLORS.length][2], o=outfitOf(sp.ou);
  const dark=0x24304a, trim=0xe8b923, shoe=0x4a3426;
  const body=new THREE.Group(); g.add(body);
  let top=col, bottom=dark, long=false, skirt=false, sleeve=.55, collar=false, extra=null;
  if(o.id==="school"){ top=0xf4f4f4; bottom=0x1f3a73; extra="tie"; sleeve=.55; }
  else if(o.id==="shirt"){ top=col; bottom=0x2f3a52; collar=true; sleeve=1; }
  else if(o.id==="dress"){ top=col; skirt=true; sleeve=.3; }
  else if(o.id==="kurung"){ top=col; skirt=true; long=true; sleeve=1; extra="songket"; }
  else if(o.id==="melayu"){ top=col; bottom=col; collar=true; sleeve=1; extra="samping"; }
  else if(o.id==="qipao"){ top=col; skirt=true; long=true; sleeve=.3; collar=true; extra="frog"; }
  else if(o.id==="tang"){ top=col; bottom=0x2a2a2a; collar=true; sleeve=1; extra="frog"; }
  /* legs + shoes */
  const legs=[]; [-1,1].forEach(s=>{ const L=new THREE.Group(); L.position.set(s*.075,.27,0); const showSkin=skirt&&!long; L.add(cyl(.05,.05,.24,showSkin?skin:bottom,0,-.12,0,10)); L.add(bx(.12,.05,.19,shoe,0,-.265,.025)); body.add(L); legs.push(L); });
  /* torso */
  body.add(cyl(.145,.165,.32,top,0,.43,0,16));
  if(skirt){ const sk=cyl(.16,long?.235:.27,long?.34:.17,top,0,long?.2:.3,0,20); body.add(sk); if(long) body.add(cyl(.236,.236,.03,trim,0,.045,0,20)); }
  if(o.id==="melayu") body.add(cyl(.17,.19,.12,0xc0392b,0,.3,0,16));          // the samping (sarong) round the waist
  if(extra==="songket") body.add(cyl(.2,.236,.06,trim,0,.1,0,20));
  if(extra==="tie"){ body.add(bx(.04,.16,.02,0xc0141d,0,.46,.155)); }
  if(extra==="frog") [.5,.43,.36].forEach(y=>body.add(sph(.014,trim,0,y,.155,1,1,1,8,6)));
    if(collar) body.add(cyl(.095,.095,.04,top===0xf4f4f4?0xdddddd:top,0,.6,0,12));
  body.add(cyl(.045,.05,.06,skin,0,.6,0,8));                                      // neck
  /* arms */
  const arms=[]; [-1,1].forEach(s=>{ const A=new THREE.Group(); A.position.set(s*.185,.55,0); const full=sleeve>=1;
    A.add(cyl(.04,.04,.12,top,0,-.06,0,8)); A.add(cyl(.036,.036,.14,full?top:skin,0,-.19,0,8)); A.add(sph(.04,skin,0,-.275,0)); body.add(A); arms.push(A); });
  /* head */
  const head=new THREE.Group(); head.position.y=.78; body.add(head);
  head.add(sph(.215,skin,0,0,0,1,.97,1,18,14));
  [-1,1].forEach(s=>{ head.add(sph(.03,0x16161a,s*.075,.01,.195,1,1.25,.6,8,6)); head.add(sph(.011,0xffffff,s*.075+.01,.025,.215,1,1,1,6,4)); head.add(sph(.03,0xf49ac1,s*.12,-.05,.185,1.2,.7,.4,8,6)); });
  head.add(bx(.05,.012,.01,0x8a3a2a,0,-.075,.208));
  head.add(sph(.02,skin,0,-.02,.215,1,1,.7,8,6));                                  // nose
  /* hair */
  const hairy=HAIRS[sp.hs%HAIRS.length][0], hs=(ex)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(.232,18,12,0,Math.PI*2,0,Math.PI*.56),M(hair)); m.position.set(0,.01,-.01); m.rotation.x=-.18; return m; };
  if(hairy!=="bald" && !(sp.ac||[]).includes("tudung")){ head.add(hs()); const fr=sph(.2,hair,0,.12,.1,1,.4,.55,14,8); fr.rotation.x=-.25; head.add(fr); }
  if(hairy==="long"){ head.add(cyl(.215,.2,.36,hair,0,-.1,-.06,14)); }
  if(hairy==="bun") head.add(sph(.09,hair,0,.25,-.06));
  if(hairy==="pony"){ const p=cyl(.04,.07,.3,hair,0,-.02,-.27,8); p.rotation.x=.45; head.add(p); head.add(sph(.045,0xff6b8b,0,.1,-.2)); }
  if(hairy==="curly") for(let k=0;k<9;k++){ const a=k/9*6.28; head.add(sph(.075,hair,Math.cos(a)*.18,.09+Math.sin(k*1.7)*.04,Math.sin(a)*.17-.02)); }
  /* accessories */
  (sp.ac||[]).forEach(a=>{
    if(a==="songkok"){ head.add(cyl(.15,.17,.13,0x16161a,0,.2,0,16)); head.add(cyl(.171,.171,.018,trim,0,.16,0,16)); }
    else if(a==="tudung"){ const sc=col===0xf4f4f4?0xe9e1d0:col; const back=new THREE.Mesh(new THREE.SphereGeometry(.245,18,12,Math.PI,Math.PI,0,Math.PI*.78),M(sc)); back.position.set(0,-.01,0); head.add(back);
      const topc=new THREE.Mesh(new THREE.SphereGeometry(.243,18,10,0,Math.PI*2,0,Math.PI*.36),M(sc)); topc.position.set(0,.01,0); head.add(topc);
      const fr=new THREE.Mesh(new THREE.TorusGeometry(.205,.032,8,24,Math.PI*1.25),M(sc)); fr.position.set(0,.01,.07); fr.rotation.z=Math.PI*.375; fr.scale.set(1,1.05,.6); head.add(fr);
      head.add(cyl(.2,.26,.2,sc,0,-.2,-.03,16)); }
    else if(a==="cap"){ const c=new THREE.Mesh(new THREE.SphereGeometry(.235,16,10,0,Math.PI*2,0,Math.PI*.5),M(0xc0141d)); c.position.set(0,.04,-.005); head.add(c); head.add(bx(.26,.02,.17,0xc0141d,0,.075,.27)); }
    else if(a==="glasses"){ [-1,1].forEach(s=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.055,.01,6,14),M(0x1b1b1b)); t.position.set(s*.078,.02,.215); head.add(t); }); head.add(bx(.04,.01,.01,0x1b1b1b,0,.03,.215)); }
    else if(a==="strawhat"){ head.add(cyl(.37,.37,.02,0xe6c36a,0,.17,0,24)); head.add(cyl(.17,.2,.12,0xe6c36a,0,.23,0,16)); head.add(cyl(.205,.205,.03,0xc0141d,0,.19,0,16)); }
    else if(a==="flower"){ head.add(sph(.045,0xff7aa5,.17,.15,.1)); for(let k=0;k<5;k++){ const q=k/5*6.28; head.add(sph(.03,0xffd1e0,.17+Math.cos(q)*.05,.15+Math.sin(q)*.05,.115,1,1,.5,6,4)); } } });
  g.userData.parts={legs,arms,head,body};
  g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } });
  g.scale.setScalar(3.1); return g; }

/* ---------------------------------------------------------------- on the island: walks about, waves, stands still while being dressed */
let av=null, st={x:0,z:0,tx:null,tz:null,pause:1.5,wave:0,heading:0,walk:0,lastT:0,pose:false,wasPose:false};
function stage(){ const o=isles[HOME_I]; return [0, o.r*.44]; }
function avSpawn(){ const o=isles[HOME_I]; if(!o||av) return; av=buildAvatar(spec()); o.group.add(av); [st.x,st.z]=stage(); place(); }
function place(){ const o=isles[HOME_I]; av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); av.rotation.y=st.heading; }
function avRebuild(){ const o=isles[HOME_I]; if(!o) return; if(av){ o.group.remove(av); disposeTree(av); } av=buildAvatar(spec()); o.group.add(av); place(); refreshShadows&&refreshShadows(); }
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
  const sw=Math.sin(st.walk)*(st.walk?.7:0); P.legs[0].rotation.x=sw; P.legs[1].rotation.x=-sw; P.arms[0].rotation.x=-sw*.8; P.arms[1].rotation.x=sw*.8;
  if(st.wave>0){ st.wave-=dt; P.arms[1].rotation.x=Math.PI*.95; P.arms[1].rotation.z=-.2+Math.sin(t*14)*.35; } else P.arms[1].rotation.z=0;
  P.body.position.y=Math.abs(Math.sin(st.walk))*(st.walk?.035:0)+Math.sin(t*2)*.004; P.head.rotation.y=st.tx==null&&!st.pose?Math.sin(t*.8)*.25:0;
  av.position.set(st.x, terrainH(o.sh,st.x,st.z)+.02, st.z); }

/* ---------------------------------------------------------------- the dressing-up panel (the 「小人」 tab on My island) */
let cat="outfit";
const CATS=[["skin","肤色","Skin"],["hair","发型","Hair"],["hairc","发色","Hair colour"],["outfit","服装","Outfit"],["color","颜色","Colour"],["acc","配饰","Accessories"],["name","名字","Name"]];
function sentence(sp){ const o=outfitOf(sp.ou), c=COLORS[sp.oc%COLORS.length], acc=(sp.ac||[]).map(a=>ACCS.find(x=>x[0]===a)).filter(Boolean);
  const worn = o.id==="kurung"||o.id==="melayu" ? `一${o.mw}${c[0]}的 ${o.zh}` : `一${o.mw}${c[0]}的${o.zh}`;
  const en=`${c[1]} ${o.en.toLowerCase()}`; return {zh:`我穿${worn}${acc.length?`，戴${acc.map(a=>a[1]).join("、")}`:""}。`, en:`I'm wearing a ${en}${acc.length?` and ${acc.map(a=>a[2].toLowerCase()).join(", ")}`:""}.`}; }
function sw(color,on,attr){ return `<button type="button" class="avsw ${on?"on":""}" ${attr} style="background:#${color.toString(16).padStart(6,"0")}" aria-label="颜色"></button>`; }
window.avatarView=function(view){
  const sp=spec(), s=sentence(sp), free=state.teacher;
  const catBar=`<div class="cats avcats" role="group">${CATS.map(([k,zh,en])=>`<button type="button" class="cat" data-cat="${k}" aria-pressed="${cat===k}"><b>${zh}</b><span class=ui-en>${en}</span></button>`).join("")}</div>`;
  let opts="";
  if(cat==="skin") opts=`<div class="avrow">${SKINS.map((c,i)=>sw(c,sp.sk===i,`data-sk="${i}"`)).join("")}</div>`;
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
