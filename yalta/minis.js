/* =====================================================================
 * 第一至四幕小游戏（内嵌模块，离线可用；不再用 iframe）
 * 设计原则：动作就是结论。这里不出现任何四选一题。
 * ===================================================================== */
(function(){
"use strict";
const Y = window.Y, D = Y.D, { $, $$, esc, wait, FAST, sfx } = Y;
let closeHandler = null;
function open(title, html, sub){
  $("#miniTitle").innerHTML = esc(title) + (sub ? `<small>${esc(sub)}</small>` : "");
  $("#miniBody").innerHTML = html; $("#miniBody").scrollTop = 0;
  $("#mini").classList.add("on"); sfx.page();
  $("#miniClose").style.visibility = "visible";
}
function close(){ $("#mini").classList.remove("on"); $("#miniBody").innerHTML = ""; Y.afterMini(); }
$("#miniClose").onclick = () => { sfx.click(); if (closeHandler) closeHandler(); else close(); };
function setFlag(f){ Y.S.flags[f] = true; Y.save(); }
async function finish(flag, give, linesAfter){
  close();
  Y.busy = true;
  try {
    if (linesAfter) await Y.lines(linesAfter);
    if (give) await Y.give(give);
    setFlag(flag);
  } finally { Y.endDialogue(); Y.busy = false; Y.afterMini(); }
}
// 拖拽工具：el 可拖；onDrop(x,y) 返回 true 表示被接住
function draggable(el, onDrop, onTap){
  let st = null;
  el.onpointerdown = e => { e.preventDefault(); const r = el.getBoundingClientRect(); st = { x:e.clientX, y:e.clientY, ox:r.left, oy:r.top, moved:false, pid:e.pointerId }; try{ el.setPointerCapture(e.pointerId); }catch(_){} };
  el.onpointermove = e => { if (!st || e.pointerId !== st.pid) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (!st.moved && Math.hypot(dx,dy) > 6) st.moved = true; if (st.moved){ el.style.transform = `translate(${dx}px,${dy}px)`; el.style.zIndex = 50; } };
  const end = e => { if (!st || e.pointerId !== st.pid) return; const s = st; st = null; el.style.transform = ""; el.style.zIndex = "";
    if (e.type === "pointercancel") return;
    if (s.moved) onDrop(e.clientX, e.clientY); else if (onTap) onTap(); };
  el.onpointerup = end; el.onpointercancel = end;
}
// 按住进度
function holdify(btn, dur, onDone, ring){
  let t0 = 0, raf = 0, held = false;
  const step = () => { if (!held) return; const p = Math.min(1, (performance.now()-t0)/dur); if (ring) ring.setAttribute("stroke-dashoffset", String(314*(1-p))); if (p >= 1){ held = false; onDone(); return; } raf = requestAnimationFrame(step); };
  btn.onpointerdown = e => { e.preventDefault(); held = true; t0 = performance.now(); try{ btn.setPointerCapture(e.pointerId); }catch(_){} btn.classList.add("hold"); Y.tone(140,.1,"sine",.03); raf = requestAnimationFrame(step); };
  const up = () => { btn.classList.remove("hold"); if (!held) return; held = false; cancelAnimationFrame(raf); if (ring) ring.setAttribute("stroke-dashoffset","314"); Y.toast("按住别松手。"); };
  btn.onpointerup = up; btn.onpointercancel = up; btn.onpointerleave = up;
  btn.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); held = false; onDone(); } };
}
const RING = `<svg viewBox="0 0 108 108"><circle cx="54" cy="54" r="50" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="5"/><circle class="ring" cx="54" cy="54" r="50" fill="none" stroke="#e05040" stroke-width="5" stroke-dasharray="314" stroke-dashoffset="314"/></svg>`;

