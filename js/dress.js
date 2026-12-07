/* 听指令穿衣服 — hear a Chinese instruction, dress the figure to match.
   Uses the avatar's own renderer for the live preview (M1A.snapURL). */
(function(){
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;
const COL=[0,2,4,3,8,11];                         // 红 黄 蓝 绿 白 黑  (indices into M1A.COLORS)
const SETS=[                                       // outfit sets used by the game
  {id:"shirt",   top:["件","衬衫","shirt"],   bot:["条","裤子","trousers"]},
  {id:"tee",     top:["件","T恤","T-shirt"],  bot:["条","短裤","shorts"]},
  {id:"skirtset",top:["件","上衣","blouse"],  bot:["条","裙子","skirt"]},
  {id:"dress",   top:["条","连衣裙","dress"], bot:null}];
const cn=i=>M1A.COLORS[i][0], cen=i=>M1A.COLORS[i][1];
const ROUNDS=8, PASS=6;

function makeRound(n){
  const st=n<2?1:n<5?2:3, set=shuffle(SETS)[0], r={st,set,c1:shuffle(COL)[0]};
  if(st>=2&&set.bot) r.c2=shuffle(COL.filter(c=>c!==r.c1))[0];
  if(st===3){ const kind=["hat","shoes","glasses"][n%3]; r.extra=kind; r.c3=shuffle(COL)[0]; }
  r.zh=sayZh(r); r.en=sayEn(r); r.p=sayParts(r); return r; }
function sayZh(r){ let s=`请穿一${r.set.top[0]}${cn(r.c1)}的${r.set.top[1]}`; if(r.c2!=null) s+=`和一${r.set.bot[0]}${cn(r.c2)}的${r.set.bot[1]}`;
  if(r.extra==="hat") s+=`，再戴一顶${cn(r.c3)}的帽子`; if(r.extra==="shoes") s+=`，再穿一双${cn(r.c3)}的鞋`; if(r.extra==="glasses") s+="，再戴一副眼镜"; return s+"。"; }
function sayParts(r){ const p=[`请穿一${r.set.top[0]}${cn(r.c1)}的`,r.set.top[1]]; if(r.c2!=null) p.push(`和一${r.set.bot[0]}${cn(r.c2)}的`,r.set.bot[1]);
  if(r.extra==="hat") p.push(`再戴一顶${cn(r.c3)}的帽子`); if(r.extra==="shoes") p.push(`再穿一双${cn(r.c3)}的鞋`); if(r.extra==="glasses") p.push("再戴一副眼镜"); return p; }
function allParts(){ const S=new Set(); SETS.forEach(st=>{ COL.forEach(c=>{ S.add(`请穿一${st.top[0]}${cn(c)}的`); S.add(`再戴一顶${cn(c)}的帽子`); S.add(`再穿一双${cn(c)}的鞋`); if(st.bot) S.add(`和一${st.bot[0]}${cn(c)}的`); }); S.add(st.top[1]); if(st.bot) S.add(st.bot[1]); }); S.add("再戴一副眼镜"); return [...S]; }
function sayEn(r){ let s=`Wear a ${cen(r.c1)} ${r.set.top[2]}`; if(r.c2!=null) s+=` and ${cen(r.c2)} ${r.set.bot[2]}`;
  if(r.extra==="hat") s+=`, and put on a ${cen(r.c3)} cap`; if(r.extra==="shoes") s+=`, and ${cen(r.c3)} shoes`; if(r.extra==="glasses") s+=", and put on glasses"; return s+"."; }
function myBase(){ const a=Object.assign({},(M1A.spec?M1A.spec():{})); return {bd:a.bd||0,sk:a.sk!=null?a.sk:2,fc:a.fc||0,es:a.es||0,ec:a.ec||0,bw:a.bw||0,fk:a.fk||0,fw:a.fw||0,hs:a.hs||0,hc:a.hc||0}; }
function specOf(w){ const set=SETS.find(s=>s.id===w.set), sp=Object.assign({},gs.base,{ou:set.id,ob:"",oc:w.c1,oc2:w.c2!=null?w.c2:-1,shc:w.shoe!=null?w.shoe:-1,sht:0,ahc:w.hat!=null?w.hat:-1,ac:[]});
  if(w.hat!=null) sp.ac.push("cap"); if(w.glasses) sp.ac.push("glasses"); return sp; }
function check(r,w){ if(w.set!==r.set.id||w.c1!==r.c1) return false;
  if(r.c2!=null&&w.c2!==r.c2) return false;
  if(r.extra==="hat"?w.hat!==r.c3:w.hat!=null) return false;
  if(r.extra==="shoes"?w.shoe!==r.c3:w.shoe!=null) return false;
  if((r.extra==="glasses")!==!!w.glasses) return false; return true; }

function dressStart(body){
  if(!M1A||!M1A.snapURL||typeof isUnlocked==="function"&&!isUnlocked(7)){ setHTML(body,`${BACK}<p class="notice">${T("先去探索「衣」的那座岛，学会衣服的词再来玩。","Visit the clothes island and learn the words first.")}</p>`); bindBack(body); return; }
  gs={n:0,score:0,timers:[],base:myBase(),rounds:Array.from({length:ROUNDS},(_,i)=>makeRound(i))}; dressRound(body); }

function dressRound(body){
  if(!gs||game!=="dress") return; if(gs.n>=ROUNDS) return dressEnd(body);
  const r=gs.rounds[gs.n], w=gs.w={set:r.set.id,c1:COL[0],c2:r.c2!=null?COL[1]:null,hat:null,shoe:null,glasses:false}; gs.done=false;
  const sw=(key,list,cur)=>`<div class="dr-sw">${list.map(c=>`<button type="button" class="dr-c${c===cur?" on":""}" data-k="${key}" data-c="${c}" style="${c<0?"":"background:#"+M1A.COLORS[c][2].toString(16).padStart(6,"0")}" aria-label="${c<0?T("不要","None"):esc(cn(c))}"></button>`).join("")}</div>`;
  setHTML(body, `${BACK}<div class="q-top"><span>${T("听指令穿衣服","Dress by command")}</span><span>${T(`第 ${gs.n+1} / ${ROUNDS} 题 · 对 ${gs.score}`,`Round ${gs.n+1}/${ROUNDS} · ${gs.score} right`)}</span></div>
    <div class="dr-top"><img id="drImg" alt="" width="110" height="138"><div class="dr-cmd"><button class="rv-say big" type="button" id="drSay" aria-label="播放">${SPK}</button>
      <button class="btn ghost" type="button" id="drSub">${T("看字幕","Show text")}</button><div id="drTxt" class="explain" hidden></div></div></div>
    <div class="dr-pick"><b>${T("衣服","Outfit")}</b><div class="dr-sets">${SETS.map(s=>`<button type="button" class="opt dr-set${s.id===w.set?" on":""}" data-set="${s.id}"><span data-nopy>${esc(s.top[1])}${s.bot?"＋"+esc(s.bot[1]):""}</span></button>`).join("")}</div>
      <b>${T("上衣颜色","Top colour")}</b>${sw("c1",COL,w.c1)}
      <div id="drB"><b>${T("下装颜色","Bottom colour")}</b>${sw("c2",COL,w.c2)}</div>
      ${r.st===3?`<b>${T("帽子","Cap")}</b>${sw("hat",[-1].concat(COL),-1)}<b>${T("鞋子","Shoes")}</b>${sw("shoe",[-1].concat(COL),-1)}<b>${T("眼镜","Glasses")}</b><div class="dr-sets"><button type="button" class="opt dr-g" id="drG"><span>${T("戴眼镜","Wear glasses")}</span></button></div>`:""}</div>
    <div id="drMsg"></div><div class="row" style="justify-content:center;margin-top:6px"><button class="btn" type="button" id="drOk">${T("好了！","Done!")}</button></div>`);
  bindBack(body);
  const img=$("#drImg"), paint=()=>{ img.src=M1A.snapURL(specOf(w),220,275); const sp=gs.rounds[gs.n].set; $("#drB").hidden=!(gs.rounds[gs.n].c2!=null)||!SETS.find(s=>s.id===w.set).bot; };
  paint(); speakSeq(r.p,r.zh);
  $("#drSay").onclick=()=>speakSeq(r.p,r.zh);
  $("#drSub").onclick=()=>{ const t=$("#drTxt"); t.hidden=false; setHTML(t,`<span data-nopy>${esc(r.zh)}</span><br><small>${esc(r.en)}</small>`); };
  body.querySelectorAll(".dr-set").forEach(b=>b.onclick=()=>{ if(gs.done) return; w.set=b.dataset.set; body.querySelectorAll(".dr-set").forEach(x=>x.classList.toggle("on",x===b)); if(w.c2==null&&SETS.find(s=>s.id===w.set).bot) w.c2=COL[1]; paint(); });
  body.querySelectorAll(".dr-c").forEach(b=>b.onclick=()=>{ if(gs.done) return; const k=b.dataset.k, c=+b.dataset.c; w[k]=(c<0)?null:c; b.parentNode.querySelectorAll(".dr-c").forEach(x=>x.classList.toggle("on",x===b)); paint(); });
  const g=$("#drG"); if(g) g.onclick=()=>{ if(gs.done) return; w.glasses=!w.glasses; g.classList.toggle("on",w.glasses); paint(); };
  $("#drOk").onclick=()=>dressAnswer(body); }

function dressAnswer(body){
  if(gs.done) return; gs.done=true; const r=gs.rounds[gs.n], w=gs.w, ok=check(r,w); if(ok) gs.score++;
  setHTML($("#drMsg"), `<div class="explain"><b style="color:var(--${ok?"ok":"bad"})">${ok?T("对！","Yes!"):T("不对。","Not quite.")}</b> <span data-nopy>${esc(r.zh)}</span><br><small>${esc(r.en)}</small></div>`);
  $("#drOk").disabled=true; gs.n++; gs.timers.push(setTimeout(()=>dressRound(body), ok?1100:2400)); }

function dressEnd(body){
  const sc=gs.score, g=gst(cur), best=Math.max(sc,g.dressBest||0), pass=sc>=PASS;
  if(pass) gameDone("dress",{dressBest:best}); else { g.dressBest=best; save(); }
  setHTML(body, `${BACK}<div class="result"><div class="big">${sc} / ${ROUNDS}</div><p style="margin:0">${pass?T("小小造型师！","A fine stylist!"):T(`答对 ${PASS} 题才算过关，再听一听。`,`Get ${PASS} right to pass — listen again.`)}</p><p class="sw-msg" style="margin:0">${T(`最高 ${best} 题`,`Best: ${best}`)}</p><div class="row" style="justify-content:center;margin-top:8px"><button class="btn" type="button" id="drAgain">${T("再玩一次","Play again")}</button></div></div>`);
  bindBack(body); $("#drAgain").onclick=()=>dressStart(body); if(pass) FX.confetti&&FX.confetti(); }

if(!GAMES.find(x=>x.id==="dress")) GAMES.push({id:"dress",name:"听指令穿衣服",en:"Dress by Command",cv:"e:👗",desc:"听中文指令，给小人穿对衣服和颜色",descEn:"Hear the instruction and dress the figure correctly"});
window.M1D={allParts};
window.XG=Object.assign(window.XG||{},{dress:dressStart});

const css=document.createElement("style"); css.textContent=`.dr-top{display:flex;gap:10px;align-items:center;margin:6px 0}.dr-top img{border-radius:14px;background:var(--panel-2);flex:none}.dr-cmd{display:flex;flex-direction:column;gap:6px;align-items:flex-start;flex:1;min-width:0}
.dr-pick{display:flex;flex-direction:column;gap:5px;font-size:13px}.dr-sets{display:flex;flex-wrap:wrap;gap:6px}.dr-set,.dr-g{min-height:38px;padding:4px 10px}.dr-set.on,.dr-g.on{outline:2px solid var(--accent,#e0463c)}
.dr-sw{display:flex;gap:8px;flex-wrap:wrap}.dr-c{width:34px;height:34px;border-radius:50%;border:2px solid rgba(0,0,0,.2);padding:0}.dr-c.on{outline:3px solid var(--accent,#e0463c);outline-offset:1px}.dr-c[data-c="-1"]{background:repeating-linear-gradient(45deg,#fff,#fff 4px,#ddd 4px,#ddd 8px)!important}`;
document.head.appendChild(css);
})();
