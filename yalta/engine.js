/* =====================================================================
 * 「雅尔塔现场」完整版 · 引擎
 * 负责：存档、声音、场景（2.5D，可走动）、对话、笔记本／推断、章节流程、片头、标题
 * 第五幕的讲义、线索板、批注见 act5.js；第一到四幕的小游戏见 minis.js
 * ===================================================================== */
(function(){
"use strict";
const D = window.DATA;
const Y = window.Y = {};
const KEY = D.SAVE_KEY;
const FAST = /[?&]fast=1/.test(location.search);
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wait = ms => new Promise(r => setTimeout(r, FAST ? Math.min(ms, 20) : ms));
Object.assign(Y, { $, $$, esc, wait, FAST, D });

/* ---------- 存档 ---------- */
function fresh5(){ return { min:0, inv:[], newInv:0, tool:"fact",
  l1:{ marks:{}, order:[], errors:0, done:false }, l2:{ links:{}, bad:{}, done:false },
  note:{ sid:"", mode:"补充", target:"", ev:[], text:"", reason:"", pasted:false, stamped:false, t3score:0 },
  ending:null, dawnTold:false, midTold:false }; }
function fresh(){ return { ch:"pro", scene:"pro_class", px:null, flags:{}, nb:[], inf:{}, infWrong:0, seen:{}, newNb:0,
  done:{}, unlocked:["pro"], score:0, started:false, a5:fresh5() }; }
let S; try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){ S = null; }
const hadSave = !!(S && S.started);
S = Object.assign(fresh(), S || {}); S.a5 = Object.assign(fresh5(), S.a5 || {});
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
Object.defineProperty(Y, "S", { get: () => S });
Y.save = save;
let busy = false;
Object.defineProperty(Y, "busy", { get: () => busy, set: v => { busy = v; } });

/* ---------- 声音（WebAudio，程序合成，无外部文件） ---------- */
let AC = null, muted = false;
// 过场视频共用一个 <video>：玩家第一次点按时（片头/开始按钮）在手势里“解锁”它，之后过场可以带声音播放。
// 手机/浏览器若仍拒绝有声播放，退回静音自动播放。♪ 按钮同时管音效和过场声音。
let clipV = null, mediaUnlocked = false;
function clipVideo(){
  if (clipV) return clipV;
  const v = clipV = document.createElement("video");
  v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline",""); v.setAttribute("webkit-playsinline","");
  v.volume = 1;
  return v;
}
function unlockMedia(){
  if (mediaUnlocked) return; mediaUnlocked = true;
  ac();
  if (FAST) return;
  const v = clipVideo();
  if (v.getAttribute("src")) return;
  try { v.muted = muted; v.src = (window.DATA && DATA.ASSETS.unlock) || ""; const p = v.play(); if (p && p.then) p.then(() => { v.pause(); }).catch(() => {}); } catch(e){}
}
["pointerdown","touchend","click","keydown"].forEach(t => document.addEventListener(t, unlockMedia, { capture:true, passive:true }));
function applyMute(){ if (clipV) clipV.muted = muted; const iv = document.querySelector("#intro video"); if (iv && iv.dataset.user) iv.muted = muted; }
function ac(){ if (muted) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch(e){ return null; } return AC; }
function tone(f, d=.08, type="sine", v=.06, slide=0){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide), a.currentTime+d); g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d + .02); }
function noise(d=.15, f=1800, v=.08, q=1){ const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0); for (let i=0;i<n;i++) ch[i] = (Math.random()*2-1) * (1 - i/n); const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); g.gain.value = v; s.connect(fl).connect(g).connect(a.destination); s.start(); }
const sfx = {
  click(){ tone(660,.05,"triangle",.04); }, type(){ tone(1200+Math.random()*300,.015,"square",.008); },
  pick(){ tone(784,.09,"sine",.06); setTimeout(()=>tone(1175,.14,"sine",.05),80); },
  pen(){ noise(.22, 3200, .05, 2); }, page(){ noise(.35, 900, .09, .6); },
  stamp(){ tone(90,.25,"sine",.25,-40); noise(.12, 400, .2, .8); },
  snap(){ tone(300,.12,"sawtooth",.04,-150); },
  link(){ tone(523,.07,"triangle",.05); setTimeout(()=>tone(659,.1,"triangle",.05),60); },
  wrong(){ tone(220,.18,"triangle",.05,-60); },
  step(){ noise(.05, 500, .03, 1); }, key(){ tone(180+Math.random()*60,.03,"square",.03); noise(.03,2500,.04,2); },
  drawer(){ noise(.4, 300, .08, .7); }, ok(){ tone(523,.1); setTimeout(()=>tone(784,.18),90); }
};
Object.assign(Y, { sfx, tone, noise, ac });
Object.defineProperty(Y, "muted", { get: () => muted });

/* ---------- 美术探测：有图就用，没图用 CSS 占位（不需要改任何开关） ---------- */
const probeCache = {};
function probe(src){
  if (probeCache[src]) return probeCache[src];
  return probeCache[src] = new Promise(res => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = src; });
}
async function firstExisting(list){ for (const s of (list || [])){ if (await probe(s)) return s; } return null; }
Y.probe = probe; Y.firstExisting = firstExisting;

