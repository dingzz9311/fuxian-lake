(()=>{
'use strict';
const $=s=>document.querySelector(s),D=document,G=$('#game'),surface=$('#surface'),cam=$('#camera'),ground=$('#ground'),pins=$('#pins'),tray=$('#selection'),sheet=$('#sheet'),shade=$('#dimmer'),music=window.LakeMusic;
const imgsrc=p=>window.INLINE_PIXEL?.[p]||p,photo=(p,c='')=>'<img class="'+c+'" alt="" src="'+imgsrc(p)+'">';
const {min,max,round,abs,hypot}=Math,clamp=(v,l,h)=>max(l,min(h,v)),px=x=>round(x)+'px',pad=n=>String(n).padStart(2,'0');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),outside=Object.fromEntries(MAP_DATA.pois.map(p=>[p.id,p])),inside=Object.fromEntries([...RESORT,...EXTRA].map(p=>[p.id,p]));
const lakeIDs='resort sakuravalley xiaowan sunmountain sbay sailing starrytown gushan mingxing luchong jianshan redbeach guanglong moonbay museum'.split(' ');
const parkIDs='wheel wonder dolphins ocean pets theatre rainbow springs baoli dolphinHotel emerald stellar visitor museum'.split(' ');
const short={resort:'超级度假村',sakuravalley:'樱花谷',starrytown:'星空小镇',sunmountain:'太阳山',luchong:'禄充',moonbay:'月亮湾',museum:'澄江博物馆',gushan:'孤山岛',wheel:'仙湖光帆',dolphinHotel:'海豚湾酒店',theatre:'大剧院',pets:'萌宠乐园',ocean:'海洋科普馆',rainbow:'彩虹广场',wonder:'仙湖奇迹世界',springs:'温泉',baoli:'宝麗湾酒店'};
const VR='https://www.720yun.com/vr/081jegtysn0';
const effect=id=>music.effect(id),ext=(url,body,cl='')=>'<a class="'+cl+'" target="_blank" rel="noopener noreferrer" href="'+url+'">'+body+'</a>';
const btn=(action,body,cl='',name='')=>'<button data-do="'+action+'" class="'+cl+'" '+(name?'aria-label="'+name+'"':'')+'>'+body+'</button>';
const art={},sprite=(id,cl='')=>{art[id]||=placeArt(id).toDataURL();return '<img class="pix '+cl+'" src="'+art[id]+'" alt="">'};
const blank=()=>D.createElement('canvas'),rec={},layers={},imgs={};
const parkCan=blank();let parkFringe,parkScene,park=false,mode=innerWidth>innerHeight*1.12?'design':'plan',chosen='resort',parkId='',scene,frame,animTime=0;
function preparePark(){
 if(!parkScene){
  parkScene=drawPark(parkCan);
  // Extend only the perimeter scenery into the margins on shorter phones.
  parkFringe=blank();parkFringe.width=600;parkFringe.height=780;
  const ctx=parkFringe.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.save();ctx.translate(60,0);ctx.scale(-1,1);ctx.drawImage(parkCan,0,0,17,780,0,0,60,780);ctx.restore();
  ctx.save();ctx.translate(600,0);ctx.scale(-1,1);ctx.drawImage(parkCan,463,0,17,780,0,0,60,780);ctx.restore();
  parkFringe.className='edgeArt';
 }
 return parkScene
}
const modeKey=()=>park?'park':mode, list=()=>park?parkIDs:lakeIDs, selected=()=>park?parkId:chosen;
const get=(id,inner=park)=>inner?inside[id]:outside[id],title=(id,inner=park)=>short[id]||get(id,inner).name;
let saved=[],seen=[],historyOK=location.protocol!=='file:',panel='',previousFocus,toastTimer;
try{let ev=JSON.parse(localStorage.getItem('lake-px1')||'{}');saved=ev.saved.filter(k=>typeof k==='string'&&get(k.slice(1),k[0]==='p'));seen=ev.seen.filter(k=>outside[k])}catch{}
function store(){try{localStorage.setItem('lake-px1',JSON.stringify({saved,seen}))}catch{toast('浏览器限制存储，本次浏览有效')}}
function toast(s){let n=$('#toast');clearTimeout(toastTimer);n.textContent=s;n.hidden=false;toastTimer=setTimeout(()=>n.hidden=true,2100)}
const addHistory=()=>{if(historyOK)try{history.pushState({pixel:true,park,panel},'',location.href)}catch{historyOK=false}};
function drawSound(){let b=$('#music'),on=music.isOn();b.innerHTML=ico(on?'note':'muted',22);b.setAttribute('aria-label',on?'关闭音乐':'开启音乐');b.setAttribute('aria-pressed',String(on))}
function controls(){
 G.classList.toggle('park',park);G.classList.toggle('showZoom',showZoom);surface.setAttribute('aria-label',(park?'度假村':'环湖')+'地图，拖动查看，双指缩放');
 $('#brand').innerHTML=park?'<h1>寒武纪超级度假村</h1><span>CAMBRIAN SUPER RESORT</span>':'<h1>抚仙湖漫游记</h1><span>FUXIAN LAKE</span>';
 $('#switch').innerHTML=park?ico('home')+'回湖区':ico('layers')+'切换视角';
 $('#legend').innerHTML=park?btn('labels',labels?'隐藏地名':'显示地名','key'):'<span class="compass" style="--angle:'+(mode==='design'?62:0)+'deg">N<svg width="22" height="24" viewBox="0 0 22 24"><path fill="#163750" d="M11 0L21 23L11 18L1 23Z"/><path fill="#ff6239" d="M11 4V16L4 20Z"/><path fill="#fff6da" d="M11 4V16L18 20Z"/></svg></span>';
 $('#bar').innerHTML=btn('list',ico('map',23)+(park?'园区目录':'地点'))+(park?ext(VR,ico('lens',22)+'全景'):btn('routes',ico('pin',22)+'路线'))+btn('bag',ico('bag',21)+'行囊'+(saved.length?'<i>'+saved.length+'</i>':''))+(park?btn('zoomtools',ico('reset')+'缩放'):'' );
 let credit=$('#credit');credit.textContent=park?'园区示意图 · 开放情况以现场为准':MAP_DATA.attribution;
 if(park)credit.removeAttribute('href');else credit.href='https://www.openstreetmap.org/copyright';
 for(const n of ['out','in','reset'])$('[data-do="'+n+'"]').innerHTML=ico(n,20);
 drawSound();dock()
}
function dock(){
 let id=selected(),p=get(id),enter=!park&&id==='resort',intro=park&&!id;
 let name=intro?'探索度假村':id==='museum'?short.museum:p.name;
 let note=intro?'点击建筑，探索园区':enter?'东北岸 · 亲子度假':park?(id==='wonder'?'九天玄鸟塔 · 时空光轮':id==='wheel'?'仙湖奇迹号 · 高空观景':p.type+' · 园区导览'):p.shore+' · '+({water:'水上体验',nature:'自然风景',culture:'人文探索',town:'村镇漫游'}[p.category]||'湖畔漫游');
 let action=intro?'list':enter?'enter':'detail',cta=intro?'看项目':enter?'进入园区':'看详情';
 tray.innerHTML=(!park?sprite(id,'thumb'):'')+'<div class="placeTitle"><b>'+name+'</b><small>'+note+'</small></div>'+btn(action,cta+ico('right',13),'gold');
 tray.dataset.default=action;
}
let allW=0,showZoom=false,W=0,H=0,headY,bottom,scale=1,fit=1,x=0,y=0,stage,labels=true,visit=0,parkW,viewTop,viewBottom;
let tick=0,timeout=0,painted=0,stopped=0;
const touches=new Map();
function animate(){
 clearTimeout(timeout);cancelAnimationFrame(tick);if(D.hidden||panel||reduce.matches||!scene)return;
 timeout=setTimeout(()=>tick=requestAnimationFrame(t=>{
  if(D.hidden||panel||reduce.matches)return;
  if(!touches.size&&t>=stopped){animTime+=min(t-painted,112);scene.paint(animTime)}
  painted=t;animate()
 }),park?46:55)
}
D.addEventListener('visibilitychange',()=>{music.pause(D.hidden);animate()});reduce.addEventListener?.('change',animate);
function initScene(){
 const k=modeKey();if(park){scene=preparePark();stage={w:480,h:780,mid:[240,390],points:scene.spots};ground.replaceChildren(parkFringe,parkCan)}
 else{
  stage=STAGE[k];
  if(!layers[k]){const im=new Image();im.alt='';im.className='pix';im.src=imgsrc('pixel/'+k+'.png');const cv=blank();layers[k]=[im,cv];rec[k]=lakeLife(cv,stage,k==='design')}
  ground.replaceChildren(...layers[k]);scene=rec[k]
 }
 scene.paint(animTime);ground.style.width=px(stage.w);ground.style.height=px(stage.h);
 controls();layout();animate()
}
function layout(){
 H=G.clientHeight;
 let total=allW=G.clientWidth,small=H<=510&&total>H;
 parkW=min(total,max(350,round((H-130)*.64)),620);
 if(total<700)parkW=total;
 G.style.setProperty('--parkW',parkW+'px');
 headY=$('#head').getBoundingClientRect().bottom;bottom=$('#tray').getBoundingClientRect().top;
 surface.style.width=park?parkW+'px':'100%';W=surface.clientWidth;
 if(!park){skyline($('#sky'),W,$('#sky').clientHeight||95);requestAnimationFrame(()=>{if(!park)skyline($('#sky'),W,$('#sky').clientHeight||95)})}
 viewTop=park?headY+2:headY+(small?1:15);viewBottom=bottom-(park?0:12);
 const avail=viewBottom-viewTop;
 if(park){
  fit=W/480;
  if(!small)fit=max(fit*.83,min(fit,avail/641));else fit=min(fit,max(.66,avail/343));
 }else if(mode==='plan')fit=min((W-108)/204,(avail-(small?95:154))/407);
 else fit=min((W-(W>650?160:45))/478,(avail-(W>650?61:100))/217);
 fit=max(.48,fit);
 reset(false)
}
function clampWorld(X,Y,S){
 let bw=stage.w*S,bh=stage.h*S;
 if(park){
  const start=viewTop-46*S,end=bottom-680*S-4;
  return [(bw<=W?(W-bw)/2:clamp(X,W-bw,0)), start<=end?(start+end)/2:clamp(Y,end,start)]
 }
 let minX=min(W-bw,0),minY=min(H-bh,0);
 let q=(a,b)=>clamp(a,0,b);
 return [bw<=W?(W-bw)/2:clamp(X,max(minX,W*.2-(stage.mid[0]+stage.lakeWidth/2)*S),min(0,W*.8-(stage.mid[0]-stage.lakeWidth/2)*S)),
 bh<=H?(H-bh)/2:clamp(Y,max(minY,viewTop+60-(stage.mid[1]+stage.lakeHeight/2)*S),min(0,viewBottom-60-(stage.mid[1]-stage.lakeHeight/2)*S))]
}
function reset(smooth=true){
 let [a,b]=stage.mid;move(W/2-a*fit,(viewTop+viewBottom)/2-b*fit+(!park&&mode==='plan'?(H<=510?24:40):0),fit,smooth)
}
function move(X,Y,S,smooth=false,fast=false){
 [x,y]=clampWorld(X,Y,S);scale=S;
 if(!fast){x=round(x);y=round(y)}
 const easing=smooth&&!reduce.matches?'.36s cubic-bezier(.18,.82,.29,1)':'0s';
 cam.style.transitionDuration=easing.split(' ')[0];cam.style.transitionTimingFunction='cubic-bezier(.18,.82,.29,1)';
 cam.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+S+')';
 if(!fast){
  if(park&&!showZoom&&scale>fit*1.03)G.classList.remove('showZoom');
  pins.style.transform='scale('+(1/S)+')';renderPins();
  $('[data-do=out]').disabled=scale<fit*1.01;$('[data-do=in]').disabled=scale>=fit*3.4-.01;
  if(smooth)stopped=performance.now()+240
 }
}
function zoom(f,a=W/2,b=(viewTop+viewBottom)/2){
 const n=clamp(scale*f,fit,fit*3.4);if(n<=fit*1.01)return reset();
 move(a-(a-x)*n/scale,b-(b-y)*n/scale,n,true)
}
const offsets={
 plan:{resort:[18,-55],redbeach:[-49,-26],luchong:[-54,9],mingxing:[-58,5],gushan:[-56,-12],starrytown:[56,-2],sailing:[59,29],xiaowan:[42,21],sbay:[41,16],sunmountain:[42,24],jianshan:[-54,-24],guanglong:[-15,-48],sakuravalley:[53,12],museum:[40,-44],moonbay:[-30,-54]},
 design:{resort:[51,-23],redbeach:[-10,-52],luchong:[-35,-46],mingxing:[-34,-51],gushan:[-25,-53],starrytown:[12,48],sailing:[-15,52],xiaowan:[42,39],sbay:[13,49],sunmountain:[33,48],jianshan:[-26,-53],guanglong:[29,-47],sakuravalley:[55,31],museum:[6,-56],moonbay:[26,-53]}
};
function pos(a,b){return 'left:'+px(a*scale)+';top:'+px(b*scale)+';'}
function renderPins(){
 const zoomCtl=$('[data-do=zoomtools]');
 if(zoomCtl){
  const far=scale>fit*1.03;zoomCtl.innerHTML=ico(far?'out':'reset')+(far?'全图':'缩放')
 }
 let html='';
 if(park){
  const closeShip=labels&&['wonder','wheel'].includes(parkId)&&scale>1.12&&scale>fit*1.15;
  if(labels)for(let [id,p] of Object.entries(scene.labels)){
   if(closeShip&&id==='wonder')continue;
   if(closeShip&&id!=='wheel')continue;
   const selected=id===parkId;
   let size=min(18,max(12,round(scale*17))),name=title(id);
   if(closeShip&&id==='wheel')name='仙湖光帆摩天轮';else if(size<14&&id==='wheel')name='摩天轮';
   if(size<14&&id==='ocean')name='科普馆';
   let safe=clamp(p[0]*scale,size*name.length/2+6,W-6-size*name.length/2);
   html+='<button class="placard '+(selected?'selected':'')+'" data-loc="'+id+'" style="'+pos(scale<=fit*1.01?safe/scale:p[0],p[1])+'--label:'+size+'px" aria-label="'+inside[id].name+'">'+name+'</button>'
  }
  if(closeShip){
   for(const [a,b,n] of [[285,501,'九天玄鸟塔'],[213,510,'时空光轮'],[153,480,'仙湖奇迹号']]){
    let left=clamp(a*scale,W*.09-x+n.length*6,W-10-x-n.length*8);
    if(abs(left-a*scale)>32)continue;
    html+='<button class="placard '+(n==='仙湖奇迹号'?'selected':'')+'" style="'+pos(left/scale,b)+'--label:'+clamp(round(scale*10),13,17)+'px" data-loc="wonder">'+n+'</button>'
   }
  }
 }else{
  const vert=mode==='plan',small=W<360||H<650,wide=W>650,ratio=scale/fit;
  const popular=vert?['resort','redbeach','luchong','sailing','gushan','starrytown','xiaowan','mingxing']:['resort','redbeach','gushan','sailing','luchong','starrytown','xiaowan'];
  let show=[...new Set([chosen,...popular,...(ratio>1.3||wide?lakeIDs:[])])],boxes=[];
  const spots=stage.points;
  for(let id of lakeIDs){
   let [a,b]=spots[id],sel=id===chosen;
   html+='<button class="point '+(sel?'selected':'')+'" data-loc="'+id+'" aria-label="'+outside[id].name+'位置" style="'+pos(a,b)+'z-index:'+(sel?4:2)+'"><i class="dot"></i></button>'
  }
  for(let id of show){
   const sel=id===chosen,[a,b]=spots[id],dx=a*scale,dy=b*scale;
   let size=round((sel?74:50)*(small?.9:1)*(wide?1.34:1)*min(1.26,Math.pow(ratio,.3)));
   if(!vert&&!wide&&!sel)size=43;
   let font=wide?18:(small?14:15),name=title(id),ww=max(size,name.length*font+10),hh=size*.875+font+8;
   let [u,v]=offsets[mode][id],mx=dx+u*size/54,my=dy+v*size/54;
   const bounds=(z,lo,hi)=>lo<hi?clamp(z,lo,hi):z;
   if(ratio<=1.02){
    mx=bounds(mx,ww/2+9-x,W-ww/2-9-x);
    my=bounds(my,viewTop+hh/2-y,viewBottom-hh/2-y)
   }
   const candidates=[[mx,my],[mx,my-16],[mx,my+16],[mx,dy+Math.sign(v)*hh*.80],[dx+Math.sign(u)*(.5*ww+19),dy],[dx,dy-.5*hh-19],[dx,dy+.5*hh+19],[dx-Math.sign(u)*(.5*ww+19),dy]];
   if(vert&&id==='starrytown'&&ratio<=1.02&&W<650){
    if(dx+x+ww+18>W-151)candidates.unshift([dx-ww*.52-15,min(dy+5,viewBottom-hh/2-y-4)]);
    candidates.push([dx+ww*.5+18,bottom-72-hh/2-y])
   }
   if(sel&&ratio<=1.02&&vert&&['resort','moonbay','museum','guanglong','redbeach'].includes(id))candidates.unshift([mx,viewTop-y+hh/2+1]);
   let pick;
   for(let [cx,cy] of candidates){
    if(ratio<=1.02&&(cx+x<ww/2+4||cx+x>W-ww/2-4||cy+y<viewTop+hh/2-2||cy+y>viewBottom-hh/2+2))continue;
    if(ratio<=1.02&&W<700&&cx+x+ww*.5>W-151&&cy+y+hh*.5>bottom-65)continue;
    if(boxes.some(([a,b,w,h])=>abs(cx-a)<(ww+w)/2+5&&abs(cy-b)<(hh+h)/2+6))continue;
    if(Object.values(spots).some(([a,b])=>abs(cx-a*scale)<ww/2+9&&abs(cy-b*scale)<hh/2+9))continue;
    pick=[cx,cy];break
   }
   if(!pick&&id==='starrytown'&&ratio<=1.02&&vert&&W<700)pick=[dx+ww*.5+13,min(dy-37,bottom-69-hh/2-y)];
   if(!pick&&!sel)continue;
   if(!pick)pick=[mx,my];
   if(ratio<=1.02&&sel&&vert&&id==='resort'){
     pick[1]=min(pick[1],min(...Object.values(stage.points).map(v=>v[1]))*scale-hh/2-15)
   }
   if(sel&&abs(pick[0]-dx)<ww/2+9&&abs(pick[1]-dy)<hh/2+9)pick[1]=(dy+y<viewTop+hh+20?dy+hh/2+22:dy-hh/2-18);
   boxes.push([...pick,ww,hh]);
   html+='<button class="mark '+(sel?'selected':'')+'" aria-label="'+outside[id].name+'" data-loc="'+id+'" style="'+pos(pick[0]/scale,pick[1]/scale)+'--s:'+size+'px;--label:'+font+'px;z-index:'+(sel?3:1)+'">'+sprite(id)+'<span>'+name+'</span></button>'
  }
 }
 pins.innerHTML=html
}
function focus(id,near=false){
 if(!stage.points[id])return;let [a,b]=stage.points[id],s=scale;
 if(park&&['wheel','wonder'].includes(id)){
  const fitShip=min((W-30)/213,(viewBottom-viewTop-37)/274);
  s=clamp(fitShip,fit,fit*3.4);
  move(W/2-222*s,(viewTop+viewBottom)/2-378*s,s,true);
  return
 }
 if(near)s=max(scale,fit*(park?1.65:1.52));
 if(s<=fit*1.01&&!park)return reset(false);
 move(W*.5-a*s,(viewTop+viewBottom)*.5-b*s,s,true)
}
function pick(id,again=false,near=false){
 let repeat=id===selected();if(park){
  if(!inside[id])return;parkId=id;
  if(id==='stellar'){dock();renderPins();return details(id)}
  scene.play(id,animTime);effect(['wheel','dolphins','pets'].includes(id)?id:'tap')
 }else{
  if(!outside[id])return;chosen=id;effect('tap')
 }
 dock();focus(id,near);renderPins();
 if(again&&id==='resort'&&!park)enter();else if(again&&repeat)details(id)
}
function step(n){
 let ids=list().filter(id=>!(park&&id==='stellar')),i=ids.indexOf(selected());pick(ids[((i<0&&n<0?0:i)+n+ids.length)%ids.length])
}
function transition(){
 if(reduce.matches||!ground.animate)return;
 ground.animate([{opacity:.3,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'cubic-bezier(.15,.83,.23,1)'});
 pins.animate([{opacity:0},{opacity:0,offset:.32},{opacity:1}],{duration:430})
}
let restore;
function enter(push=true){
 if(park)return;
 showZoom=false;restore={x,y,scale,w:W,h:H,chosen};park=true;parkId='';labels=true;
 if(push)addHistory();
 initScene();effect('open');music.mode('park');transition()
}
function leave(){
 park=false;chosen=restore?.chosen||'resort';initScene();
 if(restore&&W===restore.w&&H===restore.h)move(restore.x,restore.y,restore.scale);
 music.mode('lake');transition()
}
function toggleView(){
 if(park)return goBack();
 mode=mode==='plan'?'design':'plan';effect('view');initScene();transition();
 toast(mode==='plan'?'南北全图 · 北向上':'横向湖景 · 北向右上')
}

// The gesture starts on the artwork. Only commit an action when the finger
// is released without a drag, so a pinch above a landmark cannot open it.
let gestureRect,hold,dragging=false,pending=0,lastTap=0,releaseTime=0;
function reference(){
 let [u,v]=[...touches.values()];if(!u)return;
 hold={x,y,scale,u,v,last:u,ts:performance.now(),vx:0,vy:0,el:u.el}
}
function local(e){let r=gestureRect||surface.getBoundingClientRect();return {a:e.clientX-r.left,b:e.clientY-r.top,el:e.type==='pointerdown'?e.target.closest('[data-loc]'):null}}
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0||touches.size>=2||panel)return;e.preventDefault();surface.setPointerCapture(e.pointerId);gestureRect||=surface.getBoundingClientRect();
 touches.set(e.pointerId,local(e));if(touches.size===1)dragging=false;else dragging=true;
 cam.style.transitionDuration='0s';reference()
});
function pan(){
 pending=0;if(!touches.size||!hold)return;
 let [u,v]=[...touches.values()],o=hold;
 if(v&&o.v){
  let d=hypot(v.a-u.a,v.b-u.b),start=max(2,hypot(o.u.a-o.v.a,o.u.b-o.v.b)),n=clamp(o.scale*d/start,fit,fit*3.4);
  move((u.a+v.a-(o.u.a+o.v.a-2*o.x)*n/o.scale)/2,(u.b+v.b-(o.u.b+o.v.b-2*o.y)*n/o.scale)/2,n,false,true)
 }else if(!v){
  let dx=u.a-o.u.a,dy=u.b-o.u.b;if(hypot(dx,dy)>5)dragging=true;if(!dragging)return;
  let now=performance.now(),dt=max(8,now-o.ts);
  o.vx=(u.a-o.last.a)/dt;o.vy=(u.b-o.last.b)/dt;o.last=u;o.ts=now;
  surface.classList.add('drag');move(o.x+dx,o.y+dy,o.scale,false,true)
 }
}
surface.addEventListener('pointermove',e=>{if(touches.has(e.pointerId)){touches.set(e.pointerId,local(e));pending||=requestAnimationFrame(pan)}});
function tapped(u){
 let a=(u.a-x)/scale,b=(u.b-y)/scale;
 if(u.el&&!u.el.classList.contains('point'))return pick(u.el.dataset.loc,true);
 if(park){
  if(a>251&&a<317&&b>387&&b<488)return pick('wonder',true);
  const limits={visitor:[52,33],museum:[68,34],dolphinHotel:[81,44],pets:[53,41],emerald:[70,46],springs:[49,31],ocean:[54,36],dolphins:[54,37],theatre:[73,63],wheel:[71,62],wonder:[107,60],baoli:[124,67],rainbow:[75,66]};
  const hit=Object.keys(limits).map(k=>[k,hypot((a-scene.spots[k][0])/limits[k][0],(b-scene.spots[k][1])/limits[k][1])]).sort((a,b)=>a[1]-b[1])[0];
  if(hit[1]<1.12)return pick(hit[0],true)
 }else{
  let near=lakeIDs.map(k=>[k,hypot(stage.points[k][0]-a,stage.points[k][1]-b)*scale]).sort((a,b)=>a[1]-b[1])[0];
  if(near[1]<16)return pick(near[0],true);
  if(scene.tap(a,b,animTime)){effect('boat');scene.paint(animTime);return}
 }
 let now=performance.now();if(lastTap&&now-lastTap<300){zoom(scale>=fit*2?.45:1.8,u.a,u.b);lastTap=0}else lastTap=now
}
function endTouch(e){
 if(!touches.has(e.pointerId))return;
 if(pending){cancelAnimationFrame(pending);pan()}
 const o=hold;touches.delete(e.pointerId);if(touches.size){reference();dragging=true;return}
 releaseTime=performance.now();surface.classList.remove('drag');
 if(!dragging&&e.type==='pointerup'&&hypot(local(e).a-o.u.a,local(e).b-o.u.b)<10)tapped(o.u);
 else{
  let f=(releaseTime-o.ts<65&&abs(scale-o.scale)<.01)?75:0;
  move(x+clamp(o.vx*f,-100,100),y+clamp(o.vy*f,-100,100),scale,f>0)
 }
 hold=null;gestureRect=null
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(ev,endTouch);
surface.addEventListener('click',e=>{const b=e.target.closest('[data-loc]');if(e.detail===0&&b&&performance.now()-releaseTime>400)pick(b.dataset.loc,true)});
surface.addEventListener('wheel',e=>{e.preventDefault();let {a,b}=local(e);zoom(Math.exp(-clamp(e.deltaY,-90,90)*.0035),a,b)},{passive:false});
let first,trayLock=0;
tray.addEventListener('pointerdown',e=>{first=[e.clientX,e.clientY];tray.setPointerCapture(e.pointerId)});
tray.addEventListener('pointerup',e=>{if(!first)return;let dx=e.clientX-first[0],dy=e.clientY-first[1];first=null;if(abs(dx)>32&&abs(dx)>abs(dy)*1.2){step(dx<0?1:-1);trayLock=performance.now()+300}});
tray.addEventListener('pointercancel',()=>first=null);
let panelId='',whichPhoto=0,album=[],panelPark=false,locTab='',bagTab='saved',panelReturn=null;
const page=(heading,inner,info='')=>{
 if(!panel){previousFocus=D.activeElement;G.inert=true;shade.hidden=sheet.hidden=false;addHistory()}
 panel=heading;$('#toast').hidden=true;clearTimeout(timeout);
 sheet.innerHTML='<div class="grip">'+btn('home',ico('home',22),'key sq','返回地图')+'<strong id="heading">'+heading+'</strong><small>'+info+'</small>'+btn('close',ico('close',16),'key sq','关闭')+'</div><div class="scroll">'+inner+'</div>';
 sheet.focus({preventScroll:true})
};
function hide(){
 G.inert=false;shade.hidden=sheet.hidden=true;panel='';sheet.innerHTML='';panelReturn=null;sheet.style.transform='';
 previousFocus?.focus?.({preventScroll:true});if(G.clientHeight!==H||G.clientWidth!==allW)layout();animate()
}
let after=null,backing=false;
function goBack(cb){
 if(backing)return;
 if(historyOK&&history.state?.pixel){
  after=cb;backing=true;history.back()
 }else{if(panel)hide();else if(park)leave();cb?.()}
}
window.addEventListener('popstate',e=>{
 if(panel)hide();
 if(!!e.state?.park!==park){if(park)leave();else enter(false)}
 const next=after;backing=false;after=null;next?.()
});
shade.addEventListener('click',()=>goBack());
function shift(id,toPark){
 goBack(()=>{
  if(toPark&&!park)enter();
  if(!toPark&&park)return goBack(()=>pick(id,false,true));
  pick(id,false,true)
 })
}
const item=(id,inner=park,badge=false)=>{
 const p=get(id,inner),k=(inner?'p':'l')+id;
 return btn('show:'+k,(badge?photo(p.image,'badge'):inner?photo('pixel/inn/'+p.image,'mini'):sprite(id))+'<div class="placeTitle"><b>'+p.name+'</b><small>'+(inner?p.type:p.shore+' · '+p.headline)+'</small></div>'+ico('right',14),'loc')
};
function directory(){
 panelReturn=null;locTab='';
 const opts=park?['全部','游玩','酒店','配套']:['全部','东岸','西岸','北岸','南岸'];
 page(park?'园区目录':'环湖地点','<input type="search" aria-label="搜索地点" placeholder="输入地点名称" class="search" maxlength="30"><div class="filters">'+opts.map((s,i)=>btn('filter:'+s,s,i?'':'on')).join('')+'</div><div id="results"></div>',list().length+' 处');
 $('.search').oninput=filter;filter()
}
function filter(){
 let q=$('.search').value.trim().toLowerCase(),tab=locTab||'全部';
 const group=park?{'游玩':'wheel wonder dolphins ocean pets theatre springs','酒店':'baoli dolphinHotel emerald stellar','配套':'rainbow visitor museum'}:{'东岸':'resort sakuravalley xiaowan sunmountain sbay sailing','西岸':'mingxing luchong jianshan redbeach','北岸':'moonbay museum guanglong','南岸':'starrytown gushan'};
 let ids=tab==='全部'?list():group[tab].split(' ');
 $('#results').innerHTML=ids.filter(i=>(get(i).name+title(i)+(get(i).en||get(i).english)+(i==='resort'?'寒武纪小镇欢乐大世界海豚湾宝麗湾摩天轮仙湖奇迹世界':'')).toLowerCase().includes(q)).map(i=>item(i)).join('')||'<p>没有找到地点，换个名字试试。</p>';
 document.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('on',b.textContent===tab))
}
const keyFor=()=> (panelPark?'p':'l')+panelId;
function setAlbum(p){
 album=panelPark?[{src:p.image,caption:p.name},...(MORE[panelId]||[])].map(i=>({...i,src:'pixel/inn/'+i.src})):MAP_PHOTOS[p.id];
 whichPhoto=0
}
function slide(n){
 whichPhoto=(whichPhoto+n+album.length)%album.length;
 const a=album[whichPhoto];
 $('.photos figure').innerHTML='<img '+(panelId==='visitor'?'style="object-position:50% 74%"':'')+'alt="'+a.caption+'" src="'+imgsrc(a.src)+'"><figcaption>'+(album.length>1?pad(whichPhoto+1)+' / '+pad(album.length)+'　':'')+a.caption.replace('仙湖之光','仙湖光帆')+'</figcaption>';
 $('#source').innerHTML=a.sourceUrl?'图片来自 '+ext(a.sourceUrl,a.credit):''
}
function details(id,inner=park){
 let p=get(id,inner);panelId=id;panelPark=inner;setAlbum(p);
 let resort=!inner&&id==='resort',ids=inner?parkIDs:lakeIDs;
 let coords=inner?(id==='museum'?outside.museum:outside.resort):p,c=coords.coordinates;
 let url='https://uri.amap.com/marker?position='+c.lon_wgs84+','+c.lat_wgs84+'&name='+encodeURIComponent(c.name)+'&coordinate=wgs84&src=fuxian-explorer';
 let name=p.name,tip=p.tip,summary=inner?p.intro:p.description;
 let arrow=(a,dir,label)=>btn(a,ico(dir,16),'key sq',label);
 page(inner?'园区探索':'湖畔漫游',
 '<div class="photos"><figure></figure>'+(album.length>1?'<div class="pair">'+arrow('photo-','left','上一张照片')+arrow('photo+','right','下一张照片')+'</div>':'')+'</div>'+
 '<div class="detail-head"><div><div class="eyebrow">'+(inner?p.en:p.english)+'</div><h2>'+name+'</h2></div>'+(!inner?photo(p.image):'')+'</div>'+
 '<p class="minor">'+(inner?p.type:p.shore+'　'+p.headline)+'</p>'+
 '<div class="row">'+(resort?btn('toPark','进入园区 '+ico('right',14),'gold'):id==='stellar'?ext(VR,'查看全景','gold'):btn('locate',ico('pin',18)+'地图定位','gold'))+btn('save','','key','收藏地点')+'</div>'+
 '<p>'+summary+'</p><p class="tip">'+tip+'</p>'+
 (!inner?btn('stamp','','plain'):'')+
 '<div class="row">'+ext(url,inner&&id!=='museum'?'高德看度假村':'高德看位置','key')+((inner||resort)?ext(VR,'720° 全景','key'):'')+'</div>'+
 '<p class="minor">'+(inner&&id!=='museum'?'高德显示度假村的大致位置。':'点位仅供参考，入口以现场为准。')+'</p><div id="source" class="minor"></div>'+
 '<div class="row divider">'+btn('prev',ico('left',14)+'上一站','key')+btn('next','下一站'+ico('right',14),'key')+'</div>'+
 (panelReturn?btn('return','返回'+panelReturn,'plain'):''),
 pad(ids.indexOf(id)+1)+' / '+ids.length);
 slide(0);refreshSave()
}
function refreshSave(){
 let on=saved.includes(keyFor()),el=$('[data-do=save]');el.innerHTML=ico(on?'tick':'star',18)+(on?'已收藏':'收藏');el.setAttribute('aria-label',on?'取消收藏':'收藏地点');
 let s=$('[data-do=stamp]');if(s)s.innerHTML=ico('album',22)+(seen.includes(panelId)?'已点亮 · 查看徽章册':'我来过，点亮这枚徽章')
}
function nextPlace(n){
 let ids=panelPark?parkIDs:lakeIDs;details(ids[(ids.indexOf(panelId)+n+ids.length)%ids.length],panelPark)
}
function bag(){
 panelReturn=null;let savedView=bagTab==='saved';
 page('我的行囊','<div class="filters">'+btn('saved','收藏 '+saved.length,savedView?'on':'')+btn('seen','徽章册 '+seen.length+' / 15',savedView?'':'on')+'</div>'+
 (savedView?(saved.length?saved.map(k=>item(k.slice(1),k[0]==='p')).join(''):'<p>还没有收藏。打开地点详情，点星星把想去的地方放进行囊。</p>'+btn('list','浏览地点','gold')):'<p class="minor">在环湖地点的详情里点「我来过」点亮徽章，记录保存在本机。</p><div class="stamps">'+lakeIDs.map(id=>btn('show:l'+id,photo(outside[id].image)+'<span>'+title(id)+'</span>',seen.includes(id)?'':'faded')).join('')+'</div>')+
 '<div class="foot minor">'+btn('about','关于地图与操作','plain')+'</div>')
}
const trips=[
 ['初次来，先逛东北岸','带孩子看看化石，再到湖畔看白帆。',['museum','resort','moonbay']],
 ['沿东岸追晚霞','从村落的白墙出发，一路向南找观湖的弯道。',['sakuravalley','xiaowan','sunmountain','sbay']],
 ['西岸的山与水','沿湖看山，留一站给渔村和古树。',['redbeach','jianshan','luchong','mingxing','gushan']]
];
function routes(){
 panelReturn=null;page('环湖路线',trips.map(([name,note,ids],i)=>'<div class="route"><h3>'+pad(i+1)+'　'+name+'</h3><p>'+note+'</p><div class="minor">'+ids.map(i=>title(i)).join(' → ')+'</div>'+btn('trip:'+i,'查看沿途地点'+ico('right',13),'key')+'</div>').join('')+'<p class="minor">路线为游览顺序建议，实际道路和通行情况请以导航为准。</p>')
}
function trip(n){
 let [name,,ids]=trips[n];panelReturn=null;
 page('沿途地点','<h3>'+name+'</h3>'+ids.map(i=>item(i)).join('')+'<div class="row divider">'+btn('routes','其他路线','key')+btn('saveTrip:'+n,'收藏这条路线','gold')+'</div>');sheet.dataset.trip=n
}
function about(){
 page('关于地图','<h2>抚仙湖漫游记</h2><p>拖动地图，双指缩放，双击空白处放大。点击地点，再点下方按钮看介绍。左右滑动下方地点栏可以换一站。</p><p>点帆船，它会乘风加速。进入度假村后，试试点海豚、萌宠和摩天轮。轻触音符，听一首《湖风来信》。</p><p>环湖路及点位沿用抚仙湖环湖漫游地图。园区按全景和实景资料绘制，建筑位置、大小和间距作了示意调整。开放范围与场次以现场为准。</p><p class="minor">'+ext('https://www.openstreetmap.org/copyright',MAP_DATA.attribution)+'<br>'+ext('https://github.com/TakWolf/fusion-pixel-font','Fusion Pixel Font · OFL')+' · Lake Grid 子集</p>'+(window.INLINE_PIXEL?'':ext('classic.html','打开原版地图','key')))
}

