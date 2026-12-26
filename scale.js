/* الميزان: السؤال بكفة اليمين، والجواب اللي تكتبه يصير وزنة بكفة اليسار.
   ما يتحرك إلا لما تزن، وميله يكولك جوابك أثقل لو أخف. */

class Scale {
  constructor(node) {
    node.innerHTML = `<svg viewBox="0 0 400 262" class="scale" role="img" xmlns="http://www.w3.org/2000/svg" dir="ltr">
      <path class="cord" d="M200-400V22"/>
      <g class="beam"><path class="brass" d="M200 26C166 26 120 33 84 40 76 42 72 46 72 50 72 55 77 58 84 57 122 50 166 47 200 47S278 50 316 57C323 58 328 55 328 50 328 46 324 42 316 40 280 33 234 26 200 26Z"/>
        <path class="brass" d="M200 47 192 92H208Z"/><circle class="brass" cx="200" cy="37" r="17"/><circle class="hole" cx="200" cy="37" r="6"/></g>
      <path class="cheek" d="M186 24V104M214 24V104"/>
      <g class="pan left"><path class="cord" d="M78 50 18 214M78 50 138 214"/><g class="load"></g><path class="brass" d="M8 214H148C146 236 118 246 78 246S10 236 8 214Z"/></g>
      <g class="pan right"><path class="cord" d="M322 50 262 214M322 50 382 214"/><g class="load"></g><path class="brass" d="M252 214H392C390 236 362 246 322 246S254 236 252 214Z"/></g>
    </svg>`;
    this.svg = node.firstChild;
    this.loads = [this.svg.querySelector(".left .load"), this.svg.querySelector(".right .load")];
  }

  // وزنة نحاس عليها رقمها. mine: جوابك. empty: مكان الجواب.
  static weight(x, y, w, label, cls) {
    const h = 42, f = label.length > 9 ? 14 : label.length > 6 ? 17 : 21;
    return `<g class="weight ${cls || ""}" transform="translate(${x} ${y})"><path d="M${w / 2 - 5} ${-h - 7}a6 6 0 1 1 10 0L${w / 2 + 6} ${-h}H${w - 8}q4 0 5 4L${w} -3q0 3 -3 3H3q-3 0 -3 -3L3 ${4 - h}q1 -4 5 -4H${w / 2 - 6}Z"/><text x="${w / 2}" y="${-h / 2 + f * .36}" font-size="${f}">${label}</text></g>`;
  }

  static pile(cx, list) {
    const items = list.map(i => { const f = i.label.length > 9 ? 8 : i.label.length > 6 ? 9.6 : 12; return Object.assign({ w: Math.max(40, i.label.length * f + 20) }, i); });
    const rows = [[]]; let sum = 0;
    for (const i of items) { if (sum + i.w > 134 && rows[rows.length - 1].length) { rows.push([]); sum = 0; } rows[rows.length - 1].push(i); sum += i.w + 4; }
    return rows.map((r, k) => { let x = cx - (r.reduce((s, i) => s + i.w + 4, -4)) / 2; return r.map(i => { const g = Scale.weight(x.toFixed(1), 214 - k * 52, i.w, i.label, i.cls); x += i.w + 4; return g; }).join(""); }).join("");
  }

  /* p = وزنة من content.js، answer = اللي مكتوب لحد هسه */
  load(p, answer) {
    const lab = w => ({ label: String(typeof w === "object" ? w.label : w) });
    const mine = Array.from({ length: p.q || 1 }, () => (answer === "" || answer == null ? { label: "؟", cls: "empty" } : { label: String(answer), cls: "mine" }));
    this.loads[0].innerHTML = Scale.pile(78, [...mine, ...(p.l || []).map(lab)]);
    this.loads[1].innerHTML = Scale.pile(322, p.r.map(lab));
  }

  // موجب: كفة اليمين أثقل. الزاوية تكبر ويا الفرق بس تبقى ضمن الحد.
  tilt(diff, whole) {
    const a = diff === 0 ? 0 : Math.sign(diff) * (3.5 + 6 * Math.min(1, Math.abs(diff) / (whole * .5 || 1)));
    this.svg.style.setProperty("--a", a + "deg");
    this.svg.style.setProperty("--dy", (122 * Math.sin(a * Math.PI / 180)).toFixed(1) + "px");
    this.svg.classList.toggle("level", diff === 0);
  }
  hang(p) { this.tilt(1, 1); this.load(p, ""); }
}
