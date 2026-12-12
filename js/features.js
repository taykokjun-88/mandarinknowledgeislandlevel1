"use strict";
/* features.js — extra learning features, loaded after the main script. It only uses the game's own globals.
   1. 今日 5 分钟  daily review with spaced repetition (a card is shown again after 1, 2, 4, 7, 14 days)
   2. 单词图鉴     word collection + badges
   3. 本岛任务     five small quests per island (extra coins; they never lock anything)
   4. Three extra games: 情景对话 (role-play chat), 听音挑战 (listening streak), 拼音打字 (pinyin typing)  */
(()=>{
const hz1 = w => String(w).split(" / ")[0];
const isHz = c => /[一-鿿]/.test(c);
const dayNo = s => { const [y,m,d]=(s||todayStr()).split("-").map(Number); return Math.floor(Date.UTC(y,m-1,d)/864e5); };
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;

/* ---------------------------------------------------------------- words */
let _W=null;
function allWords(){ if(_W) return _W; _W=[];
  ISLANDS.forEach((d,i)=>{ const seen=new Set(); (d.spots||[]).forEach(s=>(s.v||[]).forEach(([zh,py,en])=>{ const z=hz1(zh); if(seen.has(z)) return; seen.add(z); _W.push({i, zh:z, py:hz1(py), en, k:i+"|"+z}); })); });
  return _W; }
const wordsOf = i => allWords().filter(w=>w.i===i);
const openWords = () => allWords().filter(w=>isUnlocked(w.i));
const onlyHz = w => [...w.zh].every(isHz);

/* ---------------------------------------------------------------- spaced repetition (state.srs = {key:[box 0-5, due day]}) */
const GAP=[1,2,4,7,14], MAXSRS=360;
const srs = () => state.srs || (state.srs={});
function srsIntro(k){ const s=srs(); if(!s[k] && Object.keys(s).length<MAXSRS){ s[k]=[0,dayNo()]; save(); } }
function srsGrade(k,ok){ const s=srs(), t=dayNo(); let [b]=s[k]||[0];
  if(ok){ b=Math.min(5,b+1); s[k]=[b, t+GAP[Math.min(4,b-1)]]; } else { b=Math.max(0,b-1); s[k]=[b,t]; } }
const srsCount = () => Object.keys(srs()).length;
const srsMastered = () => Object.values(srs()).filter(v=>v[0]>=4).length;
const dueCount = () => { const s=srs(), t=dayNo(); return openWords().filter(w=>s[w.k]&&s[w.k][1]<=t).length; };
const reviewedToday = () => !!(state.rv && state.rv.d===todayStr());

function similar(w, pool, n, sameEn){ const c=pool.filter(x=>x.k!==w.k && x.zh!==w.zh && x.en!==w.en);
  const near=shuffle(c.filter(x=>[...x.zh].length===[...w.zh].length)), rest=shuffle(c.filter(x=>[...x.zh].length!==[...w.zh].length));
  const out=[], seen=new Set([w.zh,w.en]);
  for(const x of near.concat(rest)){ const key=sameEn?x.en:x.zh; if(seen.has(key)||seen.has(x.zh)||seen.has(x.en)) continue; seen.add(x.zh); seen.add(x.en); out.push(x); if(out.length>=n) break; }
  return out; }

function buildSession(){
  const pool=openWords(); if(pool.length<4) return null;
  const s=srs(), t=dayNo(), known=pool.filter(w=>s[w.k]);
  const due=known.filter(w=>s[w.k][1]<=t).sort((a,b)=>s[a.k][0]-s[b.k][0]||s[a.k][1]-s[b.k][1]);
  let items=due.slice(0,10);
  if(items.length<10){ const fresh=pool.filter(w=>!s[w.k]).sort((a,b)=>b.i-a.i); items=items.concat(fresh.slice(0,Math.min(4,10-items.length))); }
  if(items.length<10){ const have=new Set(items.map(w=>w.k)); const weak=known.filter(w=>!have.has(w.k)).sort((a,b)=>s[a.k][0]-s[b.k][0]||Math.random()-.5); items=items.concat(weak.slice(0,10-items.length)); }
  if(items.length<6){ const have=new Set(items.map(w=>w.k)); items=items.concat(shuffle(pool.filter(w=>!have.has(w.k))).slice(0,6-items.length)); }
  return items.map(w=>{ const b=s[w.k]?s[w.k][0]:0, type=b<=1?"en":b<=3?"ear":"back";
    const opts=shuffle([w].concat(similar(w,pool,3,type==="en"))); return {w, type, opts, again:false}; }); }

/* ---------------------------------------------------------------- side panel helper */
function openSideHTML(title, titleEn, sub, bodyHTML){
  stopGame(); panel.hidden=true; cur=-1;
  setHTML(side, `<div class="d-head"><button class="d-close" type="button" id="sClose" aria-label="关闭">${X_SVG}</button><div class="chip">${title}</div><h2 class="d-title">${T(title,titleEn)}</h2>${sub?`<p class="d-sub">${sub}</p>`:""}</div><div class="d-body" id="fxBody">${bodyHTML}</div>`);
  $("#sClose").onclick=()=>{ side.hidden=true; updateOffsetGoal(); chipTick(); };
  side.hidden=false; side.querySelector(".d-body").scrollTop=0; updateOffsetGoal(); }

/* ---------------------------------------------------------------- 今日 5 分钟 */
let R=null;
function openReview(){
  const items=buildSession();
  if(!items){ openSideHTML("今日 5 分钟","Daily 5 minutes","",`<p class="notice">${T("先去闯一座岛，认识几个词，再回来复习。","Visit an island and meet a few words first, then come back.")}</p>`); return; }
  R={items, k:0, ok:0, n:items.length, wrong:[], done:false, stat:{}};
  openSideHTML("今日 5 分钟","Daily 5 minutes",T("每个词隔几天再出现一次，记得更牢。","Each word returns after a few days so it sticks."),`<div id="rvBody"></div>`);
  rvRender(); }
function rvRender(){
  const body=$("#rvBody"); if(!body) return;
  if(R.k>=R.items.length) return rvFinish(body);
  const c=R.items[R.k], w=c.w, total=R.items.length;
  const dots=`<span class="dots">${R.items.map((_,j)=>`<i class="${j<R.k?(R.stat[j]?"ok":"no"):j===R.k?"cur":""}"></i>`).join("")}</span>`;
  let q="";
  if(c.type==="en") q=`<div class="rv-card"><button class="rv-say" type="button" data-say="${esc(w.zh)}" aria-label="播放">${SPK}</button><div class="rv-zh" data-nopy>${esc(w.zh)}</div><div class="rv-py">${esc(w.py)}</div></div><p class="sw-msg">${T("这个词是什么意思？","What does this word mean?")}</p>`;
  else if(c.type==="ear") q=`<div class="rv-card"><button class="rv-say big" type="button" data-say="${esc(w.zh)}" aria-label="播放">${SPK}</button></div><p class="sw-msg">${T("听一听，选出你听到的词。","Listen and pick the word you hear.")}</p>`;
  else q=`<div class="rv-card"><div class="rv-en">${esc(w.en)}</div></div><p class="sw-msg">${T("选出对应的中文。","Pick the Chinese word.")}</p>`;
  const label=o=> c.type==="en" ? `<span>${esc(o.en)}</span>` : `<span${c.type==="ear"?" data-nopy":""}>${esc(o.zh)}</span>`;
  setHTML(body, `<div class="q-top"><span>${T(`第 ${R.k+1} / ${total} 张`,`Card ${R.k+1}/${total}`)}</span>${dots}</div>${q}
    <div class="opts">${c.opts.map((o,j)=>`<button class="opt" type="button" data-j="${j}"><span class="k">${"ABCD"[j]}</span>${label(o)}</button>`).join("")}</div><div id="rvAfter"></div>`);
  if(c.type!=="back") speak(w.zh);
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>rvAnswer(+b.dataset.j)); }
function rvAnswer(j){
  const c=R.items[R.k]; if(c.done) return; c.done=true;
  const ok=c.opts[j].k===c.w.k, body=$("#rvBody");
  body.querySelectorAll(".opt").forEach((b,x)=>{ b.disabled=true; if(c.opts[x].k===c.w.k) b.classList.add("good"); else if(x===j) b.classList.add("bad"); });
  R.stat[R.k]=ok; if(ok) R.ok++;
  if(!c.again){ srsGrade(c.w.k, ok); if(!ok) R.wrong.push(c.w.k); }
  if(!ok && !c.again){ R.items.push({w:c.w, type:"en", opts:shuffle([c.w].concat(similar(c.w,openWords(),3,true))), again:true}); }
  speak(c.w.zh);
  setHTML($("#rvAfter"), `<div class="explain"><b style="color:var(--${ok?"ok":"bad"})">${ok?T("答对了！","Correct!"):T("再记一记。","Remember this one.")}</b><br><span data-nopy>${esc(c.w.zh)}</span> · ${esc(c.w.py)} · ${esc(c.w.en)}</div><div class="row" style="margin-top:10px"><button class="btn" type="button" id="rvNext">${T("下一张","Next")}</button></div>`);
  $("#rvNext").onclick=()=>{ R.k++; rvRender(); }; save(); }
function rvFinish(body){
  const first=!reviewedToday(); let streak=(state.rv&&state.rv.n)||0;
  if(first){ const y=state.rv&&state.rv.d===dayAdd(todayStr(),-1); streak=y?streak+1:1; state.rv={d:todayStr(), n:streak, best:Math.max(streak,(state.rv&&state.rv.best)||0), w:((state.rv&&state.rv.w)||0)+R.n}; save(true); earn(3,"今日复习"); FX.confetti&&FX.confetti(); }
  try{ if(window.M1H) M1H.addFeed(3); }catch(e){}
  const acc=Math.round(R.ok/Math.max(1,R.stat&&Object.keys(R.stat).length)*100);
  setHTML(body, `<div class="result"><div class="big">${T("今日复习完成！","Review done!")}</div><p style="margin:0">${T(`答对 ${R.ok} / ${Object.keys(R.stat).length}`,`${R.ok} of ${Object.keys(R.stat).length} correct`)}</p>
    <p style="margin:0;color:var(--muted)">${T(`连续复习 ${streak} 天`,`Review streak: ${streak} day(s)`)}${first&&!state.teacher?` · ${T("+3 椰子币","+3 coins")}`:""}</p>
    <p class="sw-msg" style="margin:0">${T(`已收集 ${srsCount()} 个词，记牢 ${srsMastered()} 个。`,`${srsCount()} words collected, ${srsMastered()} well learned.`)}</p>
    <div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost" type="button" id="rvAgain">${T("再来一轮","Another round")}</button><button class="btn" type="button" id="rvBook">${T("看单词图鉴","Word collection")}</button></div></div>`);
  $("#rvAgain").onclick=openReview; $("#rvBook").onclick=openCodex; chipTick(); }

/* ---------------------------------------------------------------- 单词图鉴 + badges */
const BADGES=[
  {id:"b1", e:"⭐", zh:"第一颗星", en:"First star", ok:()=>Object.values(state.stars).some(v=>v>0)},
  {id:"b2", e:"📘", zh:"连续复习 3 天", en:"3-day review streak", ok:()=>((state.rv&&state.rv.best)||0)>=3},
  {id:"b3", e:"🔤", zh:"收集 30 个词", en:"30 words collected", ok:()=>srsCount()>=30},
  {id:"b4", e:"🏝️", zh:"完成一座岛", en:"One island finished", ok:()=>ISLANDS.some((_,i)=>islandPct(i)===100)},
  {id:"b5", e:"🎭", zh:"完成情景对话", en:"Role-play finished", ok:()=>Object.values(state.games||{}).some(g=>g&&g.dlg)},
  {id:"b6", e:"👂", zh:"听音挑战 10 分", en:"Listening streak 10", ok:()=>Object.values(state.games||{}).some(g=>g&&(g.lsBest||0)>=10)},
  {id:"b7", e:"⌨️", zh:"拼音打字全对", en:"Perfect pinyin typing", ok:()=>Object.values(state.games||{}).some(g=>g&&g.pyBest>=10)},
  {id:"b8", e:"🗺️", zh:"一座岛的任务全部完成", en:"All quests on an island", ok:()=>Object.values(state.quest||{}).some(q=>q&&q.b)},
  {id:"b9", e:"🏆", zh:"15 颗星", en:"15 stars", ok:()=>Object.values(state.stars).reduce((a,b)=>a+b,0)>=15}];
const badgeHTML = () => `<div class="badges">${BADGES.map(b=>{ const on=b.ok(); return `<span class="bd ${on?"on":""}" title="${b.zh} ${b.en}"><i>${on?b.e:"🔒"}</i><b>${b.zh}</b><small>${b.en}</small></span>`; }).join("")}</div>`;
function openCodex(){
  const s=srs(), isls=ISLANDS.map((d,i)=>({d,i})).filter(x=>isUnlocked(x.i));
  const tot=openWords().length, got=openWords().filter(w=>s[w.k]).length;
  openSideHTML("单词图鉴","Word collection",T(`已收集 ${got} / ${tot}`,`${got} of ${tot} collected`),
    `<p class="sw-msg" style="text-align:left">${T("在「探索」里点词汇卡，或者做「今日 5 分钟」，就能收集单词。越常答对，星星越多。","Tap vocabulary cards in Explore or do the daily review to collect words. More correct answers = more stars.")}</p><div id="cxInfo" class="explain" hidden></div>`
    + isls.map(({d,i})=>{ const ws=wordsOf(i), n=ws.filter(w=>s[w.k]).length; return `<section class="spot"><h3 class="spot-h" style="margin:0">${d.no}「${d.name}」<span class="en">${n}/${ws.length}</span></h3><div class="cx">${ws.map(w=>{ const v=s[w.k], b=v?v[0]:-1; return `<button class="cxt ${v?"on":""} b${Math.max(0,b)}" type="button" data-k="${esc(w.k)}"><span class="z" data-nopy>${v?esc(w.zh):"？"}</span><span class="st">${v?"★".repeat(Math.min(3,Math.ceil(b/2)))+"☆".repeat(3-Math.min(3,Math.ceil(b/2))):""}</span></button>`; }).join("")}</div></section>`; }).join("")
    + `<section class="spot"><h3 class="spot-h" style="margin:0">${T("徽章","Badges")}</h3>${badgeHTML()}</section>`);
  side.querySelectorAll(".cxt").forEach(b=>b.onclick=()=>{ const w=allWords().find(x=>x.k===b.dataset.k), v=srs()[w.k]; if(!v){ srsIntro(w.k); b.classList.add("on"); b.querySelector(".z").textContent=w.zh; } speak(w.zh); const el=$("#cxInfo"); el.hidden=false; setHTML(el, `<b data-nopy>${esc(w.zh)}</b> · ${esc(w.py)} · ${esc(w.en)}`); }); }

/* ---------------------------------------------------------------- 本岛任务 */
const QUESTS=[
  {id:"l", zh:"学 5 个词", en:"Learn 5 words", ok:i=>qd(i).l.length>=5, pg:i=>Math.min(5,qd(i).l.length)+"/5"},
  {id:"g", zh:"玩一个游戏", en:"Play a game", ok:i=>gamesDone(i)>=1||["dlg","ls","py","tone","read","gest","dress"].some(k=>(state.games[i]||{})[k]), pg:()=>""},
  {id:"d", zh:"完成一段情景对话", en:"Finish a role-play chat", ok:i=>!!(state.games[i]||{}).dlg, pg:()=>""},
  {id:"q", zh:"闯关拿到 2 颗星", en:"Earn 2 stars in the quiz", ok:i=>starsOf(i)>=2, pg:i=>starsOf(i)+"/2"},
  {id:"w", zh:"写对一个汉字", en:"Write one character", ok:i=>((state.games[i]||{}).sw||[]).length>=1, pg:()=>""}];
function qd(i){ const q=state.quest||(state.quest={}); const o=q[i]||(q[i]={l:[],c:[],b:0}); return o; }
function questBaseline(){ if(state.quest) return; state.quest={}; ISLANDS.forEach((_,i)=>{ const o=qd(i); QUESTS.forEach(t=>{ if(t.id!=="l" && t.ok(i)) o.c.push(t.id); }); if(o.c.length>=5) o.b=1; }); save(); }
let qBusy=false, qTimer=0;
function questCheckSoon(){ clearTimeout(qTimer); qTimer=setTimeout(questCheck,350); }
function questCheck(){
  if(qBusy||state.teacher||!state.stars) return; qBusy=true;
  try{ questBaseline(); let msg=null;
    ISLANDS.forEach((d,i)=>{ if(!isUnlocked(i)) return; const o=qd(i);
      QUESTS.forEach(t=>{ if(!o.c.includes(t.id) && t.ok(i)){ o.c.push(t.id); earn(3,`任务：${t.zh}`); msg=1; } });
      if(!o.b && o.c.length>=QUESTS.length){ o.b=1; earn(10,`${d.no} 任务全部完成`); msg=1; } });
    if(msg) save(); }
  finally{ qBusy=false; } }
function questStrip(i){
  if(state.teacher||i<0) return ""; const o=qd(i), n=QUESTS.filter(t=>t.ok(i)).length;
  return `<section class="quest" aria-label="本岛任务"><div class="qh"><b>${T("本岛任务","Island quests")}</b><span class="qn">${n}/${QUESTS.length}</span></div><ul>${QUESTS.map(t=>{ const ok=t.ok(i); return `<li class="${ok?"ok":""}"><span class="ck">${ok?"✓":"○"}</span><span>${t.zh}<span class=ui-en>${t.en}</span></span><span class="pg">${t.pg(i)}</span></li>`; }).join("")}</ul><p class="qs">${T("每完成一项 +3 椰子币，全部完成再 +10。不会锁住任何岛屿。","+3 coins for each task, +10 when all are done. Nothing is locked by quests.")}${o.b?` ${T("✔ 已全部完成","✔ all done")}`:""}</p></section>`; }

/* ---------------------------------------------------------------- game: 情景对话 */
function dlgStart(body){
  let pool=islandDialogs(cur);
  if(pool.length<3) pool=ISLANDS.flatMap((_,i)=>isUnlocked(i)?islandDialogs(i):[]);
  const rounds=shuffle(pool).slice(0,6);
  if(rounds.length<3){ setHTML(body, `${BACK}<p class="notice">${T("这里还没有会话，先去别的岛看看。","No dialogues here yet — visit another island first.")}</p>`); bindBack(body); return; }
  const allB=Array.from(new Set(pool.map(x=>x.B)));
  gs={k:0, score:0, items:rounds.map(d=>({d, opts:shuffle([d.B].concat(pickN(allB.filter(b=>b!==d.B),2)))}))};
  dlgRender(body); }
function dlgRender(body){
  if(gs.k>=gs.items.length) return dlgEnd(body);
  const it=gs.items[gs.k], d=it.d, n=gs.items.length;
  setHTML(body, `${BACK}<div class="q-top"><span>${T(`情景对话 · 第 ${gs.k+1} / ${n} 句`,`Role-play ${gs.k+1}/${n}`)}</span><span class="dots">${gs.items.map((_,j)=>`<i class="${j<gs.k?"ok":j===gs.k?"cur":""}"></i>`).join("")}</span></div>
    <div class="chat"><div class="cb npc"><span class="av">🧑‍🍳</span><div class="bt"><button class="play sm" type="button" data-say="${esc(d.A)}">▶</button> <span>${esc(d.A)}</span><small class="cen">${esc(d.Ae)}</small></div></div><div id="chMe"></div></div>
    <p class="sw-msg">${T("选出最合适的回答。","Pick the best reply.")}</p>
    <div class="opts">${it.opts.map((o,j)=>`<button class="opt" type="button" data-j="${j}"><span class="k">${"ABCD"[j]}</span><span>${esc(o)}</span></button>`).join("")}</div><div id="chAfter"></div>`);
  bindBack(body); speak(d.A);
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(it.done) return; it.done=true; const ok=it.opts[+b.dataset.j]===d.B;
    body.querySelectorAll(".opt").forEach((x,j)=>{ x.disabled=true; if(it.opts[j]===d.B) x.classList.add("good"); else if(x===b) x.classList.add("bad"); });
    if(ok) gs.score++; setHTML($("#chMe"), `<div class="cb me"><div class="bt"><span>${esc(it.opts[+b.dataset.j])}</span></div><span class="av">🙂</span></div>`);
    speak(d.B);
    setHTML($("#chAfter"), `<div class="explain"><b style="color:var(--${ok?"ok":"bad"})">${ok?T("很好！","Well done!"):T("再看看正确的回答：","Here is the better reply:")}</b><br><span data-nopy>${esc(d.B)}</span><br><small>${esc(d.Ae)} → ${esc(d.Be||"")}</small></div><div class="row" style="margin-top:10px"><button class="btn" type="button" id="chNext">${gs.k<n-1?T("下一句","Next"):T("完成","Finish")}</button></div>`);
    $("#chNext").onclick=()=>{ gs.k++; dlgRender(body); }; }); }
