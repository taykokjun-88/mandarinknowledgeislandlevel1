"use strict";
/* home.js — 「我的岛」: the player's own big island.
   Decorations and sea creatures now live here (they used to be spread over the nine chapter islands).
   Loaded after the main script; the scene hooks (buildHome / openHome / homeFarmCap) are called by it. */
(()=>{
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;

/* ---------------------------------------------------------------- level, slots, capacity */
const NEED=[0,5,10,16,22,30,38,46];          // prosperity (items + creatures) needed for Lv.1 … Lv.8
const MAXSLOT=24, MAXSEA=24;
function homeState(){ const h=state.home||(state.home={v:1,b:8,cb:8,ml:1}); return h; }
/* decoration upgrades: state.dup[k] = {l: level 1-3, s: coins spent}, indexed like the plots, so it must be swapped/cleared together with them */
const dup=k=>{ const a=state.dup||(state.dup=[]); return a[k]||null; };
const dlv=k=>{ const u=dup(k); return u?Math.min(3,Math.max(1,u.l|0)):1; };
const dsetU=(k,u)=>{ const a=state.dup||(state.dup=[]); a[k]=u; };
const HMUL=[0,1,1.5,2.2];
const upCost=(it,lv)=>lv>=3?0:Math.max(lv===1?20:40,Math.round(it.cost*(lv===1?.8:1.6)));
function prosperity(){ return (state.build[HOME_I]||[]).filter(Boolean).length + (state.farm[HOME_I]||[]).length + (state.dup||[]).filter((u,k)=>u&&u.l>=3&&(state.build[HOME_I]||[])[k]).length; }
function levelOf(p){ let lv=1; NEED.forEach((n,k)=>{ if(p>=n) lv=k+1; }); return lv; }
function homeLevel(){ const h=homeState(); return Math.max(h.ml||1, levelOf(prosperity())); }
const slotCount = () => { const lv=homeLevel(), h=homeState(); return Math.min(MAXSLOT, h.b + 2*(lv-1) + (lv>=8?2:0)); };
window.homeFarmCap = () => { const lv=homeLevel(), h=homeState(); return Math.min(MAXSEA, h.cb + 2*(lv-1) + (lv>=8?2:0)); };

/* slots: [fraction of the island radius, angle]; the first 8 are spread round the middle, the others fill in as the island levels up */
const SLOTP=[[.62,.15],[.62,.93],[.62,1.72],[.62,2.5],[.62,3.29],[.62,4.07],[.62,4.86],[.62,5.65],
  [.36,.5],[.36,2.07],[.36,3.64],[.36,5.21],
  [.84,.55],[.84,1.6],[.84,2.65],[.84,3.7],[.84,4.75],[.84,5.8],
  [.50,1.3],[.50,2.9],[.50,4.5],[.50,6.1],[.74,.05],[.74,3.2]];

const oPlace=placeItem, oRemove=removePlot, oMove=moveItem;
window.placeItem=function(k,id,body){ if(cur!==HOME_I) return oPlace.apply(this,arguments); const prev=dup(k), old=buildsOf(HOME_I)[k], oldIt=old&&BUILD.find(x=>x.id===old), extra=prev&&oldIt&&!state.teacher?Math.floor(prev.s/2):0;
  dsetU(k,null); const r=oPlace.apply(this,arguments); if(r===false){ dsetU(k,prev); } else if(extra){ state.coins+=extra; save(); updateCoins(); } return r; };
window.removePlot=function(k){ if(cur!==HOME_I) return oRemove.apply(this,arguments); const prev=dup(k), had=buildsOf(HOME_I)[k]; dsetU(k,null); oRemove.apply(this,arguments);
  if(had&&prev&&!state.teacher&&prev.s){ const x=Math.floor(prev.s/2); state.coins+=x; save(); updateCoins(); toast(`升级的钱也退回 ${x} 币`,`Upgrade refund: ${x} coins`); } };
window.moveItem=function(a,b){ if(cur!==HOME_I) return oMove.apply(this,arguments); const ua=dup(a), ub=dup(b); dsetU(a,ub); dsetU(b,ua); return oMove.apply(this,arguments); };
function upgradeAt(k){ const id=buildsOf(HOME_I)[k]; if(!id) return false; const it=BUILD.find(x=>x.id===id), lv=dlv(k);
  if(lv>=3){ toast("已经是最高级了 ✨","Already max level ✨"); return false; }
  const c=upCost(it,lv), free=state.teacher; if(!free&&state.coins<c){ toast("椰子币不够","Not enough coins"); return false; }
  if(!free) state.coins-=c; const u=dup(k)||{l:1,s:0}; dsetU(k,{l:lv+1,s:(u.s||0)+(free?0:c)}); save(); updateCoins(); render3DBuild(HOME_I);
  toast(`${it.name} 升到 Lv.${lv+1} 了！${lv+1>=3?"（岛的繁荣度 +1）":""}`,`${it.en} is now Lv.${lv+1}!`); if(window.FX&&FX.confetti) FX.confetti(); return true; }
const origBuildsOf=buildsOf;
window.buildsOf=function(i){ if(i!==HOME_I) return origBuildsOf(i);
  const a=state.build[HOME_I]||(state.build[HOME_I]=[]), n=slotCount(); while(a.length<n) a.push(null); return a; };

/* ---------------------------------------------------------------- the 3D island */
LM.home=(A,r)=>{ const g=new THREE.Group(); const h=new THREE.Group(); kampungHouse(h); h.scale.setScalar(1.5); g.add(h);
  const pole=cyl(.07,.09,6.5,8,0xe8e2d6,6.5,3.25,3.2); g.add(pole);
  const flag=box(1.9,1.1,.05,0xc0141d,7.5,5.9,3.2); g.add(flag); const star=box(.45,.45,.06,0xf7d117,7.1,5.9,3.2); g.add(star);
  A.push(t=>{ flag.rotation.y=Math.sin(t*2)*.18; star.rotation.y=flag.rotation.y; });
  [-5,-3.4,-1.8].forEach((x,k)=>g.add(box(1.2,.12,.8,0xcfc4ad,x+1.5,.06,5.6+k*.1)));
  return g; };
window.buildHome=function(){
  if(typeof isles==="undefined" || isles[HOME_I]) return;
  buildIsland(HOME, HOME_I); ensureHome(); homeRender();
  const b=document.createElement("button"); b.type="button"; b.className="lbl lbl-home"; b.addEventListener("click",()=>openHome()); labelsEl.appendChild(b); homeLbl=b; homeLabel(); };
function homeRender(){ render3DBuild(HOME_I); render3DFarm(HOME_I); }

const origBuild=render3DBuild;
window.render3DBuild=function(i){ if(i!==HOME_I) return origBuild(i);
  const o=isles[HOME_I]; if(!scene||!o) return;
  if(!o.bgrp){ o.bgrp=new THREE.Group(); o.group.add(o.bgrp); }
  disposeTree(o.bgrp); while(o.bgrp.children.length) o.bgrp.remove(o.bgrp.children[0]);
  o.banim=[]; o.bsway=[]; const sbKeep=seaBoats.length, swKeep=swayers.length;
  const fx=[]; o.dsp=[];
  buildsOf(HOME_I).forEach((id,k)=>{ if(!id) return; const [f,a]=SLOTP[k], g=makeDecor(id,k,o.r), it=BUILD.find(x=>x.id===id), lv=dlv(k); if(lv>1) g.scale.multiplyScalar(1+.07*(lv-1));
    if(it&&it.water){ const RR=o.r*(id==="waterhouse"?1.3:1.46); g.position.set(Math.cos(a)*RR,id==="waterhouse"?0:.25,Math.sin(a)*RR); g.rotation.y=id==="waterhouse"?-a+Math.PI/2:-a; }
    else { const R=islandEdge(o.sh,a)*f, x=Math.cos(a)*R, z=Math.sin(a)*R; g.position.set(x, terrainH(o.sh,x,z), z); g.rotation.y=-a+Math.PI/2; }
    if(lv>1) fx.push([g.position.x,g.position.y,g.position.z,lv]);
    o.bgrp.add(g); });
  if(seaBoats.length>sbKeep) o.banim=seaBoats.splice(sbKeep);
  if(swayers.length>swKeep) o.bsway=swayers.splice(swKeep);
  o.bgrp.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } });
  o.bgrp.children.forEach(bakeGroup);
  fx.forEach(([x,y,z,lv],n)=>{ const ring=new THREE.Mesh(new THREE.TorusGeometry(1.7+.25*lv,.075,6,32),M(lv>2?0xffd84a:0xe6b422,{emissive:lv>2?0xffb800:0x8a6a10,emissiveIntensity:lv>2?.7:.3})); ring.rotation.x=Math.PI/2; ring.position.set(x,y+.12,z); ring.userData.keep=1; o.bgrp.add(ring);
    if(lv>2) for(let j=0;j<4;j++){ const st=new THREE.Mesh(new THREE.OctahedronGeometry(.17,0),M(0xfff0a0,{emissive:0xffd84a,emissiveIntensity:.9})); st.position.set(x,y+2,z); o.bgrp.add(st); o.dsp.push({m:st,x,y:y+1.6,z,a:j*1.57+n,r:2.1}); } });
  refreshShadows(); levelCheck(); };
