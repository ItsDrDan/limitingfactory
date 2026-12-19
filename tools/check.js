#!/usr/bin/env node
/* Limiting Reagent Factory chemistry check:  node tools/check.js [rounds]   (default 300 orders per kind, option set and course)
   Loads the CORE block of index.html (between CORE-START and CORE-END) and checks:
   1. the atomic masses, formulas and equations match Stoichiometry Quest (../stoichiometry/index.html), every
      formula's atom list matches its own name (parsed here), and every equation is balanced in lowest whole numbers
   2. every order, re-solved TWO independent ways from the numbers the student reads in the prompt:
        way 1 (class method): product from each reactant; less product = limiting; that amount = theoretical yield
        way 2 (ratio check): moles of B needed for all of A vs moles of B there; chain from the limiting reactant
      both must agree with the game's limiting reactant, product, leftover, % yield, theoretical and actual yield
   3. sig figs: × and ÷ answers carry the givens' sig figs (3), subtraction answers the fewest decimal places;
      the answer the game shows passes the sig-fig rule; particle answers are whole numbers
   4. no trap answer is within 3% of the right answer, and trapFor() finds every trap from its own value
   5. givens are regular numbers (number display rule), every step has 2 hints and a why, the wrong pick has a reason
      naming the right slip (grams vs moles / the ratio / the excess reactant)
   6. the same seed always gives the same order (missed orders come back unchanged) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SIB = path.join(ROOT, '..');
const N = Number(process.argv[2]) || 300;
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {MASSES,FORMULAS,EQS,SETS,makeOrder,trapFor,fmtC,sfC};')();
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; const k = m.slice(0, 70); if (!seen.has(k) && seen.size < 50) { seen.add(k); console.log('  ✗ ' + m.slice(0, 400)); } } };
const close = (x, y, t = 1e-6) => Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) <= Math.abs(y) * t + 1e-12;

/* ---------- independent pieces (written here, not taken from the game) ---------- */
const atoms = f => { const o = {}; for (const [, e, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[e] = (o[e] || 0) + (n ? Number(n) : 1); return o; };
const molar = f => { const a = atoms(f), dp = Math.min(...Object.keys(a).map(e => (K.MASSES[e].split('.')[1] || '').length)); return Number(Object.entries(a).reduce((s, [e, n]) => s + Number(K.MASSES[e]) * n, 0).toFixed(dp)); };
const sfOf = s => { s = String(s).trim(); if (/×/.test(s)) s = s.split('×')[0].trim(); if (s.includes('.')) return s.replace('.', '').replace(/^0+/, '').length; return s.replace(/^0+/, '').replace(/0+$/, '').length; };
const dpOf = s => s.includes('.') ? s.split('.')[1].length : 0;
/* start − used worked on the printed strings with whole numbers (no floats), rounded half up to dp places */
const subDec = (a, b, dp) => { const d = Math.max(dpOf(a), dpOf(b)), I = s => { const [w, f = ''] = s.split('.'); return Number(w + f.padEnd(d, '0')); };
  const diff = I(a) - I(b), cut = d - dp, q = Math.floor(diff / 10 ** cut), rem = diff - q * 10 ** cut; return (q + (rem * 2 >= 10 ** cut ? 1 : 0)) / 10 ** dp; };
const p3 = x => Number(x.toPrecision(3));
/* what the game accepts (copied rule): within 1%, or within one unit in the last kept place on subtraction steps */
const accepts = (st, v) => Math.abs(v - st.answer) <= Math.abs(st.answer) * .01 || (st.dp != null && Math.abs(v - st.answer) <= Math.pow(10, -st.dp) * 1.01);
const plainText = h => String(h).replace(/<sub>(\d+)<\/sub>/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const gcd = (a, b) => b ? gcd(b, a % b) : a;

console.log('1. Data vs Stoichiometry Quest, formulas, balance');
{
  const st = fs.readFileSync(path.join(SIB, 'stoichiometry', 'index.html'), 'utf8');
  const grab = name => { const i = st.indexOf('const ' + name + '='); const j = st.indexOf(';\n', i); return new Function('return ' + st.slice(i + name.length + 7, j))(); };
  const masses = grab('masses'), formulas = grab('formulas'), eqs = grab('eqs');
  for (const [e, m] of Object.entries(K.MASSES)) ok(masses[e] === m, 'atomic mass ' + e + ' ' + m + ' vs stoichiometry ' + masses[e]);
  for (const [f, a] of Object.entries(K.FORMULAS)) { if (formulas[f]) ok(JSON.stringify(formulas[f]) === JSON.stringify(a), 'formula ' + f + ' differs from stoichiometry'); else ok(K.EQS.some(e => e.own && [...e.lhs, ...e.rhs].some(x => x[0] === f)), 'formula ' + f + ' is in neither Stoichiometry Quest nor this game\'s own reactions'); ok(JSON.stringify(atoms(f)) === JSON.stringify(a), 'formula ' + f + ' atom list does not match its name'); }
  for (const e of K.EQS) {
    const s = eqs.find(x => x.name === e.name);
    if (e.own) ok(!s, 'own equation ' + e.name + ' is also in Stoichiometry Quest: drop own and copy it'); else
    ok(s && JSON.stringify(s.lhs) === JSON.stringify(e.lhs) && JSON.stringify(s.rhs) === JSON.stringify(e.rhs), 'equation ' + e.name + ' differs from stoichiometry');
    const side = a => { const o = {}; for (const [f, n] of a) for (const [el, k] of Object.entries(atoms(f))) o[el] = (o[el] || 0) + k * n; return JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); };
    ok(side(e.lhs) === side(e.rhs), 'equation not balanced: ' + e.name);
    ok([...e.lhs, ...e.rhs].map(x => x[1]).reduce(gcd) === 1, 'equation not in lowest whole numbers: ' + e.name);
    ok(e.lhs.length === 2, 'equation needs two reactants: ' + e.name);
  }
  for (const [k, list] of Object.entries(K.SETS)) for (const n of list) ok(K.EQS.some(e => e.name === n), 'set ' + k + ' names a missing equation ' + n);
}

/* read the givens the student sees */
function readPrompt(o) {
  const t = plainText(o.prompt), eqm = t.match(/Blueprint: (.+?) → (.+?)\. /);
  const side = s => s.split(' + ').map(x => { const m = x.trim().match(/^(?:(\d+) )?(\S+)$/); return [m[2], m[1] ? Number(m[1]) : 1]; });
  const lhs = side(eqm[1]), rhs = side(eqm[2]);
  const bins = {};
  for (const m of t.matchAll(/[Bb]in [AB] holds (\d+(?:\.\d+)?) (?:(g|mol) )?([A-Z][A-Za-z0-9]*)/g)) bins[m[3]] = { v: Number(m[1]), s: m[1], u: m[2] || 'n' };
  return { t, lhs, rhs, bins };
}
const coef = (r, f) => [...r.lhs, ...r.rhs].find(x => x[0] === f)[1];
const prodOf = o => { const s = o.steps.find(x => /^(prod|from|theory)/.test(x.id)); if (!s) return o.B.P; /* leftover orders ask about no product; any product gives the same limiting reactant */ const u = plainText(s.unit).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)); return u.split(' ').find(w => /^[A-Z]/.test(w)); };
const toMol = (b, f) => b.u === 'g' ? b.v / molar(f) : b.v;            // particles and moles: count as is
const fromMol = (n, f, u) => u === 'g' ? n * molar(f) : n;