function dlgEnd(body){
  const n=gs.items.length, pass=gs.score>=Math.ceil(n*.66);
  if(pass) gameDone("dlg"); const first=pass;
  setHTML(body, `${BACK}<div class="result"><div class="big">${gs.score} / ${n}</div><p style="margin:0">${pass?T("聊得不错！","Nice chatting!"):T("再聊一次，会更好。","Chat once more — you'll do better.")}</p><div class="row" style="justify-content:center;margin-top:8px"><button class="btn" type="button" id="chAgain">${T("再玩一次","Play again")}</button></div></div>`);
  bindBack(body); $("#chAgain").onclick=()=>dlgStart(body); if(pass) FX.confetti&&FX.confetti(); }

/* ---------------------------------------------------------------- game: 听音挑战 */
function lsPool(){ return openWords().filter(w=>w.i<=cur&&onlyHz(w)&&[...w.zh].length<=4); }
function lsStart(body){
  const pool=lsPool(); if(pool.length<6){ setHTML(body, `${BACK}<p class="notice">${T("词还不够，先去探索一下。","Not enough words yet — explore first.")}</p>`); bindBack(body); return; }
  gs={lives:3, score:0, streak:0, pool, last:[], timers:[], limit:8};
  lsRound(body); }
function lsRound(body){
  if(!gs||game!=="ls") return;
  if(gs.lives<=0||gs.score>=15) return lsEnd(body);
  const pick=shuffle(gs.pool.filter(w=>!gs.last.includes(w.k)))[0]||shuffle(gs.pool)[0]; gs.last=[pick.k].concat(gs.last).slice(0,4);
  const opts=shuffle([pick].concat(similar(pick,gs.pool,3,false))); gs.cur={w:pick, opts, t:gs.limit, done:false};
  setHTML(body, `${BACK}<div class="q-top"><span>${T("听音挑战","Listening streak")} · ${"❤️".repeat(gs.lives)}${"🖤".repeat(3-gs.lives)}</span><span>${T(`得分 ${gs.score} / 15`,`Score ${gs.score}/15`)}</span></div>
    <div class="ls-bar"><i id="lsBar"></i></div><div class="rv-card"><button class="rv-say big" type="button" data-say="${esc(pick.zh)}" aria-label="播放">${SPK}</button></div>
    <p class="sw-msg">${T("听一听，快选出你听到的词！","Listen — quick, pick the word you hear!")}</p>
    <div class="opts">${opts.map((o,j)=>`<button class="opt" type="button" data-j="${j}"><span class="k">${"ABCD"[j]}</span><span data-nopy>${esc(o.zh)}</span></button>`).join("")}</div><div id="lsMsg"></div>`);
  bindBack(body); speak(pick.zh);
  const bar=$("#lsBar"), t0=Date.now(), limit=gs.cur.t*1000;
  const iv=setInterval(()=>{ if(!gs||!gs.cur||gs.cur.done||game!=="ls"){ clearInterval(iv); return; } const left=1-(Date.now()-t0)/limit; if(bar) bar.style.width=Math.max(0,left*100)+"%"; if(left<=0){ clearInterval(iv); lsAnswer(body,-1); } },100); gs.timers.push(iv);
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>lsAnswer(body,+b.dataset.j)); }
function lsAnswer(body,j){
  const c=gs&&gs.cur; if(!c||c.done) return; c.done=true;
  const ok=j>=0&&c.opts[j].k===c.w.k;
  body.querySelectorAll(".opt").forEach((b,x)=>{ b.disabled=true; if(c.opts[x].k===c.w.k) b.classList.add("good"); else if(x===j) b.classList.add("bad"); });
  if(ok){ gs.score++; gs.streak++; gs.limit=Math.max(4.5,gs.limit-.25); } else { gs.lives--; gs.streak=0; }
  setHTML($("#lsMsg"), `<div class="explain"><b style="color:var(--${ok?"ok":"bad"})">${ok?T("对！","Yes!"):j<0?T("时间到。","Time's up."):T("不对。","Not quite.")}</b> <span data-nopy>${esc(c.w.zh)}</span> · ${esc(c.w.py)} · ${esc(c.w.en)}</div>`);
  gs.timers.push(setTimeout(()=>lsRound(body), ok?650:1400)); }
