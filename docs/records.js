'use strict';
function observation(raw){
  const lines=raw.trim().split(/\r?\n/);
  const sep=[',',';','\t'].find(x=>lines[0].includes(x))||',';
  const row=s=>s.split(sep).map(h=>h.trim().replace(/^"(.*)"$/,'$1').trim());
  const cols=row(lines[0]).map(h=>h.toLowerCase());
  const di=cols.findIndex(h=>['time','date'].includes(h));
  const vi=cols.findIndex(h=>['sst','sst_c','sst (°c)','sst_celsius'].includes(h));
  if(di<0||vi<0)throw {error:'columns'};
  const values=new Map();
  let first=Infinity,last=-Infinity;
  for(let i=1;i<lines.length;i++){
    if(!lines[i].trim())continue;
    const rec=row(lines[i]),date=rec[di],ts=Date.parse(date);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!isFinite(ts)||new Date(ts).toISOString().slice(0,10)!==date)
      throw {error:'date',detail:i+1};
    const year=+date.slice(0,4);
    if(year<1982||year>2022)throw {error:'period'};
    first=Math.min(first,year);last=Math.max(last,year);
    if(values.has(date))throw {error:'duplicate',detail:date};
    const v=Number(rec[vi]);
    if(!date.endsWith('02-29')&&(!rec[vi]||!Number.isFinite(v)||v< -10||v>60))
      throw {error:'number',detail:date};
    values.set(date,v);
  }
  if(last<=first)throw {error:'short'};
  const sst=[];
  for(let d=Date.UTC(first,0,1);d<Date.UTC(last+1,0,1);d+=86400000){
    const key=new Date(d).toISOString().slice(0,10);
    if(key.endsWith('02-29'))continue;
    if(!values.has(key))throw {error:'missing',detail:key};
    sst.push(values.get(key));
  }
  if(Math.max(...sst)-Math.min(...sst)<1e-7)throw {error:'constant'};
  return {first,last,sst};
}

function csvBlob(series){
  const parts=['simulation_year,day_of_year,sst_c\n'];
  const utf8=new TextEncoder();
  for(let year=1;year<=series.length/365;year++){
    let s='';
    for(let d=1;d<=365;d++)s+=year+','+d+','+series[365*(year-1)+d-1]+'\n';
    parts.push(utf8.encode(s));
  }
  return new Blob(parts,{type:'text/csv'});
}

// Uncompressed Level-5 MAT file, column-major doubles and ASCII character rows.
function matBlob(r){
  const encode=s=>new TextEncoder().encode(s);
  const header=new Uint8Array(128);
  header.set(encode('MATLAB 5.0 MAT-file, SynTS browser edition'));
  header.set([0,1,73,77],124);
  const parts=[header];
  const tag=(...a)=>Uint32Array.from(a);
  const pad=n=>(8-n%8)%8;
  function add(name,value){
    const string=typeof value==='string',column=value instanceof Float64Array;
    const data=string?Uint16Array.from(value,c=>c.charCodeAt(0)):column?value:Float64Array.from([].concat(value));
    const bytes=data.byteLength;
    parts.push(tag(14,48+name.length+pad(name.length)+bytes+pad(bytes)),
      tag(6,8,string?4:6,0),tag(5,8,column?data.length:1,column?1:data.length),
      tag(1,name.length),encode(name),new Uint8Array(pad(name.length)),
      tag(string?4:9,bytes),data,new Uint8Array(pad(bytes)));
  }
  add('sst_syn',r.series);add('calendar','365_day');add('units','degree_Celsius');
  add('years',r.years);add('seed',r.seed);add('observation_years',[r.first,r.last]);
  add('location',[r.lat,r.lon]);add('lim_location',[r.gridLat,r.gridLon]);
  add('grid_id',r.grid);add('distance_km',r.distance);
  add('implementation','SynTS browser 1.0');
  add('arma',[r.model.p,r.model.t,r.model.v]);add('rho',r.mem.rho);
  add('slow_fraction',r.mem.f);add('local_fraction',r.fraction);
  return new Blob(parts,{type:'application/octet-stream'});
}