function solveTwo(o) {
  const r = readPrompt(o), [[a, ca], [b, cb]] = r.lhs, P = prodOf(o), cp = coef(r, P);
  const A = r.bins[a], B = r.bins[b], u = A.u;
  /* way 1: product from each reactant */
  const pA = fromMol(toMol(A, a) * cp / ca, P, u), pB = fromMol(toMol(B, b) * cp / cb, P, u);
  const lim1 = pA < pB ? a : b, th1 = Math.min(pA, pB);
  /* way 2: is there enough B for all of A? */
  const needB = toMol(A, a) * cb / ca, lim2 = toMol(B, b) < needB ? b : a, ex2 = lim2 === a ? b : a;
  const nLim = toMol(r.bins[lim2], lim2), th2 = fromMol(nLim * cp / coef(r, lim2), P, u);
  const usedMol = nLim * coef(r, ex2) / coef(r, lim2), used = fromMol(usedMol, ex2, u);
  return { r, a, b, P, u, pA, pB, lim1, lim2, ex: ex2, th1, th2, used, start: r.bins[ex2] };
}

function checkOrder(o, tag) {
  const st = id => o.steps.find(s => s.id === id);
  { const all = plainText([o.prompt, ...o.sol, ...o.steps.flatMap(s => [s.q, s.why, ...s.hints, ...(s.traps || []).map(t => t.msg), ...Object.values(s.whyNot || {})])].join(' ')); const m = all.match(/\d\.\d{7,}/); ok(!m, tag + ': long float shown: ' + (m && m[0])); }
  for (const s of o.steps) {
    ok(s.hints && s.hints.length >= 2 && s.hints.every(Boolean), tag + ': step ' + s.id + ' needs 2 hints');
    ok(!!s.why && !!s.q, tag + ': step ' + s.id + ' needs a question and a why');
    if (s.type === 'pick') { ok(s.choices.length === 2 && s.choices.includes(s.answer), tag + ': pick choices'); const w = s.choices.find(c => c !== s.answer); ok(!!(s.whyNot[w] && s.slipNot[w]), tag + ': wrong pick has no reason'); continue; }
    ok(Number.isFinite(s.answer) && s.answer > 0, tag + ': step ' + s.id + ' answer ' + s.answer);
    for (const t of s.traps) { ok(Math.abs(t.v - s.answer) >= Math.abs(s.answer) * .03, tag + ': trap ' + t.slip + ' ' + t.v + ' within 3% of ' + s.answer + ' (' + s.id + ')'); ok(K.trapFor(s, t.v) && K.trapFor(s, t.v).v === t.v, tag + ': trapFor misses ' + t.slip); ok(!!t.msg, tag + ': trap without a reason'); }
    ok(!K.trapFor(s, s.answer), tag + ': the right answer matches a trap');
    if (s.sf) { const shown = K.fmtC(s.answer, s.sf); ok(sfOf(shown) === s.sf, tag + ': shown answer ' + shown + ' is not ' + s.sf + ' sig figs'); }
    else ok(Number.isInteger(s.answer), tag + ': particle answer not whole ' + s.answer);
  }
  const r = readPrompt(o);
  for (const b of Object.values(r.bins)) { ok(!/×/.test(b.s), tag + ': given not a regular number ' + b.s); if (b.u !== 'n') ok(sfOf(b.s) === 3, tag + ': given ' + b.s + ' is not 3 sig figs'); }
  if (o.kind === 'yield' && o.opt.v === 'pct') {
    const m = r.t.match(/make (\d+(?:\.\d+)?) g .*?with (\d+(?:\.\d+)?) g/); const th = Number(m[1]), act = Number(m[2]);
    ok(close(st('pct').answer, act / th * 100), tag + ': % yield'); ok(st('pct').sf === Math.min(sfOf(m[1]), sfOf(m[2])), tag + ': % yield sig figs'); ok(act < th, tag + ': actual must be below theoretical'); return;
  }
  if (o.kind === 'yield' && o.opt.v === 'back') {
    const [[a, ca], [b, cb]] = r.lhs, lim = Object.keys(r.bins)[0], P = prodOf(o), pct = Number(r.t.match(/at (\d+(?:\.\d+)?)% yield/)[1]);
    const th1 = r.bins[lim].v / molar(lim) * coef(r, P) / coef(r, lim) * molar(P);
    const th2 = r.bins[lim].v * (1 / molar(lim)) * (coef(r, P) / coef(r, lim)) * molar(P);   // factor-by-factor, same chain
    ok(close(st('theory').answer, th1) && close(th1, th2), tag + ': back theoretical');
    ok(close(st('actual').answer, p3(th1) * pct / 100), tag + ': back actual yield (from the shown theoretical yield)'); ok(accepts(st('actual'), th1 * pct / 100), tag + ': back actual: full-precision answer not accepted'); ok(st('actual').answer < st('theory').answer, tag + ': actual below theoretical'); return;
  }
  if (o.kind === 'yield' && o.opt.v === 'need') {
    const m = r.t.match(/needs (\d+(?:\.\d+)?) g (\S+) in the crate\. This line runs at (\d+(?:\.\d+)?)% yield/), act = Number(m[1]), P = m[2], pct = Number(m[3]);
    const R = r.lhs.map(x => x[0]).find(f => !new RegExp('plenty of ' + f + '\\.').test(r.t)), th = act / (pct / 100);
    ok(close(st('theory').answer, th), tag + ': need theoretical ' + st('theory').answer + ' vs ' + th); ok(st('theory').answer > act, tag + ': aim higher than the actual');
    const need1 = th / molar(P) * coef(r, R) / coef(r, P) * molar(R);                       // way 1: grams P → mol P → mol R → g R
    const need2 = (act / molar(P)) / (pct / 100) * (coef(r, R) / coef(r, P)) * molar(R);    // way 2: moles first, then scale up for the yield
    const need0 = p3(th) / molar(P) * coef(r, R) / coef(r, P) * molar(R);                 // the chain printed in the solution starts from the shown theoretical yield
    ok(close(st('need').answer, need0) && close(need1, need2), tag + ': grams to load ' + st('need').answer + ' vs ' + need0); ok(accepts(st('need'), need2), tag + ': need: full-precision answer not accepted');
    ok(sfOf(m[1]) === 3 && sfOf(m[3]) === 3, tag + ': need givens sig figs'); ok(st('need').sf === 3 && st('theory').sf === 3, tag + ': need answers carry 3 sig figs'); return;
  }
  const S = solveTwo(o);
  const act = st('actual');
  if (act) { const pc = Number(r.t.match(/at (\d+(?:\.\d+)?)% yield/)[1]); ok(close(act.answer, p3(S.th1) * pc / 100), tag + ': actual yield ' + act.answer + ' vs ' + p3(S.th1) * pc / 100); ok(accepts(act, S.th1 * pc / 100), tag + ': actual: full-precision answer not accepted'); ok(act.answer < S.th1, tag + ': actual below theoretical'); ok(act.sf === 3, tag + ': actual sig figs'); }
  ok(S.lim1 === S.lim2, tag + ': the two ways disagree on the limiting reactant (' + S.lim1 + ' vs ' + S.lim2 + ')');
  ok(close(S.th1, S.th2), tag + ': the two ways disagree on the theoretical yield');
  ok(st('lim').answer === S.lim1, tag + ': game says ' + st('lim').answer + ' is limiting, check says ' + S.lim1);
  ok(Math.abs(S.pA - S.pB) >= Math.min(S.pA, S.pB) * .05, tag + ': the two reactants make almost the same product (not a fair question)');
  for (const x of [S.a, S.b]) { const f = st('from' + x); if (f) ok(close(f.answer, x === S.a ? S.pA : S.pB), tag + ': product from ' + x); }
  const prod = st('prod') || st('theory'); if (prod) ok(close(prod.answer, S.th1), tag + ': theoretical yield ' + prod.answer + ' vs ' + S.th1);
  const w = st('lim').choices.find(c => c !== S.lim1), msg = st('lim').whyNot[w], A = r.bins[w], L = r.bins[S.lim1];
  if (S.u === 'g' && A.v < L.v) ok(/grams, not moles/.test(msg) && st('lim').slipNot[w] === 'grams', tag + ': wrong pick (lighter bin) should say grams, not moles');
  else if (toMol(A, w) < toMol(L, S.lim1)) ok(/forgot the/.test(msg) && st('lim').slipNot[w] === 'ratio', tag + ': wrong pick (fewer moles) should name the ratio');
  else ok(/excess/.test(msg), tag + ': wrong pick should name the excess reactant');
  if (S.u === 'n') { ok(Number.isInteger(S.pA) && Number.isInteger(S.pB), tag + ': particle products not whole'); ok(Number.isInteger(S.used), tag + ': particles used not whole'); }
  const used = st('used'); if (used) ok(close(used.answer, S.used), tag + ': excess used ' + used.answer + ' vs ' + S.used);
  const left = st('left');
  if (left) {
    if (S.u === 'n') ok(left.answer === S.start.v - S.used, tag + ': particles left');
    else { const uS = K.fmtC(S.used, 3), dp = Math.min(dpOf(S.start.s), dpOf(uS)), want = subDec(S.start.s, uS, dp);
      ok(close(left.answer, want, 1e-9), tag + ': leftover ' + left.answer + ' vs ' + want + ' (start − shown used)');
      ok(left.dp === dp, tag + ': leftover step should carry its decimal places'); ok(accepts(left, S.start.v - S.used), tag + ': leftover: full-precision answer not accepted');
      ok(accepts(left, Number((S.start.v - S.used).toFixed(dp))), tag + ': leftover: the rounded full-precision answer not accepted');
      ok(left.sf === sfOf(want.toFixed(dp)), tag + ': leftover sig figs ' + left.sf + ' vs ' + sfOf(want.toFixed(dp)) + ' (fewest decimal places)'); }
  }
  const more = st('more');
  if (more) { const lf = left.answer, ms = Math.min(3, left.sf);
    const m1 = lf / molar(S.ex) * coef(S.r, S.lim1) / coef(S.r, S.ex) * molar(S.lim1);                       // way 1: chain from the leftover
    const m2 = (S.start.v - S.used) / S.used * Number(S.r.bins[S.lim1].v) * (lf / (S.start.v - S.used));   // way 2: the same proportion as the first run
    ok(close(more.answer, m1) && close(m1, m2, 1e-6), tag + ': top-up ' + more.answer + ' vs ' + m1 + ' / ' + m2);
    ok(more.sf === ms, tag + ': top-up sig figs ' + more.sf + ' vs ' + ms); ok(sfOf(K.fmtC(more.answer, more.sf)) === ms, tag + ': top-up shown sig figs'); }
  const pct = st('pct');
  if (pct) { const m = plainText(pct.q).match(/with (\d+(?:\.\d+)?) g/); const act = Number(m[1]); ok(close(pct.answer, act / p3(S.th1) * 100), tag + ': % yield (from the shown theoretical yield)'); ok(accepts(pct, act / S.th1 * 100), tag + ': % yield: full-precision answer not accepted'); ok(act < S.th1, tag + ': actual below theoretical'); ok(sfOf(m[1]) === 3, tag + ': actual yield sig figs'); }
  if (prod && S.u !== 'n') ok(prod.sf === 3, tag + ': theoretical yield should carry 3 sig figs');
}

