/* Scenic helicopter circuit. Coordinates are the resort model's compressed world,
   not a real flight plan. The map camera remains parked while this view is active. */
(()=>{
'use strict';
const radians=Math.PI/180, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const $=s=>document.querySelector(s);
const glyph=(body,w=22)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const plane=glyph('<path d="m2 7 2 6 7 1m1 1-1-3c-.4-1.4.1-3 2-3h2.6c2.6 0 5 2.8 6.3 5.2.7 1.3-.3 2.8-2.1 2.8H14c-1.1 0-1.7-.6-2-2ZM15 9V5M8 5h14m-6.5 4 .9 4H21M2 13l2-2h7M9 20h12l1-1m-9-2v3m5-3v3"/>',25);
const icons={
 pause:glyph('<path d="M8 5v14m8-14v14" stroke-width="4"/>'),
 play:glyph('<path d="m7 4 12 8-12 8Z" fill="currentColor"/>'),
 window:glyph('<path d="M2 17l2-9q8-5 16 0l2 9q-10-3-20 0ZM12 6v9"/>'),
 leave:glyph('<path d="m6 6 12 12M18 6 6 18"/>')
};
// Seconds, look-at X/Z, target height, heading, down angle, eye distance.
// Keep heading unwrapped. Calculate the actual eye, then interpolate the eye
// and gimbal separately, so the camera doesn't orbit each landmark in place.
const route=[
 [0,    158,184,14,   3,  6,281],
 [2.3,  152,150,18,   1, 16,290],
 [5.6,  148,115,19, -10, 32,310],
 [9.9,  128, -3,41, -38, 31,322],
 [14.2, 145,-157,18,-84, 39,349],
 [17.9, 230,-149,13,-125,46,454],
 [21.8, 451,-346,14,-166,51,360],
 [25.9, 326,  53,18,-195,41,692],
 [30.6, 526, -14,12,-246,43,368],
 [34.4, 394,   2,16,-295,39,348],
 [38.1, 344, 168,14,-325,34,328],
 [42.6, 288,   4,22,-354,43,652],
 [46.4, 170, 117,19,-357,22,331],
 [49,   158,184,14,-357,  6,281]
].map(([t,x,z,h,yaw,tilt,d])=>{
 const r=d*Math.cos(tilt*radians);
 return [t,x+r*Math.sin(yaw*radians),h+d*Math.sin(tilt*radians),z+r*Math.cos(yaw*radians),yaw,tilt,d]
});
const stops=[
 [0,'湖畔起飞'],[3.9,'宝麗湾酒店'],[7.6,'仙湖奇迹世界'],[12.3,'海豚湾酒店'],
 [16.1,'萌宠乐园'],[19.6,'澄江化石地博物馆'],[23.9,'远眺抚仙湖'],
 [28.3,'欢乐农场'],[32.7,'翡翠湾酒店'],[36,'彩虹广场商业街'],[40.1,'度假村全景'],[45.1,'湖畔返航']
];
const length=route[route.length-1][0];
function sample(t){
 let i=0;while(i<route.length-2&&t>route[i+1][0])i++;
 const a=route[i],b=route[i+1],span=b[0]-a[0],u=clamp((t-a[0])/span,0,1),u2=u*u;
 const at=(k,j)=>{
   const l=route[k-1],p=route[k],r=route[k+1];
   if(!l||!r)return 0;
   const x=(p[j]-l[j])/(p[0]-l[0]),y=(r[j]-p[j])/(r[0]-p[0]);
   return x*y>0?2*x*y/(x+y):0
 };
 const blend=j=>a[j]+(b[j]-a[j])*u2*(3-2*u)+span*u*(1-u)*((1-u)*at(i,j)-u*at(i+1,j));
 return [1,2,3,4,5,6].map(blend)
}
function shot(t,w,h){
 const [ex,ey,ez,yaw,tilt,d]=sample(t),r=d*Math.cos(tilt*radians);
 // Wider field of view in portrait. Both a route overview and a readable
 // near pass should fit above the playback rail.
 const s=Math.max(w/2.24,Math.min(w/.94,h*1.20),h*.40)/d;
 return {x:ex-r*Math.sin(yaw*radians),z:ez-r*Math.cos(yaw*radians),
         y:ey-d*Math.sin(tilt*radians),s,yaw,tilt,lens:1/d}
}
window.heliTour=({host,extras,reduce,begin,end,draw,wake})=>{
 const start=document.createElement('button'),panel=document.createElement('section');
 start.id='heliStart';start.hidden=true;start.innerHTML=plane+'<span>直升机环游</span>';
 start.title='直升机环游 · 约 49 秒';start.setAttribute('aria-label','直升机环游');
 extras.querySelector('.parkSwitch').before(start);
 panel.id='heliTour';panel.hidden=true;panel.setAttribute('role','dialog');
 panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','直升机环游');
 panel.innerHTML='<div id="heliPoint" role="status">'+plane+'<span></span></div>'+
  '<button id="heliExit" aria-label="退出环游">'+icons.leave+'退出</button>'+
  '<div id="heliBar"><button id="heliPause"></button><div id="heliTrack">'+
  '<input type="range" id="heliSeek" aria-label="环游进度" min="0" max="'+length+'" value="0" step="0.1">'+
  '<time id="heliTime"></time></div><button id="heliView"></button></div>';
 host.after(panel);
 const stop=$('#heliExit'),pause=$('#heliPause'),view=$('#heliView'),seek=$('#heliSeek'),
       title=$('#heliPoint span'),counter=$('#heliTime');
 let active=false,paused=false,time=0,stamp=null,station=-1,preference=null,inCabin=false,
     seekId=null,rendered=-1;
 function cabin(newMode){
  if(inCabin===newMode&&view.childElementCount)return;
  inCabin=newMode;
  view.innerHTML=inCabin?plane+'看机身':icons.window+'进座舱';
  view.title=inCabin?'切换到跟拍视角':'切换到座舱视角'
 }
 function freeze(on){
  paused=on;stamp=null;
  pause.setAttribute('aria-label',on?'继续环游':'暂停环游');
  pause.innerHTML=on?icons.play:icons.pause;
  pause.title=on?'继续环游':'暂停环游';
  if(!on)wake()
 }
 function redraw(advancing=false){
  const k=stops.reduce((n,v,i)=>time>=v[0]?i:n,0);
  const sameStation=station===k;
  if(!sameStation){station=k;title.textContent=stops[k][1]}
  const t=reduce.matches?[1,5.6,9.9,14.2,17.9,21.8,25.9,30.6,34.4,38.1,42.6,46.4][k]:time;
  const gate=Math.min(t-4.1,45.6-t);
  cabin(preference??(reduce.matches||gate>=0));
  if(seekId===null)seek.value=time;
  const secs=Math.floor(time);
  if(rendered!==secs||!sameStation){
   counter.textContent='0:'+String(secs).padStart(2,'0')+' / 0:'+length;
   seek.setAttribute('aria-valuetext',stops[k][1]+'，'+secs+' 秒');
   rendered=secs
  }
  seek.style.setProperty('--flight',100*time/length+'%');
  if(advancing&&sameStation&&reduce.matches)return;
  // Match cut between cameras. Never put the helicopter outside its own
  // windscreen, even if the visitor stops on the transition frame.
  const blend=preference===null&&!reduce.matches?clamp(1-Math.abs(gate)/.52,0,1):0;
  const bank=reduce.matches?0:clamp((sample(t+.35)[3]-sample(t-.35)[3])*.0028,-.04,.04);
  draw(shot(t,host.clientWidth,host.clientHeight),{bank,t,inCabin,blend,edge:Math.min(t,length-t),reduced:reduce.matches})
 }
 function depart(){
  if(active||start.hidden||!begin())return;
  active=true;time=0;rendered=station=-1;preference=null;seekId=null;
  host.inert=true;host.classList.add('inFlight');panel.hidden=false;
  pause.focus({preventScroll:true});freeze(false);redraw();wake()
 }
 function finish(landed=false){
  if(!active)return;
  active=false;seekId=null;host.inert=false;host.classList.remove('inFlight');panel.hidden=true;
  end(landed);
  if(!start.hidden)start.focus({preventScroll:true})
 }
 function tick(now){
  if(!active||paused||seekId!==null)return;
  // Reset the clock on resume. Background time must not consume the flight.
  const elapsed=stamp===null?0:now-stamp;
  if(stamp!==null&&elapsed<(reduce.matches?96:1000/60-1))return;
  // Native WebViews can suspend RAF without sending visibilitychange.
  if(elapsed<1000)time+=elapsed/1000;
  stamp=now;
  if(time>=length){finish(true);return}
  redraw(true)
 }
 function scrub(v){if(!active)return;time=clamp(v,0,length);stamp=null;redraw();wake()}
 start.onclick=depart;
 pause.onclick=()=>{if(paused&&time>=length)scrub(0);freeze(!paused)};
 stop.onclick=()=>finish();
 view.onclick=()=>{preference=!inCabin;redraw();wake()};
 seek.onpointerdown=e=>{seek.setPointerCapture(e.pointerId);seekId=e.pointerId};
 seek.oninput=()=>scrub(seek.valueAsNumber);
 function releaseSeek(e){
  if(e.pointerId!==seekId)return;
  seekId=null;stamp=null;if(active)wake()
 }
 seek.onlostpointercapture=seek.onpointerup=seek.onpointercancel=releaseSeek;
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();finish()}
  else if(e.key===' '&&e.target===seek){e.preventDefault();pause.click()}
  else if(e.key==='Tab'){
   const first=e.shiftKey?stop:view,last=e.shiftKey?view:stop;
   if(e.target===first){e.preventDefault();last.focus()}
  }
  e.stopPropagation()
 };
 function resetClock(){
  if(!active)return;
  stamp=null;seekId=null;
  if(!document.hidden)wake()
 }
 for(const event of ['visibilitychange','freeze','resume'])document.addEventListener(event,resetClock);
 window.addEventListener('pageshow',resetClock);
 reduce.addEventListener?.('change',()=>{if(active){redraw();wake()}});
 return {get active(){return active},get playing(){return active&&!paused&&seekId===null},
   show(on){start.hidden=!on},tick,finish,refresh(){if(active)redraw()},
   suspend(){if(active)freeze(true)}}
};
})();
