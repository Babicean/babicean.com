// Run after npm run build. No browser or extra dependencies required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL('./dist/' + file, import.meta.url), 'utf8');
const home = read('index.html');
const tally = read('projects/tally/index.html');
const headers = read('_headers');
const rule = home.match(/<script type="speculationrules">([^<]+)<\/script>/)?.[1];
assert(rule, 'Expected a speculation rule on the homepage');
const digest = createHash('sha256').update(rule).digest('base64');
assert(headers.includes("'sha256-" + digest + "'"), 'Update the exact CSP hash in public/_headers');
assert.equal(JSON.parse(rule).prerender[0].where.selector_matches, 'a[data-warm-project]');
assert(!headers.match(/script-src[^;]*'unsafe-inline'/));
assert(!tally.includes('type="speculationrules"'));
const person = JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
assert.equal(person['@type'], 'Person');
assert.equal(person.url, 'https://babicean.com/');
for (const [html, cssWidth] of [[home,112],[tally,240]]) {
  const phones = [...html.matchAll(/<img [^>]*srcset="[^"]*"[^>]*>/g)].map(m => m[0]);
  assert(phones.length >= 3);
  assert.equal(phones.slice(0,3).filter(tag => tag.includes('loading="eager"')).length, 1);
  for (const tag of phones.slice(0,3)) {
    assert(tag.includes(cssWidth + 'px') && tag.includes(' ' + cssWidth * 3 + 'w'));
    assert(tag.includes('width=') && tag.includes('height=') && tag.includes('alt='));
  }
}
console.log('Checked the CSP, Person metadata and responsive Tally image markup.');