const oUL=window.updateLife; if(typeof oUL==="function") window.updateLife=function(t){ oUL.apply(this,arguments); const o=isles[HOME_I]; if(o&&o.dsp) o.dsp.forEach(s=>{ const a=s.a+t*.9; s.m.position.set(s.x+Math.cos(a)*s.r,s.y+Math.sin(t*2+s.a)*.35+.6,s.z+Math.sin(a)*s.r); s.m.rotation.y=t*2; }); };
const origFarm=render3DFarm;
window.render3DFarm=function(i){ origFarm(i); if(i===HOME_I) levelCheck(); };

/* level-ups: the island never loses a level, and each new level brings more plots and room for more creatures */
let lastLv=0;
function levelCheck(){ const h=homeState(), lv=levelOf(prosperity()); if(lv>(h.ml||1)){ h.ml=lv; save(true); if(lastLv){ toast(`我的岛升到 Lv.${lv} 了！多了新的空地。`,`My island reached Lv.${lv} — new plots!`); if(FX.confetti) FX.confetti(); } }
  lastLv=h.ml||1; homeLabel(); updateHomeBar(); }

/* ---------------------------------------------------------------- moving the old decorations and creatures over */
function ensureHome(){
  const h=state.home; if(h&&h.v) return false;
  const items=[], sea=[]; for(let i=0;i<ISLANDS.length;i++){ (state.build[i]||[]).forEach(id=>{ if(id) items.push(id); }); (state.farm[i]||[]).forEach(id=>{ if(id) sea.push(id); }); }
  const nh=state.home={v:1, b:Math.min(MAXSLOT,Math.max(8,items.length)), cb:Math.min(MAXSEA,Math.max(8,sea.length)), ml:1};
  let refund=0; const keep=items.slice(0,MAXSLOT), keepSea=sea.slice(0,MAXSEA);
  items.slice(MAXSLOT).forEach(id=>{ const it=BUILD.find(x=>x.id===id); if(it) refund+=it.cost; });
  sea.slice(MAXSEA).forEach(id=>{ const c=SEA.find(x=>x.id===id); if(c) refund+=c.cost; });
  state.build[HOME_I]=keep.concat(Array(Math.max(0,nh.b-keep.length)).fill(null)); state.farm[HOME_I]=keepSea;
  for(let i=0;i<ISLANDS.length;i++){ state.build[i]=[]; state.farm[i]=[]; }
  if(refund && !state.teacher) state.coins+=refund;
  if(items.length||sea.length) nh.moved={a:items.length, c:sea.length, r:refund};
  nh.ml=levelOf(prosperity()); save(true); return true; }