function lsEnd(body){
  const sc=gs.score, g=gst(cur), best=Math.max(sc,g.lsBest||0); const pass=sc>=8;
  if(pass) gameDone("ls",{lsBest:best}); else { g.lsBest=best; save(); }
  setHTML(body, `${BACK}<div class="result"><div class="big">${sc} / 15</div><p style="margin:0">${pass?T("耳朵很灵！","Sharp ears!"):T("至少答对 8 个才算过关，再试一次。","You need 8 right to pass — try again.")}</p><p class="sw-msg" style="margin:0">${T(`最高 ${best} 分`,`Best: ${best}`)}</p><div class="row" style="justify-content:center;margin-top:8px"><button class="btn" type="button" id="lsAgain">${T("再玩一次","Play again")}</button></div></div>`);
  bindBack(body); $("#lsAgain").onclick=()=>lsStart(body); if(pass) FX.confetti&&FX.confetti(); }

/* ---------------------------------------------------------------- game: 拼音打字 */
const TM={}; "āáǎà".split("").forEach((c,k)=>TM[c]=["a",k+1]); "ēéěè".split("").forEach((c,k)=>TM[c]=["e",k+1]); "īíǐì".split("").forEach((c,k)=>TM[c]=["i",k+1]); "ōóǒò".split("").forEach((c,k)=>TM[c]=["o",k+1]); "ūúǔù".split("").forEach((c,k)=>TM[c]=["u",k+1]); "ǖǘǚǜ".split("").forEach((c,k)=>TM[c]=["v",k+1]);
const SYL=new Set(); { const I=["","b","p","m","f","d","t","n","l","g","k","h","j","q","x","zh","ch","sh","r","z","c","s","y","w"], F=["a","o","e","ai","ei","ao","ou","an","en","ang","eng","ong","er","i","ia","ie","iao","iu","ian","in","iang","ing","iong","u","ua","uo","uai","ui","uan","un","uang","ueng","ue","v","ve","van","vn"]; I.forEach(a=>F.forEach(f=>SYL.add(a+f))); }
function pySplit(L,n){ const memo={}; const go=(p,k)=>{ if(p===L.length) return k===0?[]:null; if(k===0) return null; const key=p+","+k; if(key in memo) return memo[key]; let r=null; for(let e=Math.min(L.length,p+6); e>p; e--){ if(SYL.has(L.slice(p,e))){ const rest=go(e,k-1); if(rest){ r=[[p,e]].concat(rest); break; } } } return memo[key]=r; }; return go(0,n); }
function pyNorm(str){ let L=""; const marks={}; let toned=false;
  for(const c of [...String(str).toLowerCase().normalize("NFC")]){ if(TM[c]){ L+=TM[c][0]; marks[L.length-1]=TM[c][1]; toned=true; } else if(c==="ü") L+="v"; else if(/[a-z]/.test(c)) L+=c; else if(/[0-5]/.test(c)&&L.length){ marks[L.length-1]=c==="0"?5:+c; toned=true; } }
  return {L,marks,toned}; }
