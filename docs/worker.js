'use strict';
importScripts('model.js');

async function coefficients(file,n){
  const resp=await fetch(file);
  if(!resp.ok)throw Error(file);
  const buf=await resp.arrayBuffer();
  if(buf.byteLength!==8*n)throw Error(file);
  return new Float64Array(buf);
}

let source;
self.onmessage=async ({data})=>{
  let phase='network';
  try{
    if(!source)source=Promise.all([
      coefficients('basis.bin',6777*20),
      coefficients('observed.bin',492*20),
      coefficients('forcing.bin',60000*20)
    ]);
    const [basis,observed,forcing]=await source;
    phase='failed';
    const offset=(data.grid-1)*20;
    const output=generate(data,basis.subarray(offset,offset+20),observed,forcing,
      progress=>self.postMessage({progress}));
    self.postMessage(output,[output.series.buffer,output.cycle.buffer]);
  }catch(e){
    if(phase==='network')source=null;
    self.postMessage({error:phase});
  }
};