// On touch screens only intercept a downward pull at the top, leaving vertical
// reading and horizontal photo gestures to their own handlers.
let pull;
sheet.addEventListener('touchstart',e=>{
 const sc=$('.scroll');pull=null;
 if(!sc||e.touches.length!==1||sc.scrollTop>0||!sc.contains(e.target)||e.target.closest('input,button,a'))return;
 let p=e.touches[0];pull={x:p.clientX,y:p.clientY,lock:''}
},{passive:true});
sheet.addEventListener('touchmove',e=>{
 if(!pull||e.touches.length!==1)return;
 const p=e.touches[0],dx=p.clientX-pull.x,dy=p.clientY-pull.y;
 if(!pull.lock&&hypot(dx,dy)>5)pull.lock=dy>abs(dx)*1.4?'down':'read';
 if(pull.lock!=='down')return;
 if(e.cancelable)e.preventDefault();
 gest=null;pull.dy=dy;sheet.style.transform='translate(-50%,'+clamp(dy*.75,0,210)+'px)'
},{passive:false});
sheet.addEventListener('touchend',()=>{if(pull?.lock==='down'){sheet.style.transform='';if(pull.dy>65)goBack()}pull=null});
sheet.addEventListener('touchcancel',()=>{sheet.style.transform='';pull=null});
let gest;
sheet.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,a,input')||e.pointerType==='mouse'&&e.button!==0)return;
 gest={x:e.clientX,y:e.clientY,photo:!!e.target.closest('.photos'),top:$('.scroll').scrollTop<=0,pid:e.pointerId,grip:!!e.target.closest('.grip')};
 if(e.pointerType==='mouse')sheet.setPointerCapture(e.pointerId)
});
sheet.addEventListener('pointermove',e=>{
 if(!gest||gest.pid!==e.pointerId)return;
 let dy=e.clientY-gest.y,dx=e.clientX-gest.x;
 if(gest.top&&dy>8&&dy>abs(dx)*1.4){gest.pull=true;sheet.style.transform='translate(-50%,'+min(dy*.8,220)+'px)'}
});
function release(e){
 if(!gest||gest.pid!==e.pointerId)return;
 sheet.style.transform='';let dy=e.clientY-gest.y,dx=e.clientX-gest.x,g=gest;gest=null;
 if(e.type==='pointercancel')return;
 if(dy>64&&dy>abs(dx)*1.2&&(g.top||g.grip))goBack();
 else if(abs(dx)>48&&abs(dx)>abs(dy)*1.4&&$('.photos')){
  if(g.photo){if(album.length>1)slide(dx<0?1:-1)}
  else nextPlace(dx<0?1:-1)
 }
}
sheet.addEventListener('pointerup',release);sheet.addEventListener('pointercancel',release);
D.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]'),inTray=tray.contains(e.target);
 if(!el&&!inTray||inTray&&performance.now()<trayLock)return;
 const [a,v]=(el?.dataset.do||tray.dataset.default).split(':');
 if(!['music','save','switch','enter','toPark','stamp'].includes(a))effect('tap');
 switch(a){
 case 'music':{const live=music.isOn(),ok=await music.enable(!live);drawSound();toast(ok?'正在播放 · 湖风来信':live?'音乐已关闭':'暂时不能播放，轻触音符重试');break}
 case 'switch':toggleView();break;
 case 'enter':enter();break;
 case 'toPark':goBack(()=>{if(!park)enter();else reset()});break;
 case 'out':zoom(1/1.38);break;
 case 'in':zoom(1.38);break;
 case 'reset':reset();break;
 case 'zoomtools':if(scale>fit*1.03){showZoom=false;G.classList.remove('showZoom');reset();break}showZoom=!showZoom;G.classList.toggle('showZoom',showZoom);break;
 case 'labels':labels=!labels;el.textContent=labels?'隐藏地名':'显示地名';renderPins();break;
 case 'detail':details(selected());break;
 case 'list':directory();break;
 case 'show':if(!panelReturn)panelReturn=panel;details(v.slice(1),v[0]==='p');break;
 case 'return':if(panelReturn==='我的行囊')bag();else if(panelReturn==='沿途地点')trip(+sheet.dataset.trip);else directory();break;
 case 'filter':locTab=v;filter();break;
 case 'bag':case 'saved':case 'seen':bagTab=a==='seen'?'seen':'saved';bag();break;
 case 'close':case 'home':goBack();break;
 case 'locate':shift(panelId,panelPark);break;
 case 'photo-':slide(-1);break;
 case 'photo+':slide(1);break;
 case 'prev':nextPlace(-1);break;
 case 'next':nextPlace(1);break;
 case 'about':about();break;
 case 'routes':routes();break;
 case 'trip':trip(+v);break;
 case 'saveTrip':saved=[...new Set([...saved,...trips[v][2].map(i=>'l'+i)])];store();controls();bagTab='saved';bag();effect('save');toast('沿途地点已加入行囊');break;
 case 'save':{
  let k=keyFor(),on=saved.includes(k);saved=on?saved.filter(z=>z!==k):[...saved,k];
  effect('save');toast(on?'已移出行囊':'已加入行囊');store();refreshSave();controls();break}
 case 'stamp':if(seen.includes(panelId)){bagTab='seen';bag()}else{seen.push(panelId);effect('save');toast('已点亮 · '+title(panelId,false));store();refreshSave()}break
 }
});
D.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&(panel||park))goBack();
 if(e.target.tagName==='INPUT')return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let n=e.key==='ArrowRight'?1:-1;if(!panel)step(n);else if($('.photos'))nextPlace(n)}
 if(!panel){if(e.key==='+')zoom(1.4);if(e.key==='-')zoom(1/1.4)}
 if(e.key==='Tab'&&panel){let els=sheet.querySelectorAll('a,button,input');if(e.shiftKey&&D.activeElement===els[0]){els[els.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&D.activeElement===els[els.length-1]){els[0].focus();e.preventDefault()}}
});
let wait;
window.addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!panel&&(G.clientHeight!==H||G.clientWidth!==allW))layout()},110)});
try{if(history.state?.pixel)history.replaceState(null,'',location.href)}catch{historyOK=false}
initScene();
D.fonts?.ready.then(()=>{if(!panel&&!touches.size)layout()});
if('requestIdleCallback' in window)requestIdleCallback(preparePark,{timeout:3200});else setTimeout(preparePark,1350)
})();