function pySyls(str,n){ const o=pyNorm(str), sp=pySplit(o.L,n); if(!sp) return null;
  return {o, sy:sp.map(([s,e])=>{ let t=5; for(let p=s;p<e;p++) if(o.marks[p]) t=o.marks[p]; return {l:o.L.slice(s,e), t}; })}; }
function pyCheck(word, input){
  const n=[...word.zh].length, exp=pySyls(word.py,n), got=pySyls(input,n);
  if(!got) return "bad"; if(got.sy.some((s,i)=>s.l!==exp.sy[i].l)) return "bad";
  if(!got.o.toned && exp.sy.some(s=>s.t!==5)) return "notone";
  return got.sy.every((s,i)=>s.t===exp.sy[i].t)?"ok":"tone"; }
function pyPool(){ return openWords().filter(w=>w.i<=cur&&onlyHz(w)&&[...w.zh].length<=4&&pySyls(w.py,[...w.zh].length)); }
function pyStart(body){
  const pool=pyPool(); if(pool.length<6){ setHTML(body, `${BACK}<p class="notice">${T("词还不够，先去探索一下。","Not enough words yet — explore first.")}</p>`); bindBack(body); return; }
  const mine=pool.filter(w=>w.i===cur), items=shuffle(mine.length>=10?mine:pool).slice(0,10);
  gs={k:0, ok:0, items, timers:[]}; pyRender(body); }