/* ======================= 序幕：老照片 ======================= */
async function photo(){
  closeHandler = null;
  const img = await Y.firstExisting([D.ASSETS.photo]);
  const backs = [22,42,62].map(x => `<div class="ppl" style="left:${x-8}%;width:16%;height:46%">${Y.figure("back","full")}</div>`).join("");
  open("投影上的老照片", `<div class="mg-wrap"><div class="mg-tip">一张发黄的黑白照片：一张圆桌，三个背影。照片右边，有个年轻人抱着笔记本站在一旁。<br>点那个年轻人。</div>
    <div class="photobox">${img ? `<div class="pimg" style="background-image:url('${img}')"></div>` : `<div class="pimg" style="background:linear-gradient(#bbb,#999 60%,#777)"></div><div style="position:absolute;left:12%;right:28%;bottom:6%;height:20%;background:#ddd;border-radius:50%"></div>${backs}`}
      <button class="young" id="young" aria-label="拿笔记本的年轻人">${img ? "" : Y.figure("wei","full")}</button></div>
    <div class="mg-src">${img ? "AI生成示意画面" : "示意画面（占位）"} · 照片为虚构道具，人物全部只露背影</div></div>`, "序幕");
  $("#young").onclick = async () => {
    sfx.ok(); close(); Y.busy = true;
    try {
      await Y.lines([["me","你凑近屏幕。那个年轻人的笔记本上，好像写着几个中文字。","虚构"],["me","画面一白。耳边响起汽车引擎声，有雪落在你的脖子里。","虚构"]]);
      setFlag("pro_photo");
    } finally { Y.endDialogue(); Y.busy = false; Y.goalCheck(); }
  };
}

/* ======================= 第一幕：插图钉 ======================= */
function pins(){
  const M = D.MINI.pins, placed = {}; let armed = null;
  closeHandler = null;
  const rivers = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect x="0" y="0" width="100" height="100" fill="#e9dcbc"/>
      <path d="M38 0 Q55 12 70 6 Q85 0 100 8 L100 0Z" fill="#9fb4c0"/>
      <path d="M0 0 L0 30 Q6 26 10 30 Q14 14 22 10 Q30 6 32 0Z" fill="#9fb4c0"/>
      <path d="M26 6 Q22 20 25 32 Q28 44 23 56 Q20 66 24 80" fill="none" stroke="#5f8aa6" stroke-width="1.4"/>
      <path d="M62 10 Q66 22 62 34 Q60 46 64 58 Q66 66 62 76" fill="none" stroke="#5f8aa6" stroke-width="1.4"/>
      <path d="M82 6 Q76 22 80 36 Q84 50 78 64 Q76 74 80 86" fill="none" stroke="#5f8aa6" stroke-width="1.4"/>
      <path d="M0 96 L100 96" stroke="#c9b48a" stroke-width=".5"/></svg>`;
  const lbl = (x,y,t,s="") => `<span style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);font-size:12.5px;color:#3a2a18;white-space:nowrap;${s}">${t}</span>`;
  const city = (x,y,t) => `<span style="position:absolute;left:${x}%;top:${y}%;width:8px;height:8px;margin:-4px;background:#3a2a18;border-radius:50%"></span>` + lbl(x, y+4.5, t);
  open(M.title, `<div class="mg-wrap">
    <div class="mg-tip">把两枚军旗钉拖到战局图上，钉在你在电报和简报里读到的位置（也可以先点旗再点地图）。</div>
    <div class="mapbox" id="mapbox">${rivers}
      ${lbl(26,90,"莱茵河","color:#2f5f80")}${lbl(62,84,"奥得河","color:#2f5f80")}${lbl(80,92,"维斯瓦河","color:#2f5f80")}
      ${city(55,40,"柏林")}${city(82,42,"华沙")}${city(10,58,"巴黎")}${lbl(96,30,"→ 莫斯科")}${lbl(60,6,"波罗的海","color:#2f5f80")}${lbl(10,10,"北海","color:#2f5f80")}
      ${M.zones.map(z => `<div class="zone" data-z="${z.id}" style="left:${z.x}%;top:${z.y}%;width:${z.r*2}%;height:${z.r*2*1.6}%"></div>`).join("")}
      <div id="placedPins"></div>
    </div>
    <div class="tray" id="tray">${M.pins.map(p => `<div class="slot"><div class="flagpin" data-pin="${p.id}" style="left:50%;top:100%"><span class="f" style="background:${p.color}">${esc(p.text)}</span><span class="stick"></span></div></div>`).join("")}</div>
    <div class="meter" id="meter" style="display:none">
      <div class="row"><span style="width:7em">苏军的筹码</span><span class="b"><i id="mR" style="background:#b0261c"></i></span></div>
      <div class="row"><span style="width:7em">美英的筹码</span><span class="b"><i id="mB" style="background:#2c4f86"></i></span></div>
      <p class="mg-tip" id="mText"></p><div style="text-align:center"><button class="btn red" id="pinsDone">收起地图</button></div>
    </div>
    <div class="mg-src">${esc(M.note)}</div></div>`, "第一幕");
  const box = $("#mapbox");
  const zoneAt = (cx, cy) => { const r = box.getBoundingClientRect(); const x = (cx-r.left)/r.width*100, y = (cy-r.top)/r.height*100;
    let best = null; for (const z of M.zones){ const d = Math.hypot(x - z.x, (y - z.y)/1.6); if (d <= z.r + 2 && (!best || d < best.d)) best = { z, d }; } return best && best.z; };
  const tryPlace = async (pid, z) => {
    const p = M.pins.find(q => q.id === pid);
    if (!z){ Y.toast("钉在空白处没有意义。钉到电报里写的那个位置。"); return; }
    if (z.wrong){ sfx.wrong(); Y.toast(z.wrong); return; }
    if (z.id !== p.ok){ sfx.wrong(); Y.toast(p.id === "red" ? "那是西线，是美英军队的方向。" : "那是东线，是苏军的方向。"); return; }
    placed[pid] = z.id; sfx.stamp();
    $("#placedPins").insertAdjacentHTML("beforeend", `<div class="flagpin placed" style="left:${z.x}%;top:${z.y}%"><span class="f" style="background:${p.color}">${esc(p.text)}</span><span class="stick"></span></div>`);
    const tp = $(`#tray [data-pin="${pid}"]`); if (tp) tp.remove();
    $$(".zone", box).forEach(e => e.classList.remove("over"));
    if (Object.keys(placed).length === M.pins.length){
      $("#meter").style.display = ""; await wait(100);
      $("#mR").style.width = "86%"; $("#mB").style.width = "58%";
      $("#mText").textContent = "红钉离柏林只差一指宽。你忽然明白克莱恩说的“牌”是什么意思：谁的军队在哪里，谁在谈判桌上说话就响。";
      $("#pinsDone").onclick = () => finish("a1_pins", null, [["me","你在笔记本上写：三国各带各的筹码来。这是我的推断。","虚构（推断）"]]);
    }
  };
  $$("#tray [data-pin]").forEach(el => draggable(el, (x,y) => tryPlace(el.dataset.pin, zoneAt(x,y)), () => { armed = el.dataset.pin; sfx.click(); $$("#tray [data-pin]").forEach(e => e.style.outline = e === el ? "3px dashed #b0261c" : ""); Y.toast("现在点地图上的位置。"); }));
  $$(".zone", box).forEach(z => z.onclick = () => { if (!armed) { Y.toast("先点一枚旗。"); return; } const id = armed; armed = null; tryPlace(id, M.zones.find(q => q.id === z.dataset.z)); });
}

