// Responsive encodings and share artwork; the supplied logo and previews remain untouched.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES || root,'package.json'));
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
 const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
 const font=path.join(root,'assets/fonts/space-grotesk-600.woff2');
 if (!GlobalFonts.registerFromPath(font,'Matriz')) throw new Error('Missing Space Grotesk');
 const width=1600, height=840;
 const canvas=createCanvas(width,height), ctx=canvas.getContext('2d');
 function gradient(x1,y1,x2,y2,stops) {
  const paint=ctx.createLinearGradient(x1,y1,x2,y2);
  for(const [offset,color] of stops) paint.addColorStop(offset,color);
  return paint;
 }
 ctx.fillStyle=gradient(50,50,1400,790,[[0,'#ff904a'],[.4,'#fa7331'],[1,'#ea5120']]);
 ctx.fillRect(0,0,width,height);

 // Draw the stack and its print in the same tilted coordinate system.
 ctx.save();
 ctx.translate(width/2,403);
 ctx.rotate(-.095);
 function card(color,depth) {
  ctx.fillStyle=color;
  ctx.fillRect(-696+depth*.17,-382+depth,1392,764);
 }
 ctx.shadowColor='#1d0e00a6';
 ctx.shadowBlur=40;
 ctx.shadowOffsetX=5;
 ctx.shadowOffsetY=44;
 card('#120b05',21);
 ctx.shadowColor='#0c0704df';
 ctx.shadowBlur=12;
 ctx.shadowOffsetX=3;
 ctx.shadowOffsetY=11;
 card('#221810',21);
 ctx.shadowColor='transparent';
 const edge=gradient(0,-382,0,382,[[0,'#32302e'],[1,'#1b1816']]);
 for(const depth of [21,14,7]) {
  card('#110f0f',depth);
  card(edge,depth-2);
  card('#45413c',depth-6);
 }
 card(gradient(0,-480,620,360,[[0,'#32312f'],[.58,'#1b1b1b'],[1,'#101012']]),0);

 const mark=await loadImage(await sharp(logo).trim().resize({height:474}).png().toBuffer());
 ctx.drawImage(mark,-605,-255);
 ctx.font='600 221px Matriz';
 ctx.letterSpacing='18px';
 ctx.fillStyle='#faf7ee';
 ctx.fillText('MATRIZ',-278,77);
 ctx.restore();

 // A fixed seed keeps the matte paper texture identical on every export.
 ctx.fillStyle=gradient(0,0,910,640,[[0,'#00000077'],[.08,'#0000006b'],[.17,'#00000002'],
  [.38,'#ffc3840a'],[.67,'#00000000'],[.8,'#00000b18'],[1,'#00000b21']]);
 ctx.fillRect(0,0,width,height);
 const {data}=ctx.getImageData(0,0,width,height);
 // Older previews can still fetch the PNG by its original name. Use the same
 // composition before adding grain, which is expensive to store losslessly.
 const legacy='assets/brand/matriz-share.png';
 await sharp(Buffer.from(data.buffer),{raw:{width,height,channels:4}})
  .resize(1200,630).removeAlpha().png({palette:true,dither:0,compressionLevel:9}).toFile(path.join(root,legacy));
 await record(legacy,original,'Cartão atual no endereço PNG usado nas primeiras prévias da MATRIZ.');
 let seed=421;
 function random() {
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/2**32;
 }
 for(let i=0;i<data.length;i+=4) {
  const grain=(random()+random()+random()-1.5)*8;
  for(let channel=0;channel<3;channel++) data[i+channel]+=grain;
 }
 const shareFile='assets/brand/matriz-cartao.jpg';
 await sharp(Buffer.from(data.buffer),{raw:{width,height,channels:4}})
  .jpeg({quality:85,mozjpeg:true,chromaSubsampling:'4:4:4'}).toFile(path.join(root,shareFile));
 await record(shareFile,original,'Cartão da MATRIZ com símbolo oficial e tipografia Space Grotesk do site.');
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
