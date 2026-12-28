import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';

const baseline=process.argv[2];
if(!baseline)throw Error('Gebruik: node tests/demo-performance.mjs <exacte baseline-checkout>');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};
const servers=[];
async function serve(root){
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    const type=mime[extname(path)];
    if(!type||!(/^(index\.html|sw\.js|manifest\.webmanifest|version\.json|(?:js|css|icons)\/[a-zA-Z0-9._/-]+)$/.test(path))||path.split('/').some(s=>s==='..'||s.startsWith('.'))){res.writeHead(404).end();return}
    try{res.writeHead(200,{'Content-Type':type}).end(await readFile(resolve(root,path)))}catch{res.writeHead(404).end()}
  });
  servers.push(server);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return 'http://127.0.0.1:'+server.address().port;
}
// Template 1.6.0 en ouder tonen het overzicht als lopende tekst, zonder grafiekkaart.
const legacySummary=!(await readFile(resolve(baseline,'js/app.js'),'utf8')).includes('drawSummary');
const password='Synthetic-demo-performance-password-42';
const now=Date.parse('2026-12-03T12:00:00Z');
const fixture=n=>Array.from({length:n},(_,i)=>({id:'perf-'+i,title:'Synthetische taak '+String(i).padStart(4,'0'),done:i%3===0,createdAt:now+i,updatedAt:now+i}));
const median=xs=>{const t=xs.slice().sort((a,b)=>a-b),i=Math.floor(t.length/2);return t.length%2?t[i]:(t[i-1]+t[i])/2};
let browser;
try{
  const origins={baseline:await serve(baseline),candidate:await serve('.')};
  const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  browser=await chromium.launch(executablePath?{executablePath}:{channel:'chrome'});
  console.log('WP3.13 Chromium '+browser.version());
  const results=[];
  for(const [profile,viewport] of [['telefoon',{width:390,height:844}],['laptop',{width:1280,height:800}]]){
    for(const n of [100,1000]){
      const items=fixture(n),done=items.filter(x=>x.done).length,open=n-done;
      const samples={baseline:[],candidate:[]};
      async function measure(variant,i){
        console.log('WP3.13 SAMPLE '+profile+' '+n+' '+variant+' '+(i+1));
        const origin=origins[variant],ctx=await browser.newContext({viewport,serviceWorkers:'block'});
        try{
          const page=await ctx.newPage(),errors=[],requests=[];
          page.setDefaultTimeout(15000);
          page.setDefaultNavigationTimeout(15000);
          page.on('pageerror',e=>errors.push(e.message));
          page.on('request',r=>{const u=new URL(r.url());requests.push(u.origin===origin?u.pathname:u.origin+u.pathname)});
          await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
          let t=performance.now();
          await page.goto(origin,{waitUntil:'load'});
          await page.locator('#form-setup-new').waitFor();
          const startupMs=performance.now()-t;
          const setup=page.locator('#form-setup-new');
          await setup.locator('[name=password]').fill(password);
          await setup.locator('[name=confirm]').fill(password);
          t=performance.now();
          await setup.locator('[type=submit]').click();
          await page.locator('#screen-app').waitFor();
          await page.getByRole('textbox',{name:'Nieuw item'}).waitFor();
          const setupMs=performance.now()-t;
          t=performance.now();
          await page.evaluate(async items=>{
            const v=await import('/js/core/vault.js');
            await v.setData({...v.getData(),schema:1,items});
            await v.flush();
          },items);
          const persistMs=performance.now()-t;
          t=performance.now();
          await page.reload({waitUntil:'load'});
          const unlock=page.locator('#form-unlock');
          await unlock.waitFor();
          const warmStartMs=performance.now()-t;
          await unlock.locator('[name=password]').fill(password);
          t=performance.now();
          await unlock.locator('[type=submit]').click();
          await page.locator('#app-root .list-item').first().waitFor();
          assert.equal(await page.locator('#app-root .list-item').count(),n);
          const unlockMs=performance.now()-t;
          const filter=await page.evaluate(({n,open,done})=>{
            const root=document.querySelector('#app-root'),samples=[];
            const select=value=>{
              const combo=root.querySelector('.filter select');
              if(combo?.offsetWidth){combo.value=value;combo.dispatchEvent(new Event('change',{bubbles:true}));}
              else {
                const name={open:'Open',all:'Alles',done:'Klaar'}[value];
                const chip=[...root.querySelectorAll('.filter button')].find(x=>x.textContent.trim()===name&&x.offsetWidth);
                if(!chip)throw Error('Geen zichtbare filterbediening '+value);
                chip.click();
              }
              void root.offsetHeight;
            };
            const count=()=>root.querySelectorAll('.list-item').length;
            for(let j=0;j<13;j++){
              const start=performance.now();select('open');const ms=performance.now()-start;
              if(count()!==open)throw Error('Open filter onjuist '+count());
              select('done');if(count()!==done)throw Error('Klaar filter onjuist');
              select('all');if(count()!==n)throw Error('Reset onjuist');
              if(j>=3)samples.push(ms);
            }
            return {samples,nodes:root.querySelectorAll('*').length};
          },{n,open,done});
          const before=await page.evaluate(async()=>{const v=await import('/js/core/vault.js');return v.getData().items});
          assert.deepEqual(before,items);
          t=performance.now();
          await page.locator('[data-screen=summary]').click();
          const expected=variant==='baseline'&&legacySummary?`${n} items, waarvan ${open} nog open.`:`Open: ${open} · Klaar: ${done}`;
          await page.getByText(expected,{exact:true}).waitFor();
          const summaryMs=performance.now()-t;
          if(variant==='candidate'){
            await page.getByRole('button',{name:'Grafiek vergroten',exact:true}).click();
            await page.getByRole('dialog',{name:'Stand',exact:true}).getByRole('img',{name:`${open} open, ${done} klaar`,exact:true}).waitFor();
            await page.keyboard.press('Escape');
            await page.getByRole('dialog',{name:'Stand',exact:true}).waitFor({state:'detached'});
          }
          assert.deepEqual(await page.evaluate(async()=>{const v=await import('/js/core/vault.js');return v.getData().items}),items);
          assert.deepEqual(errors,[]);
          return {startupMs,setupMs,persistMs,warmStartMs,unlockMs,filterMs:median(filter.samples),filterSamples:filter.samples,summaryMs,nodes:filter.nodes,requests:requests.length,external:requests.filter(u=>u.startsWith('http')).length,requestPaths:requests,n,open,done};
        }finally{await ctx.close()}
      }
      for(let i=0;i<5;i++)for(const variant of i%2===0?['baseline','candidate']:['candidate','baseline'])samples[variant].push(await measure(variant,i));
      const summary={};
      for(const [variant,values] of Object.entries(samples)){
        summary[variant]={};
        for(const k of ['startupMs','setupMs','persistMs','warmStartMs','unlockMs','filterMs','summaryMs','nodes','requests','external']){
          const xs=values.map(v=>v[k]);summary[variant][k]={min:Math.min(...xs),median:median(xs),max:Math.max(...xs)};
        }
      }
      const reviewRequired=Object.keys(summary.baseline).filter(k=>k.endsWith('Ms')?summary.candidate[k].median>1.1*summary.baseline[k].median:['requests','external'].includes(k)&&summary.candidate[k].median>summary.baseline[k].median);
      const result={profile,n,summary,reviewRequired,samples};
      results.push(result);
      console.log('WP3.13 PERF '+JSON.stringify({...result,samples:undefined}));
      await writeFile('demo-performance.json',JSON.stringify(results,null,2));
    }
  }
}finally{
  await browser?.close();
  await Promise.all(servers.map(s=>new Promise(r=>s.close(r))));
}
