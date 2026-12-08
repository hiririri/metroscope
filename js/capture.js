// Match only the indexed stops in the offline geographic Atlas.
(() => {
  const scale=640/(2.480511148060686-2.228536981491632);
  const metresPerUnit=111320*Math.cos(48.86*Math.PI/180)/scale;
  function detect(coords,lines,index) {
    if(![coords.latitude,coords.longitude,coords.accuracy].every(Number.isFinite)||coords.accuracy<0||coords.accuracy>80) return [];
    const x=8+(coords.longitude-2.228536981491632)*scale;
    const y=8+(48.94586727214251-coords.latitude)*scale/Math.cos(48.86*Math.PI/180);
    return lines.flatMap(line=>index[line.n].points.flatMap(([px,py],i)=>{
      if(line.p[i][2].includes(' / ')||Math.hypot(x-px,y-py)*metresPerUnit>100) return [];
      return [{n:line.n,i}];
    }));
  }
  function match(samples) {
    if(samples.length<3) return null;
    const candidates=[];
    for(const start of samples[0].stops){
      const indices=[];
      for(const sample of samples){
        const stops=sample.stops.filter(stop=>stop.n===start.n);
        if(stops.length!==1) break;
        indices.push(stops[0].i);
      }
      if(indices.length!==samples.length) continue;
      const direction=Math.sign(indices[1]-indices[0]);
      if(direction && indices.every((v,i)=>!i||Math.sign(v-indices[i-1])===direction))
        candidates.push({n:start.n,a:start.i,b:indices.at(-1)});
    }
    return candidates.length===1?candidates[0]:null;
  }
  globalThis.MetroCapture={detect,match};
})();
