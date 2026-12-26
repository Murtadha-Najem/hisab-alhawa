/* الدروس. كل مسألة وكل خطوة بيها هي وزنة: مجموع كفة اليسار ويا الجواب = كفة اليمين.
   p = { text, ans, r: كفة اليمين، l: المعروف بكفة اليسار، q: شكد مرة ينحط الجواب }
   كل تقنية تنكتب مرة وحدة كخطوات، ومنها يطلع المثال المحلول والتمرين الناقص والحل بعد الغلط. */

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wv = w => (typeof w === "object" ? w.v : w);
const total = a => a.reduce((s, w) => s + wv(w), 0);
const step = (say, ans, r, l, q) => ({ say, ans, r, l: l || [], q: q || 1 });
const sack = (v, label) => ({ v, label });
const L = s => `<bdi dir="ltr">${s}</bdi>`;

const LEVELS = [
  { n: 1, name: "الأساس", about: "المكملات والمضاعفة وجدول الضرب. كل اللي بعدها ينبني عليها." },
  { n: 2, name: "الجمع", about: "من اليسار لليمين، حتى تشيل رقم واحد براسك." },
  { n: 3, name: "الطرح", about: "ثلاث طرق، والشطارة تعرف يا وحدة أرخص." },
];

const TECHS = [
  /* ---------- المستوى 1 ---------- */
  {
    id: "comp", level: 1, name: "مكمل المية", slow: 6000,
    idea: "العشرات تكمل 9، والآحاد تكمل 10.",
    why: "المية هي 9 عشرات و10 آحاد. لهذا كل عشرات تكمل لحد 9، والآحاد وحدها تكمل لحد 10.",
    gen(d) { const n = d === 1 ? rnd(5, 9) * 10 + rnd(1, 9) : rnd(1, 9) * 10 + rnd(1, 9); return { n, text: `100 − ${n}`, ans: 100 - n, r: [100], l: [n] }; },
    steps(p) {
      const t = Math.floor(p.n / 10), o = p.n % 10;
      return [step(`العشرات: ${t} شكد يحتاج حتى يصير 9؟`, 9 - t, [9], [t]), step(`الآحاد: ${o} شكد يحتاج حتى يصير 10؟`, 10 - o, [10], [o]),
        step("حطهم يم بعض", p.ans, [100], [p.n])];
    },
    wrong: (p, g) => g === p.ans + 10 ? "العشرات تكمل 9 مو 10، لأن الآحاد أخذت عشرة وياها." : "",
  },
  {
    id: "double", level: 1, name: "المضاعفة والتنصيف", slow: 6000,
    idea: "العشرات أول، والآحاد بعدها.",
    why: "مضاعفة الكل هي مضاعفة كل جزء وحده. وبالتنصيف قسم الرقم لجزئين زوجيين سهلين.",
    gen(d) {
      if (Math.random() < .5) { const n = d === 1 ? rnd(2, 4) * 10 + rnd(1, 9) : d === 2 ? rnd(4, 9) * 10 + rnd(3, 9) : rnd(11, 49) * 10 + rnd(1, 9); return { n, k: 2, text: `2 × ${n}`, ans: 2 * n, r: [n, n], l: [] }; }
      const h = d === 1 ? rnd(11, 34) : d === 2 ? rnd(25, 98) : rnd(101, 390); return { n: 2 * h, k: .5, text: `نصف ${2 * h}`, ans: h, r: [2 * h], l: [], q: 2 };
    },
    steps(p) {
      if (p.k === 2) { const o = p.n % 10, t = p.n - o; return [step(`ضاعف ${t}`, 2 * t, [t, t]), step(`ضاعف ${o} وضيفه على ${2 * t}`, p.ans, [2 * t, 2 * o])]; }
      const a = Math.floor(p.n / 20) * 20, b = p.n - a;
      return b ? [step(`قسمه ${a} و${b}. نصف ${a}؟`, a / 2, [a], [], 2), step(`ضيف نصف ${b} على ${a / 2}`, p.ans, [a / 2, b / 2])] : [step(`نصف ${a}`, p.ans, [a], [], 2)];
    },
    wrong: (p, g) => p.k === 2 && g === p.ans - 10 ? "ضاعفت الآحاد ونسيت ترفع العشرة." : g === p.n ? "هذا الرقم نفسه." : "",
  },
  {
    id: "table", level: 1, name: "جدول الضرب بلا تردد", slow: 3500,
    idea: "اللي تنساه، وصله من جيرانه: خمسات وعشرات ومضاعفة.",
    why: "8 في رقم هي مضاعفته ثلاث مرات، و9 في رقم هي 10 ناقص مرة وحدة. فما تحتاج تحفظ كلشي منعزل.",
    gen(d) { const a = d === 1 ? rnd(3, 6) : rnd(6, 9), b = d === 3 ? rnd(6, 12) : rnd(3, 9); return { a, b, text: `${a} × ${b}`, ans: a * b, r: [sack(a * b, `${a} × ${b}`)], l: [] }; },
    steps(p) {
      const { a, b } = p, s = (x, y) => sack(x * y, `${x} × ${y}`);
      if (a === 9) return [step(`10 × ${b}`, 10 * b, [s(10, b)]), step(`شيل ${b} وحدة: ${L(`${10 * b} − ${b}`)}`, p.ans, [10 * b], [b])];
      if (a === 8) return [step(`ضاعف ${b}`, 2 * b, [b, b]), step(`ضاعف ${2 * b}`, 4 * b, [2 * b, 2 * b]), step(`ضاعف ${4 * b}`, p.ans, [4 * b, 4 * b])];
      if (a === 4) return [step(`ضاعف ${b}`, 2 * b, [b, b]), step(`ضاعف ${2 * b}`, p.ans, [2 * b, 2 * b])];
      if (a === 3) return [step(`ضاعف ${b}`, 2 * b, [b, b]), step(`ضيف ${b} بعد`, p.ans, [2 * b, b])];
      if (a === 5) return [step(`10 × ${b}`, 10 * b, [s(10, b)]), step(`نصف ${10 * b}`, p.ans, [10 * b], [], 2)];
      return [step(`5 × ${b}`, 5 * b, [s(5, b)]), step(`ضيف ${a - 5} × ${b}، يعني ${(a - 5) * b}`, p.ans, [5 * b, (a - 5) * b])];
    },
    wrong: (p, g) => g % p.b === 0 && Math.abs(g - p.ans) === p.b ? `هذا ${g / p.b} × ${p.b}. الفرق مرة وحدة من ${p.b}.` : "",
  },
  {
    id: "near10", level: 1, name: "ضرب ما بين 5 و10 بالمكملات", slow: 6000,
    idea: "اجمع الرقمين وشيل 10، هاي العشرات. وضيف ضرب المكملين.",
    why: "من «خلاصة الحساب» لبهاء الدين العاملي. كل رقم هو 10 ناقص مكمله، ومن تضربهم تطلع نفس القاعدة.",
    gen(d) { const a = d === 1 ? rnd(7, 9) : rnd(6, 9), b = d === 1 ? rnd(7, 9) : rnd(6, 9); return { a, b, text: `${a} × ${b}`, ans: a * b, r: [sack(a * b, `${a} × ${b}`)], l: [] }; },
    steps(p) {
      const t = p.a + p.b - 10, x = 10 - p.a, y = 10 - p.b;
      return [step(`${L(`${p.a} + ${p.b} − 10`)}، هاي العشرات`, t, [p.a, p.b], [10]), step(`المكملين: ${x} × ${y}`, x * y, [sack(x * y, `${x} × ${y}`)]),
        step(`${t} عشرات و${x * y}`, p.ans, [t * 10, x * y])];
    },
    wrong: (p, g) => g === (p.a + p.b - 10) * 10 ? "طلعت العشرات صح، ونسيت تضيف ضرب المكملين." : "",
  },
  {
    id: "zeros", level: 1, name: "الأصفار بالآخر", slow: 7000,
    idea: "اضرب الأرقام وحدها، ورجع كل الأصفار.",
    why: "كل صفر بالآخر هو ضرب في 10، والترتيب ما يفرق. من «اللمع اليسيرة» لابن الهائم.",
    gen(d) {
      const a = rnd(2, 9), b = rnd(2, 9), z = d === 1 ? [1, 1] : d === 2 ? [rnd(1, 2), 1] : [2, rnd(1, 2)], x = a * 10 ** z[0], y = b * 10 ** z[1];
      return { a, b, z: z[0] + z[1], text: `${x} × ${y}`, ans: x * y, r: [sack(x * y, `${x} × ${y}`)], l: [] };
    },
    steps(p) { const m = p.a * p.b; return [step(`${p.a} × ${p.b} بلا أصفار`, m, [sack(m, `${p.a} × ${p.b}`)]), step(`رجع ${p.z} أصفار ورا ${m}`, p.ans, [sack(p.ans, `${m} و ${p.z} أصفار`)])]; },
    wrong: (p, g) => { let x = g; while (x && x % 10 === 0) x /= 10; let y = p.ans; while (y % 10 === 0) y /= 10; return g !== p.ans && x === y ? "الأرقام صح، بس عدد الأصفار غلط. وانتبه إذا الضرب نفسه طلع بيه صفر." : ""; },
  },

  /* ---------- المستوى 2 ---------- */
  {
    id: "addl", level: 2, name: "الجمع من اليسار", slow: 6000,
    idea: "ضيف العشرات أول، وبعدها الآحاد.",
    why: "من تبدي بالكبير، يصير عندك جواب قريب من أول خطوة، وما تشيل غير رقم واحد.",
    gen(d) {
      let a, b; do { a = rnd(d === 1 ? 21 : 34, d === 1 ? 59 : 89); b = rnd(d === 1 ? 12 : 23, d === 1 ? 38 : 87); } while (b % 10 === 0 || b % 10 > 7 || a % 10 === 0 || (d === 1) === (a % 10 + b % 10 > 9));
      return { a, b, text: `${a} + ${b}`, ans: a + b, r: [a, b], l: [] };
    },
    steps(p) { const o = p.b % 10, t = p.b - o; return [step(`العشرات أول: ${L(`${p.a} + ${t}`)}`, p.a + t, [p.a, t]), step(`وبعدها الآحاد: ${L(`${p.a + t} + ${o}`)}`, p.ans, [p.a + t, o])]; },
    wrong: (p, g) => g === p.ans - 10 ? "الآحاد عبرت العشرة، ونسيت ترفعها." : g === p.ans - p.b % 10 ? "وكفت عند العشرات. باقي الآحاد." : "",
    choose: { ids: ["addl", "addr"], best: p => (p.b % 10 >= 8 ? "addr" : "addl"), gen: () => { const b = pick([rnd(2, 6) * 10 + pick([8, 9]), rnd(2, 6) * 10 + rnd(1, 5)]), a = rnd(24, 67); return { a, b, text: `${a} + ${b}`, ans: a + b, r: [a, b], l: [] }; } },
  },
  {
    id: "addr", level: 2, name: "الجمع بالتدوير", slow: 5000,
    idea: "كمل الرقم القريب من المدور، ورجع الزايد.",
    why: "إذا حطيت 30 بدل 29، صارت الكفة أثقل بواحد. شيله ويرجع الميزان.",
    gen(d) {
      const x = d === 3 ? pick([7, 8, 9]) : pick([8, 9]), b = (d === 3 ? rnd(10, 48) : rnd(1, 6)) * 10 + x, a = d === 3 ? rnd(112, 480) : rnd(23, d === 1 ? 58 : 89);
      return { a, b, text: `${a} + ${b}`, ans: a + b, r: [a, b], l: [] };
    },
    steps(p) { const up = Math.ceil(p.b / 10) * 10, x = up - p.b; return [step(`خلي ${p.b} يصير ${up}: ${L(`${p.a} + ${up}`)}`, p.a + up, [p.a, up]), step(`شيل ${x} الزايد: ${L(`${p.a + up} − ${x}`)}`, p.ans, [p.a + up], [x])]; },
    wrong: (p, g) => { const x = 10 - p.b % 10; return g === p.ans + x ? "دورت صح، ونسيت تشيل الزايد." : g === p.ans + 2 * x ? "الزايد ينشال بالجمع، ما ينضاف." : ""; },
    choose: { ids: ["addl", "addr"], best: p => (p.b % 10 >= 8 ? "addr" : "addl"), gen: () => TECHS.find(t => t.id === "addl").choose.gen() },
  },
  {
    id: "add3", level: 2, name: "جمع ثلاث مراتب", slow: 10000,
    idea: "مئات، عشرات، آحاد. وبكل خطوة رقم واحد براسك.",
    why: "نفس الجمع من اليسار بخطوة زيادة. كرر الناتج براسك قبل ما تضيف اللي بعده.",
    gen(d) {
      let a, b; do { a = rnd(d === 1 ? 121 : 235, d === 1 ? 480 : 780); b = rnd(d === 1 ? 111 : 124, d === 1 ? 360 : 689); } while (b % 10 === 0 || Math.floor(b / 10) % 10 === 0 || a % 10 === 0 || (d === 1 && (a % 10 + b % 10 > 9 || (a % 100) + (b % 100) > 99)));
      return { a, b, text: `${a} + ${b}`, ans: a + b, r: [a, b], l: [] };
    },
    steps(p) { const o = p.b % 10, t = p.b % 100 - o, h = p.b - t - o, x = p.a + h, y = x + t; return [step(`المئات: ${L(`${p.a} + ${h}`)}`, x, [p.a, h]), step(`العشرات: ${L(`${x} + ${t}`)}`, y, [x, t]), step(`الآحاد: ${L(`${y} + ${o}`)}`, p.ans, [y, o])]; },
    wrong: (p, g) => g === p.ans - 100 ? "العشرات عبرت المية، ونسيت ترفعها." : g === p.ans - 10 ? "الآحاد عبرت العشرة، ونسيت ترفعها." : "",
  },
  {
    id: "list", level: 2, name: "جمع قائمة أرقام", slow: 12000,
    idea: "دور على اللي يكملون بعض قبل ما تجمع بالترتيب.",
    why: "ترتيب الجمع ما يغير الناتج. فاختار الترتيب اللي يطلع مدور.",
    gen(d) {
      const a = rnd(12, 48), c = d === 1 ? rnd(2, 8) * 10 - 5 : rnd(13, 47), s2 = d === 1 ? 100 : pick([60, 70, 80, 90, 100]), cc = c >= s2 - 3 ? c - 30 : c, e = d === 3 ? rnd(3, 19) : 0;
      const pairs = [[a, 100 - a], [cc, s2 - cc]], all = shuffle([...pairs[0], ...pairs[1], ...(e ? [e] : [])]);
      return { pairs, s2, e, text: all.join(" + "), ans: 100 + s2 + e, r: all, l: [] };
    },
    steps(p) {
      const [[a, b], [c, d]] = p.pairs, s = [step(`لگّي زوج يكمل المية: ${L(`${a} + ${b}`)}`, 100, [a, b]), step(`والزوج الثاني: ${L(`${c} + ${d}`)}`, p.s2, [c, d])];
      s.push(step(p.e ? `اجمعهم وضيف ${p.e}` : "اجمعهم", p.ans, p.e ? [100, p.s2, p.e] : [100, p.s2])); return s;
    },
    wrong: (p, g) => g !== p.ans && Math.abs(g - p.ans) % 10 === 0 ? "الآحاد صح، والعشرات بيها فرق. راجع الأزواج." : "",
  },

  /* ---------- المستوى 3 ---------- */
  {
    id: "subl", level: 3, name: "الطرح من اليسار", slow: 6000,
    idea: "شيل العشرات أول، وبعدها الآحاد.",
    why: "نفس الجمع من اليسار. مناسب لما آحاد الرقم اللي تشيله أصغر.",
    gen(d) {
      let a, b; do { a = rnd(d === 1 ? 45 : 56, 98) + (d === 3 ? 100 * rnd(1, 6) : 0); b = rnd(12, d === 1 ? 43 : 75); } while (b % 10 === 0 || a % 10 <= b % 10 || a % 100 - b < 8);
      return { a, b, text: `${a} − ${b}`, ans: a - b, r: [a], l: [b] };
    },
    steps(p) { const o = p.b % 10, t = p.b - o; return [step(`العشرات أول: ${L(`${p.a} − ${t}`)}`, p.a - t, [p.a], [t]), step(`وبعدها الآحاد: ${L(`${p.a - t} − ${o}`)}`, p.ans, [p.a - t], [o])]; },
    wrong: (p, g) => g === p.ans + p.b % 10 ? "شلت العشرات بس. باقي الآحاد." : g === p.ans + 2 * (p.b % 10) ? "الآحاد تنشال، ما تنضاف." : "",
    choose: null,
  },
  {
    id: "subr", level: 3, name: "الطرح بالتدوير", slow: 6500,
    idea: "شيل رقم مدور أكبر، ورجع اللي زاد.",
    why: "شلت 50 بدل 47، يعني أخذت 3 زيادة من الكفة. رجعها.",
    gen(d) {
      let a, b; do { a = rnd(d === 1 ? 41 : 52, 96) + (d === 3 ? 100 * rnd(1, 6) : 0); b = rnd(1, 7) * 10 + (d === 1 ? pick([8, 9]) : rnd(6, 9)); } while (a % 10 >= b % 10 || a % 100 - b < 9);
      return { a, b, text: `${a} − ${b}`, ans: a - b, r: [a], l: [b] };
    },
    steps(p) { const up = Math.ceil(p.b / 10) * 10, x = up - p.b; return [step(`شيل ${up} بدل ${p.b}: ${L(`${p.a} − ${up}`)}`, p.a - up, [p.a], [up]), step(`رجع ${x}: ${L(`${p.a - up} + ${x}`)}`, p.ans, [p.a - up, x])]; },
    wrong: (p, g) => { const x = 10 - p.b % 10; return g === p.ans - x ? "شلت المدور صح، ونسيت ترجع الزايد." : g === p.ans - 2 * x ? "الزايد يرجع بالجمع، لأنك شلت أكثر من المطلوب." : g === p.ans + 10 ? "نسيت العشرة اللي استلفتها." : ""; },
    choose: null,
  },
  {
    id: "subu", level: 3, name: "الطرح بالجمع", slow: 5500,
    idea: "لا تطرح. اسأل: شكد أضيف حتى أوصل؟",
    why: "الطرح هو الوزن الناقص بالكفة. لما الرقمين قريبين، تكمله أسهل من إنك تشيل.",
    gen(d) {
      const base = d === 1 ? rnd(3, 9) * 10 : d === 2 ? rnd(2, 9) * 100 : rnd(11, 89) * 100, x = rnd(1, d === 1 ? 5 : 12), y = rnd(1, d === 1 ? 6 : 18);
      return { a: base + y, b: base - x, base, x, y, text: `${base + y} − ${base - x}`, ans: x + y, r: [base + y], l: [base - x] };
    },
    steps(p) { return [step(`من ${p.b} لحد ${p.base}`, p.x, [p.base], [p.b]), step(`ومن ${p.base} لحد ${p.a}`, p.y, [p.a], [p.base]), step("اجمع المسافتين", p.ans, [p.x, p.y])]; },
    wrong: (p, g) => g === Math.abs(p.x - p.y) ? "المسافتين تنجمع، لأنك عبرت الرقم المدور." : g === p.x || g === p.y ? "هاي مسافة وحدة. باقي الثانية." : "",
    choose: null,
  },
  {
    id: "change", level: 3, name: "الباقي من ورقة نقد", slow: 9000,
    idea: "كل رقم يكمل 9، وآخر رقم مو صفر يكمل 10.",
    why: "نفس مكمل المية بمراتب أكثر: الألف هي 9 مئات و9 عشرات و10 آحاد.",
    gen(d) {
      const big = d === 1 ? 1000 : 10000; let n; do { n = d === 3 ? rnd(125, 960) * 10 : d === 2 ? rnd(5, 38) * 250 : rnd(121, 978); } while (n % 1000 === 0 || (d === 1 && (n % 10 === 0 || n % 100 < 10)));
      return { n, big, text: `${big} − ${n}`, ans: big - n, r: [big], l: [n], story: `السعر ${n}، ودفعت ${big}. شكد الباقي؟` };
    },
    steps(p) {
      const w = String(p.big).length - 1, ds = String(p.n).padStart(w, "0").split("").map(Number); let last = w - 1; while (ds[last] === 0) last--;
      const names = { 3: ["المئات", "العشرات", "الآحاد"], 4: ["الآلاف", "المئات", "العشرات", "الآحاد"] }[w];
      const s = []; for (let i = 0; i <= last; i++) { const t = i === last ? 10 : 9; s.push(step(`${names[i]}: ${ds[i]} يكمل ${t}`, t - ds[i], [t], [ds[i]])); }
      s.push(step(last < w - 1 ? "حطهم يم بعض، والأصفار تبقى" : "حطهم يم بعض", p.ans, [p.big], [p.n])); return s;
    },
    wrong: (p, g) => { const e = g - p.ans; return [10, 100, 110, 1000, 1100, 1110].includes(e) ? "بس آخر رقم يكمل 10. اللي قبله يكمل 9." : ""; },
  },
];

/* اختيار الطريقة بالطرح: ثلاث طرق، ولكل مسألة وحدة أرخص. */
const subChoose = {
  ids: ["subl", "subr", "subu"],
  gen() { const t = pick(["subl", "subr", "subu"]); return Object.assign(tech(t).gen(t === "subl" ? 1 : 2), { from: t }); },
  best: p => p.from,
};
function tech(id) { return TECHS.find(t => t.id === id); }
["subl", "subr", "subu"].forEach(id => { tech(id).choose = subChoose; });

if (typeof module !== "undefined") module.exports = { TECHS, LEVELS, tech, total, wv };