/* ---------- 剪影（人物立绘占位，SVG） ---------- */
function figure(kind, mode){
  const F = "#1a130d", R = "#e9c46a", st = `stroke="${R}" stroke-opacity=".55" stroke-width="1.5"`;
  if (kind === "back"){ // 背影：坐着的人从椅背后看
    return `<svg viewBox="0 0 100 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="50" cy="34" r="17" fill="${F}" ${st}/><path d="M18 92 C20 62 34 54 50 54 C66 54 80 62 82 92 Z" fill="${F}" ${st}/><rect x="14" y="80" width="72" height="88" rx="6" fill="#2b1d12" ${st}/><rect x="22" y="90" width="56" height="64" rx="4" fill="none" stroke="${R}" stroke-opacity=".25"/></svg>`;
  }
  let hat = "", acc = "", hair = "", lower = "";
  const coat = ["wei","klein","misha","zhou"].includes(kind);
  switch(kind){
    case "wei": hat = `<ellipse cx="50" cy="24" rx="24" ry="5" fill="${F}" ${st}/><path d="M36 24 Q38 8 50 8 Q62 8 64 24Z" fill="${F}" ${st}/>`; acc = `<rect x="66" y="96" width="14" height="20" rx="2" fill="#d8c8a0" opacity=".85"/>`; break;
    case "student": hair = `<path d="M33 30 Q35 14 50 14 Q66 14 67 30 Q60 22 50 23 Q40 22 33 30Z" fill="#0d0905"/>`; acc = `<path d="M38 56 L34 120" stroke="${R}" stroke-opacity=".35" stroke-width="3"/>`; break;
    case "chen": hair = `<path d="M33 28 Q36 14 50 14 Q64 14 67 28 Q58 20 50 21 Q42 20 33 28Z" fill="#0d0905"/>`; acc = `<circle cx="44" cy="34" r="5" fill="none" stroke="${R}" stroke-opacity=".8"/><circle cx="57" cy="34" r="5" fill="none" stroke="${R}" stroke-opacity=".8"/>`; break;
    case "klein": acc = `<circle cx="44" cy="34" r="4.5" fill="none" stroke="${R}" stroke-opacity=".8"/><circle cx="57" cy="34" r="4.5" fill="none" stroke="${R}" stroke-opacity=".8"/><path d="M50 56 L46 76 L50 86 L54 76Z" fill="${R}" opacity=".35"/><rect x="20" y="92" width="14" height="18" fill="#cfd6e0" opacity=".7"/>`; break;
    case "nina": hat = `<path d="M30 36 Q30 12 50 12 Q70 12 70 36 L74 46 Q62 40 50 41 Q38 40 26 46Z" fill="#5a2b20" ${st}/>`; acc = `<rect x="38" y="86" width="24" height="60" fill="#d8d0c0" opacity=".55"/>`; lower = "skirt"; break;
    case "misha": hat = `<path d="M30 30 Q30 12 50 12 Q70 12 70 30 L72 40 L66 40 L66 30 L34 30 L34 40 L28 40Z" fill="#3a2e22" ${st}/>`; acc = `<rect x="60" y="66" width="6" height="10" fill="#c9a96a" opacity=".6"/>`; break;
    case "dorothy": hair = `<circle cx="36" cy="26" r="8" fill="#0d0905"/><circle cx="50" cy="20" r="9" fill="#0d0905"/><circle cx="64" cy="26" r="8" fill="#0d0905"/>`; lower = "skirt"; break;
    case "gray": hair = `<circle cx="50" cy="14" r="8" fill="#0d0905"/><path d="M34 30 Q36 18 50 18 Q64 18 66 30Z" fill="#0d0905"/>`; acc = `<circle cx="44" cy="35" r="4.5" fill="none" stroke="${R}" stroke-opacity=".8"/><circle cx="57" cy="35" r="4.5" fill="none" stroke="${R}" stroke-opacity=".8"/>`; lower = "skirt"; break;
    case "zhou": hat = `<path d="M30 28 Q50 8 70 28 L74 31 L26 31Z" fill="#2b2016" ${st}/>`; acc = `<rect x="40" y="70" width="20" height="5" fill="${R}" opacity=".25"/>`; break;
    case "lin": hair = `<path d="M33 30 Q36 14 51 15 Q67 15 67 30 Q60 22 47 23 Q38 23 33 30Z" fill="#0d0905"/>`; acc = `<circle cx="44" cy="35" r="5" fill="none" stroke="${R}" stroke-opacity=".8"/><circle cx="57" cy="35" r="5" fill="none" stroke="${R}" stroke-opacity=".8"/>`; break;
  }
  const head = `<circle cx="50" cy="34" r="16" fill="${F}" ${st}/>`;
  const torso = coat
    ? `<path d="M26 66 C28 54 38 50 50 50 C62 50 72 54 74 66 L80 190 L20 190 Z" fill="${F}" ${st}/>`
    : `<path d="M28 66 C30 54 38 50 50 50 C62 50 70 54 72 66 L74 150 L26 150 Z" fill="${F}" ${st}/>`;
  const legs = lower === "skirt"
    ? `<path d="M28 140 L72 140 L80 205 L20 205Z" fill="${F}" ${st}/><rect x="36" y="205" width="9" height="44" fill="${F}"/><rect x="55" y="205" width="9" height="44" fill="${F}"/>`
    : `<rect x="33" y="${coat?186:146}" width="14" height="${coat?62:102}" fill="${F}" ${st}/><rect x="53" y="${coat?186:146}" width="14" height="${coat?62:102}" fill="${F}" ${st}/>`;
  const arms = `<path d="M27 66 L18 140" stroke="${F}" stroke-width="11" stroke-linecap="round"/><path d="M73 66 L82 140" stroke="${F}" stroke-width="11" stroke-linecap="round"/>`;
  const shoes = `<ellipse cx="40" cy="251" rx="10" ry="4" fill="#000"/><ellipse cx="60" cy="251" rx="10" ry="4" fill="#000"/>`;
  const vb = mode === "por" ? "14 2 72 92" : "0 0 100 256";
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${arms}${legs}${torso}${shoes}${head}${hair}${hat}${acc}</svg>`;
}
Y.figure = figure;

/* ---------- 人物立绘（PNG，有就用；领导人永远是背影剪影） ---------- */
// 头像：同一张 PNG 的头肩裁切（显示高度≈盒高 3.8 倍，按头部中心水平对齐）
function spritePor(el, k){
  const src = Y._sprites[k], meta = (D.ASSETS.spriteHead || {})[k] || [.5, .35];
  const bw = el.clientWidth || 72, bh = el.clientHeight || 86, ih = bh * 3.8, iw = ih * meta[1];
  el.style.backgroundImage = `url('${src}')`;
  el.style.backgroundSize = `${iw}px ${ih}px`;
  el.style.backgroundPosition = `${bw/2 - meta[0]*iw}px ${-bh*0.06}px`;
}
Y.spritePor = spritePor;

/* ---------- 提示 ---------- */
let toastT;
function toast(t){ const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(()=>el.classList.remove("show"), FAST ? 300 : 2400); }
Y.toast = toast;

/* ---------- 物品 / 笔记本卡 ---------- */
function itemText(id){
  if (D.NB[id]) return { kind:"笔记", t:D.NB[id].text, from:D.NB[id].src, title:D.NB[id].title };
  if (D.CLUES[id]) return { kind:"线索", t:D.CLUES[id].text, from:D.CLUES[id].from };
  if (D.EVIDENCE[id]) return { kind:"资料卡", t:D.EVIDENCE[id].text, from:D.EVIDENCE[id].src };
  if (D.TOOLS[id]) return { kind:"道具", t:D.TOOLS[id].text, from:"老周给的" };
  return { kind:"", t:id, from:"" };
}
Y.itemText = itemText;
async function give(ids, fromEl){
  const mo = $("#more"); if (mo) mo.style.visibility = "hidden"; // 卡片飞走期间对话框不接受“下一句”，别显示 ▼
  for (const id of ids){
    const isNB = !!D.NB[id];
    const list = isNB ? S.nb : S.a5.inv;
    if (list.includes(id)) continue;
    list.push(id); if (isNB) S.newNb++; else S.a5.newInv++; save();
    const it = itemText(id);
    const f = document.createElement("div"); f.className = "fly"; f.textContent = `${it.title || it.kind}｜${it.t}`;
    document.body.appendChild(f);
    const r = fromEl && fromEl.getBoundingClientRect ? fromEl.getBoundingClientRect() : { left: innerWidth/2 - 100, top: innerHeight/2, width:200, height:0 };
    f.style.left = (r.left + r.width/2 - 100) + "px"; f.style.top = (r.top + r.height/2) + "px";
    const target = $(isNB ? "#nbBtn" : "#invBtn") || $("#nbBtn"); const tr = target ? target.getBoundingClientRect() : { left:20, top: innerHeight-40, width:0, height:0 };
    sfx.pick(); await wait(30);
    f.style.transform = `translate(${tr.left + tr.width/2 - (r.left + r.width/2)}px, ${tr.top - (r.top + r.height/2)}px) scale(.3)`; f.style.opacity = ".2";
    toast(`记进${isNB ? "笔记本" : "卷宗"}：${(it.title || it.t).slice(0,24)}`);
    await wait(800); f.remove();
    renderBar(); const b = target; if (b){ b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    if (isNB && D.NB[id].inf && S.inf[id] === undefined){ endDialogue(); await infer(id); }
  }
}
Y.give = give;

/* ---------- 「这是我的推断」 ---------- */
function infer(id){
  return new Promise(resolve => {
    const c = D.NB[id], box = $("#inferCard"), wrong = new Set();
    const draw = (why) => {
      box.innerHTML = `<div class="small muted">魏安德的笔记本 · ${esc(c.title)}</div>
        <h3>【笔记】</h3><div class="fact">${esc(c.text)}</div><div class="small muted" style="margin-top:4px">来源：${esc(c.src)}</div>
        <div class="q">【这是我的推断】挑一个站得住的：</div>
        ${c.inf.map((o,i) => `<button class="opt ${wrong.has(i)?"bad":""}" data-i="${i}">${esc(o.t)}</button>`).join("")}
        ${why ? `<div class="why">✗ ${esc(why)}</div>` : ""}
        <div class="small muted" style="margin-top:8px">卡面写的是史实，推断是“我”的看法。两样要分开写。</div>`;
      $$(".opt", box).forEach(b => b.onclick = () => {
        const i = +b.dataset.i, o = c.inf[i];
        if (o.ok){ S.inf[id] = i; save(); sfx.ok(); $("#infer").classList.remove("on"); toast("推断已写进笔记本"); resolve(); }
        else { wrong.add(i); S.infWrong++; save(); sfx.wrong(); draw(o.why); }
      });
    };
    draw(""); $("#infer").classList.add("on");
  });
}
Y.infer = infer;

/* ---------- 对话 ---------- */
let typing = null;
function srcTag(src){ return src && src !== "虚构" && src !== "操作提示" ? `<span class="srcTag">${esc(src)}</span>` : ""; }
function say(who, text, opts={}){
  return new Promise(resolve => {
    const d = $("#dlg"); d.classList.add("on"); $("#choices").innerHTML = "";
    const ch = D.CHARS[who] || D.CHARS.me;
    const por = $("#por"); por.style.backgroundImage = "";
    if (who === "me" || !ch.por){ por.className = "por none"; por.innerHTML = ""; }
    else if (ch.por !== "back" && Y._sprites && Y._sprites[ch.por]){ por.className = "por img"; por.innerHTML = ""; spritePor(por, ch.por); }
    else { por.className = "por"; por.innerHTML = figure(ch.por, ch.por === "back" ? "full" : "por"); }
    $("#who").innerHTML = (ch.name ? `${esc(ch.name)}<small>${esc(opts.tag || ch.title)}</small>` : (opts.tag ? `<small>${esc(opts.tag)}</small>` : "")) + srcTag(opts.src);
    const tx = $("#txt"); tx.className = "txt" + (who === "me" ? " narr" : ""); tx.textContent = "";
    $("#more").style.visibility = "hidden";
    let i = 0, done = false;
    const finish = () => { done = true; clearInterval(typing); tx.textContent = text; $("#more").style.visibility = "visible"; };
    clearInterval(typing);
    if (FAST) finish();
    else typing = setInterval(() => { i++; tx.textContent = text.slice(0, i); if (i % 2) sfx.type(); if (i >= text.length) finish(); }, 26);
    const box = $("#dlgBox");
    const adv = (e) => { if (e && e.type === "keydown"){ if (!(e.key === "Enter" || e.key === " ")) return; e.preventDefault(); }
      if (!done){ finish(); return; }
      box.onclick = null; document.removeEventListener("keydown", adv); resolve(); };
    box.onclick = adv; document.addEventListener("keydown", adv);
  });
}
function choose(list){
  return new Promise(resolve => {
    $("#dlg").classList.add("on");
    $("#more").style.visibility = "hidden"; $("#dlgBox").onclick = null;
    const c = $("#choices"); c.innerHTML = "";
    list.forEach(o => { const b = document.createElement("button"); b.textContent = o.t || o.text; b.onclick = () => { sfx.click(); c.innerHTML = ""; resolve(o); }; c.appendChild(b); });
  });
}
function endDialogue(){ $("#dlg").classList.remove("on"); $("#choices").innerHTML = ""; }
const flagOK = f => !f || (f[0] === "!" ? !S.flags[f.slice(1)] : !!S.flags[f]);
async function runDialogue(id, fromEl){
  for (const st of (D.DIALOGUES[id] || [])){
    if (!flagOK(st.need) || !flagOK(st.need2)) continue;
    if (st.w) await say(st.w, st.t, { src: st.s });
    if (st.give) await give(st.give, fromEl);
    if (st.give5) await give(st.give5, fromEl);
    if (st.set){ S.flags[st.set] = true; save(); }
    if (st.choice){
      const c = await choose(st.choice);
      if (c.score){ if (S.ch === "a5") S.score += c.score; }
      if (c.set) S.flags[c.set] = true;
      save();
      if (c.give) await give(c.give, fromEl);
      if (c.give5) await give(c.give5, fromEl);
      if (c.go) await runDialogue(c.go, fromEl);
    }
  }
}
async function lines(arr){ for (const l of arr) await say(l[0], l[1], { src:l[2] }); }
Object.assign(Y, { say, choose, endDialogue, runDialogue, lines, flagOK });

/* ---------- 场景：CSS 占位画 ---------- */
function phArt(css){
  const w = (x,y,wd,h,bg,extra="") => `<i style="left:${x}%;top:${y}%;width:${wd}%;height:${h}%;background:${bg};${extra}"></i>`;
  switch(css){
    case "c2026": return w(2,8,20,46,"linear-gradient(#bcd3e0,#e7d9a8)","border:6px solid #f4f1ea") + w(36,8,32,40,"#f6f3ea","box-shadow:0 0 0 4px #333") + w(41,13,22,30,"#8a8478","filter:grayscale(1)") + w(70,6,28,30,"#2f4a3a","border:5px solid #8a6a42") + w(10,72,26,20,"#b08a5a") + w(44,74,22,18,"#b08a5a") + w(70,74,26,18,"#b08a5a");
    case "c1955": return w(1,2,28,56,"linear-gradient(#e8d6a8,#b89a68)") + w(59,23,40,34,"#24302a") + w(62,2,35,16,"#9a2a22") + w(34,78,66,22,"#5b3e22");
    case "snow": return w(0,20,100,22,"linear-gradient(#7d8a96,#9aa6b0)","opacity:.6") + w(56,10,44,56,"#f1ece2","box-shadow:inset 0 -10px 30px rgba(0,0,0,.15)") + w(60,18,4,46,"#e2dccd") + w(70,18,4,46,"#e2dccd") + w(80,18,4,46,"#e2dccd") + w(86,26,12,40,"#5a4a3a") + w(2,56,22,22,"#1d1d1f","border-radius:30% 30% 6px 6px") + w(5,74,4,6,"#111","border-radius:50%") + w(17,74,4,6,"#111","border-radius:50%") + w(36,48,1.6,22,"#2c2c2c") ;
    case "maproom": return w(4,8,18,44,"linear-gradient(#cfd8de,#f2f2ee)","border:6px solid #7a5a3a") + w(28,52,42,10,"#7a5530") + w(31,48,36,10,"#e9dcbc","transform:perspective(300px) rotateX(40deg)") + w(72,56,12,6,"#e8dcbc") + w(88,48,8,22,"linear-gradient(90deg,#8a5a2a,#d6a35a,#8a5a2a)","border-radius:40% 40% 10% 10%") + w(40,6,30,30,"#c9b48a","border:4px solid #7a5a3a");
    case "hall": return w(10,6,14,50,"linear-gradient(#cfd8de,#f2f2ee)") + w(43,6,14,50,"linear-gradient(#cfd8de,#f2f2ee)") + w(76,6,14,50,"linear-gradient(#cfd8de,#f2f2ee)") + w(14,58,72,34,"#efe8d8","border-radius:50%") + w(42,40,4,18,"#2c4f86") + w(48,40,4,18,"#7a1d18") + w(54,40,4,18,"#b0261c");
    case "typeroom": return w(6,52,30,10,"#5b3e22") + w(40,52,34,10,"#5b3e22") + w(38,44,12,10,"#1a1a1a","border-radius:3px") + w(54,48,10,6,"#e8dcbc") + w(58,12,30,24,"#5a3d22") + w(60,15,6,7,"#c9a96a") + w(67,15,6,7,"#c9a96a") + w(74,15,6,7,"#c9a96a") + w(81,15,6,7,"#c9a96a") + w(60,25,6,7,"#c9a96a") + w(67,25,6,7,"#c9a96a") + w(74,25,6,7,"#c9a96a") + w(81,25,6,7,"#c9a96a") + w(89,54,8,6,"#6b4a2a") + w(89,60,1.5,22,"#6b4a2a") + w(95.5,60,1.5,22,"#6b4a2a") + w(89,34,8,20,"#6b4a2a","border-radius:4px 4px 0 0") + w(6,16,10,20,"#f1e7cf");
    case "studydoor": return w(40,12,20,72,"#4a2e18","border:4px solid #2a1a0c") + w(57,12,3,72,"rgba(255,200,110,.85)","filter:blur(2px)") + w(56,84,20,10,"rgba(255,200,110,.35)","filter:blur(6px);transform:skewX(-30deg)") + w(10,18,10,52,"#3a2410","border-radius:40% 40% 4px 4px") + w(66,52,14,10,"#5a4632") + w(30,6,4,8,"rgba(255,210,140,.8)","border-radius:50%;filter:blur(3px)");
    case "records": return w(34,14,40,62,"repeating-linear-gradient(90deg,#6b4a2a 0 24%,#3a2715 24% 25%),repeating-linear-gradient(180deg,transparent 0 22%,#3a2715 22% 24%)") + w(4,12,26,40,"#b98a52","border:5px solid #5a3d22") + w(76,52,22,10,"#5b3e22") + w(78,48,8,8,"#f1e7cf");
    default: return "";
  }
}
function phHTML(sc){
  if (sc.css === "archive" || sc.css === "corridor") return Y.act5BG ? Y.act5BG(sc.css) : "";
  return `<div class="ph ph-${sc.css}">${phArt(sc.css)}<span class="lbl">占位场景（美术待生成，见 ART_LIST.md）</span></div>`;
}

/* ---------- 场景渲染 ---------- */
function scene(){ return D.SCENES[S.scene]; }
Y.scene = scene;
function layoutStage(){
  const vp = $("#viewport"), st = $("#stage");
  const cw = vp.clientWidth, ch = vp.clientHeight;
  let h = ch, w = h * 16/9;
  if (w < cw){ w = cw; h = w * 9/16; }
  st.style.width = w + "px"; st.style.height = h + "px";
}
function hsVisible(h){ return flagOK(h.need) && flagOK(h.need2) && flagOK(h.until); }
/* 人物落地：按脚下的地面高度算透视大小（sc.persp = [地平线y, 系数]，身高% = 系数 ×(脚y − 地平线y)），
   再按场景调色（sc.grade）、加侧光（sc.light）和脚下接触阴影；sc.occ 是从背景裁下来、挡在人物前面的家具。 */
function figH(sc, y){ return sc.persp ? Math.max(8, sc.persp[1] * (y - sc.persp[0])) : sc.ph; }
function actorGeom(kind, x, y, sc, hOver){
  const seat = kind === "back";
  const himg = !seat && Y._sprites && Y._sprites[kind];
  if (seat){ const hgt = sc.ph * 0.78; return { hgt, wd: hgt * .62 * 9/16, himg:null, seat }; }
  const hgt = hOver || figH(sc, y);
  const ar = himg ? ((D.ASSETS.spriteHead || {})[kind] || [.5,.35])[1] : .42;
  return { hgt, wd: hgt * ar * 9/16, himg, seat };
}
Y.actorGeom = actorGeom;
function npcY(n, sc){ return n.y != null ? n.y : sc.floor; }
function actorHTML(id, kind, x, sc, isHero, flip, y, hOver){
  if (y == null) y = sc.floor;
  const g = actorGeom(kind, x, y, sc, hOver);
  const L = sc.light || {};
  const fromRight = L.x != null ? x < L.x : L.dir === "right";
  const lf = L.f || "brightness(1.3) sepia(.45) saturate(1.15)", lo = L.o != null ? L.o : .8;
  const sh = sc.shadow != null ? sc.shadow : .55;
  const style = `left:${x}%;bottom:${100 - y}%;height:${g.hgt}%;width:${g.wd}%;--ld:${fromRight ? "270deg" : "90deg"};--ldf:${fromRight ? "90deg" : "270deg"};--sh:${sh};--shx:${fromRight ? -12 : 12}%`;
  let inner;
  if (g.himg){
    // 侧光：同一张立绘再叠一层提亮/暖色的副本，用渐变遮罩只留下迎光的一侧（渐变遮罩在 file:// 下也可用）
    inner = `<div class="fig" style="${sc.grade ? `filter:${sc.grade}` : ""}"><img src="${g.himg}" alt="" draggable="false"><img class="lit" src="${g.himg}" alt="" draggable="false" style="filter:${lf} blur(.3px);opacity:${lo}"></div>`;
  } else inner = `<div class="fig">${figure(kind, "full")}</div>`;
  return `<div class="actor ${isHero ? "hero" : "npcA"}${g.himg ? " spr" : ""}${flip ? " flip" : ""}" ${isHero ? 'id="hero"' : `data-npc="${id}"`} data-y="${y}" style="${style}"><div class="shadow"></div>${inner}</div>`;
}
// NPC 的热点跟着立绘走（立绘的位置/大小由透视决定）
function hsBox(h, sc){
  const n = (sc.npcs || []).find(n => n.id === h.id && n.kind !== "back");
  if (!n || !(Y._sprites && Y._sprites[n.kind]) || !sc.persp) return h;
  const y = npcY(n, sc), g = actorGeom(n.kind, n.x, y, sc, n.h);
  const w = Math.max(g.wd + 1.5, 5);
  // 站在桌子后面的人（n.h 指定了身高、脚被家具挡住）：热点只罩露出来的上半身，别盖住桌上的东西
  const hh = n.h ? g.hgt * .6 : g.hgt + 1;
  return Object.assign({}, h, { x: n.x - w/2, y: y - g.hgt, w, h: hh });
}
Y.hsBox = hsBox;
async function renderScene(){
  if (!Y._spritesDone && Y._spritesReady) await Y._spritesReady;
  const sc = scene();
  $("#loc").textContent = sc.name;
  const st = $("#stage");
  const heroKind = sc.hero || (S.ch === "a5" ? "s1955" : "wei");
  if (S.px == null || S.px < sc.roam[0] || S.px > sc.roam[1]) S.px = sc.spawn;
  st.innerHTML = phHTML(sc) + `<div class="bgimg" id="bgimg"></div>` +
    // 人物按脚的远近排序（近的盖住远的）；家具遮挡层、夜色、灯光都盖在人物上面
    [...(sc.npcs||[]).map(n => ({ y: npcY(n, sc), h: actorHTML(n.id, n.kind, n.x, sc, false, n.flip, npcY(n, sc), n.h) })),
     { y: sc.floor + .01, h: actorHTML("hero", heroKind, S.px, sc, true) }].sort((a, b) => a.y - b.y).map(o => o.h).join("") +
    `<div class="occs" id="occs"></div>` +
    (sc.dark ? `<div class="dark" style="background:rgba(5,8,20,${sc.dark})"></div>` : "") +
    (sc.night ? `<div class="night"></div>` : "") +
    (sc.lamps||[]).map(l => `<div class="lamp" style="left:${l.x - l.r/2}%;top:${l.y - l.r/1.2}%;width:${l.r}%;height:${l.r*1.6}%"></div>`).join("") +
    (sc.snow ? `<div class="snow"></div>` : "") +
    sc.hotspots.filter(h => hsVisible(h) || h.lock).map(h0 => { const lk = !hsVisible(h0), h = hsBox(h0, sc);
      return `<button class="hs ${h !== h0 ? "npchs" : ""} ${S.seen[S.scene+":"+h.id] ? "seen" : ""} ${lk ? "locked" : ""}" data-hs="${h.id}" style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%" aria-label="${esc(h.label)}"><span class="hl">${esc(h.label)}</span></button>`; }).join("") +
    `<span class="aicap" id="aicap" style="display:none">AI生成示意画面</span>`;
  layoutStage(); renderHUD(); renderBar(); renderObjective();
  const vp = $("#viewport");
  centerOnHero(false);
  vp.scrollTop = Math.max(0, (st.offsetHeight - vp.clientHeight)/2);
  $$(".hs", st).forEach(b => b.onclick = e => { e.stopPropagation(); hotspot(b.dataset.hs, b); });
  st.onclick = e => { if (busy || e.target.closest(".hs")) return; const r = st.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const m = document.createElement("div"); m.className = "walkmark"; m.style.left = x + "%"; m.style.top = Math.max(y, sc.floor - 3) + "%"; st.appendChild(m); setTimeout(() => m.remove(), 700);
    walkTo(x); };
  if (Y.renderNight) Y.renderNight();
  // 背景图探测（有图就淡入；没有就保持 CSS 占位）。
  // 只等很短一会儿：图片加载慢时先用占位画面把场景交给玩家/开场对白，图到了再淡入，
  // 避免“场景已可点、开场对白却还没开始”的空窗（会和热点对话抢同一个对话框）。
  const want = S.scene, bgEl = $("#bgimg");
  const apply = src => { const b = $("#bgimg"); if (!src || want !== S.scene || b !== bgEl) return;
    b.style.backgroundImage = `url('${src}')`; b.classList.add("on");
    const oc = $("#occs"); if (oc) oc.innerHTML = (sc.occ || []).map(p => `<div class="occ" style="background-image:url('${src}');clip-path:polygon(${p})"></div>`).join(""); $("#aicap").style.display = ""; const ph = $(".ph", st); if (ph) ph.style.display = "none"; };
  const pending = firstExisting(sc.img).then(apply);
  await Promise.race([pending, new Promise(r => setTimeout(r, 400))]);
}
Y.renderScene = renderScene;
function heroPx(){ const st = $("#stage"); return st.offsetWidth * S.px / 100; }
function centerOnHero(){ const vp = $("#viewport"); vp.scrollLeft = Math.max(0, heroPx() - vp.clientWidth/2); }
let walkRAF = 0;
function walkTo(xPct){
  const sc = scene();
  const target = Math.max(sc.roam[0], Math.min(sc.roam[1], xPct));
  const hero = $("#hero"); if (!hero) return Promise.resolve();
  cancelAnimationFrame(walkRAF);
  const from = S.px, dist = Math.abs(target - from);
  if (dist < .5) return Promise.resolve();
  hero.classList.toggle("flip", target < from);
  if (FAST){ S.px = target; hero.style.left = target + "%"; centerOnHero(); save(); return Promise.resolve(); }
  hero.classList.add("walking");
  const speed = 26; // 每秒走舞台宽度的 26%
  const dur = dist / speed * 1000, t0 = performance.now(); let lastStep = 0;
  return new Promise(res => {
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      S.px = from + (target - from) * p; hero.style.left = S.px + "%";
      const vp = $("#viewport"); vp.scrollLeft = Math.max(0, heroPx() - vp.clientWidth/2);
      if (now - lastStep > 330){ sfx.step(); lastStep = now; }
      if (p < 1) walkRAF = requestAnimationFrame(step); else { hero.classList.remove("walking"); save(); res(); }
    };
    walkRAF = requestAnimationFrame(step);
  });
}
Y.walkTo = walkTo;