/* ======================= 第二幕：沿寇松线描边界 ======================= */
function trace(){
  closeHandler = null;
  const P = [[250,30],[262,75],[255,120],[268,165],[262,210],[272,262]];
  const on = new Set(); let path = [], drawing = false, westDone = false;
  open("草图 · 波兰边界", `<div class="mg-wrap">
    <div class="mg-tip">用手指（或鼠标）沿着虚线，把波兰的东部边界描出来。描完再看看西边。</div>
    <div class="tracebox" id="tbox"><svg viewBox="0 0 400 300" id="tsvg">
      <rect width="400" height="300" fill="#efe5cc"/>
      <path d="M${P.map(p=>p.join(" ")).join(" L")}" fill="none" stroke="#8a7658" stroke-width="2" stroke-dasharray="6 6"/>
      <path id="ink" d="" fill="none" stroke="#b0261c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      ${P.map((p,i) => `<circle class="cp" data-cp="${i}" cx="${p[0]}" cy="${p[1]}" r="9"/>`).join("")}
      <text x="282" y="150" font-size="13" fill="#5a3d22">寇松线</text>
      <text x="300" y="60" font-size="12" fill="#8a7658">（东）</text>
    </svg><button class="westbtn" id="west" style="display:none">西部边界？<br>（点这里）</button></div>
    <p class="mg-tip" id="tText"></p>
    <div class="mg-src">示意草图，只画一条线，不画国界（虚构道具）。边界内容：协定原文译文（F08，会议公报“波兰”部分，据《国际条约集（1945—1947）》）</div></div>`, "第二幕");
  const svg = $("#tsvg");
  const toSvg = e => { const r = svg.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*400, (e.clientY-r.top)/r.height*300]; };
  const hit = (x,y) => { P.forEach((p,i) => { if (!on.has(i) && Math.hypot(x-p[0], y-p[1]) < 22){ on.add(i); const c = $(`[data-cp="${i}"]`, svg); c.classList.add("on"); Y.tone(400 + i*60, .06, "triangle", .04); } }); if (on.size === P.length) eastDone(); };
  svg.onpointerdown = e => { e.preventDefault(); drawing = true; try{ svg.setPointerCapture(e.pointerId); }catch(_){} path = [toSvg(e)]; hit(...path[0]); };
  svg.onpointermove = e => { if (!drawing) return; const p = toSvg(e); path.push(p); $("#ink", svg).setAttribute("d", "M" + path.map(q => q.map(v=>v.toFixed(1)).join(" ")).join(" L")); hit(...p); if (path.length % 5 === 0) Y.noise(.04, 3000, .02, 3); };
  svg.onpointerup = svg.onpointercancel = () => { drawing = false; };
  let told = false;
  function eastDone(){
    if (told) return; told = true; sfx.ok();
    $("#tText").textContent = "东部边界大致沿寇松线，个别地段向波兰方向偏离5—8公里。西边呢？";
    $("#west").style.display = "";
    $("#west").onclick = () => {
      if (westDone) return; westDone = true; sfx.pen();
      $("#west").innerHTML = "留待和会<br>最后确定"; $("#west").style.background = "repeating-linear-gradient(45deg,rgba(176,38,28,.08) 0 6px,transparent 6px 12px)";
      $("#tText").innerHTML = "西边的线画不下去，只能留白。纸上空出来的那一块，没有人问过住在那里的人。<br><button class='btn red' id='tDone' style='margin-top:8px'>把草图收好</button>";
      $("#tDone").onclick = () => finish("a2_trace", ["n_border"]);
    };
  }
}

