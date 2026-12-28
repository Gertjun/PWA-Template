import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
const version=source.match(/const VERSION = '([^']+)'/)[1];

function fixture(){
  const handlers={}, calls=[], scope='https://synthetic.github.io/template/';
  const own='shell:/template/:'+version, older='shell:/template/:0.0.1';
  const sibling='shell:/other/:0.0.1';
  const response={ok:true,clone(){return this}};
  const cached={synthetic:'cached shell'};
  const caches={
    async keys(){return [own,older,sibling,'unrelated']},
    async delete(key){calls.push(['delete',key]);return true},
    async match(request,opts){calls.push(['match',typeof request==='string'?request:request.url,opts.cacheName]);return request==='./index.html'?cached:undefined},
    async open(key){calls.push(['open',key]);return {async put(req){calls.push(['put',req.url])}}}
  };
  const self={registration:{scope},location:{origin:new URL(scope).origin},addEventListener:(name,fn)=>{handlers[name]=fn},clients:{async claim(){calls.push(['claim'])}}};
  runInNewContext(source,{URL,self,caches,fetch:async req=>{calls.push(['fetch',req.url]);return response}});
  function request(url,mode='navigate',method='GET'){
    let result;
    handlers.fetch({request:{url,mode,method},respondWith(value){result=value}});
    return result;
  }
  return {handlers,calls,request,scope,own,older,sibling,cached,response};
}

test('WP9.2: Template laat aanvragen buiten app-scope volledig aan netwerk/browser',async()=>{
  const f=fixture();
  for(const [url,mode,method] of [
    ['https://synthetic.github.io/other/index.html','navigate','GET'],
    ['https://synthetic.github.io/template-other/js/app.js','cors','GET'],
    ['https://synthetic.github.io/other/js/app.js','cors','GET'],
    ['https://api.github.com/repos/example','cors','GET'],
    [f.scope+'index.html','navigate','POST']
  ])assert.equal(f.request(url,mode,method),undefined);
  assert.deepEqual(f.calls,[]);
});

test('WP9.2: Template behoudt eigen offline shell en cache; activatie verwijdert geen zustercaches',async()=>{
  const f=fixture();
  assert.equal(await f.request(f.scope+'index.html'),f.cached);
  assert.deepEqual(f.calls,[['match','./index.html',f.own]]);
  f.calls.length=0;
  assert.equal(await f.request(f.scope+'js/items.js','cors'),f.response);
  assert.deepEqual(f.calls,[['match',f.scope+'js/items.js',f.own],['fetch',f.scope+'js/items.js'],['open',f.own],['put',f.scope+'js/items.js']]);
  f.calls.length=0;
  let activation;
  f.handlers.activate({waitUntil(value){activation=value}});
  await activation;
  assert.deepEqual(f.calls,[['delete',f.older],['claim']]);
});

test('App-, cache- en Core-versie in config, service worker en lock zijn gelijk',async()=>{
  const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8');
  const config=await read('js/config.js');
  assert.equal(config.match(/\bversion: '([^']+)'/)[1],version);
  assert.equal(config.match(/\bcoreVersion: '([^']+)'/)[1],JSON.parse(await read('pwa-core.lock.json')).version);
});

test('Installatie haalt elk PRECACHE-bestand vers op, buiten de HTTP-cache om',async()=>{
  const handlers={}, added=[];
  class Request{constructor(url,options={}){this.url=url;this.cache=options.cache}}
  const self={registration:{scope:'https://synthetic.github.io/template/'},location:{origin:'https://synthetic.github.io'},addEventListener:(name,fn)=>{handlers[name]=fn}};
  runInNewContext(source,{URL,Request,self,caches:{async open(){return {async addAll(list){added.push(...list)}}}}});
  let installation;
  handlers.install({waitUntil(value){installation=value}});
  await installation;
  assert.ok(added.some(request=>request.url==='./js/core/vault-factory.js'));
  assert.deepEqual(added.filter(request=>request.cache!=='reload'),[]);
});