/* ---------- HUD / 底栏 / 目标 ---------- */
function chap(id){ return D.CHAPTERS.find(c => c.id === (id || S.ch)); }
Y.chap = chap;
function renderHUD(){
  const c = $("#clock");
  if (S.ch === "a5" && Y.clockText){ c.className = ""; c.innerHTML = Y.clockText(); }
  else { c.className = "date"; c.textContent = chap().date; }
}
Y.renderHUD = renderHUD;
function chapterGoalsDone(){ const c = chap(); return c.goals.length && c.goals.every(g => S.flags[g.f]); }
function renderBar(){
  const sc = scene(), bar = $("#bar");
  let h = `<button class="bbtn" id="nbBtn">笔记本<b>${S.nb.length} 页</b>${S.newNb ? `<span class="badge">${S.newNb}</span>` : ""}</button>`;
  if (S.ch === "a5"){
    h += `<button class="bbtn" id="invBtn">卷宗<b>${S.a5.inv.length} 件</b>${S.a5.newInv ? `<span class="badge">${S.a5.newInv}</span>` : ""}</button>`;
    h += `<button class="bbtn" id="boardBtn">线索板<b>${S.a5.l2.done ? "已理清" : "为什么这样写"}</b></button>`;
    h += (sc.exits||[]).map(e => `<button class="bbtn go" data-go="${e.to}">${esc(e.label)}<b>${esc(D.SCENES[e.to].name.split(" · ")[0])}</b></button>`).join("");
  } else if (chapterGoalsDone() && S.ch !== "pro"){
    h += `<button class="bbtn go" id="endBtn" style="border-color:var(--gold);color:#fff3d6">结束本幕 →<b>${esc(chap().no)}完成</b></button>`;
  }
  bar.innerHTML = h;
  $("#nbBtn").onclick = openNB;
  const ib = $("#invBtn"); if (ib) ib.onclick = () => Y.openInv && Y.openInv();
  const bb = $("#boardBtn"); if (bb) bb.onclick = () => Y.openBoard && Y.openBoard();
  $$("[data-go]", bar).forEach(b => b.onclick = () => changeScene(b.dataset.go));
  const eb = $("#endBtn"); if (eb) eb.onclick = () => { if (!busy) chapterEnd(); };
}
Y.renderBar = renderBar;
function renderObjective(){
  const o = $("#objLine"); if (!o) return;
  let t = "";
  if (S.ch === "a5"){ if (S.flags.met && Y.curTask) t = Y.curTask().text; }
  else { const c = chap(); const g = c.goals.find(g => !S.flags[g.f]); t = g ? g.t : (c.id === "pro" || c.id === "epi" ? "" : "本幕完成：点底栏“结束本幕 →”"); }
  if (t){ o.textContent = "目标：" + t; o.classList.add("on"); } else o.classList.remove("on");
}
Y.renderObjective = renderObjective;
async function changeScene(to){
  if (busy) return; busy = true;
  sfx.page(); $("#stage").classList.add("fade"); await wait(300);
  S.scene = to; S.px = null; if (S.ch === "a5" && Y.advance) Y.advance("walk"); save();
  await renderScene(); $("#stage").classList.add("fade");
  await wait(30); $("#stage").classList.remove("fade"); busy = false;
}
Y.changeScene = changeScene;

