// Dates are the advertised visitor evenings. The last show on 12/31
// starts at the following midnight. All dates use the resort's local time.
window.WinterGuide=(()=>{
 const sections=[
  ['park','仙湖奇迹世界','奇迹·抚仙湖火夜','gate','凭门票',[
   ['跨年音乐会','22:00–00:00','','eve'],
   ['灯月祈愿·孔明灯放飞','时间以现场为准','','eve'],
   ['跨年烟花秀','00:00–00:15','跨入 1 月 1 日的零点','midnight'],
   ['新年烟花秀','20:30–20:35','元旦假期','jan'],
   ['仙湖光帆摩天轮','10:30–21:00','','week','wheel'],
   ['NPC 互动演出','17:00–20:30'],
   ['部落火秀表演','18:30–19:15'],
   ['火塘集会·部落烧烤','18:30–21:00'],
   ['极光飘雪','19:00–20:00'],
   ['《蔚蓝奇迹》裸眼 3D 大秀','20:00–20:30']
  ]],
  ['park','海豚之家 & 奇趣海洋科普馆','小小海豚保育员','dolphins','凭门票',[
   ['海洋科普馆畅游 · 海豚特技大秀','09:00–12:00 / 14:00–17:00','活动时段','season','ocean'],
   ['海狮迎宾秀','10:40–10:55 / 15:40–15:55','','season']
  ]],
  ['park','彩虹山谷·萌宠乐园','星愿萌宠派对','pets','凭门票',[
   ['打卡西南独家大食蚁兽','10:00–18:00','','season'],
   ['犀鸟行为展示秀','11:00 / 17:00','','season','pets.3'],
   ['亚达伯拉象龟互动','11:00 / 17:00','','season'],
   ['萌宠喂食秀 · 长鼻浣熊','11:30','','season'],
   ['萌宠喂食秀 · 大食蚁兽','12:30','','season']
  ]],
  ['dolphin','海豚湾酒店','童梦星愿派对','dolphinHotel','一价全包',[
   ['星愿树点亮 / 萌宠姜饼屋','全天','酒店大堂'],
   ['美人鱼表演','12:00–12:10 / 15:00–15:10','酒店大堂 · 不定期演出'],
   ['星愿舞蹈秀 · 小丑欢乐秀','14:00–14:30','酒店大堂'],
   ['星愿萌宠巡游 · 舞蹈互动','14:00–14:30','酒店大堂']
  ]],
  ['dolphin','海豚湾酒店','星愿游乐场','dolphinHotel','一价全包',[
   ['奇乐小队乐园','08:30–22:00','酒店 8 楼'],['奇幻营地','10:00–19:00','酒店 5 楼']
  ]],
  ['dolphin','水晶全日餐厅','星愿亲子餐','dolphinHotel','一价全包',[
   ['早午餐','07:00–12:00'],['晚餐','17:30–20:30'],['海狮互动剧场','18:00–18:10']
  ]],
  ['dolphin','海豚湾酒店','海豚儿童俱乐部','dolphinHotel','付费项',[
   ['儿童趣味托管营','09:00–18:00']
  ]],
  ['baoli','宝麗湾酒店','晨光舒境 · 暖叙时光','baoli','',[
   ['八段锦','08:30–09:30','户外草坪','season','baoli.1'],
   ['围炉煮茶','11:00–17:00','映澜全日餐厅','season'],
   ['火烈鸟下午茶','13:00–17:00','麗廊大堂吧','season']
  ]],
  ['baoli','宝麗湾酒店','生灵奇遇','baoli','',[
   ['「宝麗管家」总厨巡场','09:00–10:00','映澜全日餐厅','lateWeek'],
   ['火烈鸟漫游','10:00–18:30','户外草坪','late','baoli.1'],
   ['火烈鸟漫游','13:00–18:30','户外水景','late','baoli.1'],
   ['「宝麗管家」进房互动','10:00–17:00','客房互动','late'],
   ['麗廊信使 · 双羽闲叙','10:00–18:00','麗廊大堂吧','late'],
   ['「宝麗管家」礼宾迎客','14:30–16:30','大堂','week']
  ]],
  ['baoli','宝麗湾酒店','星愿欢夕 · 微醺夜韵','baoli','',[
   ['圣诞主题自助餐','18:00–21:00','映澜全日餐厅','xmas'],
   ['水上星愿树亮灯','18:30–21:30','户外水景','season','baoli.1'],
   ['宝麗时光','19:00–20:30','映澜全日餐厅','season']
  ]]
 ];
 const dates=Array.from({length:23},(_,i)=>new Date(Date.UTC(2026,11,12+i)));
 const rules={
   week:['每周六、日',(i,w)=>w],season:['12.12–1.3',()=>true],eve:['12.31 跨年夜',i=>i===19],
   midnight:['12.31 跨年夜',i=>i===19||i===20],jan:['1.1–1.2',i=>i===20||i===21],late:['12.19–1.3',i=>i>=7],
   lateWeek:['12.19 起每周六、日',(i,w)=>i>=7&&w],xmas:['仅 12.25',i=>i===13]
 };
 const match=(key,i)=>i<0||rules[key][1](i,[0,6].includes(dates[i].getUTCDay()));
 const tabs={park:'乐园',dolphin:'海豚湾',baoli:'宝麗湾'};
 const names={park:'仙湖奇迹夜',dolphin:'童梦星愿季',baoli:'粉羽之境'};
 const map={wheel:0,gate:0,wonder:0,rainbow:0,plaza:0,theatre:0,dolphins:1,ocean:1,pets:2,dolphinHotel:3,springs:3,baoli:7};
 const tabFor=id=>sections[map[id]]?.[0];
 const poster=(k,caption)=>'<button class="posterLink" data-do="poster:'+k+'">'+caption+' ↗</button>';
 // Use the resort day even when the handset's time zone differs.
 function localDay(now=Date.now()){
   const ms=now+8*3600000;
   const day=Math.floor((ms-dates[0].getTime())/86400000);
   return {index:day>=0&&day<dates.length?day:-1,minute:Math.floor(ms/60000)%1440}
 }
 function currentSlot(time,rule,date,day){
   if(date<0||date!==day.index||(rule==='midnight'&&date!==20))return '';
   if(time==='全天')return '全天';
   const minute=t=>{const [h,m]=t.split(':');return h*60+Number(m)};
   for(const slot of time.split(' / ')){
     if(!/^\d\d:\d\d/.test(slot))continue;
     const [start,end]=slot.split('–').map(minute);
     if(day.minute>=start&&day.minute<(end===0?1440:end))return '计划时段内';
     if(start>day.minute&&start<=day.minute+60)return '一小时内开始'
   }
   return ''
 }
 function guide(key,date,here){
   const day=localDay();
   const shortcuts=new Map([[-1,'全部'],[19,'跨年夜'],[20,'元旦']]);
   if(day.index>=0)shortcuts.set(day.index,day.index===19?'今天·跨年':day.index===20?'今天·元旦':'今天');
   const rail='<div class="dateRail">'+[...shortcuts].map(([i,label])=>'<button data-do="date:'+i+'" aria-pressed="'+(date===i)+'">'+label+'</button>').join('')+'</div>';

   const venue=sections[map[here]],first=venue?.[0]===key?venue:null;
   const list=sections.filter(g=>g[0]===key);
   if(first&&key==='park')list.unshift(...list.splice(list.indexOf(first),1));
   let out='';
   for(const section of list){
     const [,site,name,id,ticket,rows]=section;
     let group='';
     const lines=rows.map(([title,time,place,rule='week',spot=id],j)=>{
       if(!match(rule,date))return '';
       const status=currentSlot(time,rule,date,day);
       const note=[status,date<0||['eve','midnight','jan'].includes(rule)?rules[rule][0]:'',place].filter(Boolean).join(' · ');
       const heading=rule==='week'?'周末常规场':'跨年及元旦专场';
       const divider=id==='gate'&&group!==heading?'<h4>'+heading+'</h4>':'';
       group=heading;
       return divider+'<button data-slot="'+sections.indexOf(section)+'.'+j+'" class="session'+(status&&status!=='全天'?' live':'')+'" data-do="session:'+spot+'" aria-label="'+[title,time,note,'查看地图'].join(' ')+'"><span><b>'+title+'</b>'+(note?'<small>'+note+'</small>':'')+'</span><time>'+time.replace(' / ','<br>')+'</time><i>›</i></button>'
     }).join('');
     if(lines)out+='<section class="playbill"><header><div><small>'+site+(ticket?'　'+ticket:'')+'</small><h3>'+name+'</h3></div><button aria-label="查看停车场" data-do="carAt:'+id+'">P</button></header>'+lines+'</section>'
   }
   const options=dates.map((d,i)=>'<option value="'+i+'" '+(date===i?'selected':'')+'>'+(d.getUTCMonth()+1)+'.'+d.getUTCDate()+' 周'+'日一二三四五六'[d.getUTCDay()]+'</option>').join('');
   return '<button class="billArt '+key+'" data-do="poster:'+key+'" aria-label="查看'+names[key]+'海报"><b>'+names[key]+'</b><small>12.12　—　01.03</small><span>查看海报 ↗</span></button>'+
   '<div class="billNav">'+Object.entries(tabs).map(([k,t])=>'<button data-do="bill:'+k+'" aria-pressed="'+(k===key)+'">'+t+'</button>').join('')+
   '<select aria-label="按游玩日期筛选" id="billDate"><option value="-1">全部日期</option>'+options+'</select></div>'+rail+
   '<div class="billCaption"><b>活动时间表</b>'+ (key==='park'?poster('weekend','周末场海报'):poster(key,'酒店海报'))+'</div>'+
   '<div class="hint">'+({park:'仙湖奇迹世界常规场在周六、日，跨年及元旦另有专场。',dolphin:'每周六、日开放双旦活动，美人鱼表演不定期举行。',baoli:'留意周末限定和单日场次。'})[key]+'点活动查看场地。时间均为北京时间，以现场为准。</div>'+
   (out||'<div class="noShow">当天暂无已公布的活动。<button data-do="allDates">查看全部日期</button></div>')+
   '<div class="hint footnote">2026.12.12 – 2027.1.3　具体安排以现场为准</div>'
 }
 return {guide,tabFor,names,match,sections,localDay,currentSlot}
})();
