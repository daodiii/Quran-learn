# Builds fc-data.js for the flashcard mockups: Set 1 (the 20 most common stem lemmas) with an
# example ayah from the surahs the site ships word-by-word (1, 78-114).
# Run: python -I -X utf8 docs/redesign/mockups/flashcards/build-data.py <repo root>
import sys, re, json, collections, os
root = sys.argv[1]
corpus = os.path.join(root, 'src/data/morphology/quranic-corpus-morphology-0.4.txt')
word_lem, words = {}, set()
for line in open(corpus, encoding='utf8'):
    if not line.startswith('('): continue
    loc, form, tag, feat = line.rstrip('\n').split('\t')
    s, a, w, _ = map(int, loc.strip('()').split(':'))
    words.add((s, a, w))
    if 'STEM' in feat:
        m = re.search(r'LEM:([^|]+)', feat)
        if m: word_lem[(s, a, w)] = (m.group(1), tag)
total = len(words)
count = collections.Counter(word_lem.values())
first = {}
for k in sorted(word_lem):
    first.setdefault(word_lem[k], k)
ranked = sorted(count.items(), key=lambda kv: (-kv[1], first[kv[0]]))[:20]

surahs = {}
for n in [1] + list(range(78, 115)):
    p = os.path.join(root, f'public/data/home-reader/{n}.json')
    if os.path.exists(p): surahs[n] = json.load(open(p, encoding='utf8'))

out = []
for (lem, tag), n in ranked:
    best = None
    for (s, a, w), v in word_lem.items():
        if v != (lem, tag) or s not in surahs: continue
        ay = next((x for x in surahs[s]['ayahs'] if x['n'] == a), None)
        if not ay or w > len(ay['words']): continue
        score = len(ay['words'])
        if best is None or score < best[0]: best = (score, s, a, w, ay)
    ex = None
    if best:
        _, s, a, w, ay = best
        ex = {'ref': f"{surahs[s]['name']} {s}:{a}", 's': s, 'a': a, 'i': w - 1,
              'words': [x['ar'] for x in ay['words']], 'en': ay['en'],
              'form': ay['words'][w - 1]['ar'], 'm': ay['words'][w - 1]['m']}
    out.append({'lemma': lem, 'tag': tag, 'count': n, 'ex': ex})
cum = 0
for o in out:
    cum += o['count']
json.dump({'total': total, 'set1Share': round(100 * cum / total, 1), 'words': out},
          sys.stdout, ensure_ascii=False, indent=1)
