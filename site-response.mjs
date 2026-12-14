import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

const proposalPage = 'https://gabrielsantanabr.github.io/matriz/contact.html';

export function publicProposalUrl(params) {
  const target = new URL(proposalPage);
  for (const key of ['service', 'project', 'plan', 'objetivo']) {
    const value = params.get(key);
    if (value) target.searchParams.set(key, value);
  }
  return target.href;
}

// Keep shared static files usable at the GitHub Pages prefix and Railway root.
export function publicText(body, production = false) {
  if (!production) return body;
  return Buffer.from(body.toString('utf8')
    .replaceAll('https://gabrielsantanabr.github.io/matriz', 'https://matriz.up.railway.app')
    .replaceAll('"/matriz/', '"/')
    .replace(/href="(?:\/|(?:\.\.\/){3})?contact\.html(?=["?#])/g, 'href="' + proposalPage)
    .replaceAll('Disallow: /matriz/', 'Disallow: /'));
}

const compressBrotli = promisify(brotliCompress);
const compressGzip = promisify(gzip);
const files = new Map();

async function prepareFile(file) {
  const extension = extname(file);
  const source = await readFile(file);
  const body = ['.html', '.xml', '.txt', '.webmanifest'].includes(extension)
    ? publicText(source, true) : source;
  const digest = createHash('sha256').update(body).digest('hex');
  const variants = { identity: body };
  if (body.length >= 512 && /\.(html|css|m?js|svg|xml|txt|json|webmanifest)$/.test(extension)) {
    [variants.br, variants.gzip] = await Promise.all([
      compressBrotli(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
      compressGzip(body),
    ]);
  }
  return { extension, digest, variants };
}

// The production filesystem is fixed per deployment. Share in-flight reads and
// encodings by resolved filename, independently of campaigns and query strings.
function loadFile(file) {
  if (!files.has(file)) {
    files.set(file, prepareFile(file).catch(error => {
      files.delete(file);
      throw error;
    }));
  }
  return files.get(file);
}

function cachePolicy(asset, version) {
  if (/^\.(css|m?js)$/.test(asset.extension) && version === asset.digest.slice(0, 12)) {
    return 'public, max-age=31536000, immutable';
  }
  if (asset.extension === '.woff2') return 'public, max-age=604800';
  if (/^\.(webp|png|jpg|ico|svg)$/.test(asset.extension)) return 'public, max-age=86400';
  return 'no-cache';
}

function selectEncoding(header, variants) {
  const weights = new Map();
  for (const entry of (header || '').toLowerCase().split(',')) {
    const [coding, quality] = entry.trim().split(/\s*;\s*q\s*=\s*/);
    weights.set(coding, quality === undefined ? 1 : Number(quality));
  }
  let selected;
  let best = 0;
  for (const coding of ['br', 'gzip', 'identity']) {
    if (!variants[coding]) continue;
    const weight = weights.get(coding) ?? weights.get('*') ?? 0;
    if (weight > best) {
      selected = coding;
      best = weight;
    }
  }
  if (selected) return selected;
  if ((weights.get('identity') ?? weights.get('*')) !== 0) return 'identity';
}

export async function servePublicFile(req, res, file, contentType, version) {
  const asset = await loadFile(file);
  const encoding = selectEncoding(req.headers['accept-encoding'], asset.variants);
  if (!encoding) {
    res.writeHead(406, { Vary: 'Accept-Encoding', 'Cache-Control': 'no-store' });
    return res.end();
  }
  const tag = '"' + asset.digest + '"';
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cachePolicy(asset, version),
    'X-Content-Type-Options': 'nosniff',
    ETag: 'W/' + tag,
    Vary: 'Accept-Encoding',
  };
  const validators = req.headers['if-none-match']?.split(',') || [];
  if (validators.some(value => ['*', tag, headers.ETag].includes(value.trim()))) {
    res.writeHead(304, headers);
    return res.end();
  }
  const body = asset.variants[encoding];
  if (encoding !== 'identity') headers['Content-Encoding'] = encoding;
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}
