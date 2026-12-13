'use strict';
// MT19937 and a 256-strip normal ziggurat. Seed zero uses the default MT state.
function normals(seed){
  const mt=new Uint32Array(624), edge=new Float64Array(257), density=new Float64Array(257);
  let pos=624;
  mt[0]=seed||5489;
  for(let i=1;i<624;i++)mt[i]=Math.imul(1812433253,mt[i-1]^(mt[i-1]>>>30))+i;
  function uint(){
    if(pos===624){
      for(let i=0;i<624;i++){
        const v=(mt[i]&0x80000000)|(mt[(i+1)%624]&0x7fffffff);
        mt[i]=mt[(i+397)%624]^(v>>>1)^((v&1)?0x9908b0df:0);
      }
      pos=0;
    }
    let a=mt[pos++];
    a^=a>>>11; a^=(a<<7)&0x9d2c5680; a^=(a<<15)&0xefc60000;
    return (a^(a>>>18))>>>0;
  }
  function uniform(){
    let r=0;
    while(!r)r=((uint()>>>5)*67108864+(uint()>>>6))/9007199254740992;
    return r;
  }
  const area=0.004928673233974658, tail=3.6541528853610088;
  edge[256]=area*Math.exp(tail*tail/2);
  edge[255]=tail;
  for(let i=254;i>=1;i--){
    const x=edge[i+1];
    edge[i]=Math.sqrt(-2*Math.log(area/x+Math.exp(-x*x/2)));
  }
  for(let i=0;i<257;i++)density[i]=Math.exp(-edge[i]*edge[i]/2);
  return function normal(){
    while(true){
      const a=uint(),b=uint(),i=1+(b>>>24);
      const x=(((a>>>3)*16777216+(b&0xffffff))/4503599627370496-1)*edge[i];
      if(Math.abs(x)<edge[i-1])return x;
      if(i===256){
        let d; do{d=-Math.log(uniform())/tail}while(-2*Math.log(uniform())<d*d);
        return x<0?-tail-d:tail+d;
      }
      if(density[i]+uniform()*(density[i-1]-density[i])<Math.exp(-x*x/2))return x;
    }
  };
}

