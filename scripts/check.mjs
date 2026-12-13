import { siteAssets } from './site-assets.mjs';
import { platformNote, copyrightYear, featurePages, storefront } from './storefront.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'dist');
const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8').replace(/^\uFEFF/,''));
const stores=storefront(config.availability);
assert.equal(copyrightYear(new Date('2027-01-01T05:59:59Z')),'2026');
assert.equal(copyrightYear(new Date('2027-01-01T06:00:00Z')),'2027');
const pages=['index.html','features/index.html','privacy/index.html','support/index.html',...featurePages.map(([slug])=>'features/'+slug+'/index.html')];
const expected=[...siteAssets,...stores.badges,...pages,'.nojekyll','404.html','product.css','product.js','themes.js','robots.txt','sitemap.xml'].sort();
function list(d,p=''){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(d,e.name),p+e.name+'/'):[p+e.name]);}
assert.deepEqual(list(out).sort(),expected,'Deployment allowlist');
const read=file=>fs.readFileSync(path.join(out,file),'utf8');
for(const page of pages){
 const html=read(page),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(!/Dismiss Setup|Automatic Setup Tips|Skip Tutorial|Skip for Now|Start Fresh|Guided Tutorial|Start Full Tutorial|Mark Not Applicable/i.test(html), 'Keep onboarding controls in the app');
 assert.equal(ids.length,new Set(ids).size);assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.ok(html.includes('© '+copyrightYear()+' AIO Finance'));
 assert.ok(html.includes('lang="en"')&&html.includes('name="viewport"'));
 assert.ok(!/Prepublication|placeholder|to be set|must be finalized|<!--|Beta information|Beta Access/i.test(html),'No public draft instructions or removed CTAs');
 assert.equal((html.match(/name="description"/g)||[]).length,1);
 assert.ok(html.includes('property="og:image"')&&html.includes('rel="canonical"'));
 assert.ok(!/<form\b|<iframe\b|<script[^>]+src="https:/i.test(html));
 assert.match(html, /<summary>Features<\/summary>/);
 assert.ok(html.includes('href="./#availability">'+stores.label+'</a>'));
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
for (const name of ['Beyond Budgeting.', 'Your Financial Life.<br>All in One Place.', 'Spreadsheet Power.', 'Your Finances. Your Privacy. Your Control.', 'No Bank Connections', 'No Daily Transaction Logging Required', 'No Subscriptions', 'The Blueprint', 'Make it yours.', 'Create your own reports.', 'Fictional data']) assert.ok(home.replace(/<\/?span>/g,'').includes(name), name);
for (const term of ['Guided Setup','Replay a tutorial','Help &amp; Guide','Explore by Goal',stores.offer]) assert.ok(home.includes(term));
assert.ok(!home.includes('monthly plan once'));
const features=read('features/index.html');
for(const [slug,title] of featurePages) {
  assert.ok(features.includes(title));
  assert.ok(features.includes('href="features/'+slug+'/"'));
}
const planning=read('features/financial-planning/index.html');
const estate=read('features/estate-reporting/index.html');
const management=read('features/financial-management/index.html');
for(const term of ['AIO Assistant (Beta)','Statement Analyzer (Beta)','Guided Setup','Explore by Goal']) assert.ok(management.includes(term));
for(const term of ['Insurance','Master Asset Schedule','beneficiaries','policy notes stay private']) assert.ok(estate.includes(term));
for(const term of ['Sandbox','Investment Projection','Financial Freedom','Monte Carlo Analysis','Payoff vs. Investing','Cash Flow Forecast']) assert.ok(planning.includes(term));
const dollars=value=>'$'+value.toLocaleString('en-US');
assert.ok(home.includes(dollars(8000-3400-800)));
assert.ok(management.includes(dollars(385000-215000)));
assert.ok(estate.includes(dollars(660*2/12)) && estate.includes(dollars(3192/12)));
const withdrawals=36*4000+204*3000;
for(const value of [withdrawals,1200000-withdrawals,20000-4800-3200,3100+300,6700-4350-300]) assert.ok(planning.includes(dollars(value)));
// Independent cent ledger. Only the accelerated strategy rolls the card payment into the loan.
function payoff(extra){
  let car=1200000, card=300000, interest=0, months=0;
  while(car+card>0){
    assert.ok(++months<100);
    const autoInterest=Math.round(car*6/1200), cardInterest=Math.round(card*12/1200);
    interest+=autoInterest+cardInterest;
    const payment=Math.min(card+cardInterest,10000+extra);
    card+=cardInterest-payment;
    car=Math.max(0,car+autoInterest-30000-(extra ? 10000+extra-payment : 0));
  }
  return {months,interest};
}
assert.ok(estate.includes(dollars(660*2)));
assert.ok(planning.includes(dollars(5200+1500)) && planning.includes(dollars(3100+900+350)));
const basic=payoff(0), accelerated=payoff(20000);
for(const item of [basic,accelerated]) {
  assert.ok(planning.includes(dollars(item.interest/100)));
  assert.ok(home.includes(item.months+' months') && planning.includes(item.months+' months'));
}
for(const page of [home,planning]){
  assert.ok(page.includes(dollars((basic.interest-accelerated.interest)/100)));
  assert.ok(page.includes((basic.months-accelerated.months)+' months'));
}
assert.equal(platformNote({},'cloudOptions'),'');
assert.doesNotMatch(platformNote({appleCloudBackup:'supported-builds'},'cloudOptions'),/Android/);
assert.doesNotMatch(platformNote({deviceSync:'supported-builds'},'personalAndShared'),/Household Sharing/);
const pending={status:'coming-soon',url:null,priceLabel:null,launchMonth:null};
const apple={status:'live',url:'https://apps.apple.com/app/id123456789',priceLabel:'Apple price',launchMonth:'2027-01'};
const android={status:'live',url:'https://play.google.com/store/apps/details?id=com.example.finance',priceLabel:null};
for(const a of [pending,apple])for(const b of [pending,android]){
  const state=storefront({...config.availability,apple:a,android:b});
  const count=Number(a===apple)+Number(b===android);
  assert.equal(state.badges.length,count);
  assert.equal(state.label,count?'Get AIO Finance':'Availability');
  assert.equal(state.summary.includes(apple.url),a===apple);
  assert.equal(state.summary.includes(android.url),b===android);
  assert.equal(state.summary.includes('Apple price'),a===apple);
  assert.equal(state.summary.includes('See listing for local pricing'),b===android);
  assert.ok(!state.summary.includes('January'));
}
const dated=storefront({...config.availability,apple:{...pending,launchMonth:'2027-01'},android:{...pending,launchMonth:'2027-04'}});
assert.match(dated.summary,/January 2027.*April 2027/);
assert.ok(!dated.summary.includes('href='));
assert.throws(()=>storefront({...config.availability,android:{...pending,launchMonth:'2027-13'}}));
assert.throws(()=>storefront({...config.availability,apple:{...pending,priceLabel:'unconfirmed'}}));
assert.throws(()=>storefront({...config.availability,android:{...android,url:'https://example.com/store/apps/details?id=com.example.app'}}));
assert.ok(home.includes(stores.summary) && home.includes(stores.note));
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
assert.throws(()=>storefront({...config.availability,apple:{status:'live',url:'https://testflight.apple.com/join/example',priceLabel:null}}));
assert.throws(()=>storefront({...config.availability,apple:{status:'coming-soon',url:'https://apps.apple.com/',priceLabel:null}}));
if(config.privacyEffectiveDate===null){assert.ok(!privacy.includes('Effective date:')&&!privacy.includes('class="policy-status"'));const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs'),'--publish'],{encoding:'utf8'});assert.notEqual(result.status,0);assert.ok(result.stderr.includes('Publication blocked'));}
const total=expected.reduce((sum,p)=>sum+fs.statSync(path.join(out,p)).size,0);
assert.ok(total<6000000,'Bound the complete artifact, including preserved public downloads.');
const heroAssets=[...home.split('</section>')[0].matchAll(/<img class="device[^"]*"[^>]+src="([^"]+)"/g)].map(match=>match[1]);
assert.equal(heroAssets.length,1);
assert.ok(heroAssets.reduce((sum,p)=>sum+fs.statSync(path.join(out,p)).size,0)<250000,'Homepage hero asset budget.');
console.log('PASS: build artifact allowlist, shared content, routes and fragments, navigation, privacy wording, no placeholders, assets, no trackers, and publication-date guard. '+total+' bytes total.');
