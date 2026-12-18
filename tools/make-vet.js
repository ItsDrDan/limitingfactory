#!/usr/bin/env node
/* Builds vet.html (Dr. Dan's vetting checklist) from the game's own lists in index.html.
   Run: ~/.local/node/bin/node tools/make-vet.js   (same layout as buffertower/vet.html) */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const grab = name => {
  const m = src.match(new RegExp('const ' + name + '=([\\[{][\\s\\S]*?[\\]}]);\\n'));
  if (!m) throw new Error('not found: ' + name);
  return Function('return ' + m[1])();
};
const MODES = grab('MODES'), TRAIN = grab('TRAIN'), FLOOR = grab('FLOOR'), TRY = grab('TRY');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = h => String(h).replace(/<[^>]+>/g, '');
const cut = (t, n = 150) => { t = plain(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; };
let k = 0;
const item = (q, label, note) => `<li><label><input type="checkbox" data-k="${++k}"><span><a href="./?mute=1&amp;${q.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${esc(label)}</a>${note ? `<small>${esc(note)}</small>` : ''}</span></label></li>`;
const sec = (h, items) => `<section><h2>${esc(h)}</h2><ol>${items.join('')}</ol></section>`;
const mode = id => MODES.find(m => m.id === id);
const modeNotes = {
  train: 'Six lessons: a worked example runs on the line, then 2 guided orders.',
  floor: '15 levels. A zone card shows on the first order of each new zone (levels 13 and 14 have their own). A missed order comes back 4+ orders later.',
  daily: 'Same 5 orders for everyone today; the order types rotate by day. Finishing adds to the 🔥 streak.',
  rush: '2 minutes, 3 strikes, the line runs double speed.',
  check: '10 orders, one try each; misses come back in the next check and on the Factory Floor.'
};
const modes = [];
for (const c of ['3A', '1A']) for (const id of ['train', 'floor', 'daily', 'rush', 'check'])
  modes.push(item(`course=${c}&mode=${id}`, `${mode(id).icon} ${mode(id).title} (CHEM ${c})`, c === '3A' ? modeNotes[id] : ''));
const train = TRAIN.map((l, i) => item(`course=3A&mode=train&level=${i + 1}`, `${i + 1}. ${l.t}`, cut(l.coach)));
const floor = c => FLOOR.map((l, i) => item(`course=${c}&mode=floor&level=${i + 1}`, `${i + 1}. ${l.t}`, ''));
const cards = Object.entries(TRY).map(([code, [t]]) => item(`course=1A&try=${code}`, t, ''));
const body = [
  sec('Modes', modes),
  sec('Factory Training (lessons, CHEM 3A)', train),
  sec('Factory Floor levels (CHEM 3A)', floor('3A')),
  sec('Card types (3 orders of one kind; CHEM 1A, so the 1A-only reactions show up too)', cards)
].join('\n');
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Limiting Reagent Factory · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
textarea{width:100%;box-sizing:border-box;min-height:120px;font:inherit;border:2px solid #cfd8e2;border-radius:10px;padding:8px}
</style></head><body><main><h1>🏭 Limiting Reagent Factory · vetting checklist</h1>
<p class="lead">Every mode, lesson, level and card type, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${body}
<section><h2>Notes</h2><textarea id="notes" placeholder="Anything to change: level, order, wording…"></textarea></section>
<p class="lead">Built from the game’s lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-limitingfactory-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const bx=[...document.querySelectorAll('input[data-k]')],nt=document.getElementById('notes'),save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}},up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;save();up()}});
nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;save()};
document.getElementById('clr').onclick=()=>{const n=s.notes;s={};if(n)s.notes=n;save();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`;
fs.writeFileSync(path.join(root, 'vet.html'), html);
console.log('vet.html:', k, 'links');
