/* الدفعة الأخيرة: المستوى 10 الجذور والمكعبات، 11 الأرقام الكبيرة، 12 القمة. نفس قاعدة content.js. */

LEVELS.push(
  { n: 10, name: "الجذور والمكعبات", about: "تقدير جذر أي رقم، وجذور كاملة تطلع بلمحة." },
  { n: 11, name: "الأرقام الكبيرة", about: "ثلاث وأربع مراتب بالراس. هنا الترتيب والذاكرة أهم من السرعة." },
  { n: 12, name: "القمة", about: "لوغاريتمات تحول الأسس والجذور إلى جمع وقسمة، ولعبة هكتوك." },
);

const root = (N, sign, exact, dp, tol, o) => Object.assign({ N, exact, text: `${sign}${N}`, ans: rd(exact, dp), near: exact * tol, r: [eqn(rd(exact, dp), `${sign}${N}`)], l: [] }, o);
const pick3 = x => { const k = Math.floor(Math.log10(x)); return R(rd(x / 10 ** k, 2) * 10 ** k); };     // ثلاث أرقام مهمة
const PR = { 2: .301, 3: .477, 5: .699, 7: .845 };
// أرقام من 1 إلى 10 لوغاريتمها يطلع من 2 و3 و7
const SMOOTH = [10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 70, 72, 75, 80, 81, 84, 90, 96, 100].map(v => {
  let x = v; const f = []; for (const q of [7, 5, 3, 2]) while (x % q === 0) { x /= q; f.push(q); }
  const useful = v === 10 || v === 100 ? [] : f, lg = v === 10 ? 0 : v === 100 ? 1 : rd(Math.log10(v / 10), 3);
  return { v, s: v / 10, lg, how: useful.length ? `${v} = ${useful.join(" × ")}` : "" };
});
const nearS = m => SMOOTH.reduce((b, x) => (Math.abs(x.s / m - 1) < Math.abs(b.s / m - 1) ? x : b));
const nearL = f => SMOOTH.reduce((b, x) => (Math.abs(x.lg - f) < Math.abs(b.lg - f) ? x : b));
const LOGS = "2 ← 0.301، 3 ← 0.477، 7 ← 0.845".replace(/←/g, "لوغاريتمها");
// حروف الجمل: كل حرف رقمه الأول من قيمته بأبجد
const JUML = Object.fromEntries("ايقغ بكر جلش دمت هنث وسخ زعذ حفض طصظ".split(" ").flatMap((g, i) => [...g].map(c => [c, i + 1])));
const WORDS = "ليت بيت شمس قمر كتب رجل عين فرس خبز ملح حلم صبر جبل بحر نهر قلم درس ذهب عسل شجر مطر ضحك نخل تمر سمك وطن طين جمل فجر غيم ظهر ليل نجم ثلج حصن زيت سوق عرس صيف لعب سفر شوك".split(" ");
const digitsOf = n => [...String(n)].map(Number);

