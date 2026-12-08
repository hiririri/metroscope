(()=>{'use strict';const root=document.querySelector('#app'),L=MetroNetwork,M=MetroModel,A=MetroArt,now=new Date(),key='metroscope.personal-rides.v1';
const demoRides=M.seed(L,now);
let personal=false, rides=demoRides, repeatRoute=null, recalled=null;
try {
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)) {
    personal=true;
    rides=saved.filter(r=>M.validate(r,L));
  } else {
    const legacy=JSON.parse(localStorage.getItem('metroscope.rides.v3'));
    if(Array.isArray(legacy)) {
      const valid=legacy.filter(r=>M.validate(r,L));
      const own=M.personalFromLegacy(valid,demoRides);
      if(own.length || !valid.length){ personal=true; rides=own; }
      else rides=valid;
    }
  }
} catch {}
let page='atlas',period='all',mode='freq',modal=null,selected=null,recordLine='14',zoom=1,pan={x:0,y:0},station='',heatInfo='',drag=null,suppress=false,notice='',timer;const get=n=>L.find(l=>l.n===n),data=()=>M.filter(rides,period,now),count=l=>M.count(data(),l.n),edge=(l,i)=>M.edgeCount(data(),l.n,i),visited=()=>L.filter(l=>count(l)>0).length,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),dot=l=>`<span class="badge" style="background:${l.c}">${l.n}</span>`,circle=(i,a,label)=>`<button class="circle glass" ${a} aria-label="${label}">${A.icon(i,19)}</button>`,periodLabel=()=>({all:'All time',week:'Last 7 days',month:'Last 30 days'}[period]);function persist(){try{localStorage.setItem(key,JSON.stringify(rides));return true}catch{return false}}
function stationOptions(line, a, b, pinned) {
  return '<option value="">Whole journey</option>' + line.p
    .slice(Math.min(a,b), Math.max(a,b)+1)
    .map(point => point[2])
    .map(name => `<option value="${esc(name)}" ${name===pinned?'selected':''}>${esc(name)}</option>`).join('');
}
const atlasLines = L.map(line => ({
  ...line,
  p: AtlasIndex[line.n].points.map(([x,y],i) => [x,y,line.p[i][2]]),
  traces: ParisTraces[line.n].slice(1).split('M').map(path => 'M'+path)
}));
const isCombinedTerminus = name => name.includes(' / ');
function memoryMarkers() {
  const pinned = new Set(data().map(ride => ride.pin).filter(Boolean));
  const seen = new Set();
  return atlasLines.flatMap(line => line.p.filter(([x,y,name]) => {
    const key = [x,y,name].join('|');
    if (isCombinedTerminus(name) || !pinned.has(name) || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(([x,y,name]) => `<g class="memory-marker" data-station="${esc(name)}" role="button" tabindex="0" aria-label="Memories at ${esc(name)}" transform="translate(${x} ${y})"><title>Memories at ${esc(name)}</title><circle r="10" fill="transparent"/><path d="M0 -6 L6 0 L0 6 L-6 0 Z" fill="#ecf9e9" stroke="#243d39" stroke-width="2"/></g>`)).join('');
}
function stationMemories(name) {
  const notes = data().filter(ride => ride.pin===name && ride.note)
    .sort((a,b) => b.date.localeCompare(a.date) || b.hour-a.hour);
  return '<h3>Station memories</h3>' + (notes.length ? notes.map(ride =>
    `<button class="lineitem memory-entry" data-ride="${esc(ride.id)}">${dot(get(ride.n))}<span>${esc(ride.note)}<small class="muted">${ride.date}</small></span></button>`
  ).join('') : '<p class="muted">No memories here in this time range.</p>');
}
// Each saved a/b pair indexes the original stop list. Accumulate rides on
// the geographic segments between those stops, including one-way loops.
function traceCounts(line, records) {
  const values = line.traces.map(() => 0);
  for (const ride of records) {
    if (ride.n !== line.n) continue;
    const forward = ride.a < ride.b;
    const travelled = new Set();
    for (let i=Math.min(ride.a,ride.b); i<Math.max(ride.a,ride.b); i++) {
      let ids = AtlasIndex[line.n].segments[i];
      if (line.n==='7bis' && i===2 && forward) ids=[5,7]; // via Place des Fêtes
      if (line.n==='10' && i===0 && !forward) ids=[20,4,0,8,10,3]; // via Église d’Auteuil
      ids.forEach(id => travelled.add(id));
    }
    travelled.forEach(id => values[id]++);
  }
  return values;
}
function map() {
  const records = data();
  const labels = new Set(['Étoile','Saint-Lazare','Châtelet','Montparnasse','Nation','Olympiades']);
  const stations = [];
  const paths = atlasLines.map(line => {
    const counts = traceCounts(line,records);
    const opacity = selected && selected!==line.n ? .2 : 1;
    const overlays = line.traces.map((d,i) => {
      const v=counts[i], b=M.brightness(v,mode);
      return v ? `<path d="${d}" stroke="${line.c}" stroke-width="${6+b*6}" opacity="${.13+b*.48}" filter="url(#glow)"/>
        <path d="${d}" stroke="${line.c}" stroke-width="${3+b*3}" opacity="${.37+b*.63}"/>` : '';
    }).join('');
    for (const [i,[x,y,name]] of line.p.entries()) {
      if (isCombinedTerminus(name)) continue;
      const labelled=labels.delete(name);
      const active=records.some(r => r.n===line.n && Math.min(r.a,r.b)<=i && Math.max(r.a,r.b)>=i);
      stations.push(`<g data-station="${esc(name)}" opacity="${opacity}" style="cursor:pointer">
        <circle cx="${x}" cy="${y}" r="${labelled?4:2.4}" fill="#14242a" stroke="${active?line.c:'#53666d'}"/>
        ${labelled?`<text class="station-label" style="font-size:13px" x="${x+6}" y="${y-7}">${esc(name)}</text>`:''}</g>`);
    }
    return `<g opacity="${opacity}" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${ParisTraces[line.n]}" stroke="#526267" stroke-width="2" opacity=".55"/>
      ${overlays}<path d="${ParisTraces[line.n]}" stroke="transparent" stroke-width="9" data-line="${line.n}" style="cursor:pointer"/></g>`;
  }).join('');
  const badges = atlasLines.filter(line => records.some(r=>r.n===line.n)).map(line => {
    const [x,y] = line.p.find(point => !isCombinedTerminus(point[2]));
    return `<g data-line="${line.n}" transform="translate(${x} ${y-12})" opacity="${selected&&selected!==line.n?.25:1}" style="cursor:pointer">
      <circle r="9" fill="${line.c}"/><text y="3" text-anchor="middle" font-size="9" font-weight="800" fill="#101a20">${line.n}</text></g>`;
  }).join('');
  return `<svg id="atlas-map" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice" aria-label="Paris Métro geographic network with recorded rides">
    <defs><filter id="glow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3.8"/></filter></defs>
    <g id="map-transform" transform="translate(${200+pan.x} ${390+pan.y}) scale(${zoom}) translate(-200 -390)">
    <g transform="translate(3 125) scale(.60)">${paths}${stations.join('')}${badges}${memoryMarkers()}</g></g></svg>`;
}
const trainButton=l=>`<button class="train" data-line="${l.n}" aria-label="Line ${l.n}, ${l.model}, ${count(l)} rides"><div style="opacity:${count(l)?1:.28}">${A.train(l)}</div><div class="trainlabel">${dot(l)}<strong>${count(l)}</strong></div><div class="muted" style="font-size:10px">${l.model}</div></button>`;
const tabs=()=>`<div class="segment glass">${[['week','7 days'],['month','30 days'],['all','All time']].map(([p,t])=>`<button data-period="${p}" class="${period===p?'active':''}" aria-pressed="${period===p}">${t}</button>`).join('')}</div>`;
let referenceLine = '14';
function referenceMap() {
  const line = get(referenceLine);
  const records = data().filter(ride => ride.n === line.n);
  const latest = records.filter(ride => ride.note)
    .sort((a,b) => b.date.localeCompare(a.date) || b.hour-a.hour)[0];
  const geometry = item => `<path d="${ParisTraces[item.n]}" fill="none" stroke="${item===line?line.c:'#4d6269'}" stroke-width="${item===line?5:2}" stroke-linecap="round"/>`;
  return `<label class="field">Compare line<select id="reference-line">${L.map(item =>
    `<option value="${item.n}" ${item===line?'selected':''}>Métro ${item.n}</option>`).join('')}</select></label>
    <svg class="geo-map" viewBox="0 0 656 860" role="img" aria-label="Paris Métro geographic network with line ${line.n} highlighted">
      ${L.filter(item => item!==line).map(geometry).join('')}${geometry(line)}
    </svg>
    <p class="muted geo-source">Geographic traces · 16 Atlas lines · Oct 2026<br><a href="https://data.iledefrance-mobilites.fr/explore/dataset/traces-du-reseau-ferre-idf/" target="_blank" rel="noopener">Île-de-France Mobilités</a> · Licence Ouverte 2.0</p>
    <h3>Your line ${line.n} journal</h3>
    <svg viewBox="0 0 320 22" width="100%" role="img" aria-label="Recorded sections of the simplified line">
      ${line.p.slice(1).map((_,i) => {
        const step=300/(line.p.length-1), trips=M.edgeCount(records,line.n,i);
        return `<line x1="${10+i*step}" x2="${10+(i+1)*step}" y1="11" y2="11" stroke="${trips?line.c:'#53666d'}" stroke-width="${trips?5:2}"/>`;
      }).join('')}
      ${line.p.map((point,i) => `<circle cx="${10+i*300/(line.p.length-1)}" cy="11" r="3" fill="#19292e" stroke="#adbfba"><title>${esc(point[2])}</title></circle>`).join('')}
    </svg>
    <div class="row muted"><span>${esc(line.p[0][2])}</span><span>${esc(line.p.at(-1)[2])}</span></div>
    <p class="muted">${periodLabel()} · ${records.length} ${personal?'recorded rides':'demo rides'}</p>
    ${latest?`<button class="lineitem memory-entry" data-ride="${esc(latest.id)}"><span>${esc(latest.note)}<small class="muted">${latest.date} · ${esc(latest.pin || 'Whole journey')}</small></span></button>`:''}
    <button class="glass action" data-highlight="${line.n}">View recorded route on Atlas</button>`;
}
let ticketId=null, notesOnly=false;
let watcher=null, sampleTimer=null, preview=false, observations=[], captureId=null, result=null;
let captureStatus='Ready to detect a ride';
function stopCapture(){
  if(watcher!==null)navigator.geolocation.clearWatch(watcher);
  clearInterval(sampleTimer);sampleTimer=null;watcher=null;
}
function resetCapture(isPreview){
  stopCapture();preview=isPreview;observations=[];result=null;captureId=null;
  captureStatus='Waiting for a station';
}
function captureRefresh(){
  if(modal==='capture'||(!modal && page==='atlas'))render(true);
}
function observe(stops,time){
  if(!stops.length)return;
  const previous=observations.at(-1);
  if(previous && (time<=previous.time || time-previous.time<20000))return;
  if(previous && time-previous.time>15*60000){observations=[];captureId=null;result=null}
  else if(previous && previous.stops.some(s=>stops.some(t=>s.n===t.n&&s.i===t.i)))return;
  observations.push({stops,time});
  let route=MetroCapture.match(observations);
  if(!route && observations.length>=3){
    observations=observations.slice(-2);captureId=null;result=null;
  }
  captureStatus='Matching station sequence';
  if(route){
    const first=new Date(observations[0].time);
    const [hour,minute]=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(first).split(':').map(Number);
    captureId??=crypto.randomUUID?.()||String(Date.now());
    result={...route,id:captureId,date:M.dateKey(first),hour,minute,minutes:Math.max(1,Math.round((time-first.getTime())/60000)),source:'detected'};
    captureStatus=preview?'Sample ride complete':'Ride detected';
    result.stationTimes=observations.map(s=>({i:s.stops.find(t=>t.n===route.n).i,time:s.time}));
    if(!preview){
      rides=[result,...(personal?rides:[]).filter(r=>r.id!==captureId)];
      personal=true;period='all';
      captureStatus=persist()?'Ride saved on this device':'Ride retained for this session only';
    }
  }
  captureRefresh();
}
function startDetection(){
  resetCapture(false);
  if(!navigator.geolocation){captureStatus='Location needs a supported browser and HTTPS.';return}
  watcher=navigator.geolocation.watchPosition(position=>{
    if(watcher===null)return;
    const stops=MetroCapture.detect(position.coords,L,AtlasIndex);
    observe(stops,position.timestamp);
  },err=>{
    captureStatus=err.code===1?'Location permission was denied.':'Waiting for a usable location signal';
    if(err.code===1)stopCapture();
    captureRefresh();
  },{enableHighAccuracy:true,maximumAge:0,timeout:60000});
}
function runSample(){
  resetCapture(true);
  let index=3;
  const start=Date.now()-6*60000;
  const step=()=>{
    observe([{n:'14',i:index}],start+(index-3)*180000);
    if(++index>5){clearInterval(sampleTimer);sampleTimer=null}
  };
  step();sampleTimer=setInterval(step,1600);
}
function routePreview(ride){
  const line=atlasLines.find(l=>l.n===ride.n);
  const counts=traceCounts(line,[ride]);
  const start=line.p[ride.a], end=line.p[ride.b];
  const trace=line.traces.filter((_,i)=>counts[i]).join(' ');
  if(!trace)return '';
  const coordinates=Array.from(trace.matchAll(/([\d.]+),([\d.]+)/g),m=>[+m[1],+m[2]]);
  const xs=coordinates.map(p=>p[0]),ys=coordinates.map(p=>p[1]);
  const x=Math.min(...xs)-10,y=Math.min(...ys)-10;
  return `<svg class="ride-route" viewBox="${x} ${y} ${Math.max(...xs)-x+10} ${Math.max(...ys)-y+10}" role="img" aria-label="Recorded route on line ${line.n}">
    <path d="${ParisTraces[line.n]}" fill="none" stroke="#43585b" stroke-width="1"/>
    <path d="${trace}" fill="none" stroke="${line.c}" stroke-linecap="round" stroke-width="3" vector-effect="non-scaling-stroke"/>
    ${[start,end].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#fff"/>`).join('')}</svg>`;
}
function capturePanel(){
  const stages=observations.map(s=>{
    const station=s.stops.find(t=>t.n===result?.n)||s.stops[0];
    return `<li>${esc(get(station.n).p[station.i][2])}<time>${new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(s.time)}</time></li>`;
  }).join('');
  return `<div class="row"><h2>Ride detection</h2>${circle('close','data-close="1"','Close')}</div>
    <p class="muted capture-help">While this page is open, your phone looks for three supported stops on one line. Underground signal gaps can leave a ride unrecorded. Only the inferred journey is saved here.</p>
    <div class="micro">${preview?'SAMPLE REPLAY':'ON THIS DEVICE'}</div><h3 aria-live="polite">${esc(captureStatus)}</h3>
    <ol class="capture-stops">${stages}</ol>
    ${result?`<div class="ticket full-ticket">${ticketContent(result,true,preview)}</div>${routePreview(result)}`:''}
    ${watcher!==null?'<button class="glass action" data-stoptracking="1">Stop detection</button>':'<button class="glass action" data-track="1">Enable location detection</button>'}
    ${watcher===null&&sampleTimer===null?'<button class="action" data-sample="1">Watch a sample ride</button>':''}`;
}
const printedDate = date => new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const rideTime = ride => [ride.hour,ride.minute??0].map(value=>String(value).padStart(2,'0')).join(':');
function ticketContent(ride,full=false,sample=!personal){
  const line=get(ride.n);
  return `<span class="ticket-stamp">${sample?'Sample ticket':ride.source==='detected'?'Detected ride':'Journey ticket'}<time>${printedDate(ride.date)}</time></span>
    <span class="ticket-route">${dot(line)}<strong>${esc(line.p[ride.a][2])} → ${esc(line.p[ride.b][2])}</strong></span>
    ${full&&ride.note?`<span class="ticket-note">${esc(ride.note)}</span>`:''}
    ${`<span class="ticket-meta">${rideTime(ride)} · ${ride.minutes} min${ride.pin?' · '+esc(ride.pin):''}</span>`}`;
}
function ticketDock(){
  const latest=data().sort(M.recentFirst)[0];
  return `<section class="ticket-dock">${recallPreview()}${latest?`<button class="ticket" data-ticket="${esc(latest.id)}">${ticketContent(latest)}</button>`:`<div class="ticket">No journeys in this period.</div>`}
    <div class="ticket-actions"><button data-page="journal">Open journal</button><button data-modal="capture">${watcher!==null?'Detection on':'Ride detection'}</button></div></section>`;
}
function ticketDetail(){
  const ride=rides.find(r=>String(r.id)===ticketId);
  return `<div class="row"><h2>Journey ticket</h2>${circle('close','data-close="1"','Close')}</div>
    <div class="ticket full-ticket">${ticketContent(ride,true)}</div>${routePreview(ride)}
    ${ride.source==='detected'&&Array.isArray(ride.stationTimes)?`<h3>Detected stations</h3><ol class="capture-stops">${ride.stationTimes.filter(s=>s && get(ride.n).p[s.i] && Number.isFinite(s.time) && Math.abs(s.time)<8.64e15).map(s=>`<li>${esc(get(ride.n).p[s.i][2])}<time>${new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(s.time)}</time></li>`).join('')}</ol>`:''}
    <button class="glass action" data-ride="${esc(ride.id)}">${personal?'Edit journey':'View sample journey'}</button>
    ${ride.pin?`<button class="action" data-station="${esc(ride.pin)}">Memories at ${esc(ride.pin)}</button>`:''}`;
}
function atlas(){return `<div class="map">${map()}</div><header class="header"><div class="row"><div><div class="micro">PARIS MÉTRO / JOURNEY ATLAS</div><h1>metroscope<span style="color:var(--accent)">.</span></h1></div>${circle('layers','data-modal="layers"','Map layers')}</div><div class="row" style="align-items:flex-start"><div><div class="number">${data().length}<small> ${personal?'rides':'demo rides'}</small></div><div class="muted">${visited()} of 16 lines illuminated</div></div><button class="glass pill" data-modal="period">◉ ${periodLabel()} ${A.icon('arrow',12)}</button></div></header><button class="glass pill compare-map" data-reference="${selected||referenceLine}">Compare Paris map</button><div class="controls">${circle('plus','data-zoom="1"','Zoom in')}${circle('minus','data-zoom="-1"','Zoom out')}${circle('target','data-resetmap="1"','Reset map')}</div><div class="legend">${data().some(r=>r.pin)?'<span class="glass pill">◇ Memory</span>':''}<span class="glass pill" style="font-size:9px"><span style="color:#60717a">━</span><span style="color:#a884dd">━</span><span style="color:#dfbaff;text-shadow:0 0 8px #b887ff">━</span>${mode==='freq'?'Ride frequency':'Visited'}</span></div>${ticketDock()}`}
function fleet(){return `<div class="scroll"><div class="micro">THE ROLLING STOCK</div><div class="row" style="margin:8px 0"><h1>Your fleet.</h1><span class="glass pill">${visited()} / 16</span></div><p class="muted">Collect the lines of Paris, one journey at a time.</p><div class="grid" style="margin-top:20px">${L.map(trainButton).join('')}</div><p class="muted" style="margin-top:15px">Illustrative train designs. Fleet assignments are not live-verified.</p></div>`}
function heat(a,color='#9cd9b9'){const values=Array.from({length:24},(_,i)=>Array.from({length:7},(_,d)=>a.filter(r=>r.hour===i&&(new Date(r.date+'T12:00:00Z').getUTCDay()+6)%7===d).length)),max=Math.max(1,...values.flat());return `<div class="heat"><span></span>${['M','T','W','T','F','S','S'].map(d=>`<span>${d}</span>`).join('')}${values.map((row,i)=>`<span>${i}h</span>${row.map((v,d)=>`<button data-heat="${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d]} ${i}:00 · ${v} rides" aria-label="${i}:00 ${v} rides" style="background:${v?color:'#93b0b0'};opacity:${v?.24+.76*v/max:.09}"></button>`).join('')}`).join('')}</div><p class="muted" style="margin-top:10px">${esc(heatInfo||'Select a time slot to inspect your rides.')}</p>`}
function insights(){const a=data();return `<div class="scroll"><div class="micro">PERSONAL MOBILITY</div><h1 style="margin-top:8px">Your rhythm.</h1>${tabs()}<div class="micro">METRO RIDES</div><div style="font-size:84px;letter-spacing:-6px;color:var(--accent)">${a.length}</div><div class="row"><div><div class="number">${(a.reduce((s,r)=>s+r.minutes,0)/60).toFixed(1)}<small> h</small></div><div class="muted">Est. time</div></div><div><div class="number">${visited()}<small> /16</small></div><div class="muted">Lines travelled</div></div></div><div class="divider"></div><h2>Your travel hours</h2><p class="muted" style="margin:7px 0 15px">Personal activity, not public passenger congestion.</p>${heat(a)}<div class="divider"></div><h2>Favourite lines</h2>${[...L].sort((a,b)=>count(b)-count(a)).filter(l=>count(l)).map(l=>`<button class="lineitem" data-line="${l.n}">${A.train(l)}${dot(l)}<div style="flex:1">Métro ${l.n}<div class="muted">${l.model}</div></div><strong>${count(l)}</strong>${A.icon('arrow',14)}</button>`).join('')}</div>`}
function recallPreview() {
  if(!recalled) return '';
  return `<button class="recall-preview" data-recall="1"><small>Last time at ${esc(recalled.pin)} · ${esc(recalled.date)}</small><span>${esc(recalled.note)}</span></button>`;
}
function journal(){let last='';const ordered=[...rides].sort(M.recentFirst);return `<div class="scroll"><div class="micro">PARIS MÉTRO</div><h1 style="margin:8px 0">Journey journal.</h1><p class="muted">${rides.length} ${personal?'journeys':'demo journeys'}</p><div class="row" style="margin-top:18px"><button class="glass pill" data-export="1">Export JSON</button>${personal?'':'<button class="glass pill" data-record="1">Add ride manually</button>'}</div><div class="segment glass journal-filter">${[['all','All rides'],['only','Detected']].map(([value,label])=>`<button data-notes="${value}" class="${notesOnly===(value==='only')?'active':''}" aria-pressed="${notesOnly===(value==='only')}">${label}</button>`).join('')}</div>
    ${notesOnly&&!ordered.some(r=>r.source==='detected')?'<p class="empty">Automatically detected journeys appear here.</p>':''}
    ${ordered.filter(r=>!notesOnly||r.source==='detected').map(r=>{let l=get(r.n),heading=r.date!==last?`<div class="micro" style="margin-top:25px">${printedDate(r.date)}</div>`:'';last=r.date;return heading+`<button class="lineitem journal-entry" style="--line:${l.c}" data-ticket="${esc(r.id)}">${dot(l)}<div class="journal-copy" style="flex:1">${r.source==='detected'?'<strong>Detected ride</strong>':''}${esc(l.p[r.a][2])}<div class="muted">↓ ${esc(l.p[r.b][2])}</div></div><div class="muted" style="text-align:right">${rideTime(r)}<br>${r.minutes} min</div></button>${personal&&r===ordered[0]?`<div class="repeat-actions"><button class="glass pill" data-repeat="${esc(r.id)}">Ride again</button><button class="glass pill" data-return="${esc(r.id)}">Return trip</button></div>`:''}`}).join('')}</div>`}
function detail(l){const a=data().filter(r=>r.n===l.n),segments=l.p.slice(0,-1).map((p,i)=>({i,v:edge(l,i)})),fav=[...segments].sort((a,b)=>b.v-a.v)[0],peak=Array.from({length:24},(_,i)=>a.filter(r=>r.hour===i).length),max=Math.max(1,...peak);return `<div class="row"><div class="micro">LINE PROFILE / PARIS</div>${circle('close','data-close="1"','Close')}</div><div class="row"><div><div style="font-size:88px;letter-spacing:-6px;line-height:1;color:${l.c};text-shadow:0 0 30px ${l.c}44">${l.n}</div><h2>Métro ${l.n}</h2><p class="muted">${l.model} · Train portrait</p></div><div style="width:115px;filter:drop-shadow(0 9px 20px ${l.c}44)">${A.train(l)}</div></div><div class="row" style="font-size:11px;margin-top:16px"><span>${esc(l.p[0][2])}</span><span style="height:2px;flex:1;background:${l.c}"></span><span>${esc(l.p.at(-1)[2])}</span></div><div class="divider"></div><div class="row"><div><div class="number">${a.length}</div><div class="muted">Rides</div></div><div><div class="number">${(a.reduce((s,r)=>s+r.minutes,0)/60).toFixed(1)}<small>h</small></div><div class="muted">Est. time</div></div><div><div class="number">${segments.filter(s=>s.v).length}<small>/${segments.length}</small></div><div class="muted">Demo segments</div></div></div><div class="divider"></div><h2 style="font-size:16px">Your illuminated route</h2><svg viewBox="0 0 330 48" width="100%">${segments.map(({i,v})=>`<line x1="${10+i*310/segments.length}" y1="24" x2="${10+(i+1)*310/segments.length}" y2="24" stroke="${v?l.c:'#63777b'}" stroke-width="${v?4:2}" opacity="${v?.38+M.brightness(v)*.62:.3}"/>`).join('')}${l.p.map((p,i)=>`<circle cx="${10+i*310/segments.length}" cy="24" r="4" fill="#1b2d32" stroke="${edge(l,i)||i&&edge(l,i-1)?l.c:'#63777b'}"/>`).join('')}</svg><p class="muted">${fav.v?`Most travelled: ${esc(l.p[fav.i][2])} → ${esc(l.p[fav.i+1][2])} · ${fav.v} rides`:'Your first journey will illuminate this line.'}</p><div class="divider"></div><h2 style="font-size:16px">Personal peak hours</h2><div class="bars">${peak.map((v,i)=>`<button data-heat="${i}:00 · ${v} rides" aria-label="${i}:00 ${v} rides" style="height:${Math.max(3,v/max*100)}%;background:${l.c};opacity:${v?.5+v/max*.5:.12}"></button>`).join('')}</div><div class="row muted"><span>00h</span><span>12h</span><span>23h</span></div><p class="muted" style="margin-top:8px">${esc(heatInfo||(a.length?`Most active around ${peak.indexOf(Math.max(...peak))}:00`:'No travel data yet.'))}</p><button class="glass action" data-reference="${l.n}">Compare geographic route</button><div class="row" style="margin-top:20px"><button class="glass action" data-highlight="${l.n}">Show on map</button><button class="glass action" style="background:${l.c}29;border-color:${l.c}66" data-recordline="${l.n}">+ Add ride</button></div>`}
let editing=null;function record(){const l=get(recordLine),r=editing?rides.find(r=>String(r.id)===editing):null,a=r?.a??repeatRoute?.a??0,b=r?.b??repeatRoute?.b??l.p.length-1;return `<div class="row"><h2>${r?'Edit':'New'} journey</h2>${circle('close','data-close="1"','Close')}</div><p class="muted">${personal?'Your route lights up on the Atlas.':'Save a ride to start your own map and journal.'}</p><form id="record"><label class="field">Line<select name="n" id="line-select">${L.map(x=>`<option value="${x.n}" ${x.n===l.n?'selected':''}>Métro ${x.n} · ${x.model}</option>`).join('')}</select></label><div class="row"><label class="field" style="flex:1;min-width:0">Departure<select name="a">${l.p.map((p,i)=>`<option value="${i}" ${i===a?'selected':''}>${esc(p[2])}</option>`).join('')}</select></label><label class="field" style="flex:1;min-width:0">Arrival<select name="b">${l.p.map((p,i)=>`<option value="${i}" ${i===b?'selected':''}>${esc(p[2])}</option>`).join('')}</select></label></div><div class="row"><label class="field" style="flex:1;min-width:0">Date<input name="date" type="date" required value="${r?.date||M.dateKey(new Date())}" max="${M.dateKey(new Date())}"></label><label class="field" style="flex:1;min-width:0">Time<input name="time" type="time" required value="${r?rideTime(r):new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(new Date())}"></label></div><label class="field">Duration in minutes (optional, otherwise estimated)<input name="minutes" type="number" min="1" max="600" value="${r?.minutes??''}"></label><details><summary>Optional note</summary><label class="field">A note for this ride<textarea name="note" rows="3" placeholder="What happened on the way?">${esc(r?.note)}</textarea></label><label class="field">Remember this at<select name="pin">${stationOptions(l,a,b,r?.pin)}</select></label></details><p class="muted" id="error" style="color:#ffb4a2"></p><button class="glass action" type="submit" style="background:#b4edcf30">Save to my journal</button>${r&&personal?'<button type="button" class="action" data-delete="1" style="color:#ffb4a2">Delete ride</button>':''}</form>`}
function sheet(){if(!modal)return '';let body='',tint='#a1cfc7';const head=t=>`<div class="row"><h2>${t}</h2>${circle('close','data-close="1"','Close')}</div>`;if(modal==='capture')body=capturePanel();else if(modal==='ticket')body=ticketDetail();else if(modal==='recall' && recalled)body=head(esc(recalled.pin))+`<p class="muted">${recalled.date} · Métro ${esc(recalled.n)}</p><p class="old-note">${esc(recalled.note)}</p>`;else if(modal==='reference')body=head('Paris Métro map')+referenceMap();else if(modal==='line'){body=detail(get(selected));tint=get(selected).c}else if(modal==='record'){body=record();tint=get(recordLine).c}else if(modal==='period')body=head('Time range')+tabs();else if(modal==='layers')body=head('Map appearance')+[['freq','Ride frequency','Brighter segments mean more journeys.'],['visited','Visited network','All travelled sections glow equally.']].map(([m,t,s])=>`<button class="lineitem" data-mode="${m}"><span>${mode===m?'●':'○'}</span><div><strong>${t}</strong><div class="muted">${s}</div></div></button>`).join('');else if(modal==='station')body=head(esc(station))+stationMemories(station)+'<p class="muted">Connecting lines in your Atlas.</p>'+L.filter(l=>l.p.some(p=>p[2]===station)).map(l=>`<button class="lineitem" data-line="${l.n}">${dot(l)}<span style="flex:1">Métro ${l.n}</span>${A.icon('arrow',15)}</button>`).join('');return `<div class="backdrop"><section class="sheet" role="dialog" aria-modal="true" aria-label="${modal}" style="--sheet-tint:${tint}"><div class="handle"></div>${body}</section></div>`}
function render(keep=false){let s=keep?root.querySelector('.scroll')?.scrollTop||0:0,ss=keep?root.querySelector('.sheet')?.scrollTop||0:0,fs=keep?root.querySelector('.fleetstrip')?.scrollLeft||0:0;root.innerHTML=`${({atlas,fleet,insights,journal}[page])()}<div class="nav"><nav class="tabbar glass">${[['atlas','map','Atlas'],['fleet','fleet','Fleet'],['insights','stats','Insights'],['journal','history','Journal']].map(([p,i,t])=>`<button class="tab ${page===p?'active':''}" data-page="${p}" ${page===p?'aria-current="page"':''}>${A.icon(i,22)}${t}</button>`).join('')}</nav><button class="add" data-modal="capture" aria-label="Ride detection">${A.icon('target',28)}</button></div>${notice?`<div class="hint"><span>${esc(notice)}</span></div>`:''}${sheet()}`;if(root.querySelector('.scroll'))root.querySelector('.scroll').scrollTop=s;if(root.querySelector('.sheet'))root.querySelector('.sheet').scrollTop=ss;if(root.querySelector('.fleetstrip'))root.querySelector('.fleetstrip').scrollLeft=fs}
function notify(t){notice=t;clearTimeout(timer);timer=setTimeout(()=>{notice='';root.querySelector('.hint')?.remove()},2200)}function close(){if(preview && modal==='capture')resetCapture(false);modal=null;selected=null;editing=null;heatInfo=''}
root.addEventListener('click',e=>{if(suppress)return;const b=e.target.closest('button,[data-line],[data-station]');if(!b){if(e.target.classList.contains('backdrop')){close();render(true)}return}const d=b.dataset;if(!Object.keys(d).length)return;let keep=true;
if(d.track)startDetection();
if(d.sample)runSample();
if(d.stoptracking){stopCapture();captureStatus='Detection stopped'}
if(d.ticket){ticketId=d.ticket;modal='ticket';keep=false}if(d.notes){notesOnly=d.notes==='only'}if(d.reference){referenceLine=d.reference;modal='reference';keep=false}if(d.recall && recalled){modal='recall';keep=false}if(d.page){recalled=null;page=d.page;close();keep=false}if(d.modal)modal=d.modal;if(d.line){selected=d.line;modal='line';heatInfo='';keep=false}if(d.station){station=d.station;modal='station'}if(d.close)close();if(d.zoom)zoom=Math.max(1,Math.min(3,zoom+Number(d.zoom)*.25));if(d.resetmap){zoom=1;pan={x:0,y:0};selected=null}if(d.period){period=d.period;heatInfo='';if(modal==='period')modal=null}if(d.mode){mode=d.mode;modal=null}if(d.highlight){selected=d.highlight;page='atlas';modal=null}if(d.record||d.recordline){repeatRoute=null;recalled=null;recordLine=d.recordline||'14';editing=null;modal='record';keep=false}if(d.repeat||d.return){
  const source=rides.find(r=>String(r.id)===(d.repeat||d.return));
  recordLine=source.n;
  repeatRoute=d.return?{a:source.b,b:source.a}:{a:source.a,b:source.b};
  editing=null;recalled=null;modal='record';keep=false;
}if(d.heat)heatInfo=d.heat;if(d.ride){if(d.ride===captureId){stopCapture();captureStatus='Detection stopped'}repeatRoute=null;editing=d.ride;recordLine=rides.find(r=>String(r.id)===editing).n;modal='record';keep=false}if(d.delete&&editing){rides=rides.filter(r=>String(r.id)!==editing);const stored=persist();close();notify(stored?'Ride deleted':'Storage unavailable · changes only last this session')}if(d.export){const url=URL.createObjectURL(new Blob([JSON.stringify(rides,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='metroscope-journeys.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}render(keep)});
root.addEventListener('change',e=>{if(e.target.id==='reference-line'){
  referenceLine=e.target.value;
  render(true);
  root.querySelector('#reference-line').focus({preventScroll:true});
  return;
}
const form=e.target.form;
if(form?.id!=='record'||!['a','b','n'].includes(e.target.name))return;
const pin=form.elements.pin;
if(e.target.name!=='n'){
  pin.innerHTML=stationOptions(get(recordLine),+form.elements.a.value,+form.elements.b.value,pin.value);
  return;
}
recordLine=e.target.value;const l=get(recordLine);form.elements.a.innerHTML=l.p.map((p,i)=>`<option value="${i}">${esc(p[2])}</option>`).join('');form.elements.b.innerHTML=form.elements.a.innerHTML;form.elements.b.value=String(l.p.length-1);pin.innerHTML=stationOptions(l,0,l.p.length-1,null)});
root.addEventListener('submit',e=>{if(e.target.id!=='record')return;e.preventDefault();const f=new FormData(e.target),a=Number(f.get('a')),b=Number(f.get('b')),r={id:editing||String(Date.now()),n:f.get('n'),a,b,date:f.get('date'),hour:Number(f.get('time').slice(0,2)),minute:Number(f.get('time').slice(3,5)),minutes:Number(f.get('minutes'))||Math.abs(b-a)*4+3};const note=f.get('note').trim(),pin=f.get('pin');
if(pin&&!note){root.querySelector('#error').textContent='Write a memory to attach to this station.';e.target.elements.note.focus();return}
const original=editing&&rides.find(ride=>String(ride.id)===editing);
if(original?.source==='detected' && ['n','a','b','date','hour','minute','minutes'].every(k=>original[k]===r[k])){
  r.source='detected';r.stationTimes=original.stationTimes;
}
if(note)r.note=note;
if(pin)r.pin=pin;
if(!M.validate(r,L)){root.querySelector('#error').textContent='Choose two different valid stations and a valid time.';return}recalled=personal&&!editing?M.previousMemory(rides,r,get(r.n)):null;
if(!personal){personal=true;rides=[]}
repeatRoute=null;
rides=[r,...rides.filter(x=>String(x.id)!==String(r.id))];const stored=persist();close();selected=r.n;period='all';page='atlas';notify(!stored?'Storage unavailable · changes only last this session':r.pin?'Memory saved at '+r.pin:r.note?'Journey note saved':'Ride saved');render()});
root.addEventListener('pointerdown',e=>{if(!e.target.closest('#atlas-map'))return;drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y,moved:false};suppress=false});root.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<6&&!drag.moved)return;drag.moved=true;const svg=root.querySelector('#atlas-map'),scale=Math.max(svg.clientWidth/400,svg.clientHeight/780);pan={x:drag.px+(e.clientX-drag.x)/scale,y:drag.py+(e.clientY-drag.y)/scale};root.querySelector('#map-transform')?.setAttribute('transform',`translate(${200+pan.x} ${390+pan.y}) scale(${zoom}) translate(-200 -390)`)});window.addEventListener('pointerup',()=>{suppress=!!drag?.moved;drag=null;if(suppress)setTimeout(()=>suppress=false,100)});window.addEventListener('pointercancel',()=>{drag=null;suppress=false});document.addEventListener('keydown',e=>{if(e.target.matches('.memory-marker')&&['Enter',' '].includes(e.key)){e.preventDefault();station=e.target.dataset.station;modal='station';render(true)}if(e.key==='Escape'&&modal){close();render(true)}});render();})();
