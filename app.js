/* حساب الهواء: الشاشات والتدريب. الدروس بـ content.js والرسم بـ scale.js. */

const $ = s => document.querySelector(s);
const main = $("#main");
const KEY = "hisab_v1";
const DAY = 86400000;
const dayOf = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const plus = n => dayOf(new Date(new Date().setHours(12, 0, 0, 0)).getTime() + n * DAY);
const sec = ms => (ms / 1000).toFixed(1);
const count = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);

/* ---------------- الحفظ ---------------- */

const fresh = () => ({ tech: {}, days: [], placed: false, hide: false, best: {}, sprint: {}, places: [], hist: [], v: 3 });
let S = fresh();
try { const old = JSON.parse(localStorage.getItem(KEY) || "null"); if (old) S = Object.assign(S, { v: 0 }, old); } catch (e) {}
if (S.place) { S.places.unshift(S.place); delete S.place; }
// النسخة 3: الأرقام صارت واقعية وبحالاتها. اللي انتقن على أرقام سهلة ينفحص من جديد، والأوقات والأجوبة تبقى.
if (S.v !== 3) { Object.values(S.tech).forEach(x => { if (x.learned) { x.box = 0; x.due = ""; x.days = []; } }); S.fresh3 = Object.values(S.tech).some(x => x.learned); S.v = 3; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const st = id => S.tech[id] || (S.tech[id] = { learned: false, box: 0, due: "", days: [], log: [], d: 1 });
const learned = () => TECHS.filter(t => st(t.id).learned);
// اللب أول. المستوى يفتح لما يخلص لب اللي قبله، والإضافي اختياري.
const nextLesson = () => TECHS.find(t => t.core && !st(t.id).learned) || TECHS.find(t => !st(t.id).learned);
const levelOpen = n => TECHS.filter(t => t.core && t.level < n).every(t => st(t.id).learned);
const levelDone = n => TECHS.filter(t => t.core && t.level === n).every(t => st(t.id).learned);
const GAPS = [1, 2, 4, 8, 16, 30];
/* لكل حالة وقتها: X شكد تاخذ أكثر من الحالة الأولى. المعدلات تنقسم على X حتى تتقارن المسائل السهلة ويا الصعبة. */
const X = (t, k) => (t.cases[k] || [0, 1])[1];
const limit = (t, k) => t.slow * 1.25 * X(t, k || 0);
const lim = p => limit(tech(p.id), p.kc);
const correct = (p, g) => (p.tol ? near(g, p.ans, p.tol) : Math.abs(g - (p.exact ?? p.ans)) <= (p.near || 0) + 1e-6 || g === p.ans);

/* الوقت أساس الموقع: base وقتك قبل ما تتعلم الطريقة، وpace معدلك هسه، وlimit الوقت المناسب. */
const median = x => { const y = x.slice().sort((p, q) => p - q), m = y.length >> 1; return y.length % 2 ? y[m] : (y[m - 1] + y[m]) / 2; };
const mean = x => x.reduce((s, v) => s + v, 0) / x.length;
const right = id => st(id).log.filter(x => x[1]).map(x => x[2] / X(tech(id), x[4]));
const pace = id => { const r = right(id); return r.length >= 3 ? median(r.slice(-5)) : null; };
const base = id => { const t = st(id); if (t.base) return t.base; const r = right(id); return r.length >= 8 ? mean(r.slice(0, 3)) : null; };
const goal = t => { const p = pace(t.id); return Math.min(limit(t), p && p < limit(t) ? p : limit(t)); };
function gain() { const T = TECHS.filter(t => base(t.id) && pace(t.id)); if (!T.length) return null; const b = T.reduce((s, t) => s + base(t.id), 0), p = T.reduce((s, t) => s + pace(t.id), 0); return { n: T.length, pct: Math.round(100 * (b - p) / b) }; }

// يسجل أول محاولة بس. الإتقان = صح وبالوقت المناسب بثلاث أيام مختلفة. الصح البطيء يرجعلك باچر.
function record(p, ok, ms) {
  const id = p.id, t = st(id), today = dayOf();
  t.log.push([Date.now(), ok ? 1 : 0, Math.round(ms), t.d, p.kc || 0]);
  if (t.log.length > 200) t.log.shift();
  if (ok && ms >= lim(p)) { if (!t.due || t.due <= today) t.due = plus(1); }
  else if (ok) {
    if (!t.days.includes(today)) t.days.push(today);
    if (!t.due || t.due <= today) { t.due = plus(GAPS[Math.min(t.box, GAPS.length - 1)]); t.box++; }
  } else { t.box = 0; t.due = plus(1); }
  const last = t.log.filter(x => x[3] === t.d).slice(-6), rate = last.reduce((s, x) => s + x[1], 0) / last.length;
  if (last.length === 6 && rate > .9 && t.d < 3) t.d++;
  else if (last.length >= 4 && rate < .7 && t.d > 1) t.d--;
  if (!S.days.includes(today)) S.days.push(today);
  save();
}

// آخر الأجوبة بنصها، حتى ترجعلها من صفحة «أداؤك».
const entry = (p, r) => ({ v: 3, p, given: r.given, ok: r.ok, skipped: !!r.skipped, ms: Math.round(r.ms), at: Date.now() });
function keep(p, r) { S.hist.unshift(entry(p, r)); if (S.hist.length > 150) S.hist.length = 150; save(); }

const recent = [];
// حالة تحتاج شغل: ما شفتها بعد، أو تغلط بيها، أو بعيد عن وقتها.
function weakCase(t) {
  const L = st(t.id).log.filter(x => x.length > 4), of = t.cases.map((_, k) => L.filter(x => x[4] === k).slice(-6)), none = of.findIndex(a => a.length < 2);
  if (none >= 0) return { k: none, seen: false };
  const v = of.map((a, k) => a.filter(x => !x[1]).length / a.length + Math.max(0, median(a.map(x => x[2])) / limit(t, k) - .7)), m = Math.max(...v); return m > .15 ? { k: v.indexOf(m), seen: true, ms: median(of[v.indexOf(m)].map(x => x[2])) } : null;
}
// نص المسائل بالسحب الطبيعي، ونصها من أضعف حالة. k يحدد الحالة.
function make(t, d, k) {
  if (k === undefined && Math.random() < .45) { const w = weakCase(t); if (w) k = w.k; }
  let p; for (let i = 0; i < 4000; i++) { p = t.raw(i > 1200 ? 3 : i > 600 ? 2 : d); if (k !== undefined && t.kase(p) !== k) continue; if (!recent.includes(p.text + (p.story || "")) || i > 1500) break; }
  recent.push(p.text + (p.story || "")); if (recent.length > 40) recent.shift();
  return Object.assign(p, { id: t.id, kc: t.kase(p) });
}

/* ---------------- الوزن: مسألة وحدة من البداية للنهاية ---------------- */

let run = 0;          // كل شاشة جديدة تلغي اللي قبلها
let keys = null;      // منو يستلم لوحة الأرقام
document.addEventListener("keydown", e => {
  if (!keys || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = "٠١٢٣٤٥٦٧٨٩".indexOf(e.key);
  if (/^\d$/.test(e.key) || d >= 0) keys(String(d >= 0 ? d : e.key));
  else if (".,٫".includes(e.key)) keys(".");
  else if (e.key === "Backspace") keys("del");
  else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button, a"))) { e.preventDefault(); keys("go"); }
});

function bench(top) {
  main.innerHTML = `<div class="bench">${top || ""}<div class="ask"><p class="story" id="story"></p><p class="q" id="q" dir="ltr"></p><p class="clock" id="clock" dir="ltr"></p></div>
    <div class="hang" id="hang"></div><div class="talk" id="talk" aria-live="polite"></div><div class="pad" id="pad"></div></div>`;
  return new Scale($("#hang"));
}
const PAD = ["1", "2", "3", "del", "4", "5", "6", ".", "7", "8", "9", "go", "0"].map(k => `<button type="button" data-k="${k}"${k === "del" ? ' aria-label="امسح آخر رقم"' : k === "." ? ' aria-label="فارزة"' : ""} class="${k === "go" ? "go" : k === "0" ? "zero" : ""}">${k === "del" ? "امسح" : k === "go" ? "زِن" : k}</button>`).join("");

function waitNext(label, extra) {
  return new Promise(res => {
    $("#pad").className = "pad one";
    $("#pad").innerHTML = `<button type="button" class="btn" id="next">${label}</button>${extra || ""}`;
    keys = k => { if (k === "go") $("#next").click(); };
    $("#next").onclick = () => { keys = null; res(); };
    $("#next").focus({ preventScroll: true });
  });
}

const isAr = s => /[\u0621-\u064a]/.test(s);
const plain = s => s.replace(/نصف (\d+)/, "$1 ÷ 2").replace(/\^([\d.]+)/g, "<sup>$1</sup>");
function drawQ(text, answer, approx) {
  const q = $("#q"), t = plain(text), len = t.replace(/<[^>]+>/g, "").length;
  q.dir = isAr(t) ? "rtl" : "ltr"; q.classList.toggle("long", len > 13);
  q.innerHTML = t && answer ? `${t} ${approx ? "≈" : "="} <bdi dir="ltr">${answer}</bdi>` : t || answer;
}
/* الإيقاف: يخفي المسألة ويوقف الوقت. يشتغل بالزر، أو لما تطلع من الصفحة، أو لما تترك المسألة 45 ثانية. */
let hold = null;
const IDLE = 45000;
document.addEventListener("click", e => { if (hold && e.target.closest("[data-pause]")) hold(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && hold) hold(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && hold && !$(".bench.held")) hold(); });

/* opts: bare يعرض الجواب وحده (بخطوات الدرس)، retry يبقى لحد ما يصح، skip زر ما أعرف، quiet بلا حكم،
   goal الوقت المناسب، end نهاية الدقيقة {t}، back زر المسألة السابقة، from وقت محسوب من قبل (يكمل من أول ضغطة) */
function weigh(scale, p, opts) {
  opts = opts || {};
  const id = run; let val = "", first = null, tick = null, finish, idle = false;
  let spent = opts.from || 0, since = opts.from ? null : performance.now(), touched = performance.now();   // since = null يعني الوقت واقف
  const now = () => spent + (since === null ? 0 : performance.now() - since);
  const go = () => { if (since === null) since = performance.now(); touched = performance.now(); };
  const stop = () => { spent = now(); since = null; };
  let seen = p.flash && !opts.bare ? performance.now() + p.flash : 0;   // رقم يبين شوية ويختفي
  const show = () => { drawQ(opts.bare ? "" : seen ? p.shown : p.text, `${p.before && !opts.bare ? p.before : ""}<output class="${val ? "" : "blank"}">${val || "؟"}</output>${p.after && !opts.bare ? p.after : ""}`, (p.tol || p.near) && !opts.bare); scale.load(p, val); };
  $("#story").innerHTML = [opts.say, p.story && !opts.bare ? p.story : ""].filter(Boolean).join("<br>");
  scale.hang(p); show();
  if (!opts.keep) $("#talk").innerHTML = "";
  const foot = `${opts.back ? `<button type="button" class="link" data-k="back">رجوع للسابقة</button>` : ""}${opts.skip ? `<button type="button" class="link" data-k="skip">${opts.skip}</button>` : ""}`;
  $("#pad").className = "pad"; $("#pad").innerHTML = PAD + (foot ? `<div class="foot">${foot}</div>` : "");
  const c = $("#clock"), aim = opts.goal, visible = !S.hide || opts.goal; c.className = "clock"; c.textContent = "";
  document.body.classList.add("timing");
  hold = why => {
    const b = $(".bench"); if (!b || id !== run) return;
    if (b.classList.contains("held")) { b.classList.remove("held"); $(".held-note").remove(); if (opts.end) opts.end.t += performance.now() - opts.end.p; return go(); }
    if (why === "idle") idle = true;
    stop(); if (opts.end) opts.end.p = performance.now(); b.classList.add("held");
    b.insertAdjacentHTML("beforeend", `<div class="held-note"><p class="idea">متوقف</p><p>${idle ? "تركت المسألة فترة، فوقتها ما راح ينحسب." : "الوقت واقف، والمسألة مخفية لحد ما ترجع."}</p><button type="button" class="btn" data-pause>كمل</button></div>`);
    $(".held-note button").focus({ preventScroll: true });
  };
  tick = setInterval(() => {
    if (id !== run) return clearInterval(tick);
    if ($(".bench.held")) return;
    if (seen && performance.now() > seen) { seen = 0; show(); }
    if (opts.end && performance.now() >= opts.end.t) return finish({ timeout: true, ok: false, ms: now(), given: null });
    if (since !== null && performance.now() - touched > Math.max(IDLE, p.id ? lim(p) * 1.6 : 0)) return hold("idle");
    if (visible) { c.textContent = aim ? `${sec(now())} / ${sec(aim)}` : sec(now()); c.classList.toggle("over", !!aim && now() > aim); }
  }, 100);
  return new Promise(res => {
    const end = finish = r => { keys = null; hold = null; clearInterval(tick); document.body.classList.remove("timing"); res(Object.assign(r, { idle })); };
    keys = k => {
      if (id !== run || $(".bench.held")) return;
      if (k === "back") return end({ back: true });
      go(); if (seen) seen = 1;
      if (k === "skip") return end({ ok: false, skipped: true, ms: now(), given: null });
      if (k === "del") { val = val.slice(0, -1); scale.tilt(1, 1); return show(); }
      if (k !== "go") { if (k === "." ? !val.includes(".") : val.length < 9) val = k === "." ? (val || "0") + "." : val === "0" ? k : val + k; scale.tilt(1, 1); return show(); }
      if (!val) return;
      const g = Number(val), ok = opts.bare ? Math.abs(g - p.ans) <= (Number.isInteger(p.ans) ? 1e-6 : Math.max(p.ans * .01, p.ans < .1 ? .0011 : .006)) : correct(p, g), ms = now();
      if (first === null) first = { ok, ms, given: g };
      if (opts.quiet) return end({ ok, ms, given: g });
      if (!ok && !opts.retry) return end(first);
      scale.tilt(ok ? 0 : (p.ans - g) * (p.q || 1), total(p.r));
      if (ok) return end(first);
      $("#talk").innerHTML = `<p class="bad">${g > p.ans ? "جوابك أثقل" : "جوابك أخف"}. جرب مرة ثانية.</p>`; val = "";
      setTimeout(() => { if (id === run && !val) show(); }, 700);
    };
    $("#pad").onclick = e => { const b = e.target.closest("[data-k]"); if (b && keys) keys(b.dataset.k); };
  });
}

/* أسئلة بلا حكم ورا بعض (التشخيص، ووقتك قبل الدرس)، وتكدر ترجع للي قبلها.
   next(done) ترجع السؤال الجاي { p, opts } أو null. */
async function series(scale, next) {
  const id = run, done = []; let redo = null;
  for (;;) {
    const q = redo || next(done); if (!q) return done;
    const r = await weigh(scale, q.p, Object.assign({}, q.opts, { quiet: true, back: done.length > 0, from: redo ? redo.r.ms : 0 }));
    if (id !== run) return new Promise(() => {});
    if (r.back) { redo = done.pop(); continue; }
    redo = null; if (!r.idle) done.push({ p: q.p, opts: q.opts, r });
  }
}

const listed = a => (a.length ? `<ol class="sol">${a.map(s => `<li><span>${s.say}</span><b dir="ltr">${s.ans}</b></li>`).join("")}</ol>` : "");
const solution = p => listed(tech(p.id).steps(p));

// مسألة تدريب: محاولة وحدة. الصح ينقاس بالوقت المناسب وبمعدلك، والغلط يطلع سببه وحله.
async function practise(scale, p, opts) {
  opts = opts || {};
  const id = run, t = tech(p.id), old = pace(p.id); let r = await weigh(scale, p, opts);
  if (id !== run) return new Promise(() => {});
  if (r.timeout) return r;
  if (!r.ok && !r.skipped) {
    $("#talk").innerHTML = `<p class="bad">ما توازن. كتبت ${r.given}.</p>`;
    const typo = new Promise(x => { window.typo = () => x("typo"); });
    const what = await Promise.race([waitNext("شوف الحل", `<button type="button" class="btn quiet" onclick="typo()">غلطة كتابة، أرجع</button>`), typo]);
    if (id !== run) return new Promise(() => {});
    if (what === "typo") { const again = await weigh(scale, p, Object.assign({}, opts, { from: r.ms, say: "الوقت يكمل من أول رقم تكتبه." })); if (id !== run) return new Promise(() => {}); if (again.timeout) return again; again.idle = again.idle || r.idle; r = again; }
    scale.tilt(r.ok ? 0 : (p.ans - (r.given || 0)) * (p.q || 1), total(p.r));
  } else if (r.ok) scale.tilt(0, 1);
  if (r.idle) { $("#talk").innerHTML = `<p class="${r.ok ? "good" : "bad"}">${r.ok ? "توازن" : `الجواب ${p.ans}`}. ما انحسبت، لأنك تركتها فترة.</p>${r.ok ? "" : solution(p)}`; await waitNext("التالي"); return id === run ? r : new Promise(() => {}); }
  record(p, r.ok, r.ms); keep(p, r);
  const slow = r.ok && r.ms >= lim(p), mine = old && old * X(t, p.kc), kind = t.cases[p.kc][0];
  if (r.ok) {
    const off = p.tol ? Math.round(1000 * Math.abs(r.given - p.ans) / p.ans) / 10 : 0;
    $("#talk").innerHTML = `<p class="good">${p.tol ? (off ? `قريب، الفرق ${off}%. الدقيق ${p.ans}` : "بالضبط") : p.near && r.given !== p.ans ? `توازن، والأدق ${p.exact ? R(rd(p.exact, 3)) : p.ans}` : "توازن"}، بـ ${sec(r.ms)} ثانية</p>${slow ? `<p>الوقت المناسب لحالة «${kind}» ${sec(lim(p))}. ${t.idea}</p>` : mine && r.ms < mine * .85 ? `<p class="up">أسرع من معدلك ${sec(mine)}</p>` : ""}`;
  } else {
    const why = r.skipped ? "" : t.wrong(p, r.given);
    setTimeout(() => { if (id !== run || !$("#talk .sol")) return; const o = $("#q output"); if (o) { o.className = "fixed"; o.textContent = p.ans; } scale.load(p, p.ans); scale.tilt(0, 1); }, r.skipped ? 0 : 1100);
    $("#talk").innerHTML = `<p class="bad">${r.skipped ? "" : `كتبت ${r.given}، ${r.given > p.ans ? "أثقل" : "أخف"} من الصحيح. `}الجواب ${p.ans}${p.after ? ltrText(p.after) : ""}.</p><p>${why || `الحالة: ${kind}.`}</p>${solution(p)}`;
  }
  if (r.ok && !slow) await Promise.race([waitNext("التالي"), new Promise(res => setTimeout(res, opts.fast ? 350 : 900))]); else await waitNext("التالي");
  if (id !== run) return new Promise(() => {});
  return r;
}
const ltrText = s => `<bdi dir="ltr">${s}</bdi>`;

const bar = (i, n, label) => `<div class="bar"><a href="#home" class="link">اطلع</a><span>${label}</span><button type="button" class="link" data-pause>إيقاف</button><i style="--w:${Math.round(100 * i / n)}%"></i></div>`;
const setBar = (i, n, label) => { const b = $(".bar"); if (b) b.outerHTML = bar(i, n, label); };

/* ---------------- الدرس: وقتك قبل، كل حالة بمثالها، وقتك بعد ---------------- */

async function lesson(t) {
  const id = ++run, live = () => (id === run ? 0 : new Promise(() => {})), T = st(t.id), C = t.cases, n = C.length + 4;
  const scale = bench(bar(0, n, t.name)), at = (i, l) => setBar(i, n, `${t.name}: ${l}`), hard = C.reduce((m, c, k) => (c[1] > C[m][1] ? k : m), 0);
  const by = C.map(() => ({ before: null, after: [] }));

  // 1. وقتك الحالي: حالة عادية وأصعب حالة، حتى ما نغش بالقياس
  at(0, "وقتك هسه");
  const plan = C.length > 1 ? [0, hard || 1] : [0, 0];
  const cold = await series(scale, d => (d.length > 1 || d.some(x => x.r.skipped) ? null : { p: make(t, 1, plan[d.length]), opts: { skip: "ما أعرف، علمني", say: d.length ? "وهذا النوع بطريقتك." : "حلها بطريقتك الحالية، نقيس وقتك." } })); await live();
  const good = cold.filter(x => x.r.ok), before = good.length ? mean(good.map(x => x.r.ms / X(t, x.p.kc))) : null;
  good.forEach(x => { by[x.p.kc].before = x.r.ms; }); if (before && !T.base) { T.base = Math.round(before); save(); }

  // 2. كل حالة: مثال محلول، وبعده وحدة تكملها خطوة خطوة ونقيس كل خطوة
  const took = {};
  for (let k = 0; k < C.length; k++) {
    at(k + 1, C.length > 1 ? `حالة ${k + 1} من ${C.length}` : "المثال");
    const demo = make(t, 1, k), steps = t.steps(demo), said = [];
    drawQ(demo.text, "", 0); $("#clock").textContent = ""; $("#story").innerHTML = demo.story || ""; scale.hang(demo);
    $("#talk").innerHTML = `${C.length > 1 ? `<p class="idea">الحالة: ${C[k][0]}</p>` : ""}${k ? `<p>الوقت المناسب إلها ${sec(limit(t, k))}.</p>` : `<p>${t.idea}</p><p><b>ليش أسرع؟</b> ${t.fast}</p>`}`;
    const jump = new Promise(r => { window.jump = () => r("jump"); });
    const what = await Promise.race([waitNext("شوف الخطوات", k ? `<button type="button" class="link" onclick="jump()">أعرف هاي الحالة</button>` : ""), jump]); await live(); if (what === "jump") continue;
    for (const s of steps) {
      scale.load(s, s.ans); scale.tilt(0, 1); $("#story").innerHTML = headline(demo) + s.say; drawQ("", String(s.ans));
      $("#talk").innerHTML = listed(steps.slice(0, said.length)) + `<p class="mind">براسك هسه: <b dir="ltr">${s.ans}</b></p>`; said.push(s.ans);
      await waitNext("التالي"); await live();
    }
    $("#story").innerHTML = demo.story || ""; drawQ(demo.text, `${demo.before || ""}${demo.tol ? said[said.length - 1] : demo.ans}${demo.after || ""}`, demo.tol || demo.near); scale.load(demo, demo.ans); scale.tilt(0, 1);
    $("#talk").innerHTML = `<p class="mind">كلام الراس: <b dir="ltr">${said.join(" , ")}</b></p>${k ? "" : `<details><summary>ليش تشتغل؟</summary><p>${t.why}</p></details>`}`;
    await waitNext("دوري"); await live();
    const p = make(t, 1, k), ss = t.steps(p), done = [];
    for (const s of ss) {
      $("#talk").innerHTML = listed(done.slice(-1));
      const r = await weigh(scale, s, { bare: true, say: headline(p) + s.say, retry: true, keep: true }); await live();
      if (!r.idle) (took[s.say.replace(/<[^>]+>/g, "").replace(/\d+(\.\d+)?/g, "#")] ||= []).push({ ms: r.ms, say: s.say });
      done.push(s); $("#talk").innerHTML = `<p class="good">توازن، بـ ${sec(r.ms)}</p>`; await new Promise(x => setTimeout(x, 450)); await live();
    }
  }
  const all = Object.values(took).map(x => x[x.length - 1]), worst = all.sort((x, y) => y.ms - x.ms)[0];

  // 3. وحدك: كل الحالات مخلوطة، ولازم كل حالة تطلع صح مرة
  const won = new Set(); let asked = 0, order = shuffle(C.map((_, k) => k));
  while ((won.size < C.length || asked < 5) && asked < Math.max(8, C.length * 3)) {
    const left = order.filter(k => !won.has(k)), k = left.length ? left[asked % left.length] : pick(order); at(n - 3, `وحدك، ${won.size} من ${C.length} حالات`);
    const r = await practise(scale, make(t, T.d, k), { say: !asked && worst && all.length > 1 ? `أبطأ خطوة عندك چانت «${worst.say.replace(/<[^>]+>/g, "")}» بـ ${sec(worst.ms)}.` : "" }); await live();
    asked++; if (r.ok && !r.idle) { won.add(k); by[k].after.push(r.ms); }
  }

  // 4. يا طريقة أسرع
  if (t.choose) for (let i = 0; i < 3; i++) { at(n - 2, "يا طريقة أسرع؟"); await choose(scale, t.choose); await live(); }

  // 5. السباق ويا وقتك القديم، بنفس خلطة الحالات
  let after = null, rounds = 0, more = true; const aim = Math.min(before || limit(t), limit(t)), laps = Math.max(4, C.length);
  while (more) {
    const S6 = []; rounds++; order = shuffle(C.map((_, k) => k));
    for (let i = 0; i < laps; i++) { const k = order[i % order.length], p = make(t, 1, k); at(n - 1, `سباق ${i + 1} من ${laps}`); const r = await practise(scale, p, { goal: aim * X(t, k), fast: true, say: i ? "" : before ? "هسه اسبق وقتك القديم." : "هسه بالوقت المناسب." }); await live(); if (r.ok && !r.idle) { S6.push(r.ms / X(t, k)); by[k].after.push(r.ms); } }
    after = S6.length > 1 ? median(S6) : null; more = false;
    if ((!after || after > aim) && rounds < 3) {
      $("#story").textContent = ""; drawQ(after ? sec(after) : "", "", 0); $("#clock").textContent = "";
      $("#talk").innerHTML = `<p class="idea">${after ? `معدلك ${sec(after)}، والهدف ${sec(aim)}.` : "أكو أغلاط بهاي الجولة."}</p><p>الطريقة الجديدة تطلع أبطأ بالبداية، والسرعة تجي بالتكرار.</p>`;
      const again = new Promise(r => { window.stopRace = () => r("stop"); });
      const what = await Promise.race([waitNext("جولة ثانية", `<button type="button" class="link wide" onclick="stopRace()">كفاية اليوم</button>`).then(() => "go"), again]); await live(); more = what === "go";
    }
  }
  T.learned = true; if (!T.due) T.due = plus(1); save();
  const nx = nextLesson(), diff = before && after ? Math.round(100 * (before - after) / before) : null, rows = C.map((x, k) => ({ name: x[0], k, now: by[k].after.length ? median(by[k].after.slice(-3)) : null }));
  main.innerHTML = `<div class="page"><h1>${t.name}</h1>
    <p class="lead">${diff === null ? (after ? `ما چنت تعرفها، وهسه معدلك ${sec(after)} ثانية.` : "الطريقة وصلت، وباقي تثبت. ترجعلك باچر.") : diff > 3 ? `صرت أسرع بـ ${diff}%.` : diff >= -3 ? "نفس وقتك القديم تقريباً. الفرق يبين بعد كم يوم تكرار." : `بعدها أبطأ من طريقتك القديمة بـ ${-diff}%. هذا طبيعي بأول يوم، ونقيسها مرة ثانية بالمراجعات.`}</p>
    ${times([["قبل الدرس", before], ["هسه", after], ["الوقت المناسب", limit(t)]])}
    <table><thead><tr><th>الحالة</th><th>قبل</th><th>هسه</th><th>المناسب</th></tr></thead><tbody>${rows.map(r => `<tr><th>${r.name}</th><td>${by[r.k].before ? sec(by[r.k].before) : ""}</td><td class="${r.now ? (r.now < limit(t, r.k) ? "good" : "bad") : ""}">${r.now ? sec(r.now) : ""}</td><td>${sec(limit(t, r.k))}</td></tr>`).join("")}</tbody></table>
    <p>${worst ? `أبطأ خطوة عندك: ${worst.say}، ${sec(worst.ms)} ثانية. ` : ""}تصير متقنة لما تحلها صح وبوقتها بثلاث أيام مختلفة. ${marks(t.id)}</p>
    <div class="acts">${nx ? `<a class="btn" href="#lesson-${nx.id}">الدرس الجاي: ${nx.name}</a>` : `<a class="btn" href="#today">جلسة اليوم</a>`}<a class="btn quiet" href="#sprint-${t.id}">${spanName(t)}</a><a class="link" href="#home">الرئيسية</a></div></div>`;
}
const headline = p => `<strong dir="${isAr(p.text) ? "rtl" : "ltr"}">${p.story ? p.story : plain(p.text)}${p.after && !p.story ? ` = ؟${p.after}` : ""}</strong>`;
// أعمدة الوقت: الأقصر أحسن.
function times(list) { const L = list.filter(x => x[1]), top = Math.max(...L.map(x => x[1])); return `<ul class="times">${L.map(([k, v], i) => `<li class="${k === "هسه" ? "now" : ""}"><span>${k}</span><b dir="ltr">${sec(v)}</b><i style="--w:${Math.max(3, Math.round(100 * v / top))}%"></i></li>`).join("")}</ul>`; }

async function choose(scale, c) {
  const p = c.gen(), best = c.best(p);
  const ids = typeof c.ids === "function" ? c.ids(p) : c.ids;
  $("#story").innerHTML = "يا طريقة أسرع لهاي المسألة؟"; drawQ(p.text, "", 0); $("#clock").textContent = ""; scale.hang(p); $("#talk").innerHTML = "";
  $("#pad").className = "pad one"; $("#pad").innerHTML = ids.map(i => `<button type="button" class="btn quiet" data-i="${i}">${tech(i).name}</button>`).join("");
  const got = await new Promise(r => { $("#pad").onclick = e => { const b = e.target.closest("[data-i]"); if (b) r(b.dataset.i); }; });
  $("#pad").onclick = null; p.id = best;
  $("#talk").innerHTML = `<p class="${got === best ? "good" : "bad"}">${got === best ? "اختيار صح." : `توصل بيها، بس الأسرع: ${tech(best).name}.`}</p><p>${tech(best).fast}</p>${solution(p)}`;
  scale.load(p, p.ans); scale.tilt(0, 1);
  await waitNext("التالي");
}

/* ---------------- الجلسة اليومية والتحدي ---------------- */

function plan() {
  const L = learned(), today = dayOf(), due = L.filter(t => st(t.id).due <= today).sort((a, b) => st(a.id).due < st(b.id).due ? -1 : 1);
  const weak = shuffle(L).sort((a, b) => score(a.id) - score(b.id)), q = [];
  for (const t of due.slice(0, 6)) q.push(t);
  let i = 0; while (q.length < 8 && L.length) { const t = i < 2 ? weak[i % weak.length] : pick(L); if (L.length < 2 || q[q.length - 1] !== t) q.push(t); i++; if (i > 60) break; }
  const light = L.filter(t => t.slow <= 15000); let heavy = 0;
  return q.map(t => (t.slow > 15000 && ++heavy > 2 && light.length ? pick(light) : t));
}
// الأضعف أول: غلط هواي، أو بعيد عن وقته المناسب.
const score = id => { const l = st(id).log.slice(-8), p = pace(id); return (l.length ? l.reduce((s, x) => s + x[1], 0) / l.length : .5) - (p ? Math.max(0, p / limit(tech(id)) - .7) * .6 : .2); };

async function session(list, o) {
  const id = ++run, scale = bench(bar(0, list.length, o.label)), out = [];
  for (let i = 0; i < list.length; i++) {
    setBar(i, list.length, `${o.label}، ${i + 1} من ${list.length}`);
    const t = list[i], was = pace(t.id), p = make(t, st(t.id).d), r = await practise(scale, p, { goal: (o.level ? limit(t) : goal(t)) * X(t, p.kc) });
    if (id !== run) return; if (r.idle) { i--; continue; } out.push({ p, r, was });
  }
  if (S.fresh3) { S.fresh3 = false; save(); }
  const ok = out.filter(x => x.r.ok), fast = ok.filter(x => x.r.ms < lim(x.p)), miss = out.filter(x => !x.r.ok), nx = nextLesson(), cmp = ok.filter(x => x.was);
  const d = cmp.length ? Math.round(100 * (1 - cmp.reduce((s, x) => s + x.r.ms, 0) / cmp.reduce((s, x) => s + x.was * X(tech(x.p.id), x.p.kc), 0))) : null; let note = "";
  if (o.level) {
    const win = fast.length >= Math.ceil(list.length * .9), avg = ok.length ? mean(ok.map(x => x.r.ms)) : 0, old = S.best[o.level];
    if (win && (!old || avg < old)) { S.best[o.level] = Math.round(avg); save(); }
    note = win ? (old && avg >= old ? `نجحت. أحسن معدل إلك ${sec(old)} ثانية.` : `نجحت، وهذا أحسن معدل إلك: ${sec(avg)} ثانية.`) : `التحدي ينحسب من ${Math.ceil(list.length * .9)} صح وبالوقت المناسب.`;
  } else if (d !== null) note = d > 3 ? `أسرع من معدلك بـ ${d}%.` : d < -8 ? `أبطأ من معدلك بـ ${-d}% اليوم.` : "نفس معدلك تقريباً.";
  const late = out.filter(x => x.r.ok && x.r.ms >= lim(x.p)), weak = (late.concat(miss)[0] || {}).p;
  main.innerHTML = `<div class="page"><h1>${fast.length} من ${list.length} بوقتها</h1><p class="lead">${ok.length} صح. ${note}</p>
    <ul class="ans">${out.map(x => answerRow({ v: 3, p: x.p, ok: x.r.ok, skipped: x.r.skipped, given: x.r.given, ms: x.r.ms }, lim(x.p))).join("")}</ul>
    <div class="acts">${!o.level && nx && levelOpen(nx.level) ? `<a class="btn" href="#lesson-${nx.id}">درس جديد: ${nx.name}</a>` : ""}${weak ? `<a class="btn quiet" href="#sprint-${weak.id}">${spanName(tech(weak.id))}: ${tech(weak.id).name}</a>` : ""}<a class="link" href="#home">الرئيسية</a></div>
    ${o.level ? "" : `<p class="small">باقي يوم من تاريخ: <a class="link" href="https://murtadha-najem.github.io/doomsday-trainer/">افتح مدرب حساب اليوم</a></p>`}</div>`;
}

/* دقيقة سرعة: شكد تحل صح بستين ثانية. */
const MINUTE = 60000, spanOf = t => (t && t.slow > 12000 ? 3 : 1), spanName = t => (spanOf(t) === 3 ? "3 دقايق سرعة" : "دقيقة سرعة");
async function sprint(t) {
  const SPAN = MINUTE * spanOf(t);
  const id = ++run, L = t ? [t] : learned(), key = t ? t.id : "all", scale = bench(bar(0, 1, spanName(t))), out = [];
  drawQ(String(SPAN / 1000), "", 0); $("#story").textContent = t ? t.name : "كل اللي تعلمته، مخلوط"; $("#talk").innerHTML = `<p class="idea">حل أكثر عدد تكدر عليه بـ ${SPAN / 1000} ثانية. الغلط ما ينحسب.</p>${S.sprint[key] ? `<p>رقمك ${S.sprint[key]}</p>` : ""}`;
  await waitNext("ابدأ"); if (id !== run) return;
  const end = { t: performance.now() + SPAN, p: 0 }, clock = setInterval(() => { if (id !== run) return clearInterval(clock); if ($(".bench.held")) return; const left = Math.max(0, end.t - performance.now()); setBar(SPAN - left, SPAN, `باقي ${Math.ceil(left / 1000)}، صح ${out.filter(x => x.ok).length}`); }, 250);
  while (performance.now() < end.t) {
    const p = make(pick(L), t ? st(t.id).d : 1), r = await weigh(scale, p, { end }); if (id !== run) return clearInterval(clock);
    if (r.timeout) break; if (r.idle) continue; scale.tilt(r.ok ? 0 : (p.ans - r.given) * (p.q || 1), total(p.r)); record(p, r.ok, r.ms); keep(p, r); out.push(entry(p, r));
    $("#talk").innerHTML = r.ok ? `<p class="good">صح</p>` : `<p class="bad">${p.ans}</p>`; await new Promise(x => setTimeout(x, r.ok ? 180 : 900)); if (id !== run) return clearInterval(clock);
  }
  clearInterval(clock); const n = out.filter(x => x.ok).length, old = S.sprint[key] || 0; if (n > old) { S.sprint[key] = n; save(); }
  main.innerHTML = `<div class="page"><h1>${n} صح ${spanOf(t) === 3 ? "بـ 3 دقايق" : "بدقيقة"}</h1><p class="lead">${n > old ? (old ? `كسرت رقمك القديم ${old}.` : "هذا رقمك الأول. المرة الجاية اكسره.") : `رقمك ${old}.`}${n ? ` يعني ${sec(mean(out.filter(x => x.ok).map(x => x.ms)))} ثانية للمسألة.` : ""}</p>
    <div class="acts"><button type="button" class="btn" id="again">مرة ثانية</button><a class="link" href="#home">الرئيسية</a></div>${out.length ? `<ul class="ans">${out.map(x => answerRow(x, lim(x.p))).join("")}</ul>` : ""}</div>`;
  $("#again").onclick = () => sprint(t);
}

/* ---------------- هكتوك ---------------- */

async function hectoc() {
  const id = ++run; keys = null; hold = null; S.hec = S.hec || { n: 0, best: 0 };
  const scale = bench(`<div class="bar"><a href="#home" class="link">اطلع</a><span>هكتوك${S.hec.n ? `، حليت ${S.hec.n}` : ""}</span><span></span></div>`), { d, s } = Hectoc.make(), t0 = performance.now(); let e = "", over = false;
  const used = () => e.replace(/\D/g, "").length, clock = setInterval(() => { if (id !== run || over) return clearInterval(clock); $("#clock").textContent = sec(performance.now() - t0); }, 200);
  const draw = () => {
    const v = Hectoc.value(e), ok = Number.isFinite(v); $("#q").dir = "ltr"; $("#q").className = "q long"; $("#q").innerHTML = `${e || "&nbsp;"}<span class="rest"> ${d.slice(used()).join(" ")}</span>`;
    scale.load({ r: [100], l: [], q: 1 }, ok && e ? String(rd(v, 2)) : ""); scale.tilt(1, 1); $(".pad [data-h=n]").textContent = used() < 6 ? d[used()] : "";
  };
  const done = (won, ms) => {
    over = true; if (won) { S.hec.n++; if (!S.hec.best || ms < S.hec.best) S.hec.best = Math.round(ms); save(); scale.tilt(0, 1); }
    $("#talk").innerHTML = won ? `<p class="good">100 بالضبط، بـ ${sec(ms)} ثانية.</p>${s === e ? "" : `<p>حل ثاني: ${ltrText(s)}</p>`}` : `<p class="idea">${ltrText(`${s} = 100`)}</p>`;
    $("#pad").onclick = null; $("#pad").className = "pad one"; $("#pad").innerHTML = `<button type="button" class="btn" id="next">أرقام جديدة</button>`; $("#next").onclick = hectoc;
  };
  $("#story").textContent = "وصل لـ 100 بالست أرقام بترتيبها."; $("#talk").innerHTML = "";
  $("#pad").innerHTML = [["n", ""], ["+", "+"], ["−", "−"], ["del", "امسح"], ["(", "("], [")", ")"], ["×", "×"], ["go", "زِن"], ["^", "أس"], ["÷", "÷"], ["show", "الحل"]].map(([k, l]) => `<button type="button" data-k data-h="${k}" class="${k === "go" ? "go" : k === "n" ? "nextd" : ""}">${l}</button>`).join("");
  $("#pad").onclick = ev => {
    const b = ev.target.closest("[data-h]"), k = b && b.dataset.h; if (!k || over || id !== run) return; $("#talk").innerHTML = "";
    if (k === "n") { if (used() < 6) e += d[used()]; } else if (k === "del") e = e.slice(0, -1); else if (k === "show") return done(false);
    else if (k === "go") { const v = Hectoc.value(e), full = used() === 6; if (full && Math.abs(v - 100) < 1e-6) return done(true, performance.now() - t0); $("#talk").innerHTML = `<p class="bad">${!full ? `باقي ${6 - used()} أرقام ما استعملتها.` : Number.isFinite(v) ? `طلعت ${rd(v, 2)}، ${v > 100 ? "أثقل" : "أخف"} من 100.` : "الكتابة ناقصة: قوس أو عملية."}</p>`; if (Number.isFinite(v)) scale.tilt(100 - v, 100); return; }
    else e += k; draw();
  };
  draw();
}

/* ---------------- التشخيص ---------------- */

/* الأساسي: لب كل المستويات، ويوقف عند مستوى ما تعبر منه ولا وحدة. ومستوى واحد: كل طرقه. */
async function placement(level) {
  const list = TECHS.filter(t => (level ? t.level === level : t.core)), id = ++run, scale = bench(bar(0, list.length, "التشخيص"));
  const hit = x => x.r.ok && x.r.ms < lim(x.p), pair = (d, t) => d.filter(x => x.p.id === t.id), pass = (d, t) => pair(d, t).filter(hit).length === 2;
  const done = await series(scale, d => {
    for (let i = 0; i < list.length; i++) {
      const t = list[i], a = pair(d, t);
      if (!level && i && t.level !== list[i - 1].level && !list.some(k => k.level === t.level - 1 && pass(d, k))) return null;
      if (a.length === 2 || (a.length === 1 && !hit(a[0]))) continue;
      setBar(i + a.length / 2, list.length, "التشخيص"); const k = a.length ? t.cases.reduce((m, c, i) => (c[1] > t.cases[m][1] ? i : m), 0) || t.cases.length - 1 : 0, p = make(t, 1, k); return { p, opts: { skip: "ما أعرف", goal: lim(p) } };
    }
    return null;
  });
  if (id !== run) return;
  const items = done.map(x => Object.assign(entry(x.p, x.r), { max: lim(x.p) }));
  for (const t of list.filter(t => pair(done, t).length)) {
    const x = st(t.id), g = pair(done, t).filter(y => y.r.ok); if (g.length && !x.base) x.base = Math.round(mean(g.map(y => y.r.ms / X(t, y.p.kc))));
    if (pass(done, t)) { if (!x.learned) Object.assign(x, { learned: true, d: 2, box: 1, due: plus(1) }); if (!x.days.includes(dayOf())) x.days.push(dayOf()); }
    else if (x.learned) { x.box = 0; x.due = dayOf(); }
  }
  S.placed = true; S.places.unshift({ at: Date.now(), level: level || 0, items }); if (S.places.length > 12) S.places.length = 12;
  if (!S.days.includes(dayOf())) S.days.push(dayOf()); save(); location.hash = "result-0";
}

const passed = (P, id) => { const a = P.items.filter(x => x.p.id === id); return a.length === 2 && a.every(x => x.ok && x.ms < (x.max || Infinity)); };
const tested = P => TECHS.filter(t => P.items.some(x => x.p.id === t.id));
const placeName = P => (P.level ? `تشخيص مستوى ${LEVELS[P.level - 1].name}` : "التشخيص العام");
// سطر جواب: المسألة وجوابك والحكم، وينفتح على الحل.
function answerRow(x, max) {
  const slow = x.ok && max && x.ms >= max, verdict = x.skipped ? "ما عرفتها" : x.ok ? (slow ? "صح، بس بطيء" : "صح") : "غلط";
  return `<li><details><summary><span class="eq" dir="${isAr(x.p.text) ? "rtl" : "ltr"}">${plain(x.p.text)} ${x.p.tol || x.p.near ? "≈" : "="} ${ltrText(`${x.p.before || ""}${x.p.ans}${x.p.after || ""}`)}</span><span class="${x.ok ? (slow ? "slow" : "good") : "bad"}">${verdict}</span>
    <small>${x.v === 3 && tech(x.p.id).cases.length > 1 ? `${tech(x.p.id).cases[x.p.kc][0]}. ` : ""}${x.p.story ? `${x.p.story} ` : ""}${x.skipped ? "بلا جواب" : `كتبت ${x.given}`}، ${sec(x.ms)} ثانية${slow ? `، والمناسب ${sec(max)}` : ""}</small></summary>${x.v === 3 ? solution(x.p) : ""}</details></li>`;
}
const when = t => new Date(t).toLocaleDateString("ar-IQ-u-nu-latn", { day: "numeric", month: "long" });

function result(k) {
  run++; keys = null; const P = S.places[k];
  if (!P) { location.hash = "stats"; return; }
  const I = P.items, ok = I.filter(x => x.ok), T = tested(P), known = T.filter(t => passed(P, t.id)), nx = nextLesson(), LV = LEVELS.filter(l => T.some(t => t.level === l.n));
  main.innerHTML = `<div class="page"><h1>نتيجة التشخيص</h1>
    <p class="lead">جاوبت صح على ${ok.length} من ${I.length} سؤال، ${ok.filter(x => x.ms < (x.max || Infinity)).length} منهم بالوقت المناسب. عبرت ${known.length} من ${T.length} طريقة.${ok.length ? ` معدل وقتك بالصح ${sec(mean(ok.map(x => x.ms)))} ثانية.` : ""}</p>
    <dl class="rows">${LV.map(l => { const U = T.filter(t => t.level === l.n); return `<div><dt>${l.name}</dt><dd>${U.filter(t => passed(P, t.id)).length} من ${U.length}</dd></div>`; }).join("")}</dl>
    <p class="small">${P.level ? "" : `يفحص الطرق الأساسية، ويوقف عند مستوى ما تعبر منه شي. `}كل طريقة بيها سؤال عادي وسؤال من أصعب حالاتها، وتعبرها إذا الاثنين صح ضمن وقتهم. الصح البطيء ما يعبرها. اضغط أي مسألة حتى تشوف حلها.</p>
    <div class="acts">${nx ? `<a class="btn" href="#lesson-${nx.id}">ابدأ بـ «${nx.name}»</a>` : `<a class="btn" href="#today">جلسة اليوم</a>`}<a class="link" href="#home">الرئيسية</a></div>
    ${T.map(t => `<section class="group"><h2>${t.name} <span class="${passed(P, t.id) ? "good" : "slow"}">${passed(P, t.id) ? "عبرتها" : "تحتاج درسها"}</span></h2><ul class="ans">${I.filter(x => x.p.id === t.id).map(x => answerRow(x, x.max)).join("")}</ul></section>`).join("")}
    <p class="small">${placeName(P)}، يوم ${when(P.at)}. تلگاه بأي وقت بصفحة «أداؤك».</p></div>`;
}

/* ---------------- الرئيسية والأداء ---------------- */

const marks = id => `<span class="marks" role="img" aria-label="${Math.min(3, st(id).days.length)} من 3">${[0, 1, 2].map(i => `<i class="${i < st(id).days.length ? "on" : ""}"></i>`).join("")}</span>`;

let openLevel = 0;
function home() {
  run++; keys = null;
  const T = learned(), nx = nextLesson(), due = T.filter(t => st(t.id).due <= dayOf()).length, begun = S.placed || T.length, G = gain(), cur = openLevel || (nx ? nx.level : LEVELS.length);
  const act = !begun ? `<a class="btn" href="#placement">ابدأ بالتشخيص</a><a class="link" href="#lesson-comp">أو من أول درس</a>`
    : `${T.length ? `<a class="btn" href="#today">جلسة اليوم</a>` : ""}${nx ? `<a class="${T.length ? "btn quiet" : "btn"}" href="#lesson-${nx.id}">درس: ${nx.name}</a>` : ""}${T.length > 2 ? `<a class="link" href="#sprint">دقيقة سرعة</a>` : ""}`;
  main.innerHTML = `<section class="hero"><div class="hang" id="hang"></div><div class="word"><h1>حساب الهواء</h1>
      <p class="lead">${begun ? `${G && G.pct > 0 ? `صرت أسرع بـ <strong>${G.pct}%</strong> من أول ما بديت، بـ ${count(G.n, "طريقة وحدة", "طريقتين", "طرق", "طريقة")}. ` : ""}${due ? `عندك ${count(due, "مراجعة وحدة", "مراجعتين", "مراجعات", "مراجعة")} اليوم.` : "ماكو مراجعة متأخرة اليوم."}${S.fresh3 ? " <br>الأرقام صارت واقعية وبكل حالاتها، فاللي تعلمته يرجعلك بالمراجعة حتى نقيسك على الصعب هم." : ""}` : "هذا الاسم القديم للحساب الذهني: «حساب الأموال العظيمة في الخيال بلا كتابة». تتعلم طرق، ونقيس وقتك قبلها وبعدها."}</p>
      <div class="acts">${act}</div><p class="small">${begun ? (S.placed ? `<a class="link" href="#${S.places.length ? "result-0" : "stats"}">نتيجة التشخيص</a>` : "") : "التشخيص من 3 إلى 10 دقايق حسب شكد تعرف، ويوقف وحده من يوصل لحدك."}</p></div></section>
    <section class="levels">${LEVELS.map(l => { const open = levelOpen(l.n), U = TECHS.filter(t => t.level === l.n), n = U.filter(t => st(t.id).learned).length, row = t => `<li>${open ? `<a href="#lesson-${t.id}">` : "<span>"}<b>${t.name}</b><small dir="ltr">${pace(t.id) ? sec(pace(t.id)) : ""}</small>${marks(t.id)}${open ? "</a>" : "</span>"}</li>`;
      return `<details class="level ${open ? "" : "shut"}" data-n="${l.n}" ${l.n === cur ? "open" : ""}><summary><h2><span>${l.n}</span> ${l.name}</h2><em>${open ? `${n} من ${U.length}` : "مقفول"}</em></summary><p>${l.about}${open ? "" : ` يفتح لما تخلص أساسيات المستوى ${l.n - 1}، أو تعبرها بالتشخيص.`}</p>
      <ul>${U.filter(t => t.core).map(row).join("")}</ul>${U.some(t => !t.core) ? `<h3>إضافية</h3><ul>${U.filter(t => !t.core).map(row).join("")}</ul>` : ""}
      ${l.n === 12 ? `<h3>ألعاب القمة</h3><ul><li><a href="#hectoc"><b>هكتوك: ست أرقام توصل لـ 100</b><small dir="ltr">${S.hec && S.hec.best ? sec(S.hec.best) : ""}</small><span></span></a></li><li><a href="https://murtadha-najem.github.io/doomsday-trainer/"><b>يوم أي تاريخ، بموقعه</b><small></small><span></span></a></li></ul>` : ""}
      <div class="acts"><a class="link" href="#placement-${l.n}">اختبر نفسك بهذا المستوى</a>${levelDone(l.n) ? `<a class="link" href="#challenge-${l.n}">التحدي: ${l.n > 10 ? "5" : "10"} مسائل بوقتها${S.best[l.n] ? `، أحسن معدل ${sec(S.best[l.n])}` : ""}</a>` : ""}</div></details>`; }).join("")}
      <p class="small">الرقم يم كل طريقة هو معدل وقتك بيها. المستويات من 10 وصاعد للمتعة أكثر من الاستعمال اليومي.</p></section>`;
  document.querySelectorAll(".level").forEach(d => d.addEventListener("toggle", () => { if (d.open && d.isConnected) { openLevel = +d.dataset.n; document.querySelectorAll(".level[open]").forEach(o => { if (o !== d) o.open = false; }); } }));
  const s = new Scale($("#hang")), t = tech("addr"), p = make(t, 1);
  s.load(p, p.ans); s.tilt(1, 1); requestAnimationFrame(() => requestAnimationFrame(() => s.tilt(0, 1)));
}

function stats() {
  run++; keys = null;
  const T = TECHS.filter(t => st(t.id).log.length), G = gain();
  main.innerHTML = `<div class="page wide"><h1>أداؤك</h1>${T.length ? `<p class="lead">${G ? (G.pct > 0 ? `أسرع بـ ${G.pct}% من أول ما بديت.` : "بعدك بنفس سرعة البداية تقريباً.") : "حل كم مسألة بعد حتى نقارن سرعتك."} تدربت ${count(S.days.length, "يوم واحد", "يومين", "أيام", "يوم")}.</p>
    <table><thead><tr><th>الطريقة</th><th>قبل</th><th>هسه</th><th>المناسب</th><th>صح</th><th>الإتقان</th></tr></thead><tbody>${T.map(t => { const l = st(t.id).log, b = base(t.id), p = pace(t.id);
      return `<tr><th><a href="#sprint-${t.id}">${t.name}</a>${(w => (w && w.seen ? `<small>الأضعف: ${t.cases[w.k][0]}، ${sec(w.ms)} من ${sec(limit(t, w.k))}</small>` : ""))(weakCase(t))}</th><td>${b ? sec(b) : ""}</td><td class="${p && p < limit(t) ? "good" : p ? "bad" : ""}">${p ? sec(p) : ""}</td><td>${sec(limit(t))}</td><td>${Math.round(100 * right(t.id).length / l.length)}%</td><td>${marks(t.id)}</td></tr>`; }).join("")}</tbody></table><p class="small">الأوقات بالثواني. «هسه» وسيط آخر خمس أجوبة صح، محسوبة على أساس الحالة العادية حتى تتقارن. اضغط اسم الطريقة حتى تتدرب عليها بجولة سرعة.</p>`
    : `<p class="lead">ماكو أجوبة تدريب بعد. أول درس يبدي يملي هاي الصفحة.</p>`}
    <h2>التشخيص</h2>${S.places.length ? `<ul class="plain">${S.places.map((P, i) => `<li><a class="link" href="#result-${i}">${placeName(P)}، ${when(P.at)}</a>: عبرت ${tested(P).filter(t => passed(P, t.id)).length} من ${tested(P).length}</li>`).join("")}</ul>` : S.placed ? `<p>كملت التشخيص قبل ما يصير الموقع يحفظ أجوبته، فتفاصيله ما موجودة. الطرق اللي عبرتها محفوظة: ${learned().map(t => t.name).join("، ") || "ولا وحدة"}.</p>` : `<p>ما سويته بعد.</p>`}
    <p><a class="link" href="#placement">${S.placed ? "أعد التشخيص" : "ابدأ التشخيص"}</a></p>
    ${S.hist.length ? `<h2>آخر أجوبتك بالتدريب</h2><ul class="ans">${S.hist.slice(0, 40).map(x => answerRow(x, lim(x.p))).join("")}</ul>` : ""}
    <div class="acts"><label class="tog"><input type="checkbox" id="clk" ${S.hide ? "" : "checked"}> أظهر الوقت وأنا أحل</label>${T.length ? `<button type="button" class="link" id="reset">صفّر التقدم</button>` : ""}</div></div>`;
  $("#clk").onchange = e => { S.hide = !e.target.checked; save(); };
  if ($("#reset")) $("#reset").onclick = () => { if (confirm("تصفير كل التقدم؟ ما يرجع بعدها.")) { S = fresh(); save(); stats(); } };
}

/* ---------------- التنقل والسماء ---------------- */

function route() {
  const h = location.hash.slice(1), m = h.match(/^(lesson|challenge|sprint|placement|result)-(\w+)$/);
  keys = null; hold = null; document.body.classList.remove("timing"); window.scrollTo(0, 0);
  document.body.dataset.page = m && m[1] === "result" ? "result" : m || ["today", "placement", "sprint", "hectoc"].includes(h) ? "work" : h || "home";
  document.querySelectorAll(".top nav a").forEach(a => a.toggleAttribute("aria-current", a.hash === `#${h || "home"}`));
  if (m && m[1] === "lesson" && tech(m[2]) && levelOpen(tech(m[2]).level)) return lesson(tech(m[2]));
  if (m && m[1] === "challenge" && LEVELS[m[2] - 1] && levelDone(+m[2])) { const a = learned().filter(t => t.level === +m[2]); return session(shuffle(Array.from({ length: +m[2] > 10 ? 5 : 10 }, (_, i) => a[i % a.length])), { label: `تحدي ${LEVELS[m[2] - 1].name}`, level: +m[2] }); }
  if (h === "today" && learned().length) return session(plan(), { label: "جلسة اليوم" });
  if (h === "hectoc") return hectoc();
  if (h === "placement") return placement();
  if (h === "stats") return stats();
  if (m && m[1] === "result") return result(+m[2]);
  if (m && m[1] === "placement" && LEVELS[m[2] - 1]) return placement(+m[2]);
  if (m && m[1] === "sprint" && tech(m[2]) && st(m[2]).learned) return sprint(tech(m[2]));
  if (h === "sprint" && learned().length) return sprint(null);
  document.body.dataset.page = "home"; home();
}
function sky() { const h = new Date().getHours(); document.documentElement.dataset.sky = h >= 6 && h < 18 ? "day" : "night"; }
sky(); setInterval(sky, 600000);
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const had = !!navigator.serviceWorker.controller;   // نسخة جديدة نزلت: جدد الصفحة، بس مو بنص مسألة
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && document.body.dataset.page !== "work") location.reload(); });
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