TECHS.push(
  /* ================= 10. الجذور والمكعبات ================= */
  {
    id: "cubes", level: 10, core: true, name: "مكعبات لحد 12", slow: 3500,
    cases: [["من 2 إلى 5", .8], ["من 6 إلى 9", 1.2], ["من 10 إلى 12", 1.2]], kase: p => (p.n < 6 ? 0 : p.n < 10 ? 1 : 2),
    idea: "احفظهم. واللي تنساه: مربعه، وبعدها في الرقم مرة ثانية.", fast: "كل جذر تكعيبي بعدها يعتمد عليهم.",
    why: "عشر أرقام بس، وكل واحد ينتهي بآحاد مختلفة. هذا السر ورا الجذر التكعيبي بلمحة.",
    raw() { const n = rnd(2, 12); return { n, text: `${n}³`, ans: n ** 3, r: [eqn(n ** 3, `${n}³`)], l: [] }; },
    steps(p) { return [st1(`${p.n}²`, p.n ** 2, `${p.n}²`), st1(`في ${p.n} مرة ثانية`, p.ans, `${p.n ** 2} × ${p.n}`)]; },
    wrong: (p, g) => (g === p.n ** 2 ? "هذا المربع. باقي ضربة." : g === p.n * 3 ? "المكعب ضرب ثلاث مرات، مو ضرب في 3." : Number.isInteger(rd(Math.cbrt(g), 6)) && g > 0 ? `هذا مكعب ${rd(Math.cbrt(g), 6)}.` : ""),
  },
  {
    id: "sqrte", level: 10, core: true, name: "تقدير الجذر التربيعي", slow: 9000,
    cases: [["رقم أقل من 100", 1], ["ثلاث أو أربع مراتب", 1.4], ["خمس مراتب وفوق", 1.8]], kase: p => (p.N < 100 ? 0 : p.N < 10000 ? 1 : 2),
    idea: "أقرب مربع تعرفه، وعدل: الفرق على ضعف الجذر.", fast: "جواب ضمن 1% بقسمة صغيرة وحدة.",
    why: "المربع يكبر حوالي ضعف الجذر لكل واحد تزيده. فإذا بعيد 7 عن 24²، الجذر بعيد 7 على 48.",
    raw(d) { let N; do N = d === 1 ? (Math.random() < .5 ? rnd(20, 99) : rnd(101, 9989)) : pick([() => rnd(20, 99), () => rnd(101, 9989), () => rnd(10001, 989999)])(); while (Number.isInteger(Math.sqrt(N))); return root(N, "√", Math.sqrt(N), N < 100 ? 2 : 1, .01); },
    steps(p) {
      const big = p.N >= 10000, M = big ? rd(p.N / 100, 0) : p.N, G = Math.round(Math.sqrt(M)), df = Math.abs(M - G * G), s = big ? [st1("شيل آخر رقمين، والجذر يصغر عشر مرات", M, `${p.N} ÷ 100`)] : [];
      s.push(st1(`أقرب مربع ${G * G}. جذره`, G, `√${G * G}`)); if (!df) return [...s, ...(big ? [st1("رجع العشرة", G * 10, `${G} × 10`)] : [])];
      s.push(M > G * G ? step("الفرق عن المربع", df, [M], [G * G]) : step("الفرق عن المربع", df, [G * G], [M])); const c = rd(df / (2 * G), 2), e = R(M > G * G ? G + c : G - c);
      s.push(st1(`على ضعف الجذر: ${df} ÷ ${2 * G}`, c, `${df} ÷ ${2 * G}`), M > G * G ? step("ضيفه", e, [G, c]) : step("شيله", e, [G], [c])); if (big) s.push(st1("رجع العشرة", R(e * 10), `${e} × 10`)); return s;
    },
    wrong: (p, g) => (near(g * 10, p.exact, .05) || near(g / 10, p.exact, .05) ? "المرتبة غلط: كل مرتبتين بالرقم تصير مرتبة وحدة بالجذر." : near(g, p.N / 2, .01) ? "الجذر مو النص." : near(g, p.exact, .06) ? "قريب. راجع القسمة على ضعف الجذر، مو على الجذر." : ""),
  },
  {
    id: "sqrtx", level: 10, name: "جذر مربع كامل", slow: 6500,
    cases: [["الجواب رقمين", 1], ["الجواب ثلاث مراتب", 2.2]], kase: p => (p.n > 99 ? 1 : 0),
    idea: "شيل آخر رقمين وخذ أكبر مربع جوه الباقي، هاي البداية. والنهاية من آحاد الرقم.", fast: "رقمين تعرفهم من الشكل، بلا أي قسمة.",
    why: "آحاد المربع تحدد خيارين، مثل 4 أو 6. وحتى تختار: اضرب البداية في اللي بعدها، وإذا الباقي أكبر منها أو يساويها خذ الكبير.",
    raw(d) { let n; do n = d > 1 && Math.random() < .4 ? rnd(101, 989) : rnd(11, 99); while (n % 10 === 0); return { n, N: n * n, text: `√${n * n}`, ans: n, r: [eqn(n, `√${n * n}`)], l: [] }; },
    steps(p) { const h = Math.floor(p.N / 100), k = Math.floor(p.n / 10), o = p.n % 10, u = p.N % 10, m = k * (k + 1), lo = Math.min(o, 10 - o), s = [st1(`شيل آخر رقمين: ${h}. أكبر مربع جوها جذره`, k, `√${k * k}`)]; if (o === 5) s.push(st1("الآحاد 5، فالجواب ينتهي بـ", 5, "الآحاد")); else s.push(st1(`${k} × ${k + 1}`, m, `${k} × ${k + 1}`), st1(`الآحاد ${u}: يا ${lo} يا ${10 - lo}. و${h} ${h >= m ? `مو أقل من ${m}، خذ الكبير` : `أقل من ${m}، خذ الصغير`}`, o, "الآحاد")); return [...s, step("حطهم يم بعض", p.n, [k * 10, o])]; },
    wrong: (p, g) => (g === p.n - p.n % 10 + (10 - p.n % 10) ? "البداية صح، بس اخترت الآحاد الثانية." : g % 10 === p.n % 10 ? "الآحاد صح، والبداية غلط." : ""),
  },
  {
    id: "cbrt", level: 10, core: true, name: "الجذر التكعيبي بلمحة", slow: 5000,
    cases: [["الآحاد ما تتبدل", 1], ["آحاد تنقلب: 2 و8، 3 و7", 1.15]], kase: p => ([2, 3, 7, 8].includes(p.n % 10) ? 1 : 0),
    idea: "شيل آخر ثلاث أرقام: أكبر مكعب جوه الباقي يعطيك العشرات. والآحاد من آخر رقم.", fast: "ست مراتب تنحل بثلاث ثواني، بلا حساب.",
    why: "كل مكعب من 1 إلى 9 ينتهي برقم مختلف: 1 و4 و5 و6 و9 تبقى نفسها، و2 تنقلب ويا 8، و3 ويا 7.",
    raw() { let n; do n = rnd(11, 99); while (n % 10 === 0); return { n, N: n ** 3, text: `∛${n ** 3}`, ans: n, r: [eqn(n, `∛${n ** 3}`)], l: [] }; },
    steps(p) { const h = Math.floor(p.N / 1000), k = Math.floor(p.n / 10), o = p.n % 10; return [st1(`شيل آخر ثلاثة: ${h}. أكبر مكعب جوها ${k ** 3}، جذره`, k, `∛${k ** 3}`), st1(`آخر رقم ${p.N % 10}${p.N % 10 === o ? "، يبقى نفسه" : "، ينقلب"}`, o, "الآحاد"), step("حطهم يم بعض", p.n, [k * 10, o])]; },
    wrong: (p, g) => (g === p.n - p.n % 10 + p.N % 10 && p.N % 10 !== p.n % 10 ? "هذا الآحاد ينقلب: 2 ويا 8، و3 ويا 7." : g % 10 === p.n % 10 ? "الآحاد صح. راجع أكبر مكعب جوه البداية." : ""),
  },
  {
    id: "cbrte", level: 10, name: "تقدير الجذر التكعيبي", slow: 12000,
    cases: [["أقل من 1000", 1], ["أربع أو خمس مراتب", 1.35]], kase: p => (p.N < 1000 ? 0 : 1),
    idea: "أقرب مكعب تعرفه، وعدل: الفرق على ثلاث أضعاف مربع الجذر.", fast: "نفس تقدير الجذر التربيعي، بس القسمة على رقم ثاني.",
    why: "المكعب يكبر حوالي ثلاث أضعاف المربع لكل واحد تزيده.",
    raw(d) { let N; do N = d === 1 || Math.random() < .5 ? rnd(201, 989) : rnd(1001, 64000); while (Number.isInteger(rd(Math.cbrt(N), 6))); return root(N, "∛", Math.cbrt(N), 2, .01); },
    steps(p) { const G = Math.round(Math.cbrt(p.N)), C = G ** 3, df = Math.abs(p.N - C), q = 3 * G * G, c = rd(df / q, 2), up = p.N > C; return [st1(`أقرب مكعب ${C}. جذره`, G, `∛${C}`), up ? step("الفرق عن المكعب", df, [p.N], [C]) : step("الفرق عن المكعب", df, [C], [p.N]), st1(`ثلاث أضعاف ${G}²`, q, `3 × ${G * G}`), st1(`${df} ÷ ${q}`, c, `${df} ÷ ${q}`), up ? step("ضيفه", R(G + c), [G, c]) : step("شيله", R(G - c), [G], [c])]; },
    wrong: (p, g) => (near(g, Math.sqrt(p.N), .03) ? "هذا قريب من الجذر التربيعي." : near(g, p.exact, .06) ? "قريب. القسمة على ثلاث أضعاف المربع." : ""),
  },
  {
    id: "cube2", level: 10, name: "تكعيب أي رقمين", slow: 24000,
    cases: [["البعد 1 أو 2 عن المدور", 1], ["البعد 3 وفوق", 1.2]], kase: p => (p.d < 3 ? 0 : 1),
    idea: "الجهتين ببعض، في الرقم نفسه، وضيف مربع المسافة في الرقم.", fast: "ضربتين واحد منهم على مدور، بدل تربيع وبعده ضرب ثلاث مراتب برقمين.",
    why: "23³: 20 × 26 = 520، في 23 تطلع 11960، وضيف 9 × 23. نفس فكرة أيتكن مضروبة في الرقم.",
    raw(d) { let n; do n = rnd(11, d === 1 ? 49 : 98); while (n % 10 === 0); return Object.assign({ n, text: `${n}³`, ans: n ** 3, r: [eqn(n ** 3, `${n}³`)], l: [] }, sides(n)); },
    steps(p) { const { n, T, d, O } = p, m = T * O, t = tens(n), o = n % 10; return [st1(`الجهتين ${T} و${O}: اضربهم`, m, `${T} × ${O}`), st1(`${m} × ${t}`, m * t, `${m} × ${t}`), step(`ضيف ${m} × ${o}، يعني ${m * o}`, m * n, [m * t, m * o]), step(`ضيف ${d * d} × ${n}، يعني ${d * d * n}`, p.ans, [m * n, d * d * n])]; },
    wrong: (p, g) => (g === p.T * p.O * p.n ? "باقي مربع المسافة في الرقم." : g === p.n ** 2 ? "هذا المربع." : g === p.T * p.O * p.n + p.d ** 2 ? "مربع المسافة لازم ينضرب في الرقم قبل ما تضيفه." : ""),
  },

  /* ================= 11. الأرقام الكبيرة ================= */
  {
    id: "m32", level: 11, core: true, name: "ثلاث مراتب في رقمين", slow: 17000,
    cases: [["الثاني من جدول الضرب", 1], ["الثاني ينتهي بـ 7 أو 8 أو 9", 1.05], ["تجزئة عادية", 1.3]], kase: p => (nice[p.b] ? 0 : p.b % 10 > 6 ? 1 : 2),
    idea: "افحص الثاني: إذا ينحل لعوامل اضرب مرتين، إذا قريب من مدور اضرب من فوق، وإلا جزئه.", fast: "تختار الطريقة اللي تخليك تشيل أقل أرقام.",
    why: "نفس اختيار رقمين برقمين. الفرق إن كل ضربة وسطية صارت ثلاث مراتب، فالذاكرة أهم.",
    raw() { let a; do a = rnd(101, 989); while (a % 10 === 0); return mult(a, any2()); },
    steps(p) {
      const { a, b } = p, f = nice[b]; if (f) return [st1(`${b} هي ${f[0]} × ${f[1]}. أول شي ${a} × ${f[0]}`, a * f[0], `${a} × ${f[0]}`), st1(`في ${f[1]}`, p.ans, `${a * f[0]} × ${f[1]}`)];
      if (b % 10 > 6) { const U = tens(b) + 10, x = U - b; return [st1(`${a} × ${U}`, a * U, `${a} × ${U}`), st1(`الزايد: ${a} × ${x}`, a * x, `${a} × ${x}`), step("شيله", p.ans, [a * U], [a * x])]; }
      return [st1(`${a} × ${tens(b)}`, a * tens(b), `${a} × ${tens(b)}`), st1(`${a} × ${b % 10}`, a * (b % 10), `${a} × ${b % 10}`), step("اجمعهم", p.ans, [a * tens(b), a * (b % 10)])];
    },
    wrong: (p, g) => (g === p.a * tens(p.b) ? "باقي الضرب في الآحاد." : near(g * 10, p.ans, .02) || near(g / 10, p.ans, .02) ? "المرتبة غلط." : [10, 100, 1000, 10000].includes(Math.abs(g - p.ans)) ? "الضرب صح، وأكو رفع ضاع بالجمع." : ""),
  },
  {
    id: "cross3", level: 11, core: true, name: "الضرب المتقاطع الكبير", slow: 36000,
    cases: [["بيهم صفر", .75], ["ثلاث في ثلاث", 1], ["أربع في أربع", 2.2]], kase: p => (p.a > 999 ? 2 : String(p.a).includes("0") || String(p.b).includes("0") ? 0 : 1),
    idea: "من اليسار: كل مرتبة بالجواب هي مجموع الأزواج اللي مراتبها تتلاقى. اجمع وانت ماشي.", fast: "كل الضربات من الجدول، وبراسك ناتج واحد بس يكبر.",
    why: "نفس المتقاطع لرقمين. بكأس العالم يحلون بيها ثمانية في ثمانية بأقل من دقيقة.",
    raw(d) { return d === 3 && Math.random() < .4 ? mult(rnd(1012, 9898), rnd(1012, 9898)) : mult(rnd(102, 989), rnd(102, 989)); },
    steps(p) {
      const A = digitsOf(p.a), B = digitsOf(p.b), n = A.length, s = []; let t = 0;
      for (let k = 0; k <= 2 * n - 2; k++) { const P = []; for (let i = 0; i < n; i++) if (k - i >= 0 && k - i < n) P.push([A[i], B[k - i]]); const sum = P.reduce((x, [a, b]) => x + a * b, 0), z = 10 ** (2 * n - 2 - k), say = P.map(([a, b]) => `${a}×${b}`).join(" و"); if (!sum) continue; s.push(t ? step(`${say}، يعني ${sum}. ضيف ${sum * z}`, t + sum * z, [t, sum * z]) : st1(`${say}، بمرتبة ${z}`, sum * z, say)); t += sum * z; }
      return s;
    },
    wrong: (p, g) => (near(g, p.ans, .02) ? "البداية صح. أكو زوج ضاع أو رفع بالمراتب الأخيرة." : near(g * 10, p.ans, .02) || near(g / 10, p.ans, .02) ? "المرتبة غلط." : ""),
  },
  {
    id: "bigsum", level: 11, name: "جمع أعمدة كبيرة", slow: 17000,
    cases: [["ثلاث مراتب", 1], ["أربع مراتب", 1.4]], kase: p => (Math.max(...p.nums) > 999 ? 1 : 0),
    idea: "عمود عمود من اليسار، وكل عمود يدخل على الناتج مباشرة.", fast: "تجمع أرقام من 1 إلى 9 بس، وناتج واحد براسك.",
    why: "هاي طريقة جمع عشر أرقام طويلة بالبطولات: ما أحد يجمع رقم كامل على رقم كامل.",
    raw(d) { const big = d > 1 && Math.random() < .5; return listOf(Array.from({ length: d === 1 ? 4 : rnd(4, 6) }, () => (big ? rnd(1012, 9898) : rnd(102, 989)))); },
    steps(p) { const s = []; let t = 0; for (const z of [1000, 100, 10, 1]) { const D = p.nums.map(x => Math.floor(x / z) % 10), c = D.reduce((a, b) => a + b, 0) * z; if (!c) continue; s.push(t ? step(`${{ 100: "المئات", 10: "العشرات", 1: "الآحاد" }[z]}: ${D.join(" و")}، يعني ${c}`, t + c, [t, c]) : st1(`${z === 1000 ? "الآلاف" : "المئات"}: ${D.join(" و")}`, c, "العمود الأول")); t += c; } return s; },
    wrong: (p, g) => ([1, 10, 100, 1000].some(z => g !== p.ans && Math.abs(g - p.ans) % z === 0 && Math.abs(g - p.ans) < 10 * z && z > 1) ? "عمود واحد بيه فرق صغير، والباقي صح." : ""),
  },
  {
    id: "crossdiv", level: 11, name: "القسمة المتقاطعة على ثلاث مراتب", slow: 22000,
    cases: [["التقدير يطلع من أول مرة", 1], ["تحتاج تنزل واحد", 1.25]], kase: p => (p.drop ? 1 : 0),
    idea: "قسم على أول رقمين بس، وبكل خطوة اطرح أثر الرقم الثالث.", fast: "ما تضرب بثلاث مراتب أبداً. كل ضربة رقم برقم.",
    why: "387 هي 38 عشرة و7. تقسم على 38، والـ7 تنطرح بالخطوة اللي بعدها. إذا طلع الباقي سالب، نزل رقم الجواب بواحد.",
    raw() { let b, q; do b = rnd(112, 989); while (b % 10 === 0); do q = rnd(11, 98); while (q % 10 === 0); const a = b * q + rnd(0, b - 1), v = a / b, c = Math.floor(b / 10), e = b % 10, A = Math.floor(a / 10), q1 = Math.floor(q / 10), q2 = q % 10, r1 = A - q1 * b; return divi(a, b, Math.round(v), { near: .5, exact: v, c, e, Q: q, q1, q2, r1, A, drop: Math.floor(Math.floor(A / 10) / c) !== q1 || Math.floor(r1 / c) !== q2, story: "لأقرب رقم كامل." }); },
    steps(p) {
      const { a, b, c, e, Q: q, q1, q2, r1, A } = p, H = Math.floor(A / 10), v = A % 10, u = a % 10, r2 = a - q * b, ask = (n, g) => `${n} بيها شكد ${c}؟${Math.floor(n / c) !== g ? " نزل واحد حتى ما يطلع سالب" : ""}`;
      return [st1(ask(H, q1), q1, `${H} ÷ ${c}`), step(`باقي ${H - q1 * c} ونزل ${v}، واطرح ${q1} × ${e}`, r1, [(H - q1 * c) * 10 + v], [q1 * e]), st1(ask(r1, q2), q2, `${r1} ÷ ${c}`), step(`باقي ${r1 - q2 * c} ونزل ${u}، واطرح ${q2} × ${e}`, r2, [(r1 - q2 * c) * 10 + u], [q2 * e]), step(p.ans > q ? `الباقي أكثر من نص ${b}، فالجواب ${q} زايد واحد` : "الجواب من الرقمين", p.ans, p.ans > q ? [q, 1] : [q1 * 10, q2])];
    },
    wrong: (p, g) => (Math.abs(g - p.ans) === 1 ? "قريب بواحد. شوف الباقي الأخير." : Math.abs(g - p.ans) === 10 ? "أول رقم بالجواب بيه فرق واحد." : near(g * 10, p.ans, .08) || near(g / 10, p.ans, .08) ? "المرتبة غلط." : ""),
  },
  {
    id: "sqrtp", level: 11, name: "الجذر الدقيق بمرورين", slow: 26000,
    cases: [["ثلاث أو أربع مراتب", 1], ["خمس أو ست مراتب", 1.2]], kase: p => (p.N < 10000 ? 0 : 1),
    idea: "قدر الجذر لمرتبة عشرية، ربعه، وعدل مرة ثانية.", fast: "كل مرور يضاعف عدد الأرقام الصحيحة.",
    why: "المرور الأول يعطيك رقمين أو ثلاثة صح. من تعيد نفس التعديل على الناتج الجديد، تصير أربعة.",
    raw(d) { let N; do N = d === 1 || Math.random() < .55 ? rnd(201, 9989) : rnd(20001, 989999); while (Number.isInteger(Math.sqrt(N))); const e = Math.sqrt(N), big = N >= 10000; return root(N, "√", e, big ? 1 : 2, 0, { near: big ? .11 : .011, story: big ? "لمرتبة وحدة بعد الفارزة." : "لمرتبتين بعد الفارزة." }); },
    steps(p) {
      const big = p.N >= 10000, M = R(big ? p.N / 100 : p.N), G = Math.round(Math.sqrt(M)), g1 = rd(G + (M - G * G) / (2 * G), 1), Q = R(g1 * g1), df = R(Math.abs(M - Q)), c = rd(df / (2 * g1), 3), up = M > Q, e = R(up ? g1 + c : g1 - c), s = big ? [st1("رحل مرتبتين", M, `${p.N} ÷ 100`)] : [];
      s.push(st1(`المرور الأول من ${G}²`, g1, `√${M} تقريباً`), st1(`مربع ${g1}`, Q, `${g1}²`), up ? step("الفرق", df, [M], [Q]) : step("الفرق", df, [Q], [M]), st1(`على ${R(2 * g1)}`, c, `${df} ÷ ${R(2 * g1)}`), up ? step("ضيفه", e, [g1, c]) : step("شيله", e, [g1], [c])); if (big) s.push(st1("رجع العشرة", R(e * 10), `${e} × 10`)); return s;
    },
    wrong: (p, g) => (near(g, p.exact, .005) ? "المرور الأول صح. التعديل الثاني يحتاج دقة أكثر." : near(g * 10, p.exact, .02) || near(g / 10, p.exact, .02) ? "المرتبة غلط." : ""),
  },
  {
    id: "prime", level: 11, name: "أصغر عامل أولي", slow: 12000,
    cases: [["عامله 3 أو 7 أو 11", 1], ["عامله 13 وفوق", 1.8], ["أولي", 2]], kase: p => (p.f === p.n ? 2 : p.f > 11 ? 1 : 0),
    idea: "جرب بالترتيب: 3، 7، 11، 13، 17، 19، 23. وتوقف لما مربع العامل يعبر الرقم.", fast: "ما تحتاج تجرب غير سبع أرقام لأي رقم لحد 528.",
    why: "إذا الرقم ينقسم، لازم واحد من عوامله أصغر من جذره. فإذا ما لگيت لحد الجذر، هو أولي.",
    raw() { let n; do n = rnd(45, 263) * 2 + 1; while (n % 5 === 0); let f = n; for (const q of [3, 7, 11, 13, 17, 19]) if (n % q === 0 && n !== q) { f = q; break; } return { n, f, text: `أصغر عامل لـ ${n}`, ans: f, r: [eqn(f, "العامل")], l: [], story: "إذا أولي، اكتب الرقم نفسه." }; },
    steps(p) { const s = []; for (const q of [3, 7, 11, 13, 17, 19, 23]) { if (q * q > p.n) break; if (p.n % q === 0) return [...s, st1(`${p.n} على ${q} تنقسم، ${p.n / q} مرة. فالعامل`, q, "العامل")]; const k = p.n - p.n % q; s.push(step(`باقي ${p.n} على ${q}: شيل ${k}`, p.n % q, [p.n], [k])); } return [...s, st1("ما انقسمت على شي لحد جذرها، فهي أولية", p.n, "أولي")]; },
    wrong: (p, g) => (g > 1 && p.n % g === 0 && g !== p.f ? "عامل صح، بس مو الأصغر أو مو أولي." : g === p.n ? `مو أولي: ${p.f} × ${p.n / p.f}.` : ""),
  },
  {
    id: "mem", level: 11, name: "شيل الأرقام بحروف الجمل", slow: 4500,
    cases: [["كلمة لرقم", 1], ["رقم يختفي، 4 أو 5 مراتب", 1.8], ["رقم يختفي، 6 أو 7 مراتب", 2.6]], kase: p => (p.w ? 0 : p.ans > 99999 ? 2 : 1),
    idea: "كل حرف رقم، وكل ثلاث أرقام كلمة. احفظ الكلمة بدل الأرقام.", fast: "ثلاث أرقام تصير صورة وحدة، فيبقى مكان براسك للحساب.",
    why: "حروف أبجد، كل حرف برقم قيمته الأول: 1 ايقغ، 2 بكر، 3 جلش، 4 دمت، 5 هنث، 6 وسخ، 7 زعذ، 8 حفض، 9 طصظ. والصفر بلا حرف. مثلاً 314 هي «ليت».",
    raw(d) { if (Math.random() < .45) { const w = pick(WORDS), n = +[...w].map(c => JUML[c]).join(""); return { w, text: `«${w}»`, ans: n, r: [eqn(n, "الكلمة")], l: [] }; } const k = d === 1 ? rnd(4, 5) : rnd(4, 7), n = rnd(10 ** (k - 1), 10 ** k - 1); return { text: "الرقم اللي اختفى", shown: String(n), flash: 1200 + k * 450, ans: n, r: [eqn(n, "الرقم")], l: [] }; },
    steps(p) { if (p.w) return [...[...p.w].map(c => st1(`حرف ${c}`, JUML[c], c)), st1("حطهم يم بعض", p.ans, p.w)]; const s = p.shown, k = s.length > 5 ? 3 : 2; const cut = []; for (let i = 0; i < s.length; i += k) cut.push(s.slice(i, i + k)); return [...cut.map((c, i) => st1(`القسم ${i + 1}، مثل كلمة وحدة: ${c}`, +c, `القسم ${i + 1}`)), st1("كلهم ورا بعض", p.ans, "الرقم")]; },
    wrong: (p, g) => { const a = String(p.ans), b = String(g); return a.length === b.length && [...a].sort().join("") === [...b].sort().join("") ? "نفس الأرقام، بس ترتيبهم غلط." : a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1 ? "رقم واحد بس غلط." : ""; },
  },

  /* ================= 12. القمة ================= */
  {
    id: "log", level: 12, core: true, name: "اللوغاريتم بالراس", slow: 13000,
    cases: [["يطلع من 2 و3 و7", 1], ["أي رقم، ويا تصحيح", 1.45]], kase: p => (p.pc < .35 ? 0 : 1),
    idea: "احفظ ثلاث أرقام: لوغاريتم 2 هو 0.301، و3 هو 0.477، و7 هو 0.845. والباقي جمع وتصحيح 0.0043 لكل 1%.", fast: "يحول الأسس والجذور والنمو المركب إلى ضرب وقسمة عادية.",
    why: "لوغاريتم الضرب هو جمع اللوغاريتمات. و5 هي 10 على 2، يعني 0.699. وعدد المراتب ناقص واحد هو الرقم الكامل.",
    raw(d) { const k = rnd(0, d === 1 ? 2 : 4); let N; if (Math.random() < .4) { const s = pick(SMOOTH.filter(x => x.v > 10 && x.v < 100)); N = s.v * 10 ** k; } else do N = rnd(11, 989) * 10 ** Math.max(0, k - 1); while (N % 100 === 0 && String(N).replace(/0+$/, "").length < 2); const e = Math.log10(N), K = Math.floor(e), s = nearS(N / 10 ** K); return { N, K, s, pc: Math.abs(N / 10 ** K / s.s - 1) * 100, exact: e, text: `لوغاريتم ${N}`, ans: rd(e, 3), near: .0061, r: [eqn(rd(e, 3), `log ${N}`)], l: [], story: "لمرتبتين أو ثلاثة بعد الفارزة." }; },
    steps(p) { const { N, K, s } = p, m = R(N / 10 ** K), out = [st1(`المراتب ناقص واحد`, K, "الرقم الكامل")]; if (p.pc < .05) return [...out, st1(s.how ? `${s.how}. اجمع لوغاريتماتهم${s.v < 100 ? " وخذ الكسر" : ""}` : "بلا كسر", s.lg, `log ${s.s}`), step("اجمعهم", rd(K + s.lg, 3), [K, s.lg])]; const c = rd(p.pc * .00434, 3), up = m > s.s, t = R(K + s.lg); return [...out, st1(`${m} قريبة من ${s.s}${s.how ? `، و${s.how}` : ""}. الكسر`, s.lg, `log ${s.s}`), step("اجمعهم", t, [K, s.lg]), st1(`الفرق ${rd(p.pc, 1)}%، في 0.0043`, c, `${rd(p.pc, 1)}% × 0.0043`), up ? step("الرقم أكبر، ضيفه", R(t + c), [t, c]) : step("الرقم أصغر، شيله", R(t - c), [t], [c])]; },
    wrong: (p, g) => (Math.abs(Math.abs(g - p.exact) - 1) < .01 ? "الكسر صح، بس الرقم الكامل غلط: عد المراتب وشيل واحد." : Math.abs(g - p.exact) < .03 ? "قريب. التصحيح 0.0043 لكل 1%، وشوف اتجاهه." : ""),
  },
  {
    id: "alog", level: 12, core: true, name: "رفع العشرة لأي أس", slow: 14000,
    cases: [["الكسر قريب من محفوظ", 1], ["يحتاج تصحيح", 1.35]], kase: p => (Math.abs(p.f - p.s.lg) < .0045 ? 0 : 1),
    idea: "الرقم الكامل عدد الأصفار. والكسر: أقرب لوغاريتم تعرفه، وعدل 1% لكل 0.0043.", fast: "هذا نص الطريق لأي أس أو جذر.",
    why: "عكس اللوغاريتم. 10 مرفوعة لـ 0.301 هي 2، ولـ 0.477 هي 3.",
    raw(d) { let x; do x = R(rnd(0, d === 1 ? 2 : 4) + rnd(3, 98) / 100); while (Number.isInteger(x)); const K = Math.floor(x), f = R(x - K), s = nearL(f), e = 10 ** x; return { x, K, f, s, exact: e, text: `10^${x}`, ans: pick3(e), near: e * .015, r: [eqn(pick3(e), `10^${x}`)], l: [] }; },
    steps(p) { const { K, f, s } = p, z = 10 ** K, b = R(s.s * z), df = R(Math.abs(f - s.lg)), out = [st1(`الكسر ${f} قريب من ${s.lg}، لوغاريتم`, s.s, `10^${s.lg}`), st1(`${K} أصفار`, b, `${s.s} × ${z}`)]; if (df < .001) return out; const pc = rd(df / .00434, 1), c = R(rd(b * pc / 100, b > 100 ? 0 : b > 10 ? 1 : 2)); if (!c) return out; return [...out, st1(`الفرق ${df}، على 0.0043 يعني كم بالمية؟`, pc, `${df} ÷ 0.0043`), f > s.lg ? step(`ضيف ${pc}%، يعني ${c}`, R(b + c), [b, c]) : step(`شيل ${pc}%، يعني ${c}`, R(b - c), [b], [c])]; },
    wrong: (p, g) => (near(g * 10, p.exact, .03) || near(g / 10, p.exact, .03) ? "المرتبة غلط: الرقم الكامل هو عدد الأصفار." : near(g, p.exact, .06) ? "قريب. كل 0.0043 فرق يسوي 1%." : ""),
  },
  {
    id: "pow", level: 12, name: "النمو المركب بالراس", slow: 22000,
    cases: [["الناتج أقل من ضعفين", 1], ["الناتج ضعفين وفوق", 1.2]], kase: p => (p.exact < 2 ? 0 : 1),
    idea: "لوغاريتم 1% هو 0.0043. اضرب في النسبة، صغر شوية، اضرب في السنين، ورجعه.", fast: "بدل ما تضرب الرقم بنفسه 15 مرة، ضربتين ورجعة وحدة.",
    why: "8% لمدة 12 سنة: 8 × 0.0043 ناقص تصحيح صغير تطلع 0.0334، في 12 تطلع 0.4، يعني 2.5 ضعف.",
    raw() { const r = rnd(2, 12), n = rnd(4, 25), e = (1 + r / 100) ** n; return { r0: r, n, exact: e, text: `${R(1 + r / 100)}^${n}`, ans: rd(e, 2), near: e * .03, r: [eqn(rd(e, 2), `${R(1 + r / 100)}^${n}`)], l: [], story: `${r}% بالسنة لمدة ${n} سنة. شكد مرة يصير المبلغ؟` }; },
    steps(p) { const a = rd(p.r0 * .00434, 4), c = rd(.00434 * p.r0 * p.r0 / 200, 4), l = R(a - c), t = rd(l * p.n, 3); return [st1(`${p.r0} × 0.0043`, a, `${p.r0} × 0.0043`), ...(c ? [step(`صغرها بنص النسبة، يعني ${rd(p.r0 / 2, 1)}% منها`, l, [a], [c])] : []), st1(`في ${p.n} سنة`, t, `${l} × ${p.n}`), st1(`رجعه: 10 مرفوعة لـ ${t}`, rd(10 ** t, 2), `10^${t}`)]; },
    wrong: (p, g) => (near(g, 1 + p.r0 * p.n / 100, .02) ? "هذا بلا تركيب: ضربت النسبة في السنين. الربح ينضاف على ربح." : near(g, p.exact, .08) ? "قريب. راجع التصحيح أو رجعة اللوغاريتم." : ""),
  },
  {
    id: "deep", level: 12, name: "الجذور العميقة", slow: 20000,
    cases: [["الجذر التكعيبي لأي رقم", 1], ["الرابع والخامس", 1.1]], kase: p => (p.k === 3 ? 0 : 1),
    idea: "لوغاريتم الرقم، قسمه على درجة الجذر، ورجعه.", fast: "أي جذر يصير قسمة على رقم واحد.",
    why: "الجذر الخامس هو أس خمس. فلوغاريتمه خمس لوغاريتم الرقم.",
    raw(d) { const k = pick([3, 4, 5]), N = pick(d === 1 ? [rnd(101, 989), rnd(1012, 9898)] : [rnd(101, 989), rnd(1012, 9898), rnd(101, 989) * 100, rnd(101, 989) * 1000]), e = N ** (1 / k); return root(N, { 3: "∛", 4: "∜", 5: "⁵√" }[k], e, 2, .015, { k }); },
    steps(p) { const l = rd(Math.log10(p.N), 3), q = rd(l / p.k, 3); return [st1(`لوغاريتم ${p.N}`, l, `log ${p.N}`), st1(`على ${p.k}`, q, `${l} ÷ ${p.k}`), st1(`رجعه: 10 مرفوعة لـ ${q}`, rd(10 ** q, 2), `10^${q}`)]; },
    wrong: (p, g) => (near(g, Math.sqrt(p.N), .02) ? "هذا الجذر التربيعي." : near(g, p.N / p.k, .02) ? "الجذر مو قسمة الرقم. قسم لوغاريتمه." : near(g, p.exact, .05) ? "قريب. زيد دقة اللوغاريتم مرتبة." : ""),
  },
);

