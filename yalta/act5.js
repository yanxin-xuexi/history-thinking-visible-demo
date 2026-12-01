/* =====================================================================
 * 第五幕「1955年的讲义」：沿用 v2 的机制（红蓝笔／线索板／批注＋盖章／结局）
 * 新增：魏安德笔记本里的1945年记忆可以当依据、钉上线索板，划到某些句子时会闪回
 * ===================================================================== */
(function(){
"use strict";
const Y = window.Y, D = Y.D, { $, $$, esc, wait, FAST, sfx } = Y;
const S5 = () => Y.S.a5;
const card = id => D.CARDS.find(c => c.id === id);
const C = D.CLOCK;
const say = (w, t, o) => Y.say(w, t, o);

/* ---------- 时钟与夜色 ---------- */
Y.clockText = function(){
  const S = S5(); const t = (C.start + S.min) % 1440, h = Math.floor(t/60), m = t % 60, mm = String(m).padStart(2,"0");
  const left = Math.max(0, C.dawn + 1440 - (C.start + S.min));
  const pre = (h >= 21 || h < 1) ? "夜" : (h < 5 ? "凌晨" : "拂晓");
  const hh = h > 12 ? h - 12 : h;
  return `${pre} ${hh}:${mm}<small>${left > 0 ? "离天亮 " + (left/60).toFixed(1).replace(/\.0$/,"") + " 小时" : "天亮了"}</small>`;
};
Y.advance = function(kind){
  const S = S5();
  S.min = Math.min(S.min + (C.cost[kind] || 0), (C.dawn + 1440 - C.start) + 20);
  const t = (C.start + S.min) % 1440;
  if (!S.midTold && t < 12*60){ S.midTold = true; Y.toast("过了午夜。楼里只剩你和教务处那盏灯。"); }
  if (!S.dawnTold && t >= 5*60 && t < 12*60){ S.dawnTold = true; Y.toast("窗外泛白了。天快亮了。"); }
  Y.renderHUD(); Y.renderNight(); Y.save();
};
Y.renderNight = function(){
  const n = $(".night"); if (!n || Y.S.ch !== "a5") return;
  const span = (C.dawn + 1440 - C.start), p = Math.min(1, S5().min / span);
  const a = p < .7 ? .6 + p*.08 : .656 - (p-.7)/.3 * .45;
  const r = Math.round(8 + p*p*90), g = Math.round(12 + p*p*55), b = Math.round(38 - p*p*10);
  const k = (Y.scene().nightScale || 1);
  n.style.background = `rgba(${r},${g},${b},${(a*k).toFixed(3)})`;
};

/* ---------- CSS 场景（资料室、走廊），人物由引擎画 ---------- */
Y.act5BG = function(css){
  if (css === "archive") return `<div class="bg bg-archive">
     <div class="shelf" style="left:2%;width:18%"></div><div class="shelf" style="left:21%;width:18%"></div><div class="shelf" style="left:40%;width:18%"></div>
     <div class="cork"><i style="left:8%;top:10%"></i><i style="left:60%;top:18%;transform:rotate(6deg)"></i><i style="left:30%;top:58%;transform:rotate(-5deg)"></i></div>
     <div class="table"></div><div class="cabinet"></div><div class="clip"></div><div class="lampbody"></div></div>`;
  if (css === "corridor") return `<div class="bg bg-corridor">
     <div class="cw ceil"></div><div class="cw left"></div><div class="cw right"></div><div class="cw wain l"></div><div class="cw wain r"></div><div class="cw floor"></div>
     <div class="endwall"><div class="win"></div></div><div class="door-end"><div class="sign">资料室</div></div>
     <div class="door-l"><div class="sign">教室</div></div><div class="door-r"><div class="sign">教务处</div></div>
     <div class="notice"><i style="left:8%;top:8%;width:50%;height:40%"></i><i style="left:62%;top:14%;width:30%;height:30%"></i><i style="left:20%;top:56%;width:60%;height:34%"></i></div>
     <div class="wclock"></div><div class="flask"></div></div>`;
  return "";
};

/* ---------- 线索 / 依据：讲义线索 ＋ 笔记本记忆 ---------- */
function clue(id){
  if (D.CLUES[id]) return D.CLUES[id];
  const n = D.NB[id]; if (n && n.dim) return { dim:n.dim, from:"魏安德的笔记本 · " + n.title, text:n.text, src:n.src, nb:true };
  return null;
}
function boardClues(){ return [...S5().inv.filter(id => D.CLUES[id]), ...Y.S.nb.filter(id => D.NB[id] && D.NB[id].dim)]; }
function ev(id){
  if (D.EVIDENCE[id]) return D.EVIDENCE[id];
  const n = D.NB[id]; if (n && n.a5) return { fit:n.a5.fit, text:n.text, src:"魏安德的笔记本（1945年亲历）· " + n.src, nb:true };
  return null;
}
function evList(){ return [...S5().inv.filter(id => D.EVIDENCE[id]), ...Y.S.nb.filter(id => D.NB[id] && D.NB[id].a5)]; }
const dimOK = (c, pid) => Array.isArray(c.dim) ? c.dim.includes(pid) : c.dim === pid;

Y.curTask = function(){
  const S = S5();
  if (!S.l1.done) return D.TASKS[0]; if (!S.l2.done) return D.TASKS[1]; if (!S.note.stamped) return D.TASKS[2]; return D.TASKS[3];
};

/* ---------- 卷宗 ---------- */
Y.openInv = function(){
  if (Y.busy) return; sfx.page(); const S = S5(); S.newInv = 0;
  const sec = (title, ids) => ids.length ? `<div class="invsec"><h3>${title}</h3>${ids.map(id => { const it = Y.itemText(id); return `<div class="item">${esc(it.t)}<small>${esc(it.from)}</small></div>`; }).join("")}</div>` : "";
  const tasks = D.TASKS.map((t,i) => { const done = [S.l1.done, S.l2.done, S.note.stamped, !!S.ending][i]; return `<div class="task"><span class="ck">${done ? "✓" : ""}</span><div>${esc(t.text)}${t.q !== undefined ? `<div class="small muted">对应试题 ${esc(D.QUESTIONS[t.q])}</div>` : ""}</div></div>`; }).join("");
  $("#invBody").innerHTML = `<div class="invsec"><h3>今晚的任务</h3>${tasks}</div>` +
    sec("线索", S.inv.filter(id => D.CLUES[id])) + sec("资料卡", S.inv.filter(id => D.EVIDENCE[id])) + sec("道具", S.inv.filter(id => D.TOOLS[id])) +
    `<p class="small">另有 <b>${Y.S.nb.length}</b> 页“魏安德的笔记本”，在底栏“笔记本”里。里面标了“可作批注依据”“可钉上线索板”的，今晚都用得上。</p>` +
    `<p class="small muted">剧情与人物为虚构；讲义原文与提示依据${esc(D.SOURCE)}。</p>`;
  Y.openOv("inv"); Y.renderBar();
};

/* ---------- 讲义 ---------- */
let lecView = "cover";
Y.openLecture = function(){ if (Y.busy) return; sfx.page(); lecView = Y.S.flags.opened ? "page" : "cover"; renderLecture(); Y.openOv("lecture"); };
function renderLecture(){
  const S = S5(), body = $("#lecBody"), tools = $("#lecTools");
  if (lecView === "cover"){
    $("#lecTitle").textContent = "世界通史讲义";
    body.innerHTML = `<div class="cover" id="coverBtn" role="button" tabindex="0"><div class="s">学院教务处 增订</div><div class="t">世界通史讲义</div><div class="s">一九五五年</div><div class="s" style="font-size:16px">供中国学员使用</div><div class="open">轻点翻开</div></div>`;
    tools.innerHTML = "";
    $("#coverBtn").onclick = async () => { if (Y.busy) return; Y.busy = true; await Y.give(["K3"], $("#coverBtn")); sfx.page(); Y.S.flags.opened = true; lecView = "page"; Y.save(); Y.busy = false; renderLecture(); };
    return;
  }
  const noteMode = S.l1.done, L = S.l1;
  $("#lecTitle").textContent = noteMode ? "讲义 · 写批注" : "讲义 · 用笔划出史实与观点";
  const text = D.LAYOUT.map(x => { const c = card(x); if (!c) return esc(x);
    const m = L.marks[x]; const cls = m ? (m === "gray" ? "gray" : m) : "";
    const pick = noteMode && S.note.sid === x && !S.note.pasted ? " pick" : "";
    return `<span class="sen ${cls}${pick}" data-s="${x}">${esc(c.text)}<sup>${D.CARDS.indexOf(c)+1}</sup></span>`; }).join("");
  const grayNotes = D.CARDS.filter(c => L.marks[c.id] === "gray").map(c => `<div class="mn">${D.CARDS.indexOf(c)+1}：可查证——${esc(c.factPart)}；主观——${esc(c.subjPart)}</div>`).join("");
  body.innerHTML = `<div class="page paper" id="page"><div><h3>……克里米亚会议……</h3><p class="passage" id="passage">${text}</p><p class="small muted" style="text-indent:0;margin:6px 0 0">（材料节选，句子逐字取自2026年山东卷第18题）</p></div>
     <div class="margin" id="margin">${grayNotes ? `<div class="small muted">页边小字</div>${grayNotes}` : ""}${S.note.pasted ? slipHTML() : ""}</div><svg id="ink"></svg></div>
     ${noteMode && !S.note.stamped ? notePanelHTML() : ""}
     ${S.note.stamped ? `<p style="text-align:center;color:#efe2c4" class="small">批注已贴好、盖了章。去教务处走廊找老周交讲义。</p>` : ""}`;
  if (!noteMode){
    tools.innerHTML = `<div class="tools"><button class="tool blue ${S.tool==="fact"?"on":""}" data-tool="fact"><span class="pen"></span>蓝铅笔·史实</button><button class="tool red ${S.tool==="opinion"?"on":""}" data-tool="opinion"><span class="pen"></span>红笔·观点</button></div>`;
    $("#lecTitle").innerHTML = `讲义 · 已划 ${Object.keys(L.marks).length}/${D.CARDS.length} <span style="font-size:12px;font-weight:400;letter-spacing:0;color:#b9a47c">选笔，在句子上划一道或轻点</span>`;
    $$("[data-tool]", tools).forEach(b => b.onclick = () => { S.tool = b.dataset.tool; sfx.click(); Y.save(); renderLecture(); });
  } else tools.innerHTML = "";
  bindPassage(noteMode);
  if (noteMode && !S.note.stamped) bindNotePanel();
}
function bindPassage(noteMode){
  const S = S5(), pas = $("#passage"), ink = $("#ink"), page = $("#page");
  if (!pas) return; let st = null;
  pas.onpointerdown = e => {
    const s = e.target.closest(".sen"); if (!s || Y.busy) return;
    if (noteMode){ if (!S.note.pasted){ S.note.sid = s.dataset.s; sfx.click(); Y.save(); renderLecture(); } return; }
    const pr = page.getBoundingClientRect();
    st = { sid:s.dataset.s, pts:[[e.clientX-pr.left, e.clientY-pr.top]], pid:e.pointerId, moved:false };
    ink.setAttribute("width", page.offsetWidth); ink.setAttribute("height", page.offsetHeight);
    ink.innerHTML = `<path d="" fill="none" stroke="${S.tool==="fact"?"#2c4f86":"#b0261c"}" stroke-width="${S.tool==="fact"?3:4}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
    s.classList.add("hover");
  };
  pas.onpointermove = e => { if (!st || e.pointerId !== st.pid) return; const pr = page.getBoundingClientRect(); st.pts.push([e.clientX-pr.left, e.clientY-pr.top]);
    if (Math.abs(st.pts[st.pts.length-1][0] - st.pts[0][0]) > 6) st.moved = true;
    $("path", ink).setAttribute("d", "M" + st.pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L"));
    if (st.moved && st.pts.length % 4 === 0) Y.noise(.05, 3000, .02, 3); };
  const end = e => { if (!st || e.pointerId !== st.pid) return; const sid = st.sid; st = null;
    $$(".sen.hover").forEach(x => x.classList.remove("hover"));
    const p = $("path", ink); if (p){ p.style.transition = "opacity .5s"; p.style.opacity = "0"; }
    if (e.type === "pointercancel") return; markSentence(sid, S.tool); };
  pas.onpointerup = end; pas.onpointercancel = end;
}
async function flash(c){
  // 闪回：笔记本里有对应的1945年记忆时才出现
  if (!c.flash || !D.FLASH[c.id] || !c.flash.some(id => Y.S.nb.includes(id))) return;
  await say("me", D.FLASH[c.id], { tag:"闪回 · 1945", src:"虚构情节；所引史实见笔记本卡面来源" });
}
async function markSentence(sid, tool){
  const S = S5(), L = S.l1, c = card(sid);
  if (L.marks[sid]){ Y.toast("这句已经划过了。"); return; }
  Y.busy = true; sfx.pen();
  try {
    if (c.answer === "gray"){
      await say("zhou", `“${c.text}”——你用${tool==="fact"?"蓝铅笔":"红笔"}划？说说理由。`, {tag:"（你想起老周的话）"});
      const r = await Y.choose(D.GRAY_REASONS);
      if (r.ok){ L.marks[sid] = "gray"; L.order.push(sid); Y.advance("mark"); await say("me", `你在页边写了一行小字：可查证——${c.factPart}；主观——${c.subjPart}。`); }
      else { L.errors++; sfx.wrong(); await say("zhou", r.hint, {tag:"（回想）", src:"官方解析"}); }
    } else if (c.answer === tool){
      L.marks[sid] = tool; L.order.push(sid); Y.advance("mark"); Y.save(); renderLecture(); await flash(c);
    } else {
      L.errors++; sfx.wrong();
      await say("zhou", D.HINTS.definition, {tag:"（你想起老周的话）", src:"官方解析"});
      await say("zhou", (c.answer === "fact" ? D.HINTS.factRule + "不能因为讲义有立场，就把每一句都当观点。" : D.HINTS.opinionRule), {tag:"（回想）", src:"官方解析"});
      if (L.errors === 3) await say("me", "（官方答题分析：" + D.HINTS.l1Confused + "）你揉了揉眼睛，慢一点。");
    }
    Y.save();
    if (Object.keys(L.marks).length === D.CARDS.length && !L.done){
      Y.endDialogue(); renderLecture();
      L.done = true; Y.S.score += L.errors <= 2 ? 3 : (L.errors <= 5 ? 2 : 1); Y.save();
      await say("me", "十一句都划完了。蓝的、红的，还有几句两种颜色叠在一起。");
      await say("zhou", D.HINTS.l1Done, {tag:"（回想）", src:"官方解析"});
      await say("me", "最后那几句，美英、苏联……为什么偏偏这么写？你把它抄进了卷宗。");
      await Y.give(["K5"], $("#page"));
      if (Y.S.nb.includes("n_terms")){
        await say("me", "你又从头到尾看了一遍这一页。旅顺、大连、外蒙古……一个字也没有。笔记本上，那几个地名还是你自己的笔迹。", { src:"虚构；材料为节选，只就这一页而言" });
        await Y.give(["K7"], $("#page"));
      }
      Y.toast("任务完成：划出史实与观点");
    }
  } finally { Y.endDialogue(); Y.busy = false; if ($("#lecture").classList.contains("on")) renderLecture(); Y.renderObjective(); }
}
function slipHTML(){
  const S = S5(), n = S.note, t = D.TARGETS.find(x => x.id === n.target), c = n.sid ? card(n.sid) : null;
  return `<div class="slip ${S._justPasted ? "paste" : ""}" id="slip"><b>校对批注</b>（针对${esc(t ? t.text : "")}${c ? "·第" + (D.CARDS.indexOf(c)+1) + "句" : ""}）<br>
    建议${esc(n.mode)}：${esc(n.text)}<br>依据：${n.ev.map(id => esc(ev(id).text.replace(/^（小林记得的）/,"").replace(/。$/,""))).join("；")}<br>理由：${esc(n.reason)}
    ${n.stamped ? `<div class="stampmark ${S._justStamped ? "hit" : ""}">校对<br>教务处</div><div style="height:60px"></div>` : ""}</div>`;
}
function notePanelHTML(){
  const S = S5(), n = S.note;
  if (!S.l2.done) return `<div class="notepanel"><b>还不能下笔。</b><p class="small">讲义为什么这样写，你还没想清楚。先去线索板把线索连起来（资料室墙上，或底栏“线索板”）。</p></div>`;
  if (n.pasted) return `<div class="notepanel"><h4>盖校对章</h4><p class="small">按住印章不放，等红圈走满。</p>
     <div class="holdwrap"><button id="stampBtn" aria-label="按住盖章"><svg viewBox="0 0 108 108"><circle cx="54" cy="54" r="50" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="5"/><circle id="ring" cx="54" cy="54" r="50" fill="none" stroke="#e05040" stroke-width="5" stroke-dasharray="314" stroke-dashoffset="314"/></svg>校对章</button><span class="small muted">盖下去就交了，改不了了。</span></div></div>`;
  const evs = evList();
  return `<div class="notepanel" id="np">
    <div class="small muted">${esc(D.QUESTIONS[2])}</div>
    <h4>① 贴在哪一句旁边？ <span class="small muted">${n.sid ? "第" + (D.CARDS.indexOf(card(n.sid))+1) + "句" : "轻点上面讲义里的句子（可不选）"}</span></h4>
    <h4>② 修改还是补充？</h4><div class="chips">${["修改","补充"].map(m => `<button class="chip ${n.mode===m?"on":""}" data-mode="${m}">${m}</button>`).join("")}</div>
    <h4>③ 针对哪一方面？</h4><div class="chips">${D.TARGETS.map(t => `<button class="chip ${n.target===t.id?"on":""}" data-tgt="${t.id}">${t.text}</button>`).join("")}</div>
    <h4>④ 挑依据（1—2张）<span class="small muted">　带“1945年亲历”的来自你的笔记本</span></h4>
    ${evs.length ? evs.map(id => { const e = ev(id); return `<button class="evc ${n.ev.includes(id)?"on":""}" data-ev="${id}">${esc(e.text)}<small>${esc(e.src)}</small></button>`; }).join("") : `<p class="small" style="color:var(--red)">还没有依据。${esc(D.HINTS.l3Narrow)}</p>`}
    <h4>⑤ 纸条上写：</h4>
    <textarea id="ntext" placeholder="建议改成什么，或补充什么">${esc(n.text)}</textarea>
    <textarea id="nreason" placeholder="理由：这样改，为什么更接近历史真实？" style="margin-top:6px">${esc(n.reason)}</textarea>
    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn red" id="pasteBtn">贴到页边</button></div></div>`;
}
function keep(fn){ const b = $("#lecBody"), y = b.scrollTop; Y.save(); fn(); b.scrollTop = y; }
function bindNotePanel(){
  const n = S5().note;
  $$("[data-mode]").forEach(b => b.onclick = () => { n.mode = b.dataset.mode; sfx.click(); keep(renderLecture); });
  $$("[data-tgt]").forEach(b => b.onclick = () => { n.target = b.dataset.tgt; sfx.click(); keep(renderLecture); });
  $$("[data-ev]").forEach(b => b.onclick = () => { const id = b.dataset.ev; sfx.click();
    if (n.ev.includes(id)) n.ev = n.ev.filter(x => x !== id); else if (n.ev.length < 2) n.ev.push(id); else Y.toast("最多两张");
    keep(renderLecture); });
  const t = $("#ntext"), r = $("#nreason");
  if (t){ t.oninput = () => { n.text = t.value; Y.save(); }; r.oninput = () => { n.reason = r.value; Y.save(); }; }
  const p = $("#pasteBtn"); if (p) p.onclick = pasteNote;
  const sb = $("#stampBtn"); if (sb) bindStamp(sb);
}
async function pasteNote(){
  const S = S5(), n = S.note; if (Y.busy) return;
  n.text = $("#ntext").value.trim(); n.reason = $("#nreason").value.trim();
  Y.busy = true;
  try {
    if (!n.target){ await say("zhou", "意见针对的是什么？背景、决议内容，还是影响？先想定。", {tag:"（回想）"}); return; }
    if (!n.ev.length){ await say("zhou", "意见要有依据，空口说不行。", {tag:"（回想）"}); await say("me", "（官方答题分析：" + D.HINTS.l3Narrow + "）"); return; }
    if (n.text.replace(/\s/g,"").length < 6){ await say("me", "纸条上还没写清楚：改成什么，或补充什么。"); return; }
    if (/(偏见|宣传|作废|胡说)/.test(n.text) && n.text.replace(/\s/g,"").length < 25){ await say("zhou", "这是评价，不是校对意见。指出改哪一处、改成什么、依据是什么。", {tag:"（回想）"}); return; }
    n.pasted = true; S._justPasted = true; Y.advance("note"); sfx.page();
    Y.endDialogue(); renderLecture(); S._justPasted = false;
    await wait(500);
    await say("me", "你把纸条抹上糨糊，贴在页边，用指甲压平了四个角。");
  } finally { Y.endDialogue(); Y.busy = false; Y.save(); }
}
function bindStamp(btn){
  let t0 = 0, raf = 0, held = false;
  const ring = $("#ring"), DUR = FAST ? 300 : 1100;
  const step = () => { if (!held) return; const p = Math.min(1, (performance.now() - t0) / DUR); ring.setAttribute("stroke-dashoffset", String(314 * (1 - p))); if (p >= 1){ held = false; doStamp(); return; } raf = requestAnimationFrame(step); };
  btn.onpointerdown = e => { e.preventDefault(); held = true; t0 = performance.now(); try{ btn.setPointerCapture(e.pointerId); }catch(_){} Y.tone(140,.1,"sine",.03); raf = requestAnimationFrame(step); };
  const up = () => { if (!held) return; held = false; cancelAnimationFrame(raf); ring.setAttribute("stroke-dashoffset","314"); Y.toast("按住别松手，等红圈走满。"); };
  btn.onpointerup = up; btn.onpointercancel = up; btn.onpointerleave = up;
  btn.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); doStamp(); } };
}
async function doStamp(){
  const S = S5(), n = S.note; if (n.stamped) return;
  sfx.stamp(); n.stamped = true; S._justStamped = true; Y.advance("stamp");
  const good = n.ev.filter(id => !ev(id).bad);
  let sc = 0; if (good.length) sc += 2;
  if (good.some(id => ev(id).fit.includes(n.target))) sc += 1;
  if (n.reason.replace(/\s/g,"").length >= 20) sc += 1;
  if (good.some(id => ev(id).nb)) sc += 1;   // 用上了亲历的史实
  n.t3score = sc; Y.S.score += sc; Y.save();
  renderLecture(); S._justStamped = false;
  const pg = $("#page"); if (pg) pg.animate([{transform:"translateY(0)"},{transform:"translateY(4px)"},{transform:"translateY(0)"}],{duration:180});
  Y.busy = true;
  await wait(600);
  await say("me", "“咚”的一声。红印子半干，边上洇开一点。");
  await say("me", "讲义校完了。该去教务处找老周了。");
  Y.endDialogue(); Y.busy = false; Y.toast("任务完成：批注已盖章"); Y.renderObjective();
}