const D=365, N=D*5000, monthDays=[31,28,31,30,31,30,31,31,30,31,30,31];
const vector=n=>new Float64Array(n);
function mean(a){
  let s=0;
  for(let i=0;i<a.length;i++)s+=a[i];
  return s/a.length;
}
function sd(a){
  const m=mean(a);
  let sum=0;
  for(let i=0;i<a.length;i++)sum+=(a[i]-m)**2;
  return Math.sqrt(sum/(a.length-1));
}
function normalize(a){
  const s=sd(a);
  for(let i=0;i<a.length;i++)a[i]/=s;
  return a;
}
function daily(a){
  const m=vector(D),s=vector(D),years=a.length/D;
  for(let i=0;i<a.length;i++)m[i%D]+=a[i];
  for(let d=0;d<D;d++)m[d]/=years;
  for(let i=0;i<a.length;i++)s[i%D]+=(a[i]-m[i%D])**2;
  for(let d=0;d<D;d++)s[d]=Math.sqrt(s[d]/(years-1));
  return {m,s};
}
// Orthogonal projections on complete no-leap years.
function harmonics(a){
  const fit=vector(D).fill(mean(a));
  for(let k=1;k<=3;k++){
    const w=2*Math.PI*k/D;
    let c=0,s=0;
    for(let d=0;d<D;d++){c+=a[d]*Math.cos(w*d);s+=a[d]*Math.sin(w*d)}
    for(let d=0;d<D;d++)fit[d]+=2*(c*Math.cos(w*d)+s*Math.sin(w*d))/D;
  }
  return fit;
}
function decompose(a){
  const seasonal=harmonics(daily(a).m),x=a.map((v,i)=>v-seasonal[i%D]);
  const mid=(a.length-1)/2,level=mean(x);
  let xy=0,xx=0;
  for(let i=0;i<x.length;i++){xy+=x[i]*(i-mid);xx+=(i-mid)**2}
  for(let i=0;i<x.length;i++)x[i]-=level+xy/xx*(i-mid);
  const logVariance=daily(x).s.map(v=>2*Math.log(v));
  const sigma=harmonics(logVariance).map(v=>Math.exp(v/2));
  const z=x.map((v,i)=>v/sigma[i%D]);
  if(!z.every(Number.isFinite)||sd(x)<1e-9)throw Error('Invalid seasonal variance');
  return {x,seasonal,sigma,z,scale:sd(z)};
}
// Gaussian ARMA(1,1) likelihood, first response backcast and zero prior error.
// Profile out the innovation variance, then refine the minimum in both coefficients.
function armaFit(z){
  function cost(p,t){
    if(Math.abs(p)>=1||Math.abs(t)>=1)return Infinity;
    let e=0,y=p*z[0],ss=0;
    for(let i=0;i<z.length;i++){
      e=z[i]-p*y-t*e;
      y=z[i];ss+=e*e;
    }
    return ss/z.length;
  }
  const point=(p,t)=>({p,t,v:cost(p,t)});
  let best=point(0,0);
  for(let k=-19;k<=19;k++){
    const t=k/20;
    let f=0,s=0,c=0;
    for(let i=0;i<z.length;i++){
      const h=z[i]-t*f;
      s+=f*f;c+=h*f;f=h;
    }
    const a=point(Math.min(.999,Math.max(-.999,c/s)),t);
    if(a.v<best.v)best=a;
  }
  const step=x=>x>.94?-.03:.03;
  const tri=[best,point(best.p+step(best.p),best.t),point(best.p,best.t+step(best.t))];
  const sort=()=>tri.sort((a,b)=>a.v-b.v);
  for(let i=0;i<160;i++){
    sort();
    const [a,b,c]=tri;
    if(Math.max(Math.abs(a.p-c.p),Math.abs(a.t-c.t),Math.abs(a.p-b.p),Math.abs(a.t-b.t))<1e-9)break;
    const p=(a.p+b.p)/2,t=(a.t+b.t)/2;
    const trial=k=>point(p+k*(p-c.p),t+k*(t-c.t));
    const r=trial(1);
    if(r.v<a.v){const q=trial(2);tri[2]=q.v<r.v?q:r}
    else if(r.v<b.v)tri[2]=r;
    else{
      const q=trial(r.v<c.v?.5:-.5);
      if(q.v<Math.min(c.v,r.v))tri[2]=q;
      else for(let j=1;j<3;j++)tri[j]=point((tri[j].p+a.p)/2,(tri[j].t+a.t)/2);
    }
  }
  sort();
  return tri[0];
}
function arma(n,model,random){
  const a=vector(n),noise=Math.sqrt(model.v);
  let y=0,e=0;
  for(let i=0;i<n;i++){
    const u=noise*random();
    y=model.p*y+u+model.t*e;e=u;a[i]=y;
  }
  return normalize(a);
}
function slow(a,rho,random){
  a[0]=random()/Math.sqrt(1-rho*rho);
  for(let i=1;i<a.length;i++)a[i]=rho*a[i-1]+random();
  return normalize(a);
}
function acf(a){
  const m=mean(a),x=vector(a.length),r=vector(61);
  for(let i=0;i<a.length;i++)x[i]=a[i]-m;
  for(let k=0;k<=60;k++){
    let s=0;
    for(let i=k;i<x.length;i++)s+=x[i]*x[i-k];
    r[k]=s;
  }
  return r.map(v=>v/r[0]);
}
function loss(a,ref,k0,k1){
  const r=acf(a);let e=0;
  for(let i=k0;i<=k1;i++)e+=(r[i]-ref[i])**2;
  return e;
}
function mix(a,x,y,f){
  const u=Math.sqrt(1-f),v=Math.sqrt(f);
  for(let i=0;i<a.length;i++)a[i]=u*x[i]+v*y[i];
}
function memory(parts,model,random){
  const n=parts.x.length,ref=acf(parts.x),fast=arma(n,model,random);
  const trial=vector(n),s=vector(n);
  let best={loss:Infinity};
  function scan(r0,r1,dr,f0,f1,df){
    for(let r=r0;r<=r1;r+=dr){
      for(let j=f0;j<=f1;j+=df){
        const rho=r/10000,f=j/100;
        slow(s,rho,random);
        mix(trial,fast,s,f);
        for(let i=0;i<n;i++)trial[i]*=parts.scale*parts.sigma[i%D];
        const error=loss(trial,ref,10,60);
        if(error<best.loss)best={rho,f,loss:error};
      }
    }
  }
  scan(9000,9990,30,5,85,5);
  const r=Math.round(10000*best.rho),f=Math.round(best.f*100);
  scan(Math.max(9000,r-30),Math.min(9999,r+30),10,Math.max(1,f-8),Math.min(99,f+8),2);
  return best;
}
function projected(weights,pc,start,years){
  const a=vector(years*D);
  let offset=0;
  for(let j=0;j<years*12;j++){
    let v=0;
    for(let k=0;k<20;k++)v+=weights[k]*pc[(start+j)*20+k];
    a.fill(v,offset,offset+monthDays[j%12]);
    offset+=monthDays[j%12];
  }
  return a;
}
function generate(cfg,weights,obsPC,synPC,progress=()=>{}){
  const obs=Float64Array.from(cfg.sst),n=obs.length,random=normals(cfg.seed);
  const modeObs=projected(weights,obsPC,12*(cfg.first-1982),n/D);
  const total=decompose(obs);
  const local=decompose(obs.map((v,i)=>v-modeObs[i]));
  const model=armaFit(local.z);
  progress('fitting');
  const mem=memory(local,model,random);
  progress('running');
  const residual=arma(N,model,random),remote=slow(vector(N),mem.rho,random);
  mix(residual,residual,remote,mem.f);
  const stats=daily(residual);
  // Centering and standardizing by calendar day cancel the local harmonic mean and scale.
  for(let i=0;i<N;i++)residual[i]=(residual[i]-stats.m[i%D])/stats.s[i%D];
  const modes=projected(weights,synPC,0,5000);
  const s=daily(modes).s;
  for(let i=0;i<N;i++)modes[i]/=s[i%D];
  const ref=acf(total.x),trial=vector(n);
  let fraction=0,min=Infinity;
  for(let j=0;j<=33;j++){
    const f=j*0.03;
    mix(trial,modes,residual,f);
    const scale=total.scale/sd(trial);
    for(let i=0;i<n;i++)trial[i]*=scale*total.sigma[i%D];
    const e=loss(trial,ref,0,59);
    if(e<min){min=e;fraction=f}
  }
  mix(remote,modes,residual,fraction);
  const scale=total.scale/sd(remote),series=remote.slice(0,cfg.years*D);
  for(let i=0;i<series.length;i++)series[i]=total.seasonal[i%D]+series[i]*scale*total.sigma[i%D];
  if(!series.every(Number.isFinite))throw Error('Invalid result');
  return {series,cycle:daily(series).m,mean:mean(series),model,mem,fraction};
}
