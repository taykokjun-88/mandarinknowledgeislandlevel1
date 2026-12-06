/* 分享我的岛 — a portrait card: island picture, the player's figure, a few stats. */
(function(){
const T = (zh,en) => `${zh}<span class=ui-en>${en}</span>`;
function islandShot(){
  if(typeof renderer==="undefined"||!renderer||typeof camera==="undefined"||!camera||typeof HOME==="undefined") return null;
  const p0=camera.position.clone(), q0=camera.quaternion.clone(), t0=controls.target.clone(), en=controls.enabled, v0=camera.view&&camera.view.enabled?Object.assign({},camera.view):null;
  camera.clearViewOffset();
  try{
    const tgt=new THREE.Vector3(HOME.pos[0],1.5,HOME.pos[1]), asp=camera.aspect, hf=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*Math.min(1,asp));
    const d=(HOME.r*1.25)/Math.tan(hf/2), dir=new THREE.Vector3(0,Math.sin(.78),Math.cos(.78));
    camera.position.copy(tgt).add(dir.multiplyScalar(d)); camera.lookAt(tgt); camera.updateMatrixWorld();
    renderer.render(scene,camera);
    const c=renderer.domElement, side=Math.min(c.width,c.height), o=document.createElement("canvas"); o.width=o.height=Math.min(900,side);
    o.getContext("2d").drawImage(c,(c.width-side)/2,(c.height-side)/2,side,side,0,0,o.width,o.height); return o;
  }catch(e){ return null; } finally{ if(v0) camera.setViewOffset(v0.fullWidth,v0.fullHeight,v0.offsetX,v0.offsetY,v0.width,v0.height); camera.position.copy(p0); camera.quaternion.copy(q0); controls.target.copy(t0); controls.enabled=en; camera.updateMatrixWorld(); } }
function rr(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
function build(){
  const W=1080,H=1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#8fd3f4"); g.addColorStop(.6,"#c9f0e0"); g.addColorStop(1,"#fff1c9"); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.textAlign="center"; x.fillStyle="#1d3b53"; x.font="800 64px sans-serif"; x.fillText(`${(state.nick||"我")}的岛`,W/2,100);
  x.font="500 30px sans-serif"; x.fillStyle="#3c6a86"; x.fillText("Mandarin 1 · 知识群岛",W/2,148);
  const shot=islandShot(); x.save(); rr(x,60,185,W-120,640,36); x.clip();
  if(shot) x.drawImage(shot,60,185-(W-120-640)/2,W-120,W-120); else { x.fillStyle="#7fc45a"; x.fillRect(60,185,W-120,640); } x.restore();
  x.lineWidth=10; x.strokeStyle="#fff"; rr(x,60,185,W-120,640,36); x.stroke();
  const sp=M1A.spec(), img=new Image(); const u=M1A.snapURL(sp,360,450,-.2);
  const stats=[]; const H1=window.M1H||{}, b=(state.build[9]||[]).filter(Boolean).length, f=(state.farm[9]||[]).length, l3=(state.dup||[]).filter((q,k)=>q&&q.l>=3&&(state.build[9]||[])[k]).length;
  stats.push(["🏝️","Lv."+(H1.homeLevel?H1.homeLevel():1)],["🪴",b+" 摆设"],["🐠",f+" 海洋生物"],["✨",l3+" 个 Lv.3"],["📖",Object.keys(state.srs||{}).length+" 个词"]);
  x.fillStyle="rgba(255,255,255,.85)"; rr(x,60,850,W-120,440,36); x.fill();
  stats.forEach((s,i)=>{ const yy=920+i*58; x.textAlign="left"; x.font="42px sans-serif"; x.fillStyle="#1d3b53"; x.fillText(s[0],470,yy); x.font="700 40px sans-serif"; x.fillText(s[1],540,yy); });
  x.textAlign="center"; x.font="700 31px sans-serif"; x.fillStyle="#1d3b53"; let say=""; try{ say=M1A.sentence(sp).zh; }catch(e){ }
  const s2=typeof say==="string"?say:""; if(s2){ const lines=[]; let cur=""; for(const ch of s2){ cur+=ch; if(cur.length>=19){ lines.push(cur); cur=""; } } if(cur) lines.push(cur); lines.slice(0,2).forEach((l,i)=>x.fillText(l,W/2,1240+i*40)); }
  x.font="500 26px sans-serif"; x.fillStyle="#5b7f95"; x.fillText("来我的岛玩吧！",W/2,1328);
  return new Promise(res=>{ if(!u){ res(cv); return; } img.onload=()=>{ x.drawImage(img,80,868,320,360); res(cv); }; img.onerror=()=>res(cv); img.src=u; }); }
async function open(){
  const cv=await build(), url=cv.toDataURL("image/png"); let d=document.getElementById("shareCard"); if(d) d.remove();
  d=document.createElement("div"); d.id="shareCard"; d.innerHTML=`<div class="sc-in"><img src="${url}" alt="我的岛"><div class="sc-row"><button class="btn" type="button" id="scSave">${T("保存图片","Save image")}</button><button class="btn" type="button" id="scShare" hidden>${T("分享","Share")}</button><button class="btn ghost" type="button" id="scClose">${T("关闭","Close")}</button></div></div>`;
  document.body.appendChild(d); const close=()=>d.remove(); d.querySelector("#scClose").onclick=close; d.onclick=e=>{ if(e.target===d) close(); };
  cv.toBlob(bl=>{ if(!bl) return; const file=new File([bl],"my-island.png",{type:"image/png"});
    d.querySelector("#scSave").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(bl); a.download="my-island.png"; document.body.appendChild(a); a.click(); a.remove(); };
    if(navigator.canShare&&navigator.canShare({files:[file]})){ const s=d.querySelector("#scShare"); s.hidden=false; s.onclick=()=>navigator.share({files:[file],title:"我的岛"}).catch(()=>{}); } }); }
window.M1S={open,build,islandShot};
const css=document.createElement("style"); css.textContent=`#shareCard{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}.sc-in{display:flex;flex-direction:column;gap:10px;align-items:center;max-height:100%}.sc-in img{max-height:78vh;max-width:100%;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.4)}.sc-row{display:flex;gap:8px}`;
document.head.appendChild(css);
// 📸 button in the avatar menu
const ov=window.avatarView; if(typeof ov==="function") window.avatarView=function(){ const r=ov.apply(this,arguments); try{ const box=document.querySelector(".avsay"); if(box&&!box.querySelector("#avShare")){ const b=document.createElement("button"); b.className="btn sm"; b.id="avShare"; b.type="button"; b.textContent="📸"; b.setAttribute("aria-label","分享我的岛"); b.style.right="56px"; b.onclick=open; box.appendChild(b); } }catch(e){} return r; };
})();
