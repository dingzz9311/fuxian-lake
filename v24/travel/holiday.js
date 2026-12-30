(()=>{
// The marker, parking close-up and scenery use the same survey point.
// Hotel markers identify the property, not a surveyed garage ramp.
const [mx,mz,ms]=SURVEY.plots.museum;
const lots={
 museum:[mx+112*ms,mz+11*ms,'博物馆室外停车场','游客中心后方，位置为示意，请按现场标识驶入。','museum','博物馆'],
 shared:[941,949,'三场馆共用车库','仙湖奇迹世界、彩虹广场、大剧院共用。下沉入口在大剧院东南侧，连接寒武纪大道。','gate rainbow theatre wheel wonder plaza','共用车库'],
 pets:[793,634,'萌宠乐园地面停车场','寒武纪大道靠萌宠乐园一侧的小型地面停车场。','pets happy','萌宠'],
 marine:[378,455,'海豚之家地面停车场','海豚之家与奇趣海洋科普馆前方的地面停车区。','dolphins ocean','海豚之家'],
 baoli:[574,876,'宝麗湾酒店','地下停车场','baoli','宝麗湾'],
 dolphinHotel:[514,474,'海豚湾酒店','地下停车场','dolphinHotel springs','海豚湾'],
 emerald:[822,688,'翡翠湾酒店','地下停车场','emerald','翡翠湾'],
 stellar:[962,429,'星海湾酒店','地下停车场','stellar','星海湾']
};
function forSpot(id){return Object.keys(lots).find(k=>lots[k][4].split(' ').includes(id))}
function parking(K,g,makeCar){
 const {box:B,beam:L,group}=K;
 for(const [key,angle,count] of [['marine',-.49,8],['pets',.46,5]]){
   const [x,z]=lots[key],lot=group(g,x,0,z),w=count*8+5;
   lot.rotation.y=angle;
   B(lot,'#efd6a9',0,.13,0,w+2,.3,27);
   B(lot,'#818b97',0,.34,0,w,.18,25);
   for(let i=0;i<=count;i++){
    const a=(i-count*.5)*8;
    B(lot,'#fffae4',a,.48,-5.6,.47,.08,12.9);
    if(i===count||i===1||i===4||i===6)continue;
    const car=makeCar(['#f97651','#2692ad','#ffb442','#18ada0'][i%4]);lot.add(car);
    car.position.set(a+4,.56,-5.3);car.scale.setScalar(.58);car.rotation.y=Math.PI*.5
   }
   for(const i of [-1,1]){
    B(lot,'#264764',i*(w*.5-1),3,10,.86,6,.86);
    B(lot,'#fff4a9',i*(w*.5-1),6.2,10,2.1,1.2,2.1);
   }
 }
 const [x,z]=lots.shared,gate=group(g,x,0,z);
 gate.rotation.y=Math.PI*.5;
 // Foreshortened retaining walls and darker bands at the foot of the ramp.
 for(let j=0;j<12;j++){
  B(gate,['#202941','#303e55','#4a5870','#657381','#92999a','#b1afa3'][j>>1],0,.24,2*j-7,15,.32,2.06);
  if(j%2===0)B(gate,'#ffedbe',0,.48,2*j-7,.45,.09,2.1);
  for(const d of [-1,1]){
    const h=8.4-j*.65;
    B(gate,'#b09b86',d*8,h/2,j*2-7,1.15,h,2.06);
    B(gate,'#ffecc9',d*8,h,j*2-7,1.44,.45,2.02)
  }
 }
 B(gate,'#15213c',0,4.7,-8,17,9.4,1);
 B(gate,'#186295',0,9.3,-7,20,3.4,4);
 B(gate,'#fff4a9',0,7.6,-4.86,17,.48,.45);
 for(const d of [-1,1]){
   B(gate,'#f4d7a2',d*8,4,-6,1.5,8,3.3);
   for(let j=0;j<4;j++)B(gate,'#ffb442',d*7.6,1+j*1.75,-4.2,1.4,.87,.5);
   for(let j=0;j<3;j++)L(gate,'#fff4a9',d*3,.49,6+4*j,0,.49,3.5+4*j,.36)
 }
}
function decor(K,mirrorOnly=false){
 const {g,group,cyl,beam,box,ball,face}=K;
 const [ox,oz]=SURVEY.project([0,0]),root=group(g,ox,0,oz);root.scale.setScalar(SURVEY.unit);
 const gold='#fff4a9',red='#e85445',jade='#117a63',lights=[];
 // A star lantern above a tiered fir with garlands and parcels.
 function fir(x,z,h,wire=false){
   const tree=group(root,x,0,z);tree.scale.setScalar(h/30);
   cyl(tree,'#70412b',0,3,0,1,1,6,6);
   if(!wire)for(let j=0;j<3;j++){
    cyl(tree,j===1?'#12b884':jade,0,10+j*6,0,1,10-j*1.9,14,10);
    cyl(tree,'#ecf8ff',0,12.5+j*6,0,.6,9.1-j*1.75,11.7,10)
   }
   const peak=29;
   for(let j=0;j<10;j++){
    const v=k=>{const a=k*Math.PI/5,r=k%2?1.75:3.9;return [r*Math.sin(a),peak+r*Math.cos(a),0]};
    face(tree,gold,[[0,peak,1.2],v(j+1),v(j)]);
    face(tree,gold,[[0,peak,-1.2],v(j),v(j+1)])
   }
   lights.push([x,peak*h/30,z,h*.74,0]);
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    if(wire)beam(tree,gold,0,27,0,8*Math.cos(a),1,8*Math.sin(a),.17,4);
    for(let n=0;n<4;n++){
     const y=4+5*n+2*Math.sin(3*a),r=wire?8.5*(1-y/27):10.3-y*.31;
     const u=r*Math.cos(a),v=r*Math.sin(a);
     ball(tree,j%3?gold:red,u,y,v,.78,.84,.78,5);
     if(j%2===0)lights.push([x+u*h/30,y*h/30,z+v*h/30,h*.23,n%2?0:a])
    }
   }
   if(!wire)for(let d of [-1,1]){
     box(tree,d<0?red:'#196969',d*6,2.3,6,5,4.6,5);
     box(tree,gold,d*6,2.4,6,1,4.81,5.15)
   }
 }
 if(!mirrorOnly)for(const args of [
   [643,909,26],[824,1080,19],[944,899,24],[477,483,20],[603,485,21],
   [630,653,18],[895,667,23],[779,552,17],[1059,766,17],[355,399,20],
   [567,855,19],[1055,358,21],[350,794,19],[595,663,19],
   [1017,194,15],[992,292,12],[931,283,17],[676,425,21],
   [796,875,20],[417,1045,22],[429,1048,14],[927,1006,21],[940,1010,15]
 ])fir(...args);
 // Reflecting pool on the axis of Treasure Bay's diagonal courtyard.
 const [X,,Z]=BAY.views[1].at;
 const a=BAY.views[1].yaw*Math.PI/180;
 if(mirrorOnly)fir(660+(X-250)/SURVEY.unit-8*Math.sin(a),730+Z/SURVEY.unit-8*Math.cos(a),14,true);
 if(!mirrorOnly)for(let i=0;i<2;i++)for(let n=1;n<10;n++){
   const [x,z]=SURVEY.street([755+(i?1:-1)*17,909-6.9*n]);
   const y=10+1.85*Math.cos(n*Math.PI/2);
   if(n%4===0)beam(root,'#52425b',x,0,z,x,y,z,.44);
   ball(root,red,x,y,z,1.24,1.9,1.24,6);
   lights.push([x,y,z,11,0])
 }
 // Bake the mesh once. Attach glows only after the bake.
 return parent=>Lanterns.halos(parent,put=>{
   for(const [x,y,z,r,c] of lights){
    const [u,v]=SURVEY.project([x,z]);put(u,y*SURVEY.unit,v,r*SURVEY.unit,c)
   }
 })
}
window.WinterScene={lots,forSpot,parking,decor}
})();
