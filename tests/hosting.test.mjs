import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import {publicText,publicProposalUrl} from '../site-response.mjs';

const root = new URL('../', import.meta.url);
let server, base;
before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: root, env: { ...process.env, NODE_ENV: 'production', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [ready] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(5000) });
  base = 'http://127.0.0.1:' + ready.toString().match(/port (\d+)/)[1];
});
after(() => server?.kill());

test('production serves identical HTML over Brotli, gzip and plain HTTP and revalidates it', async () => {
  const plain = await fetch(base, { headers: { 'Accept-Encoding': 'identity' } });
  const html = await plain.text();
  assert.equal(plain.headers.get('cache-control'), 'no-cache');
  assert.equal(plain.headers.get('content-encoding'), null);
  assert.ok(html.includes('href="#produtos"'));
  assert.ok(html.includes('href="https://gabrielsantanabr.github.io/matriz/contact.html"'));
  for (const [accept, expected] of [['gzip, br', 'br'], ['br;q=0, gzip', 'gzip'], ['br;q=0.2, gzip;q=0.9', 'gzip']]) {
    const response = await fetch(base, { headers: { 'Accept-Encoding': accept } });
    assert.equal(response.headers.get('content-encoding'), expected);
    assert.equal(response.headers.get('vary'), 'Accept-Encoding');
    assert.ok(Number(response.headers.get('content-length')) < Buffer.byteLength(html) / 2);
    assert.equal(await response.text(), html);
  }
  const check = await fetch(base, { headers: { 'If-None-Match': plain.headers.get('etag') } });
  assert.equal(check.status, 304);
  assert.equal(await check.text(), '');
});

test('the sharing address serves the home directly with a separate Open Graph URL and cache entry', async () => {
  const host = 'https://matriz.up.railway.app';
  const headers = { 'User-Agent': 'WhatsApp/2.26 A' };
  const rootResponse = await fetch(base, { headers });
  const home = await rootResponse.text();
  const alias = await fetch(base + '/inicio', { headers, redirect: 'manual' });
  assert.equal(alias.status, 200);
  assert.notEqual(alias.headers.get('etag'), rootResponse.headers.get('etag'));
  const html = await alias.text();
  assert.ok(html.includes('property="og:url" content="' + host + '/inicio"'));
  assert.equal(html.replace(host + '/inicio"', host + '/"'), home);
  assert.equal(await (await fetch(base + '/?v=cartao')).text(), home);
  const cover = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal(cover.origin, host);
  assert.equal(cover.pathname, '/assets/brand/matriz-cartao.jpg');
  for (const [path, mime] of [[cover.pathname+cover.search, 'image/jpeg'], ['/assets/brand/matriz-share.png', 'image/png']]) {
    const image = await fetch(base+path, { headers });
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('content-type'), mime);
    assert.equal(image.headers.get('cache-control'), 'no-cache');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), await readFile(new URL(path.slice(1), root)));
  }
});

test('only matching versions get immutable caching, including under the Pages prefix', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const paths = html.match(/assets\/(?:css|js)\/[\w.-]+\?v=[a-f0-9]+/g);
  assert.ok(paths.length > 1);
  for (const path of paths) {
    const response = await fetch(base + '/matriz/' + path, { method: 'HEAD' });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control'), /max-age=31536000, immutable/);
    assert.equal(await response.text(), '');
  }
  const stale = await fetch(base + '/' + paths[0] + '0', { method: 'HEAD' });
  assert.equal(stale.headers.get('cache-control'), 'no-cache');
  for (const path of ['assets/brand/logo-matriz-96.webp', 'assets/fonts/inter-400.woff2']) {
    const media = await fetch(base + '/' + path, { method: 'HEAD' });
    assert.match(media.headers.get('cache-control'), /public, max-age=\d+/);
    assert.equal(media.headers.get('content-encoding'), null);
  }
});

