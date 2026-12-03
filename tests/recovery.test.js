import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,migrate,merge,validatePayload,SCHEMA} from '../js/items.js';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {encryptJSON} from '../js/core/crypto.js';

const pw='synthetic template fixture password';
const memory=()=>{
  const m=new Map();
  return {get length(){return m.size},key:i=>[...m.keys()][i]??null,
    getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>JSON.stringify([...m])};
};
const make=(storage,storagePrefix,validator)=>createVault({storage,storagePrefix,kdfIterations:100000,validatePayload:validator});
const foreign=()=>({schema:1,games:[{id:'foreign',title:'Synthetic'}]});
const item={id:'demo',title:'Synthetic demo',done:false,createdAt:1,updatedAt:2};

test('WP9.3: historische lege versleutelde demo opent, migreert en heropent',async()=>{
  for(const [index,data] of [{},{items:null},{schema:1,__pwaSync:{version:1,devices:{},deletions:{}}}].entries()){
    const storage=memory(),prefix='demo-legacy-'+index;
    const old=make(storage,prefix);
    try{await old.create(pw,data);await old.flush()}finally{await old.dispose()}
    const v=make(storage,prefix,validatePayload);
    try{
      const before=storage.snapshot();
      await assert.rejects(v.unlockWithPassword('wrong password'));
      assert.equal(storage.snapshot(),before);
      await v.unlockWithPassword(pw);
      assert.deepEqual(v.getData(),data);
      await v.setData(migrate(v.getData()));await v.flush();
      v.lock();await v.unlockWithPassword(pw);
      assert.deepEqual(v.getData().items,[]);
      assert.equal(v.getData().schema,SCHEMA);
    }finally{await v.dispose()}
  }
});

test('WP9.3: vreemde bestaande kluis blijft gesloten, alleen wachtwoordgeautoriseerde recovery bewaart bytes',async()=>{
  const storage=memory(),old=make(storage,'demo-foreign');
  let envelope;
  try{await old.create(pw,foreign());await old.flush();envelope=old.getEnvelope()}finally{await old.dispose()}
  const v=make(storage,'demo-foreign',validatePayload);
  try{
    const before=storage.snapshot(),rev=v.getRevision();
    await assert.rejects(v.unlockWithPassword(pw),PayloadValidationError);
    assert.equal(v.isUnlocked(),false);
    await assert.rejects(v.exportInvalidLocalEnvelope('wrong'));
    assert.deepEqual(await v.exportInvalidLocalEnvelope(pw),envelope);
    assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    assert.equal(v.isUnlocked(),false);
  }finally{await v.dispose()}
});

test('WP9.3: vreemde write, backup en remote geweigerd vóór mutatie of PUT; geldige sync convergeert',async()=>{
  const storage=memory(),v=make(storage,'demo-active',validatePayload);
  const wrong=make(memory(),'demo-wrong');
  const nativeFetch=globalThis.fetch;
  try{
    await v.create(pw,{...initialData(),items:[item]});await v.flush();
    await wrong.create(pw,foreign());await wrong.flush();
    const env=v.getEnvelope(),before=storage.snapshot(),rev=v.getRevision();
    await assert.rejects(v.setData(foreign()),PayloadValidationError);
    await assert.rejects(v.restoreBackup(wrong.getEnvelope(),pw),PayloadValidationError);
    assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    let remote={...env,payload:await encryptJSON(foreign(),v.getDataKey())},puts=0;
    globalThis.fetch=async(_url,opts)=>{
      if(opts.method==='PUT'){puts++;return Response.json({content:{sha:'new-sha'}})}
      return Response.json({sha:'remote-sha',encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')});
    };
    const sync=createSync({vault:v,appName:'Synthetic demo'});
    const opts={settings:{owner:'fixture',repo:'fixture',branch:'main',path:'demo.json',token:'synthetic'},merge,migrate,schemaVersion:SCHEMA};
    await assert.rejects(sync.syncNow(opts),PayloadValidationError);
    assert.equal(puts,0);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    remote=env;assert.equal(await sync.syncNow(opts),'merged');assert.equal(puts,1);
    assert.deepEqual(v.getData().items,[item]);
    await v.flush();v.lock();await v.unlockWithPassword(pw);
    assert.deepEqual(v.getData().items,[item]);
  }finally{globalThis.fetch=nativeFetch;await wrong.dispose();await v.dispose()}
});
