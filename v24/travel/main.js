(()=>{
'use strict';
const $=s=>document.querySelector(s),D=document,G=$('#game'),surface=$('#surface'),cam=$('#camera'),ground=$('#ground'),pins=$('#pins'),tray=$('#selection'),sheet=$('#sheet'),shade=$('#dimmer'),music=window.LakeMusic;
const imgsrc=p=>window.INLINE_PIXEL?.[p]||p,photo=(p,c='')=>'<img class="'+c+'" alt="" src="'+imgsrc(p)+'">';
const {min,max,round,abs,hypot}=Math,clamp=(v,l,h)=>max(l,min(h,v)),px=x=>round(x)+'px',pad=n=>String(n).padStart(2,'0');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),outside=Object.fromEntries(MAP_DATA.pois.map(p=>[p.id,p])),inside=Object.fromEntries([...RESORT,...EXTRA].map(p=>[p.id,p]));
const lakeIDs='resort sakuravalley xiaowan sunmountain sbay sailing starrytown gushan mingxing luchong jianshan redbeach guanglong moonbay museum'.split(' ');
const parkIDs='wheel wonder dolphins ocean happy pets farm theatre plaza rainbow gate springs baoli dolphinHotel emerald stellar visitor museum xiyuan'.split(' ');
const short={gate:'仙湖奇迹世界入口',plaza:'下广场',stellar:'星海湾',xiyuan:'翡翠湾喜苑',happy:'欢乐广场',resort:'超级度假村',sakuravalley:'樱花谷',starrytown:'星空小镇',sunmountain:'太阳山',luchong:'禄充',moonbay:'月亮湾',museum:'澄江化石地世界自然遗产博物馆',gushan:'孤山岛',wheel:'仙湖光帆',dolphinHotel:'海豚湾酒店',theatre:'大剧院',pets:'萌宠乐园',ocean:'海洋科普馆',rainbow:'彩虹广场',wonder:'仙湖奇迹世界',springs:'温泉',baoli:'宝麗湾酒店'};
const VR='https://www.720yun.com/vr/081jegtysn0';
const effect=id=>music.effect(id),ext=(url,body,cl='')=>'<a class="'+cl+'" target="_blank" rel="noopener noreferrer" href="'+url+'">'+body+'</a>';
const btn=(action,body,cl='',name='')=>'<button data-do="'+action+'" class="'+cl+'" '+(name?'aria-label="'+name+'"':'')+'>'+body+'</button>';
const sprite=id=>photo(outside[id].image,'pix');
const list=()=>park?parkIDs:lakeIDs, selected=()=>park?parkId:chosen;
const get=(id,inner=park)=>inner?inside[id]:outside[id],title=(id,inner=park)=>short[id]||get(id,inner).name;
let saved=[],seen=[],historyOK=location.protocol!=='file:',panel='',previousFocus,toastTimer;
const collection='lake-v20-collection';
let sessionBag=false;
function readBag(){
 if(sessionBag)return;
 try{
  const ev=JSON.parse(localStorage.getItem(collection)||localStorage.getItem('lake-px1')||'{}');
  saved=[...new Set((Array.isArray(ev.saved)?ev.saved:[]).filter(k=>typeof k==='string'&&
   (k[0]==='p'?parkIDs:k[0]==='l'?lakeIDs:[]).includes(k.slice(1))))];
  seen=[...new Set((Array.isArray(ev.seen)?ev.seen:[]).filter(k=>lakeIDs.includes(k)))];
 }catch{}
}
readBag();
function store(){try{localStorage.setItem(collection,JSON.stringify({saved,seen}));sessionBag=false}catch{sessionBag=true;toast('浏览器限制存储，本次浏览有效')}}
function toast(s){let n=$('#toast');clearTimeout(toastTimer);n.textContent=s;n.hidden=false;toastTimer=setTimeout(()=>n.hidden=true,2100)}
const addHistory=()=>{if(historyOK)try{history.pushState({pixel:true,park,panel},'',location.pathname+location.search+(park?'#resort':''))}catch{historyOK=false}};
function drawSound(){let b=$('#music'),on=music.isOn();b.innerHTML=ico(on?'note':'muted',22);b.setAttribute('aria-label',on?'关闭音乐':'开启音乐');b.setAttribute('aria-pressed',String(on))}
let beachView=0,arrival=false,archway=false,passage=false,park=false,parkId='',chosen='resort',labels=true,aerial=false,mode=innerWidth>innerHeight*1.25?'design':'plan',allW=0,W=0,H=0,timeout,fit,cy,world,scene;
const touches=new Map(),sin=Math.sin,cos=Math.cos,rad=Math.PI/180,now=()=>performance.now();
inside.baoli={...inside.baoli,tip:'从庭院望向酒店，左手是山茶花园和足球场，右手是 AQUA 户外泳池与儿童水上乐园。沿中央水景穿过草坪，就到宝麗阁。'};
const zoneArt=new Set(['farm','xiyuan','happy']);
const pictureRoot=id=>zoneArt.has(id)?'travel/':'pixel/inn/';
outside.museum.name=inside.museum.name;
inside.museum.intro='从金色花树旁的游客中心出发，沿彩色步道走向白色螺旋形主馆。主馆旁独立的白色椭圆建筑是 4D 影院。';
inside.museum.tip='游客中心后方设有室外停车区，车行入口请以现场标识为准。';
inside.happy={id:'happy',name:'欢乐广场',type:'亲子游乐',en:'Happy Plaza',intro:'翡翠湾酒店对面，彩色圆环下挂着一圈秋千，沙坑在草坪另一侧。顺着草坪边缘的弧形小径走，找到白色拱门和橙色圆点立柱，就到了通往萌宠乐园的下坡路。',tip:'从广场到山谷有高差，带小朋友下坡时请留意脚下。',image:'happy.webp'};
inside.xiyuan={id:'xiyuan',name:'翡翠湾喜苑',type:'二期住宅',en:'Emerald Bay Residences',intro:'从星海湾顺着寒武纪大道往湖边走，路旁错落的楼群是翡翠湾喜苑。这里是度假村的二期住宅区。',tip:'住宅区与翡翠湾酒店分开。到酒店办理入住，请在园区目录选择「翡翠湾酒店」。',image:'xiyuan.webp'};
inside.pets={...inside.pets,intro:'从欢乐广场沿草坪边的小径走，穿过动物拱门，下坡进入山谷。先去小牧场看看羊驼，再沿溪谷找环尾狐猴和犀鸟。',tip:'可以在地图上切换动物近景。园内各区为游览示意，请以现场导览为准。'};
inside.visitor={...inside.visitor,intro:'沿寒武纪大道走，在星海湾和欢乐广场之间，沿着弧形车道转进圆形水景前的落客区。绿色屋顶、层叠的白色屋檐就是游客中心。'};
inside.wonder.tip='从九天玄鸟塔沿水景步道进入奇迹广场。面向扶梯，左边是瀑布，右边是仙湖奇迹号。船首靠塔的一端有锚链和小木船。扶梯右侧，横窗下方是商店和卫生间的入口。乘扶梯到平台，前方是主场馆入口，馆内暂未开放。沿平台向左走到底，乘直梯上观景甲板。';
const wonderNotes={
  tower:'沿水景步道走向奇迹广场',falls:'左侧瀑布 · 右侧奇迹号',curtain:'隔广场与奇迹号相望',
  lift:'扶梯到平台 · 左端换直梯',platform:'主场馆暂未开放',shop:'扶梯右侧 · 横窗下方入口',anchor:'船首锚链 · 浅池木船',deck:'直梯连接平台和甲板'
};
inside.farm={id:'farm',name:'欢乐农场',type:'田园体验',en:'Happy Farm',intro:'从寒武纪大道旁的门楼进入，沿步道到农场北侧。往西逛好玩植物园和篝火广场，柴火鸡餐厅就在广场南边。穿过咖啡区，东侧是大草坪、游玩区、足球场和鱼塘。',tip:'滑动分区栏可近看各区域。布局参考航拍，农场设施及开放情况以现场为准。',image:'farm.webp'};
MORE.farm=[{src:'camp.webp',caption:'草坪露营'},{src:'sheep.webp',caption:'农场里的羊群'},{src:'harvest.webp',caption:'时令蔬菜采摘'},{src:'fish.webp',caption:'池畔观鱼'}];
inside.plaza={id:'plaza',name:'彩虹广场 · 下广场',en:'Rainbow Plaza · Lower Square',type:'商业街地标',intro:'蓝色浪花托着跃起的彩色海豚，背后是橙色拱廊。从大拱门中间的台阶上去，经过彩虹广场商业街，就能看到仙湖奇迹世界主入口的时空光轮。',tip:'约人碰面，可以说「下广场海豚雕塑旁」。',image:'lower-terrace.webp'};
inside.gate={id:'gate',name:'仙湖奇迹世界入口',en:'Fuxian Wonder World · Entrance',type:'时空光轮',intro:'从彩虹广场上来，红蓝色同心圆环抱着玻璃穹廊。站在光轮前，顺着廊道望过去，可以看见奇迹广场上的九天玄鸟塔。',tip:'地图以建筑为参照，开放区域和入园通道请以现场指引为准。',image:'wheel-portal.webp'};
inside.rainbow={...inside.rainbow,intro:'从下广场的橙色拱门上楼，沿着两侧的彩色店铺走到上广场。前方是时空光轮，右侧可以望见大剧院的金色穹顶。',tip:'下广场有海豚雕塑，上广场有通向仙湖奇迹世界的时空光轮。'};
inside.stellar={...inside.stellar,intro:'星海湾在寒武纪大道旁，弧形楼身沿坡展开。往上是澄江化石地世界自然遗产博物馆，往湖边走能看到翡翠湾喜苑。',tip:'地图仅标示星海湾所在片区，入住楼栋和入口请提前向酒店确认。'};
MORE.plaza=[{src:'rainbow3.webp',caption:'彩虹广场商业街与大剧院'}];
inside.dolphins.tip='与奇趣海洋科普馆共用入口。实景水池有顶，地图省略了部分屋顶，方便看海豚跃出水面。';
inside.ocean.tip='和海豚之家在同一处，从蓝色门头进入。拍水母时请关闭闪光灯。';
inside.dolphinHotel.tip='从酒店内院出来先到户外泳池，再往外走是温泉。泳池的海狮表演和泡泡大战以当天安排为准。';
MORE.happy=[{src:'swing.webp',caption:'草坪旁的观景秋千'},{src:'sand.webp',caption:'亲子沙坑'}];
MORE.pets=[{src:'pet-entry.webp',caption:'彩虹山谷萌宠乐园入口'},{src:'pet-air.webp',caption:'山谷里的无动力游乐区'},...(MORE.pets||[])];
MORE.dolphinHotel=[{src:'dolphin-entry.webp',caption:'酒店正门与玻璃拱顶'},{src:'dolphin-court.webp',caption:'酒店内院的户外泳池'},{src:'lion.webp',caption:'泳池边的海狮表演'},...(MORE.dolphinHotel||[])];
MORE.dolphins=[{src:'hall-entry.webp',caption:'海豚之家与奇趣海洋科普馆共用入口'},...(MORE.dolphins||[])];
MORE.gate=[{src:'arcade.webp',caption:'光轮后的玻璃廊道'},{src:'through.webp',caption:'从廊道望向九天玄鸟塔'},{src:'wonder4.webp',caption:'夜幕下的时空光轮'}];
const paths={
 rays:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 copy:'M9 9h11v12H9zM15 6V3H4v12h2',
 car:'M4 12l2-7h12l2 7v8h-3v-2H7v2H4zM4 11h16M7 14h2m6 0h2',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',close:'M5 5l14 14M5 19L19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',in:'M4 12h16M12 4v16',out:'M4 12h16',tick:'M3 12l6 6 12-13',
 note:'M8 17V5l12-2v12M8 17a3 3 0 1 1-3-3h3M20 15a3 3 0 1 1-3-3h3',muted:'M3 3l18 18M8 17v-5m0-7l12-2v10M8 17a3 3 0 1 1-3-3h3',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16M15 5v16',pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12zM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 star:'M12 2l3 6.6 7 .75-5.2 5 1.5 7.1L12 18l-6.3 3.45 1.5-7.1-5.2-5 7-.75z',
 bag:'M5 7h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V9q0-2 2-2zM8 7V4q0-2 2-2h4q2 0 2 2v3M8 10v8m8-8v8',
 lens:'M2 12a10 7 0 1 1 20 0 10 7 0 1 1-20 0M8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
 album:'M3 4h18v16H3zM7 4v16M11 9h6m-6 4h4',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 reset:'M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 rotate:'M4 8l-1 5 5-1M4 12C4 4 22 5 22 12q0 6-12 5m3-3-3 3 3 3',
 photo:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 route:'M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6zm12 14a3 3 0 1 0 0-6 3 3 0 1 0 0 6zM10 5h7a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h7'
};
function ico(name,size=19){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}
// The shared link opens the night tour without overriding explicit map links.
if(!location.hash&&historyOK){
 const u=new URL(location.href),q=u.searchParams;
 // Keep shared resort links usable when a messenger adds tracking parameters.
 const firstVisit=!q.has('spot')&&!q.has('night')&&!q.has('lot')&&!q.has('winter');
 if(firstVisit||q.has('lot')||q.get('winter')==='1'){
   if(firstVisit)q.set('night','1');
   u.hash='resort';
   try{history.replaceState(null,'',u)}catch{historyOK=false}
 }
}
window.nightMode=new URLSearchParams(location.search).get('night')==='1';
const {lots,forSpot}=WinterScene;
const categories={'游玩':'wheel gate dolphins happy pets farm theatre springs wonder ocean','酒店':'baoli dolphinHotel emerald stellar','配套':'plaza rainbow gate visitor museum xiyuan'};
let layer='',car='',guide=null,returnSearch=null;
try{
 const k=localStorage.getItem('fx-car-v20');
 if(Object.hasOwn(lots,k))car=k
}catch{}
const carLink=()=>car?btn('lot:'+car,ico('car',20)+'找车 · '+lots[car][2]+ico('right',15),'routeLink carLink'):'';
function rememberLot(key){
 car=key;
 try{if(key)localStorage.setItem('fx-car-v20',key);else localStorage.removeItem('fx-car-v20');
 toast(key?'已记录车场，可在行囊中找车':'已清除停车记录')}catch{toast('浏览器限制存储，记录仅在本次有效')}
 if(parking){dock();renderPins()}else if(panel==='我的行囊')bag()
}
window.addEventListener('storage',e=>{
 if(e.key!==null&&![collection,'fx-car-v20'].includes(e.key))return;
 if(e.key===null||e.key===collection)readBag();
 if(e.key===null||e.key==='fx-car-v20'){
   try{const k=localStorage.getItem('fx-car-v20');car=Object.hasOwn(lots,k)?k:''}catch{}
 }
 if(panel==='我的行囊'){const y=$('#sheet .scroll').scrollTop;bag();$('#sheet .scroll').scrollTop=y}
 else if($('#sheet [data-do=save]'))refreshSave();
 dock();if(parking)renderPins()
});
let parking='',winter=false,beforeWinter=false,programTab='park',programDate=-1,programOrigin='',lastScroll=0;
const badge=D.createElement('div');
badge.id='extras';
badge.innerHTML=`<button class="nightPass" data-do="program"><img src="travel/snowglass.svg" alt=""><strong>仙湖奇迹夜</strong>${ico('right',13)}</button>
<button data-do="parking" class="parkSwitch">P</button>`;
$('#head').append(badge);
const snow=D.createElement('div');snow.id='flurries';snow.setAttribute('aria-hidden','true');
snow.innerHTML=Array.from({length:48},(_,i)=>'<i style="left:'+((i*53)%100)+'%;animation-delay:-'+(i*1.33%10)+'s;animation-duration:'+(7+i%6)+'s"></i>').join('');
const wreath=D.createElement('canvas');
wreath.id='boughs';snow.prepend(wreath);
G.append(snow);
 // Snow-covered boughs frame the lake. Draw once at the display scale.
 function winterFrame(){
   const c=wreath.getContext('2d'),ratio=min(2,devicePixelRatio);
   const h=clamp(H*.25,145,246),width=min(150,W*.31);
   wreath.width=round(W*ratio);wreath.height=round(h*ratio);
   c.scale(ratio,ratio);
   const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
   let seed=882;
   function twig(x,y,a,len){
     c.save();c.translate(x,y);c.rotate(a);
     c.strokeStyle='#193c56';c.lineWidth=2.5;c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();
     for(let j=0;j<44;j++){
       const t=j/44,r=6+10*rnd();
       for(const side of [-1,1]){
         c.strokeStyle=side<0?(rnd()<.42?'#acd1eb':'#668eb3'):(rnd()<.57?'#112e47':'#235672');
         c.lineWidth=1+rnd();
         c.beginPath();c.moveTo(t*len,0);c.lineTo(len*t+r*.74,side*r*(1-t*.6));c.stroke()
       }
     }
     const gradient=c.createLinearGradient(0,-14,0,3);
     gradient.addColorStop(0,'#e7f7ff');gradient.addColorStop(.44,'#b6d6f1');gradient.addColorStop(1,'#5384b6');
     c.fillStyle=gradient;
     c.beginPath();c.moveTo(-4,-4);c.quadraticCurveTo(3,-19,len*.39,-12);
     c.quadraticCurveTo(len*.61,-16,len*.94,-6);c.quadraticCurveTo(len*.75,-2,len*.63,-3);
     c.quadraticCurveTo(len*.35,6,-4,-4);c.fill();c.restore()
   }
   for(const side of [1,-1]){
     c.save();c.translate(side<0?W:0,h);c.scale(side*width/120,h/200);
     for(let i=0;i<14;i++){
       const y=-178+13*i+(side<0?5:0),x=-24+24*(i/14)**2;
       const len=29+rnd()*17+41*(i/14)**3;
       twig(x,y,.22-rnd()*.84,len);
       if(i%4===1){
         const u=x+len*.84,v=y+2;
         const light=c.createRadialGradient(u,v,0,u,v,16);
         light.addColorStop(0,'#fffee2');light.addColorStop(.13,'#ffdf87');light.addColorStop(.33,'#ffae42a3');light.addColorStop(1,'#ffa32e00');
         c.fillStyle=light;c.fillRect(u-16,v-16,32,32)
       }
     }
     c.restore()
   }
 }

function extras(){
 const festive=winter&&park&&!aerial&&window.nightMode;
 if(window.winterMode!==festive)$('#sky')._view='';
 window.winterMode=festive;
 G.classList.toggle('winter',festive);G.classList.toggle('parking',!!parking);
 helicopter.show(park&&!aerial);
 badge.querySelector('.parkSwitch').hidden=!park||aerial;
 badge.querySelector('.parkSwitch').setAttribute('aria-label',parking?'退出停车':'查看停车场');
 badge.querySelector('.parkSwitch').setAttribute('aria-pressed',!!parking);
}
function setWinter(enable){
 if(enable&&!winter)beforeWinter=window.nightMode;
 if(!enable)window.nightMode=beforeWinter;
 winter=enable;
 if(enable){
  if(!park)enter();
  if(aerial){aerial=false;initScene();reset(false)}
  if(parking){parking='';controls();reset(false)}
  window.nightMode=true
 }
 if(historyOK)try{
   const url=new URL(location.href);
   if(enable)url.searchParams.set('winter','1');else url.searchParams.delete('winter');
   history.replaceState(history.state,'',url)
 }catch{}
 lighting();extras();dock();
 const sky=$('#sky');sky._view='';skyline(sky,W,sky.clientHeight);
 frame();world.paint(time);animate()
}
// Follow "today" across Beijing midnight, but never move an explicitly
// selected date. Refresh only when a visible row or date actually changes.
let followToday=false,billTimer=0,billMarkup='';
function scheduleBill(){
 clearTimeout(billTimer);
 if(!D.hidden&&sheet.classList.contains('agenda'))
  billTimer=setTimeout(refreshBill,60030-Date.now()%60000)
}
function refreshBill(){
 if(D.hidden||!sheet.classList.contains('agenda'))return scheduleBill();
 if(followToday)programDate=WinterGuide.localDay().index;
 const updated=WinterGuide.guide(programTab,programDate,programOrigin);
 if(updated===billMarkup)return scheduleBill();
 const active=D.activeElement;
 const focus=active?.id==='billDate'?'#billDate':active?.dataset.slot?'[data-slot="'+active.dataset.slot+'"]':null;
 const match=sheet.querySelector('.matched')?.dataset.slot;
 program(programTab,$('#sheet .scroll').scrollTop);
 if(match)sheet.querySelector('[data-slot="'+match+'"]')?.classList.add('matched');
 if(focus)sheet.querySelector(focus)?.focus({preventScroll:true})
}
D.addEventListener('visibilitychange',refreshBill);
window.addEventListener('pageshow',refreshBill);
function program(tab,restoreTop=0){
 programTab=tab;
 if(followToday)programDate=WinterGuide.localDay().index;
 billMarkup=WinterGuide.guide(tab,programDate,programOrigin);
 page('仙湖奇迹夜',billMarkup,'12.12 – 1.3');
 sheet.classList.add('agenda');scheduleBill();
 const sc=sheet.querySelector('.scroll');
 sc.scrollTop=restoreTop;
 $('#billDate').onchange=e=>{followToday=false;programDate=+e.target.value;program(tab,sc.querySelector('.billArt').offsetHeight)};
 sc.after(Object.assign(D.createElement('div'),{className:'billFoot',innerHTML:btn('winterOff','退出双旦主题')+btn('toPark','看双旦地图'+ico('right',14),'celebrate')}));
}
function startProgram(origin){
 guide=null;
 if(!park&&panel)return goBack(()=>startProgram(origin));
 programOrigin=origin;
 if(!winter){followToday=false;programDate=-1}
 setWinter(true);
 program(WinterGuide.tabFor(origin)||'park')
}
function poster(key){
 lastScroll=$('#sheet .scroll').scrollTop;
 page(key==='weekend'?'周末场时间表':WinterGuide.names[key],btn('posterBack',ico('left',15)+'返回活动表','posterBack')+'<button class="posterZoom" data-do="enlarge" aria-label="切换海报大小"><img src="travel/program/'+key+'.webp" alt="活动海报"></button>');
 sheet.classList.add('posterView')
}
function programLinks(id){
 const k=WinterGuide.tabFor(id);
 return (k?btn('program:'+id,WinterGuide.names[k]+' · 双旦活动表'+ico('right',14),'routeLink billShortcut'):'')+
 (forSpot(id)?btn('carAt:'+id,'Ⓟ　查看停车位置'+ico('right',14),'routeLink'):'')
}
function findLot(key,smooth=true){
 layer='';guide=null;
 if(!park)enter();
 if(aerial){aerial=false;initScene()}
 toggleArch(false);passage=false;parkId='';zoomed=false;parking=key;controls();syncMapURL();
 const lot=lots[key];
 if(!lot)return aim(home(),smooth);
 const [x,z]=SURVEY.project(lot),shared=key==='shared';
 aim({x,z,y:1,lens:0,s:min(W/(shared?124:key==='museum'?87:138),(botY-topY)/111),yaw:shared?46:0,tilt:shared?39:56},smooth)
}
function lotCard(){
 const l=lots[parking];
 const title=parking==='shared'?'共用车库 · 下沉入口':l?l[2]:'园区停车指引';
 const help=!l?'点 P 定位 · 4 家酒店及 4 处车场':l[3]==='地下停车场'?'地下车库 · 入口见现场标识':parking==='shared'?'仙湖奇迹世界、彩虹广场、大剧院':parking==='pets'?'寒武纪大道 · 小型地面停车场':parking==='museum'?'游客中心后方 · 室外停车场':'海豚之家与科普馆共用';
 tray.classList.remove('longName','directions');
 tray.innerHTML='<div class="placeTitle"><b>'+title+'</b><small>'+help+'</small></div>'+
  btn('lotList',l?'列表':'停车列表',l?'lotMore':'gold')+
  (l?btn('record',parking===car?'清除记录':'记下车场','gold'):car?btn('lot:'+car,'找车','key'):'');
 tray.dataset.default='lotList'
}
function lotList(){
 page('停车指引',carLink()+'<p class="minor">选择地点，在园区图上查看。酒店标记仅示意所在位置，车库入口请按现场指示。点「记下车场」只保存在本机，不记录具体车位。</p>'+
 Object.entries(lots).map(([k,l])=>btn('lot:'+k,'<b class="bigP">P</b><span><b>'+l[2]+'</b><small>'+l[3]+'</small></span>'+ico('right',14),'lotRow')).join('')+btn('lot:all','查看所有停车点','routeLink'),Object.keys(lots).length+' 处')
}
function lotPins(){
 const html=[],placed=[];
 const points=Object.entries(lots).map(([k,l])=>{
   const [x,z]=SURVEY.project(l),[u,v]=world.screen({x,z,y:1});
   return {k,l,u,v}
 }).filter(({u,v})=>u>=0&&u<=W&&v>=topY-10&&v<=botY+10);
 // Reserve the selected marker first. Keep the surveyed point fixed when
 // neighbouring labels need to move apart on a phone or a rotated map.
 points.sort((a,b)=>Number(b.k===parking)-Number(a.k===parking)||a.v-b.v);
 for(const {k,l,u,v} of points){
  const sel=k===parking,half=17;
  const tx=clamp(u,half+3,W-half-3),ty=clamp(v-(sel?56:27),topY+25,botY-24);
  let best=Infinity,x=tx,y=ty;
  for(const dx of [0,54,-54,106,-106])for(const dy of [0,48,-48,96,-96]){
   const a=clamp(tx+dx,half+3,W-half-3),b=clamp(ty+dy,topY+25,botY-24);
   const cost=hypot(a-tx,b-ty)+placed.reduce((n,p)=>n+(abs(a-p.x)<half+p.half+5&&abs(b-p.y)<46?1000:0),0);
   if(cost<best){best=cost;x=a;y=b}
  }
  placed.push({x,y,half});
  const angle=Math.atan2(y-v,x-u),dist=hypot(x-u,y-v);
  html.push('<i class="pinStem" style="left:'+px(u)+';top:'+px(v)+';width:'+px(dist)+';transform:rotate('+angle+'rad)"></i>'+
   '<button class="carPin '+(sel?'chosen':'')+(k===car?' recorded':'')+'" data-loc="park-'+k+'" aria-label="'+l[2]+'" style="transform:translate('+px(x)+','+px(y)+') translate(-50%,-50%)"><b>P</b></button>')
 }
 return html.join('')
}

function lighting(){
 const night=window.nightMode;
 G.classList.toggle('night',night&&!aerial);
 const b=$('#lighting');
 b.hidden=aerial;b.setAttribute('aria-label',night?'切换日景':'切换夜景');
 b.title=b.getAttribute('aria-label');
 b.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(night?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M10 3a9 9 0 1 0 11 11A8.2 8.2 0 0 1 10 3Z"/><path d="M17 3v6m-3-3h6"/>')+'</svg>';
 $('meta[name=theme-color]').content=night&&!aerial?'#0c193e':'#48b4ef'
}
function controls(){
 lighting();
 surface.setAttribute('aria-label',(aerial?'实景航拍':park?'度假村':'环湖')+'地图，拖动平移，双指缩放'+(aerial?'':'或旋转'));
 G.classList.toggle('park',park);G.classList.toggle('aerial',aerial);
 $('#brand').innerHTML=park?'<span>CAMBRIAN SUPER RESORT</span><h1>寒武纪超级度假村</h1>':'<span>THE FUXIAN LAKE ATLAS</span><h1>抚仙湖漫游记</h1>';
 $('#switch').innerHTML=park?ico('left',16)+'回湖区':ico('layers',17)+'切换视角';
 $('#legend').innerHTML=btn('layers',ico('layers',18)+'图层','key')+
  (park&&!aerial&&!parking?btn('passage',ico('route',16)+(passage?'收起路线':'乐园入口'),'key entryKey','仙湖奇迹世界入口'):aerial?btn('aerial','返回模型','key'):parking?btn('parking','退出停车','key'):'');
 let credit=$('#credit');credit.textContent=park?(aerial?'园区航拍 · 点位以拍摄时为准':'园区示意 · 湖岸与博物馆距离已压缩'):MAP_DATA.attribution;
 if(park)credit.removeAttribute('href');else credit.href='https://www.openstreetmap.org/copyright';
 for(const n of ['out','in','reset'])$('[data-do="'+n+'"]').innerHTML=ico(n,n==='reset'?17:19);
 $('#zoom [data-do=reset]').innerHTML='全图';
 extras();drawSound();dock()
}
function layers(){
 page('地图图层','<div class="layerList">'+
 (park?btn('aerial',ico(aerial?'layers':'photo',22)+(aerial?'回到立体地图':'对照实景航拍'))+ext(VR,ico('lens',22)+'720° 全景漫游'+ico('right',15)):'')+
 (aerial?'':btn('lightStudy',ico('rays',22)+(LakeLight.enabled?'切回原版光照':'试用全局光照')))+
 (aerial?'':btn('rotate',ico('rotate',22)+'旋转 45°'))+
 (parking?'':btn('labels',ico('pin',22)+(labels?'隐藏地名':'显示地名')))+
 btn('about',ico('map',21)+'操作说明与地图来源')+'</div>'+pocket())
}
function pocket(){
 return '<div class="pocket"><a href="travel/pocket.html" download="抚仙湖随身卡.html">'+ico('download',19)+'保存离线随身卡</a><a href="travel/pocket.html" target="_blank" rel="noopener">预览</a></div><p class="minor">保存后可离线查场次、停车和入口。立体地图需联网打开。</p>'
}
function bar(){
 const menu=park&&!parking&&!parkId&&!passage&&!beachView&&!aerial;
 $('#tray').classList.toggle('finder',!!menu);
 const tools=menu?['全部','游玩','酒店','配套'].map(k=>btn('layer:'+k,k,(layer||'全部')===k?'on':'')).join(''):
 btn('list',ico('search',17)+'找地点')+btn('routes',ico('route',17)+'游玩路线');
 $('#bar').innerHTML=tools+btn('bag',ico('bag',17)+(car?'找车':menu?'行囊':'我的行囊')+(saved.length?'<i>'+saved.length+'</i>':''));
 if(menu)for(const b of $('#bar').querySelectorAll('[data-do^="layer:"]'))b.setAttribute('aria-pressed',b.classList.contains('on'))
}
function dock(){
 bar();
 extras();
 const tab=park&&!parking&&!aerial&&WinterGuide.tabFor(parkId);
 badge.querySelector('strong').textContent=tab==='baoli'?'粉羽之境':tab==='dolphin'?'童梦星愿季':'仙湖奇迹夜';
 badge.querySelector('.nightPass').setAttribute('aria-label',badge.querySelector('strong').textContent+' · 双旦活动时间表');
 if(parking)return lotCard();
 if($('#tray').classList.contains('finder')){
   tray.className='';
   tray.innerHTML=btn('list',ico('search',20)+'<span>'+(layer?'搜索'+layer+'地点':'搜地点、活动、停车场')+'</span>','openSearch','搜索园区地点')+
      btn('routes',ico('route',17)+'游玩路线','gold');
   tray.dataset.default='list';return
 }
 const id=selected(),p=get(id),intro=park&&!id,enter=!park&&id==='resort';
 const name=beachView?(beachView===1?'湖畔漫游 · 西侧':'湖畔漫游 · 东侧'):passage?'仙湖奇迹世界入口':intro?(window.winterMode?'仙湖奇迹夜':window.nightMode&&!aerial?'小镇夜游':'探索园区'):id==='museum'?short.museum:p.name;
 const note=beachView?'沿湖大道 · 码头与沙滩':passage?'下广场 → 彩虹广场 → 时空光轮':intro?(window.winterMode?'12.12 — 01.03 · 双旦限定':aerial?'轻触地名，对照建筑位置':'点击建筑拉近 · 双指旋转缩放'):enter?'东北岸  /  亲子 · 酒店 · 乐园':park?(id==='wonder'?(wonderNotes[SURVEY.cameras.wonder[districtZoom]?.key]||'九天玄鸟塔 · 时空光轮'):p.type+'  ·  '+pad(parkIDs.indexOf(id)+1)+' / '+parkIDs.length):p.shore+'  /  '+p.headline;
 const action=beachView?'pier':passage?'viewgate':intro?'list':enter?'enter':'detail',cta=beachView?(beachView===1?'看东侧':'看西侧'):passage?'看光轮':intro?'看全部':enter?'进入园区':'看详情';
 tray.classList.toggle('longName',name.length>=10);tray.classList.toggle('directions',passage);
 tray.innerHTML=(passage?photo('pixel/inn/wheel-portal.webp','thumb real'):intro?(window.winterMode?'<span class="winterWheel" aria-hidden="true"></span>':photo(outside.resort.image,'thumb')):park?photo(pictureRoot(id)+p.image,'thumb real'):photo(p.image,'thumb'))+'<div class="placeTitle"><b>'+(id==='museum'?'澄江化石地<br>世界自然遗产博物馆':name)+'</b><small>'+note+'</small></div>'+btn(action,cta+ico('right',14),'gold');
 if(guide){
   const {ids,index}=guide;
   const atEnd=index===ids.length-1;
   tray.querySelector('small').textContent='第 '+(index+1)+' / '+ids.length+' 站 · 查看详情';
   tray.querySelector('.gold').outerHTML=btn('advance',(atEnd?'结束':'下一站')+ico(atEnd?'tick':'right',15),'gold');
   $('#bar').innerHTML=btn('rewind',ico('left',14)+(index?'上一站':'路线'))+btn('detail',ico('pin',16)+'看详情')+btn('stop',ico('close',15)+'退出路线');
   tray.dataset.default='detail';return
 }
 tray.dataset.default=action
}
let shot={},flight=null,time=0,last=0,frameId=0,topY,botY,restore,zoomed=false;
const canvas=D.createElement('canvas');ground.append(canvas);
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 helicopter.suspend();
 clearTimeout(timeout);cancelAnimationFrame(frameId);frameId=0;
 toast('图形渲染暂停，正在恢复地图');
 $('#recovery').hidden=false
});
canvas.addEventListener('webglcontextrestored',()=>{
 $('#recovery').hidden=true;world.shadow();frame();animate()
});
let lastLayout=0;
const trace=D.createElementNS('http://www.w3.org/2000/svg','svg');
trace.id='path';ground.after(trace);
trace.innerHTML='<path class="stroke"/><path class="dots"/>';
const between=[[803,1019],[787,995],[782,969],[756,931],[750,914]].map(SURVEY.street).concat([[753,941],[724,909],[710,892]]);
function plotPath(){
 const live=passage&&park&&!aerial&&shot.lens<.0005;
 trace.style.display=live&&!window.nightMode?'block':'none';
 G.classList.toggle('passage',!!live);
 if(!live||window.nightMode)return;
 const path=between.map(([x,z],i)=>{
  const [X,Z]=SURVEY.project([x,z]),[u,v]=world.screen({x:X,y:2,z:Z});
  return (i?'L':'M')+u.toFixed(1)+' '+v.toFixed(1)
 }).join(' ');
 for(const el of trace.children)el.setAttribute('d',path)
}
const portalButton=D.createElement('button');
portalButton.className='key archView';portalButton.dataset.do='archway';portalButton.hidden=true;
G.append(portalButton);
// Close-up positions in local model units. Keep the active zone on the same map.
const stops={
 baoli:BAY.views.map(v=>[v.label]),
 ...Object.fromEntries(Object.entries(SURVEY.cameras).map(([k,vs])=>[k,vs.map(v=>[v.label])])),
 pets:[['全谷'],['游乐区',5,-43,51,38,7,7],['环尾狐猴',-30,-22,45,28,10,5],['犀鸟',30,-19,45,28,10,3],['羊驼',-28,41,45,29,6,-9],['火烈鸟',29,38,45,29,6,-2]],
 happy:[...SURVEY.cameras.happy.map(v=>[v.label]),['入谷','pets']]
};
let districtZoom=0;
const petViews=['valley','play','lemur','hornbill','alpaca','flamingo'];
function viewKey(spot){
 if(spot==='shore')return beachView===2?'east':'west';
 if(spot==='visitor')return arrival?'front':'';
 if(spot==='pets')return petViews[districtZoom];
 return (spot==='baoli'?BAY.views:SURVEY.cameras[spot])?.[districtZoom]?.key
}
const zones=D.createElement('nav');
zones.id='zoneStops';zones.hidden=true;zones.setAttribute('aria-label','分区近看');G.append(zones);
function zoneMenu(){
 const visible=park&&!aerial&&zoomed&&stops[parkId];
 zones.hidden=!visible;
 if(!visible)return;
 const key=parkId+':'+districtZoom+':'+W+'x'+H;
 zones.style.top=px(botY-47);
 if(zones.dataset.at===key)return;
 zones.dataset.at=key;zones.dataset.poi=parkId;
 zones.classList.remove('hasMenu');
 zones.innerHTML=stops[parkId].map(([name,arg],i)=>btn('zone:'+i,name+(arg==='pets'?ico('right',13):''),i===districtZoom?'current':'')).join('');
 const active=zones.children[districtZoom];active.setAttribute('aria-current','true');
 if(['wonder','farm'].includes(parkId)&&(zones.scrollWidth>zones.clientWidth+1||zones.scrollHeight>zones.clientHeight+1)){
   // Give the menu its own cell so the scrolling track never passes under it.
   zones.classList.add('hasMenu');
   const rail=D.createElement('div');
   rail.className='zoneRail';rail.append(...zones.children);
   zones.append(rail);
   zones.insertAdjacentHTML('beforeend',btn('allZones',ico('grid',18),'allZones','查看全部分区'));
   zones.querySelector('.allZones').setAttribute('aria-haspopup','dialog');
   const vertical=getComputedStyle(rail).flexDirection==='column';
   if(vertical)rail.style.setProperty('--slots',max(1,Math.floor(rail.clientHeight/34)));
   const step=vertical?active.getBoundingClientRect().height:active.getBoundingClientRect().width;
   const extent=vertical?rail.clientHeight:rail.clientWidth;
   const slots=max(1,round(extent/step));
   rail[vertical?'scrollTop':'scrollLeft']=max(0,districtZoom-Math.floor((slots-1)/2))*step;
 }else{
   zones.scrollLeft=active.offsetLeft-(zones.clientWidth-active.offsetWidth)/2;
   zones.scrollTop=active.offsetTop-(zones.clientHeight-active.offsetHeight)/2
 }
}
function zoneList(id=parkId){
 const choices=stops[id];
 if(!choices)return;
 const rows=choices.map(([name],i)=>{
   const current=id===parkId&&i===districtZoom;
   return btn('session:'+id+'.'+i,name+ico(current?'tick':'right',16),'routeLink'+(current?' selectedZone':''))
 }).join('');
 page(title(id),'<div class="zoneGrid">'+rows+'</div>',choices.length+' 个视角')
}
// Tap the feature itself in the overview, even on a small phone. Use the
// camera targets in world space so that hits follow the actual projections.
function featureAt(x,y){
 if(!park||aerial||!zoomed||districtZoom||flight||!['wonder','farm'].includes(parkId))return 0;
 let pick=0,best=1;
 const farm=parkId==='farm';
 const views=SURVEY.cameras[parkId];
 for(let i=1;i<views.length;i++){
   const {at:[u,h,v],key}=views[i];
   const [cx,cy]=world.screen({x:u,y:key==='deck'?31:h,z:v});
   const [w,d]=farm?[key==='camp'?29:19,key==='camp'?17:14]:
     ({tower:[16,23],falls:[17,10],curtain:[22,11],lift:[33,22],platform:[14,10],shop:[12,11],anchor:[17,17],deck:[25,9]})[key];
   const r=hypot((x-cx)/max(14,w*shot.s),(y-cy)/max(12,d*shot.s));
   if(r<best){best=r;pick=i}
 }
 return pick
}
function toggleArch(v){
 districtZoom=0;
 beachView=0;arrival=false;archway=v;
 portalButton.innerHTML=ico('lens',17)+(v?'回到门前':'穿过光轮')
}
toggleArch(false);
// The two wooden piers open a scenic camera, not a new business or POI.
function shoreView(which=1,smooth=true){
 layer="";guide=null;
 if(!park||aerial)return;
 toggleArch(false);passage=false;parkId='';beachView=which;zoomed=false;controls();
 if(smooth)syncMapURL();
 const east=which===2,[x,z]=SURVEY.project([east?837:425,east?1065:1034]);
 const yaw=east?12:-6;
 aim({x,z,y:4,yaw:yaw+360*round((shot.yaw-yaw)/360),tilt:27,
      s:min(W/294,(botY-topY)/364)},smooth,760)
}
function tour(smooth=true){
 layer="";guide=null;
 parking="";
 toggleArch(false);
 if(!park)enter();
 if(aerial){aerial=false;initScene()}
 passage=true;parkId='';zoomed=false;labels=true;controls();if(smooth)syncMapURL();
 const [x,z]=SURVEY.project([753,911]);
 aim({x,z,y:6,yaw:360*round(shot.yaw/360)+5,tilt:56,s:min(W/230,(botY-topY)/217)},smooth,760)
}
function frame(){
 if(helicopter.active){helicopter.refresh();return}
 const seaSky=park&&!window.nightMode&&!aerial&&beachView&&H>W;
 const skyLayer=$('#sky');
 if(!!skyLayer.dataset.shore!==!!seaSky){
   if(seaSky)skyLayer.dataset.shore='1';else delete skyLayer.dataset.shore;
   skyline(skyLayer,W,skyLayer.clientHeight)
 }
 scene.coastFlight=seaSky?skyLayer:null;
 if(seaSky)scene.skyHeight=skyLayer.clientHeight;
 const portrait=park&&shot.lens>.0025&&shot.tilt<19;
 const terrace=zoomed&&portrait&&parkId==='baoli'&&BAY.views[districtZoom]?.key==='pavilion'&&shot.lens>.014;
 // Keep the painted ridgeline behind the ship even in a steep close-up.
 const vessel=zoomed&&park&&shot.lens>.0025&&shot.tilt<42&&['wheel','wonder'].includes(parkId);
 const center=cy-(terrace&&H>W?22:0);
 const waterline=terrace?round(clamp(center-shot.s*8.9,Math.min(132,center*.7),center-21)):0;
 scene.pavilionView=terrace;
 world.frame(shot,center);
 const freeSky=park&&!aerial&&!zoomed&&!seaSky&&shot.lens>.00008;
 G.classList.toggle('depthSky',terrace||vessel||freeSky);
 const overlook=park&&shot.lens>.004&&!portrait;
 G.classList.toggle('street',portrait);
 G.classList.toggle('overview',park&&!zoomed&&!parking&&!passage&&!beachView);
 G.classList.toggle('arrivalScene',portrait&&['museum','baoli','dolphinHotel','ocean','happy','dolphins','wheel','wonder','farm','emerald','theatre'].includes(parkId));
 if(portrait||overlook||freeSky){
   const sky=$('#sky');
   const horizon=cy-Math.tan(shot.tilt*rad)*shot.s/shot.lens;
   // Over the ship the terrain ends in front of the optical horizon.
   // Feather the mountain range into the haze just above the rim.
   const skylineHeight=terrace?waterline/.9:vessel?cy*.86:1.47*horizon;
   // Blend into the distant ground at the far edge of the fog. Using the
   // infinite horizon leaves a green band when the camera tilts down.
   const tilt=shot.tilt*rad;
   const haze=cy-shot.s*(490*Math.tan(tilt)-shot.y/cos(tilt))/(1+490*shot.lens);
   sky.style.height=round(freeSky?clamp(haze,H*.15,cy):portrait?G.classList.contains('arrivalScene')?clamp(!terrace&&(flight||touches.size)?sky.clientHeight:skylineHeight,90,cy-10):cy+min(H*.17,58):max(118,cy*.64))+'px';
   if(!sky.dataset.tall||(!freeSky||!touches.size&&!flight)&&sky._view!==W+'-'+sky.clientHeight){sky.dataset.tall='1';skyline(sky,W,sky.clientHeight)}
 }else if($('#sky').dataset.tall){const sky=$('#sky');delete sky.dataset.tall;sky.style.height='';skyline(sky,W,sky.clientHeight)}

 world.panorama(terrace||vessel||freeSky?skyLayer:null,shot,waterline,freeSky);
 if(park&&!aerial){
  // Keep a foreground roof from covering the facade in a close portrait.
  // The foreground cutaway belongs only to a staged camera. A selection
  // can outlive it (the card stays open while the user explores).
  const front=zoomed&&!flight&&shot.s/fit>1.45&&shot.tilt<38&&parkId&&!passage;
  const a=shot.yaw*rad;
  let changed=false;
  for(const [key,o] of Object.entries(scene.models)){
   if(key==='garden')continue;
   const x=o.position.x-shot.x,z=o.position.z-shot.z,across=x*cos(a)-z*sin(a),near=x*sin(a)+z*cos(a);
   const chosen=({ocean:'dolphins',wheel:'wonder'})[parkId]||parkId;
   const keep=key===chosen||parkId==='plaza'&&['rainbow','theatre'].includes(key)||parkId==='gate'&&key==='wonder'||parkId==='dolphinHotel'&&key==='springs';
   const blocked=near>27&&abs(across)<(key==='wonder'?135:key==='rainbow'||key==='villas'?125:85);
   const hide=front&&!keep&&blocked&&near*sin(shot.tilt*rad)<(key==='wonder'?178:112)&&(!shot.lens||near<1/shot.lens+82);
   if(o.visible===!!hide){o.visible=!hide;changed=true}
  }
  scene.gateView=zoomed&&portrait&&parkId==='plaza';scene.hideFlights||=passage;
  if(changed)world.shadow()
 }
 const facade=park&&!aerial&&!passage&&parkId==='visitor'&&shot.lens>.004;
 portalButton.hidden=!(facade||park&&parkId==='gate'&&!passage&&!aerial&&shot.lens>.007&&shot.tilt<12);
 if(facade){
   const caption=arrival?'看花园':'看正门';
   if(portalButton.textContent!==caption)portalButton.innerHTML=ico('rotate',17)+caption
 }
 zoneMenu();plotPath();
 // Do not repeatedly rebuild the full HTML overlay during camera motion.
 if(!flight&&!panFrame&&!touches.size||now()-lastLayout>43){renderPins();lastLayout=now()}
}
function animate(){
 clearTimeout(timeout);if(!frameId&&!D.hidden&&!panel&&$('#recovery').hidden)frameId=requestAnimationFrame(loop)
}
const festivalLayer=$('#festival'),flightSky=D.createElement('canvas');
const helicopter=window.heliTour({host:G,extras:badge,reduce,wake:animate,
 begin(){
   if(!park||aerial||panel||!$('#recovery').hidden)return false;
   // Finish a pending jump to a POI. The saved shot and orbit are never
   // overwritten by a flight pose, even when starting at a hotel doorway.
   if(flight){shot={...flight.b};flight=null}
   touches.clear();held=first=null;drag=false;cancelAnimationFrame(panFrame);panFrame=0;
   $('#toast').hidden=true;
   for(const o of Object.values(scene.models))o.visible=true;
   scene.gateView=scene.pavilionView=false;scene.coastFlight=null;
   world.shadow();return true
 },
 draw(pose,ride){
   scene.ride=ride;
   const center=H*.49,tilt=pose.tilt*rad;
   world.frame(pose,center);
   const horizon=center-pose.s*(320*Math.tan(tilt)-pose.y/cos(tilt))/(1+320*pose.lens);
   const skyMode=window.nightMode+'-'+window.winterMode;
   if(flightSky.mode!==skyMode){flightSky.mode=skyMode;flightSky._view=''}
   skyline(flightSky,W,round(.53*H));
   world.panorama(flightSky,pose,0,true,clamp(horizon*1.14,1,H*.53))
 },
 end(){
   scene.ride=null;world.shadow();frame();animate()
 }
});
function loop(t){
 frameId=0;if(D.hidden||panel)return;
 const dt=min(90,t-last);
 if(helicopter.active)helicopter.tick(t);
 else if(flight){
  const u=clamp((t-flight.t)/flight.ms,0,1),ease=u<.5?4*u*u*u:1-(-2*u+2)**3/2;
  for(let k in shot)shot[k]=flight.a[k]+(flight.b[k]-flight.a[k])*ease;
  if(u>=1){shot={...flight.b};flight=null}
  frame()
 }
 if(world.dirty()||dt>38&&!reduce.matches&&!aerial&&!helicopter.active){
  last=t;if(!reduce.matches)time+=dt/1000;world.paint(time);
  if(!helicopter.active)festival(festivalLayer,W,H,time,window.nightMode&&park&&!aerial&&!reduce.matches&&!beachView&&!archway&&(!parking&&!zoomed&&!passage||scene.portrait&&['wheel','wonder','gate','plaza'].includes(parkId)),!zoomed&&!window.winterMode)
 }
 if(helicopter.active){if(helicopter.playing)animate()}
 else if(flight||(!reduce.matches&&!aerial))animate();else timeout=setTimeout(animate,250)
}
D.addEventListener('visibilitychange',()=>{music.pause(D.hidden);animate()});reduce.addEventListener?.('change',()=>{if(reduce.matches)festivalLayer.hidden=true;animate()});
function aim(goal,smooth=true,ms=645,preserveOrbit=false){
 if(!preserveOrbit)orbit=null;
 goal.lens??=0;
 flight=null;
 if(smooth&&!reduce.matches&&shot.s)flight={a:{...shot},b:goal,t:now(),ms};
 else {shot={...goal};frame()}
 animate()
}
function layout(){
 H=G.clientHeight;W=allW=G.clientWidth;world.resize(W,H);winterFrame();skyline($('#sky'),W,$('#sky').clientHeight);
 topY=badge.getBoundingClientRect().bottom+5;
 botY=$('#tools').getBoundingClientRect().top-6;
 if(H<490&&W>H){botY=$('#tray').getBoundingClientRect().top-5}
 cy=(topY+botY)/2;
 const old=fit;fit=home().s;
 if(parking)return findLot(parking,false);
 if(passage&&park)return tour(false);
 if(beachView&&park)return shoreView(beachView,false);
 if(shot.s&&zoomed&&selected()&&scene.anchors[selected()])return focus(selected(),false);
 if(shot.s&&old&&!zoomed&&abs(shot.x-home().x)<10&&abs(shot.z-home().z)<18&&abs(shot.s/old-1)<.04)return reset(false);
 if(shot.s&&old){shot.s=clamp(shot.s/old,.78,park?(districtZoom?32:13):6)*fit;aim(shot,false)}else reset(false)
}
function home(){
 const h=max(botY-topY,120),land=mode==='design';
 if(aerial)return {x:765,z:512,y:0,s:min(W/990,h/590),yaw:0,tilt:89.999};
 if(park){
  if(W>H&&H<=490)return {x:282,z:13,y:5,s:min(W/819,h/384),yaw:0,tilt:30};
  if(W>H&&W>=760)return {x:293,z:31,y:5,s:min(W/792,h/503),yaw:0,tilt:36};
  return {x:296,z:29,y:6,s:min(W/713,h/625),yaw:0,tilt:47}
 }
 return {x:land?486:495,z:land?602:584,y:0,s:land?min((W-(H<=490&&W>H?142:0))/686,h/(W>H?277:333)):min(W/389,h/477),yaw:land?59:0,tilt:land?(W>H?35:41):47}
}
function reset(smooth=true){
 const exiting=guide||passage||beachView;guide=null;
 if(parking)return findLot('all',smooth);
 toggleArch(false);
 passage=false;
 fit=home().s;zoomed=false;
 if(park)parkId='';else chosen='resort';
 if(exiting)controls();else dock();
 if(smooth)overviewURL();
 const next=home();if(shot.s)next.yaw+=360*round((shot.yaw-next.yaw)/360);
 aim(next,smooth)
}
// A drag after a pinch must not apply the zoom-to-plan transition twice.
// Keep a single reference for one free orbit, including changes of finger count.
let orbit=null;
function explore(o){
 if(zoomed||!orbit)orbit={scale:o.s/fit,lens:o.lens,tilt:o.tilt};
 zoomed=false;
}
function planReturn(o,s){
 if(!orbit?.lens||abs(o.s-s)<1e-7)return {s};
 const t=clamp((s/fit-1)/max(.01,min(orbit.scale-1,3)),0,1);
 return {s,lens:orbit.lens*t,tilt:orbit.tilt*t+home().tilt*(1-t)}
}
function zoom(f,a=W/2,b=cy){
 const o=flight?.b||shot;explore(o);
 const s=clamp(o.s*f,fit*.83,fit*(park?(districtZoom?32:13):6)),d=1/o.s-1/s;
 const dx=(a-W/2)*d,dz=(b-cy)*d/max(.35,sin(o.tilt*rad));
 aim(bound({...o,x:o.x+cos(o.yaw*rad)*dx+sin(o.yaw*rad)*dz,z:o.z-sin(o.yaw*rad)*dx+cos(o.yaw*rad)*dz,...planReturn(o,s)}),true,245,true)
}
function bound(o){
 let c=home(),rx=aerial?570:park?710:243,rz=aerial?395:park?735:288;
 o.x=clamp(o.x,c.x-rx,c.x+rx);o.z=clamp(o.z,c.z-rz,c.z+rz);return o
}
function focus(id,smooth=true){
 const p=scene.anchors[id];if(!p)return;
 const group=park&&!aerial&&['wheel','wonder'].includes(id),h=botY-topY;
 let goal={...shot,x:p.x,z:p.z,y:0,lens:0};
 if(aerial){goal.s=fit*2.55}
 else if(park){
  const front=360*round(shot.yaw/360);
  const [w,tilt,y,yaw=0]=({
   dolphinHotel:[169,26,13,-4],theatre:[110,15,14,-3],rainbow:[218,50,4,-28],
   emerald:[85,13,8,0],stellar:[91,28,16,25],museum:[118,44,6,-3],dolphins:[113,33,7,-6],
   ocean:[113,33,7,-6],springs:[81,46,4],visitor:[84,27,6,-12],pets:[126,43,8,-2],happy:[88,35,8,-7],xiyuan:[151,37,9,-5],
   gate:[65,-3.7,6.7,40],plaza:[61,-3.4,9.9,-29]
  })[id]||[225,25,42,-9];
  const entry=arrival&&id==='visitor';
  const facing=(SURVEY.yaw[id==='ocean'?'dolphins':id]||0)+(entry?187:yaw);
  Object.assign(goal,{y,s:min(W/w,h/(group?165:id==='rainbow'?151:['plaza','gate'].includes(id)?74:95)),tilt,yaw:facing+360*round((shot.yaw-facing)/360)});
  if(entry)goal.tilt=28;
  const here=stops[id]?.[districtZoom];
  if(id==='baoli'||SURVEY.cameras[id]){
    const {at:[x,y,z],yaw,tilt,span,depth,distance}=(SURVEY.cameras[id]||BAY.views)[districtZoom];
    Object.assign(goal,{x,y,z,yaw:yaw+360*round((shot.yaw-yaw)/360),tilt,s:min(W/span,(h-49)/depth),lens:1/distance})
  }else if(here&&districtZoom){
   const [,dx,dz,span,angle,height,bearing]=here;
   const [x,z]=SURVEY.plots[id];
   [goal.x,goal.z]=SURVEY.project([x+dx,z+dz]);
   Object.assign(goal,{s:min(W/span,(h-51)/(span*.8)),tilt:angle,y:height,yaw:front+bearing})
  }
  if(group&&!SURVEY.cameras[id]){
    const body=scene.models.wonder;
    Object.assign(goal,{x:body.position.x,z:body.position.z,y:48,tilt:14,lens:1/355,s:min(W/230,h/178)})
  }
  const dist={plaza:75,gate:78,emerald:108,theatre:132,dolphinHotel:196,stellar:130,visitor:126}[id];
  if(dist&&!SURVEY.cameras[id])goal.lens=1/dist;
  if(id==='plaza')[goal.x,goal.z]=SURVEY.project(SURVEY.street([804,992]));
  if(archway&&id==='gate'){
    const target=scene.tags.tower,angle=Math.atan2(p.x-target.x,p.z-target.z),dist=76,b=-11.75;
    const offset=dist*cos(b*rad)-1.55;
    Object.assign(goal,{yaw:front+angle/rad,x:p.x-offset*sin(angle),z:p.z-offset*cos(angle),
      s:min(W/86,h/92),lens:1/dist,tilt:b,y:3.1-dist*sin(b*rad)})
  }
 }else{
  const angle={museum:[-15,61],xiaowan:[-39,55],sunmountain:[-37,45],jianshan:[41,54]}[id];
  const q=scene.tags[id],bearing=angle?angle[0]:id==='gushan'?36:id==='sailing'?-28:COAST_LAYOUT[id][3]*.55;
  Object.assign(goal,{x:q.x,z:q.z,y:id==='resort'?15:5,
   yaw:bearing+360*round((shot.yaw-bearing)/360),s:min(W/(id==='resort'?114:id==='gushan'?64:91),h/108)/scene.models[id].userData.coastScale,
   tilt:angle?angle[1]:id==='gushan'?43:id==='resort'?23:mode==='plan'?35:30})
 }
 goal.s=clamp(goal.s,fit,fit*(park?(districtZoom?32:13):6));
 zoomed=true;aim(goal,smooth)
}
function pick(id,again=false,zone=0){
 if(guide&&id!=='tower'&&id!==guide.ids[guide.index])guide=null;
 if(id?.startsWith('park-'))return findLot(id.slice(5));
 if(parking){parking='';controls()}
 if(id==='shore'){if(aerial){aerial=false;initScene()}return shoreView()}
 if(id==='dolphins'&&parkId==='ocean'&&again&&zoomed)return details('ocean',true);
 if(id==='tower'&&park)return pick('wonder',false,1);
 if(!get(id))return;
 if(park&&aerial&&!SURVEY.photos[id]){aerial=false;initScene()}
 const same=id===selected();
 if(same&&again&&zoomed&&park)return details(id);
 if(park){const exit=passage;toggleArch(false);passage=false;parkId=id;if(Number.isInteger(zone)&&stops[id]?.[zone])districtZoom=zone;if(exit)controls()}else chosen=id;
 effect(['wheel','dolphins','pets'].includes(id)?id:'tap');
 dock();
 if(again&&id==='resort'&&!park)return enter();
 if(!park&&same&&again&&zoomed)return details(id);
 focus(id);syncMapURL()
}
function step(n){
 if(guide)return guideStep(clamp(guide.index+n,0,guide.ids.length-1));
 if(parking){
  const keys=Object.keys(lots),i=keys.indexOf(parking);
  return findLot(keys[((i<0&&n<0?0:i)+n+keys.length)%keys.length])
 }
 if(beachView)return shoreView(beachView===1?2:1);
 let ids=layer?categories[layer].split(' '):list(),i=ids.indexOf(selected());pick(ids[((i<0&&n<0?0:i)+n+ids.length)%ids.length])
}
function initScene(){
 layer="";guide=null;
 parking="";
 toggleArch(false);
 passage=false;
 if(!world)world=createAtlas(canvas);
 scene=world.select(aerial?'aerial':park?'park':'lake');
 shot={};touches.clear();held=null;drag=false;cancelAnimationFrame(panFrame);panFrame=0;zoomed=false;controls();layout();
 if(!reduce.matches&&ground.animate)ground.animate([{opacity:.48},{opacity:1}],{duration:370})
}
function enter(push=true){
 if(park)return;restore={state:{...shot},w:W,h:H,near:zoomed};park=true;parkId='';labels=true;
 if(push){addHistory();overviewURL()}
 initScene();effect('open');music.mode('park')
}
function syncMapURL(overview=false){
 if(!historyOK||panel)return;
 try{
   const u=new URL(location.href);
   if(LakeLight.enabled)u.searchParams.set('gi','1');else u.searchParams.delete('gi');
   const spot=overview?'':park?(beachView?'shore':passage?'entry':archway?'through':parkId):zoomed?chosen:'';
   const view=park&&spot&&!aerial&&viewKey(spot);
   if(spot)u.searchParams.set('spot',spot);else u.searchParams.delete('spot');
   if(!overview&&park&&parking)u.searchParams.set('lot',parking);else u.searchParams.delete('lot');
   if(view)u.searchParams.set('view',view);else u.searchParams.delete('view');
   u.searchParams.set('night',(winter&&park?beforeWinter:window.nightMode)?'1':'0');
   if(park&&winter)u.searchParams.set('winter','1');else u.searchParams.delete('winter');
   u.hash=park?'resort':'';
   if(u.href!==location.href)history.replaceState(history.state,'',u)
 }catch{}
}
const overviewURL=()=>syncMapURL(true);
function leave(){
 park=false;parkId='';aerial=false;labels=true;overviewURL();initScene();
 if(restore&&restore.w===W&&restore.h===H){zoomed=restore.near;aim(restore.state,false)}music.mode('lake')
}
function compare(){
 aerial=!aerial;let id=parkId;labels=true;initScene();if(id){parkId=id;dock();focus(id,false)}
}
function toggleView(){
 if(park)return goBack();
 mode=mode==='plan'?'design':'plan';effect('view');reset(true)
}
let lastPins='',held,drag=false,previousTap=0;
// Always project from the live model origin. Only the text moves into the
// margins. The connector stays tied to the same point through orbit and zoom.
function lakePins(active,close){
 for(let n=0;n<3;n++)scene.models['flight'+n].visible=!window.nightMode&&(mode==='design'||close);
 const lines=[],names=[],used=[];
 const small=W<370||H<605,large=W>=760&&H>560;
 const fs=small?11:large?14:12,ht=small?20:large?26:22,gap=ht+(large?6:4);
 const side=H<=490&&W>H,top=topY+ht/2+2,bottom=botY-ht/2-4;
 const left=side?111:7,right=W-7;
 const north=cos(shot.yaw*rad)>.99;
 const west=new Set(['guanglong','redbeach','jianshan','luchong','mingxing','gushan','starrytown']);
 const quiet=close&&zoomed;
 const tilted=abs(sin(shot.yaw*rad)-.857)<.03&&cos(shot.yaw*rad)>0&&!close;
 const upper=new Set(['guanglong','redbeach','jianshan','luchong','mingxing','museum','moonbay']);
 const blocked=side?$('#tools').getBoundingClientRect():null;
 const points=lakeIDs.map(k=>{
   const [x,y]=world.screen(scene.tags[k]),sel=k===active;
   const name=k==='museum'?'化石地博物馆':title(k);
   const w=Math.ceil(name.length*fs+14+(sel?10:0));
   return {k,x,y,sel,name,w}
 }).filter(({x,y,sel})=>x>=0&&x<=W&&y>topY-7&&y<=botY+5&&(!quiet||sel));
 function place(p,tx,ty){
   const {k,x,y,name,sel,w}=p;
   tx=round(tx);ty=round(ty);used.push({tx,ty,w,x,y});
   const dx=tx-x,dy=ty-y,len=hypot(dx,dy);
   const reach=len-Math.min(w/2*len/abs(dx),ht/2*len/abs(dy));
   if(reach>=6){
     lines.push('<i class="lakeLeader'+(sel?' on':'')+'" style="width:'+px(reach+2)+';transform:translate('+px(x)+','+px(y)+') rotate('+Math.atan2(dy,dx).toFixed(4)+'rad)"></i>')
   }
   names.push('<button class="label lakeLabel'+(sel?' hot':'')+'" aria-label="'+get(k).name+'" data-loc="'+k+'" style="width:'+w+'px;height:'+ht+'px;font-size:'+fs+'px;transform:translate('+px(tx)+','+px(ty)+') translate(-50%,-50%)">'+name+'</button>')
 }
 // Two ordered banks leave the middle of the lake and the roofs unobstructed.
 if(labels&&north&&!close&&bottom-top>=gap*7&&abs(sin(shot.yaw*rad))<.09&&points.every(p=>p.x>32&&p.x<W-32)){
   for(const sign of [-1,1]){
     const bank=points.filter(p=>west.has(p.k)===(sign<0)).sort((a,b)=>a.y-b.y);
     let prev=top-gap;
     for(const p of bank){
       const offset=({guanglong:-16,museum:-24,moonbay:-18,resort:2,starrytown:12})[p.k]||0;
       p.y0=max(prev+gap,p.y+offset);
       prev=p.y0
     }
     let next=bottom+gap;
     for(const p of bank.reverse()){
       p.y0=min(p.y0,next-gap);next=p.y0;
       const {x,y,k,w}=p;
       if(p.y0<top-1)continue;
       const offset=k==='resort'?34:k==='museum'?17:k==='sailing'?24:k==='starrytown'?14:19;
       const px0=k==='moonbay'?x-w/2-12:k==='starrytown'?x+w/2+9:x+sign*(w/2+offset);
       place(p,clamp(px0,left+w/2,right-w/2),p.y0)
     }
   }
 }else if(labels&&tilted&&W<610&&W<H&&points.length===lakeIDs.length&&
          abs(shot.x-486)<1&&abs(shot.z-602)<1&&abs(shot.s-fit)<.01&&bottom-top>205){
   // The original hand-drawn map rotates the neck of the lake towards the
   // viewer. Fan the closely spaced north-east shore into two outer arcs.
   const arc={mingxing:[110,-30],luchong:[145,-58],jianshan:[179,-81],
     redbeach:[200,-56],guanglong:[235,-89],museum:[273,-62],moonbay:[232,-25],
     starrytown:[46,50],gushan:[107,38],sailing:[162,55],sbay:[200,82],
     sunmountain:[245,90],xiaowan:[280,65],sakuravalley:[283,40],resort:[274,15]};
   const scale=min((bottom-top)/204,W/320);
   for(const p of points){
     const [u,v]=arc[p.k];
     place(p,clamp(u*W/320,left+p.w/2,right-p.w/2),cy+v*scale)
   }
 }else if(labels){
   // A rotated map has no fixed left bank. Score nearby free rectangles
   // against the landmarks, labels and thumb controls, in screen space.
   const center=world.screen({x:508,y:0,z:475});
   const clash=(x,y,a,b,tx,ty,w)=>{
     const n=(tx-x)/(a-x||.00001),m=(ty-y)/(b-y||.00001);
     const dx=(w/2+1)/abs(a-x||.00001),dy=(ht/2+1)/abs(b-y||.00001);
     return max(0,n-dx,m-dy)<min(1,n+dx,m+dy)
   };
   const cross=(a,b,x,y)=>a*y-b*x;
   for(const p of points.sort((a,b)=>b.sel-a.sel||b.w-a.w)){
     const {x,y,w,k,sel}=p,dir=x<center[0]?-1:1,up=tilted?(upper.has(k)?-1:1):y<center[1]?-1:1;
     let best=null;
     const size=quiet?min(88,shot.s*(k==='resort'?14:19)):max(14,min(42,shot.s*15));
     const radius=size+w/2;
     const candidates=[[0,size+ht/2],[dir*radius,0],[-dir*radius,0],[0,-size-ht/2]];
     for(let j=1;j<=6;j++){
       for(const d of [dir,-dir,0,.55,-.55,1.75,-1.75])for(const e of [up,-up])candidates.push([d*radius,j*gap*e]);
     }
     for(const [dx,dy] of candidates){
       const tx=clamp(x+dx,left+w/2,right-w/2),ty=clamp(y+dy,top,bottom);
       if(blocked&&tx+w/2>blocked.left-4&&ty+ht/2>blocked.top-4)continue;
       if(used.some(a=>abs(tx-a.tx)<(w+a.w)/2+5&&abs(ty-a.ty)<gap))continue;
       const covers=points.filter(a=>abs(a.x-tx)<w/2+8&&abs(a.y-ty)<ht/2+8).length;
       let cost=hypot(tx-x,ty-y)+covers*70+(quiet&&dx===0&&dy>0?-65:0)+(dy*up<=0?(tilted?62:11):0)+(dx*dir<0?10:0);
       if(best&&cost>=best.cost)continue;
       for(const a of used){
         if(clash(x,y,tx,ty,a.tx,a.ty,a.w)||clash(a.x,a.y,a.tx,a.ty,tx,ty,w))cost+=128;
         else if(cross(tx-x,ty-y,a.x-x,a.y-y)*cross(tx-x,ty-y,a.tx-x,a.ty-y)<0&&
                 cross(a.tx-a.x,a.ty-a.y,x-a.x,y-a.y)*cross(a.tx-a.x,a.ty-a.y,tx-a.x,ty-a.y)<0)cost+=94
       }
       if(!best||cost<best.cost)best={tx,ty,cost}
     }
     if(best)place(p,best.tx,best.ty)
   }
 }
 if(labels&&!quiet){
   for(const [name,x,z] of [['星云湖',352,800],['抚仙湖',510,484]]){
     const [u,v]=world.screen({x,y:0,z});
     if(u<left+21||u>right-21||v<top||v>bottom||used.some(a=>abs(a.tx-u)<a.w/2+26&&abs(a.ty-v)<25))continue;
     lines.push('<span class="waterName" style="transform:translate('+px(u)+','+px(v)+') translate(-50%,-50%)">'+name+'</span>')
   }
 }
 const next=lines.join('')+names.join('');
 if(next!==lastPins)pins.innerHTML=lastPins=next
}
function renderPins(){
 if(parking){const next=lotPins();if(lastPins!==next)pins.innerHTML=lastPins=next;return}
 const id=selected(),active=id==='ocean'?'dolphins':id,close=shot.s>fit*1.42;
 const ship=park&&!aerial&&close&&['wheel','wonder'].includes(id);
 if(!park)return lakePins(active,close);
 const html=[],boxes=[];
 let order=['wheel','emerald','dolphinHotel','baoli','theatre','dolphins','plaza','gate','visitor','farm','museum','stellar','pets','xiyuan','happy','rainbow','springs','wonder'];
 if(ship)order=districtZoom?[]:shot.lens>.0025?['tower','gate']:['wheel','tower','gate'];
 if(!aerial&&park&&shot.lens>.004&&close&&active&&!ship)order=[active];
 if(layer&&!zoomed&&!passage&&!beachView)order=categories[layer].split(' ').filter(k=>k!=='ocean');
 // In overview, prioritise destinations and leave quieter residential
 // labels for a closer zoom. The directory always contains every place.
 if(!layer&&park&&!aerial&&!close&&!passage&&W<600)order=order.filter(k=>!['xiyuan','happy','visitor','stellar','plaza'].includes(k));
 if(passage)order=['tower','gate','plaza','rainbow'];
 if(beachView)order=[];
 if(!layer&&park&&!aerial&&!passage&&!beachView&&!close&&labels){
   const [x,z]=SURVEY.project([442,1320]),[u,v]=world.screen({x,z,y:0});
   if(u>0&&u<W&&v>topY&&v<botY-10)html.push('<button class="label shore" data-loc="shore" style="transform:translate('+px(clamp(u,55,W-55))+','+px(v)+') translate(-50%,-50%)">湖畔漫游'+ico('right',12)+'</button>')
 }

 
 for(const k of new Set([active,...order])){
  if(!k||!scene.tags[k]||!labels||archway&&k==='gate')continue;
  const sel=k===active,[u,v]=world.screen(scene.tags[k]),[x,y]=world.screen(scene.anchors[k]||scene.tags[k]);
  if(sel&&zoomed&&!aerial&&['farm','wonder','baoli'].includes(k))continue;
  const label=k==='tower'?'九天玄鸟塔':k==='gate'?short.gate:k==='wheel'?'仙湖光帆':k==='dolphins'?'海豚之家 · 奇趣海洋科普馆':title(k);
  if(aerial&&y>topY-20&&y<botY+22&&x>0&&x<W)html.push('<button class="dot '+(sel?'hot':'')+'" data-loc="'+k+'" aria-label="'+label+'位置" style="transform:translate('+px(x-12)+','+px(y-12)+')"></button>');
  if(!layer&&park&&!aerial&&!close&&!passage&&['wonder','springs','rainbow'].includes(k)&&!sel)continue;
  if(park&&close&&!aerial&&!passage&&active&&!sel&&!ship&&shot.s/fit>1.5)continue;
  if(park&&!aerial&&!passage&&scene.models[k]?.visible===false)continue;
  const compact=park&&!aerial&&!close&&!passage&&W<H&&W<560, two=['museum','dolphins','gate'].includes(k)&&!close;
  const boxW=(two?(k==='gate'?4:k==='dolphins'?7:8):label.length)*(compact?11:W>=680?14:12)+(compact?12:17);
  let tx=clamp(u,boxW/2+6,W-boxW/2-6),ty=park?v-(aerial?22:15):v+max(14,shot.s*19);
  if(ship&&(k==='gate'||k==='tower')){
   const foot=scene.tags[k].clone();foot.y=0;
   const [fx,fy]=world.screen(foot);ty=fy+18;tx=clamp(fx,boxW/2+5,W-boxW/2-6);
   if(k==='gate')tx-=14;
  }
  if(ship&&k==='wonder')continue;
  if(park&&close&&!aerial&&sel&&k!=='wheel')ty-=min(27,max(6,shot.s*6));
  if(park&&close&&zoomed&&!aerial&&sel&&['plaza','gate'].includes(k)&&shot.lens>.01){
   tx=W*.50;ty=max(topY+10,cy-24*shot.s);
  }
  if(!passage&&!close&&park&&!aerial&&k==='plaza'){ty=y+17;tx+=7}
  if(passage){ty=clamp(v-20,topY+12,botY-16);tx=clamp(u+({tower:-22,gate:58,rainbow:-53,plaza:45})[k],boxW/2+6,W-6-boxW/2)}
  if(park&&close&&!aerial&&sel&&k==='wheel'){ty=shot.lens>.0025?world.screen(scene.anchors.wonder).at(1)+65:v-16}
  if(park&&close&&!aerial&&sel&&k==='rainbow'){tx=clamp(u-81,boxW/2+6,W-boxW/2-6);ty=v-42}
  if(park&&!aerial&&!close&&k==='happy'&&H<615&&!sel)continue;
  // A compact staggered label row over the valley, leaving its two
  // entrances and the hotel roofs visible.
  if(park&&!aerial&&!close&&!passage&&!sel&&W<H&&Math.cos(shot.yaw*rad)>.99){
    if(k==='pets'){ty=y-58;tx-=3}
    if(k==='happy'){ty=y-28;tx-=10}
    if(k==='theatre')tx-=3;
    if(k==='visitor'){ty=y-33;tx+=9}
    if(k==='xiyuan'){ty=y-32;tx=Math.min(W-boxW/2-6,tx+5)}
    if(k==='stellar'){ty=y-22;tx+=11}
    if(k==='gate'){ty=y-8;tx-=2}
    if(k==='dolphinHotel'){tx-=13;ty=y-26}
    if(k==='wheel')tx-=11;
  }
  if(!aerial&&park&&k==='museum')ty=close?min(ty,cy-35*shot.s):max(ty-10,topY+12);
  if(sel&&park&&!aerial&&close&&['pets','happy','farm','xiyuan'].includes(k)){
    ty=cy-min((botY-topY)*.43,W*({farm:.31,happy:.32,pets:.47,xiyuan:.32})[k]);tx=W/2;
  }
  if(sel&&(districtZoom||SURVEY.cameras[k]||['baoli','emerald','theatre'].includes(k))&&park&&zoomed&&!aerial){tx=W/2;ty=topY+(W<H?31:12)}
  if(sel||two)ty=clamp(ty,topY+(two?18:12),botY-10);
  if(ty<topY+(two?17:10))continue;
  if(!passage&&!sel&&abs(tx-u)>boxW*.52||ty<topY-12||ty>botY+3||!sel&&(v<topY-54||v>botY+38))continue;
  // Prefer a short local displacement to dropping a neighbouring venue.
  const collides=(x,y)=>boxes.some(([a,b,w,tall])=>abs(a-x)<(boxW+w)/2+8&&abs(b-y)<(two&&tall?43:two||tall?37:31));
  if(collides(tx,ty)){
   if(!park||close||aerial)continue;
   const next=[[0,-11],[0,12],[-16,-10],[16,-10],[-20,7],[20,7],[0,-22],[0,23],[-28,-12],[28,-12]]
    .map(([a,b])=>[clamp(tx+a,boxW/2+7,W-boxW/2-7),ty+b])
    .find(([x,y])=>y>=topY+(two?21:15)&&y<botY-18&&!collides(x,y));
   if(!next)continue;
   [tx,ty]=next
  }
  boxes.push([tx,ty,boxW,two]);
  html.push('<button class="label '+(two?'museumName ':'')+(compact?'miniSign ':'')+(sel?'hot':'')+'" data-loc="'+k+'" style="transform:translate('+px(tx)+','+px(ty)+') translate(-50%,-50%)">'+(two?k==='gate'?'<span>仙湖奇迹<br>世界入口</span>':k==='dolphins'?'<span>海豚之家<br>奇趣海洋科普馆</span>':'<span>澄江化石地<br>世界自然遗产博物馆</span>':label)+'</button>')
 }
 if(park&&labels&&!aerial&&!beachView&&!passage&&!shot.lens&&(!zoomed||!close)){
  const project=(x,z)=>{const [X,Z]=SURVEY.project([x,z]);return world.screen({x:X,z:Z,y:.4})};
  for(const [a,b,dx,dz] of [[982,984,19,-131],[939,531,0,-112],[828,647,131,-57],[674,817,133,25]]){
   const [mid,v]=project(a,b),[end,y]=project(a+dx,b+dz);
   const offset=!close&&W<H&&a===982?12:0,u=mid+offset,x=end+offset;
   if(u<28||u>W-28||v<topY+31||v>botY-34||hypot(x-u,y-v)<25)continue;
   const upright=abs(y-v)>1.25*abs(x-u);
   if(boxes.some(([tx,ty,w])=>abs(tx-u)<w/2+(upright?12:36)&&abs(ty-v)<(upright?46:27)))continue;
   let ang=Math.atan2(y-v,x-u)/rad;
   ang-=round(ang/180)*180;
   html.push('<span class="avenueSign '+(upright?'up':'')+'" style="transform:translate('+px(u)+','+px(v)+') translate(-50%,-50%) rotate('+(upright?0:ang)+'deg)">寒武纪大道</span>');
   break
  }
 }
 let next=html.join('');if(next!==lastPins){
   const template=D.createElement('template');template.innerHTML=next;
   const nodes=Array.from(template.content.children),prev=Array.from(pins.children);
   if(nodes.length===prev.length&&nodes.every((n,i)=>n.dataset.loc===prev[i].dataset.loc&&n.className===prev[i].className&&n.textContent===prev[i].textContent)){
    nodes.forEach((n,i)=>prev[i].style.transform=n.style.transform)
   }else pins.replaceChildren(template.content);
   lastPins=next
 }
}
function reference(){
 const [p,q]=[...touches.values()];
 if(!p)return;
 held={p,q,o:{...shot}};flight=null
}
const local=e=>({x:e.clientX,y:e.clientY,id:e.target.closest('[data-loc]')?.dataset.loc});
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0||touches.size>=2||panel)return;e.preventDefault();surface.setPointerCapture(e.pointerId);
 touches.set(e.pointerId,local(e));drag=touches.size>1;reference()
});
surface.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId)||!held)return;
 touches.set(e.pointerId,local(e));
 let [p,q]=[...touches.values()],{p:u,q:v,o}=held;
 let dx=p.x-u.x,dz=p.y-u.y,s=o.s,yaw=o.yaw;
 if(q&&v){
  dx=(dx+q.x-v.x)*.5;dz=(dz+q.y-v.y)*.5;
  s=clamp(o.s*hypot(p.x-q.x,p.y-q.y)/max(6,hypot(u.x-v.x,u.y-v.y)),fit*.83,fit*(park?(districtZoom?32:13):6));
  if(!aerial){
    const turn=(Math.atan2(q.y-p.y,q.x-p.x)-Math.atan2(v.y-u.y,v.x-u.x))/rad;
    yaw+=turn+360*round((shot.yaw-yaw-turn)/360)
  }
 }
 if(!drag&&hypot(dx,dz)<5&&(!q||Math.abs(s-o.s)<.005&&Math.abs(yaw-o.yaw)<.25))return;
 drag=true;
 const dis=(x,z,a,S)=>[(x-W/2)/S*cos(a*rad)+(z-cy)/(S*max(.35,sin(o.tilt*rad)))*sin(a*rad),-(x-W/2)/S*sin(a*rad)+(z-cy)/(S*max(.35,sin(o.tilt*rad)))*cos(a*rad)];
 let mx=q?(p.x+q.x)/2:p.x,mz=q?(p.y+q.y)/2:p.y;
 const [a,b]=dis(mx-dx,mz-dz,o.yaw,o.s),[c,d]=dis(mx,mz,yaw,s);
 explore(o);shot=bound({...o,...planReturn(o,s),yaw,x:o.x+a-c,z:o.z+b-d});
 if(!panFrame)panFrame=requestAnimationFrame(()=>{panFrame=0;frame();animate()})
});
let panFrame=0;
function end(e){
 if(!touches.delete(e.pointerId))return;
 if(touches.size){drag=true;reference();return}
 if(drag||e.type!=='pointerup'||!held){
  held=null;
  if(drag){cancelAnimationFrame(panFrame);panFrame=0;frame();animate()}
  return
 }
 let p=held.p;held=null;
 let id=p.id;
 if(parking&&!id)return;
 if(!id){
   const feature=featureAt(p.x,p.y);
   if(feature){districtZoom=feature;dock();focus(parkId);syncMapURL();return}
 }
 if(!id&&park&&!aerial&&!passage&&!shot.lens){
   for(const [j,a] of PARK_WAY.docks.entries()){
     const [x,z]=SURVEY.project([a,PARK_WAY.surf(a)+25]),[u,v]=world.screen({x,z,y:2});
     if(hypot(p.x-u,p.y-v)<max(19,36*shot.s))return shoreView(j+1)
   }
 }
 if(!id&&aerial){
   let best=40;for(const [k,point] of Object.entries(scene.anchors)){
    const [u,v]=world.screen(point),dist=hypot(p.x-u,p.y-v);if(dist<best){id=k;best=dist}
   }
 }else if(!id)id=world.hit(p.x,p.y,time);
 if(id==='boat'){effect('boat');return}
 if(id)return pick(id,true);
 if(now()-previousTap<300){zoom(shot.s>fit*1.8?.6:1.7,p.x,p.y);previousTap=-1e4}else previousTap=now()
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(ev,end);
surface.addEventListener('click',e=>{const id=local(e).id;if(!e.detail&&id)pick(id,true)});
surface.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-95,95)*.0048),e.clientX,e.clientY)},{passive:false});

