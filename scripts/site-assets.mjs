// Responsive encodings and share artwork; the supplied logo and previews remain untouched.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'package.json'));
const sharp=require('sharp');
const original='assets/brand/logo-matriz.png';
const logo=await fs.readFile(path.join(root,original));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const brand=JSON.parse(await fs.readFile(path.join(root,'docs/brand-provenance.json'),'utf8'));
if(hash(logo)!==brand.sha256)throw new Error('The supplied logo changed');
const assets=[];
const previewsOnly=process.argv.includes('--previews-only');
const trafficOnly=process.argv.includes('--traffic-only');
const shareOnly=trafficOnly||process.argv.includes('--share-only');
async function record(file,source,description){
 const bytes=await fs.readFile(path.join(root,file)),meta=await sharp(bytes).metadata();
 assets.push({file,source,description,width:meta.width,height:meta.height,bytes:bytes.length,sha256:hash(bytes)});
}
const buildAll = !shareOnly && !previewsOnly;
for(const width of (buildAll?[96,800]:[])){
 const file=`assets/brand/logo-matriz-${width}.webp`;
 await sharp(logo).resize(width).webp({lossless:true}).toFile(path.join(root,file));
 await record(file,original,'Logo oficial redimensionada, com transparência e codificação lossless.');
}
for(const size of (buildAll?[32,180,192]:[])){
 const file=`assets/brand/icon-${size}.png`;
 await sharp(logo).resize(size).png().toFile(path.join(root,file));
 await record(file,original,'Ícone derivado da logo oficial, sem redesenho.');
}
if (!trafficOnly && !previewsOnly) {
const image=await sharp(logo).resize(374).png().toBuffer();
const share=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#0A0B0D"/>
<rect x="64" y="65" width="7" height="30" fill="#FF402E"/>
<text x="89" y="91" font-family="DejaVu Sans,Arial,sans-serif" font-size="27" font-weight="600" letter-spacing="5" fill="#F2F1ED">MATRIZ</text>
<text x="64" y="240" font-family="DejaVu Sans,Arial,sans-serif" font-size="60" font-weight="600" letter-spacing="-2" fill="#F2F1ED">Seu negócio.</text>
<text x="64" y="318" font-family="DejaVu Sans,Arial,sans-serif" font-size="60" font-weight="600" letter-spacing="-2" fill="#FF8A45">Próximo nível.</text>
<text x="66" y="406" font-family="DejaVu Sans,Arial,sans-serif" font-size="23" fill="#ABB1B8">Sistema financeiro, sites,</text>
<text x="66" y="442" font-family="DejaVu Sans,Arial,sans-serif" font-size="23" fill="#ABB1B8">sistemas para negócios e planilhas de controle.</text>
<image x="750" y="111" width="374" height="374" href="data:image/png;base64,${image.toString('base64')}"/>
<path d="M64 531H1136" stroke="#303237"/>
<text x="66" y="579" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" fill="#ABB1B8">Quatro produtos. Um próximo passo para o seu negócio.</text>
</svg>`);
const shareFile='assets/brand/matriz-share.png';
 await sharp(share).png().toFile(path.join(root,shareFile));
 await record(shareFile,original,'Arte de compartilhamento composta por código, com a logo oficial e mensagem do site.');
}

if (!previewsOnly) {
const trafficFile='assets/brand/trafego-share.png';
const trafficArt=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#171713"/>
<g font-family="DejaVu Sans,Arial,sans-serif">
  <text x="126" y="105" font-size="31" font-weight="bold" letter-spacing="4" fill="#f6efe6">MATRIZ</text>
  <text x="64" y="268" font-size="84" font-weight="bold" letter-spacing="-5" fill="#f6efe6">Tráfego pago</text>
  <text x="64" y="366" font-size="84" font-weight="bold" letter-spacing="-5" fill="#ed884e">no Google.</text>
  <text x="68" y="500" font-size="27" fill="#e4d9cc">Gestão de campanhas de pesquisa</text>
  <rect x="693" y="141" width="440" height="345" rx="24" fill="#e9c3a5"/>
  <text x="725" y="201" font-size="20" fill="#573c27">Exemplo de busca</text>
  <rect x="721" y="232" width="384" height="57" rx="28" fill="#fff9ee"/>
  <circle cx="750" cy="258" r="8" fill="none" stroke="#563c28" stroke-width="3"/><path d="m756 265 7 7" stroke="#563c28" stroke-width="3"/>
  <text x="778" y="267" font-size="19" fill="#34281d">reforma de apartamento no Rio</text>
  <text x="725" y="343" font-size="19" fill="#62432e">Patrocinado</text>
  <text x="725" y="397" font-size="36" font-weight="bold" letter-spacing="-1" fill="#4b2a16">Reformas no Rio</text>
  <text x="726" y="438" font-size="20" fill="#473426">Peça um orçamento para sua obra.</text>
</g></svg>`);
const mark=await sharp(logo).trim().resize({height:62}).png().toBuffer();
await sharp(trafficArt).composite([{input:mark,left:65,top:56}]).png().toFile(path.join(root,trafficFile));
await record(trafficFile,original,'Capa da gestão de tráfego pago com marca oficial e exemplo ilustrativo de anúncio.');

}