function pyRender(body){
  if(gs.k>=gs.items.length) return pyEnd(body);
  const w=gs.items[gs.k], n=gs.items.length;
  setHTML(body, `${BACK}<div class="q-top"><span>${T(`拼音打字 · 第 ${gs.k+1} / ${n} 个`,`Pinyin typing ${gs.k+1}/${n}`)}</span><span class="dots">${gs.items.map((_,j)=>`<i class="${j<gs.k?(gs.res&&gs.res[j]?"ok":"no"):j===gs.k?"cur":""}"></i>`).join("")}</span></div>
    <div class="rv-card"><button class="rv-say" type="button" data-say="${esc(w.zh)}" aria-label="播放">${SPK}</button><div class="rv-zh" data-nopy>${esc(w.zh)}</div><div class="rv-en">${esc(w.en)}</div></div>
    <p class="sw-msg">${T("打出拼音和声调。可以写 jīròu，也可以写 ji1rou4（1–4 = 一二三四声，轻声写 0）。","Type the pinyin with tones: jīròu or ji1rou4 (1–4 = tones, 0 = neutral).")}</p>
    <div class="row"><input id="pyIn" class="pyin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" aria-label="pinyin" data-nopy><button class="btn" type="button" id="pyGo">${T("检查","Check")}</button></div>
    <div class="row tones">${[["1","ˉ"],["2","ˊ"],["3","ˇ"],["4","ˋ"],["0","·"]].map(([d,m])=>`<button class="btn ghost sm" type="button" data-d="${d}">${m} ${d}</button>`).join("")}</div><div id="pyMsg"></div>`);
  bindBack(body); const inp=$("#pyIn"); inp.focus({preventScroll:true});
  body.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ inp.value+=b.dataset.d; inp.focus({preventScroll:true}); });
  const go=()=>{ if(gs.items[gs.k].done) return; const v=inp.value.trim(); if(!v) return; const r=pyCheck(w,v), it=gs.items[gs.k]; it.done=true; gs.res=gs.res||[]; gs.res[gs.k]=r==="ok"; if(r==="ok") gs.ok++;
    speak(w.zh); inp.disabled=true; $("#pyGo").disabled=true;
    const msg=r==="ok"?T("完全正确！","Perfect!"):r==="tone"?T("字母对了，声调不对。","Letters right, tones wrong."):r==="notone"?T("字母对了，还要标声调。","Letters right — add the tones."):T("拼音不对。","Not quite.");
    setHTML($("#pyMsg"), `<div class="explain"><b style="color:var(--${r==="ok"?"ok":"bad"})">${msg}</b><br>${T("答案：","Answer:")} <b>${esc(w.py)}</b></div><div class="row" style="margin-top:10px"><button class="btn" type="button" id="pyNext">${gs.k<n-1?T("下一个","Next"):T("完成","Finish")}</button></div>`);
    $("#pyNext").onclick=()=>{ gs.k++; pyRender(body); }; };
  $("#pyGo").onclick=go; inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); const nx=$("#pyNext"); if(nx) nx.click(); else go(); } }; }
