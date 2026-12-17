import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const site = 'https://nirebu.com';
const read = (path) => readFile(new URL(`../dist/${path}`, import.meta.url), 'utf8');

test('llms.txt provides usage guidance and links to published resources', async () => {
  const guide = await read('llms.txt');
  assert.match(guide, /^# [^\n]+\n\n> /);
  const guidance = guide.match(/^### When to use this site\n([\s\S]+?)(?=^## )/m)?.[1];
  assert.match(guidance ?? '', /DMARC[\s\S]+Corso Ruby[\s\S]+HTTP GET[\s\S]+Accept: text\/markdown/);

  const urls = new Set();
  for (const section of guide.split(/^## .+\n/m).slice(1)) {
    for (const line of section.trim().split('\n')) {
      const entry = line.match(/^- \[[^\]]+\]\((\S+)\)(?:: .+)?$/);
      assert.ok(entry, `Invalid llms.txt file entry: ${line}`);
      const url = new URL(entry[1], site);
      assert.equal(url.origin, site);
      urls.add(url.pathname);
      const content = await read(url.pathname.slice(1));
      if (url.pathname.endsWith('.md')) assert.match(content, /^# /m, url.pathname);
    }
  }
  for (const path of ['/about/index.md', '/contact/index.md', '/privacy/index.md', '/sitemap.xml', '/rss.xml']) {
    assert.ok(urls.has(path), `Missing llms.txt link to ${path}`);
  }
});

test('homepage JSON-LD describes the Person entity', async () => {
  const home = await read('index.html');
  const schema = JSON.parse(home.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1]);
  const person = schema.find((entity) => entity['@type'] === 'Person');
  assert.equal(person?.['@context'], 'https://schema.org');
  assert.equal(person.name, 'Nicolò Rebughini');
  assert.match(person.description, /software engineer/i);
});

test('trust pages have substantial content, Markdown alternates, and discovery links', async () => {
  const [home, sitemap] = await Promise.all([read('index.html'), read('sitemap.xml')]);
  for (const route of ['about', 'contact', 'privacy']) {
    const html = await read(`${route}/index.html`);
    const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? '';
    assert.ok(main.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length >= 500, route);
    assert.ok(html.includes(`rel="alternate" type="text/markdown" href="${site}/${route}/index.md"`), route);
    assert.ok(home.includes(`href="/${route}/"`), route);
    assert.ok(sitemap.includes(`<loc>${site}/${route}/</loc>`), route);
    if (route !== 'about') assert.match(main, /href="mailto:me@nirebu\.com"/);
  }
});

test('static Markdown 404 explains the error and points to discovery resources', async () => {
  const markdown = await read('404.md');
  assert.match(markdown, /^# Page not found$/m);
  assert.match(markdown, /^That address[^\n]{20,}$/m);
  assert.match(markdown, /\]\(https:\/\/nirebu\.com\/llms\.txt\)/);
  assert.match(markdown, /\]\(https:\/\/nirebu\.com\/sitemap\.xml\)/);
});