/* ======================= 第二幕：给 reorganized 选一个译法 ======================= */
function word(){
  closeHandler = null;
  const M = D.MINI.word;
  open("打字机 · 波兰声明", `<div class="mg-wrap">
    <div class="mg-tip">声明最后一个关键词还空着。把一个译法拖进空格（或直接点它）。</div>
    <div class="wordline">${esc(M.en).replace("▢", `<span class="wslot" id="wslot">reorganized → ？</span>`)}</div>
    <div class="tiles" id="tiles">${M.tiles.map(t => `<div class="tile" data-t="${esc(t)}">${esc(t)}</div>`).join("")}</div>
    <div class="readings"><div class="reading" id="rM"><b>米沙念出来：</b><br>${esc(M.readings.misha)}</div><div class="reading" id="rD"><b>多萝西念出来：</b><br>${esc(M.readings.dorothy)}</div></div>
    <div class="sigs" id="sigs"></div><p class="mg-tip" id="wText"></p>
    <div class="mg-src">英文：${esc(M.enSrc)}；两种读法：${esc(M.readSrc)}</div></div>`, "第二幕");
  let done = false;
  const fill = async t => {
    if (done) return; done = true; sfx.key();
    $("#wslot").textContent = t; $("#tiles").style.opacity = ".35"; $("#tiles").style.pointerEvents = "none";
    for (let i=0;i<6;i++){ sfx.key(); await wait(70); }
    await wait(300); $("#rM").classList.add("on"); await wait(900); $("#rD").classList.add("on"); await wait(900);
    $("#sigs").innerHTML = `<span class="sig" id="sg">定稿 · 照发</span>`; await wait(50); $("#sg").classList.add("on"); sfx.stamp();
    $("#wText").innerHTML = `你填的是“${esc(t)}”。可不管填哪个，两个人都念出了自己的意思，而章照样盖了下去。<br><button class="btn red" id="wDone" style="margin-top:8px">把声明抽出来</button>`;
    $("#wDone").onclick = () => finish("a2_word", ["n_poland","n_two"], [["misha","至少这个词，我们没有分歧。","虚构"],["me","你没有接话。","虚构"]]);
  };
  const slot = $("#wslot");
  $$(".tile").forEach(el => draggable(el, (x,y) => { const r = slot.getBoundingClientRect(); if (x >= r.left-20 && x <= r.right+20 && y >= r.top-20 && y <= r.bottom+20) fill(el.dataset.t); else Y.toast("拖进红线上的空格。"); }, () => fill(el.dataset.t)));
}

