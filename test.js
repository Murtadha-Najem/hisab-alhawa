// node test.js : كل مسألة وكل خطوة لازم توازن، وآخر خطوة لازم تطلع الجواب.
const { TECHS, total } = require("./content.js");
let n = 0; const bad = [];
const balanced = x => total(x.l) + (x.q || 1) * x.ans === total(x.r);
for (const t of TECHS) for (const d of [1, 2, 3]) for (let i = 0; i < 3000; i++) {
  const p = t.gen(d), s = t.steps(p); n++;
  const err = [];
  if (!Number.isInteger(p.ans) || p.ans <= 0) err.push("ans " + p.ans);
  if (!balanced(p)) err.push("problem unbalanced");
  s.forEach((x, k) => { if (!balanced(x) || !Number.isInteger(x.ans) || x.ans < 0) err.push("step " + k); if (/undefined|NaN/.test(x.say)) err.push("text " + k); });
  if (s[s.length - 1].ans !== p.ans) err.push("last step");
  const e = p.text.replace(/نصف (\d+)/, "$1/2").replace(/×/g, "*").replace(/−/g, "-"); if (eval(e) !== p.ans) err.push("text≠ans");
  if (t.wrong(p, p.ans)) err.push("diagnoses the right answer");
  if (err.length) bad.push([t.id, d, p.text, p.ans, err.join("; ")]);
  if (t.choose) { const c = t.choose.gen(); if (!balanced(c) || !t.choose.ids.includes(t.choose.best(c))) bad.push([t.id, "choose", c.text]); }
}
console.log("problems", n, "bad", bad.length); bad.slice(0, 12).forEach(b => console.log(b.join(" | ")));
for (const t of TECHS) console.log(t.id.padEnd(7), [1, 2, 3].map(d => { const p = t.gen(d); return p.text.replace("نصف", "half") + " = " + p.ans; }).join("   "));
process.exit(bad.length ? 1 : 0);
