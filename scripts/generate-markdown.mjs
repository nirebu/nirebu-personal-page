// Post-build step: generate a Markdown alternate (`<page>.md`) for every HTML
// page in dist/, so agents can read any page as Markdown (see
// https://agent-visibility-check.netlify.app). The Markdown is derived from
// the built HTML of the same page — never from a second copy of the content.
//
// Runs as part of `npm run build` (see package.json).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

const SITE = 'https://nirebu.com';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
});
// Drop non-content chrome if we ever fall back to <body>.
turndown.remove(['script', 'style', 'noscript', 'nav', 'header', 'footer', 'button']);
// Make links absolute so they work when the Markdown is fetched standalone.
turndown.addRule('absoluteLinks', {
  filter: 'a',
  replacement: (content, node) => {
    const href = node.getAttribute('href');
    if (!href) return content;
    const absolute = new URL(href, SITE + currentPath).toString();
    return href.startsWith('#') ? content : `[${content}](${absolute})`;
  },
});
// Whole-card anchors (e.g. project/post cards) wrap block content; keep the
// inner blocks and append the URL as a plain link line instead of emitting a
// broken inline link around headings.
turndown.addRule('blockLinks', {
  filter: (node) =>
    node.nodeName === 'A' && !!node.querySelector('h1,h2,h3,h4,h5,h6,div,p,article,section'),
  replacement: (content, node) => {
    const href = node.getAttribute('href');
    const inner = content.trim();
    if (!href) return `\n\n${inner}\n\n`;
    const absolute = new URL(href, SITE + currentPath).toString();
    return `\n\n${inner}\n\n[link](${absolute})\n\n`;
  },
});

let currentPath = '/';

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

function extractMain(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0];
  return main ?? html.match(/<body[\s\S]*?<\/body>/)?.[0] ?? html;
}

function extractTitle(html) {
  return html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/&amp;/g, '&').trim() ?? '';
}

function extractDescription(html) {
  return (
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ??
    html.match(/<meta\s+content="([^"]*)"\s+name="description"/)?.[1] ??
    ''
  );
}

let count = 0;
for await (const file of htmlFiles(DIST)) {
  const rel = relative(DIST, file);
  currentPath = '/' + rel.replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '/');
  if (currentPath === '/') currentPath = '/';
  const html = await readFile(file, 'utf8');
  const title = extractTitle(html);
  const description = extractDescription(html);
  const mainHtml = extractMain(html);
  let markdown = turndown.turndown(mainHtml);
  // Collapse >2 blank lines produced around block elements.
  markdown = markdown.replace(/\n{3,}/g, '\n\n').trim();
  const hasH1 = /^#\s/m.test(markdown);
  // Don't repeat the meta description if the page body already shows it.
  const bodyHasDescription = description.length > 30 && mainHtml.includes(description.slice(0, 30));
  const header = `${hasH1 ? '' : `# ${title || 'Nicolò Rebughini'}\n\n`}${
    description && !bodyHasDescription ? `> ${description}\n\n` : ''
  }`;
  const mdFile = file.replace(/\.html$/, '.md');
  await writeFile(mdFile, `${header}${markdown}\n`);
  count++;
}
console.log(`generate-markdown: wrote ${count} Markdown alternate(s) into dist/`);