/* ======================= 第三幕：誊写协定 ======================= */
function transcribe(){
  const M = D.MINI.transcribe;
  const terms = M.parts.filter(p => typeof p === "object");
  const got = new Set(Y.S.flags.a3_trans ? terms.map(t => t.zh) : []);
  closeHandler = null;
  open("誊写 · 《关于日本的协定》", `<div class="mg-wrap">
    <div class="mg-tip">按住每一个与中国有关的词（红色下划线），把它一个字一个字誊进笔记本。</div>
    <div class="tgrid"><div class="agree" id="agree">${M.parts.map((p,i) => typeof p === "string" ? esc(p) : `<span class="term" data-k="${i}" tabindex="0">${esc(p.k)}</span>`).join("")}</div>
      <div><div class="plaques" id="plq">${terms.map(t => `<div class="plq ${got.has(t.zh)?"":"blank"}" data-zh="${esc(t.zh)}">${esc(t.zh)}${got.has(t.zh)?'<span class="st">已处置</span>':""}</div>`).join("")}${"<div class='plq blank'>·</div>".repeat(8 - terms.length)}</div>
        <div class="counter" id="cnt"></div>
        <div class="chairbox" id="chair"><svg viewBox="0 0 60 70"><rect x="12" y="4" width="36" height="30" rx="3" fill="#6b4a2a"/><rect x="8" y="34" width="44" height="8" fill="#5b3e22"/><rect x="10" y="42" width="5" height="26" fill="#5b3e22"/><rect x="45" y="42" width="5" height="26" fill="#5b3e22"/></svg><div><b>${esc(M.chair)}</b><div class="small" style="color:#b9a47c">角落里那把空椅子（象征道具，虚构）</div></div></div>
      </div></div>
    <div class="sigs" id="sigs"></div><p class="mg-tip" id="trText"></p>
    <div class="mg-src">${esc(M.src)}</div></div>`, "第三幕");
  const upd = () => { $("#cnt").innerHTML = `与中国有关的词：<b>${got.size}</b> / ${terms.length}　·　签字国：<b>3</b>　·　中国代表：<b>0</b>`; };
  upd();
  $$(".term").forEach(el => {
    const t = M.parts[+el.dataset.k];
    if (got.has(t.zh)) el.classList.add("done");
    holdify(el, FAST ? 60 : 650, () => {
      if (got.has(t.zh)) return;
      got.add(t.zh); el.classList.add("done"); sfx.pen();
      const pl = $(`.plq[data-zh="${t.zh}"]`); pl.classList.remove("blank"); setTimeout(() => { pl.insertAdjacentHTML("beforeend", `<span class="st">已处置</span>`); sfx.stamp(); }, 250);
      upd();
      if (got.size === terms.length) allDone();
    });
  });
  async function allDone(){
    await wait(500);
    $("#sigs").innerHTML = M.signers.map((s,i) => `<span class="sig" data-s="${i}">${esc(s)}</span>`).join("");
    for (const el of $$("#sigs .sig")){ await wait(350); el.classList.add("on"); sfx.pen(); }
    $("#trText").innerHTML = `“外蒙古”“大连”“旅顺港”“满洲”，两条铁路，还有一句“同意”，全是你亲手写下的。签名栏里三个名字，没有中国。<br><button class="btn red" id="trDone" style="margin-top:8px">誊完了</button>`;
    $("#trDone").onclick = () => finish("a3_trans", ["n_terms","n_consent","n_signers"]);
  }
  if (got.size === terms.length) allDone();
}

