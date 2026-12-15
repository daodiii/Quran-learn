import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { RESOURCE_WORDING, SCREEN_ONLY, SITE_BOOK_PDFS, resourceWording, siteBookPdfName, siteBookSlug } from './site-books.ts';

const dir = 'src/content/resources';
const guides = readdirSync(dir)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => ({ f, text: readFileSync(`${dir}/${f}`, 'utf8').replace(/^---[\s\S]*?---/, '').replace(/^import .*$/gm, '') }));

test('the hadith book keeps its old file name; the print edition and the resources book get their own', () => {
  assert.equal(siteBookPdfName('forty-hadith'), 'forty-hadith.pdf');
  assert.equal(siteBookPdfName('forty-hadith', 'print'), 'forty-hadith-print.pdf');
  assert.equal(siteBookPdfName('resources'), 'quranic-grammar-resources.pdf');
  assert.equal(siteBookSlug('resources', 'print'), 'books/resources-print');
  assert.equal(new Set(SITE_BOOK_PDFS).size, 4);
});

for (const edition of ['screen', 'print'] as const) {
  test(`every wording rule still matches a guide, and no screen-only words are left (${edition})`, () => {
    const total = RESOURCE_WORDING.map(() => 0);
    for (const g of guides) {
      const { html, hits } = resourceWording(g.text, edition);
      hits.forEach((h, i) => (total[i] += h));
      const left = html.match(SCREEN_ONLY);
      assert.equal(left, null, `${g.f} still says "${left?.[0]}" after the wording rules`);
    }
    total.forEach((h, i) => assert.ok(h > 0, `rule ${i} (${RESOURCE_WORDING[i][0]}) matches nothing; the guide text changed`));
  });
}
