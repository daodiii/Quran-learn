// Shared parts of the three flashcard mockups. Each mockup lays these out its own way.
// A sample learner: Set 1 done, 12 of Set 2 known, Set 3 next. 12 words due today.
(function () {
  const D = window.FC_DATA;
  const q = new URLSearchParams(location.search);
  const view = q.get('view') || 'home';
  const W = (ar) => D.set1.find((w) => w.ar === ar);
  const fmt = (n) => n.toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Sample progress per set: [known, seen] out of 20.
  const progress = [[20, 20], [12, 20], [0, 8], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  const knownWords = progress.reduce((t, [k]) => t + k, 0);
  const knownShare = Math.round(D.setShare[0] + (12 / 20) * D.setShare[1]); // sample, ≈ 36
  const stages = [
    { n: 1, sets: [1, 2, 3, 4, 5], label: 'More than half the Quran’s words' },
    { n: 2, sets: [6, 7, 8, 9, 10], label: 'Up to 66.3% of the Quran’s words' },
  ];
  const setState = (i) => { const [k, s] = progress[i]; return k === 20 ? 'done' : s > 0 ? 'now' : 'next'; };
  const stateWord = { done: 'Done', now: 'In progress', next: 'Not started' };
  const setShareText = (i) => `${D.setShare[i].toFixed(1)}%`;

  const ar = (s, cls = '') => `<span class="ar ${cls}" lang="ar" dir="rtl">${esc(s)}</span>`;
  const icon = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  // The ayah line with the card's word marked (box + underline, not colour alone).
  function ayah(w, { big = false } = {}) {
    const e = w.ex; if (!e) return '';
    const words = e.w.map((x, k) => k === e.i ? `<mark class="hit">${esc(x)}</mark>` : esc(x)).join(' ');
    return `<figure class="ayah${big ? ' ayah-big' : ''}"><p class="ayah-ar" lang="ar" dir="rtl">${words}</p>
      <figcaption><span class="ayah-en">${esc(e.en)}</span> <span class="ayah-ref">${esc(e.ref)}</span>
      <button type="button" class="play" aria-label="Play recitation of ${esc(e.ref)}">${icon.play}<span>Listen</span></button></figcaption></figure>`;
  }

  // Back of a card: everything a learner can check.
  function details(w, { withAyah = true } = {}) {
    return `<div class="det">
      <p class="det-m">${esc(w.m)}</p>
      <p class="det-tr"><i>${esc(w.tr)}</i> · ${esc(w.pos)}</p>
      ${withAyah ? (w.ex ? ayah(w) : '<p class="det-note">No example ayah in this mockup. Every real card will have one.</p>') : ''}
      ${w.ex && w.ex.note ? `<p class="det-note">${w.ex.note.replace(/([؀-ۿً-ٟ]+)/g, '<span class="ar-in" lang="ar">$1</span>')}</p>` : ''}
      <dl class="det-facts">
        ${w.root ? `<div><dt>Root</dt><dd><a href="#">${ar(w.root, 'ar-root')}</a></dd></div>` : ''}
        <div><dt>In the Quran</dt><dd>${fmt(w.n)} times</dd></div>
        ${w.lessons ? `<div><dt>In lessons</dt><dd>${w.lessons.map((l) => `<a href="#">${esc(l)}</a>`).join(', ')}</dd></div>` : ''}
      </dl></div>`;
  }

  // 4 choices for قَالَ. Wrong ones are verbs from the learner's sets (Set 1 and Set 2).
  const choiceSet = [['to be', false], ['to say', true], ['to know', false], ['to believe', false]];
  function choices(picked) {
    return `<div class="opts" role="group" aria-label="Pick the meaning">${choiceSet.map(([t, ok], k) => {
      let cls = '', tag = '';
      if (picked != null) {
        if (ok) { cls = 'right'; tag = `<span class="otag">${icon.tick}Correct</span>`; }
        else if (k === picked) { cls = 'wrong'; tag = `<span class="otag">${icon.cross}Your pick</span>`; }
        else cls = 'dim';
      }
      return `<button type="button" class="opt ${cls}" ${picked != null ? 'aria-disabled="true"' : ''}><span class="ol">${k + 1}</span><span class="ot">${t}</span>${tag}</button>`;
    }).join('')}</div>`;
  }

  // Self-judging buttons, with the keys that do the same.
  const judge = () => `<div class="judge"><button type="button" class="btn">Not yet <kbd>J</kbd></button><button type="button" class="btn btn-primary">I knew it <kbd>K</kbd></button></div>`;
  const kindTag = (k) => `<span class="kind kind-${k}">${{ choice: 'Pick the meaning', flip: 'Do you know it?', audio: 'Listen' }[k]}</span>`;

  // First visit: where to start.
  function startPicker(id = 'startset') {
    return `<form class="start" onsubmit="return false"><label for="${id}">Start at</label>
      <select id="${id}">${Array.from({ length: 10 }, (_, i) => `<option${i === 0 ? ' selected' : ''}>Set ${i + 1}</option>`).join('')}</select>
      <button class="btn btn-primary" type="submit">Start</button></form>
      <p class="start-help">Used flashcards here on another device? Pick the set you were on. Earlier sets go into light review.</p>`;
  }

  window.FC = { D, view, W, fmt, esc, ar, icon, ayah, details, choices, judge, kindTag, startPicker, progress, knownWords, knownShare, stages, setState, stateWord, setShareText };
})();
