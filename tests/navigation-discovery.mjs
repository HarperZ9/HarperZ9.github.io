import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderNav } from '../system/nav.js';

test('compact menu leads to the full font and product route catalog', () => {
  const mount = { innerHTML: '', querySelector() { return null; } };
  renderNav({ location: { pathname: '/catalog.html' }, getElementById() { return mount; } });
  const menu = mount.innerHTML.split('<div class="sn-more-list"')[1];
  assert.ok(menu, 'shared menu renders');
  const hrefs = [...menu.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(hrefs).size, hrefs.length, 'Menu repeats destinations');
  for (const href of ['flywheel.html', 'fonts.html', 'site-index.html']) {
    assert.ok(hrefs.includes(href), `Missing ${href}`);
  }
  assert.equal(hrefs.filter(href => href === 'fonts.html').length, 1, 'Fonts route should appear once');
  const index = readFileSync(new URL('../site-index.html', import.meta.url), 'utf8');
  // typeface.html retired to a redirect on 2026-11-02; the index lists the page it forwards to, never a redirect.
  assert.ok(!index.includes('href="typeface.html"'), 'Index lists a redirect page');
  for (const href of ['/buildlang.html', '/flywheel.html', '/elements.html', '/publications.html', '/security.html', '/portfolio.html']) {
    assert.ok(index.includes(`href="${href}"`), `Index omits ${href}`);
  }
  assert.doesNotMatch(menu, /workspace\.html/, 'Font discovery must not depend on the absent workspace route');
});
