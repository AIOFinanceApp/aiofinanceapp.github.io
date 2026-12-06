import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'dist');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/^\uFEFF/,'');
const config=JSON.parse(read('site.config.json'));
const date=config.privacyEffectiveDate;
const validDate=typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
if(date!==null && !validDate) throw Error('privacyEffectiveDate must be null or a real YYYY-MM-DD date.');
if(process.argv.includes('--publish') && !validDate) throw Error('Publication blocked: set the actual policy effective date after owner approval.');
const effective=validDate?'<p class="policy-status">Effective '+new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))+'</p>':'';
const shell=read('src/index.html');
const pages = [
  ['home', '', read('src/home.html'), 'AIO Finance | Private Personal Finance and Planning', 'Organize your finances, budget, explore decisions, plan for retirement and map ownership for estate planning. AIO Finance is a local-first iPhone and iPad beta.'],
  ['features', 'features', read('src/features.html'), 'Features | Budgeting, Estate Organization and Planning | AIO Finance', 'Explore cash flow, net worth tracking, retirement planning, debt payoff, estate organization and sample financial PDFs.'],
  ['privacy', 'privacy', read('src/privacy.html').replace('<!-- EFFECTIVE_DATE -->', effective), 'Privacy Policy | AIO Finance', 'Learn how AIO Finance handles local financial records, optional sync and sharing, backups, exports and website visits.'],
  ['support', 'support', read('src/support.html'), 'Support and Frequently Asked Questions | AIO Finance', 'Find help with AIO Finance beta availability, encrypted backups, phone replacement and statement imports, or report a bug.']
];
fs.mkdirSync(path.join(out,'assets'),{recursive:true});
// Remove outputs owned by the retired split stylesheet and scripts from prior local builds.
for (const retired of ['styles.css', 'app.js', 'reports.js']) fs.rmSync(path.join(out, retired), { force: true });
for(const name of ['icon-64.png','icon-180.png'])fs.copyFileSync(path.join(root,'src/assets',name),path.join(out,'assets',name));
const productFiles=['product.css','product.js','themes.js'];
for(const name of productFiles)fs.copyFileSync(path.join(root,'src',name),path.join(out,name));
fs.cpSync(path.join(root,'src/assets/product'),path.join(out,'assets/product'),{recursive:true});
const productImageRoot=path.join(out,'assets/product');
const themePreviews=fs.readdirSync(productImageRoot)
  .filter(name=>/-(home|budget|assets|planning)\.webp$/.test(name)).sort();
const versionedProductFiles=Object.fromEntries(productFiles.map(name => {
  const hash=createHash('sha256').update(fs.readFileSync(path.join(out,name)));
  if(name==='product.js'){
    for(const preview of themePreviews) hash.update(preview).update(fs.readFileSync(path.join(productImageRoot,preview)));
  }
  return [name,name+'?v='+hash.digest('hex').slice(0,16)];
}));
const site='https://aiofinanceapp.github.io/';
for(const [entry,folder,content,title,description] of pages){
  const scripts=entry==='home'?['themes.js','product.js']:[];
  const productAssets='<link rel="stylesheet" href="'+versionedProductFiles['product.css']+'">'+scripts.map(name=>'<script src="'+versionedProductFiles[name]+'" defer></script>').join('');
  const canonical=new URL(folder?folder+'/':'',site).href;
  const image = new URL('assets/product/social-preview.webp', site).href;
  const meta = [
    ['name','description',description], ['property','og:type','website'],
    ['property','og:site_name','AIO Finance'], ['property','og:title',title],
    ['property','og:description',description], ['property','og:url',canonical],
    ['property','og:image',image], ['property','og:image:width','1200'],
    ['property','og:image:height','630'], ['property','og:image:alt','AIO Finance home and budget screens with fictional financial records'],
    ['name','twitter:card','summary_large_image']
  ].map(([attribute,key,value]) => '<meta '+attribute+'="'+key+'" content="'+value+'">').join('\n');
  const schema = entry === 'home' ? '<script type="application/ld+json">'+JSON.stringify({
    '@context':'https://schema.org', '@type':'WebSite', name:'AIO Finance', url:site, description
  })+'</script>' : '';
  const target=path.join(out,folder);fs.mkdirSync(target,{recursive:true});
  let html=shell.replace('<!-- PAGE_BASE -->',folder?'<base href="../">':'').replace('<!-- PAGE_TITLE -->',title).replace('<!-- PAGE_ENTRY -->',entry).replace('<!-- PAGE_CONTENT -->',content)
   .replace('<!-- PRODUCT_ASSETS -->',productAssets).replace('<!-- PAGE_META -->',meta+schema)
   .replace('<!-- CANONICAL -->',canonical)
   .replace('<!-- BODY_CLASS -->',entry);
  if(entry==='home'){
    const previewVersion=new URL(versionedProductFiles['product.js'],site).search;
    html=html.replace('id="theme-img" loading="lazy" src="assets/product/dollar-dark-budget.webp"',
      'id="theme-img" loading="lazy" src="assets/product/dollar-dark-budget.webp'+previewVersion+'"');
  }
  if(entry==='home')html=html.replace('href="./">Home','href="./" aria-current="page">Home');
  if(folder)html=html.replace(/href="#/g,'href="'+folder+'/#');
  if(entry!=='home')html=html.replace('href="'+entry+'/">','href="'+entry+'/" aria-current="page">');
  if(/<!--|Prepublication|Website preview|to be set when|must be finalized before publication/i.test(html))throw Error('Unresolved public content in '+entry);
  fs.writeFileSync(path.join(target,'index.html'),html);
}
fs.writeFileSync(path.join(out,'.nojekyll'),'');
fs.writeFileSync(path.join(out,'404.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found — AIO Finance</title><h1>Page not found</h1><p><a href="/">Return to AIO Finance</a></p></html>');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n');
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(([,folder])=>'<url><loc>'+site+(folder?folder+'/':'')+'</loc></url>').join('')+'</urlset>');
console.log('Built static website locally. Effective date '+(validDate?'configured.':'omitted from local preview; publication blocked.'));
