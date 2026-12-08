(function(g){const dateKey=d=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')};const dayNum=s=>Date.parse(s+'T00:00:00Z')/86400000;
function seed(lines,now=new Date()){return lines.flatMap(l=>Array.from({length:l.seed},(_,i)=>{let a=l.n==='14'?3:l.n==='13'?3:l.n==='6'?4:1,b=Math.min(l.p.length-1,a+1+i%3);if(i%6===0){a=0;b=Math.min(l.p.length-1,2)}if(i%2)[a,b]=[b,a];let d=new Date(now);d.setUTCDate(d.getUTCDate()-i%42);return{id:l.n+'-'+i,n:l.n,a,b,date:dateKey(d),hour:[8,8,9,17,18,18,12][i%7],minutes:Math.abs(b-a)*4+3}}))}
function filter(rides,period,now=new Date()) {
  if(period==='all') return rides.slice();
  const today=dayNum(dateKey(now));
  const days=period==='week'?7:30;
  return rides.filter(ride => {
    const age=today-dayNum(ride.date);
    return age>=0 && age<days;
  });
}
const count=(rides,n)=>rides.filter(r=>r.n===n).length;
const edgeCount=(rides,n,i)=>rides.filter(r=>r.n===n&&Math.min(r.a,r.b)<=i&&Math.max(r.a,r.b)>i).length;
const brightness=(v,mode='freq')=>v===0?0:mode==='visited'?1:Math.min(1,Math.log1p(v)/Math.log(22));
function validate(r,lines){let l=lines.find(l=>l.n===r.n);return !!l&&Number.isInteger(r.a)&&Number.isInteger(r.b)&&r.a>=0&&r.b>=0&&r.a<l.p.length&&r.b<l.p.length&&r.a!==r.b&&(r.note===undefined||typeof r.note==='string')&&(r.pin===undefined||Boolean(r.note?.trim())&&l.p.slice(Math.min(r.a,r.b),Math.max(r.a,r.b)+1).some(p=>p[2]===r.pin))&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(dayNum(r.date))&&new Date(dayNum(r.date)*86400000).toISOString().slice(0,10)===r.date&&Number.isInteger(r.hour)&&r.hour>=0&&r.hour<24&&(r.minute===undefined||Number.isInteger(r.minute)&&r.minute>=0&&r.minute<60)&&Number.isFinite(r.minutes)&&r.minutes>0}
function personalFromLegacy(valid,demoRides) {
  const originals=new Map(demoRides.map(r=>[r.id,r]));
  // The old format mixed personal and seeded entries. Recover their common
  // seed date so changing just a demo ride's date also counts as an edit.
  const offsets=new Map();
  const dateOffset=(ride,seed)=>Date.parse(ride.date)-Date.parse(seed.date);
  for(const ride of valid){
    const seed=originals.get(ride.id);
    if(seed){
      const offset=dateOffset(ride,seed);
      offsets.set(offset,(offsets.get(offset)||0)+1);
    }
  }
  const usualOffset=[...offsets].sort((a,b)=>b[1]-a[1])[0]?.[0];
  return valid.filter(r=>{
    const seed=originals.get(r.id);
    return !seed || dateOffset(r,seed)!==usualOffset || r.note || ['n','a','b','minutes','hour'].some(k=>r[k]!==seed[k]);
  });
}
function recentFirst(a,b) { return b.date.localeCompare(a.date) || b.hour-a.hour || (b.minute??0)-(a.minute??0); }
function previousMemory(rides,ride,line) {
  const names=[ride.pin,line.p[ride.b][2],line.p[ride.a][2]].filter(Boolean);
  const candidates=rides.filter(old=>old.pin && old.note && names.includes(old.pin) && recentFirst(old,ride)>=0);
  return candidates.sort((a,b)=>names.indexOf(a.pin)-names.indexOf(b.pin) || recentFirst(a,b))[0];
}
const api={dateKey,seed,filter,count,edgeCount,brightness,validate,personalFromLegacy,recentFirst,previousMemory};g.MetroModel=api;if(typeof module!=='undefined')module.exports=api})(globalThis);
