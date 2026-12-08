const test=require('node:test');
const assert=require('node:assert/strict');
require('../js/capture.js');
const {match,detect}=globalThis.MetroCapture;
const sample=(i,lines=['14'])=>({stops:lines.map(n=>({n,i}))});
test('only an unambiguous sequence of three or more distinct stops yields a journey',()=>{
  assert.equal(match([sample(0),sample(1)]),null);
  assert.equal(match([sample(0),sample(1),sample(0)]),null);
  assert.equal(match([0,1,2].map(i=>sample(i,['1','14']))),null);
  assert.deepEqual(match([4,3,1].map(i=>sample(i))),{n:'14',a:4,b:1});
});
test('poor fixes cannot identify a station',()=>{
  assert.deepEqual(detect({longitude:2.33,latitude:48.85,accuracy:200},[],{}),[]);
});