const origAdopt=adoptState;
window.adoptState=function(s){ const r=origAdopt.apply(this,arguments); try{ if(ensureHome()||true){ if(scene&&isles[HOME_I]){ ISLANDS.forEach((_,i)=>{ render3DBuild(i); render3DFarm(i); }); homeRender(); } } }catch(e){} return r; };

/* ---------------------------------------------------------------- the label on the map */
let homeLbl=null, _hv=null;
function homeLabel(){ if(!homeLbl) return; const lv=homeLevel();
  homeLbl.innerHTML=`<span class="lbl-no">🏝</span><span class="lbl-name">我的岛</span><span class="lbl-stars">Lv.${lv}</span>`; rubify(homeLbl); }
const origPlace=placeLabels;
window.placeLabels=function(){ origPlace(); const b=homeLbl; if(!b) return;
  pv.set(HOME.pos[0],24,HOME.pos[1]).project(camera);
  const hide=cur===HOME_I||pv.z>1||pv.x<-1.2||pv.x>1.2||pv.y<-1.2||pv.y>1.2; if(b._h!==hide){ b._h=hide; b.style.display=hide?"none":""; } if(hide) return;
  const t=`translate3d(${Math.round((pv.x*.5+.5)*innerWidth)}px,${Math.round((-pv.y*.5+.5)*innerHeight)}px,0) translate(-50%,-100%)`; if(b._t!==t){ b._t=t; b.style.transform=t; } };

/* ---------------------------------------------------------------- the panel */
window.openHome=function(){
  if(!scene) return; ensureHome();
  stopGame(); side.hidden=true; cur=HOME_I; tab="build"; quiz=null; game=null; gs=null; buildTab=buildTab||"decor";
  renderPanel(); panel.hidden=false; panel.scrollTop=0; Music.play("ocean"); updateOffsetGoal();
  const f=aspect()<.8?1.5:1, t=new THREE.Vector3(HOME.pos[0],5,HOME.pos[1]); go(t.clone().add(new THREE.Vector3(14*f*1.9,20*f*1.9,34*f*1.9)),t,1100); };
const origPanel=renderPanel;
window.renderPanel=function(){ panel.classList.toggle("home",cur===HOME_I); if(cur!==HOME_I) return origPanel.apply(this,arguments);
  panel.classList.add("tall","build-mode"); panel.classList.remove("peek"); bSel=null;
  setHTML(panel, `<div class="d-head"><button class="d-close" type="button" id="pClose" aria-label="关闭">${X_SVG}</button><div class="chip"><b>我的岛</b> My island</div><h2 class="d-title">我的岛</h2></div><div class="d-body" id="pBody"></div>`);
  $("#pClose").onclick=closePanel; homeBody($("#pBody")); };
function homeBarHTML(){
  const p=prosperity(), lv=homeLevel(), next=NEED[lv], pct=next?Math.round((p-NEED[lv-1])/(next-NEED[lv-1])*100):100;
  return `<div class="homebar"><b>Lv.${lv}</b><span class="hb"><i style="width:${pct}%"></i></span><span class="hn">${next?T(`繁荣度 ${p}/${next}，再 ${next-p} 件升级`,`Prosperity ${p}/${next} — ${next-p} more to level up`):T(`繁荣度 ${p} · 已满级`,`Prosperity ${p} · max level`)}</span></div>`; }