/* ---------- 热点 ---------- */
async function hotspot(id, el){
  if (busy) return;
  const sc = scene(); const h = sc.hotspots.find(x => x.id === id); if (!h) return;
  sfx.click(); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"), 600);
  if (!hsVisible(h)){ toast(h.lock || "现在还不行。"); return; }
  busy = true;
  // 先走过去
  let tx = h.x + h.w/2; const npc = (sc.npcs||[]).find(n => n.id === h.id);
  if (npc){
    // 走到人物身边，按两人的立绘宽度留出间距，不叠在一起
    let gap = 7;
    if (sc.persp && npc.kind !== "back"){
      const hk = sc.hero || (S.ch === "a5" ? "s1955" : "wei");
      const gn = actorGeom(npc.kind, npc.x, npcY(npc, sc), sc, npc.h), gh = actorGeom(hk, S.px, sc.floor, sc);
      gap = Math.max(gap, gn.wd/2 + gh.wd/2 + .5);
    }
    tx = npc.x + (S.px < npc.x ? -gap : gap);
    if (tx < sc.roam[0] || tx > sc.roam[1]){ const alt = npc.x + (S.px < npc.x ? gap : -gap); if (alt >= sc.roam[0] && alt <= sc.roam[1]) tx = alt; }
  }
  await walkTo(tx);
  const hero = $("#hero"); if (hero) hero.classList.toggle("flip", (h.x + h.w/2) < S.px);
  busy = false;
  const key = S.scene + ":" + id, first = !S.seen[key];
  if (h.act === "go") return changeScene(h.to);
  if (h.act === "lecture") return Y.openLecture();
  if (h.act === "board") return Y.openBoard();
  if (h.act === "mini") { S.seen[key] = true; save(); return Y.openMini(h.mini); }
  if (h.act === "photo") { S.seen[key] = true; save(); return Y.openMini("photo"); }
  busy = true;
  try {
    if (h.act === "look"){
      await lines(h.lines || []);
      if (h.give) await give(h.give, el);
      if (h.give5) await give(h.give5, el);
      if (h.set){ S.flags[h.set] = true; }
      if (first && S.ch === "a5" && Y.advance) Y.advance("look");
    } else if (h.act === "talk"){
      if (h.talk === "zhou" && S.a5.note.stamped && Y.handIn){ endDialogue(); busy = false; await Y.handIn(); return; }
      await runDialogue(h.talk, el);
      if (S.ch === "a5" && Y.advance) Y.advance("talk");
      if (h.talk === "epi" && S.flags.epi_done){ endDialogue(); busy = false; return showFinal(); }
    }
  } finally {
    endDialogue(); S.seen[key] = true; save(); busy = false;
    refreshHotspots(); renderBar(); renderObjective();
    goalCheck();
  }
}
function refreshHotspots(){
  // 条件变化后重绘热点（不重绘整幕，避免背景闪烁）
  const sc = scene(), st = $("#stage");
  $$(".hs", st).forEach(b => b.remove());
  const cap = $("#aicap");
  sc.hotspots.filter(h => hsVisible(h) || h.lock).forEach(h => {
    const lk = !hsVisible(h);
    const b = document.createElement("button");
    b.className = `hs ${S.seen[S.scene+":"+h.id] ? "seen" : ""} ${lk ? "locked" : ""}`; b.dataset.hs = h.id;
    const r = hsBox(h, sc); if (r !== h) b.classList.add("npchs"); b.style.cssText = `left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%`; b.setAttribute("aria-label", h.label);
    b.innerHTML = `<span class="hl">${esc(h.label)}</span>`;
    b.onclick = e => { e.stopPropagation(); hotspot(h.id, b); };
    st.insertBefore(b, cap);
  });
}
Y.refreshHotspots = refreshHotspots;
let goalToldFor = null;
function goalCheck(){
  if (S.ch === "pro" && S.flags.pro_photo){ return chapterEnd(); }
  if (chapterGoalsDone() && goalToldFor !== S.ch && S.ch !== "pro"){ goalToldFor = S.ch; toast(`${chap().no}的事都做完了。可以四处再看看，或点底栏“结束本幕 →”。`); }
  renderBar(); renderObjective();
}
Y.goalCheck = goalCheck;
Y.afterMini = () => { refreshHotspots(); goalCheck(); };