function pyEnd(body){
  const n=gs.items.length, pass=gs.ok>=7, g=gst(cur), best=Math.max(gs.ok,g.pyBest||0);
  if(pass) gameDone("py",{pyBest:best}); else { g.pyBest=best; save(); }
  setHTML(body, `${BACK}<div class="result"><div class="big">${gs.ok} / ${n}</div><p style="margin:0">${pass?T("拼音很准！","Accurate pinyin!"):T("答对 7 个才算过关，再试一次。","You need 7 right to pass — try again.")}</p><div class="row" style="justify-content:center;margin-top:8px"><button class="btn" type="button" id="pyAgain">${T("再玩一次","Play again")}</button></div></div>`);
  bindBack(body); $("#pyAgain").onclick=()=>pyStart(body); if(pass) FX.confetti&&FX.confetti(); }

/* ---------------------------------------------------------------- hooks into the main game */
const wrap=(name,fn)=>{ const o=window[name]; if(typeof o!=="function") return; window[name]=function(...a){ const r=o.apply(this,a); try{ fn(r,...a); }catch(e){ if(window.__sendLog) window.__sendLog("error","features hook "+name+": "+e.message,String(e.stack||"").split("\n").slice(0,3).join("\n")); } return r; }; };
if(typeof GAMES!=="undefined"){
  GAMES.push({id:"dlg", name:"情景对话", en:"Role-play Chat", cv:"e:🎭", desc:"和当地人聊天，选出最合适的回答", descEn:"Chat with a local and pick the best reply"});
  GAMES.push({id:"ls", name:"听音挑战", en:"Listening Streak", cv:"e:👂", desc:"听发音选词，3 条命，越答越快", descEn:"Hear a word, pick it — 3 lives, faster each time"});
  GAMES.push({id:"py", name:"拼音打字", en:"Pinyin Typing", cv:"e:⌨️", desc:"看汉字，打出带声调的拼音", descEn:"See a word, type its pinyin with tones"}); }