function updateHomeBar(){ const el=document.querySelector(".homebar"); if(el&&cur===HOME_I){ el.outerHTML=homeBarHTML(); const n=document.querySelector(".homebar"); if(n) rubify(n); } }
/* ---------------------------------------------------------------- care: feed, grow, name, harvest (phase 2) */
const PETLV=[0,3,9,19,34];                        // total feed a creature needs for Lv.1 … Lv.5
const FEED_DAY=12, dayNo=()=>Math.floor(Date.now()/864e5);
const petLv = x => { let lv=1; PETLV.forEach((n,k)=>{ if(x>=n) lv=k+1; }); return lv; };
const pets = () => state.pets||(state.pets={});
function petKeys(){ const list=state.farm[HOME_I]||[], cnt={}; return list.map(id=>{ const n=cnt[id]||0; cnt[id]=n+1; return id+"#"+n; }); }
const petOf = k => pets()[k]||(pets()[k]={n:"",x:0,f:0});
const feedN = () => state.feed|0;
function addFeed(n){ if(state.teacher||n<=0) return 0;
  const d=state.feedDay&&state.feedDay.d===todayStr()?state.feedDay:(state.feedDay={d:todayStr(),n:0}); const give=Math.min(n, FEED_DAY-d.n); if(give<=0) return 0;
  d.n+=give; state.feed=feedN()+give; save(); setTimeout(()=>toast(`+${give} 饲料 · 去「我的岛」喂海洋生物吧`,`+${give} feed — feed your sea creatures on My island`),1700); refreshCare(); return give; }
function feedPet(k){
  const p=petOf(k), free=state.teacher; if(!free&&feedN()<1){ toast("饲料用完了：复习、闯关、玩游戏都会得到饲料。","Out of feed — reviews, quizzes and games earn more."); return; }
  const before=petLv(p.x); if(!free) state.feed=feedN()-1; p.x++; p.f=dayNo(); const after=petLv(p.x); save(true);
  if(after>before){ const c=SEA.find(x=>x.id===k.split("#")[0]); toast(`${p.n||c.zh} 升到 Lv.${after} 了！`,`${p.n||c.en} reached Lv.${after}!`); if(FX.confetti) FX.confetti(); speak(c.zh); } else toast("好吃！","Yum!");
  render3DFarm(HOME_I); refreshCare(); }