/* ---------- 笔记本 / 证据链 ---------- */
let nbTab = null;
function openNB(){
  if (busy) return; sfx.page(); S.newNb = 0; save();
  const acts = D.CHAPTERS.filter(c => ["a1","a2","a3","a4"].includes(c.id));
  if (!nbTab) nbTab = (acts.find(c => c.id === S.ch) || acts[0]).id;
  const draw = () => {
    const cards = S.nb.filter(id => D.NB[id].act === nbTab && !D.NB[id].concl);
    const cc = Object.keys(D.NB).find(k => D.NB[k].act === nbTab && D.NB[k].concl);
    const card = id => { const c = D.NB[id]; const inf = c.inf && S.inf[id] !== undefined ? c.inf[S.inf[id]].t : null;
      return `<div class="nbc"><h4>${esc(c.title)}</h4>${esc(c.text)}<span class="src">来源：${esc(c.src)}</span>
        ${c.inf ? (inf ? `<div class="inf"><b>这是我的推断：</b>${esc(inf)}</div>` : `<button class="chip" data-inf="${id}" style="margin-top:6px">写下我的推断</button>`) : ""}
        ${c.a5 ? `<div class="use">第五幕可作批注依据（${c.a5.fit.map(f => D.TARGETS.find(t => t.id === f).text).join("、")}）</div>` : ""}${c.dim ? `<div class="use">第五幕可钉上线索板</div>` : ""}</div>`; };
    $("#nbBody").innerHTML = `<div class="tabs">${acts.map(c => `<button class="${c.id===nbTab?"on":""}" data-tab="${c.id}">${c.no}</button>`).join("")}</div>
      <div class="small muted">证据链：每一页笔记 → 本幕结论。卡面是史实（标了来源），“这是我的推断”是“我”的看法。</div>
      ${cards.length ? cards.map(card).join("") : `<p class="small muted">这一幕还没有记下什么。</p>`}
      ${cc ? `<div class="chainarrow">▼</div>${S.nb.includes(cc) ? `<div class="nbc concl"><h4>${esc(D.NB[cc].title)}</h4>${esc(D.NB[cc].text)}<span class="src">${esc(D.NB[cc].src)}</span></div>` : `<div class="nbc concl" style="opacity:.5"><h4>本幕结论</h4>（演完这一幕才会出现）</div>`}` : ""}
      <p class="small muted">剧情与人物为虚构；超出官方材料的史实都标了来源，详见 DESIGN.md 第6节。</p>`;
    $$("[data-tab]").forEach(b => b.onclick = () => { nbTab = b.dataset.tab; sfx.click(); draw(); });
    $$("[data-inf]").forEach(b => b.onclick = async () => { await infer(b.dataset.inf); draw(); });
  };
  draw(); $("#nb").classList.add("on"); renderBar();
}
Y.openNB = openNB;
function openOv(id){ $("#"+id).classList.add("on"); }
function closeOv(id){ $("#"+id).classList.remove("on"); renderBar(); renderObjective(); save(); }
Y.openOv = openOv; Y.closeOv = closeOv;
document.addEventListener("click", e => { const c = e.target.closest("[data-close]"); if (c && !busy){ sfx.click(); closeOv(c.dataset.close); } });

