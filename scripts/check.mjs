import { siteAssets } from './site-assets.mjs';
import { featurePages, storefront } from './storefront.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'dist');
const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8').replace(/^\uFEFF/,''));
const stores=storefront(config.availability);
const pages=['index.html','features/index.html','privacy/index.html','support/index.html',...featurePages.map(([slug])=>'features/'+slug+'/index.html')];
const expected=[...siteAssets,...stores.badges,...pages,'.nojekyll','404.html','product.css','product.js','themes.js','robots.txt','sitemap.xml'].sort();
function list(d,p=''){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(d,e.name),p+e.name+'/'):[p+e.name]);}
assert.deepEqual(list(out).sort(),expected,'Deployment allowlist');
const read=file=>fs.readFileSync(path.join(out,file),'utf8');
for(const page of pages){
 const html=read(page),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(!/Dismiss Setup|Automatic Setup Tips|Skip Tutorial|Skip for Now|Start Fresh|Guided Tutorial|Start Full Tutorial|Mark Not Applicable/i.test(html), 'Keep onboarding controls in the app');
 assert.equal(ids.length,new Set(ids).size);assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.ok(html.includes('lang="en"')&&html.includes('name="viewport"'));
 assert.ok(!/Prepublication|placeholder|to be set|must be finalized|<!--|Beta information|Beta Access/i.test(html),'No public draft instructions or removed CTAs');
 assert.equal((html.match(/name="description"/g)||[]).length,1);
 assert.ok(html.includes('property="og:image"')&&html.includes('rel="canonical"'));
 assert.ok(!/<form\b|<iframe\b|<script[^>]+src="https:/i.test(html));
 assert.match(html, /<summary>Features<\/summary>/);
 assert.match(html, /href="\.\/#availability">Download<\/a>/);
 assert.ok(!/what[’']s new|what[s-]+new|changelog|testflight\.apple\.com|\/dispatch\//i.test(html));
 assert.ok(!/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]+|BEGIN PRIVATE KEY/.test(html));
 const base=new URL(html.match(/<base href="([^"]+)">/)?.[1] || './','https://local.invalid/'+page);
 for(const [,raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(mailto:|https:)/.test(raw))continue;
  const u=new URL(raw,base);let target=path.join(out,u.pathname);
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  assert.ok(fs.existsSync(target),'Existing internal destination: '+raw+' on '+page);
  if(u.hash){const targetHtml=fs.readFileSync(target,'utf8');assert.ok(targetHtml.includes('id="'+u.hash.slice(1)+'"'),'Anchor exists on correct destination: '+raw);}
 }
}
const home=read('index.html'),privacy=read('privacy/index.html'),support=read('support/index.html');
assert.ok(!home.includes('id="policy-information"'),'Homepage has no full policy');
for(const name of ['Beyond Budgeting','Spreadsheet Power.','Your Finances. Your Privacy. Your Control.','No Bank Connections','No Daily Transaction Logging','No Subscriptions','Make It Yours','Download AIO Finance','Planning a Move to Hawaii','Explore Sandbox','The Blueprint'])assert.ok(home.includes(name));
const features=read('features/index.html');
for(const name of ['Financial Planning Tools','Financial Management','The Blueprint','Household &amp; Privacy','App Screenshots'])assert.ok(features.includes(name));
assert.ok(home.includes('fictional data'));
assert.ok(home.includes('<h1>Beyond Budgeting</h1>'));
assert.ok(home.includes('Create your own reports.'));
assert.ok(read('features/financial-planning/index.html').includes('What if you paid $175 extra?'));
assert.match(home, /Month 1 cash flow after planned savings<\/dt><dd>−\$3,400<\/dd>/);
assert.match(home, /Lowest modeled accessible cash<\/dt><dd>\$12,000<\/dd>/);
assert.ok(home.includes('One Purchase. No Subscriptions.'));
assert.match(support, /Send Feedback, choose Report a Bug or Request a Feature, then select Prepare Email/);
assert.match(read('404.html'), /href="\/product\.css"/);
assert.match(read('404.html'), /href="\/">Return to AIO Finance/);
assert.ok(privacy.includes('id="policy-assistant"') && privacy.includes('Conversation History'), 'Preserve Assistant disclosures');
assert.ok(privacy.includes('id="policy-information"')&&privacy.includes('id="policy-retention"'));
assert.ok(!/<details\b[^>]*\bopen(?:[\s=>])/i.test(support),'FAQs start collapsed');
assert.ok(support.includes('aiofinancesupport@gmail.com')&&support.includes('Request a Feature'));
const js=['product.js','themes.js'].map(read).join('\n');assert.ok(!/fetch\(|XMLHttpRequest|localStorage|document.cookie|sendBeacon|WebSocket/.test(js));
const sitemap=read('sitemap.xml');
for(const page of pages) assert.ok(sitemap.includes('https://aiofinanceapp.github.io/'+page.replace('index.html','')));
assert.match(stores.purchasing,/store-slots/);
assert.equal((stores.purchasing.match(/Coming Soon/g)||[]).length,2-stores.badges.length);
assert.throws(()=>storefront({...config.availability,apple:{status:'live',url:'https://testflight.apple.com/join/example',priceLabel:null}}));
assert.throws(()=>storefront({...config.availability,apple:{status:'coming-soon',url:'https://apps.apple.com/',priceLabel:null}}));
if(config.privacyEffectiveDate===null){assert.ok(!privacy.includes('Effective date:')&&!privacy.includes('class="policy-status"'));const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs'),'--publish'],{encoding:'utf8'});assert.notEqual(result.status,0);assert.ok(result.stderr.includes('Publication blocked'));}
const total=expected.reduce((sum,p)=>sum+fs.statSync(path.join(out,p)).size,0);
assert.ok(total<6000000,'Bound the complete artifact, including preserved public downloads.');
const heroAssets=[...home.matchAll(/<img class="hero-device[^"]*"[^>]+src="([^"]+)"/g)].map(match=>match[1]);
assert.equal(heroAssets.length,2);
assert.ok(heroAssets.reduce((sum,p)=>sum+fs.statSync(path.join(out,p)).size,0)<250000,'Homepage hero asset budget.');
console.log('PASS: build artifact allowlist, shared content, routes and fragments, navigation, privacy wording, no placeholders, assets, no trackers, and publication-date guard. '+total+' bytes total.');