/* ======================= 第三幕：数日子 ======================= */
function calendar(){
  const M = D.MINI.calendar; closeHandler = null;
  open("墙上的日历", `<div class="mg-wrap"><div class="calbox">
    <div class="mg-tip">${esc(M.startText)}。协定写的是${esc(M.rule)}。<br>拖动滑块，一个月一个月往后数。</div>
    <div class="calpage"><div class="m" id="cm">5月</div><div class="d" id="cd">8</div><div class="y">1945年</div></div>
    <div><input type="range" id="crange" min="0" max="4" step="1" value="0" aria-label="往后数几个月"></div>
    <div class="small" id="cmon">+0 个月</div>
    <p class="mg-tip" id="cText"></p>
    <div class="mg-src">${esc(M.ruleSrc)}；日期：${esc(M.targetSrc)}</div></div></div>`, "第三幕");
  const r = $("#crange"); let done = false;
  r.oninput = () => {
    const n = +r.value; $("#cm").textContent = (5+n) + "月"; $("#cd").textContent = "8"; $("#cmon").textContent = `+${n} 个月`; Y.tone(300+n*80,.05,"triangle",.04);
    const t = $("#cText");
    if (n < 2) t.textContent = "还早。";
    else if (n === 2) t.textContent = "7月8日。两个月到了，苏联还没有宣战。协定写的是“两个月或三个月内”，再往后看。";
    else if (n === 3){ t.innerHTML = `<b style="color:#ffb3a6">${esc(M.targetText)}。</b><br>正好三个月。这一条，苏联做到了，也要写公道。<br><button class="btn red" id="cDone" style="margin-top:8px">记下来</button>`; if (!done){ done = true; sfx.stamp(); } $("#cDone").onclick = () => finish("a3_cal", ["n_war"]); }
    else t.textContent = "9月8日，已经超过期限了。可史实是，8月8日就宣战了。往回拨一格。";
  };
}

/* ======================= 第三幕：封缄 ======================= */
function seal(){
  const M = D.MINI.seal; closeHandler = null;
  open("封缄", `<div class="mg-wrap" style="text-align:center">
    <div class="mg-tip">把誊好的协定装进信封。按住火漆印章不放，等红圈走满。</div>
    <div class="envelope" id="env"><span class="lbl2">绝密 · 不入公报</span><div class="wax">封</div></div>
    <div class="chairbox" id="chair" style="max-width:420px;margin:10px auto"><svg viewBox="0 0 60 70"><rect x="12" y="4" width="36" height="30" rx="3" fill="#6b4a2a"/><rect x="8" y="34" width="44" height="8" fill="#5b3e22"/><rect x="10" y="42" width="5" height="26" fill="#5b3e22"/><rect x="45" y="42" width="5" height="26" fill="#5b3e22"/></svg><div><b>${esc(D.MINI.transcribe.chair)}</b></div></div>
    <div style="display:flex;justify-content:center;margin:12px 0"><button class="holdbtn" id="sealBtn" aria-label="按住盖火漆">${RING}火漆</button></div>
    <div id="caps">${M.caption.map(c => `<p class="capline">${esc(c[0])}<small>${esc(c[1])}</small></p>`).join("")}</div>
    <div id="sDoneWrap"></div></div>`, "第三幕");
  const b = $("#sealBtn");
  holdify(b, FAST ? 80 : 1200, async () => {
    sfx.stamp(); $("#env").classList.add("sealed"); b.disabled = true; b.style.opacity = .4;
    await wait(500); $("#chair").classList.add("dim");
    for (const p of $$("#caps .capline")){ await wait(900); p.classList.add("on"); sfx.page(); }
    $("#sDoneWrap").innerHTML = `<button class="btn red" id="sDone" style="margin-top:8px">吹灭蜡烛</button>`;
    $("#sDone").onclick = () => finish("a3_seal", null, [["me","火漆还是温的。你把信封递给克莱恩，他把它锁进了铁皮箱。","虚构"],["me","空椅子在暗处，看不清了。","虚构"]]);
  }, $(".ring", b));
}