for(const name of (buildAll?['finance-manager-anon','nossas-delicias','pata-companhia']:[])){
 const source=`assets/previews/${name}.webp`,meta=await sharp(path.join(root,source)).metadata();
 for(const width of [480,960]){
  if(width>=meta.width)continue;
  const file=`assets/previews/${name}-${width}.webp`;
  await sharp(path.join(root,source)).resize(width).webp({lossless:true}).toFile(path.join(root,file));
  if((await fs.stat(path.join(root,file))).size>=(await fs.stat(path.join(root,source))).size){await fs.unlink(path.join(root,file));continue;}
  await record(file,source,'Prévia responsiva redimensionada com codificação lossless; original preservado.');
 }
}

// Smaller WebP sources for the actual display sizes. The lightbox still opens
// the full screenshot, including for visitors with a low-density display.
if (!shareOnly) {
 const previews = {
  'capa-nossas-delicias': [720, 960],
  'capa-pata-companhia': [720],
  'coffee-five': [480, 720, 960],
  'painel-atendimento': [480, 720],
  'demo-movimento-v2': [480, 960],
  'demo-clientflow': [480, 960],
  'demo-sales-intelligence': [480, 960],
 };
 for (const [name, widths] of Object.entries(previews)) {
  const source = `assets/previews/${name}.webp`;
  for (const width of widths) {
   const file = `assets/previews/${name}-${width}.webp`;
   await sharp(path.join(root, source)).resize(width).webp({
    quality: 88, effort: 5, smartSubsample: true,
   }).toFile(path.join(root, file));
   await record(file, source, 'Miniatura WebP responsiva, qualidade 88. A ampliação usa a captura original.');
  }
 }
}
if(shareOnly || previewsOnly){
 const previous=JSON.parse(await fs.readFile(path.join(root,'docs/site-asset-provenance.json'),'utf8'));
 const entries=new Map(previous.assets.map(item=>[item.file,item]));
 for(const item of assets)entries.set(item.file,item);
 assets.splice(0,assets.length,...entries.values());
}
await fs.writeFile(path.join(root,'docs/site-asset-provenance.json'),JSON.stringify({builder:'scripts/site-assets.mjs',originalLogo:original,originalLogoSha256:hash(logo),method:'Logo oficial em formato sem perdas, capas sociais e miniaturas responsivas derivadas das capturas originais.',assets},null,2)+'\n');
console.log(JSON.stringify({assets:assets.map(({file,bytes,width,height})=>({file,bytes,width,height})),logoUnchanged:true}));