console.log('2–6. Orders re-solved two ways, sig figs, traps, display, same seed');
const KINDS = [['part', {}], ['part', { trap: true }], ['part', { left: true }], ['part', { guided: true, left: true }], ['mol', {}], ['mol', { trap: true }], ['mol', { left: true }], ['mol', { guided: true, left: true }],
  ['gram', {}], ['gram', { trap: true }], ['gram', { guided: true }], ['left', {}], ['left', { guided: true }], ['yield', { v: 'pct' }], ['yield', { v: 'back' }], ['yield', { v: 'full' }], ['yield', { v: 'full', guided: true }], ['yield', { v: 'two' }], ['yield', { v: 'need' }], ['left', { more: true }]];
const stats = {};
for (const [kind, opt] of KINDS) for (const course of ['1A', '3A']) {
  const tag0 = kind + JSON.stringify(opt) + course; let trapHits = 0, eqSeen = new Set();
  for (let i = 0; i < N; i++) {
    const seed = 1000 + i * 7919, o = K.makeOrder(kind, Object.assign({}, opt, { course }), seed), tag = tag0 + ' seed ' + seed;
    checkOrder(o, tag); eqSeen.add(o.B.e.name);
    if (course === '3A' && kind !== 'part') ok(K.SETS.easy.includes(o.B.e.name), tag + ': CHEM 3A order uses a harder equation ' + o.B.e.name);
    if (opt.trap && o.steps.find(s => s.id === 'lim')) { const r = readPrompt(o), L = o.steps.find(s => s.id === 'lim').answer, X = Object.keys(r.bins).find(f => f !== L); if (r.bins[L].v > r.bins[X].v) trapHits++; }
    if (i < 40) { const again = K.makeOrder(kind, Object.assign({}, opt, { course }), seed); ok(again.prompt === o.prompt && JSON.stringify(again.steps.map(s => s.answer)) === JSON.stringify(o.steps.map(s => s.answer)), tag + ': same seed gave a different order'); }
  }
  if (opt.trap) ok(trapHits === N, tag0 + ': trap levels must make the limiting bin the bigger number (' + trapHits + '/' + N + ')');
  stats[tag0] = eqSeen.size;
}
console.log('   equations used per kind:', Object.entries(stats).map(([k, v]) => k.replace(/[{}"]/g, '') + ' ' + v).join(' · '));
console.log(`\n${fails ? '✗' : '✓'} ${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