/* هكتوك: ست أرقام بترتيبها، توصل بيها لـ 100. */
const Hectoc = {
  // كل القيم اللي تطلع من أرقام i إلى j، ويا أبسط كتابة إلها
  solve(D) {
    const memo = {}, all = (i, j) => {
      const key = i * 10 + j; if (memo[key]) return memo[key]; const M = new Map(), put = (v, e, top) => { if (Number.isFinite(v) && Math.abs(v) < 1e5) { const k = Math.round(v * 1e6) / 1e6, o = M.get(k); if (!o || e.length < o.e.length) M.set(k, { e, top }); } };
      put(+D.slice(i, j + 1).join(""), D.slice(i, j + 1).join(""), 3);
      for (let m = i; m < j; m++) for (const [x, X] of all(i, m)) for (const [y, Y] of all(m + 1, j)) { const w = (o, lv) => (o.top < lv ? `(${o.e})` : o.e); put(x + y, `${X.e}+${Y.e}`, 1); put(x - y, `${X.e}−${w(Y, 2)}`, 1); put(x * y, `${w(X, 2)}×${w(Y, 2)}`, 2); if (y) put(x / y, `${w(X, 2)}÷${w(Y, 3)}`, 2); }
      if (M.size > 2500) { const keep = [...M].sort((a, b) => (Number.isInteger(b[0]) - Number.isInteger(a[0])) || a[1].e.length - b[1].e.length).slice(0, 2500); return (memo[key] = new Map(keep)); }
      return (memo[key] = M);
    };
    // آخر عملية تنقسم على مكانين، فنطلع الهدف من الطرف الثاني بلا ما نحسب كل شي
    const w = (o, lv) => (o.top < lv ? `(${o.e})` : o.e); let best = null; const take = e => { if (!best || e.length < best.length) best = e; };
    for (let m = 0; m < 5; m++) { const A = all(0, m), B = all(m + 1, 5), get = v => B.get(Math.round(v * 1e6) / 1e6); for (const [x, X] of A) { let Y; if ((Y = get(100 - x))) take(`${X.e}+${Y.e}`); if ((Y = get(x - 100))) take(`${X.e}−${w(Y, 2)}`); if (x && (Y = get(100 / x))) take(`${w(X, 2)}×${w(Y, 2)}`); if ((Y = get(x / 100)) && x) take(`${w(X, 2)}÷${w(Y, 3)}`); } }
    return best;
  },
  // يحسب كتابة مثل (1+9)×(6+2+6−4). يرجع NaN إذا بيها غلط.
  value(e) {
    const T = e.match(/\d+|[+−×÷^()]/g) || []; let i = 0; if (T.join("") !== e) return NaN;
    const atom = () => { if (T[i] === "(") { i++; const v = sum(); if (T[i++] !== ")") return NaN; return v; } if (T[i] === "−") { i++; return -atom(); } return /^\d+$/.test(T[i] || "") ? +T[i++] : NaN; };
    const pw = () => { const a = atom(); if (T[i] === "^") { i++; return a ** pw(); } return a; };
    const mul = () => { let v = pw(); while (T[i] === "×" || T[i] === "÷") { const o = T[i++], b = pw(); v = o === "×" ? v * b : v / b; } return v; };
    const sum = () => { let v = mul(); while (T[i] === "+" || T[i] === "−") { const o = T[i++], b = mul(); v = o === "+" ? v + b : v - b; } return v; };
    const v = sum(); return i === T.length ? v : NaN;
  },
  make() { for (;;) { const d = Array.from({ length: 6 }, () => rnd(1, 9)), s = Hectoc.solve(d); if (s) return { d, s }; } },
};
