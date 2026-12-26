// node test.js [show] : كل خطوة لازم توازن، والجواب ينفحص بحساب مستقل من نص السؤال، وكل حالة لازم تطلع بالسحب الطبيعي.
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = ["content.js", "content-squares.js", "content-summit.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
const { TECHS, total, LEVELS, Hectoc } = vm.runInNewContext(src + ";({ TECHS, total, LEVELS, Hectoc })", { Math, console });
const N = 2500, bad = {}, share = {}; let n = 0;
const eq = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
const balanced = x => eq(total(x.l) + (x.q || 1) * x.ans, total(x.r), 1e-3);
const num = s => (s.replace(/<[^>]+>/g, "").match(/\d+(\.\d+)?/g) || []).map(Number);
const own = {
  nines: p => { const [a, b] = num(p.story), s = String(a * b), h = p.story.split("= ")[1].split("<")[0]; return +s[h.indexOf("■")]; },
  ones: p => num(p.text).reduce((s, x) => s * (x % 10) % 10, 1), rem: p => { const [a, b] = num(p.text); return a % b; },
  f2d: p => { const [a, b] = num(p.text); return a / b; },
  fadd: p => { const [a, b, c, e] = num(p.text); return (p.text.includes("−") ? a / b - c / e : a / b + c / e) * num(p.after)[0]; },
  fmul: p => { const t = num(p.text); return p.kind === "of" ? t[0] / t[1] * t[2] : (p.text.includes("÷") ? t[0] / t[1] / (t[2] / t[3]) : t[0] * t[2] / t[1] / t[3]) * num(p.after)[0]; },
  pct: p => { const [a, b] = num(p.text); return a * b / 100; }, swap: p => { const [a, b] = num(p.text); return a * b / 100; },
  disc: p => { const [a, b] = num(p.story); return a * (p.story.includes("زاد") ? 1 + b / 100 : 1 - b / 100); },
  chg: p => { const [a, b] = num(p.text); return Math.abs(b - a) / a * 100; },
  rev: p => { const [a, b] = num(p.story); return p.story.startsWith("زاد") ? b / (1 + a / 100) : b / (1 - a / 100); },
  succ: p => { const [s, a, b] = num(p.story), w = p.story.match(/زاد|نزل/g).map(x => (x === "زاد" ? 1 : -1)); return s * (1 + w[0] * a / 100) * (1 + w[1] * b / 100); },
  sqrte: p => Math.sqrt(num(p.text)[0]), sqrtp: p => Math.sqrt(num(p.text)[0]), sqrtx: p => Math.sqrt(num(p.text)[0]), cbrt: p => Math.round(Math.cbrt(num(p.text)[0]) * 1e6) / 1e6, cbrte: p => Math.cbrt(num(p.text)[0]),
  deep: p => num(p.text.replace(/^./, ""))[0] ** (1 / (p.text[0] === "∛" ? 3 : p.text[0] === "∜" ? 4 : 5)),
  log: p => Math.log10(num(p.text)[0]), alog: p => 10 ** num(p.text)[1], pow: p => (1 + num(p.story)[0] / 100) ** num(p.story)[1],
  prime: p => { const n = num(p.text)[0]; for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n; },
  mem: p => (p.w ? +[...p.w].map(c => [1000, 900, 800, 700, 600, 500, 400, 300, 200, 100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]["غظضذخثتشرقصفعسنملكيطحزوهدجبا".indexOf(c)]).map(v => String(v)[0]).join("") : +p.shown),
  r72: p => 72 / num(p.story)[0],
  fermi: p => { const t = num(p.story); return /نقل/.test(p.story) ? t[0] * t[1] * 12 : /دقيقة/.test(p.story) ? t[0] * 365 / 60 : /صفحة/.test(p.story) ? t[0] * 365 : /موظف/.test(p.story) ? t[0] * t[1] : t[0] * t[1] * 7; },
};
for (const t of TECHS) {
  const err1 = e => (bad[t.id] = bad[t.id] || []).push(e), seen = t.cases.map(() => 0);
  for (const k of ["idea", "why", "fast", "slow", "name", "raw", "kase"]) if (!t[k]) err1("missing " + k);
  for (const d of [1, 2, 3]) for (let i = 0; i < N; i++) {
    const p = t.raw(d), s = t.steps(p), k = t.kase(p), err = []; n++;
    if (!t.cases[k]) err.push("case " + k); else seen[k]++;
    if (!Number.isFinite(p.ans) || p.ans < 0) err.push("ans"); if (!balanced(p)) err.push("problem unbalanced"); if (!s.length) err.push("no steps");
    s.forEach((x, j) => { if (!balanced(x)) err.push(`step ${j} unbalanced: ${x.say}`); if (!Number.isFinite(x.ans) || x.ans < 0 || String(x.ans).length > 9) err.push(`step ${j} value ${x.ans}`); if (/undefined|NaN|\d\.\d{5}/.test(x.say + " " + x.r.concat(x.l).map(w => w.label || w).join(" "))) err.push(`text ${j}: ${x.say}`); });
    const last = s.length ? s[s.length - 1].ans : NaN, ok = g => (p.tol ? Math.abs(g - p.ans) <= p.ans * p.tol : Math.abs(g - (p.exact ?? p.ans)) <= (p.near || 0) + 1e-6);
    if (!ok(last)) err.push(`last step ${last}`); if (!ok(p.ans)) err.push("own answer refused");
    const mine = own[t.id] ? own[t.id](p) : eval(p.text.replace(/نصف (\d+)/, "$1/2").replace(/²/g, "**2").replace(/³/g, "**3").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"));
    if (!(p.tol ? Math.abs(mine - p.ans) < 1 : p.near ? Math.abs(mine - p.ans) <= p.near : eq(mine, p.ans, 1e-4))) err.push(`independent answer ${mine}`);
    for (const g of [p.ans + 1, p.ans + 10, 0, p.ans * 10, 7]) if (typeof t.wrong(p, g) !== "string") err.push("wrong() text");
    if (err.length) err1(`${d} | ${p.story || ""} ${p.text} | ${p.ans} | ${err.slice(0, 2).join("; ")}`);
  }
  share[t.id] = seen.map(x => Math.round(100 * x / (3 * N))); seen.forEach((x, i) => { if (x < 3 * N * .02) err1(`case «${t.cases[i][0]}» shows ${x} times`); });
  if (t.choose) for (let i = 0; i < 400; i++) { const c = t.choose.gen(), b = t.choose.best(c), ids = t.choose.ids(c); if (!ids.includes(b) || new Set(ids).size !== ids.length) err1("choose"); try { if (!tech2(b).steps(c).every(balanced) || Math.abs(tech2(b).steps(c).pop().ans - c.ans) > (c.near || 0) + 1e-6) err1(`choose steps ${b} ${c.text}`); } catch (e) { err1(`choose ${b} ${c.text}: ${e.message}`); } }
}
function tech2(id) { return TECHS.find(t => t.id === id); }
const H = []; for (let i = 0; i < 12; i++) { const h = Hectoc.make(), v = Hectoc.value(h.s); if (Math.abs(v - 100) > 1e-6 || h.s.replace(/\D/g, "") !== h.d.join("")) (bad.hectoc = bad.hectoc || []).push(h.s + " = " + v); H.push(`${h.d.join("")}: ${h.s}`); }
for (const [e, v] of [["(1+9)×(6+2+6−4)", 100], ["2^3+92", 100], ["1+", NaN], ["8÷4×2", 4], ["−1+101", 100]]) if (!(Object.is(Hectoc.value(e), v))) (bad.hectoc = bad.hectoc || []).push("value " + e);
console.log("techniques", TECHS.length, "levels", LEVELS.length, "cases", TECHS.reduce((s, t) => s + t.cases.length, 0), "problems", n, "bad", Object.values(bad).reduce((s, b) => s + b.length, 0));
for (const [k, b] of Object.entries(bad)) console.log(k, b.length, "\n   " + [...new Set(b)].slice(0, 4).join("\n   "));
if (process.argv[2] === "show") for (const t of TECHS.filter(t => t.level >= (+process.argv[3] || 1))) console.log(t.id.padEnd(6), share[t.id].join("/").padEnd(14), Array.from({ length: 5 }, () => { const p = t.raw(2); return `${(p.story || "").replace(/<[^>]+>/g, "")} ${p.text.replace(/<[^>]+>/g, "")} = ${p.ans}${p.after || ""}`.trim(); }).join(" | "));
if (process.argv[2] === "show") console.log(H.join(" | "));
process.exit(Object.keys(bad).length ? 1 : 0);
