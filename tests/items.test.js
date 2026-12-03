import test from 'node:test';
import assert from 'node:assert/strict';
import { initialData, migrate, merge, validatePayload, getMutationTimestamp } from '../js/items.js';

const item = { id: 'one', title: 'Synthetisch', done: false, createdAt: 1, updatedAt: 2 };
test('nieuwe en oude demo-payloads krijgen hetzelfde schema', () => {
  for (const old of [{}, { items: null }, { items: [] }]) {
    assert.ok(validatePayload(old));
    assert.deepEqual(migrate(old), initialData());
  }
  assert.ok(validatePayload({ schema: 2, items: [] }));
  assert.equal(migrate({ schema: 2, items: [] }).schema, 2);
});

test('valideert records en tombstones zonder Core-metadata te wijzigen', () => {
  const deleted = { id: 'two', deleted: true, updatedAt: 3 };
  const shared = { schema: 1, items: [item, deleted], __pwaSync: {} };
  assert.ok(validatePayload(shared));
  assert.equal(getMutationTimestamp(shared), 3);
  assert.equal(getMutationTimestamp({}), null);
  assert.equal(validatePayload({ items: [item, item] }), false);
  assert.equal(validatePayload({ items: [{ ...item, title: 7 }] }), false);
  assert.equal(validatePayload({ schema: 0 }), false);
  assert.equal(validatePayload({ items: 'incorrect' }), false);
});

test('merge behoudt een nieuwere verwijdermarkering', () => {
  const tombstone = { id: 'one', deleted: true, updatedAt: 3 };
  assert.deepEqual(merge({ schema: 1, items: [item] }, { schema: 1, items: [tombstone] }).items, [tombstone]);
});


test('WP9.3: alleen bekende lege demo-legacyvormen zonder items, behoud onbekende velden bij geldige items', () => {
  for (const data of [{}, {items:null}, {schema:1}, {schema:1,items:null,__pwaSync:{}}, {schema:1,__pwaSync:{version:1,devices:{},deletions:{}}}]) {
    const before=structuredClone(data);
    assert.equal(validatePayload(data),true);
    assert.deepEqual(data,before);
    assert.deepEqual(migrate(data).items,[]);
  }
  for(const data of [{schema:1,games:[{id:'foreign'}]}, {schema:1,dagen:[]}, {items:null,foreign:1}, {__pwaSync:[]}, {__pwaSync:'invalid'}]) {
    assert.equal(validatePayload(data),false);
  }
  const extended={schema:1,items:[item],futureField:{note:'preserve'}};
  assert.equal(validatePayload(extended),true);
  assert.deepEqual(migrate(extended).futureField,extended.futureField);
});
