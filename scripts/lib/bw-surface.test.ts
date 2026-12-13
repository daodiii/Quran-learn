// scripts/lib/bw-surface.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bwToArabicSurface, bwToTranslitSurface } from './bw-surface.ts';

test('surface: bismi (explicit sukun preserved, none added)', () => {
  assert.equal(bwToArabicSurface('bisomi'), 'بِسْمِ');
});
test('surface: wasla kept (not stripped like lemmas)', () => {
  assert.equal(bwToArabicSurface('{ll~ahi'), 'ٱللَّهِ');
});
test('surface: muqattaat maddah marks', () => {
  assert.equal(bwToArabicSurface('Al^m^'), 'الٓمٓ');
});
test('surface: dagger alif suffix (na` = نَٰ of anzalna-hu)', () => {
  assert.equal(bwToArabicSurface('na`'), 'نَٰ');
});
test('surface: throws on unmapped char instead of passing it through', () => {
  assert.throws(() => bwToArabicSurface('naQ'), /unmapped Buckwalter/);
});
test('translit: basic word', () => {
  assert.equal(bwToTranslitSurface('bisomi'), 'bismi');
});
test('translit: moon-letter article gets hyphen', () => {
  assert.equal(bwToTranslitSurface('{loHamodu'), 'al-ḥamdu');
});
test('translit: sun-letter article assimilates with hyphen', () => {
  assert.equal(bwToTranslitSurface('{lS~alaw`pi'), 'aṣ-ṣalāti');
});
test('translit: ta marbuta voiced before case vowel, h finally', () => {
  assert.equal(bwToTranslitSurface('raHomapN'), 'raḥmatun');
  assert.equal(bwToTranslitSurface('raHomap'), 'raḥmah');
});
test('translit: tanwin fatha drops its seat alif', () => {
  assert.equal(bwToTranslitSurface('kitaAbFA'), 'kitāban');
});
test('translit: orthographic gemination not tripled (Allah)', () => {
  assert.equal(bwToTranslitSurface('{ll~ahi'), 'allāhi');
});
test('translit: medial wasla silent in liaison', () => {
  assert.equal(bwToTranslitSurface('bi{logayobi'), 'bilghaybi');
});

test('surface: embedded space preserved (Ilyas, 37:130)', () => {
  assert.equal(bwToArabicSurface('<ilo yaAsiyna'), 'إِلْ يَاسِينَ');
});

// ---- Fixes found while checking the flashcard words (2026-12-13) ----
test('translit: ى after kasra is a long ī', () => {
  assert.equal(bwToTranslitSurface('fiY'), 'fī');
  assert.equal(bwToTranslitSurface('{l~a*iY'), 'alladhī');
  assert.equal(bwToTranslitSurface('baniY^'), 'banī');
});
test('translit: ى with a vowel or shadda is the consonant y', () => {
  assert.equal(bwToTranslitSurface('hiYa'), 'hiya');
  assert.equal(bwToTranslitSurface('waliY~N'), 'waliyyun');
  assert.equal(bwToTranslitSurface('{ln~abiY~u'), 'an-nabiyyu');
});
test('translit: ى with sukun after fatha is the diphthong ay', () => {
  assert.equal(bwToTranslitSurface("$aYo'N"), 'shayʾun');
});
test('translit: final uw / iy are long vowels', () => {
  assert.equal(bwToTranslitSurface('*uw'), 'dhū');
});
test('translit: initial hamzat al-wasl is i, except the article al-', () => {
  assert.equal(bwToTranslitSurface('{bonu'), 'ibnu');
  assert.equal(bwToTranslitSurface('{t~aqaY`'), 'ittaqā');
  assert.equal(bwToTranslitSurface('{loHamodu'), 'al-ḥamdu');
});
test('translit: no article hyphen on words that only start with a-l or a-n', () => {
  assert.equal(bwToTranslitSurface('>aloqaY'), 'alqā');
  assert.equal(bwToTranslitSurface('>an~a'), 'anna');
});
test('translit: Allah has its long ā', () => {
  assert.equal(bwToTranslitSurface('{ll~ahu'), 'allāhu');
  assert.equal(bwToTranslitSurface('lil~ahi'), 'lillāhi');
});
test('translit: al-lahw is not Allah', () => {
  assert.equal(bwToTranslitSurface('{ll~ahowi'), 'allahwi');
  assert.equal(bwToTranslitSurface('{ll~ahum~a'), 'allāhumma');
});