test('proposal links go straight to the public form and bookmarked URLs keep their context', async () => {
  const form = 'https://gabrielsantanabr.github.io/matriz/contact.html';
  for (const path of ['trafego-pago.html', 'assets/demos/trafego/']) {
    const html = await (await fetch(base + '/' + path)).text();
    assert.ok(html.includes('href="' + form + '?service=trafego&amp;project='));
  }
  const redirect = await fetch(base + '/contact.html?service=trafego&email=private', { redirect: 'manual' });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), form + '?service=trafego');
  assert.equal(redirect.headers.get('cache-control'), 'no-store');
  const demo = await fetch(base + '/assets/demos/trafego?foo=1', { redirect: 'manual' });
  assert.equal(demo.status, 308);
  assert.equal(demo.headers.get('location'), '/assets/demos/trafego/?foo=1');
});

test('errors and test pages stay outside the public cache through every alias', async () => {
  for (const path of ['missing.html', '__qa/', 'matriz/__qa/contact.html', 'dataforge-portfolio/__research/clientflow/', 'assets/%2e%2e%2fpackage.json']) {
    const response = await fetch(base + '/' + path);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('Railway error pages and metadata use the root while static Pages files retain their prefix',()=>{
  const source=Buffer.from('<link href="/matriz/assets/css/matriz.css"><a href="/matriz/index.html">Início</a><link rel="canonical" href="https://gabrielsantanabr.github.io/matriz/404.html">');
  assert.equal(publicText(source),source);
  const result=publicText(source,true).toString();
  assert.ok(result.includes('href="/assets/css/matriz.css"'));
  assert.ok(result.includes('href="/index.html"'));
  assert.ok(result.includes('href="https://matriz.up.railway.app/404.html"'));
  assert.ok(!result.includes('/matriz/'));
});
test('Railway robots rules protect the actual root routes',()=>{
  const source=Buffer.from('Disallow: /matriz/thanks.html\nDisallow: /matriz/project.html\nSitemap: https://gabrielsantanabr.github.io/matriz/sitemap.xml\n');
  assert.equal(publicText(source,true).toString(),'Disallow: /thanks.html\nDisallow: /project.html\nSitemap: https://matriz.up.railway.app/sitemap.xml\n');
});

test('the public form retains proposal context when opened from Railway', () => {
  const params = new URLSearchParams({service:'trafego', project:'Reformas & pintura', plan:'R$ 900 por mês', objetivo:'Atrair contatos', email:'omit@example.test'});
  const target = new URL(publicProposalUrl(params));
  assert.equal(target.origin + target.pathname, 'https://gabrielsantanabr.github.io/matriz/contact.html');
  params.delete('email');
  assert.deepEqual([...target.searchParams], [...params]);
});

test('the public marketing route, legacy page and sitemap use a single canonical URL',async()=>{
  const clean=await fetch(base+'/marketing');
  const original=await fetch(base+'/trafego-pago.html');
  assert.equal(clean.status,200);
  const html=await clean.text();
  assert.equal(await original.text(),html);
  assert.ok(html.includes('rel="canonical" href="https://matriz.up.railway.app/marketing"'));
  assert.ok(html.includes('property="og:url" content="https://matriz.up.railway.app/marketing"'));
  assert.ok(html.includes('/assets/brand/matriz-cartao.jpg?v='));
  assert.ok(!html.includes('trafego-pago.html'));
  const map=await (await fetch(base+'/sitemap.xml')).text();
  assert.ok(map.includes('<loc>https://matriz.up.railway.app/marketing</loc>'));
  const alias=await fetch(base+'/marketing/?pacote=meta-site',{redirect:'manual'});
  assert.equal(alias.status,308);
  assert.equal(alias.headers.get('location'),'/marketing?pacote=meta-site');
});

test('campaign links preserve the plan without forwarding fields from the diagnosis',async()=>{
  const redirect=await fetch(base+'/contact.html?service=trafego&pacote=meta-site&phone=private&email=private&notes=private',{redirect:'manual'});
  assert.equal(redirect.headers.get('location'),'https://gabrielsantanabr.github.io/matriz/contact.html?service=trafego&pacote=meta-site');
});