let first,trayLock=0;
tray.addEventListener('pointerdown',e=>{first=[e.clientX,e.clientY];if(!e.target.closest("button"))tray.setPointerCapture(e.pointerId)});
tray.addEventListener('pointerup',e=>{if(!first)return;let dx=e.clientX-first[0],dy=e.clientY-first[1];first=null;if(abs(dx)>32&&abs(dx)>abs(dy)*1.2){step(dx<0?1:-1);trayLock=performance.now()+300}});
tray.addEventListener('pointercancel',()=>first=null);
let panelId='',whichPhoto=0,album=[],panelPark=false,locTab='',bagTab='saved',panelReturn=null;
const page=(heading,inner,info='')=>{
 if(!panel){previousFocus=D.activeElement;G.inert=true;shade.hidden=sheet.hidden=false;addHistory()}
 clearTimeout(billTimer);sheet.classList.remove('agenda','posterView','catalogue');
 panel=heading;$('#toast').hidden=true;clearTimeout(timeout);
 const back=panelReturn&&['园区目录','环湖地点','沿途地点','我的行囊'].includes(panelReturn)&&['园区探索','湖畔漫游'].includes(heading);
 sheet.innerHTML='<div class="grip">'+(back?btn('return',ico('left',20),'key sq','返回'+panelReturn):btn('home',ico('home',22),'key sq','返回地图'))+'<strong id="heading">'+heading+'</strong><small>'+info+'</small>'+btn('close',ico('close',16),'key sq','关闭')+'</div><div class="scroll">'+inner+'</div>';
 sheet.focus({preventScroll:true})
};
function hide(){
 clearTimeout(billTimer);sheet.classList.remove('agenda','posterView','catalogue');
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
 if(helicopter.active)helicopter.finish();
 const wasPanel=!!panel;
 if(panel)hide();
 // Returning to a shared fragment may produce a null history state.
 const targetPark=e.state?.park??(location.hash==='#resort');
 if(targetPark!==park){if(park)leave();else enter(false)}
 const next=after;backing=false;after=null;next?.();
 if(wasPanel&&!panel&&!backing)syncMapURL()
});
shade.addEventListener('click',()=>goBack());
function shift(id,toPark){
 goBack(()=>{
  if(toPark&&!park)enter();
  if(!toPark&&park)return goBack(()=>pick(id,false));
  pick(id,false)
 })
}
const item=(id,inner=park,badge=false)=>{
 const p=get(id,inner),k=(inner?'p':'l')+id;
 return btn('show:'+k,(badge?photo(p.image,'badge'):inner?photo(pictureRoot(id)+p.image,'mini'):sprite(id))+'<div class="placeTitle"><b>'+p.name+'</b><small>'+(inner?p.type:p.shore+' · '+p.headline)+'</small></div>'+ico('right',14),'loc')
};
function directory(restore=false){
 panelReturn=null;
 if(!restore)returnSearch=null;
 locTab=returnSearch?.tab||(park?layer:'');
 const opts=park?['全部','游玩','酒店','配套']:['全部','东岸','西岸','北岸','南岸'];
 page(park?'园区目录':'环湖地点','<div class="lookup"><input type="search" aria-label="搜索地点" placeholder="'+(park?'搜酒店、火烈鸟、烟花、停车…':'搜湖畔地点')+'" class="search" maxlength="30"><div class="filters">'+opts.map((s,i)=>btn('filter:'+s,s,i?'':'on')).join('')+'</div></div><div id="results"></div>',list().length+' 处');
 sheet.classList.add('catalogue');
 $('.search').value=returnSearch?.q||'';
 $('.search').oninput=filter;filter();
 if(restore)$('#sheet .scroll').scrollTop=returnSearch?.y||0
}
function filter(){
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/麗/g,'丽').replace(/寶/g,'宝').replace(/[\s·、，。]/g,'');
 const q=norm($('.search').value),tab=locTab||'全部';
 returnSearch={q:$('.search').value,tab,y:returnSearch?.y||0};
 const more={wheel:'摩天轮大转盘',wonder:'九天玄鸟塔奇迹广场瀑布水景扶梯直梯直电梯观景甲板主场馆入口主馆平台仙湖奇迹号船锚水景锚链小木船商店卫生间洗手间厕所WC',dolphins:'海豚表演海豚馆海狮表演',ocean:'水母海洋馆',visitor:'游客服务中心咨询问路寒武纪大道',theatre:'剧场剧院演出',gate:'时空光轮仙湖奇迹世界入口',dolphinHotel:'户外泳池海狮表演泡泡大战',baoli:'火烈鸟山茶花园足球场宝麗阁AQUA户外泳池水景庭院戏水滑梯',pets:'环尾狐猴犀鸟羊驼火烈鸟山谷',farm:'农场入口好玩植物园柴火鸡餐厅篝火大草坪饮品咖啡游玩区足球场鱼塘露营观鱼',xiyuan:'翡翠湾喜苑二期住宅寒武纪大道',stellar:'寒武纪大道',happy:'秋千沙坑沙池',museum:'澄江博物馆化石博物馆游客中心4D影院室外停车场'};
 const group=park?categories:{'东岸':'resort sakuravalley xiaowan sunmountain sbay sailing','西岸':'mingxing luchong jianshan redbeach','北岸':'moonbay museum guanglong','南岸':'starrytown gushan'};
 let ids=tab==='全部'?list():group[tab].split(' ');
 if(park&&tab==='配套'&&q.length>=2&&'商店卫生间洗手间厕所wc'.includes(q))ids.push('wonder');
 const lake=park&&tab==='全部'&&q&&'湖边湖畔漫游帆船滑翔伞直升机沿湖大道沙滩码头'.includes(q)?btn('lakewalk',ico('pin',20)+'湖畔漫游 · 沙滩与码头'+ico('right',14),'loc'):'';
 const hits=ids.filter(i=>norm([get(i).name,title(i),get(i).type,...(stops[i]||[]).map(s=>s[0]),more[i],get(i).en||get(i).english,i==='resort'?'寒武纪小镇欢乐大世界海豚湾宝麗湾摩天轮仙湖奇迹世界':''].join('|')).includes(q));
 const events=park&&q&&tab==='全部'?WinterGuide.sections.flatMap(([k,site,name,id,,rows],i)=>{
   const matches=rows.flatMap(([what,,where],j)=>{
     if(!norm([what,where].join('|')).includes(q))return [];
     const venue=rows.some((r,n)=>n!==j&&r[0]===what)?where:WinterGuide.names[k];
     return [btn('event:'+i+'.'+j,ico('clock',18)+what+' · '+venue+ico('right',14),'routeLink')]
   });
   if(matches.length)return matches;
   return norm(name+'双旦活动时间表演出场次').includes(q)?[btn('program:'+id,ico('clock',18)+name+ico('right',14),'routeLink')]:[]
 }):[];
 const parkLink=park&&['全部','配套'].includes(tab)&&('停车车库地面地下停车场车位找车开车自驾'.includes(q)||q==='p')?btn('lotList',ico('car',18)+'停车指引'+ico('right',14),'routeLink'):'';
 const zonesFound=park&&q.length>=2?hits.flatMap(id=>{
   const index=stops[id]?.findIndex(([name,alt],j)=>j>0&&alt!=='pets'&&(norm(name).includes(q)||
     id==='wonder'&&(name.includes('直梯')&&'直电梯'.includes(q)||name==='主馆平台'&&'主场馆入口'.includes(q)||name==='商店与卫生间'&&'商店卫生间洗手间厕所wc'.includes(q)||name==='船锚水景'&&'仙湖奇迹号船锚锚链小木船'.includes(q))||id==='farm'&&name==='大草坪'&&'露营'.includes(q)||id==='baoli'&&(j===1&&'火烈鸟'.includes(q)||j===2&&'足球场'.includes(q)||j===4&&'户外泳池戏水滑梯'.includes(q))));
   if(!index||index<0)return [];
   return [btn('session:'+id+'.'+index,ico('pin',17)+title(id)+' · '+stops[id][index][0]+ico('right',14),'routeLink')];
 }):[];
 const html=parkLink+lake+zonesFound.join('')+[...new Set(events)].join('')+hits.map(i=>item(i)).join('');
 $('.grip small').textContent=hits.length?hits.length+' 处':'';
 $('#results').innerHTML=html||'<p>这一类里没有匹配的地点。</p>'+btn('clearSearch','查看全部地点','key');
 $('#sheet .scroll').scrollTop=0;
 document.querySelectorAll('.filters button').forEach(b=>{b.classList.toggle('on',b.textContent===tab);b.setAttribute('aria-pressed',String(b.textContent===tab))})
}
const keyFor=()=> (panelPark?'p':'l')+panelId;
function setAlbum(p){
 album=panelPark?[{src:p.image,caption:p.name+(panelId==='xiyuan'?' · 模型示意':'')},...(MORE[panelId]||[])].map(i=>({...i,src:pictureRoot(panelId)+i.src})):MAP_PHOTOS[p.id];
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
 const nearby=inner&&({happy:['pets','从广场下到彩虹山谷'],pets:['happy','回到欢乐广场'],xiyuan:['emerald','查看翡翠湾酒店'],stellar:['xiyuan','查看翡翠湾喜苑']})[id];
 let arrow=(a,dir,label)=>btn(a,ico(dir,16),'key sq',label);
 page(inner?'园区探索':'湖畔漫游',
 '<div class="photos"><figure></figure>'+(album.length>1?'<div class="pair">'+arrow('photo-','left','上一张照片')+arrow('photo+','right','下一张照片')+'</div>':'')+'</div>'+
 '<div class="detail-head"><div><div class="eyebrow">'+(inner?p.en:p.english)+'</div><h2>'+name+'</h2></div>'+(!inner?photo(p.image):'')+'</div>'+
 '<p class="minor">'+(inner?p.type:p.shore+'　'+p.headline)+'</p>'+
 '<div class="row">'+(resort?btn('toPark','进入园区 '+ico('right',14),'gold'):btn('locate',ico('pin',18)+'地图定位','gold'))+btn('save','','key','收藏地点')+'</div>'+
 btn('copySpot',ico('copy',16)+'复制地点链接','copySpot')+
 (inner&&['farm','wonder','baoli'].includes(id)?btn('browseZones:'+id,ico('grid',17)+'查看全部分区'+ico('right',14),'routeLink'):'')+
 (inner?programLinks(id):resort?btn('program:resort','仙湖奇迹夜 · 双旦活动表','routeLink billShortcut'):'')+
 (inner&&['plaza','gate','rainbow','wonder'].includes(id)?btn('passage',ico('route',18)+'仙湖奇迹世界入口'+ico('right',14),'routeLink'):'')+
 (nearby?btn('near:'+nearby[0],ico('route',18)+nearby[1]+ico('right',14),'routeLink'):'')+
 '<p>'+summary+'</p><p class="tip">'+tip+'</p>'+
 (inner&&['ocean','dolphins'].includes(id)?btn('oceanother','同馆 · '+(id==='ocean'?'海豚之家':'奇趣海洋科普馆')+ico('right',16),'plain'):'')+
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
 page('我的行囊',carLink()+'<div class="filters">'+btn('saved','收藏 '+saved.length,savedView?'on':'')+btn('seen','徽章册 '+seen.length+' / '+lakeIDs.length,savedView?'':'on')+'</div>'+
 (savedView?(saved.length?saved.map(k=>item(k.slice(1),k[0]==='p')).join(''):'<p>还没有收藏。打开地点详情，点星星把想去的地方放进行囊。</p>'+btn('list','浏览地点','gold')):'<p class="minor">在环湖地点的详情里点「我来过」点亮徽章，记录保存在本机。</p><div class="stamps">'+lakeIDs.map(id=>btn('show:l'+id,photo(outside[id].image)+'<span>'+title(id,false)+'</span>',seen.includes(id)?'':'faded')).join('')+'</div>')+
 pocket()+'<div class="foot minor">'+btn('about','关于地图与操作','plain')+'</div>')
}
const trips=[
 ['初次来，先逛东北岸','带孩子看看化石，再到湖畔看白帆。',['museum','resort','moonbay']],
 ['沿东岸追晚霞','从村落的白墙出发，一路向南找观湖的弯道。',['sakuravalley','xiaowan','sunmountain','sbay']],
 ['西岸的山与水','沿湖看山，留一站给渔村和古树。',['redbeach','jianshan','luchong','mingxing','gushan']]
];
const parkTrips=[
 ['彩虹广场到摩天轮','从海豚雕塑旁上楼，沿彩虹广场到时空光轮。',['plaza','rainbow','gate','wonder','wheel']],
 ['带孩子看动物','从海豚之家出发，经过欢乐广场，到山谷里找羊驼和犀鸟。',['dolphins','happy','pets','farm']],
 ['从化石到湖畔','先看博物馆，再回到度假村游客中心，最后去宝麗湾看庭院。',['museum','visitor','baoli']]
];
const itinerary=()=>park?parkTrips:trips;
function routes(){
 panelReturn=null;
 page(park?'园区路线':'环湖路线',itinerary().map(([name,note,ids],i)=>
   btn('trip:'+i,(park?photo(pictureRoot(ids.at(-1))+inside[ids.at(-1)].image,'mini'):sprite(ids.at(-1)))+'<span><b>'+name+'</b><small>'+note+'</small></span>'+ico('right',15),'tourRow')
 ).join('')+'<p class="minor">按站看地图，左右滑动底栏也可换站。仅示意游玩顺序，实际通行、入场及票务以现场为准。</p>')
}
function trip(n){
 let [name,,ids]=itinerary()[n];panelReturn=null;
 page('沿途地点','<h3>'+name+'</h3><div class="row tourStart">'+btn('start:'+n,ico('route',17)+'逐站看地图','gold')+btn('saveTrip:'+n,'收藏各站','key')+'</div>'+ids.map(i=>item(i)).join('')+btn('routes','其他路线','plain'));sheet.dataset.trip=n
}
function guideStep(index){
 if(!guide)return;
 if(index>=guide.ids.length){reset();return}
 if(index<0)return trip(guide.trip);
 guide.index=index;pick(guide.ids[index])
}
async function copySpot(){
 const url=new URL(location.href);
 url.hash=panelPark?'resort':'';url.search='';
 if(LakeLight.enabled)url.searchParams.set('gi','1');
 if(panelPark&&winter)url.searchParams.set('winter','1');
 url.searchParams.set('night',(panelPark&&winter?beforeWinter:window.nightMode)?'1':'0');
 url.searchParams.set('spot',panelId);
 const view=panelPark&&panelId===parkId&&!aerial&&viewKey(parkId);
 if(view)url.searchParams.set('view',view);
 try{await navigator.clipboard.writeText(url.href);toast('地点链接已复制')}catch{
   const input=D.createElement('input');input.className='search';input.value=url.href;input.readOnly=true;
   $('.copySpot').replaceWith(input);input.focus();input.select();toast('长按复制这条链接')
 }
}
function about(){
 page('关于地图','<h2>抚仙湖漫游记</h2><p>拖动地图，双指缩放和旋转，双击空白处放大。点击地点，再点下方按钮看介绍。左右滑动下方地点栏可以换一站。</p><p>白天点帆船，它会乘风加速。夜晚点「乐园入口」，跟着发光的箭头从彩虹广场走到时空光轮，点「看光轮」欣赏灯光与烟花。夜游效果为地图演绎。进入度假村后，试试点海豚、萌宠和摩天轮。轻触音符，听一首《湖风来信》。</p><p>环湖路及点位沿用抚仙湖环湖漫游地图。园区参照航拍和全景建模。建筑朝向参照周边道路与出入口，点选后镜头转向正面。为方便看清全貌，缩短了湖岸、星海湾和博物馆的图示距离。地图仅供游览参考。宝麗阁远山与湖面为观景示意，星海湾按片区表示。开放范围与场次以现场为准。</p><p class="minor">'+ext('https://www.openstreetmap.org/copyright',MAP_DATA.attribution)+ '<br>星云湖岸线 · '+ext('https://www.openstreetmap.org/relation/1950338','OpenStreetMap 1950338')+'<br>地形 · '+ext('https://registry.opendata.aws/terrain-tiles/','Mapzen Terrain Tiles')+' / USGS<br>道路参考 · Esri World Imagery<br>Three.js · Cormorant Garamond</p>'+(window.INLINE_PIXEL?'':ext('lite.html','打开轻量地图','key')))
}

// On touch screens only intercept a downward pull at the top, leaving vertical
// reading and horizontal photo gestures to their own handlers.
let pull;
sheet.addEventListener('touchstart',e=>{
 const sc=$('.scroll');pull=null;
 if(!sc||e.touches.length!==1||sc.scrollTop>0||!sc.contains(e.target)||e.target.closest('input,button,a,select'))return;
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
 if(e.target.closest('button,a,input,select')||e.pointerType==='mouse'&&e.button!==0)return;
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
window.addEventListener('probe-failed',()=>{
 LakeLight.set(false);syncMapURL();toast('光照贴图未载入，已恢复原版')
});
function mapTool(a){
 switch(a){
 case 'lightStudy':
   LakeLight.set(!LakeLight.enabled);syncMapURL();
   toast(LakeLight.enabled?'全局光照 · 试用版':'已切回原版光照');
   frame();animate();break;
 case 'aerial':compare();break;
 case 'labels':labels=!labels;controls();renderPins();break;
  case 'rotate':{
  if(archway){toggleArch(false);focus('gate');break}
  let p=flight?.b||shot,a=p.yaw+45;
  const goal={...p,yaw:a,lens:0,tilt:park?(p.lens?32:Math.min(39,p.tilt)):p.tilt};
  if(!zoomed&&abs(p.x-home().x)<8&&abs(p.z-home().z)<9&&p.s<fit*1.25){
   const width=park?525:354,depth=park?711:500;
   goal.s=min(fit,W/Math.hypot(width*cos(a*rad),depth*sin(a*rad)));
  }
  zoomed=false;aim(goal,true,760);break}

 }
}
D.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]'),inTray=tray.contains(e.target);
 if(!el&&!inTray||inTray&&performance.now()<trayLock)return;
 const [a,v]=(el?.dataset.do||tray.dataset.default).split(':');
 if(!['music','save','switch','enter','toPark','stamp'].includes(a))effect('tap');
 if(panel&&['rotate','aerial','labels','lightStudy'].includes(a))return goBack(()=>mapTool(a));
 switch(a){
 case 'layers':layers();break;
 case 'record':if(lots[parking])rememberLot(car===parking?'':parking);break;
 case 'copySpot':copySpot();break;
 case 'layer':layer=v==='全部'?'':v;labels=true;reset();renderPins();break;
 case 'clearSearch':locTab='全部';$('.search').value='';filter();break;
 case 'start':goBack(()=>{
   if(aerial){aerial=false;initScene()}
   parking='';layer='';labels=true;controls();
   guide={ids:itinerary()[v][2],index:0,trip:+v};guideStep(0)
 });break;
 case 'rewind':guideStep(guide.index-1);break;
 case 'advance':guideStep(guide.index+1);break;
 case 'stop':reset();break;
 case 'program':startProgram(v||(park&&!parking&&!aerial?parkId:''));break;
 case 'event':{
   followToday=false;programDate=-1;startProgram(WinterGuide.sections[+v.split('.')[0]][3]);
   const hit=sheet.querySelector('[data-slot="'+v+'"]');
   if(hit){
     hit.classList.add('matched');
     const scroll=$('#sheet .scroll');
     scroll.scrollTop+=hit.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight*.35
   }
   break
 }
 case 'bill':program(v,$('#sheet .scroll').scrollTop>30?$('.billArt').offsetHeight:0);break;
 case 'date':case 'allDates':programDate=a==='date'?Number(v):-1;followToday=programDate>=0&&programDate===WinterGuide.localDay().index;program(programTab,$('.billArt').offsetHeight);break;
 case 'poster':poster(v);break;
 case 'posterBack':program(programTab,lastScroll);break;
 case 'enlarge':el.classList.toggle('magnify');break;
 case 'winterOff':goBack(()=>setWinter(false));break;
 case 'session':goBack(()=>{
   if(!park)enter();
   if(aerial){aerial=false;initScene()}
   const [id,index]=v.split('.');
   layer='';labels=true;pick(id,false,Number(index)||0)
 });break;
 case 'parking':if(parking){parking='';controls();reset()}else findLot('all');break;
 case 'aerial':case 'rotate':case 'labels':case 'lightStudy':mapTool(a);break;
 case 'lotList':lotList();break;
 case 'carAt':goBack(()=>findLot(forSpot(v)));break;
 case 'lot':goBack(()=>findLot(v));break;
 case 'music':{const live=music.isOn(),ok=await music.enable(!live);drawSound();toast(ok?'正在播放 · 湖风来信':live?'音乐已关闭':'暂时不能播放，轻触音符重试');break}
 case 'browseZones':zoneList(v);break;
 case 'allZones':zoneList();break;
 case 'zone':{
  const next=stops[parkId]?.[+v];if(!next)break;
  if(next[1]==='pets')pick('pets');
  else if(parkId==='dolphins'&&+v===2)pick('ocean');
  else if(parkId==='ocean'&&+v>0){parkId='dolphins';districtZoom=+v-1;dock();focus(parkId)}
  else {districtZoom=+v;if(parkId==='wonder')dock();focus(parkId)}
  syncMapURL();break}
 case 'switch':toggleView();break;
 case 'enter':enter();break;
 case 'toPark':goBack(()=>{layer='';labels=true;if(!park)enter();else reset();overviewURL()});break;
 case 'out':zoom(1/1.38);break;
 case 'in':zoom(1.38);break;
 case 'reset':overviewURL();layer='';labels=true;if(parking){parking='';controls()}if(!park)chosen='resort';reset();break;
 case 'lighting':{
  winter=false;
  window.nightMode=!window.nightMode;lighting();dock();
  const sky=$('#sky');sky._view='';skyline(sky,W,sky.clientHeight);
  syncMapURL();
  frame();animate();break
 }

 case 'pier':shoreView(beachView===1?2:1);break;
 case 'passage':if(panel)goBack(()=>tour());else if(passage)reset();else tour();break;
 case 'viewgate':pick('gate');break;
 case 'archway':if(parkId==='visitor'){arrival=!arrival;focus(parkId);syncMapURL()}else{toggleArch(!archway);focus('gate');syncMapURL()}break;

 case 'oceanother':details(panelId==='ocean'?'dolphins':'ocean',true);break;
 case 'detail':details(selected());break;
 case 'list':directory();break;
 case 'show':if(returnSearch&&$('.search'))returnSearch.y=$('#sheet .scroll').scrollTop;if(!panelReturn)panelReturn=panel;details(v.slice(1),v[0]==='p');break;
 case 'return':if(panelReturn==='我的行囊')bag();else if(panelReturn==='沿途地点')trip(+sheet.dataset.trip);else directory(true);break;
 case 'filter':locTab=v;filter();break;
 case 'bag':case 'saved':case 'seen':bagTab=a==='seen'?'seen':'saved';bag();break;
 case 'close':case 'home':goBack();break;
 case 'lakewalk':shift('shore',true);break;
 case 'near':shift(v,true);break;
 case 'locate':shift(panelId,panelPark);break;
 case 'photo-':slide(-1);break;
 case 'photo+':slide(1);break;
 case 'prev':nextPlace(-1);break;
 case 'next':nextPlace(1);break;
 case 'about':about();break;
 case 'routes':routes();break;
 case 'trip':trip(+v);break;
 case 'saveTrip':readBag();saved=[...new Set([...saved,...itinerary()[v][2].map(i=>(park?'p':'l')+i)])];store();controls();bagTab='saved';bag();effect('save');toast('沿途地点已加入行囊');break;
 case 'save':{
  readBag();let k=keyFor(),on=saved.includes(k);saved=on?saved.filter(z=>z!==k):[...saved,k];
  effect('save');toast(on?'已移出行囊':'已加入行囊');store();refreshSave();controls();break}
 case 'stamp':readBag();if(seen.includes(panelId)){bagTab='seen';bag()}else{seen.push(panelId);effect('save');toast('已点亮 · '+title(panelId,false));store();refreshSave()}break
 }
});
D.addEventListener('keydown',e=>{
 if(helicopter.active)return;
 if(e.key==='Escape'&&(panel||park))goBack();
 if(e.key!=='Tab'&&['INPUT','SELECT'].includes(e.target.tagName))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let n=e.key==='ArrowRight'?1:-1;if(!panel)step(n);else if($('.photos'))nextPlace(n)}
 if(!panel){if(e.key==='+')zoom(1.4);if(e.key==='-')zoom(1/1.4)}
 if(e.key==='Tab'&&panel){let els=sheet.querySelectorAll('a,button,input,select');if(e.shiftKey&&(D.activeElement===els[0]||D.activeElement===sheet)){els[els.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&D.activeElement===els[els.length-1]){els[0].focus();e.preventDefault()}}
});
let wait;
window.addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!panel&&(G.clientHeight!==H||G.clientWidth!==allW))layout()},110)});
try{if(history.state?.pixel)history.replaceState(null,'',location.href)}catch{historyOK=false}
try{
 const linked=new URLSearchParams(location.search).get('spot');
 if(location.hash==='#resort'||['entry','through','shore'].includes(linked)||(parkIDs.includes(linked)&&!lakeIDs.includes(linked))){if(historyOK)try{history.replaceState(null,'',location.pathname+location.search)}catch{historyOK=false}park=true;addHistory();music.mode('park')}
 if(park&&new URLSearchParams(location.search).get('winter')==='1'){
   beforeWinter=window.nightMode;winter=window.nightMode=window.winterMode=true
 }
 initScene();
 const params=new URLSearchParams(location.search),spot=params.get('spot'),lot=params.get('lot');
 if(park&&lot&&(lot==='all'||Object.hasOwn(lots,lot)))findLot(lot,false);
 else if(!park&&lakeIDs.includes(spot)){chosen=spot;dock();focus(spot,false)}
 else if(park&&spot==='shore')shoreView(params.get('view')==='east'?2:1,false);
 else if(park&&spot==='entry')tour(false);
 else if(park&&spot==='through'){parkId='gate';toggleArch(true);dock();focus('gate',false)}
 else if(park&&parkIDs.includes(spot)){
    parkId=spot;
    if(spot==='pets')districtZoom=max(0,petViews.indexOf(params.get('view')));
    else if(spot==='visitor')arrival=params.get('view')==='front';
    else if(parkId==='baoli'||SURVEY.cameras[parkId]){
      const key=params.get('view');
      const view=spot==='farm'?({beds:'garden',lamb:'camp'}[key]||key):key;
      districtZoom=max(0,(SURVEY.cameras[parkId]||BAY.views).findIndex(v=>v.key===view))
    }
    dock();focus(spot,false)
 }
}catch(err){
 console.error(err);
 G.innerHTML='<div class="fallback"><h2>抚仙湖漫游记</h2><p>此浏览器暂时无法加载立体地图</p><a class="gold" href="./lite.html">打开轻量地图</a></div>';return
}
D.fonts?.ready.then(()=>{if(!panel&&!touches.size)layout()});
})();