/* ---------- 短片（有文件就播，没有或解码失败就跳过） ---------- */
function playClip(src){
  return new Promise(async res => {
    if (!src || FAST) return res();
    const ok = await fetchHead(src); if (!ok) return res();
    const w = document.createElement("div"); w.className = "clipwrap";
    w.innerHTML = `<span class="cap">AI生成示意画面</span><button type="button" class="skip">跳过 ▸</button>`;
    const v = clipVideo();
    try { v.pause(); } catch(e){}
    v.onended = v.onerror = v.oncanplay = v.onplaying = null;
    v.muted = muted; v.volume = 1; v.autoplay = false;
    v.src = src; try { v.currentTime = 0; } catch(e){}
    w.prepend(v); document.body.appendChild(w);
    Y.clipEl = v;
    let gone = false, loadTimer = 0, endTimer = 0;
    const done = () => {
      if (gone) return; gone = true;
      clearTimeout(loadTimer); clearTimeout(endTimer);
      try { v.pause(); } catch(e){}
      v.onended = v.onerror = v.oncanplay = v.onplaying = null;
      w.remove(); res();
    };
    // 先试有声播放；被浏览器拒绝（NotAllowedError）才退回静音，并提示“点按开启声音”
    let fellBack = false;
    const tryPlay = () => { if (gone || !v.paused) return; const p = v.play(); if (p && p.catch) p.catch(err => {
      if (gone) return;
      if (!v.muted && err && err.name === "NotAllowedError"){ fellBack = true; v.muted = true; v.play().catch(() => {});
        if (!$(".snd-hint", w)){ const h = document.createElement("button"); h.type = "button"; h.className = "snd-hint"; h.textContent = "🔊 点按开启声音"; w.appendChild(h); } }
    }); };
    v.onended = done;
    v.onerror = done;
    v.oncanplay = tryPlay;
    v.onplaying = () => {
      clearTimeout(loadTimer);
      if (!endTimer){
        const dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 12;
        endTimer = setTimeout(done, (dur + 2) * 1000);
      }
    };
    $(".skip", w).onclick = done;
    w.addEventListener("click", e => { if (e.target.closest(".skip")) return;
      if (fellBack && !muted){ v.muted = false; fellBack = false; const h = $(".snd-hint", w); if (h) h.remove(); }
      tryPlay(); });
    tryPlay();
    // 文件在但迟迟无法解码/起播时，不要卡住游戏（超时未缓存失败，下次仍可再试）
    loadTimer = setTimeout(() => { if (v.readyState < 2 && v.currentTime === 0) done(); }, 10000);
  });
}
// 视频是否存在：用 <video> 元数据探测。只有真实解码/404 才缓存失败，超时不缓存。
const vidCache = {};
function fetchHead(src){
  if (vidCache[src] === true) return Promise.resolve(true);
  if (vidCache[src] === false) return Promise.resolve(false);
  return new Promise(res => {
    const v = document.createElement("video");
    v.preload = "metadata"; v.muted = true; v.playsInline = true;
    let settled = false;
    const yes = () => { if (settled) return; settled = true; vidCache[src] = true; res(true); };
    const no = cache => { if (settled) return; settled = true; if (cache) vidCache[src] = false; res(false); };
    v.onloadedmetadata = yes;
    v.onerror = () => no(true);
    v.src = src;
    setTimeout(() => no(false), 8000);
  });
}
Y.playClip = playClip;