function renamePet(k, name){ const p=petOf(k); p.n=String(name||"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,12); save(); refreshCare(); }
function releasePet(k){
  const list=state.farm[HOME_I], keys=petKeys(), idx=keys.indexOf(k); if(idx<0) return; const id=list[idx], c=SEA.find(x=>x.id===id), ord=+k.split("#")[1];
  list.splice(idx,1); const P=pets(); let n=ord; while(P[id+"#"+(n+1)]){ P[id+"#"+n]=P[id+"#"+(n+1)]; n++; } delete P[id+"#"+n];
  if(!state.teacher) state.coins+=Math.floor(c.cost/2); save(true); updateCoins(); syncBuildCoins(); render3DFarm(HOME_I); toast(`放走了${c.zh}${state.teacher?"":`，退回 ${Math.floor(c.cost/2)} 椰子币`}`,`Released the ${c.en}`); homeView(); updateHomeBar(); }
/* creatures grow with their level (a little bigger) and Lv.5 ones glow gold */
const origFarm2=render3DFarm;
window.render3DFarm=function(i){ origFarm2(i); if(i!==HOME_I) return; const o=isles[HOME_I]; if(!o||!o.fgrp) return; const keys=petKeys();
  o.fgrp.children.forEach((c,k)=>{ const p=pets()[keys[k]], lv=p?petLv(p.x):1; if(lv<=1) return; const s=1+(lv-1)*.07;
    c.children.forEach(ch=>{ ch.scale.multiplyScalar(s); ch.position.multiplyScalar(s); });
    if(lv>=5) c.traverse(m=>{ if(m.isMesh&&m.material){ m.material=m.material.clone(); if(m.material.emissive){ m.material.emissive.setHex(0xffc940); m.material.emissiveIntensity=.38; } } }); }); };
/* harvest: decorations and Lv.3+ creatures slowly produce a few coconut coins; collect them (at most one day's worth builds up) */
function rate(){ let r=0; (state.build[HOME_I]||[]).forEach((id,k)=>{ if(!id) return; const it=BUILD.find(x=>x.id===id); if(it) r+=Math.max(.5,it.cost/25)*HMUL[dlv(k)]; });
  petKeys().forEach(k=>{ const p=pets()[k]; if(!p) return; const lv=petLv(p.x); if(lv>=5) r+=1; else if(lv>=3) r+=.5; });
  return r; }
function harvestNow(){ if(!state.hv) return 0; const f=Math.min(1,Math.max(0,(Date.now()-state.hv)/864e5)); return Math.floor(rate()*f); }
function collect(){ const n=harvestNow(); if(n<1){ toast("还没有可以收取的，过几个小时再来。","Nothing to collect yet — come back in a few hours."); return; }
  state.hv=Date.now(); if(!state.teacher) state.coins+=n; save(true); updateCoins(); syncBuildCoins(); toast(`收到 ${n} 椰子币！`,`Collected ${n} coins!`); if(FX.coins) FX.coins(n); refreshCare(); }
/* the little care strip under the level bar */
function careHTML(){ const h=harvestNow(), d=state.feedDay&&state.feedDay.d===todayStr()?state.feedDay.n:0;
  return `<div class="homeres"><span>🐟 ${T("饲料","Feed")} <b id="feedN">${state.teacher?"∞":feedN()}</b> <small>${T(`今日 ${d}/${FEED_DAY}`,`today ${d}/${FEED_DAY}`)}</small></span><button class="btn sm ${h>=1?"":"ghost"}" type="button" id="hvBtn">🥥 ${T("收取","Collect")} ${h>=1?"+"+h:""}</button></div>`; }
function refreshCare(){ const el=document.querySelector(".homeres"); if(el&&cur===HOME_I){ el.outerHTML=careHTML(); bindCare(); const n=document.querySelector(".homeres"); if(n) rubify(n); }
  if(cur===HOME_I && homeTab==="mine" && homeSub==="sea") homeView(); }
function bindCare(){ const b=document.getElementById("hvBtn"); if(b) b.onclick=collect; }

/* ---------------------------------------------------------------- two separate menus: the shop and "what I own" */
let homeTab=null, homeSub="decor", selPlot=null;
const owned = id => (state.build[HOME_I]||[]).filter(x=>x===id).length;
const ownedSea = id => (state.farm[HOME_I]||[]).filter(x=>x===id).length;
const nOwn = () => (state.build[HOME_I]||[]).filter(Boolean).length + (state.farm[HOME_I]||[]).length;
function homeBody(body){
  const free=state.teacher, peeking=panel.classList.contains("peek"), h=homeState();
  if(!homeTab) homeTab = nOwn()>0 ? "mine" : "shop";
  const note=(h.moved && !h.seen)?`<div class="explain" style="margin:0">${T("你以前在各章节岛上摆的东西，现在都搬到「我的岛」啦！","Everything you built on the chapter islands has moved to My island!")}${h.moved.r?` ${T(`放不下的 ${h.moved.r} 椰子币已经退还。`,`${h.moved.r} coins were refunded for what did not fit.`)}`:""}</div>`:"";
  if(note){ h.seen=1; save(); }
  setHTML(body, `${homeBarHTML()}${note}${careHTML()}
    <div class="build-bar"><div class="coinbar" title="椰子币 Coins"><span class="coin sm" aria-hidden="true"></span><b id="bCoins">${state.coins}</b>${free?'<small style="color:var(--ok);font-weight:700">免费</small>':""}</div>
      <div class="subtabs" role="tablist">${[["shop","商店","Shop"],["mine",`我的 ${nOwn()}`,"Mine"],["me","小人","Me"]].map(([k,zh,en])=>`<button type="button" class="subtab" data-ht="${k}" aria-selected="${homeTab===k}">${zh}<span class=ui-en>${en}</span></button>`).join("")}</div>
      <button type="button" class="peek-btn" id="bPeek" aria-pressed="${peeking}">${peeking?"继续建设":"👁 看岛"}</button></div>
    <div id="bView"></div>`);
  panel.classList.toggle("me-tab", homeTab==="me"); updateOffsetGoal();
  body.querySelectorAll("[data-ht]").forEach(b=>b.onclick=()=>{ homeTab=b.dataset.ht; selPlot=null; panel.classList.remove("peek"); updateOffsetGoal(); homeBody(body); });
  $("#bPeek").onclick=()=>{ const on=panel.classList.toggle("peek"); $("#bPeek").setAttribute("aria-pressed",String(on)); $("#bPeek").textContent=on?"继续建设":"👁 看岛"; updateOffsetGoal(); };
  bindCare(); homeView(); }
function subChips(){ const open=farmOpen();
  return `<div class="subtabs two" role="tablist"><button type="button" class="subtab" data-hs="decor" aria-selected="${homeSub==="decor"}">${T("摆设","Decor")}</button><button type="button" class="subtab" data-hs="sea" aria-selected="${homeSub==="sea"}">${T("海洋生物","Sea creatures")}${open?"":" "+ICON("ic-lock")}</button></div>`; }
function homeView(){ const view=document.getElementById("bView"); if(!view) return;
  if(homeTab==="shop") shopView(view); else if(homeTab==="me"&&window.avatarView) window.avatarView(view); else mineView(view);
  view.querySelectorAll("[data-hs]").forEach(b=>b.onclick=()=>{ homeSub=b.dataset.hs; selPlot=null; homeView(); });
  const bc=document.getElementById("bCoins"); if(bc) bc.textContent=state.coins;
  const mt=document.querySelector('[data-ht="mine"]'); if(mt){ mt.innerHTML=`我的 ${nOwn()}<span class=ui-en>Mine</span>`; rubify(mt); } }
/* --- shop: only things to buy --- */
function shopView(view){
  const sea=homeSub==="sea", free=state.teacher;
  if(sea && !farmOpen()){ const n=ISLANDS.filter((_,i)=>progressOpen(i)).length;
    setHTML(view, `${subChips()}<div class="result"><div class="big">${ICON("ic-lock","bigico")}</div><p style="margin:0">${T(`解锁 4 座岛之后，就可以养海洋生物。现在已解锁 ${n}/4 座。`,`Unlock 4 islands to keep sea creatures. Unlocked so far: ${n}/4.`)}</p></div>`); return; }
  const list=sea?SEA:BUILD, cats=sea?SEA_CATS:DECOR_CATS, curCat=sea?seaCat:decorCat, key=sea?"sc":"dc";
  const slots=buildsOf(HOME_I), farm=state.farm[HOME_I]||[], full=sea?farm.length>=farmCap():slots.every(Boolean);
  setHTML(view, `${subChips()}<div class="selbar"><span class="stxt">${sea?T(`点一下就买下并放进海里 · 已养 ${farm.length}/${farmCap()}`,`Tap to buy — it swims into your sea · ${farm.length}/${farmCap()}`):T(`点一下就买下并放到下一块空地 · 空地 ${slots.filter(x=>!x).length} 块`,`Tap to buy — it goes onto the next empty plot · ${slots.filter(x=>!x).length} free`)}</span></div>
    ${catBar(cats, curCat, list, key)}
    <div class="shop-scroll"><div class="shop">${list.filter(it=>curCat==="all"||it.cat===curCat).sort((a,b)=>(itemOpen(b)-itemOpen(a))||(a.tier-b.tier)).map(it=>{ const open=itemOpen(it), can=open&&(free||state.coins>=it.cost)&&!full, have=sea?ownedSea(it.id):owned(it.id), nm=sea?it.zh:it.name;
      return `<div class="item ${can?"":"off"} ${open?"":"lockd"}" role="button" tabindex="0" data-buy="${it.id}" aria-disabled="${!can}">${sea?seaThumb(it.id):thumbOf(it.id)}<b>${nm}</b><span class="en">${it.en}</span>${have?`<span class="own">${T(`已有 ×${have}`,`own ×${have}`)}</span>`:""}${open?`<span class="price"><span class="coin sm" aria-hidden="true"></span>${it.cost}</span>`:`<span class="price lockp">${ICON("ic-lock")} ${tierLabel(it.tier)} 解锁<span class=ui-en>Unlocks at ${tierLabel(it.tier)}</span></span>`}</div>`; }).join("")}</div></div>`);
  view.querySelectorAll("[data-"+key+"]").forEach(b=>b.onclick=()=>{ const cc=view.querySelector(".cats")?.scrollLeft||0; if(sea) seaCat=b.dataset.sc; else decorCat=b.dataset.dc; homeView(); const cs=document.querySelector("#bView .cats"); if(cs) cs.scrollLeft=cc; });
  fillThumbs(view);
  view.querySelectorAll("[data-buy]").forEach(el=>{ el.onclick=()=>{ const id=el.dataset.buy, it=list.find(x=>x.id===id);
      if(!itemOpen(it)){ toast(`到 ${tierLabel(it.tier)} 岛就能解锁「${sea?it.zh:it.name}」`,`Unlocks when you reach ${tierLabel(it.tier)}`); return; }
      if(!free&&state.coins<it.cost){ toast("椰子币不够","Not enough coins"); return; }
      if(sea){ const l=state.farm[HOME_I]||(state.farm[HOME_I]=[]); if(l.length>=farmCap()){ toast("海里住满了：升级我的岛，或到「我的」放生一只。","The sea is full — level up, or release one in Mine."); return; }
        if(!free) state.coins-=it.cost; l.push(id); save(true); updateCoins(); syncBuildCoins(); render3DFarm(HOME_I); speak(it.zh); toast(`养了一只${it.zh}！`,`You now have a ${it.en}!`); }
      else { const sl=buildsOf(HOME_I); const k=(selPlot!=null&&!sl[selPlot])?selPlot:nextEmptyPlot(sl); if(k<0){ toast("空地满了：升级我的岛，或到「我的」拆除一件。","All plots are full — level up, or remove one in Mine."); return; } if(!placeItem(k,id)) return; selPlot=null; }
      homeView(); updateHomeBar(); }; el.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); el.click(); } }; }); }