/* ======================= 第四幕：档案抽屉 + 时间墙 ======================= */
function drawers(){
  const M = D.MINI.drawers; closeHandler = null;
  const pinned = Object.assign({}, Y.S.flags.a4_time ? Object.fromEntries(M.docs.map(d => [d, D.NB[d].year])) : (Y.S._a4pinned || {}));
  let hand = null;
  open("档案柜与时间墙", `<div class="mg-wrap">
    <div class="mg-tip">拉开抽屉取出档案，再点时间墙上对应的年份把它钉上去。每钉一份，墙上的两条线就往前走一段。</div>
    <div class="tgrid"><div><div class="drawers" id="drs">${M.docs.map(d => `<button class="drw ${pinned[d]?"empty":""}" data-d="${d}">${esc(M.drawerLabels[d])}</button>`).join("")}</div>
      <div class="docheld" id="held"><small>手里还没有档案。</small></div></div>
      <div><div class="legend"><span><i style="background:#2c4f86"></i>美苏关系</span><span><i style="background:#b0261c"></i>中苏关系</span></div><div class="small" style="text-align:center;color:#b9a47c">${esc(M.note)}</div></div></div>
    <div class="wall" id="wall"><svg id="curves"></svg><div class="years" id="years">${M.years.map(y => `<div class="yr" data-y="${y}"><h5>${y}</h5></div>`).join("")}</div></div>
    <p class="mg-tip" id="dText"></p></div>`, "第四幕");
  const drawPinned = () => {
    $$(".yr").forEach(el => { const y = el.dataset.y; el.innerHTML = `<h5>${y}</h5>` + M.docs.filter(d => pinned[d] === y).map(d => `<div class="doc">${esc(D.NB[d].title.replace(/^\d{4}年(\d+月\d+日)?\s*·\s*/,""))}</div>`).join(""); });
    drawCurves();
  };
  const drawCurves = () => {
    const wall = $("#wall"), years = $("#years"), svg = $("#curves"); if (!svg) return;
    const W = years.scrollWidth; svg.setAttribute("viewBox", `0 0 ${W} 120`); svg.style.width = W + "px";
    const xs = {}; $$(".yr").forEach(el => xs[el.dataset.y] = el.offsetLeft + el.offsetWidth/2 - years.offsetLeft + 6);
    const have = M.years.filter(y => M.docs.some(d => pinned[d] === y));
    const line = (vals, color, lab) => { if (!have.length) return ""; const pts = have.map(y => [xs[y], 110 - vals[y]*24]); const last = pts[pts.length-1];
      return `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${color}"/>`).join("")}<text x="${last[0]+6}" y="${last[1]+4}" font-size="11" fill="${color}">${lab}</text>`; };
    svg.innerHTML = `<text x="4" y="12" font-size="10" fill="#3a2a18">同盟</text><text x="4" y="112" font-size="10" fill="#3a2a18">对抗</text>` + line(M.usSov, "#2c4f86", "美苏") + line(M.sinoSov, "#b0261c", "中苏");
  };
  drawPinned();
  $$(".drw").forEach(b => b.onclick = () => {
    const d = b.dataset.d; if (pinned[d]) return;
    sfx.drawer(); $$(".drw").forEach(x => x.classList.toggle("open", x === b));
    hand = d; const c = D.NB[d];
    $("#held").innerHTML = `<b>${esc(c.title)}</b><br>${esc(c.text)}<small>来源：${esc(c.src)}</small>`;
    $$(".yr").forEach(y => y.classList.add("armed"));
  });
  $$(".yr").forEach(el => el.onclick = async () => {
    if (!hand){ Y.toast("先拉开一个抽屉，取出档案。"); return; }
    const d = hand, y = el.dataset.y;
    if (D.NB[d].year !== y){ sfx.wrong(); el.animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:300}); Y.toast("再看一眼档案上的日期。"); return; }
    pinned[d] = y; Y.S._a4pinned = pinned; Y.save(); hand = null; sfx.stamp();
    $(`.drw[data-d="${d}"]`).classList.add("empty"); $(`.drw[data-d="${d}"]`).classList.remove("open");
    $("#held").innerHTML = `<small>钉好了。</small>`; $$(".yr").forEach(x => x.classList.remove("armed"));
    drawPinned();
    if (!Y.S.nb.includes(d)) { Y.S.nb.push(d); Y.S.newNb++; Y.save(); }
    if (M.docs.every(x => pinned[x])) {
      await wait(400);
      $("#dText").innerHTML = `线走到1955年：美苏对抗，中苏结盟。一本讲义就要在这个节点上写成。<br>你忽然想起那页复印件。<button class="btn red" id="dDone" style="margin-top:8px">合上抽屉</button>`;
      $("#dDone").onclick = () => finish("a4_time", null, [["me","同一场会，1945年的公报里没有写，1946年才公布，到了1955年，又被写成了另一个样子。","虚构（推断）"],["gray","签名，日期，别折角。……你在发什么呆？","虚构"]]);
    }
  });
  Y.onResize = () => { if ($("#curves")) drawCurves(); };
}

const TABLE = { photo, pins, trace, word, transcribe, calendar, seal, drawers };
Y.openMini = name => { if (Y.busy) return; (TABLE[name] || (() => Y.toast("未知小游戏：" + name)))(); };
})();