window.XG={dlg:dlgStart, ls:lsStart, py:pyStart};
/* pre-generated audio clips: window.AUDIO_CLIPS = {"鸡肉":"audio/xxxx.mp3", ...}. speak() plays a clip when its text has one (clipOf ignores a final 。/！), otherwise the browser voice.
   Every clip starts with about 150 ms of silence, so a sound output that is just waking up does not swallow the first consonant. */
window.AUDIO_CLIPS=window.AUDIO_CLIPS||{};
let clipEl=null;
window.playClip=(url,text)=>{ try{ if(hasTTS) speechSynthesis.cancel(); }catch(e){}
  clipEl=clipEl||new Audio(); clipEl.src=url;
  clipEl.onended=()=>Music.duck(false);
  const bad=()=>{ Music.duck(false); window.__clipBad&&window.__clipBad.add(url); speak(text); };
  clipEl.onerror=bad;   // clip missing → fall back to the browser voice
  // play() refused (e.g. no tap yet): use the browser voice this time but keep the clip. AbortError only means a newer clip replaced this one.
  Music.duck(true); const pr=clipEl.play(); if(pr&&pr.catch) pr.catch(e=>{ if(e&&e.name==="AbortError") return; Music.duck(false); window.__noClip=true; try{ speak(text); }finally{ window.__noClip=false; } });
  return true; };
window.M1X={openReview, openCodex, questCheck, pyCheck, allWords};
wrap("gameDone",()=>questCheckSoon());
wrap("renderResult",()=>questCheckSoon());
wrap("earn",()=>{ if(!qBusy) questCheckSoon(); });
{ const o=window.exploreHTML; if(typeof o==="function") window.exploreHTML=function(d){ let q=""; try{ q=questStrip(ISLANDS.indexOf(d)); }catch(e){} return q+o.call(this,d); }; }
{ const o=window.openSide; if(typeof o==="function") window.openSide=function(kind){ const r=o.apply(this,arguments); try{ if(kind==="me"&&!state.teacher){ const sum=side.querySelector(".sum"); if(sum){ const done=reviewedToday();
      sum.insertAdjacentHTML("afterend", `<section class="spot fx-me"><h3 class="spot-h" style="margin:0">${T("今日 5 分钟","Daily 5 minutes")}</h3><p class="sw-msg" style="text-align:left;margin:0">${done?T(`今天已经复习过了 ✓ 连续 ${(state.rv&&state.rv.n)||0} 天`,`Done today ✓ streak ${(state.rv&&state.rv.n)||0} day(s)`):T(`有 ${Math.max(dueCount(),0)} 个词该复习了，花 5 分钟就好。`,`${dueCount()} word(s) are due — it only takes 5 minutes.`)}</p><div class="row"><button class="btn" type="button" id="fxRv">${T(done?"再复习一轮":"开始复习",done?"Review again":"Start")}</button><button class="btn ghost" type="button" id="fxCx">${T("单词图鉴","Word collection")} ${srsCount()}</button></div>${badgeHTML()}</section>`);
      $("#fxRv").onclick=openReview; $("#fxCx").onclick=openCodex; } } }catch(e){} return r; }; }
{ const o=window.progressSummary; if(typeof o==="function") window.progressSummary=function(){ const r=o.apply(this,arguments); try{ r.rv=srsCount(); r.rm=srsMastered(); r.rs=(state.rv&&state.rv.n)||0; r.qd=Object.values(state.quest||{}).filter(q=>q&&q.b).length; r.xg=Object.values(state.games||{}).reduce((n,g)=>n+["dlg","ls","py","dress"].filter(k=>g&&g[k]).length,0); }catch(e){} return r; }; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest(".vocab .v[data-say]"); if(!b||cur<0||state.teacher) return;
  const z=hz1(b.dataset.say), w=wordsOf(cur).find(x=>x.zh===z); if(!w) return; const q=qd(cur); if(!q.l.includes(z)&&q.l.length<5){ q.l.push(z); save(); } srsIntro(w.k); questCheckSoon(); });

