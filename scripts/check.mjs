import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'dist');
const expected=["assets/product/record-editor.webp","assets/product/backup-and-sync.jpg","assets/product/household-share-poster.jpg","assets/product/portfolio-drawdown.jpg","assets/product/retirement-timeline.jpg",'.nojekyll','404.html','assets/icon-180.png','assets/icon-64.png','index.html','privacy/index.html','support/index.html','features/index.html','product.css','product.js','themes.js','robots.txt','sitemap.xml',...["assets/product/blueprint-canvas.webp","assets/product/aio-assistant-example.png","assets/product/coastal-pearl-assets.webp","assets/product/coastal-pearl-budget.webp","assets/product/coastal-pearl-home.webp","assets/product/coastal-pearl-planning.webp","assets/product/dollar-dark-assets.webp","assets/product/dollar-dark-budget.webp","assets/product/dollar-dark-home.webp","assets/product/dollar-dark-planning.webp","assets/product/dollar-light-assets.webp","assets/product/dollar-light-budget.webp","assets/product/dollar-light-home.webp","assets/product/dollar-light-planning.webp","assets/product/graphite-titanium-assets.webp","assets/product/graphite-titanium-budget.webp","assets/product/graphite-titanium-home.webp","assets/product/graphite-titanium-planning.webp","assets/product/ivory-champagne-assets.webp","assets/product/ivory-champagne-budget.webp","assets/product/ivory-champagne-home.webp","assets/product/ivory-champagne-planning.webp","assets/product/midnight-aurora-assets.webp","assets/product/midnight-aurora-budget.webp","assets/product/midnight-aurora-home.webp","assets/product/midnight-aurora-planning.webp","assets/product/report-custom-statement.webp","assets/product/report-net-worth-statement.webp","assets/product/report-opportunity-comparison.webp","assets/product/report-rental-analysis.webp","assets/product/santorini-dark-assets.webp","assets/product/santorini-dark-budget.webp","assets/product/santorini-dark-business-results.webp","assets/product/santorini-dark-business.webp","assets/product/santorini-dark-debt.webp","assets/product/santorini-dark-dollar.webp","assets/product/santorini-dark-freedom-results.webp","assets/product/santorini-dark-freedom.webp","assets/product/santorini-dark-home.webp","assets/product/santorini-dark-life.webp","assets/product/santorini-dark-opportunity.webp","assets/product/santorini-dark-planning.webp","assets/product/santorini-dark-projection-results.webp","assets/product/santorini-dark-projection.webp","assets/product/santorini-dark-rental-results.webp","assets/product/santorini-dark-rental.webp","assets/product/santorini-dark-stress.webp","assets/product/santorini-light-assets.webp","assets/product/santorini-light-budget.webp","assets/product/santorini-light-home.webp","assets/product/santorini-light-planning.webp"],...["assets/product/cash-flow-calendar.png","assets/product/bill-reminders.webp","assets/product/guided-setup.webp","assets/product/historical-balances.webp","assets/product/transaction-analysis.webp","assets/product/assistant-current.webp"],...["assets/product/black-copper-home.webp","assets/product/black-copper-budget.webp","assets/product/black-copper-assets.webp","assets/product/black-copper-planning.webp","assets/product/lavender-slate-home.webp","assets/product/lavender-slate-budget.webp","assets/product/lavender-slate-assets.webp","assets/product/lavender-slate-planning.webp"],...['current-home','current-budget','current-calendar','current-assets','social-preview','assistant-budget-change','blueprint-ownership','home-trends','blueprint-holdings','blueprint-holdings-mobile'].map(name=>'assets/product/'+name+'.webp'),...['net-worth','rental','opportunity','blueprint','investment'].flatMap(name=>['pdf','webp'].map(ext=>'assets/product/sample-'+name+'.'+ext)),...["assets/product/screen-home.webp","assets/product/screen-budget-and-cash-flow.webp","assets/product/screen-assets-and-liabilities.webp","assets/product/screen-retirement-planning.webp","assets/product/screen-debt-payoff-strategies.webp","assets/product/screen-financial-simulator.webp","assets/product/screen-business-and-rental-analysis.webp","assets/product/screen-blueprint.webp","assets/product/screen-financial-reports.webp","assets/product/screen-privacy.webp","assets/product/screen-cash-flow-calendar.webp","assets/product/screen-rental-analysis.webp","assets/product/screen-opportunity-comparison.webp","assets/product/screen-upcoming-income.webp","assets/product/screen-guided-homeownership.webp","assets/product/screen-emergency-fund-coverage.webp","assets/product/screen-statement-analyzer.webp"]].sort();
function list(d,p=''){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(d,e.name),p+e.name+'/'):[p+e.name]);}
assert.deepEqual(list(out).sort(),expected,'Deployment allowlist');
const pages=['index.html','features/index.html','privacy/index.html','support/index.html'];
const read=file=>fs.readFileSync(path.join(out,file),'utf8');
for(const page of pages){
 const html=read(page),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.ok(html.includes('lang="en"')&&html.includes('name="viewport"'));
 assert.ok(!/Prepublication|placeholder|to be set|must be finalized|<!--|Beta information|Beta Access/i.test(html),'No public draft instructions or removed CTAs');
 assert.equal((html.match(/name="description"/g)||[]).length,1);
 assert.ok(html.includes('property="og:image"')&&html.includes('rel="canonical"'));
 assert.ok(!/<form\b|<iframe\b|<script[^>]+src="https:/i.test(html));
 assert.equal((html.match(/<nav[\s\S]*?<\/nav>/)||[''])[0].match(/<a /g)?.length,4);
 assert.ok(!/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]+|BEGIN PRIVATE KEY/.test(html));
 const base=new URL(page.includes('/')?'../':'./','https://local.invalid/'+page);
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
for(const name of ['Your Financial Life','No Subscription','Make It Yours','Available by Invitation'])assert.ok(home.includes(name));
const features=read('features/index.html');
for(const name of ['Financial Planning Tools','Opportunity Comparison','The Blueprint','Sample Financial Reports','App Screenshots'])assert.ok(features.includes(name));
assert.ok(home.includes('fictional data'));
assert.ok(privacy.includes('id="policy-information"')&&privacy.includes('id="policy-retention"'));
assert.ok(!/<details\b[^>]*\bopen(?:[\s=>])/i.test(support),'FAQs start collapsed');
assert.ok(support.includes('aiofinancesupport@gmail.com')&&support.includes('Request a Feature'));
const js=['product.js','themes.js'].map(read).join('\n');assert.ok(!/fetch\(|XMLHttpRequest|localStorage|document.cookie|sendBeacon|WebSocket/.test(js));
const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8').replace(/^\uFEFF/,''));
if(config.privacyEffectiveDate===null){assert.ok(!privacy.includes('Effective date:')&&!privacy.includes('class="policy-status"'));const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs'),'--publish'],{encoding:'utf8'});assert.notEqual(result.status,0);assert.ok(result.stderr.includes('Publication blocked'));}
const total=expected.reduce((sum,p)=>sum+fs.statSync(path.join(out,p)).size,0);assert.ok(total<4500000);
console.log('PASS: build artifact allowlist, shared content, routes and fragments, navigation, privacy wording, no placeholders, assets, no trackers, and publication-date guard. '+total+' bytes total.');
