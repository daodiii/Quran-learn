// The verb deck, every screen. ?view= words, a-start, a-mid, b-start, b-mid, set, choice, right, wrong, missing (qul), attached (wa-ātū),
// twin and twin-back (takūnu), plain (yaʿlamūna), flip, done. Forms, parts and counts are the real card files; the learner is a sample.
// The English is written by hand for the cards shown here.
(() => {
const view = new URLSearchParams(location.search).get('view') || 'b-mid', main = document.querySelector('main');
const all = SETS.flatMap(s => s.cards), TOTAL = 19356, KNOWN = view.endsWith('start') ? 0 : 47;
const card = k => all.find(c => c.k === k), used = n => all.slice(0, n).reduce((t, c) => t + c.count, 0), pc = x => (100 * x / TOTAL).toFixed(1);
const tag = k => k.split('|').slice(2);                       // ["IMPF","3MP"]
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const TICK = svg('M5 12l5 5 9-10'), CROSS = svg('M6 6l12 12M18 6L6 18');
// This font melts some letter pairs into one shape (front letter + ج ح خ, and ل + نا), which would put the line under both.
// An invisible joiner between them keeps two joined letters. Only there: elsewhere it stretches the word in some browsers.
const melts = (a, b) => b && ((a.role === 'front' && /^[جحخ]/.test(b.ar)) || (b.role === 'end' && /ل\u0652?$/.test(a.ar) && /^ن/.test(b.ar)));
const word = c => c.parts.map((p, i) => `<span class="p-${{ front: 'front', end: 'end', attached: 'att', verb: 'verb' }[p.role]}">${p.ar}</span>${melts(p, c.parts[i + 1]) ? '\u200d' : ''}`).join('');
const famWord = r => r.parts ? r.parts.map(p => p.role === 'attached' ? `<span class="p-att">${p.ar}</span>` : p.ar).join('') : r.ar;

// English from parts: [say, says, said, was said]
const EN = { 'قَالَ': ['say', 'says', 'said', 'said'], 'عَلِمَ': ['know', 'knows', 'knew', 'known'], 'آتَى': ['give', 'gives', 'gave', 'given'] };
const WHO = { '3MS': 'he', '3FS': 'she', '3MP': 'they', '2MS': 'you', '2MP': 'you all', '1S': 'I', '1P': 'we' };
const BE = { '3MS': ['was', 'is'], '3FS': ['was', 'is'], '1S': ['was', 'am'] };
function say(k) {
  const [t, w] = tag(k), v = k.split('|')[0].normalize('NFC'), who = WHO[w], he = /^3[MF]S$/.test(w);
  if (v === 'كَانَ') return `${who} ${(BE[w] || ['were', 'are'])[t === 'PERF' ? 0 : 1]}`;
  const [a, b, c, d] = EN[Object.keys(EN).find(x => x.normalize('NFC') === v)];
  if (t === 'IMPV') return `${a}! (to ${w === '2MS' ? 'one person' : 'a group'})`;
  if (t === 'PERF.PASS') return v === 'قَالَ' ? `it was ${d}` : `${who} ${he || w === '1S' ? 'was' : 'were'} ${d}`;
  if (t === 'IMPF.PASS') return `${who} ${he ? 'is' : 'are'} ${d}`;
  return `${who} ${t === 'PERF' ? c : he ? b : a}`;
}
const WHEN = [['Past', 'PERF'], ['Present, and what will be', 'IMPF'], ['Command', 'IMPV'], ['Done to someone', 'PASS']];

// ---- home, two versions ----
const sw = on => `<nav class="vd-switch" aria-label="Flashcard decks"><a href="?view=words" ${on === 'w' ? 'aria-current="page"' : ''}>Words</a><a href="?view=b-mid" ${on === 'v' ? 'aria-current="page"' : ''}>Verbs</a></nav>`;
const start = !KNOWN;
const head = `${sw('v')}<h1 class="h1">Verbs</h1><p class="dek">Who is doing it, and when? One verb has many forms in the Quran. Learn to read the 200 most common, 20 at a time.</p>`;
const today = start
  ? `<section class="fc-today"><h2>Start with Set 1</h2><p>20 forms of 11 verbs you know from the word sets, such as “say” and “be”. About 8 minutes.</p><a class="fc-btn" href="?view=choice">Start Set 1</a></section><p class="vd-hint">Good to start after <a href="#">word Set 4</a>. By then you have met every verb in verb Set 1.</p>`
  : `<section class="fc-today"><h2>12 verb forms due today</h2><p>12 to go over, then 5 new from Set 3. About 8 minutes.</p><a class="fc-btn" href="?view=choice">Start review</a></section>`;
const got = i => Math.max(0, Math.min(20, KNOWN - i * 20));
const tiles = `<h2 class="vd-h">Sets</h2><p class="vd-sub">Most common forms first. All 10 sets make up ${pc(used(200))}% of the verbs in the Quran.</p><ul class="fc-tiles">${SETS.map((s, i) => `<li><a href="?view=set" class="${got(i) === 20 ? 'done' : ''}" ${got(i) && got(i) < 20 ? 'aria-current="step"' : ''} style="--k:${got(i) * 5}%"><b>Set ${s.n}</b><i></i><small>${got(i) === 20 ? 'Done' : got(i) ? got(i) + ' of 20 known' : 'Not started'}</small></a></li>`).join('')}</ul>`;
const youKnow = `You know <b>${KNOWN} verb forms</b>. They make up about <b>${pc(used(KNOWN))}%</b> of the verbs in the Quran.`;
const bar = `<section class="fc-meter"><div class="fc-meter-k"><p>${start ? `Set 1 alone is <b>${SETS[0].share}% of the verbs in the Quran</b>.` : youKnow}</p><small>Bar = all 19,356 verb words of the Quran</small></div>
<div class="fc-strip vd" role="img" aria-label="Ten sets, ${KNOWN} of 200 forms known">${SETS.map((s, i) => `<div class="${got(i) && got(i) < 20 || start && !i ? 'now' : ''}" style="width:${s.share}%;--k:${got(i) * 5}%"></div>`).join('')}</div>
<div class="fc-axis" aria-hidden="true" style="--at:${pc(used(200))}%"><span>0%</span><span class="mid">All 10 sets: ${pc(used(200))}%</span></div></section>`;
const ROWS = [['3MS', 'he'], ['3FS', 'she'], ['3MP', 'they'], ['2MS', 'you', 'one person'], ['2MP', 'you all'], ['1P', 'we'], ['1S', 'I']];
const cell = (t, w) => {
  const l = all.filter(c => { const [a, b] = tag(c.k); return a === t && b === w; });
  if (!l.length) return '<td class="none"><span class="vh">No such form</span><span aria-hidden="true">·</span></td>';
  const k = l.filter(c => all.indexOf(c) < KNOWN).length, c = l.find(x => !x.parts.some(p => p.role === 'attached'));
  return `<td class="${k === l.length ? 'full' : ''}" style="--k:${100 * k / l.length}%"><div><span class="ar" lang="ar" dir="rtl">${word(c)}</span><small>${k} of ${l.length}</small></div></td>`;
};
const map = `<h2 class="vd-h">Who and when</h2><p class="vd-sub">The front letter and the ending tell you. Each box shows the most common form of its kind, and how many of the 200 you know.</p>
<table class="vd-map"><thead><tr><th scope="col"><span class="vh">Who</span></th><th scope="col">Past</th><th scope="col">Present</th><th scope="col">Command</th></tr></thead><tbody>${ROWS.map(([w, t, s]) => `<tr><th scope="row">${t}${s ? ` <small>${s}</small>` : ''}</th>${['PERF', 'IMPF', 'IMPV'].map(x => cell(x, w)).join('')}</tr>`).join('')}</tbody></table>
<p class="vd-note">Also in the sets: 8 forms for things done to someone, such as “it was said”, and one for “you two”.</p>`;

// ---- cards ----
const AY = {
  say: { ref: '2:79', at: 6, cut: 1, w: [['فَوَيْلٌ', 'so woe'], ['لِّلَّذِينَ', 'to those who'], ['يَكْتُبُونَ', 'write'], ['ٱلْكِتَٰبَ', 'the book'], ['بِأَيْدِيهِمْ', 'with their hands'], ['ثُمَّ', 'then'], ['يَقُولُونَ', 'they say'], ['هَٰذَا', 'this is'], ['مِنْ', 'from'], ['عِندِ', 'the side of'], ['ٱللَّهِ', 'Allah']] },
  know: { ref: '15:3', at: 6, w: [['ذَرْهُمْ', 'leave them'], ['يَأْكُلُوا۟', 'to eat'], ['وَيَتَمَتَّعُوا۟', 'and enjoy themselves'], ['وَيُلْهِهِمُ', 'and let distract them'], ['ٱلْأَمَلُ', 'hope'], ['فَسَوْفَ', 'for soon'], ['يَعْلَمُونَ', 'they will know']] },
  qul: { ref: '3:95', at: 0, w: [['قُلْ', 'say'], ['صَدَقَ', 'has told the truth'], ['ٱللَّهُ', 'Allah'], ['فَٱتَّبِعُوا۟', 'so follow'], ['مِلَّةَ', 'the religion'], ['إِبْرَٰهِيمَ', 'of Ibrahim'], ['حَنِيفًا', 'inclining to the truth'], ['وَمَا', 'and not'], ['كَانَ', 'he was'], ['مِنَ', 'of'], ['ٱلْمُشْرِكِينَ', 'the polytheists']] },
  give: { ref: '2:43', at: 2, w: [['وَأَقِيمُوا۟', 'and establish'], ['ٱلصَّلَوٰةَ', 'the prayer'], ['وَءَاتُوا۟', 'and give'], ['ٱلزَّكَوٰةَ', 'the zakat'], ['وَٱرْكَعُوا۟', 'and bow'], ['مَعَ', 'with'], ['ٱلرَّٰكِعِينَ', 'those who bow']] },
  be: { ref: '70:8', at: 1, w: [['يَوْمَ', 'the day'], ['تَكُونُ', 'it will be'], ['ٱلسَّمَآءُ', 'the sky'], ['كَٱلْمُهْلِ', 'like molten metal']] },
};
const DEMO = {
  say: { k: 'قَالَ|V|IMPF|3MP', set: 1, root: 'قول', built: ['at the front: present', 'the verb: say', 'at the end: they'], o: ['he said', 'they say', 'he says', 'say! (to one person)'], pick: 2 },
  know: { k: 'عَلِمَ|V|IMPF|3MP', set: 1, root: 'علم', built: ['at the front: present', 'the verb: know', 'at the end: they'], o: ['they know', 'they knew', 'you all know', 'he knows'] },
  qul: { k: 'قَالَ|V|IMPV|2MS', set: 1, root: 'قول', built: ['the verb: say'], o: ['they said', 'he says', 'say! (to one person)', 'we said'], note: 'Nothing at the front and nothing at the end: a command to one person. The <bdi lang="ar">و</bdi> of the root <bdi lang="ar">ق و ل</bdi> has dropped out here.' },
  give: { k: 'آتَى|V|IMPV|2MP', set: 6, root: 'ءتي', built: ['a joined word: and', 'the verb: give', 'at the end: you all'], o: ['they gave', 'give! (to a group)', 'he gives', 'we gave'], note: 'In the Quran this form always comes with something joined to it, so the card shows it with <bdi lang="ar">و</bdi> “and”. The last letter of the root has dropped out before the ending.' },
  be: { k: 'كَانَ|V|IMPF|3FS', set: 3, root: 'كون', built: ['at the front: she, present', 'the verb: be'], o: ['he is', 'she is', 'she was', 'you all were'], note: 'Here “she” is the sky: Arabic calls many things she. The same spelling can also mean “you are” (to one person). The ayah tells you which.' },
};
const root3 = r => [...r].join(' ');
const arline = (a, en) => `<p class="fc-ayah-ar ${en ? 'fc-wbw' : ''}" lang="ar" dir="rtl">${a.w.map(([t, e], i) => { const x = i === a.at ? `<mark class="fc-hit">${t}</mark>` : t; return en ? `<span><span>${x}</span><small lang="en" dir="ltr">${e}</small></span>` : x; }).join(' ')}${a.cut ? '\u00a0…' : ''}</p>`;
const top = `<div class="fc-rv-top"><a href="?view=b-mid">${svg('M15 5l-7 7 7 7')}Verbs</a><span>3 of 17</span></div><div class="fc-prog"><i style="--p:12%"></i></div>`;
const kbd = k => ` <kbd>${k}</kbd>`;
function front(id, flip) {
  const d = DEMO[id], c = card(d.k);
  return `<div class="fc-card"><div class="fc-face front"><div class="fc-front"><span class="fc-kind ${flip ? 'flip' : 'choice'}">Verbs · Set ${d.set}</span><p class="ar fc-word" lang="ar" dir="rtl">${word(c)}</p>${arline(AY[id])}<p class="fc-q">Who is doing it, and when?</p>${flip ? `<a class="fc-btn primary" href="?view=plain">Turn over${kbd('Space')}</a>` : ''}</div></div></div>`;
}
const opts = id => `<div class="fc-under"><div class="fc-opts" role="group" aria-label="Pick who and when">${DEMO[id].o.map((t, i) => `<button type="button" class="fc-opt" onclick="location='?view=${t === say(DEMO[id].k) ? { say: 'right', be: 'twin-back' }[id] : 'wrong'}'"><span class="fc-ol">${i + 1}</span><span class="fc-ot">${t}</span></button>`).join('')}</div></div>`;
function back(id, mode) {
  const d = DEMO[id], c = card(d.k), ans = say(d.k), a = AY[id];
  const res = mode === 'ok' ? `<p class="vd-res ok">${TICK}Correct</p>` : mode === 'no' ? `<p class="vd-res no">${CROSS}Not quite. You picked “${d.o[d.pick]}”.</p>` : '';
  const join = (p, i) => (p.role === 'front' ? p.ar + 'ـ' : p.role === 'end' ? (/[اأدذرزو][\u064B-\u0652]*$/.test(c.parts[i - 1].ar) ? '' : 'ـ') + p.ar : p.ar);
  const top8 = [...c.family], sum = top8.reduce((t, r) => t + r.count, 0);
  const fam = WHEN.map(([t, w]) => { const l = top8.filter(r => (/PASS/.test(r.k) ? 'PASS' : tag(r.k)[0]) === w); return l.length ? `<tr><th colspan="3" scope="colgroup">${t}</th></tr>` + l.map(r => `<tr class="${r.k === c.k ? 'me' : ''}"><td>${say(r.k)}${r.k === c.k ? ' <span class="vh">(this card)</span>' : ''}</td><td>${r.count}×</td><td class="ar" lang="ar" dir="rtl">${famWord(r)}</td></tr>`).join('') : ''; }).join('');
  const foot = mode ? `<a class="fc-btn primary" href="?view=done">Next card${kbd('Space')}</a>` : `<div class="fc-judge"><a class="fc-btn" href="?view=done">Not yet${kbd('J')}</a><a class="fc-btn primary" href="?view=done">I knew it${kbd('K')}</a></div>`;
  return `<div class="fc-card"><div class="fc-face front"><div class="fc-det vd-det">${res}
<div class="vd-top"><div><p class="fc-det-m">${ans}</p><p class="fc-det-tr"><i>${c.tr}</i> · ${c.count} times in the Quran</p></div><span class="ar" lang="ar" dir="rtl">${word(c)}</span></div>
<section><h3>How it is built</h3><ul class="vd-built" dir="rtl">${c.parts.map((p, i) => `<li><span class="ar" lang="ar"><span class="p-${{ front: 'front', end: 'end', attached: 'att', verb: 'verb' }[p.role]}">${join(p, i)}</span></span><small lang="en" dir="ltr">${d.built[i]}</small></li>`).join('')}</ul>${d.note ? `<p class="vd-note">${d.note}</p>` : ''}</section>
<figure class="fc-ayah">${arline(a, true)}<figcaption><span>Quran ${a.ref}, word by word</span><button type="button" class="fc-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Listen</span></button></figcaption></figure>
<section><h3>Other forms of this verb</h3><table class="vd-fam">${fam}</table><p class="vd-note">These ${top8.length} make up ${sum.toLocaleString('en-US')} of its ${c.verbCount.toLocaleString('en-US')} uses. It has ${c.forms} forms in all.${top8.some(r => r.parts) ? ' Grey letters are a joined word, such as “and” or “you”.' : ''}</p></section>
<dl class="fc-facts"><div><dt>Root</dt><dd><a href="#" class="ar fc-root" lang="ar" dir="rtl">${root3(d.root)}</a></dd></div><div><dt>The verb in the Quran</dt><dd>${c.verbCount.toLocaleString('en-US')} times</dd></div></dl>
</div></div></div><div class="vd-next">${foot}</div>`;
}
const rv = h => `<div class="fc-rv">${top}<div class="fc-scene">${h}</div></div>`;

const setPage = () => { const s = SETS[2], n = s.cards.reduce((t, c) => t + c.count, 0);
  return `<p class="crumb"><a href="?view=b-mid">Flashcards: Verbs</a></p><h1 class="h1">Verb Set 3</h1><p class="dek">20 forms that appear ${n} times in the Quran: ${s.share}% of all its verbs.</p><p class="fc-go"><a class="fc-btn primary" href="?view=choice">Start this set</a></p>
<ul class="fc-words">${s.cards.map((c, i) => `<li><span class="ar" lang="ar" dir="rtl">${word(c)}</span><b>${SET3[i]}</b><small><i>${c.tr}</i> · ${c.count} times</small></li>`).join('')}</ul><nav class="fc-setnav" aria-label="Other sets"><a class="fc-btn" href="#">← Set 2</a><a class="fc-btn" href="#">Set 4 →</a></nav>`; };
const SET3 = ['she said', 'he loves', 'she is', 'we created', 'they see', 'she was', 'you were (one person)', 'you are (one person)', 'he leads astray', 'he makes', 'he believed', 'we believed', 'they were given', 'he forgives', 'worship! (to a group)', 'remember! (to a group)', 'you two deny', 'you all fear Allah', 'you all worship', 'obey! (to a group)'];
const SCREENS = {
  'a-start': () => head + bar + today + tiles, 'a-mid': () => head + bar + today + tiles,
  'b-start': () => head + today + map + tiles, 'b-mid': () => head + `<p class="vd-hint">${youKnow}</p>` + today + map + tiles,
  set: setPage, choice: () => rv(front('say')) .replace(/<\/div>$/, opts('say') + '</div>'), right: () => rv(back('say', 'ok')), wrong: () => rv(back('say', 'no')),
  missing: () => rv(back('qul', 'ok')), attached: () => rv(back('give', 'ok')), twin: () => rv(front('be')).replace(/<\/div>$/, opts('be') + '</div>'), 'twin-back': () => rv(back('be', 'ok')),
  flip: () => rv(front('know', true)), plain: () => rv(back('know')),
  done: () => `<div class="fc-done"><h1 class="h1">Done for today</h1><ul><li>You went over 17 verb forms. 14 moved up, 3 come back in 10 minutes.</li><li>5 new verb forms started.</li></ul><p>${youKnow}</p><div class="fc-acts"><a class="fc-btn primary" href="?view=b-mid">Back to Verbs</a><a class="fc-btn" href="?view=words">Go to Words</a></div></div>`,
};
if (view === 'words') { const s = document.createElement('script'); s.src = 'fc50.js'; s.onload = () => { main.insertAdjacentHTML('afterbegin', sw('w')); nav(); }; document.body.append(s); history.replaceState(0, '', '?view=mid'); }
else main.innerHTML = SCREENS[view]();
function nav() { document.querySelector('.mk').innerHTML = '<span>Mockup</span>' + ['words', ...Object.keys(SCREENS)].map(v => `<a href="?view=${v}" ${v === view ? 'aria-current="true"' : ''}>${v}</a>`).join(''); }
nav();
})();