/* ---------- 线索板 ---------- */
let bsel = null;
Y.openBoard = function(){ if (Y.busy) return; sfx.page(); bsel = null; renderBoard(); Y.openOv("board"); };
function renderBoard(){
  const L = S5().l2, body = $("#boardBody");
  const clues = boardClues();
  const cnt = p => Object.values(L.links).filter(x => x === p).length;
  body.innerHTML = `<svg id="strings"></svg>
    <div class="pins">${D.PINS.map(p => `<div class="pinc ${cnt(p.id)?"ok":""}" data-pin="${p.id}" role="button" tabindex="0">${esc(p.text)}<span class="n">${cnt(p.id) ? "已连 " + cnt(p.id) + " 条" : "把线索连到这里"}</span></div>`).join("")}</div>
    <p class="small" style="max-width:900px;margin:14px auto 0;color:#2a1c0e;text-align:center">${esc(D.QUESTIONS[1])}　按住一张纸条拖到钉子上，或先点纸条再点钉子。${clues.length < 6 ? "<br>线索还不够？四处看看，问问老周和小林。" : ""}</p>
    <div class="notes">${clues.map(id => { const c = clue(id); return `<button class="note ${L.links[id]?"linked":""} ${bsel===id?"sel":""}" data-note="${id}" ${c.nb ? 'style="background:#f3ead2"' : ""}><small>${esc(c.from)}</small>${esc(c.text)}</button>`; }).join("") || `<p>板上还是空的。</p>`}</div>
    <div class="boardbar">${L.done ? `<span style="color:#fff3d6">已理清。</span>` : `<button class="btn red" id="boardDone">就这些了</button>`}</div>`;
  requestAnimationFrame(() => drawStrings());
  bindBoard();
}
function centerOf(el, body, top){ const r = el.getBoundingClientRect(), b = body.getBoundingClientRect(); return [r.left - b.left + r.width/2 + body.scrollLeft, (top ? r.top + 4 : r.top + r.height/2) - b.top + body.scrollTop]; }
function drawStrings(extra){
  const body = $("#boardBody"), svg = $("#strings"); if (!svg) return;
  svg.setAttribute("width", body.scrollWidth); svg.setAttribute("height", body.scrollHeight);
  let html = "";
  for (const [cid, pid] of Object.entries(S5().l2.links)){
    const n = $(`[data-note="${cid}"]`, body), p = $(`[data-pin="${pid}"]`, body); if (!n || !p) continue;
    const [x1,y1] = centerOf(n, body, true), [x2,y2] = centerOf(p, body, false);
    const my = Math.max(y1, y2) + 30;
    html += `<path d="M${x1} ${y1} Q${(x1+x2)/2} ${my} ${x2} ${y2 + 30}" fill="none" stroke="#b3241a" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`;
  }
  if (extra) html += `<line x1="${extra[0]}" y1="${extra[1]}" x2="${extra[2]}" y2="${extra[3]}" stroke="#b3241a" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  svg.innerHTML = html;
}
function bindBoard(){
  const body = $("#boardBody"); body.onscroll = () => drawStrings();
  let dr = null;
  $$("[data-note]", body).forEach(n => {
    n.onpointerdown = e => { if (Y.busy) return; dr = { id:n.dataset.note, el:n, x:e.clientX, y:e.clientY, moved:false, pid:e.pointerId }; try{ n.setPointerCapture(e.pointerId); }catch(_){} };
    n.onpointermove = e => { if (!dr || e.pointerId !== dr.pid) return;
      if (!dr.moved && Math.hypot(e.clientX-dr.x, e.clientY-dr.y) > 8) dr.moved = true;
      if (dr.moved){ const [x1,y1] = centerOf(dr.el, body, true), b = body.getBoundingClientRect();
        drawStrings([x1, y1, e.clientX - b.left + body.scrollLeft, e.clientY - b.top + body.scrollTop]);
        $$(".pinc").forEach(p => p.classList.remove("over")); const el = document.elementFromPoint(e.clientX, e.clientY); const p = el && el.closest("[data-pin]"); if (p) p.classList.add("over"); } };
    const end = e => { if (!dr || e.pointerId !== dr.pid) return; const d = dr; dr = null;
      $$(".pinc").forEach(p => p.classList.remove("over"));
      if (d.moved){ const el = document.elementFromPoint(e.clientX, e.clientY); const p = el && el.closest("[data-pin]"); drawStrings(); if (p && e.type !== "pointercancel") linkClue(d.id, p.dataset.pin); }
      else { bsel = bsel === d.id ? null : d.id; sfx.click(); $$("[data-note]").forEach(x => x.classList.toggle("sel", x.dataset.note === bsel)); $$(".pinc").forEach(p => p.classList.toggle("armed", !!bsel)); } };
    n.onpointerup = end; n.onpointercancel = end;
  });
  $$("[data-pin]", body).forEach(p => p.onclick = () => { if (bsel){ const id = bsel; bsel = null; linkClue(id, p.dataset.pin); } else Y.toast("先点一张纸条，再点钉子。"); });
  const done = $("#boardDone"); if (done) done.onclick = boardDone;
}
async function linkClue(cid, pid){
  if (Y.busy) return; const c = clue(cid), L = S5().l2;
  if (L.links[cid] === pid) return;
  Y.busy = true;
  try {
    if (!c.dim){
      sfx.snap(); const el = $(`[data-note="${cid}"]`); el && el.classList.add("snap");
      if (!L.bad[cid]) L.bad[cid] = 1; Y.save();
      await say("me", "线一拉过去，图钉就松了。这条站不住。");
      await say("zhou", c.hint, {tag:"（回想）", src:"官方解析"});
    } else if (!dimOK(c, pid)){
      sfx.snap(); const el = $(`[data-note="${cid}"]`); el && el.classList.add("snap");
      await say("me", "这条线索说得通，可连到这颗钉子上，好像不对。再看看三颗钉子各问的是什么。");
    } else { L.links[cid] = pid; sfx.link(); Y.advance("link"); Y.save(); }
  } finally { Y.endDialogue(); Y.busy = false; renderBoard(); }
}
async function boardDone(){
  if (Y.busy) return; const L = S5().l2; Y.busy = true;
  try {
    const dims = new Set(Object.values(L.links));
    if (dims.size < 3){
      await say("zhou", `你才从 ${dims.size} 个角度想。`, {tag:"（你想起老周的话）"});
      await say("zhou", D.HINTS.l2Incomplete, {tag:"（回想）", src:"官方答题分析"});
      return;
    }
    L.done = true; const bad = Object.keys(L.bad).length; Y.S.score += bad === 0 ? 3 : (bad <= 2 ? 2 : 1); Y.save();
    await say("me", "三颗钉子上都挂了红线。你退后一步看：一本讲义，牵着三根线。其中几根，是从你1945年的笔记本里牵出来的。");
    await say("zhou", D.HINTS.l2Done, {tag:"（回想）", src:"官方解析"});
    Y.toast("任务完成：理清了为什么这样写");
  } finally { Y.endDialogue(); Y.busy = false; renderBoard(); Y.renderObjective(); }
}

/* ---------- 交讲义与结局 ---------- */
Y.handIn = async function(){
  const S = S5(); Y.busy = true;
  await say("zhou", "校完了？拿来我看看。");
  await say("me", "老周把讲义凑到台灯下，一页一页翻，翻到页边那张纸条，停住了。");
  if (S.note.ev.includes("EX")){ await say("zhou", "依据这一条：三八线？"); await say("zhou", D.EVIDENCE.EX.hint, {src:"教材史实（F29）"}); }
  else if (S.note.t3score >= 4){ await say("zhou", "嗯。有依据，说法也客观。这条依据，你是从哪儿知道得这么细的？"); await say("me", "你摸了摸口袋里的笔记本，没有回答。"); }
  else if (S.note.t3score >= 3){ await say("zhou", "嗯。有依据，说法也客观。"); }
  else { await say("zhou", "依据是有的。理由再说透一点就好了。"); }
  Y.endDialogue(); Y.busy = false;
  const t = (C.start + S.min) % 1440; if (t >= 12*60 || t < C.dawn) S.min = C.dawn + 1440 - C.start;
  const tot = Y.S.score;
  S.ending = S.note.ev.includes("EX") ? "reject" : (tot >= D.ENDINGS.adopt.min ? "adopt" : (tot >= D.ENDINGS.partial.min ? "partial" : "reject"));
  Y.S.done.a5 = true; if (!Y.S.unlocked.includes("epi")) Y.S.unlocked.push("epi");
  Y.save(); Y.showEnding();
};
Y.showEnding = function(){
  const S = S5(), E = D.ENDINGS[S.ending], L1 = S.l1, L2 = S.l2, n = S.note;
  const exF = L1.order.find(id => card(id).answer === "fact"), exO = L1.order.find(id => card(id).answer === "opinion");
  const stars = Math.max(1, Math.min(5, Math.round(Y.S.score / 13 * 5)));
  const t = D.TARGETS.find(x => x.id === n.target);
  $("#endWrap").innerHTML = `<div class="dawn"></div>
    <div class="small muted">第五幕 · 拂晓 · 结局</div><h1>${esc(E.title)}</h1>
    <div class="verdict">${esc(E.text)}</div>
    <p>客观度 <span class="stars">${"★".repeat(stars)}${"☆".repeat(5-stars)}</span> <span class="small muted">（划错 ${L1.errors} 次 · 错连 ${Object.keys(L2.bad).length} 条）</span></p>
    <div class="sheet"><h2>答 卷</h2>
      <h3>${esc(D.QUESTIONS[0])}</h3>
      <p>史实：如“${esc(exF ? card(exF).text : "（无）")}”。<br>观点：如“${esc(exO ? card(exO).text : "（无）")}”。</p>
      <p class="small muted">${esc(D.HINTS.factRule)}${esc(D.HINTS.opinionRule)}（官方解析）</p>
      <h3>${esc(D.QUESTIONS[1])}</h3>
      <ol>${D.PINS.map(p => { const ls = Object.entries(L2.links).filter(([,v]) => v === p.id).map(([k]) => clue(k).text); return `<li><b>${esc(p.text)}</b>：${ls.map(esc).join("；") || "—"}</li>`; }).join("")}</ol>
      <p class="small muted">官方参考答案：${esc(D.ANSWER2)}</p>
      <h3>${esc(D.QUESTIONS[2])}</h3>
      <p>针对${esc(t ? t.text : "")}，建议${esc(n.mode)}：${esc(n.text)}<br>依据：${n.ev.map(id => esc(ev(id).text.replace(/。$/,""))).join("；")}<br>理由：${esc(n.reason)}</p>
      <p class="small muted">官方参考答案：${esc(D.ANSWER3)}<br>${esc(D.HINTS.l3Rule)}</p></div>
    <div class="sheet"><h3 style="margin-top:0">考查目标（官方）</h3><p class="small">${esc(D.GOALS)}</p><p class="small muted">来源：${esc(D.SOURCE)}。剧情、人物与结局为虚构。</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${S.ending === "reject" ? `<button class="btn red" id="retryBtn">回到夜里，重写批注</button>` : ""}
      <button class="btn ${S.ending === "reject" ? "ghost" : "red"}" id="epiBtn">回到2026 · 尾声</button></div>`;
  $("#ending").classList.add("on"); $("#ending").scrollTop = 0; sfx.page();
  $("#epiBtn").onclick = () => { $("#ending").classList.remove("on"); Y.startChapter("epi"); };
  const r = $("#retryBtn"); if (r) r.onclick = () => {
    Y.S.score -= n.t3score; n.t3score = 0; n.stamped = false; n.pasted = false; n.ev = n.ev.filter(id => id !== "EX");
    S.ending = null; S.min = Math.max(0, S.min - 120); Y.save();
    $("#ending").classList.remove("on"); Y.S.scene = "classroom"; Y.S.px = null; Y.renderScene(); Y.toast("回到夜里。纸条揭下来了，重写一张。");
  };
};
const prevResize = Y.onResize;
window.addEventListener("resize", () => { if ($("#board").classList.contains("on")) drawStrings(); });
})();
