// Agent-visibility edge function: serves a Markdown alternate of every HTML
// page. For each content page the build emits `<page>.md` next to the HTML
// (scripts/generate-markdown.mjs), and this function:
//
//   - answers `Accept: text/markdown` with the Markdown version (q-values
//     compared properly; on a tie Markdown wins only when the client named
//     `text/markdown` explicitly, so browsers still get HTML),
//   - sends `Vary: Accept` on both representations,
//   - sends `Link: <…>; rel="alternate"; type="text/markdown"` on HTML pages
//     and `Link: <…>; rel="canonical"` on the Markdown responses.
//
// Static assets, feeds and redirects pass through untouched.
import type { Context } from 'netlify:edge-functions';

const MD_CONTENT_TYPE = 'text/markdown; charset=utf-8';

function isMarkdownPath(path: string): boolean {
  return path.endsWith('.md');
}

function isHtmlPagePath(path: string): boolean {
  if (isMarkdownPath(path)) return false;
  const last = path.split('/').pop() ?? '';
  return path.endsWith('/') || last.endsWith('.html') || !last.includes('.');
}

function markdownPathFor(path: string): string {
  if (path.endsWith('/')) return `${path}index.md`;
  if (path.endsWith('.html')) return path.replace(/\.html$/, '.md');
  return `${path}.md`;
}

function canonicalHtmlPathFor(path: string): string {
  if (path.endsWith('/index.md')) return path.slice(0, -'index.md'.length);
  if (path.endsWith('.md')) return `${path.slice(0, -'.md'.length)}/`;
  return path;
}

interface AcceptEntry {
  type: string;
  q: number;
}

function parseAccept(header: string): AcceptEntry[] {
  return header
    .split(',')
    .map((part) => {
      const [rawType, ...params] = part.split(';');
      let q = 1;
      for (const param of params) {
        const [key, value] = param.split('=');
        if (key.trim() === 'q') {
          const parsed = Number.parseFloat(value);
          q = Number.isNaN(parsed) ? 0 : Math.min(Math.max(parsed, 0), 1);
        }
      }
      return { type: rawType.trim().toLowerCase(), q };
    })
    .filter((entry) => entry.type !== '');
}

// q-value for a MIME type, honouring exact matches over `type/*` over `*/*`.
function qualityFor(entries: AcceptEntry[], mime: string): { q: number; explicit: boolean } {
  const major = mime.split('/')[0];
  let q = -1;
  let explicit = false;
  for (const entry of entries) {
    if (entry.type === mime) {
      q = Math.max(q, entry.q);
      explicit = true;
    } else if (entry.type === `${major}/*` || entry.type === '*/*') {
      q = Math.max(q, entry.q);
    }
  }
  return { q: q < 0 ? 0 : q, explicit };
}

function prefersMarkdown(acceptHeader: string): boolean {
  const entries = parseAccept(acceptHeader);
  if (entries.length === 0) return false;
  const html = qualityFor(entries, 'text/html');
  const markdown = qualityFor(entries, 'text/markdown');
  if (markdown.q <= 0) return false; // never acceptable → caller serves HTML (a 406 is also valid)
  if (markdown.q > html.q) return true;
  // Tie: Markdown only when the client named it explicitly (not via */*).
  return markdown.q === html.q && markdown.explicit;
}

function addVaryAccept(headers: Headers): void {
  const existing = headers.get('vary');
  if (!existing) {
    headers.set('Vary', 'Accept');
  } else if (!existing.toLowerCase().split(',').map((v) => v.trim()).includes('accept')) {
    headers.set('Vary', `${existing}, Accept`);
  }
}

export default async (request: Request, context: Context): Promise<Response> => {
  const url = new URL(request.url);
  const path = url.pathname;

  if (!isMarkdownPath(path) && !isHtmlPagePath(path)) {
    return context.next();
  }

  if (isMarkdownPath(path)) {
    // Serve the built .md file with a guaranteed content type, plus Vary and
    // a canonical Link back to the HTML page.
    const res = await context.next();
    if (!res.ok) return res;
    const headers = new Headers(res.headers);
    headers.set('Content-Type', MD_CONTENT_TYPE);
    addVaryAccept(headers);
    const canonical = new URL(canonicalHtmlPathFor(path), url.origin).toString();
    headers.set('Link', `<${canonical}>; rel="canonical"`);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }

  const markdownUrl = new URL(markdownPathFor(path), url.origin).toString();
  const accept = request.headers.get('accept') ?? '';

  if (prefersMarkdown(accept)) {
    const mdResponse = await fetch(markdownUrl, { headers: { accept: '*/*' } });
    if (mdResponse.ok) {
      const headers = new Headers();
      headers.set('Content-Type', MD_CONTENT_TYPE);
      headers.set('Vary', 'Accept');
      const canonical = new URL(path, url.origin).toString();
      headers.set('Link', `<${canonical}>; rel="canonical"`);
      return new Response(await mdResponse.text(), { status: 200, headers });
    }
    // No Markdown alternate for this path — fall through to HTML.
  }

  const res = await context.next();
  const headers = new Headers(res.headers);
  addVaryAccept(headers);
  // Only advertise the alternate when it actually exists (e.g. old Jekyll
  // .html URLs that are 301s have no .md file).
  const mdExists = await fetch(markdownUrl, { method: 'HEAD', headers: { accept: '*/*' } });
  if (mdExists.ok) {
    headers.append('Link', `<${markdownUrl}>; rel="alternate"; type="text/markdown"`);
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
};

export const config = { path: '/*' };
