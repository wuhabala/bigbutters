// Run after pnpm build. Guard legacy permalinks independently of the collection loader.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const published = {
  '/topics/aix-education/': 12,
  '/topics/road-to-reality/': 2,
  '/topics/inv-culture/': 1,
  '/research/ai-safety-boundary/': 9,
  '/research/aix-education-family-guide/': 7,
};
const hidden = [
  '/topics/test-topic/', '/topics/regulation-archipelago/',
  '/research/aix-literature/', '/research/foucault-studies/', '/research/ai-ethics-research/',
];
const html = path => readFileSync(`dist${path}index.html`, 'utf8');
const archive = JSDOM.fragment(html('/archive/'));
const routes = ['/', '/about/', '/archive/', '/topics/', '/research/'];

for (const [path, count] of Object.entries(published)) {
  const articles = readdirSync('src/content' + path)
    .filter(file => /\.mdx?$/.test(file) && !file.startsWith('index.'))
    .map(file => path + file.replace(/\.mdx?$/, '/'));
  assert.equal(path === '/topics/inv-culture/' ? 1 : articles.length, count, path);
  routes.push(path, ...articles);
  for (const url of [path, ...articles]) {
    assert.equal(archive.querySelectorAll(`main a[href="${url}"]`).length, 1, url);
  }
}
for (const path of hidden) {
  assert(!existsSync('dist' + path), `Hidden directory was published: ${path}`);
}

const home = JSDOM.fragment(html('/'));
const heading = home.querySelector('h1')?.textContent ?? '';
assert.match(heading, /大大黄油/);
assert(!heading.includes('个人作品展'), 'Masthead should not render 个人作品展 badge');
assert(home.querySelector('#work-title'));
assert.equal(!!home.querySelector('a[href="#more"]'), !!home.querySelector('#more'));
assert(!home.querySelector('a[href^="/topics/"], a[href^="/research/"]'));
const soup = existsSync('dist/soup/index.html');
assert.equal(!!home.querySelector('a[href="/soup/"]'), soup);
if (!soup) assert(home.querySelector('button[disabled], .unavailable'));

let links = 0;
for (const path of routes) {
  const source = html(path);
  for (const prefix of hidden) assert(!source.includes(prefix), `${path} leaks ${prefix}`);
  const doc = JSDOM.fragment(source);
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    const url = new URL(href, 'https://bigbutters.top' + path);
    if (url.origin !== 'https://bigbutters.top') continue;
    const target = decodeURIComponent(url.pathname);
    const file = target.endsWith('/') ? target + 'index.html' : target;
    assert(existsSync('dist' + file), `${path} → ${href}`);
    if (url.hash && target === path) {
      assert(doc.getElementById(decodeURIComponent(url.hash.slice(1))), `${path} → ${href}`);
    }
    links++;
  }
}
console.log(`Verified ${routes.length} pages, ${links} internal links, ${hidden.length} hidden directories and ${soup ? 'active' : 'disabled'} game entry.`);
