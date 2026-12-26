// node test.js : كل مسألة وكل خطوة لازم توازن، والجواب ينفحص بحساب مستقل عن الدرس.
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = ["content.js", "content2.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/if \(typeof module[^\n]*\n/, "")).join("\n");
const { TECHS, total, LEVELS } = vm.runInNewContext(src + ";({ TECHS, total, LEVELS })", { Math, console });
const N = 2000, bad = {}; let n = 0;
const eq = (a, b) => Math.abs(a - b) < 1e-6;
const balanced = x => eq(total(x.l) + (x.q || 1) * x.ans, total(x.r));

// جواب مستقل: من نص السؤال نفسه، مو من حقول الدرس.
const num = s => (s.match(/\d+/g) || []).map(Number);
const own = {
  nines: p => { const [a, b] = num(p.story), s = String(a * b), h = p.story.split("= ")[1].split("<")[0]; return +s[h.indexOf("■")]; },
  ones: p => { const [a, b] = num(p.text); return a * b % 10; },
  rem: p => { const [a, b] = num(p.text); return a % b; },
  f2d: p => { const [a, b] = num(p.text), v = a / b; return p.rep ? Math.floor(v * 1000 + 1e-9) : +String(v).split(".")[1]; },
  fadd: p => { const [a, b, c, e] = num(p.text), m = num(p.after)[0]; return Math.round((p.text.includes("−") ? a / b - c / e : a / b + c / e) * m * 1e6) / 1e6; },
  fmul: p => { const t = num(p.text); return p.kind === "of" ? t[0] / t[1] * t[2] : Math.round(t[0] * t[2] / t[1] / t[3] * num(p.after)[0] * 1e6) / 1e6; },
  pct: p => { const [a, b] = num(p.text); return a * b / 100; }, swap: p => { const [a, b] = num(p.text); return a * b / 100; },
  disc: p => { const [a, b] = num(p.story); return a * (p.story.includes("زاد") ? 1 + b / 100 : 1 - b / 100); },
  chg: p => { const [a, b] = num(p.text); return Math.abs(b - a) / a * 100; },
  rev: p => { const [a, b] = num(p.story); return p.story.startsWith("زاد") ? b / (1 + a / 100) : b / (1 - a / 100); },
  succ: p => { const [s, a, b] = num(p.story), w = p.story.match(/زاد|نزل/g).map(x => (x === "زاد" ? 1 : -1)); return s * (1 + w[0] * a / 100) * (1 + w[1] * b / 100); },
  r72: p => 72 / num(p.story)[0],
  fermi: p => { const t = num(p.story); return /رايح/.test(p.story) ? (t[0] + t[1]) * t[2] * 12 : /دقيقة/.test(p.story) ? Math.round(t[0] * 365 / 60) : /صفحة/.test(p.story) ? t[0] * 365 : t[0] * t[1] * 7; },
};
for (const t of TECHS) for (const d of [1, 2, 3]) for (let i = 0; i < N; i++) {
  const p = t.gen(d), s = t.steps(p), err = []; n++;
  if (!Number.isInteger(p.ans) || p.ans < 0) err.push("ans");
  if (!balanced(p)) err.push("problem unbalanced");
  s.forEach((x, k) => { if (!balanced(x)) err.push(`step ${k} unbalanced`); if (!Number.isInteger(x.ans) || x.ans < 0) err.push(`step ${k} not whole: ${x.ans}`); if (/undefined|NaN|\.\d/.test(x.say + x.r.map(w => w.label || w).join())) err.push(`text ${k}`); });
  const last = s[s.length - 1].ans;
  if (/■/.test(p.story || "") && p.story.split("= ")[1].split("<")[0].replace("■", p.ans) !== String(p.a * p.b)) err.push("hole");
  if (p.tol ? Math.abs(last - p.ans) > p.ans * p.tol : last !== p.ans) err.push(`last step ${last}`);
  const mine = own[t.id] ? own[t.id](p) : eval(p.text.replace(/نصف (\d+)/, "$1/2").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"));
  if (!eq(mine, p.ans)) err.push(`independent answer ${mine}`);
  for (const g of [p.ans + 1, p.ans + 10, 0, p.ans * 10]) if (typeof t.wrong(p, g) !== "string") err.push("wrong() text");
  if (err.length) (bad[t.id] = bad[t.id] || []).push(`${d} | ${p.text} | ${p.ans} | ${err.join("; ")}`);
}
for (const t of TECHS) { for (const k of ["idea", "why", "fast", "slow", "name"]) if (!t[k]) (bad[t.id] = bad[t.id] || []).push("missing " + k); if (t.choose) for (let i = 0; i < 300; i++) { const c = t.choose.gen(), ids = typeof t.choose.ids === "function" ? t.choose.ids(c) : t.choose.ids; if (!balanced(c) || !ids.includes(t.choose.best(c)) || new Set(ids).size !== ids.length) (bad[t.id] = bad[t.id] || []).push("choose"); } }
console.log("techniques", TECHS.length, "levels", LEVELS.length, "problems", n, "bad", Object.values(bad).reduce((s, b) => s + b.length, 0));
for (const [k, b] of Object.entries(bad)) console.log(k, b.length, "\n   " + b.slice(0, 3).join("\n   "));
if (process.argv[2] === "show") for (const t of TECHS.filter(t => t.level > 3)) console.log(t.id.padEnd(6), [1, 2, 3].map(d => { const p = t.gen(d); return `${p.story ? p.story + " " : ""}${p.text} = ${p.before || ""}${p.ans}${p.after || ""}`; }).join("  |  "));
process.exit(Object.keys(bad).length ? 1 : 0);
