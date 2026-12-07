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
function validate(r,lines){let l=lines.find(l=>l.n===r.n);return !!l&&Number.isInteger(r.a)&&Number.isInteger(r.b)&&r.a>=0&&r.b>=0&&r.a<l.p.length&&r.b<l.p.length&&r.a!==r.b&&(r.note===undefined||typeof r.note==='string')&&(r.pin===undefined||Boolean(r.note?.trim())&&l.p.slice(Math.min(r.a,r.b),Math.max(r.a,r.b)+1).some(p=>p[2]===r.pin))&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(dayNum(r.date))&&new Date(dayNum(r.date)*86400000).toISOString().slice(0,10)===r.date&&Number.isInteger(r.hour)&&r.hour>=0&&r.hour<24&&Number.isFinite(r.minutes)&&r.minutes>0}
const api={dateKey,seed,filter,count,edgeCount,brightness,validate};g.MetroModel=api;if(typeof module!=='undefined')module.exports=api})(globalThis);