/* --- mine: what I have already --- */
function mineView(view){
  const sea=homeSub==="sea";
  if(sea){ const list=state.farm[HOME_I]||[];
    setHTML(view, `${subChips()}<div class="selbar"><span class="stxt">${T(`我的海洋生物 ${list.length}/${farmCap()} · 喂饲料让它们长大`,`My sea creatures ${list.length}/${farmCap()} — feed them to help them grow`)}</span></div>${list.length?`<div class="petgrid">${petCardsHTML()}</div>`:`<div class="result"><p style="margin:0">${T("海里还没有生物，去「商店」看看吧。","No creatures yet — visit the Shop.")}</p><div class="row" style="justify-content:center"><button class="btn" type="button" id="goShop">${T("去商店","Go to Shop")}</button></div></div>`}`);
    const gs2=document.getElementById("goShop"); if(gs2) gs2.onclick=()=>{ homeTab="shop"; homeSub="sea"; homeBody(document.getElementById("pBody")); };
    const g=view.querySelector(".petgrid"); if(g){ bindPets(g); fillThumbs(g); rubify(g); } return; }
  const slots=buildsOf(HOME_I), free=state.teacher;
  const plotHTML=slots.map((id,k)=>{ const it=id&&BUILD.find(x=>x.id===id), sel=selPlot===k;
    return `<button class="pcard ${it?"on":""} ${sel?"sel":""}" type="button" data-plot="${k}" aria-pressed="${sel}"><span class="pno">${k+1}</span>${it?`<span class="prm" data-rmplot="${k}" role="button" tabindex="0" title="拆除 Remove" aria-label="拆除 ${k+1} 号">×</span>${dlv(k)>1?`<span class="lvb l${dlv(k)}">Lv.${dlv(k)}</span>`:""}${thumbOf(id)}<b>${it.name}</b>`:'<span class="ph">＋ 空地<span class=ui-en>Empty</span></span>'}</button>`; }).join("");
  const it0=selPlot!=null&&slots[selPlot]&&BUILD.find(x=>x.id===slots[selPlot]);
  const bar=it0?T(`已选 ${selPlot+1} 号（${it0.name}）· 点另一块空地可移动或交换`,`Plot ${selPlot+1} (${it0.en}) selected — tap another plot to move or swap`):selPlot!=null?T(`已选 ${selPlot+1} 号空地 · 到「商店」买的东西会先放这里`,`Empty plot ${selPlot+1} — the next thing you buy goes here`):T(`摆设 ${slots.filter(Boolean).length}/${slots.length} · 点一块地可以选中，再点另一块可以移动或交换`,`Decor ${slots.filter(Boolean).length}/${slots.length} — tap a plot, then another to move or swap`);
  setHTML(view, `${subChips()}<div class="plot-grid" aria-label="空地 Plots">${plotHTML}</div><div class="selbar"><span class="stxt">${bar}</span>${it0?`${dlv(selPlot)<3?`<button class="btn" type="button" id="upSel">⬆ Lv.${dlv(selPlot)+1} · ${upCost(it0,dlv(selPlot))}</button>`:`<span class="maxlv">Lv.3 ✨</span>`}<button class="btn ghost" type="button" id="rmSel">拆除${free?"":` +${Math.floor(it0.cost/2)}`}</button>`:`<button class="btn ghost" type="button" id="goShop2">${T("去商店","Shop")}</button>`}</div>`);
  fillThumbs(view);
  view.querySelectorAll("[data-rmplot]").forEach(el=>el.addEventListener("click",e=>{ e.stopPropagation(); const k=+el.dataset.rmplot; removePlot(k); selPlot=k; homeView(); updateHomeBar(); }));
  view.querySelectorAll("[data-plot]").forEach(el=>el.addEventListener("click",()=>{ const k=+el.dataset.plot;
    if(selPlot!=null&&selPlot!==k&&slots[selPlot]){ moveItem(selPlot,k); selPlot=k; } else selPlot=(selPlot===k)?null:k; homeView(); }));
  const up=document.getElementById("upSel"); if(up) up.onclick=()=>{ if(upgradeAt(selPlot)){ homeView(); updateHomeBar(); } };
  const rm=document.getElementById("rmSel"); if(rm) rm.onclick=()=>{ const k=selPlot; removePlot(k); selPlot=k; homeView(); updateHomeBar(); };
  const gb=document.getElementById("goShop2"); if(gb) gb.onclick=()=>{ homeTab="shop"; homeBody(document.getElementById("pBody")); }; }
