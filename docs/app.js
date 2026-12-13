'use strict';
const $=id=>document.getElementById(id);
const paths={
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
github:'M9 21c-4 1-4-2-6-3m12 4v-3.4c0-1-.2-1.7-.7-2.1 3-.3 6.2-1.5 6.2-6.6a5 5 0 0 0-1.4-3.5c.2-1 .3-2-.1-3.5-1.3-.3-3.1.7-4 1.3a13 13 0 0 0-6 0C8 3.6 6.5 2.6 5 3c-.5 1.3-.4 2.7-.1 3.5A5 5 0 0 0 3.5 10c0 5 3.1 6.2 6.1 6.6-.5.4-.6 1.3-.6 2.1V22',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
file:'M5 3a1 1 0 0 1 1-1h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM14 2v6h5M8 17v-2m4 2v-6m4 6v-4',
upload:'M6 17a5 5 0 0 1-.5-10A7 7 0 0 1 19 8.5 4.4 4.4 0 0 1 18 17m-6 4V10m-4 4 4-4 4 4',
check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
download:'M3 15v4q0 2 2 2h14q2 0 2-2v-4M12 3v12m-5-5 5 5 5-5',
pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4ZM13 14v6h4v-6Z',
dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M8 8h.6m3.1 4h.6m3.1 4h.6m0-8h-.6M8 16h.6',
wave:'M2 12h4l3-8 5 16 3-12 2 4h3',plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12h.1',
left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',
lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3'
};
for(const i of document.querySelectorAll('[data-i]'))i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="'+paths[i.dataset.i]+'"/></svg>';
const words={
 edition:['Browser beta','浏览器测试版'],fitting:['Fitting local variability…','拟合局地变化…'],
 jump:['Go to year','跳转到年份'],cancel:['Cancel','取消'],view:['View','查看'],
 method:['How it works','方法说明'],title:['Synthetic SST generator','海表温度合成工具'],
 subtitle:['Generate daily sea surface temperature series from your observations and a nearby LIM grid cell.','上传逐日海表温度观测，匹配最近的 LIM 海洋格点，生成合成时间序列。'],
 obs:['Observations','观测序列'],reset:['Use example','载入示例'],browse:['Drop a CSV here or browse','拖入 CSV 或点击选择文件'],
 hint:['date, sst (°C) · Daily within 1982–2022','date, sst (°C) · 1982–2022 年内的逐日数据'],
 coords:['Location','观测位置'],lat:['Latitude','纬度'],lon:['Longitude','经度'],coordhint:['Enter coordinates or click the map. South and west are negative.','可点选地图。南纬和西经为负，也支持 0–360°。'],
 sim:['Simulation','合成参数'],years:['Output years','输出年数'],seed:['Random seed','随机种子'],yearhint:['1–5,000 years · 365 days per year','1–5,000 年 · 每年 365 天'],
 generate:['Generate SST','生成 SST'],map:['Nearest LIM grid cell','最近的 LIM 格点'],grid:['Grid ID','格点编号'],center:['Cell center','格点中心'],distance:['Distance','距离'],
 chart:['SST time series','海表温度序列'],daily:['Daily','逐日'],season:['Seasonal cycle','季节循环'],observed:['Observed','观测'],synthetic:['Synthetic','合成'],
 privacy:['Your CSV stays in your browser.','CSV 仅在浏览器内处理。'],example:['Download example CSV','下载 CSV 示例'],days:['days','天'],cells:['ocean cells','个海洋格点'],
 site:['Observation','观测点'],cell:['LIM cell','LIM 格点'],random:['Randomize seed','随机种子'],far:['The nearest cell is over 250 km away. Check your coordinates and whether the site is coastal or inland.','最近格点超过 250 km。请核对经纬度，检查是否位于陆地或远离有效格点。'],
 details:['Upload a CSV with columns date (YYYY-MM-DD) and sst (°C). Use at least two complete calendar years within 1982–2022. Missing days and duplicates must be corrected first. February 29 is optional and omitted.\n\nSelect the observation point on the map or enter its coordinates. SynTS finds the nearest available 2.5° ocean cell by great-circle distance. This does not enforce coastlines or basin boundaries.\n\nThe observed monthly LIM component is aligned to your dates. This browser implementation of SynTS fits the seasonal cycle, variance and local memory, then combines a stochastic local signal with a shared 20-PC LIM trajectory. Changing the seed changes the local realization.\n\nThe model generates 5,000 years and returns the first requested years. Daily curves align by year of record, not historical events. The seasonal cycle averages each calendar day over the displayed records. Computations run locally. The ARMA optimizer differs from MATLAB, so individual realizations may vary. Download before leaving the page. Map made with Natural Earth.','CSV 列名为 date 和 sst，日期格式为 YYYY-MM-DD，温度单位为 °C。请上传 1982–2022 年内至少两个连续完整年份的数据。缺测和重复日期需先处理，2 月 29 日可省略，计算时会剔除。\n\n在地图点选或输入观测位置，按球面距离匹配最近的 2.5° 有效海洋格点。匹配不考虑海岸线和海盆阻隔。\n\n观测 LIM 按月份与上传数据对齐。SynTS 浏览器版拟合季节循环、方差和局地记忆，再将随机局地信号与共享的 20 PC LIM 轨迹组合。改变种子可生成不同的局地实现。\n\n模型生成 5,000 年，返回指定长度的前若干年。逐日曲线按各自的相对年份对齐，不代表历史事件重现。季节循环按各自完整时段的日历日求平均。运算在本机浏览器中完成。ARMA 优化器与 MATLAB 不同，个别实现可能有差异。请在离开网页前下载。地图数据来自 Natural Earth。'],
 file:['Choose a valid CSV.','请选择正确的 CSV。'],columns:['Use column headers date and sst.','列名请使用 date 和 sst。'],date:['Check the date on line','请检查日期，行号'],number:['Invalid SST in °C on','温度缺测或超出 °C 范围，日期'],period:['Dates must fall within 1982–2022.','日期须在 1982–2022 年内。'],short:['Include at least two complete calendar years.','至少需要两个完整日历年。'],constant:['SST must vary over time.','SST 不能是常数。'],duplicate:['Duplicate date','日期重复'],missing:['Use full years. Missing date','需要完整年份，缺少日期'],size:['Choose a CSV under 3 MB.','请上传小于 3 MB 的 CSV。'],
 busy:['A simulation is running. Try again when it finishes.','已有计算在进行，完成后请重试。'],failed:['The model could not fit these data. Check the seasonal variance and input quality.','模型拟合失败。请检查季节方差和输入数据质量。'],engine:['Browser worker unavailable. Try a current desktop browser.','浏览器计算模块无法启动，请使用新版桌面浏览器。'],network:['Check your connection and reload the model data.','无法下载模型数据，请检查网络后重试。'],starting:['Loading model data (11 MB)…','正在载入模型数据（11 MB）…'],queued:['Preparing…','准备中…'],running:['Generating 5,000 years…','正在生成 5,000 年…'],wait:['Generating…','生成中…'],ready:['Your series is ready to download.','合成序列已生成，可以下载。'],dateerr:['Check your settings.','请检查输入。'],loading:['Checking CSV…','读取 CSV…'],day:['Day','第'],year:['Year','第'],exampleName:['Example SST','示例 SST']
};
let zh=localStorage.getItem('synts-lang')==='zh',grid=[],land=[],sample='',obs=null,match=null,result=null,sim=[],start=1,season=false,busy=false,statusKey='',errorKey='',uploadErr='',detail='',filename='',loading=false;
const t=k=>words[k]?.[+zh]||k, text=(id,v)=>$(id).textContent=v,num=v=>v.toLocaleString('en-US');
function error(id,key,suffix=''){ $(id).hidden=!key;text(id,key?t(key)+(suffix?' · '+suffix:''):''); }
function labels(){
 document.documentElement.lang=zh?'zh-CN':'en';
 for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t);
 $('lang').querySelector('span').textContent=zh?'English':'中文';
 text('details',t('details'));$('random').title=t('random');$('template').title=t('example');
 text('gridcount',num(grid.length)+' '+t('cells'));
 error('uploaderror',uploadErr,detail);error('error',errorKey);
 fileLabels(); updateMatch(); drawChart(); buttons();
}
function fileLabels(){
 if(!obs)return;
 text('filename',filename||t('exampleName')+' · CSV');
 text('fileinfo',obs.first+'–'+obs.last+'  ·  '+num(obs.sst.length)+' '+t('days')+(zh?' · 无闰日':' · no leap days'));
 $('template').hidden=!!filename;
}
function buttons(){
 $('generate').disabled=busy||!obs||loading||!match||!!uploadErr;
 $('generate').querySelector('span').textContent=t(busy?'wait':'generate');
 text('message',loading?t('loading'):statusKey?t(statusKey):'');
 $('downloads').hidden=!result;
 if(result)text('total',num(result.years*365)+' '+t('days')+(zh?' · 均温 ':' · Mean ')+result.mean.toFixed(2)+' °C');
}
function invalidate(){

 for(const id of ['csv','mat']){
  if($(id).href.startsWith('blob:'))URL.revokeObjectURL($(id).href);
  $(id).href='#';
 }
 result=null;sim=[];start=1;statusKey=errorKey='';error('error','');buttons();drawChart();
}
$('lang').onclick=()=>{zh=!zh;localStorage.setItem('synts-lang',zh?'zh':'en');labels()};
$('method').onclick=()=>$('info').showModal();$('close').onclick=()=>$('info').close();
const read=async path=>{
 const r=await fetch(path);
 if(!r.ok)throw {error:'network'};
 return r.json();
};
async function load(csv,name=''){
 if(busy||loading)return;
 invalidate();loading=true;buttons();
 try{
  const data=observation(csv);
  if(name && !filename && $('lat').valueAsNumber===-8.75 && $('lon').valueAsNumber===106.25){
   $('lat').value=$('lon').value='';resetMap()
  }
  obs=data;filename=name;
  obs.cycle=Array.from({length:365},(_,i)=>{let s=0;for(let j=i;j<obs.sst.length;j+=365)s+=obs.sst[j];return s/(obs.sst.length/365)});
  if(!name){$('lat').value=-8.75;$('lon').value=106.25;$('seed').value=10;$('years').value=5000;resetMap()}
  uploadErr=detail='';season=false;
 }catch(e){uploadErr=e.error||'network';detail=e.detail||''}
 finally{loading=false;labels()}
}
async function upload(file){
 if(!file||busy||loading)return;
 if(file.size>3000000){invalidate();uploadErr='size';detail='';labels();return}
 try{await load(await file.text(),file.name)}catch{uploadErr='file';labels()}
}
$('file').onchange=e=>{upload(e.target.files[0]);e.target.value=''};
$('drop').onclick=()=>$('file').click();
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');upload(e.dataTransfer.files[0])};
$('reset').onclick=()=>load(sample);
$('random').onclick=()=>{$('seed').value=crypto.getRandomValues(new Uint32Array(1))[0];invalidate()};
for(const id of ['lat','lon','years','seed'])$(id).oninput=()=>{
 invalidate();if(id==='lat'||id==='lon'){if(zoom>1&&Math.abs(+$('lat').value)<=90&&Math.abs(+$('lon').value)<=360){cx=+$('lon').value;cy=+$('lat').value}updateMatch()}
};
function setBusy(v){busy=v;for(const f of $('form').elements)f.disabled=v;buttons();drawChart()}
let worker=null;
function calculate(cfg){
 return new Promise((resolve,reject)=>{
  if(!worker)worker=new Worker('worker.js');
  worker.onmessage=({data})=>{
   if(data.progress){statusKey=data.progress;buttons();return}
   if(data.error)reject(data);else resolve(data)
  };
  worker.onerror=()=>{worker.terminate();worker=null;reject({error:'engine'})};
  worker.postMessage({...cfg,sst:obs.sst});
 })
}
$('form').onsubmit=async e=>{
 e.preventDefault();if(!match||busy||loading||uploadErr)return;
 invalidate();statusKey='starting';setBusy(true);
 try{
  const cfg={grid:match.id,lat:match.lat,lon:match.lon,gridLat:match.y,
    gridLon:grid[match.id-1][0],distance:match.dist,first:obs.first,last:obs.last,
    years:+$('years').value,seed:+$('seed').value};
  const out=await calculate(cfg);
  start=1;sim=out.series.subarray(0,1095);result={...cfg,...out};
  statusKey='ready';
  if(innerWidth<781)$('chartarea').scrollIntoView({behavior:'smooth',block:'center'});
 }catch(e){statusKey='';errorKey=words[e.error]?e.error:'failed';error('error',errorKey)}
 finally{setBusy(false)}
};
for(const id of ['csv','mat'])$(id).onclick=e=>{
 if(!result){e.preventDefault();return}
 if(!$(id).href.startsWith('blob:')){
  const blob=id==='mat'?matBlob(result):csvBlob(result.series);
  $(id).href=URL.createObjectURL(blob);
 }
};
const rad=Math.PI/180,wrap=x=>((x+180)%360+360)%360-180;
const fmt=(v,isLat)=>Math.abs(v).toFixed(2)+'°'+(v===0?'':isLat?v>0?'N':'S':v>0?'E':'W');
function updateMatch(){
 let lat=$('lat').valueAsNumber,lon=$('lon').valueAsNumber;
 match=null;
 if(grid.length&&Math.abs(lat)<=90&&lon>=-180&&lon<=360){
  let best=Infinity;
  grid.forEach(([x,y],i)=>{
   const a=Math.sin((y-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(y*rad)*Math.sin((x-lon)*rad/2)**2;
   if(a<best){best=a;match={x:wrap(x),y,id:i+1,lat,lon,dist:12742*Math.asin(Math.sqrt(a))}}
  })
 }
 text('gridid',match?'#'+match.id:'—');text('xy',match?fmt(match.y,true)+'  '+fmt(match.x,false):'—');
 text('km',match?match.dist.toFixed(1)+' km':'—');
 $('far').hidden=!match||match.dist<=250;text('far',t('far'));buttons();drawMap()
}
function context(id){
 const cv=$(id), w=cv.clientWidth,h=cv.clientHeight,r=Math.min(3,devicePixelRatio||1);
 if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
 const c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);return {c,w,h}
}
let zoom=1,cx=0,cy=0,projection;
function resetMap(){zoom=1;cx=cy=0;drawMap()}
function drawMap(){
 const {c,w,h}=context('map');if(!w||!grid.length)return;
 const sx=w*zoom/360,sy=h*zoom/180;
 cy=Math.max(-90+90/zoom,Math.min(90-90/zoom,cy));
 const px=x=>w/2+wrap(x-cx)*sx,py=y=>h/2-(y-cy)*sy;
 projection={sx,sy,w,h};
 const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#08283f');grad.addColorStop(.56,'#0b3b53');grad.addColorStop(1,'#06273f');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 const path=new Path2D();
 for(const poly of land){
  for(let dx of [-360,0,360]){
   let offset=w/2+(dx-wrap(cx))*sx;
   for(let j=0;j<poly.length;j++){
    let [x,y]=poly[j];
    if(j===0)path.moveTo(offset+x*sx,py(y));else path.lineTo(offset+x*sx,py(y));
   }
   path.closePath()
  }
 }
 c.lineJoin='round';
 for(let k of [30,18,9,4]){c.strokeStyle='rgba(26,170,175,.074)';c.lineWidth=k;c.stroke(path)}
 c.fillStyle='#386078';c.fill(path,'evenodd');c.lineWidth=.75;c.strokeStyle='#7697a7';c.stroke(path);
 c.beginPath();
 for(let i=-180;i<180;i+=30){c.moveTo(px(i),0);c.lineTo(px(i),h)}
 for(let i=-60;i<90;i+=30){c.moveTo(0,py(i));c.lineTo(w,py(i))}
 c.strokeStyle='rgba(200,242,255,.16)';c.lineWidth=.7;c.stroke();
 c.fillStyle='rgba(77,210,207,.68)';
 const dot=Math.min(2.4,Math.max(.65,sx*.47));
 c.beginPath();for(let [x,y] of grid){
  let a=px(x),b=py(y);if(a<0||a>w||b<0||b>h)continue;
  c.moveTo(a+dot,b);c.arc(a,b,dot,0,Math.PI*2)
 }c.fill();
 if(zoom===1&&w>485){
  c.font='500 10px -apple-system, sans-serif';c.textAlign='center';c.fillStyle='#c5dce5';
  for(let x=-120;x<=120;x+=60)c.fillText(Math.abs(x)+'°'+(x<0?'W':x>0?'E':''),px(x),h-8);
  c.textAlign='left';for(let y=-60;y<=60;y+=30)c.fillText(Math.abs(y)+'°'+(y<0?'S':y>0?'N':''),7,py(y)-4)
 }
 if(match){
  let x=px(match.lon),y=py(match.lat),a=px(match.x),b=py(match.y);
  if(Math.hypot(a-x,b-y)>8){
   c.beginPath();c.moveTo(x,y);c.lineTo(x+wrap(match.x-match.lon)*sx,b);if(Math.abs(a-x)>w/2){c.moveTo(a,b);c.lineTo(a+wrap(match.lon-match.x)*sx,y)}c.setLineDash([4,3]);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.setLineDash([]);
   c.strokeStyle='#52fff4';c.strokeRect(a-5,b-5,10,10)
  }
  c.beginPath();c.arc(x,y,14,0,2*Math.PI);c.fillStyle='#ffb45046';c.fill();c.strokeStyle='#ffc6739e';c.lineWidth=1;c.stroke();
  c.beginPath();c.arc(x,y,6.3,0,2*Math.PI);c.fillStyle='#ff9d43';c.fill();c.strokeStyle='white';c.lineWidth=2.4;c.stroke();
  let label=fmt(match.lat,true)+'  '+fmt(wrap(match.lon),false);
  c.font='600 12px -apple-system, sans-serif';c.textAlign='center';
  let width=c.measureText(label).width+20, left=Math.max(4,Math.min(w-width-4,x-width/2)),top=y>49?y-46:y+18;
  c.beginPath();c.roundRect(left,top,width,26,6);c.fillStyle='#042135f2';c.fill();c.strokeStyle='#b4d7e045';c.lineWidth=1;c.stroke();
  c.fillStyle='white';c.fillText(label,left+width/2,top+17)
 }
 $('plus').disabled=zoom>=16;$('minus').disabled=zoom===1
}
$('plus').onclick=()=>{zoom=Math.min(zoom*2,16);cx=match?match.lon:cx;cy=match?match.lat:cy;drawMap()};
$('minus').onclick=()=>{zoom/=2;if(zoom<=1)resetMap();else drawMap()};
$('home').onclick=resetMap;
$('map').onclick=e=>{
 if(busy||!projection)return;
 const {w,h,sx,sy}=projection;
 $('lat').value=(cy+(h/2-e.offsetY)/sy).toFixed(2);
 $('lon').value=wrap(cx+(e.offsetX-w/2)/sx).toFixed(2);
 invalidate();updateMatch()
};

const monthDays=[31,28,31,30,31,30,31,31,30,31,30,31];
const monthName=i=>zh?(i+1)+'月':'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[i];
function drawChart(pointer){
 if(!obs)return;
 $('tip').hidden=true;
 const {c,w,h}=context('chart');
 if(w<80)return;
 const years=result?result.years:obs.last-obs.first+1;
 const dailyObs=obs.sst.slice((start-1)*365,Math.min(start+2,years)*365);
 const series=season?obs.cycle:dailyObs,other=result?(season?result.cycle:sim):[];
 const n=Math.max(series.length,other.length);
 if(!n)return;
 const all=[...series,...other];
 const min=Math.min(...all),max=Math.max(...all);
 const span=max-min||1,unit=10**Math.floor(Math.log10(span/4));
 const step=[1,2,2.5,5,10].map(v=>v*unit).find(v=>v>=span/4)||unit*10;
 const lo=Math.floor(min/step)*step,hi=Math.max(lo+step,Math.ceil(max/step)*step);
 const left=41,right=w-11,top=14,bottom=h-26;
 const x=i=>left+i/(n-1)*(right-left),y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);

 $('paging').hidden=season;$('range').disabled=busy;$('range').title=t('jump');$('prev').disabled=start===1||busy;$('next').disabled=start+2>=years||busy;
 $('daily').classList.toggle('active',!season);$('season').classList.toggle('active',season);
 text('obsname',t('observed')+' (°C)');$('obsname').parentElement.hidden=!series.length;
 $('synlabel').hidden=!result;
 const end=Math.min(start+2,years);
 text('range',result?(zh?'第 ':'Yr ')+start+(end>start?'–'+end:'')+(zh?' 年':''):(obs.first+start-1)+(end>start?'–'+(obs.first+end-1):''));
 c.font='11.5px -apple-system, sans-serif';c.textAlign='right';c.fillStyle='#617a8b';c.lineWidth=1;
 for(let v=lo;v<=hi+.001*step;v+=step){
  c.fillText(+v.toFixed(2)+'°',left-10,y(v)+4);c.beginPath();c.moveTo(left,y(v));c.lineTo(right,y(v));c.strokeStyle='#e4ebef';c.stroke()
 }
 c.textAlign='left';
 let stride=season||n<=365?(w>520?2:3):(w>560?6:12);
 for(let i=0,day=0;day<n;i++){
  if(i%stride===0){
   let label=monthName(i%12);
   if(!season&&i%12===0)label=result?(zh?'第'+(start+i/12)+'年':'Yr '+(start+i/12)):label+' '+(obs.first+start-1+i/12);
   if(x(day)+c.measureText(label).width<w)c.fillText(label,x(day),h-5)
  }
  day+=monthDays[i%12]
 }
 function plot(vals,col,shade){
  if(!vals.length)return;
  const line=new Path2D();vals.forEach((v,i)=>i?line.lineTo(x(i),y(v)):line.moveTo(x(i),y(v)));
  c.lineWidth=season?2:1.45;c.lineJoin='round';c.strokeStyle=col;c.stroke(line);
  if(shade){line.lineTo(x(vals.length-1),bottom);line.lineTo(left,bottom);line.closePath();let g=c.createLinearGradient(0,top,0,bottom);g.addColorStop(0,'#0eaaa833');g.addColorStop(1,'#0eaaa804');c.fillStyle=g;c.fill(line)}
 }
 plot(series,'#007f80',!result);plot(other,'#e88035',false);
 if(pointer!=null){
  const i=Math.max(0,Math.min(n-1,Math.round((pointer-left)/(right-left)*(n-1))));
  c.beginPath();c.moveTo(x(i),top);c.lineTo(x(i),bottom);c.strokeStyle='#7894a4';c.lineWidth=1;c.stroke();
  let d=i%365,m=0;while(d>=monthDays[m])d-=monthDays[m++];
  const yr=start+Math.floor(i/365);
  let l=monthName(m)+' '+(d+1)+(zh?' 日':'');
  if(!season)l+=result?' · '+(zh?'第 '+yr+' 年':'Yr '+yr):', '+(obs.first+yr-1);
  for(const [values,name] of [[series,'observed'],[other,'synthetic']]){
   if(values[i]!=null)l+='\n'+t(name)+'  '+values[i].toFixed(2)+' °C'
  }
  const tt=$('tip');tt.textContent=l;tt.hidden=false;tt.style.left=Math.min(w-tt.offsetWidth,Math.max(0,x(i)+(x(i)>w*.6?-tt.offsetWidth-9:10)))+'px';tt.style.top='4px'
 }
}
$('chart').onpointermove=e=>drawChart(e.offsetX);$('chart').onpointerleave=()=>drawChart();
$('daily').onclick=()=>{season=false;drawChart()};$('season').onclick=()=>{season=true;drawChart()};
function page(delta){
 const target=Math.max(1,start+delta);
 if(result)sim=result.series.subarray((target-1)*365,(target+2)*365);
 start=target;drawChart()
}
$('range').onclick=()=>{
 const first=result?1:obs.first,last=result?result.years:obs.last;
 $('target').min=first;$('target').max=last;$('target').value=first+start-1;
 $('jumpform').querySelector('span').textContent=t('jump')+' ('+first+'–'+last+')';
 $('jump').showModal();$('target').select()
};
$('cancel').onclick=()=>$('jump').close();
$('jumpform').onsubmit=e=>{
 e.preventDefault();$('jump').close();page(+$('target').value-(result?1:obs.first)+1-start)
};
$('prev').onclick=()=>page(-3);$('next').onclick=()=>page(3);
new ResizeObserver(()=>{drawMap();drawChart()}).observe($('maparea'));
new ResizeObserver(()=>drawChart()).observe($('chartarea'));
labels();
Promise.all([read('./grid.json'),read('./land.json'),fetch('./example.csv').then(r=>r.text())])
.then(([g,l,s])=>{grid=g;land=l;sample=s;load(sample)}).catch(()=>error('error','network'));
