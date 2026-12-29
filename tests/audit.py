"""Release gates. Python 3.12+ and Node 22+, without third-party packages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote, parse_qs
import hashlib, json, re, struct, subprocess, sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'dist' if '--dist' in sys.argv else ROOT
BASE = 'https://gabrielsantanabr.github.io/matriz/'
failures = []
def require(condition, message):
    if not condition: failures.append(message)

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.ids, self.nodes, self.text, self.stack = path, set(), [], [], []
        self.choices = {}
        self.current_select = None
        self.feed(path.read_text())
        require(not self.stack, f'{path.name}: unclosed tags {self.stack}')
    def handle_starttag(self, tag, attrs):
        if tag not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}: self.stack.append(tag)
        a = dict(attrs)
        if tag == 'select':
            self.current_select = a.get('id')
            self.choices[self.current_select] = []
        if tag == 'option' and self.current_select is not None:
            self.choices[self.current_select].append(a)
        self.nodes.append((tag, a))
        if a.get('id'):
            require(a['id'] not in self.ids, f'{self.path.name}: duplicate ID {a["id"]}')
            self.ids.add(a['id'])
        require('style' not in a and not any(k.lower().startswith('on') for k in a), f'{self.path.name}: inline executable markup')
        if tag == 'script': require(bool(a.get('src')), f'{self.path.name}: inline script')
        if tag == 'a' and a.get('target') == '_blank':
            require({'noopener','noreferrer'} <= set(a.get('rel','').split()), f'{self.path.name}: unprotected external link')
        if tag == 'img': require(all(k in a for k in ['alt','width','height']), f'{self.path.name}: image needs alt/dimensions')
    def handle_endtag(self, tag):
        if tag == 'select': self.current_select = None
        require(bool(self.stack) and self.stack[-1] == tag, f'{self.path.name}: invalid closing tag {tag}')
        if self.stack and self.stack[-1] == tag: self.stack.pop()
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if self.stack and self.stack[-1] == tag: self.stack.pop()
    def handle_data(self, text): self.text.append(text)
    def matching(self, tag, **attrs):
        return [a for t,a in self.nodes if t == tag and all(a.get(k) == v for k,v in attrs.items())]

pages = {p.name: Page(p) for p in sorted(PUBLIC.glob('*.html'))}
require(len(pages) == 27, 'Expected 27 HTML pages, including four products and paid traffic')
for required in ['index.html','prices.html','contact.html','thanks.html','404.html','project.html','privacy.html','security.html','repertoire.html','sicma.html','trafego-pago.html']:
    require(required in pages, f'Missing required route {required}')

def local_target(source, value):
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        if not value.startswith(BASE): return None, parsed.fragment
        path = PUBLIC / unquote(parsed.path.removeprefix('/matriz/'))
    else:
        raw = unquote(parsed.path)
        if raw.startswith('/matriz/'): path = PUBLIC / raw.removeprefix('/matriz/')
        elif raw.startswith('/'): path = PUBLIC / raw.lstrip('/')
        else: path = source.parent / raw if raw else source
    if path.is_dir(): path /= 'index.html'
    return path, unquote(parsed.fragment)

for name, page in pages.items():
    for tag, attrs in [('html',{'lang':'pt-BR'}),('h1',{}),('main',{'id':'main-content'}),('title',{})]:
        require(len(page.matching(tag,**attrs)) == 1, f'{name}: semantic {tag}')
    require(page.matching('a',href='#main-content'), f'{name}: skip link')
    expected = BASE + ('' if name == 'index.html' else name)
    require(page.matching('link',rel='canonical',href=expected), f'{name}: canonical')
    for key in ['description','twitter:title','twitter:description','twitter:image','twitter:card','twitter:image:alt']:
        require(any(a.get('content') for a in page.matching('meta',name=key)), f'{name}: {key}')
    for key in ['og:title','og:description','og:image','og:image:alt','og:site_name']:
        require(any(a.get('content') for a in page.matching('meta',property=key)), f'{name}: {key}')
    require(page.matching('meta',property='og:url',content=expected), f'{name}: OG URL')
    require(not re.search(r'\bDataForge\b',' '.join(page.text),re.I), f'{name}: obsolete visible brand')
    require(page.matching('link',rel='icon',type='image/png'), f'{name}: PNG favicon')
    csp_nodes = page.matching('meta',**{'http-equiv':'Content-Security-Policy'})
    csp = csp_nodes[0].get('content','') if csp_nodes else ''
    directives = dict((tokens[0],' '.join(tokens[1:])) for part in csp.split(';') if (tokens := part.strip().split()))
    for key,value in {'default-src':"'self'",'base-uri':"'none'",'object-src':"'none'",'frame-src':"'none'",'script-src':"'self'",'style-src':"'self'",'font-src':"'self'",'img-src':"'self'",'worker-src':"'none'"}.items():
        require(directives.get(key) == value, f'{name}: restrictive CSP {key}')
    for key in ['connect-src','form-action']:
        require(directives.get(key) == ('https://api.web3forms.com' if name == 'contact.html' else "'none'"), f'{name}: CSP {key}')
    require('upgrade-insecure-requests' in directives, f'{name}: HTTPS policy')
    for tag,a in page.nodes:
        if tag == 'img' and a.get('srcset'):
            require(a.get('sizes'), f'{name}: responsive image needs sizes')
            for candidate in a['srcset'].split(','):
                image,descriptor=candidate.strip().split()
                target,_=local_target(page.path,image)
                require(target is not None and target.exists() and re.fullmatch(r'\d+w',descriptor), f'{name}: invalid responsive image {candidate}')
        for attribute in ['href','src','action']:
            value = a.get(attribute)
            if value is None: continue
            require(bool(value) and not value.startswith(('javascript:','http:','data:')), f'{name}: unsafe/empty {attribute}')
            target,fragment = local_target(page.path,value)
            if target:
                require(target.exists(), f'{name}: broken {attribute}={value}')
                if fragment and target.name in pages: require(fragment in pages[target.name].ids, f'{name}: broken fragment {value}')
            if tag == 'script': require(target is not None, f'{name}: remote script')
        for attribute in ['aria-controls','aria-describedby','aria-labelledby']:
            for ref in a.get(attribute,'').split(): require(ref in page.ids, f'{name}: invalid {attribute}={ref}')

home = pages['index.html']
repertoire = pages['repertoire.html']
for anchor in ['inicio','solucoes','cases','repositorios','processo','proof-title','cta-title','year']:
    require(anchor in home.ids, f'Legacy home anchor missing: {anchor}')
traffic = pages['trafego-pago.html']
require(home.matching('a', href='trafego-pago.html', **{'class':'button primary'}), 'Home hero needs a direct advertising entry')
steps = traffic.matching('input', type='radio', name='exemplo-anuncio')
require(len(steps)==3 and sum('checked' in step for step in steps)==1, 'Ad journey needs three stages and one starting view')
for step in steps:
    require(traffic.matching('label', **{'for':step['id']}), 'Each stage needs a usable label')
require({'gestao','investimento','relatorio','duvidas-trafego','visao-geral','google-ads','meta-ads','crm','leads','sites-campanha','automacao','dados','simulador','planos','diagnostico'} <= traffic.ids, 'Paid traffic needs scope, costs, report and FAQ')
packages = {a['data-pick']:a['data-services'].split('|') for a in traffic.matching('a') if 'data-services' in a}
require(set(packages) == {'google','meta','completo','completo-site','google-site','meta-site','crm','growth'}, 'Marketing plans and sites')
topics = [a['value'] for a in traffic.matching('input',name='services')]
require(len(topics)==6 and all([t for t in topics if t in choice]==choice for choice in packages.values()), 'Each plan must preselect its diagnosis inputs')
require({a.get('data-key') for a in pages['contact.html'].choices['pacote'] if a.get('value')}==set(packages), 'Proposal and diagnosis plan IDs must agree')
require(any('required' in a for a in traffic.matching('input',name='consent',type='checkbox')), 'Diagnosis needs consent')
require(len(traffic.matching('details',name='resposta'))>=16, 'Marketing FAQ needs commercial guidance')
require({a['value'] for a in traffic.choices['placement']}=={'instagram','stories','reels','facebook','formulario','whatsapp'} and [a.get('data-stage') for a in traffic.matching('section') if 'data-stage' in a]==list('01234'), 'Marketing demonstrations missing')
require({'growth','lead-history','flow-state','estimate-label'} <= traffic.ids and all('growth-'+str(i) in traffic.ids for i in range(1,7)), 'Growth and demonstrations need accessible detail views')
require(len(traffic.choices['search-sector'])==5 and len(traffic.choices['flow-type'])==6, 'Campaign examples and sales automations missing')
require({a.get('data-mode') for a in traffic.matching('button') if 'data-mode' in a}=={'list','board'}, 'Both CRM layouts must be available')
require([a['data-inbox'] for a in traffic.matching('button') if 'data-inbox' in a]==list('012345'), 'Six example sources must be selectable')
values={a['id']:a for a in traffic.matching('input',type='number') if a.get('id','').startswith('sim-')}
ranges={a['data-for']:a for a in traffic.matching('input',type='range') if 'data-for' in a}
require(len(values)==5 and values.keys()==ranges.keys() and all(ranges[k].get('aria-label') and ranges[k]['value']==v['value'] and float(ranges[k]['data-increment'])>0 for k,v in values.items()), 'Simulator sliders must match their numeric controls')
lab_path = 'assets/js/marketing-demos.js'
lab_url = lab_path+'?v='+hashlib.sha256((PUBLIC/lab_path).read_bytes()).hexdigest()[:12]
require(traffic.matching('div', **{'data-modules':lab_url}) and not traffic.matching('script', src=lab_url), 'Marketing exercises should load on demand and use the file hash')
focus = traffic.matching('input', type='radio', name='foco')
require(len(focus)==2 and sum('checked' in step for step in focus)==1, 'Ad focus needs two alternatives and one default')
simulator = Page(PUBLIC/'assets/demos/trafego/index.html')
scenarios = {a.get('data-example') for a in simulator.choices['sector'] if 'data-example' in a}
require(scenarios == {'materiais','instalacao'}, 'Both campaign examples must be available in the simulator')
for example in scenarios:
    require(traffic.matching('a', href='assets/demos/trafego/?exemplo='+example), 'Campaign example needs a simulator link')
    require(traffic.matching('label', **{'for':'foco-'+example}), 'Campaign example needs a label')
for option in simulator.choices['sector']:
    require(all(option.get(key) for key in ('data-query','data-headline','data-ad')), 'Each example needs its own search and ad')
requests = [urlsplit(a['href']) for a in traffic.matching('a') if urlsplit(a['href']).path=='contact.html']
require(requests and all(parse_qs(url.query).get('service')==['trafego'] for url in requests), 'All advertising proposal links must preserve the service')
all_projects = json.loads((ROOT/'content/projects.json').read_text())
projects = [p for p in all_projects if p.get('listed',True)]
audit = json.loads((ROOT/'docs/repository-audit.json').read_text())
require(len(projects) == len(repertoire.matching('a',**{'class':'repo-row'})) == 8, 'Commercial examples must contain eight entries tied to the four products')
require(sum(bool(p.get('featured')) for p in projects) == 8, 'Expected eight commercial examples')
require(not any(p.get('fork') or p['category']=='Estudos' for p in projects), 'Course exercises and forks must not appear in the commercial portfolio')
require(audit['public_count'] == 26 and audit['repertoire_count'] == 25, 'Research counts must match evidence')
require(not repertoire.matching('a',**{'data-kind':'fork'}), 'Forks must not appear in the selected HTML')
require(not any(p['repo'] == 'GabrielSantanaBR' for p in projects), 'Profile repository is not a project')
for p in projects:
    require(repertoire.matching('a',**{'data-repo':p['repo']}), f'Missing repertoire entry {p["repo"]}')
    if p.get('page'):
        require(p['page'] in pages and p.get('evidence'), f'Missing case/evidence {p["repo"]}')
require(next(p for p in projects if p['repo'] == 'projeto_academia').get('branch') == 'feat/mvp', 'Movimento evidence belongs to feat/mvp')

catalog=json.loads((ROOT/'content/products.json').read_text())
require([p['id'] for p in catalog] == ['financeiro','sites','sistemas','planilhas'], 'Expected the four agreed product families')
require(len({p['page'] for p in catalog}) == 4, 'Each product needs its own page')
require(len([a for tag,a in home.nodes if tag=='article' and a.get('data-product')]) == 4, 'Home must offer exactly four products')
for product in catalog:
    require(product['page'] in pages, f'Missing product page: {product["name"]}')
    require(home.matching('article',**{'data-product':product['id']}), f'Missing product: {product["name"]}')
    require(any(p.get('product')==product['id'] for p in projects), f'Product needs examples: {product["name"]}')
    require(product['example_repo'] in [p['repo'] for p in projects], f'Product needs an available visual example: {product["name"]}')
require(all(p.get('product') in {x['id'] for x in catalog} for p in projects), 'Every commercial example must belong to one of the four products')
for name in ['index.html','prices.html','contact.html']:
    visible=' '.join(pages[name].text)
    require(not re.search(r'\b(?:MVP|Backend|BI|API)\b',visible), f'{name}: developer terminology must not become a product choice')

form = pages['contact.html']
fields = {a.get('name'):a for t,a in form.nodes if t in ['input','textarea','select']}
for key in ['name','email','service','message']: require(key in fields and 'required' in fields[key], f'Required field {key}')
for key in ['phone','company','budget','areas','priority','channel','maps']: require(key in fields and 'required' not in fields[key], f'Field must remain optional: {key}')
require(any('disabled' in a and 'hidden' in a for a in form.matching('fieldset', id='campaign-fields')), 'Campaign questions must be opt-in')
for key,a in fields.items():
    if a.get('type') == 'hidden': continue
    require(form.matching('label',**{'for':a.get('id')}), f'Unlabeled field {key}')
    if key in form.choices:
        choices = form.choices[key]
        require(choices and choices[0].get('value') == '' and all('value' in option for option in choices), f'Invalid choices for {key}')
    elif key != 'botcheck':
        require(a.get('maxlength'), f'Unbounded field {key}')
require('botcheck' in fields and fields['botcheck'].get('tabindex') == '-1', 'Honeypot missing or keyboard accessible')
require(form.matching('p',id='form-status',role='status'), 'Accessible form status missing')
service_values = {a.get('value') for a in form.choices['service']}
require(service_values == {'','financeiro','web','sistemas','planilhas','trafego','outro'}, 'Contact needs four products, paid traffic and help')
for page in pages.values():
    for a in page.matching('a'):
        url = urlsplit(a.get('href',''))
        if url.path.endswith('contact.html') and 'service' in parse_qs(url.query):
            require(parse_qs(url.query)['service'][0] in service_values, f'{page.path.name}: unknown service CTA')

for css in (PUBLIC/'assets/css').glob('*.css'):
    text = css.read_text()
    for value in re.findall(r'url\([\'"]?([^\)\'\"]+)',text):
        target,_ = local_target(css,value)
        require(target is not None and target.exists(), f'{css.name}: external or missing asset {value}')
    require('prefers-reduced-motion:reduce' in text, 'Reduced motion CSS missing')
require('prefers-reduced-motion: reduce' in (PUBLIC/'assets/js/site.js').read_text(), 'Reduced motion JS missing')
for js in [*(PUBLIC/'assets/js').glob('*.js'), PUBLIC/'assets/demos/trafego/simulador.js', ROOT/'server.mjs']:
    result = subprocess.run(['node','--check',str(js)],capture_output=True,text=True)
    require(result.returncode == 0, f'{js.name}: syntax {result.stderr}')
    require(not re.search(r'\.innerHTML\s*=|\beval\s*\(',js.read_text()), f'{js.name}: unsafe dynamic HTML/eval')

provenance = json.loads((ROOT/'docs/brand-provenance.json').read_text())
logo=PUBLIC/provenance['file']
data=logo.read_bytes()
require(hashlib.sha256(data).hexdigest()==provenance['sha256'], 'The supplied logo must be preserved byte-for-byte')
require(data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==tuple(provenance['dimensions']), 'Logo dimensions')
derived=json.loads((ROOT/'docs/site-asset-provenance.json').read_text())
require(derived['originalLogoSha256']==provenance['sha256'], 'Responsive assets must derive from the supplied logo')
for item in derived['assets']:
    data=(PUBLIC/item['file']).read_bytes()
    require(hashlib.sha256(data).hexdigest()==item['sha256'], f'Altered responsive asset: {item["file"]}')
    require(item['bytes']==len(data), f'Asset size mismatch: {item["file"]}')
guided_pages = {p['page']: p for p in projects if p.get('guided_demo')}
brand_card = 'assets/brand/matriz-cartao.jpg'
card = next(item for item in derived['assets'] if item['file'] == brand_card)
require((card['width'],card['height']) == (1600,840) and card['bytes'] < 250_000, 'Keep the shared card large and lightweight')
require((PUBLIC/brand_card).read_bytes().startswith(b'\xff\xd8\xff'), 'The shared card must be a JPEG')
legacy = (PUBLIC/'assets/brand/matriz-share.png').read_bytes()
require(legacy[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',legacy[16:24])==(1200,630), 'Older link previews still need a PNG')
require(len(home.matching('meta',property='og:description')[0]['content']) <= 80, 'Keep the home link description short')
for page in pages.values():
    demo = guided_pages.get(page.path.name)
    share_image = demo['share_image'] if demo else brand_card
    width, height = (demo['image_width'], demo['image_height']) if demo else (card['width'],card['height'])
    mime = 'image/jpeg' if share_image.endswith('.jpg') else 'image/png'
    require((PUBLIC/share_image).is_file(), f'{page.path.name}: missing share image')
    require(page.matching('meta',property='og:image:type',content=mime), f'{page.path.name}: wrong share image type')
    require(page.matching('meta',name='twitter:card',content='summary_large_image'), f'{page.path.name}: missing large preview')
    share_url = BASE + share_image
    if share_image == brand_card:
        share_url += '?v=' + card['sha256'][:12]
    for prop in ['og:image', 'og:image:secure_url']:
        require([tag.get('content') for tag in page.matching('meta',property=prop)] == [share_url], f'{page.path.name}: wrong {prop}')
    require(page.matching('meta',name='twitter:image',content=share_url), f'{page.path.name}: wrong Twitter image')
    require(page.matching('meta',property='og:image:width',content=str(width)) and page.matching('meta',property='og:image:height',content=str(height)), f'{page.path.name}: wrong share dimensions')
    if demo:
        require(page.matching('a',href=demo['demo']) and page.matching('button',id='copy-project'), f'{page.path.name}: missing demo actions')
        require({'visao','fluxo','recursos','arquitetura','status'} <= page.ids, f'{page.path.name}: missing project anchors')
    if any('data-preview' in a for t,a in page.nodes):
        require(page.matching('dialog',id='preview-dialog'), f'{page.path.name}: missing native image viewer')
        require(page.matching('button',id='preview-close'), f'{page.path.name}: viewer needs a close button')
        require(page.matching('button',id='preview-zoom'), f'{page.path.name}: viewer needs zoom control')
        require(any(a.get('src','').startswith('assets/js/preview.js?') or '/matriz/assets/js/preview.js?' in a.get('src','') for a in page.matching('script')), f'{page.path.name}: missing preview enhancement')
    require(any(a.get('src','').startswith('assets/js/site.js?v=') or '/matriz/assets/js/site.js?v=' in a.get('src','') for a in page.matching('script')), f'{page.path.name}: version shared JS to invalidate stale caches')
require('Java 17, Spring Boot e Gradle' not in ' '.join(pages['sicma.html'].text), 'SICMA must not describe the retired Java scaffold')
require(pages['sicma.html'].matching('img',src='assets/previews/demo-sicma.webp'), 'SICMA needs its current educational preview')
for old in ['logo-matriz.svg','favicon.svg','social-matriz.png']:
    require(not (PUBLIC/'assets/brand'/old).exists(), 'Obsolete brand asset remains: '+old)
for font in (PUBLIC/'assets/fonts').glob('*.woff2'): require(font.read_bytes()[:4] == b'wOF2', f'{font.name}: invalid WOFF2')
locs = {n.text for n in ET.parse(PUBLIC/'sitemap.xml').getroot().iter() if n.tag.endswith('}loc')}
expected = {BASE+('' if name == 'index.html' else name) for name,page in pages.items() if not page.matching('meta',name='robots',content='noindex,follow')}
require(locs == expected and len(locs) == 19, 'Sitemap must contain the 19 indexable routes')
require(f'Sitemap: {BASE}sitemap.xml' in (PUBLIC/'robots.txt').read_text(), 'Wrong robots sitemap')
require(f'Contact: {BASE}contact.html' in (PUBLIC/'.well-known/security.txt').read_text(), 'security.txt contact')
secret = re.compile(r'(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)')
scan = [*ROOT.glob('*.md'),*ROOT.glob('*.html'),*ROOT.glob('*.mjs'),*ROOT.glob('*.json')]
for folder in ['assets/js','assets/css','scripts','content','docs','.github','.openai']:
    scan.extend(p for p in (ROOT/folder).rglob('*') if p.suffix in ['.js','.css','.py','.json','.md','.yml','.yaml'])
for path in scan: require(not secret.search(path.read_text()), f'Potential privileged credential in {path.relative_to(ROOT)}')
if '--dist' in sys.argv:
    for forbidden in ['tests','scripts','docs','content','.git','.env','server.mjs','package.json','README.md']:
        require(not (PUBLIC/forbidden).exists(), f'Source included in public output: {forbidden}')
    require((PUBLIC/'dataforge-portfolio/assets/brand/logo-matriz.png').exists(), 'Deep 404 compatibility assets missing')
    require((PUBLIC/'matriz/assets/brand/logo-matriz.png').exists(), 'Current Pages 404 compatibility assets missing')
if failures: raise SystemExit('Release audit failed:\n'+'\n'.join(failures))
print(f'Release audit passed: {len(pages)} pages, four products, paid traffic, eight commercial examples, 19 sitemap URLs; links, anchors, SEO, CSP, form, original logo and assets verified.')