/* ---------------------------------------------------------------- the map chip */
const chip=document.createElement("button"); chip.id="dailyChip"; chip.type="button"; chip.hidden=true; document.body.appendChild(chip);
chip.onclick=openReview;
function chipTick(){
  try{ const wel=$("#welcome"), lg=$("#login"), busy=(wel&&!wel.hidden)||(lg&&!lg.hidden)||!panel.hidden||!side.hidden||document.body.classList.contains("voyage")||state.teacher||openWords().length<4;
    if(busy){ chip.hidden=true; return; }
    const done=reviewedToday(); chip.hidden=false; chip.classList.toggle("done",done);
    chip.innerHTML=done?`✓ ${T("今日复习完成","Review done")}${state.rv&&state.rv.n>1?` · ${state.rv.n}`:""}`:`📘 ${T("今日 5 分钟","Daily 5 min")}${dueCount()?` · ${dueCount()}`:""}`; rubify(chip);
  }catch(e){ chip.hidden=true; } }
setInterval(chipTick,1500); setTimeout(chipTick,600);

/* ---------------------------------------------------------------- styles */
const css=document.createElement("style"); css.textContent=`
.gcard .ecov{display:grid;place-items:center;width:100%;aspect-ratio:4/3;font-size:46px;border-radius:10px;margin-bottom:6px;background:linear-gradient(135deg,#f4e4b8,#f2b8b5);box-shadow:0 2px 6px rgba(60,40,20,.18)}
@media (min-width:600px){.gcard .ecov{aspect-ratio:16/10}}
#dailyChip{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom));z-index:30;border:1.5px solid var(--line);background:var(--glass);color:var(--ink);border-radius:999px;padding:9px 16px;font-weight:700;font-size:14px;box-shadow:var(--shadow);max-width:calc(100vw - 32px)}
#dailyChip.done{opacity:.8;font-weight:600}
.rv-card{display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px;border-radius:16px;background:var(--panel-2);margin:10px 0}
.rv-zh{font-size:44px;font-weight:700;line-height:1.3}.rv-py{color:var(--red);font-size:20px}.rv-en{font-size:26px;font-weight:700;text-align:center}
.rv-say{border:0;border-radius:50%;width:44px;height:44px;background:var(--red);color:var(--red-ink);display:grid;place-items:center}.rv-say.big{width:72px;height:72px}
.rv-say{position:relative}.rv-say .spk{position:static;width:58%;height:58%;filter:brightness(0) invert(1)}
.opt.good{border-color:var(--ok);background:var(--ok-soft)}.opt.bad{border-color:var(--bad);background:var(--bad-soft)}
.ls-bar{height:8px;border-radius:6px;background:var(--panel-2);overflow:hidden;margin:8px 0}.ls-bar i{display:block;height:100%;width:100%;background:var(--red);transition:width .1s linear}
.chat{display:flex;flex-direction:column;gap:8px;margin:10px 0}.cb{display:flex;gap:8px;align-items:flex-end}.cb.me{justify-content:flex-end}
.cb .av{font-size:28px}.cb .bt{max-width:82%;padding:10px 12px;border-radius:14px;background:var(--panel-2);font-size:18px}.cb.me .bt{background:var(--gold-soft)}
.cb .cen{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.pyin{flex:1;min-width:0;font-size:20px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--panel)}
.tones{margin-top:6px}
.quest{border:1.5px solid var(--line);background:var(--panel);border-radius:14px;padding:10px 12px;margin:6px 0 12px}
.quest .qh{display:flex;justify-content:space-between;align-items:center}.quest .qn{font-weight:700;color:var(--red)}
.quest ul{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:4px}.quest li{display:flex;gap:8px;align-items:baseline;font-size:14px}
.quest li .pg{margin-left:auto;color:var(--muted);font-variant-numeric:tabular-nums}.quest li.ok{color:var(--ok)}.quest li .ck{width:1.2em;text-align:center}
.quest .qs{margin:4px 0 0;font-size:12.5px;color:var(--muted)}
.cx{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin:8px 0}
.cxt{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;border:1.5px dashed var(--line);background:transparent;color:var(--muted)}
.cxt.on{border-style:solid;background:var(--panel);color:var(--ink)}.cxt .z{font-size:22px;font-weight:700}.cxt .st{font-size:11px;color:var(--gold);letter-spacing:1px;min-height:1em}
.badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin:8px 0}
.bd{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 4px;border-radius:12px;border:1.5px solid var(--line);opacity:.5;text-align:center}.bd.on{opacity:1;background:var(--gold-soft)}
.bd i{font-style:normal;font-size:24px}.bd b{font-size:12.5px}.bd small{font-size:11px;color:var(--muted)}
`; document.head.appendChild(css);
})();
