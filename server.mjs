import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, relative } from 'node:path';
import { publicText, publicProposalUrl, servePublicFile } from './site-response.mjs';

const root = process.cwd();
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json'};
const research = resolve(root, 'tests/browser/fixtures');
const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.RAILWAY_ENVIRONMENT_ID);
const port = Number(process.env.PORT ?? 4173);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/');
    if (pathname.split('/').some(part => part === '..' || part === '.')) throw new Error('Invalid path');
    pathname = pathname.replace(/^\/(?:dataforge-portfolio|matriz)(?=\/)/, '');
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' });
      res.end();
      return;
    }
    if (isProduction && /^\/(?:__qa|__research)(?:\/|$)/.test(pathname)) {
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
      res.end('Not found');
      return;
    }
    if (isProduction && pathname === '/contact.html') {
      res.writeHead(302, {Location: publicProposalUrl(url.searchParams), 'Cache-Control': 'no-store'});
      res.end();
      return;
    }
    if (pathname === '/marketing/') {
      res.writeHead(308, { Location: url.pathname.slice(0,-1) + url.search });
      return res.end();
    }
    // The clean route and the original URL use the same cached HTML.
    if (pathname === '/marketing') pathname = '/trafego-pago.html';
    const shareHome = pathname === '/inicio';
    let directory = root, name = shareHome ? 'index.html' : pathname.replace(/^\/+/, '') || 'index.html';
    let mock = false;
    if (name === '__qa/' || name === '__qa/index.html') name = 'tests/browser/index.html';
    else if (name === '__qa/harness.js') name = 'tests/browser/harness.js';
    else if (name === '__qa/harness.css') name = 'tests/browser/harness.css';
    else if (name === '__qa/mock-contact.js') name = 'tests/browser/mock-contact.js';
    else if (name === '__qa/contact.html') { name = 'contact.html'; mock = true; }
    else if (name === '__qa/thanks.html') name = 'thanks.html';
    else if (name.startsWith('__research/') && research) {
      const match = name.match(/^__research\/(clientflow|coffee_five_site)\/(.*)$/);
      if (!match) throw new Error('Unavailable fixture');
      directory = resolve(research, match[1]); name = match[2] || 'index.html';
    } else if (!(/^(assets\/|\.well-known\/)/.test(name) || /^[a-z0-9-]+\.(html|xml|txt|webmanifest)$/.test(name))) {
      throw new Error('Unknown public route');
    }
    let file = resolve(directory, name);
    if (relative(directory, file).startsWith('..') || name.split('/').some(part => part === '.git' || part === '.env')) throw new Error('Invalid path');
    if (name.endsWith('/')) file = resolve(file, 'index.html');
    else if (!extname(file) && (await stat(file)).isDirectory()) {
      res.writeHead(308, { Location: url.pathname + '/' + url.search, 'Cache-Control': 'no-cache' });
      res.end();
      return;
    }
    const contentType = types[extname(file)] || 'application/octet-stream';
    if (isProduction) {
      await servePublicFile(req, res, file, contentType, url.searchParams.get('v'), shareHome);
      return;
    }
    let body = await readFile(file);
    if (pathname === '/__qa/thanks.html') body = Buffer.from(body.toString().replace(/((?:href|src)=")(?!(?:https?:|#))([^"]+)/g, '$1/$2'));
    if (mock) {
      body = Buffer.from(body.toString()
        .replaceAll('href="assets/', 'href="/assets/')
        .replaceAll('src="assets/', 'src="/assets/')
        .replace('connect-src https://api.web3forms.com', "connect-src 'none'")
        .replace('form-action https://api.web3forms.com', "form-action 'none'")
        .replace('action="https://api.web3forms.com/submit"', 'action="/__qa/disabled"')
        .replace(/name="access_key" value="[^"]+"/, 'name="access_key" value="matriz-local-test"')
        .replace('<script src="/assets/js/site.js', '<script src="/__qa/mock-contact.js"></script><script src="/assets/js/site.js')
        .replace('<main id="main-content" tabindex="-1">', '<main id="main-content" tabindex="-1"><p id="qa-mode" role="note">Teste local: envio externo bloqueado.</p>'));
    }
    res.writeHead(200, {'Content-Type':contentType,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(body);
  } catch {
    res.writeHead(404, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(publicText(await readFile(resolve(root, '404.html')).catch(() => Buffer.from('Not found')), isProduction));
  }
}).listen(port, '0.0.0.0', function () {
  console.log(`MATRIZ server ready on port ${this.address().port}`);
});