function petCardsHTML(){ const keys=petKeys(), list=state.farm[HOME_I]||[];
  return keys.map((k,i)=>{ const id=list[i], c=SEA.find(x=>x.id===id), p=pets()[k]||{n:"",x:0,f:0}, lv=petLv(p.x), nx=PETLV[lv], pct=nx?Math.round((p.x-PETLV[lv-1])/(nx-PETLV[lv-1])*100):100, sad=p.f&&dayNo()-p.f>=3;
    return `<div class="pet ${sad?"sad":""}" data-k="${esc(k)}"><div class="ptop">${seaThumb(id)}<div class="pn"><b data-nopy>${esc(p.n||c.zh)}</b><small>${esc(c.zh)} · Lv.${lv}${lv>=5?" ✨":""}</small></div></div>
      <div class="px"><i style="width:${pct}%"></i></div><div class="pbtn"><button class="btn sm" type="button" data-feed="${esc(k)}">🐟 ${T("喂","Feed")}</button><button class="btn sm ghost" type="button" data-name="${esc(k)}" aria-label="取名">✎</button><button class="btn sm ghost" type="button" data-rel="${esc(k)}" aria-label="放生">×</button></div>${sad?`<small class="miss">💭 ${T("想你了","Misses you")}</small>`:""}</div>`; }).join(""); }
function bindPets(root){
  root.querySelectorAll("[data-feed]").forEach(b=>b.onclick=()=>feedPet(b.dataset.feed));
  root.querySelectorAll("[data-name]").forEach(b=>b.onclick=()=>{ const k=b.dataset.name, card=b.closest(".pet"), p=petOf(k); const pn=card.querySelector(".pn");
    pn.innerHTML=`<input class="petin" maxlength="12" value="${esc(p.n)}" placeholder="取个名字" aria-label="名字" data-nopy>`; const inp=pn.querySelector("input"); inp.focus(); const done=()=>renamePet(k, inp.value); inp.onblur=done; inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); inp.blur(); } }; });
  let armed=null; root.querySelectorAll("[data-rel]").forEach(b=>b.onclick=()=>{ if(armed!==b){ armed=b; b.textContent="确定？"; setTimeout(()=>{ if(armed===b){ armed=null; b.textContent="×"; } },2500); return; } releasePet(b.dataset.rel); }); }
