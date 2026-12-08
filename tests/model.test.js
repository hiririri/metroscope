const test=require('node:test'),assert=require('node:assert/strict'),L=require('../js/network.js'),M=require('../js/model.js');const now=new Date('2026-12-07T12:00:00Z');
test('all 16 demo lines have valid seed records',()=>{assert.equal(L.length,16);const a=M.seed(L,now);assert.equal(a.length,L.reduce((s,l)=>s+l.seed,0));assert.ok(a.every(r=>M.validate(r,L)))});
test('edge counts include both directions and only travelled edges',()=>{const a=[{n:'14',a:1,b:4},{n:'14',a:3,b:1},{n:'6',a:1,b:4}];assert.deepEqual([0,1,2,3,4].map(i=>M.edgeCount(a,'14',i)),[0,2,2,1,0])});
test('frequency brightness monotonic, capped, and zero when unvisited',()=>{assert.equal(M.brightness(0),0);assert.ok(M.brightness(1)<M.brightness(5));assert.equal(M.brightness(100),1);assert.equal(M.brightness(1,'visited'),1)});
test('period filters use Paris dates and exclude future dates',()=>{const a=['2026-12-07','2026-12-01','2026-11-30','2026-12-08'].map(date=>({date}));assert.equal(M.filter(a,'week',now).length,2);assert.equal(M.filter(a,'month',now).length,3);assert.equal(M.dateKey(new Date('2026-12-06T23:30:00Z')),'2026-12-07')});
test('rejects invalid journeys',()=>{const r={n:'14',a:0,b:1,date:'2026-12-07',hour:8,minutes:7};assert.ok(M.validate(r,L));assert.ok(!M.validate({...r,b:0},L));assert.ok(!M.validate({...r,b:99},L));assert.ok(!M.validate({...r,date:'2026-02-31'},L))});
test('a station memory belongs to a stop on the recorded journey', () => {
  const line = L[0];
  const ride = {n:line.n, a:3, b:1, date:'2026-12-07', hour:18, minutes:10, note:'First day home'};
  assert.ok(M.validate(ride,L));
  assert.ok(M.validate({...ride,pin:line.p[2][2]},L));
  assert.equal(M.validate({...ride,pin:line.p[0][2]},L),false);
  assert.equal(M.validate({...ride,pin:line.p[2][2],note:'  '},L),false);
});
test('legacy migration keeps custom rides and edits across seed dates',()=>{
  const seeds=M.seed(L,now);
  const old=M.seed(L,new Date('2025-03-12T12:00:00Z'));
  const personal={...old[0],id:'personal'};
  const modified={...old[1],date:'2025-02-01'};
  assert.deepEqual(M.personalFromLegacy([personal,modified,...old.slice(2)],seeds),[personal,modified]);
});
test('recall prefers the pinned station and excludes future and unpinned notes',()=>{
  const line=L[0], ride={a:0,b:2,date:'2026-03-12',hour:12,pin:line.p[1][2]};
  const earlier={...ride,note:'At the station',date:'2026-03-10'};
  const later={...earlier,date:'2026-03-13'};
  const arrival={...earlier,date:'2026-03-11',pin:line.p[2][2]};
  assert.equal(M.previousMemory([later,arrival,earlier],ride,line),earlier);
  assert.equal(M.previousMemory([{...earlier,pin:undefined},later],ride,line),undefined);
});
