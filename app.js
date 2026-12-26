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

const fresh = () => ({ tech: {}, days: [], placed: false, clock: false, best: {}, place: null, hist: [] });
let S = fresh();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const st = id => S.tech[id] || (S.tech[id] = { learned: false, box: 0, due: "", days: [], log: [], d: 1 });
const learned = () => TECHS.filter(t => st(t.id).learned);
const nextLesson = () => TECHS.find(t => !st(t.id).learned);
const levelOpen = n => n === 1 || TECHS.filter(t => t.level < n).every(t => st(t.id).learned);
const levelDone = n => TECHS.filter(t => t.level === n).every(t => st(t.id).learned);
const GAPS = [1, 2, 4, 8, 16, 30];
const limit = t => t.slow * 1.25;   // الوقت المناسب للطريقة: وقتها المستهدف وربع زيادة للقراءة والكتابة

// يسجل أول محاولة بس. الإتقان = صح وبالوقت المناسب بثلاث أيام مختلفة. الصح البطيء يرجعلك باچر.
function record(id, ok, ms) {
  const t = st(id), today = dayOf();
  t.log.push([Date.now(), ok ? 1 : 0, Math.round(ms), t.d]);
  if (t.log.length > 200) t.log.shift();
  if (ok && ms >= limit(tech(id))) { if (!t.due || t.due <= today) t.due = plus(1); }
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
const entry = (p, r) => ({ p, given: r.given, ok: r.ok, skipped: !!r.skipped, ms: Math.round(r.ms), at: Date.now() });
function keep(p, r) { S.hist.unshift(entry(p, r)); if (S.hist.length > 150) S.hist.length = 150; save(); }

const recent = [];
function make(t, d) {
  let p; for (let i = 0; i < 25; i++) { p = t.gen(d); if (!recent.includes(p.text)) break; }
  recent.push(p.text); if (recent.length > 40) recent.shift();
  return Object.assign(p, { id: t.id });
}

/* ---------------- الوزن: مسألة وحدة من البداية للنهاية ---------------- */

let run = 0;          // كل شاشة جديدة تلغي اللي قبلها
let keys = null;      // منو يستلم لوحة الأرقام
document.addEventListener("keydown", e => {
  if (!keys || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = "٠١٢٣٤٥٦٧٨٩".indexOf(e.key);
  if (/^\d$/.test(e.key) || d >= 0) keys(String(d >= 0 ? d : e.key));
  else if (e.key === "Backspace") keys("del");
  else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button, a"))) { e.preventDefault(); keys("go"); }
});

function bench(top) {
  main.innerHTML = `<div class="bench">${top || ""}<div class="ask"><p class="story" id="story"></p><p class="q" dir="ltr"><span id="q"></span></p></div>
    <div class="hang" id="hang"></div><div class="talk" id="talk" aria-live="polite"></div><div class="pad" id="pad"></div></div>`;
  return new Scale($("#hang"));
}
const PAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(k => `<button type="button" data-k="${k}">${k}</button>`).join("") +
  `<button type="button" data-k="del" aria-label="امسح آخر رقم">امسح</button><button type="button" data-k="0">0</button><button type="button" data-k="go" class="go">زِن</button>`;

function waitNext(label, extra) {
  return new Promise(res => {
    $("#pad").className = "pad one";
    $("#pad").innerHTML = `<button type="button" class="btn" id="next">${label}</button>${extra || ""}`;
    keys = k => { if (k === "go") $("#next").click(); };
    $("#next").onclick = () => { keys = null; res(); };
    $("#next").focus({ preventScroll: true });
  });
}

/* opts: bare يعرض الجواب وحده (بخطوات الدرس)، retry يبقى لحد ما يصح، skip زر ما أعرف، quiet بلا حكم */
function weigh(scale, p, opts) {
  opts = opts || {};
  const id = run; let val = "", first = null, t0 = performance.now(), off = 0, hid = 0, tick = null;
  const now = () => performance.now() - t0 - off;
  const vis = () => { if (document.hidden) hid = performance.now(); else if (hid) { off += performance.now() - hid; hid = 0; } };
  document.addEventListener("visibilitychange", vis);
  const show = () => { $("#q").parentNode.classList.toggle("long", !opts.bare && p.text.length > 14); $("#q").innerHTML = `${opts.bare ? "" : `${p.text.replace(/نصف (\d+)/, "$1 ÷ 2")} = `}<output class="${val ? "" : "blank"}">${val || "؟"}</output>`; scale.load(p, val); };
  $("#story").innerHTML = opts.say || p.story || "";
  scale.hang(p); show();
  if (!opts.keep) $("#talk").innerHTML = "";
  $("#pad").className = "pad"; $("#pad").innerHTML = PAD + (opts.skip ? `<button type="button" class="link wide" data-k="skip">${opts.skip}</button>` : "");
  if (S.clock || opts.clock) { $("#story").insertAdjacentHTML("beforeend", ` <span class="clock" id="clock" dir="ltr"></span>`); tick = setInterval(() => { const c = $("#clock"); if (!c || id !== run) return clearInterval(tick); c.textContent = sec(now()); }, 100); }
  return new Promise(res => {
    const end = r => { keys = null; clearInterval(tick); document.removeEventListener("visibilitychange", vis); res(r); };
    keys = k => {
      if (id !== run) return;
      if (k === "skip") return end({ ok: false, skipped: true, ms: now(), given: null });
      if (k === "del") { val = val.slice(0, -1); scale.tilt(1, 1); return show(); }
      if (k !== "go") { if (val.length < 7) val = val === "0" ? k : val + k; scale.tilt(1, 1); return show(); }
      if (!val) return;
      const g = Number(val), ok = g === p.ans, ms = now();
      if (first === null) first = { ok, ms, given: g };
      if (opts.quiet) return end({ ok, ms, given: g });
      scale.tilt((p.ans - g) * (p.q || 1), total(p.r));
      if (ok || !opts.retry) return end(first);
      $("#talk").innerHTML = `<p class="bad">${g > p.ans ? "جوابك أثقل" : "جوابك أخف"}. جرب مرة ثانية.</p>`; val = "";
      setTimeout(() => { if (id === run && !val) show(); }, 700);
    };
    $("#pad").onclick = e => { const b = e.target.closest("[data-k]"); if (b && keys) keys(b.dataset.k); };
  });
}

const listed = a => (a.length ? `<ol class="sol">${a.map(s => `<li><span>${s.say}</span><b dir="ltr">${s.ans}</b></li>`).join("")}</ol>` : "");
const solution = p => listed(tech(p.id).steps(p));

// مسألة تدريب: محاولة وحدة، وبعد الغلط سبب الغلط والحل.
async function practise(scale, p, opts) {
  const id = run, t = tech(p.id), r = await weigh(scale, p, opts);
  if (id !== run) return new Promise(() => {});
  record(p.id, r.ok, r.ms); keep(p, r);
  const slow = r.ok && r.ms >= limit(t);
  if (r.ok) $("#talk").innerHTML = `<p class="good">توازن بـ ${sec(r.ms)} ثانية</p>${slow ? `<p>الوقت المناسب ${sec(limit(t))}. ${t.idea}</p>` : ""}`;
  else {
    const why = r.skipped ? "" : t.wrong(p, r.given);
    setTimeout(() => { if (id !== run || !$("#talk .sol")) return; const o = $("#q output"); if (o) { o.className = "fixed"; o.textContent = p.ans; } scale.load(p, p.ans); scale.tilt(0, 1); }, r.skipped ? 0 : 1100);
    $("#talk").innerHTML = `<p class="bad">${r.skipped ? "" : `كتبت ${r.given}، ${r.given > p.ans ? "أثقل" : "أخف"} من الصحيح. `}الجواب ${p.ans}.</p>${why ? `<p>${why}</p>` : ""}${solution(p)}`;
  }
  if (r.ok && !slow) await Promise.race([waitNext("التالي"), new Promise(res => setTimeout(res, 900))]); else await waitNext("التالي");
  if (id !== run) return new Promise(() => {});
  return r;
}

const bar = (i, n, label) => `<div class="bar"><a href="#home" class="link">اطلع</a><span>${label}</span><i style="--w:${Math.round(100 * i / n)}%"></i></div>`;
const setBar = (i, n, label) => { const b = $(".bar"); if (b) b.outerHTML = bar(i, n, label); };

/* ---------------- الدرس ---------------- */

async function lesson(t) {
  const id = ++run, live = () => (id === run ? 0 : new Promise(() => {}));
  const scale = bench(bar(0, 6, t.name)), at = (i, l) => setBar(i, 6, `${t.name}: ${l}`);
  const cold = make(t, 1);

  at(0, "جرب قبل الشرح");
  const before = await weigh(scale, cold, { quiet: true, skip: "ما أعرف، علمني", say: "حلها بطريقتك الحالية." }); await live();

  at(1, "المثال");
  const demo = make(t, 1), steps = t.steps(demo);
  $("#talk").innerHTML = ""; $("#story").textContent = ""; $("#q").innerHTML = demo.text.replace(/نصف (\d+)/, "$1 ÷ 2"); scale.hang(demo);
  $("#talk").innerHTML = `<p class="idea">${t.idea}</p>`; await waitNext("شوف الخطوات"); await live();
  const said = [], prob = demo.text.replace(/نصف (\d+)/, "$1 ÷ 2");
  for (const s of steps) {
    scale.load(s, s.ans); scale.tilt(0, 1);
    $("#story").innerHTML = `<strong dir="ltr">${prob}</strong>${s.say}`; $("#q").innerHTML = String(s.ans);
    $("#talk").innerHTML = listed(steps.slice(0, said.length)) + `<p class="mind">براسك هسه: <b dir="ltr">${s.ans}</b></p>`; said.push(s.ans);
    await waitNext("التالي"); await live();
  }
  $("#story").textContent = ""; $("#q").innerHTML = `${demo.text.replace(/نصف (\d+)/, "$1 ÷ 2")} = ${demo.ans}`; scale.load(demo, demo.ans); scale.tilt(0, 1);
  $("#talk").innerHTML = `<p class="mind">كلام الراس: <b dir="ltr">${said.join(" , ")}</b></p><details><summary>ليش تشتغل؟</summary><p>${t.why}</p></details>`;
  await waitNext("دوري"); await live();

  at(2, "كمل الخطوات");
  for (const from of [steps.length - 1, 0]) {
    const p = make(t, 1), ss = t.steps(p), begin = Math.min(from, ss.length - 1), done = [];
    for (let i = 0; i < ss.length; i++) {
      if (i < begin) { done.push(ss[i]); continue; }
      $("#talk").innerHTML = listed(done);
      await weigh(scale, ss[i], { bare: true, say: `<strong dir="ltr">${p.text.replace(/نصف (\d+)/, "$1 ÷ 2")}</strong>${ss[i].say}`, retry: true, keep: true }); await live();
      done.push(ss[i]); $("#talk").innerHTML = `<p class="good">توازن</p>`; await new Promise(r => setTimeout(r, 650)); await live();
    }
  }

  let good = 0, asked = 0;
  while (good < 4 && asked < 10 || asked < 5) {
    at(3, `${good} صح`);
    const r = await practise(scale, make(t, st(t.id).d), { say: asked ? "" : "هسه كلها عليك، وبلا وقت." }); await live();
    asked++; if (r.ok) good++;
  }

  if (t.choose) {
    at(4, "يا طريقة؟");
    for (let i = 0; i < 3; i++) { await choose(scale, t.choose); await live(); }
  }

  at(5, "المقارنة");
  let again; do again = make(t, 1); while (String(again.ans).length !== String(cold.ans).length);
  const after = await weigh(scale, again, { say: "نفس نوع أول مسألة. شوف الفرق." }); await live();
  record(t.id, after.ok, after.ms); keep(again, after);
  const T = st(t.id); T.learned = true; if (!T.due) T.due = plus(1); save();
  const nx = nextLesson();
  main.innerHTML = `<div class="page"><h1>${t.name}</h1><p class="lead">${t.idea}</p>
    <dl class="rows"><div><dt>قبل الدرس</dt><dd>${before.skipped ? "ما تعرفها" : `${before.ok ? "صح" : "غلط"}، ${sec(before.ms)} ثانية`}</dd></div>
    <div><dt>بعد الدرس</dt><dd>${after.ok ? "صح" : `غلط، الجواب ${again.ans}`}، ${sec(after.ms)} ثانية</dd></div>
    <div><dt>الإتقان</dt><dd>${marks(t.id)} ${Math.min(3, T.days.length)} من 3 أيام</dd></div></dl>
    <p>ترجعلك باچر بالجلسة اليومية. تصير متقنة لما تحلها صح وبالوقت المناسب (${sec(limit(t))} ثانية) بثلاث أيام مختلفة.</p>
    <div class="acts">${nx ? `<a class="btn" href="#lesson-${nx.id}">الدرس الجاي: ${nx.name}</a>` : `<a class="btn" href="#today">جلسة اليوم</a>`}<a class="link" href="#home">الرئيسية</a></div></div>`;
}

async function choose(scale, c) {
  const p = c.gen(), best = c.best(p);
  $("#story").textContent = "يا طريقة أرخص لهاي المسألة؟"; $("#q").textContent = p.text; scale.hang(p); $("#talk").innerHTML = "";
  $("#pad").className = "pad one"; $("#pad").innerHTML = c.ids.map(i => `<button type="button" class="btn quiet" data-i="${i}">${tech(i).name}</button>`).join("");
  const got = await new Promise(r => { $("#pad").onclick = e => { const b = e.target.closest("[data-i]"); if (b) r(b.dataset.i); }; });
  $("#pad").onclick = null; p.id = best;
  $("#talk").innerHTML = `<p class="${got === best ? "good" : "bad"}">${got === best ? "اختيار صح." : `توصل بيها، بس الأرخص: ${tech(best).name}.`}</p>${solution(p)}`;
  scale.load(p, p.ans); scale.tilt(0, 1);
  await waitNext("التالي");
}

/* ---------------- الجلسة اليومية والتحدي ---------------- */

function plan() {
  const L = learned(), today = dayOf(), due = L.filter(t => st(t.id).due <= today).sort((a, b) => st(a.id).due < st(b.id).due ? -1 : 1);
  const weak = shuffle(L).sort((a, b) => score(a.id) - score(b.id)), q = [];
  for (const t of due.slice(0, 6)) q.push(t);
  let i = 0; while (q.length < 8 && L.length) { const t = i < 2 ? weak[i % weak.length] : pick(L); if (L.length < 2 || q[q.length - 1] !== t) q.push(t); i++; if (i > 60) break; }
  return q;
}
const score = id => { const l = st(id).log.slice(-8); return l.length ? l.reduce((s, x) => s + x[1], 0) / l.length : .5; };

async function session(list, o) {
  const id = ++run, scale = bench(bar(0, list.length, o.label)), out = [];
  for (let i = 0; i < list.length; i++) {
    setBar(i, list.length, `${o.label}، ${i + 1} من ${list.length}`);
    const p = make(list[i], st(list[i].id).d), r = await practise(scale, p, { clock: o.clock });
    if (id !== run) return; out.push({ p, r });
  }
  const ok = out.filter(x => x.r.ok), avg = ok.length ? ok.reduce((s, x) => s + x.r.ms, 0) / ok.length : 0, miss = out.filter(x => !x.r.ok), nx = nextLesson();
  let note = "";
  if (o.level) {
    const win = ok.length >= list.length * .9, old = S.best[o.level];
    if (win && (!old || avg < old)) { S.best[o.level] = Math.round(avg); save(); }
    note = win ? (old && avg >= old ? `أحسن معدل إلك ${sec(old)} ثانية.` : "هذا أحسن معدل إلك لحد هسه.") : `التحدي ينحسب من ${Math.ceil(list.length * .9)} صح وفوق.`;
  }
  main.innerHTML = `<div class="page"><h1>${ok.length} من ${list.length}</h1><p class="lead">${ok.length ? `معدل وقتك ${sec(avg)} ثانية للمسألة.` : "نرجع لها باچر على مهل."} ${note}</p>
    ${miss.length ? `<h2>اللي ما توازن</h2><dl class="rows">${miss.map(x => `<div><dt dir="ltr">${x.p.text} = ${x.p.ans}</dt><dd>${tech(x.p.id).name}</dd></div>`).join("")}</dl>` : ""}
    <div class="acts">${!o.level && nx && levelOpen(nx.level) ? `<a class="btn" href="#lesson-${nx.id}">درس جديد: ${nx.name}</a>` : ""}<a class="${nx && !o.level ? "link" : "btn"}" href="#home">الرئيسية</a></div>
    ${o.level ? "" : `<p class="small">باقي يوم من تاريخ: <a class="link" href="https://murtadha-najem.github.io/doomsday-trainer/">افتح مدرب حساب اليوم</a></p>`}</div>`;
}

/* ---------------- التشخيص ---------------- */

async function placement() {
  const id = ++run, scale = bench(bar(0, TECHS.length, "التشخيص")), items = [];
  for (let i = 0; i < TECHS.length; i++) {
    const t = TECHS[i]; let ok = true;
    for (let k = 0; k < 2 && ok; k++) {
      setBar(i + k / 2, TECHS.length, "التشخيص");
      const p = make(t, 2), r = await weigh(scale, p, { quiet: true, skip: "ما أعرف", clock: true, say: `الوقت المناسب ${sec(limit(t))} ثانية` }); if (id !== run) return;
      items.push(Object.assign(entry(p, r), { max: limit(t) })); ok = r.ok && r.ms < limit(t);
    }
    const x = st(t.id);
    if (ok) { if (!x.learned) Object.assign(x, { learned: true, d: 2, box: 1, due: plus(1) }); if (!x.days.includes(dayOf())) x.days.push(dayOf()); }
    else if (x.learned) { x.box = 0; x.due = dayOf(); }
  }
  S.placed = true; S.place = { at: Date.now(), items }; if (!S.days.includes(dayOf())) S.days.push(dayOf()); save();
  location.hash = "result";
}

const passed = id => { const a = S.place.items.filter(x => x.p.id === id); return a.length === 2 && a.every(x => x.ok && x.ms < x.max); };
// سطر جواب: المسألة وجوابك والحكم، وينفتح على الحل.
function answerRow(x, max) {
  const slow = x.ok && max && x.ms >= max, verdict = x.skipped ? "ما عرفتها" : x.ok ? (slow ? "صح، بس بطيء" : "صح") : "غلط";
  return `<li><details><summary><span class="eq" dir="ltr">${x.p.text.replace(/نصف (\d+)/, "$1 ÷ 2")} = ${x.p.ans}</span><span class="${x.ok ? (slow ? "slow" : "good") : "bad"}">${verdict}</span>
    <small>${x.skipped ? "بلا جواب" : `كتبت ${x.given}`}، ${sec(x.ms)} ثانية${slow ? `، والمناسب ${sec(max)}` : ""}</small></summary>${solution(x.p)}</details></li>`;
}
const when = t => new Date(t).toLocaleDateString("ar-IQ-u-nu-latn", { day: "numeric", month: "long" });

function result() {
  run++; keys = null;
  if (!S.place) { location.hash = "stats"; return; }
  const I = S.place.items, right = I.filter(x => x.ok), known = TECHS.filter(t => passed(t.id)), nx = nextLesson();
  main.innerHTML = `<div class="page"><h1>نتيجة التشخيص</h1>
    <p class="lead">جاوبت صح على ${right.length} من ${I.length} سؤال، ${right.filter(x => x.ms < x.max).length} منهم بالوقت المناسب. عبرت ${known.length} من ${TECHS.length} طريقة.${right.length ? ` معدل وقتك بالصح ${sec(right.reduce((a, x) => a + x.ms, 0) / right.length)} ثانية.` : ""}</p>
    <dl class="rows">${LEVELS.map(l => { const T = TECHS.filter(t => t.level === l.n); return `<div><dt>${l.name}</dt><dd>${T.filter(t => passed(t.id)).length} من ${T.length}</dd></div>`; }).join("")}</dl>
    <p class="small">الطريقة تعبرها بجوابين صح ضمن الوقت المناسب إلها. الصح البطيء ما يعبرها، لأن المهم تعرفها بسرعة. اضغط أي مسألة حتى تشوف حلها.</p>
    <div class="acts">${nx ? `<a class="btn" href="#lesson-${nx.id}">ابدأ بـ «${nx.name}»</a>` : `<a class="btn" href="#today">جلسة اليوم</a>`}<a class="link" href="#home">الرئيسية</a></div>
    ${TECHS.map(t => `<section class="group"><h2>${t.name} <span class="${passed(t.id) ? "good" : "slow"}">${passed(t.id) ? "عبرتها" : "تحتاج درسها"}</span></h2><ul class="ans">${I.filter(x => x.p.id === t.id).map(x => answerRow(x, x.max)).join("")}</ul></section>`).join("")}
    <p class="small">تشخيص يوم ${when(S.place.at)}. تلگاه بأي وقت بصفحة «أداؤك».</p></div>`;
}

/* ---------------- الرئيسية والأداء ---------------- */

const marks = id => `<span class="marks" role="img" aria-label="${Math.min(3, st(id).days.length)} من 3">${[0, 1, 2].map(i => `<i class="${i < st(id).days.length ? "on" : ""}"></i>`).join("")}</span>`;

function home() {
  run++; keys = null;
  const L = learned(), nx = nextLesson(), due = L.filter(t => st(t.id).due <= dayOf()).length, begun = S.placed || L.length;
  const act = !begun ? `<a class="btn" href="#placement">ابدأ بالتشخيص</a><a class="link" href="#lesson-comp">أو من أول درس</a>`
    : `${L.length ? `<a class="btn" href="#today">جلسة اليوم</a>` : ""}${nx ? `<a class="${L.length ? "btn quiet" : "btn"}" href="#lesson-${nx.id}">درس: ${nx.name}</a>` : ""}`;
  main.innerHTML = `<section class="hero"><div class="hang" id="hang"></div><div class="word"><h1>حساب الهواء</h1>
      <p class="lead">${begun ? `${due ? `عندك ${count(due, "مراجعة وحدة", "مراجعتين", "مراجعات", "مراجعة")} اليوم` : "ماكو مراجعة متأخرة اليوم"}، وتدربت ${count(S.days.length, "يوم واحد", "يومين", "أيام", "يوم")} لحد هسه.` : "هذا الاسم القديم للحساب الذهني: «حساب الأموال العظيمة في الخيال بلا كتابة». چان ينفع التجار بالسفر، وهسه ينفعك بالباص."}</p>
      <div class="acts">${act}</div>${begun ? "" : `<p class="small">التشخيص حوالي ثلاث دقايق، ويعبرك من اللي تعرفه.</p>`}${S.placed ? `<p class="small"><a class="link" href="#${S.place ? "result" : "stats"}">نتيجة التشخيص</a></p>` : ""}</div></section>
    <section class="levels">${LEVELS.map(l => { const open = levelOpen(l.n); return `<div class="level ${open ? "" : "shut"}"><header><h2><span>${l.n}</span> ${l.name}</h2><p>${open ? l.about : `يفتح لما تخلص المستوى ${l.n - 1}.`}</p></header>
      <ul>${TECHS.filter(t => t.level === l.n).map(t => `<li>${open ? `<a href="#lesson-${t.id}">` : "<span>"}<b>${t.name}</b>${marks(t.id)}${open ? "</a>" : "</span>"}</li>`).join("")}</ul>
      ${levelDone(l.n) ? `<a class="link" href="#challenge-${l.n}">تحدي المستوى: 10 مسائل بوقت${S.best[l.n] ? `، أحسن معدل ${sec(S.best[l.n])} ثانية` : ""}</a>` : ""}</div>`; }).join("")}
      <p class="small">بعدها: التقدير، القسمة، النسب، المربعات، ورقمين برقمين.</p></section>`;
  const s = new Scale($("#hang")), t = tech("addr"), p = make(t, 1);
  s.load(p, p.ans); s.tilt(1, 1); requestAnimationFrame(() => requestAnimationFrame(() => s.tilt(0, 1)));
}

function stats() {
  run++; keys = null;
  const mean = a => a.reduce((s, x) => s + x[2], 0) / a.length, L = TECHS.filter(t => st(t.id).log.length);
  main.innerHTML = `<div class="page wide"><h1>أداؤك</h1>${L.length ? `<p class="lead">تدربت ${count(S.days.length, "يوم واحد", "يومين", "أيام", "يوم")}. «أول وقت» معدل أول خمس أجوبة صح، و«هسه» معدل آخر خمس.</p>
    <table><thead><tr><th>التقنية</th><th>صح</th><th>أول وقت</th><th>هسه</th><th>الإتقان</th></tr></thead><tbody>${L.map(t => { const g = st(t.id).log.filter(x => x[1]), all = st(t.id).log;
      return `<tr><th>${t.name}</th><td>${Math.round(100 * g.length / all.length)}%</td><td>${g.length ? sec(mean(g.slice(0, 5))) : ""}</td><td>${g.length > 5 ? sec(mean(g.slice(-5))) : ""}</td><td>${marks(t.id)}</td></tr>`; }).join("")}</tbody></table>`
    : `<p class="lead">ماكو أجوبة بعد. أول درس يبدي يملي هاي الصفحة.</p>`}
    <h2>التشخيص</h2>${S.place ? `<p>يوم ${when(S.place.at)}: عبرت ${TECHS.filter(t => passed(t.id)).length} من ${TECHS.length} طريقة. <a class="link" href="#result">شوف كل أجوبتك</a></p>` : S.placed ? `<p>كملت التشخيص قبل ما يصير الموقع يحفظ أجوبته، فتفاصيله ما موجودة. الطرق اللي عبرتها محفوظة: ${learned().map(t => t.name).join("، ") || "ولا وحدة"}.</p>` : `<p>ما سويته بعد.</p>`}
    <p><a class="link" href="#placement">${S.placed ? "أعد التشخيص" : "ابدأ التشخيص"}</a></p>
    ${S.hist.length ? `<h2>آخر أجوبتك بالتدريب</h2><ul class="ans">${S.hist.slice(0, 40).map(x => answerRow(x, limit(tech(x.p.id)))).join("")}</ul>` : ""}
    <div class="acts"><label class="tog"><input type="checkbox" id="clk" ${S.clock ? "checked" : ""}> أظهر الوقت وأنا أحل</label>${L.length ? `<button type="button" class="link" id="reset">صفّر التقدم</button>` : ""}</div></div>`;
  $("#clk").onchange = e => { S.clock = e.target.checked; save(); };
  if ($("#reset")) $("#reset").onclick = () => { if (confirm("تصفير كل التقدم؟ ما يرجع بعدها.")) { S = fresh(); save(); stats(); } };
}

/* ---------------- التنقل والسماء ---------------- */

function route() {
  const h = location.hash.slice(1), m = h.match(/^(lesson|challenge)-(\w+)$/);
  keys = null; window.scrollTo(0, 0);
  document.body.dataset.page = m ? "work" : h === "today" || h === "placement" ? "work" : h || "home";
  document.querySelectorAll(".top nav a").forEach(a => a.toggleAttribute("aria-current", a.hash === `#${h || "home"}`));
  if (m && m[1] === "lesson" && tech(m[2]) && levelOpen(tech(m[2]).level)) return lesson(tech(m[2]));
  if (m && m[1] === "challenge" && LEVELS[m[2] - 1] && levelDone(+m[2])) { const a = TECHS.filter(t => t.level === +m[2]); return session(shuffle(Array.from({ length: 10 }, (_, i) => a[i % a.length])), { label: `تحدي ${LEVELS[m[2] - 1].name}`, level: +m[2], clock: true }); }
  if (h === "today" && learned().length) return session(plan(), { label: "جلسة اليوم" });
  if (h === "placement") return placement();
  if (h === "stats") return stats();
  if (h === "result") return result();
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