/* the first harvest clock, and a welcome-back gift after a few days away */
const origOpen=window.openHome;
window.openHome=function(){ if(!state.hv) { state.hv=Date.now(); save(); }
  const last=state.homeSeen, today=todayStr(); if(last && last!==today){ const gap=Math.round((new Date(today)-new Date(last))/864e5); if(gap>=3 && !state.teacher){ state.feed=feedN()+2; save(); setTimeout(()=>toast("欢迎回来！你的小生物想你了，送你 2 份饲料。","Welcome back! Your creatures missed you — here are 2 feed."),1200); } }
  state.homeSeen=today; save(); origOpen.apply(this,arguments); };
/* feed comes from learning */
{ const g=window.gameDone; window.gameDone=function(){ const r=g.apply(this,arguments); try{ addFeed(1); }catch(e){} return r; };
  const q=window.renderResult; window.renderResult=function(){ const r=q.apply(this,arguments); try{ if(quiz&&!quiz.review&&quiz.score/quiz.qs.length>=.6) addFeed(2); }catch(e){} return r; };
  const pc=window.progressSummary; if(typeof pc==="function") window.progressSummary=function(){ const r=pc.apply(this,arguments); try{ r.hl=homeLevel(); r.hp=prosperity(); r.pl=Object.values(pets()).reduce((m,p)=>Math.max(m,petLv(p.x)),0); }catch(e){} return r; }; }
const origClose=window.closePanel;
window.closePanel=function(){ origClose.apply(this,arguments); panel.classList.remove("build-mode","home","peek","me-tab"); };
window.M1H={upgradeAt, dlv, tab:()=>homeTab, addFeed, feedPet, collect, harvestNow, petKeys, petLv, homeLevel};

/* ---------------------------------------------------------------- styles */
const css=document.createElement("style"); css.textContent=`
.lbl-home{background:linear-gradient(135deg,#fff4d6,#ffe0a8)!important;border-color:#c98a1b!important}
.drawer.build-mode[hidden],.drawer.home[hidden]{display:none!important}
@media (max-width:720px),(max-width:1100px) and (orientation:portrait){ .drawer.home.me-tab{height:min(54vh,450px)!important} .drawer.home.me-tab .homebar,.drawer.home.me-tab .homeres{display:none} }
.homebar{display:flex;align-items:center;gap:8px;font-size:13px;flex:none}
.homebar b{background:var(--red);color:var(--red-ink);border-radius:999px;padding:2px 10px}
.homebar .hb{flex:1;min-width:40px;height:8px;border-radius:6px;background:var(--panel-2);overflow:hidden}.homebar .hb i{display:block;height:100%;background:linear-gradient(90deg,#f2c14e,#e07a1f)}
.homebar .hn{color:var(--muted);font-size:12px}
.drawer.home .plot-grid{grid-template-columns:repeat(auto-fill,minmax(58px,1fr));max-height:min(32vh,200px);overflow-y:auto}
.drawer.home .pcard{min-height:50px}
.homeres{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;flex:none}
.homeres small{color:var(--muted)}
.petgrid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;align-content:start;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}.petgrid .pet{width:auto}
.item .own{font-size:11px;color:var(--ok);font-weight:700}.subtabs.two{flex:none}
.pet{flex:none;width:150px;border:1.5px solid var(--line);border-radius:12px;padding:6px;background:var(--panel);display:flex;flex-direction:column;gap:4px}
.pet.sad{border-style:dashed}.pet .ptop{display:flex;gap:6px;align-items:center;min-width:0}.pet .thumb{width:38px;height:38px;flex:none}
.pet .pn{min-width:0;display:flex;flex-direction:column}.pet .pn b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pet .pn small{color:var(--muted);font-size:11.5px}
.pet .px{height:6px;border-radius:4px;background:var(--panel-2);overflow:hidden}.pet .px i{display:block;height:100%;background:linear-gradient(90deg,#7bd389,#2c7a4b)}
.pet .pbtn{display:flex;gap:4px}.pet .pbtn .btn{padding:4px 8px;font-size:12.5px}.pet .pbtn .btn:first-child{flex:1}
.pet .miss{color:var(--muted);font-size:11px}.petin{width:100%;min-width:0;font-size:14px;padding:3px 6px;border:1.5px solid var(--line);border-radius:8px;background:var(--panel)}
.drawer.home .mysea{display:none}
.pcard{position:relative}.lvb{position:absolute;left:2px;bottom:2px;font-size:10px;font-weight:800;background:#e6b422;color:#4a3300;border-radius:6px;padding:0 4px;line-height:15px}.lvb.l3{background:linear-gradient(135deg,#ffe27a,#ffb800)}
.maxlv{font-weight:800;color:#b07a00;align-self:center;padding:0 6px}
`; document.head.appendChild(css);
})();