/* ---------- 章节流程 ---------- */
async function startChapter(id){
  const c = chap(id);
  S.ch = id; S.scene = c.first; S.px = null; S.started = true;
  if (!S.unlocked.includes(id)) S.unlocked.push(id);
  save();
  $("#journey").classList.remove("on"); $("#title").classList.remove("on"); $("#ending").classList.remove("on"); $("#chapEnd").classList.remove("on");
  $$(".ov").forEach(o => o.classList.remove("on"));
  const intro = !S.flags[id+"_in"];
  if (intro) busy = true; // 开场对白播完之前不接受点击（含背景图加载期间）
  if (c.clip && c.clipAt !== "end" && intro) await playClip(c.clip);
  await renderScene();
  if (intro){
    busy = true;
    await wait(400);
    await lines(D.INTROS[id] || []);
    if (id === "a5"){ await runDialogue("open"); if (Y.advance) Y.advance("talk"); }
    if (id === "pro"){ await runDialogue("chen"); }
    S.flags[id+"_in"] = true; save();
    endDialogue(); busy = false;
    refreshHotspots(); renderBar(); renderObjective();
    const o = $("#objLine").textContent; if (o) toast(o);
  }
}
Y.startChapter = startChapter;
async function chapterEnd(){
  const c = chap(); if (busy) return;
  endDialogue();
  const idx = D.CHAPTERS.indexOf(c), next = D.CHAPTERS[idx+1];
  const cc = c.conclusion ? D.NB[c.conclusion] : null;
  $("#chapCard").innerHTML = `<div class="small muted">${esc(c.no)} · ${esc(c.when)}</div><h2>${esc(c.name)}</h2>
    ${c.goals.length ? `<div class="did">你亲手做了：<br>${c.goals.map(g => "· " + esc(g.t)).join("<br>")}</div>` : ""}
    ${cc ? `<div class="small" style="margin-top:10px;color:var(--red);font-weight:700">这是我的推断</div><div class="concl">${esc(cc.text)}</div><div class="small muted">${esc(cc.src)}</div>` :
      (c.id === "pro" ? `<div class="concl">照片上的那个年轻人，现在是你。</div>` : "")}
    <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn red" id="chapGo">${cc ? "收进笔记本，" : ""}出发 → ${next ? esc(next.no) : ""}</button></div>`;
  $("#chapEnd").classList.add("on"); sfx.page();
  $("#chapGo").onclick = async () => {
    if (cc) await give([c.conclusion], $("#chapGo"));
    S.done[c.id] = true; if (next && !S.unlocked.includes(next.id)) S.unlocked.push(next.id); save();
    $("#chapEnd").classList.remove("on");
    if (c.clip && c.clipAt === "end") await playClip(c.clip);
    showJourney(next ? next.id : null);
  };
}
Y.chapterEnd = chapterEnd;
function showJourney(nextId){
  const J = $("#jWrap");
  J.innerHTML = `<h1>行 程</h1><div class="sub">从2026年的一张旧照片出发，再回到2026年。<br>已解锁的章节可以随时回去。</div>
    <div class="route">${D.CHAPTERS.map(c => { const un = S.unlocked.includes(c.id), dn = !!S.done[c.id], nx = c.id === (nextId || S.ch);
      const cc = c.conclusion && S.nb.includes(c.conclusion) ? D.NB[c.conclusion].text : "";
      return `<button class="stop ${dn ? "done" : ""} ${nx ? "next" : ""} ${un ? "" : "lock"}" data-ch="${c.id}" ${un ? "" : "disabled"}><b>${esc(c.no)} · ${esc(c.name)}</b><span class="w">${esc(c.when)} · 约${c.mins}分钟</span>${cc ? `<span class="c">${esc(cc)}</span>` : ""}</button>`; }).join("")}</div>
    <div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap"><button class="btn" id="jBack" style="background:#f1e7cf;color:#2a2218;border-color:#f1e7cf">回到当前场景</button><button class="btn ghost" id="jTitle" style="color:#f1e7cf;border-color:#f1e7cf">回标题</button></div>`;
  $("#journey").classList.add("on"); $("#journey").scrollTop = 0;
  $$("[data-ch]", J).forEach(b => b.onclick = () => { sfx.page(); startChapter(b.dataset.ch); });
  $("#jBack").style.display = S.started && !nextId ? "" : "none";
  $("#jBack").onclick = () => { $("#journey").classList.remove("on"); };
  $("#jTitle").onclick = () => { $("#journey").classList.remove("on"); showTitle(); };
}
Y.showJourney = showJourney;

/* ---------- 全剧终 ---------- */
function showFinal(){
  const nbCount = S.nb.length, infCount = Object.keys(S.inf).length;
  $("#endWrap").innerHTML = `<div class="dawn" style="background:linear-gradient(rgba(0,0,0,0) 40%,#f1e7cf),url('assets/yalta-table.jpg') center 40%/cover"></div>
    <div class="small muted">尾声 · 全剧终</div><h1>我亲眼看见了，但书里没写。</h1>
    <div class="verdict">1945年，你在书房门外听见、在灯下誊写、亲手封存。1955年，你拿着这些去校一页讲义。<br>历史解释受时代影响，要剥离事实与立场。这句话，现在是你自己走出来的。</div>
    <div class="sheet"><h3 style="margin-top:0">你的笔记本</h3><p class="small">${nbCount} 页笔记，${infCount} 条“这是我的推断”${S.infWrong ? `（改过 ${S.infWrong} 次推断）` : ""}。第五幕结局：${S.a5.ending ? esc(D.ENDINGS[S.a5.ending].title) : "—"}。</p>
      ${["c1","c2","c3","c4"].filter(id => S.nb.includes(id)).map(id => `<p class="small"><b>${esc(D.NB[id].title)}</b>：${esc(D.NB[id].text)}</p>`).join("")}</div>
    <div class="sheet"><h3 style="margin-top:0">制作说明</h3><p class="small">讲义原文、三道题、提示与考查目标依据${esc(D.SOURCE)}。会议公报与《关于日本的协定》的条文引自《国际条约集》（世界知识出版社）中译本，议定书赔偿部分为本游戏自译、待核；领导人台词为史料意译；超出官方材料的史实均在卡面标注出处，并在 DESIGN.md 第6节列出，请老师审核。人物、道具、对白、结局为虚构。</p></div>
    <div class="credit">制作者：焱老师</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn red" id="finJ">章节选择</button><button class="btn ghost" id="finNew">从头再玩</button></div>`;
  $("#ending").classList.add("on"); $("#ending").scrollTop = 0; sfx.page();
  S.done.epi = true; save();
  $("#finJ").onclick = () => { $("#ending").classList.remove("on"); showJourney(); };
  $("#finNew").onclick = () => { resetData(); $("#ending").classList.remove("on"); showTitle(); };
}
Y.showFinal = showFinal;

/* ---------- 标题 / 片头 ---------- */
function showTitle(){
  $("#intro").style.display = "none";
  const v = $("#intro video"); if (v){ v.pause(); v.remove(); }
  const ih = $("#intro .snd-hint"); if (ih) ih.remove(); $("#intro").onclick = null;
  $("#title").classList.add("on");
  $("#titleBtns").innerHTML = (S.started ? `<button class="btn" id="goBtn">继续</button><button class="btn ghost" id="newBtn">从头开始</button>` : `<button class="btn" id="goBtn">开始</button>`) + `<button class="btn ghost" id="selBtn">章节选择</button>`;
  $("#goBtn").onclick = () => { ac(); sfx.page(); if (S.started) { $("#title").classList.remove("on"); resume(); } else startChapter("pro"); };
  const nb = $("#newBtn"); if (nb) nb.onclick = () => { ac(); resetData(); startChapter("pro"); };
  $("#selBtn").onclick = () => { ac(); $("#title").classList.remove("on"); showJourney(); };
}
Y.showTitle = showTitle;
async function resume(){
  if (S.ch === "a5" && S.a5.ending && Y.showEnding){ await renderScene(); Y.showEnding(); return; }
  await renderScene();
}
function playIntro(){
  const box = $("#intro"); box.style.display = "flex";
  const v = document.createElement("video");
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("playsinline",""); v.setAttribute("webkit-playsinline",""); v.setAttribute("muted",""); v.autoplay = true; v.preload = "auto";
  let gone = false; const done = () => { if (gone) return; gone = true; showTitle(); };
  v.addEventListener("ended", done); v.addEventListener("error", done);
  v.src = D.ASSETS.intro; box.prepend(v);
  const p = v.play(); if (p && p.catch) p.catch(() => {});
  setTimeout(() => { if (!gone && v.readyState < 2) done(); }, 4000);
  // 片头在玩家点按之前只能静音自动播放；点一下画面就开声音（这一下同时解锁后面的过场）
  const hint = document.createElement("button"); hint.type = "button"; hint.className = "snd-hint"; hint.textContent = "🔊 点按开启声音"; box.appendChild(hint);
  box.onclick = e => { if (e.target.closest("#skipBtn")) return; v.dataset.user = "1"; v.muted = muted; v.volume = 1; hint.remove(); const q = v.play(); if (q && q.catch) q.catch(() => {}); };
  $("#skipBtn").onclick = done;
}
function resetData(){ S = fresh(); goalToldFor = null; try { localStorage.removeItem(KEY); } catch(e){} }
Y.resetData = resetData;

Y.boot = function(){
  $("#sndBtn").onclick = () => { muted = !muted; $("#sndBtn").textContent = muted ? "♪̸" : "♪"; $("#sndBtn").style.opacity = muted ? .5 : 1; applyMute(); };
  $("#mapBtn").onclick = () => { if (busy) return; sfx.page(); showJourney(); };
  window.addEventListener("resize", () => { layoutStage(); if ($("#hero")) centerOnHero(); if (Y.onResize) Y.onResize(); });
  // 主角立绘：有 PNG 就用 PNG
  // 立绘先探测完再进场景（最多等 1.5 秒；没有的人物继续用 SVG 剪影）
  Y._sprites = {};
  Y._spritesReady = Promise.race([
    Promise.all(Object.entries(D.ASSETS.sprites).map(([k, src]) => probe(src).then(ok => { if (ok) Y._sprites[k] = src; }))),
    new Promise(r => setTimeout(r, 1500))]);
  Y._spritesReady.then(() => { Y._spritesDone = true; });
  // 预载所有场景背景（探测结果有缓存），切场景时不再等图
  setTimeout(() => { for (const k in D.SCENES) firstExisting(D.SCENES[k].img); }, 1500);
  window.__yalta = { get state(){ return S; }, fast: FAST, Y };
  if (/[?&]unlock=all/.test(location.search)) { S.unlocked = D.CHAPTERS.map(c => c.id); }
  if (hadSave || (FAST && /[?&]nointro=1/.test(location.search))) showTitle(); else playIntro();
};
})();
