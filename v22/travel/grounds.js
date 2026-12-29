/* Garden ground painting + hills and tiny summer scenes.
   Landscape embellishment, not a surveyed walking network. */
(()=>{
const {cos,sin,PI,hypot,abs,max,min,floor}=Math, tau=2*PI;
let seed;
const r=(a=1,b)=>{let t=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;return b===undefined?t*a:a+(b-a)*t};
const one=a=>a[floor(r(a.length))];
// Same north-up diagram for the paths, intersection nodes, car tracks and piers.
// All curves that share a junction terminate there (no smoothed-over junctions).
const docks=[302,870],surf=x=>1245+15*sin(x*.008-2.3)+7*cos(x*.021-.8)+4*sin(x*.041)-max(0,x-1100)*.11;
const pierAngle=x=>x>500?.25:-.21;
const east=[912,1146],west=[686,1190],bridge=[110,572],fork=[326,821],entrance=[624,864],junction=[933,471],summit=[540,294],ridge=[638,302];
const shoreA=[[-248,822],[12,1067],[218,1146],[386,1163],[550,1185],west],
 shoreB=[west,[790,1180],[858,1156],east],shoreC=[east,[996,1134],[1102,1160],[1273,1149],[1470,1062],[1730,1043],[1890,962]];
const museum=[junction,[922,419],[929,365],[956,326],[1005,318],[1061,318],[1083,303]],
 cambrian=[east,[960,1061],[992,973],[988,876],[957,849],[903,831],[811,854],[759,842],[716,828],[699,801],[678,775],[675,758],[700,750],[752,728],[782,676],[822,651],[895,627],[935,582],[939,519],junction],
 hills=[junction,[928,437],[884,421],[803,435],[747,413],[695,368],[666,302],ridge],
 // The hotel drive folds around a planted island below the marine lot.
 // Its two arms never meet at the top. Use the entire hairpin for the shuttle.
 westArm=[457,435],eastArm=[504,443],
 dolphin=[bridge,[235,477],[306,432],[301,356],[342,305],[413,245],[492,249],[543,261],summit],
 hotel=[summit,[537,327],[510,382],[480,414],westArm],
 turnIn=[westArm,[437,458],[401,507],[387,538],[386,576],[390,592],[407,600],[424,593],[427,575],[438,508],[458,478],[487,454],eastArm],
 ridgeDrive=[eastArm,[548,427],[576,363],[608,302],ridge],
 approach=[[-248,799],[-80,696],[30,643],bridge],
 gateway=[bridge,[178,622],[279,624],[321,657],[321,763],fork],
 // A narrow loop skirts the hotel, leaving the waterfall to the north.
 court=[584,1045],
 alongShip=[fork,[403,831],[468,833],[546,833],[577,835],[608,860],entrance],
 baoliWest=[fork,[333,902],[352,955],[398,1001],[474,1038],[546,1042],court],
 baoliEast=[court,[621,1006],[660,947],[681,924]],
 baoliSouth=[court,[633,1050],[688,1141],[758,1161],[821,1134],[857,1105],[911,1083],[946,1061],join(cambrian,959,1056)],
 baoliGate=[entrance,[643,869],[658,866],[673,851],[688,838],[707,833],join(cambrian,733,831)],
 estate=[entrance,[613,867],[591,875],[580,884]],
 visitor=[[880,496],[908,486],join(cambrian,941,511)],
 garage=[[955,949],[977,949],join(cambrian,990,949)],
 petsLot=[[796,642],join(cambrian,805,662)],
 marineLot=[[347,445],[315,428],join(dolphin,295,424)],
 lowerPlaza=[[903,1035],[926,1033],[948,1032],join(cambrian,971,1030)];
const road=[shoreA,shoreB,shoreC,cambrian,museum,hills,dolphin,hotel,approach,gateway,alongShip,baoliWest,baoliEast,baoliSouth,baoliGate,estate,visitor,turnIn,ridgeDrive,garage,petsLot,marineLot,lowerPlaza];
// Attach each spur to the centre of the actual painted curve.
function join(path,x,z){
 const {samples}=lane(path),d=([a,b])=>(a-x)**2+(b-z)**2;
 return samples.reduce((a,b)=>d(a)<d(b)?a:b).slice(0,2)
}
const [farmX,farmZ]=window.SURVEY.plots.farm;
const farmAccess=[[farmX+16,farmZ-49],[farmX+21,farmZ-65],[farmX-9,farmZ-69],[farmX-65,farmZ-77],[farmX-119,farmZ-66],join(cambrian,902,622)];
const walks=[
 [join(dolphin,300,413),[345,393],[376,350]],
 [[760,673],[774,672],join(cambrian,780,679)],[[835,700],[821,686],join(cambrian,803,665)],[[699,732],join(cambrian,700,748)],
 [[986,418],[988,450],[965,469],join(cambrian,935,476)],
 [[975,587],[958,589],join(cambrian,932,569)],farmAccess,
 [[501,470],[495,458],join(turnIn,493,447)],[[884,1054],[890,1070],join(baoliSouth,902,1084)],
 ...docks.map(x=>[join(x>500?shoreB:shoreA,x+8,x===302?1156:1153),[x-14,surf(x)-56],[x-27*sin(pierAngle(x)),surf(x)-27*cos(pierAngle(x))]])
];
const pads=[[428,360,80,66],[526,539,93,74],[845,515,60,51],[697,554,79,99],[699,690,52,45],[861,720,55,53],[822,791,87,44],[892,914,61,65],[509,917,116,106],[farmX,farmZ,127,80],[985,407,48,41],[1009,245,129,88],[238,557,90,55],[1060,561,94,69]];
// Station a car on the exact quadratics used for the road. Samples include
// arc length, so it doesn't brake on short bends or race down long tangents.
function lane(points){
 let [x,z]=points[0],length=0;
 const samples=[[x,z,0]];
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i],[u,v]=points[i+1]||points[i];
  const X=(a+u)/2,Z=(b+v)/2;
  for(let j=1;j<=18;j++){
   let t=j/18,s=1-t,A=x*s*s+a*2*s*t+X*t*t,B=z*s*s+b*2*s*t+Z*t*t;
   const [px,pz]=samples[samples.length-1];
   length+=hypot(A-px,B-pz);samples.push([A,B,length])
  }
  x=X;z=Z;
 }
 return {samples,length}
}
// Use the same curve and widths for paving and for the planting setbacks.
const widths=new Map([
 [23,[shoreA,shoreB,shoreC]],[18,[cambrian]],[14.4,[hills,dolphin,hotel,turnIn,ridgeDrive,approach]],
 [14.8,[garage]],[13,[museum]],[9,[visitor,petsLot,marineLot]]
].flatMap(([w,paths])=>paths.map(p=>[p,w])));
const roadWidth=i=>widths.get(road[i])||5.4;
const walkWidth=5.8;
const corridors=road.concat(walks).map((path,i)=>{
 const width=i<road.length?roadWidth(i):walkWidth;
 const {samples}=lane(path),segments=[];
 for(let j=1;j<samples.length;j++){
   const [x,z]=samples[j-1],[u,v]=samples[j],dx=u-x,dz=v-z;
   if(dx||dz)segments.push({x,z,dx,dz,len:dx*dx+dz*dz});
 }
 const xs=path.map(p=>p[0]),zs=path.map(p=>p[1]);
 return {segments,width,x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs)}
});
function onPath(x,z,margin){
 for(const p of corridors){
   const r=p.width/2+margin;
   if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;
   for(const s of p.segments){
     const a=x-s.x,b=z-s.z,t=max(0,min(1,(a*s.dx+b*s.dz)/s.len));
     if((a-t*s.dx)**2+(b-t*s.dz)**2<r*r)return true
   }
 }
 return false
}
// Tree belts run across the contours, with open breaks beside the paths.
// The underpainting and saplings share an ellipse, angle and palette.
const groves=[
 [102,419,98,37,-.42,11],[222,337,66,24,.58,9],[384,163,91,43,-.18,14],
 [682,123,131,42,.35,16],[901,115,84,31,-.41,11],[1108,121,79,31,.45,10],
 [1272,399,53,21,-.58,12],[1111,409,61,19,.2,9],[832,340,59,23,-.29,7],
 [86,718,103,40,.29,14],[218,803,83,31,-.72,10],[128,968,92,31,.47,12],
 [283,1016,53,17,.62,7],[429,1062,38,10,.16,6],[498,1116,32,14,-.36,6],
 [609,407,33,15,-.48,6],[1060,926,53,21,-.56,10],[1217,1045,81,30,.14,12],
 [1306,955,53,21,-.65,10],[1374,1082,54,21,-.34,9]
];
const reversed=path=>[...path].reverse();
// Reverse the sampled arc, not its controls (the end half-segments differ).
function backwards(path){
 const segment=lane(path);
 segment.samples.reverse().forEach(p=>p[2]=segment.length-p[2]);
 return segment
}
function trip(...parts){
 const samples=[];let length=0;
 for(const segment of parts){
   for(const [x,z,d] of segment.samples){
     if(samples.length&&d===0){
       if(hypot(x-samples.at(-1)[0],z-samples.at(-1)[1])>.001)throw Error('Disconnected route');
       continue
     }
     samples.push([x,z,length+d])
   }
   length+=segment.length
 }
 return {samples,length}
}
const waterfront=trip(lane(shoreA),lane(shoreB),lane(shoreC));
const loop=trip(backwards(shoreC),lane(cambrian),lane(hills),backwards(ridgeDrive),backwards(turnIn),backwards(hotel),backwards(dolphin),backwards(approach));
const lights=[];
for(const [i,path] of road.entries()){
 const {samples}=lane(path);let next=8;
 for(let j=1;j<samples.length;j++){
   const [x,z,d]=samples[j];if(d<next)continue;
   const [u,v]=samples[j-1],r=(roadWidth(i)*.5+1.35)/hypot(x-u,z-v);
   if(!Number.isFinite(r))continue;
   const side=[x+(z-v)*r,z-(x-u)*r];
   if(!onPath(...side,.15))lights.push(window.SURVEY.project(side));
   next=d+(i<4?19:24)
 }
}
// Space the path lights by arc length. The farm gate has its own lanterns.
const farmLights=[],farmPath=lane(farmAccess);
let lastLight=0;
for(const [x,z,d] of farmPath.samples){
 if(d-lastLight<16||farmPath.length-d<36)continue;
 farmLights.push(window.SURVEY.project([x+1.6,z-3.2]));lastLight=d
}
window.PARK_WAY={docks,surf,cambrian,road,lights,farmLights};
window.parkTexture=function(){
 seed=738;
 const {ground:{w,h,cx,cz},unit,project}=window.SURVEY;
 const can=document.createElement('canvas');can.width=w*2;can.height=h*2;
 const c=can.getContext('2d'),[ox,oz]=project([0,0]);
 c.scale(2,2);c.translate(w/2-cx+ox,h/2-cz+oz);c.scale(unit,unit);c.lineCap=c.lineJoin='round';
 function oval(x,y,a,b,s,t=0){c.beginPath();c.ellipse(x,y,a,b,t,0,tau);c.fillStyle=s;c.fill()}
 function line(a,s,w){
  c.beginPath();c.moveTo(...a[0]);
  for(let i=1;i<a.length-1;i++)c.quadraticCurveTo(...a[i],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);
  c.lineTo(...a[a.length-1]);c.strokeStyle=s;c.lineWidth=w;c.stroke()
 }
 const grass=c.createLinearGradient(0,65,120,1420);
 ['#6ebe99','#9dd475','#c8e485','#abda74','#7bc794'].forEach((s,i)=>grass.addColorStop(i*.25,s));c.fillStyle=grass;c.fillRect(-300,-600,2400,2500);
 for(let i=0;i<1240;i++){
  const x=r(-240,1890),y=r(-520,1810),a=r(32,210);
  c.save();c.translate(x,y);c.rotate(r(-.65,.5));c.scale(a,a*r(.2,.63));
  const g=c.createRadialGradient(0,0,0,0,0,1),col=one(['#2e9e795c','#60b85b76','#eef68394','#42b67e6e','#fff69292']);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(let i=0;i<13700;i++)oval(r(-211,1820),r(-460,1730),r(1.2,6),r(.45,1.85),one(['#fff0a563','#3c9c6b42','#8cc95b62','#fff0ad67']),r(-.69,.1))
 for(const [x,z,w,d,angle] of groves){
   c.save();c.translate(x,z);c.rotate(angle);c.scale(w,d);
   const shade=c.createRadialGradient(0,0,0,0,0,1.22);
   shade.addColorStop(0,'#217c657a');shade.addColorStop(.62,'#45a56747');shade.addColorStop(1,'#6fbc6700');
   oval(0,0,1.22,1.22,shade);c.restore()
 }
 for(let [x,y,rx,ry] of [[543,202,52,28],[856,590,26,13]]){
  for(let [t,col] of [[7,'#62ac72'],[4,'#ffefb8'],[0,'#5ee1d1'],[-4,'#32bccc']])oval(x,y,rx+t,ry+t,col,-.65);
  for(let j=-1;j<=1;j++)line([[x-9+5*j,y+5*j],[x+8+3*j,y+5*j]],'#dcfff5a3',1.8);
 }
 for(let [x,y,w,d] of pads){
  // Keep the reserve for trees and traffic, without a visitor-plaza halo.
  if(x===238&&y===557)continue;
  if(x===farmX||x===1009)continue;
  // Feather the plaza foundations instead of laying down opaque oval pads.
  c.save();c.translate(x,y);c.scale(w,d);
  const q=c.createRadialGradient(0,0,0,0,0,1.15);
  if(x===509){
    q.addColorStop(0,'#99c962');q.addColorStop(.68,'#a4d67096');q.addColorStop(1,'#9ecf6800')
  }else{
    q.addColorStop(0,'#ffe7bb');q.addColorStop(.57,'#ffecc3ed');q.addColorStop(.74,'#ffeda79c');q.addColorStop(1,'#edf09100')
  }
  oval(0,0,1.15,1.15,q);c.restore()
 }
 // Ground-level silhouettes support the approaches when close-up views
 // temporarily cull a foreground gate or square.
 const axis=window.ShipSurface.axis;
 oval(699+42*sin(axis),879+42*cos(axis),65.8,39.8,'#d69077',-axis);
 oval(699+42*sin(axis),879+42*cos(axis),63,38,'#ffdfb1',-axis);
 oval(879.75,1037.3,40.8,20.8,'#c48564',-PI/5-.09);
 oval(879.75,1037.3,39,20,'#f7c99a',-PI/5-.09);
 for(const p of walks)line(p,'#fff2c7',walkWidth);
 const spine=[[851,1020],[812,1007],[781,975],[731,924],[699,879],[660,834]];
 line(spine,'#ecb486',23);line(spine,'#ffdfb4',19);line(spine,'#fff6ce',12);
 line([[832,947],[875,949]],'#ffebbc',23);
 // Make all pavement outlines a single layer. The approaches share
 // pigment with the avenue at their joins and warm gradually uphill.
 const sand='#f8d297',way='#f0bd89',coast='#edbd89';
 function fade(path,start,end){
   const [x,z]=path[0],[u,v]=path.at(-1),g=c.createLinearGradient(x,z,u,v);
   g.addColorStop(0,start);g.addColorStop(.25,end);return g
 }
 // Ease the avenue into the narrower uphill fork without a round cap
 // protruding at the width change. Reuse its first few curve samples.
 const throat=lane(hills).samples.filter(p=>p[2]<24);
 function flare(ink,edge){
   const sides=[[],[]];
   for(let i=0;i<throat.length;i++){
     const [x,z,d]=throat[i],[u,v]=throat[max(0,i-1)],[a,b]=throat[min(i+1,throat.length-1)];
     const w=widths.get(hills)+(widths.get(cambrian)-widths.get(hills))*max(0,1-d/20);
     const k=(w+edge)*.5/hypot(a-u,b-v);
     sides[0].push([x+(b-v)*k,z-(a-u)*k]);
     sides[1].push([x-(b-v)*k,z+(a-u)*k])
   }
   c.beginPath();for(const pt of sides[0].concat(sides[1].reverse()))c.lineTo(...pt);
   c.closePath();c.fillStyle=ink;c.fill()
 }
 for(let t=0;t<3;t++)road.forEach((p,i)=>{
   const w=roadWidth(i),edge=w<6?1.75:2.6;
   let ink=t?'#fff7d5':'#5188586a';
   if(t===2){
     ink=i<3?coast:i===3?way:sand;
     if(p===museum)ink=fade(p,way,'#f3c48e');
     if(p===hills)ink=fade(p,way,sand);
     if([garage,visitor,petsLot,baoliGate,baoliSouth,lowerPlaza].includes(p))ink=fade(reversed(p),way,sand);
     if(p===estate){
       const gradient=c.createLinearGradient(580,884,624,864);
       gradient.addColorStop(.32,'#e1bc9b');gradient.addColorStop(.82,sand);ink=gradient
     }
   }
   const padding=t===0?2*edge:t===1?edge:0;
   if(p===hills)flare(ink,padding);
   line(p,ink,w+padding)
 });
 for(const seg of [shoreA,shoreB,shoreC]){
   line(seg,coast,23);c.setLineDash([10,8]);line(seg,'#fffdef',1.9);c.setLineDash([])
 }
 // The entry court and flower bed remain visible when the hotel fades.
 // Radius and direction match the hotel arrival model.
 oval(565.73,891.33,27.6,18.84,'#fff7d5',.907);
 oval(565.73,891.33,26.8,18.04,'#e1bc9b',.907);
 const lip=estate.slice(-2);
 line(lip,'#e1bc9b',5.4);
 oval(566.68,890.59,16.32,8.9,'#fff4cc',.907);
 oval(566.68,890.59,15.6,8.38,'#73bb58',.907);
 for(let i=0;i<14;i++){
   const a=tau*i/14,b=12.5*cos(a),d=5*sin(a);
   oval(566.68+b*cos(.907)-d*sin(.907),890.59+b*sin(.907)+d*cos(.907),2.4,2,i%4?'#50a05b':'#ffc266')
 }
 line(cambrian,way,18);
 c.setLineDash([7,9]);line(cambrian,'#fff3d8',1.38);c.setLineDash([]);
 // Orient each crossing along its local road tangent.
 for(const [path,u,v] of [[cambrian,700,748],[cambrian,779,681],[cambrian,974,1030],[shoreB,871,1157],[shoreA,307,1155]]){
   const [x,z]=join(path,u,v),w=path===cambrian?17:22;
   const {samples}=lane(path);
   const j=samples.findIndex(([a,b])=>x===a&&z===b);
   const [a,b]=samples[j-1],[d,e]=samples[j+1];
   c.save();c.translate(x,z);c.rotate(Math.atan2(e-b,d-a));
   c.fillStyle=path===cambrian?way:coast;c.fillRect(-5.3,-w/2,10.6,w);
   c.fillStyle='#fffbe4';for(let i=-3;i<=3;i++)c.fillRect(-4.5,i*w/7-w/22,9,w/11);
   c.restore()
 }
 // The shore is drawn once, with matching normals for umbrellas and jetties.
 const water=[];
 for(let x=-340;x<=1980;x+=4)water.push([x,surf(x)]);
 line(water,'#efbe76',56);line(water,'#ffde88',52);line(water,'#fff0b0',38);
 // Fine wash marks and dry sand freckles. Keep them tied to the shoreline
 // curve, without extra geometry or changing the offshore ripple seed.
 const offshoreSeed=seed;
 for(let i=0;i<970;i++){
   const x=r(-140,1730);
   oval(x,surf(x)-r(7,21),r(.6,2.6),r(.25,.72),i%3?'#fffce4bb':'#efaf5880',-.3)
 }
 for(let x=-165;x<1820;x+=r(15,37)){
   const y=surf(x)-r(3.5,7.5);
   line([[x,y],[x+8,y-1],[x+17,y+surf(x+17)-surf(x)]],'#ffd592be',1.6)
 }
 seed=offshoreSeed;
 c.beginPath();for(let q of water)c.lineTo(...q);
 c.lineTo(1980,2010);c.lineTo(-340,2010);c.closePath();
 let lake=c.createLinearGradient(0,1210,0,1610);
 for(const [v,k] of [[0,'#78eadf'],[.23,'#39d5d4'],[.51,'#25b4e4'],[1,'#3281d6']])lake.addColorStop(v,k);
 c.fillStyle=lake;c.fill();c.save();c.clip();
 line(water,'#6ce6de8a',110);line(water,'#b5fbd769',53);line(water,'#c8fff2',23);line(water,'#fffef4',6);
 c.setLineDash([3,13,18,9]);line(water,'#ffffef',12);c.setLineDash([]);
 for(let i=0;i<3200;i++)oval(r(-308,1882),r(1160,1790),r(2,17),r(.4,1.54),one(['#fffcdfbd','#8ffcfa7a','#2281e439','#b7ffeeae']),-.093);
 for(const x of docks){
   const a=pierAngle(x),z=surf(x);
   for(let k=1;k<4;k++){
     c.beginPath();c.ellipse(x+59*sin(a),z+59*cos(a),19+k*5,9+k*3,-a,.19,PI-.22);
     c.lineWidth=1.1;c.strokeStyle='#dbfff6b0';c.stroke()
   }
 }
 c.restore();
 return can
};
window.buildGrounds=function(K){
 seed=2292;
 const {T,box,mesh,cyl,beam,face}=K;
 const [x0,z0]=window.SURVEY.project([0,0]),g=K.group(K.g,x0,0,z0);g.scale.setScalar(window.SURVEY.unit);
 const greens=['#15887b','#269661','#5fb149','#72c65f','#95ce50','#bade56','#f4ec75'];
 const index=()=>one([0,1,1,2,3]);
 const rock=(s,x,y,z,w,h,d)=>{
   const m=mesh(g,s,new T.IcosahedronGeometry(1,0),x,y,z);m.scale.set(w,h,d);m.rotation.y=r(tau);return m
 };
 const bins=new Map();
 function tri(col,...vs){if(!bins.has(col))bins.set(col,[]);bins.get(col).push(...vs.flat())}
 function hill(x,z,w,d,h){
   const n=z>0?23:14,a=r(5);
   let at=(i,k)=>{
    let t=i*tau/n,f=1+.09*sin(t*3+a)+.06*cos(t*5+2.7);
    return [x+w*(cos(t)*k*f+.16*(1-k)), -3+h*max(0,1-k*k)*(1+.075*sin(3*t+a)*k),z+d*sin(t)*k*f]
   };
   const palette=['#369178','#5dae67','#77bd63','#91ce6b','#a8d76e','#c8e573'];
   const l=z>0?[0,.24,.48,.71,.88,1]:[0,.34,.66,1];
   for(let i=0;i<n;i++)for(let j=0;j<l.length-1;j++){
    const u=at(i,l[j]),v=at(i+1,l[j]),p=at(i,l[j+1]),q=at(i+1,l[j+1]);
    const k=max(0,min(4,floor(2.88-1.14*cos(i*tau/n)-l[j]*.62+r(-.38,.51))));
    if(z>0){slopes.push([q,p,u]);if(j)slopes.push([u,v,q])}
    if(j)tri(palette[k],u,v,q);
    tri(palette[k+(i%3===0?1:0)],q,p,u)
   }
 }
 function tree(x,z,h,type){
   const n=index(),a=h*.29;
   if(type===1){
    const lean=sin(x*.743+z*.56)*h*.132;
    for(let i=0;i<3;i++){
      const u=i/3,v=(i+1)/3;
      beam(g,i===0?'#a16741':'#ae8252',x+lean*u*u,.73*u*h,z,x+lean*v*v,.73*v*h,z,h*(.047-.01*i),5)
    }
    for(let j=0;j<11;j++){
      const t=j*2.399+x,A=.34+.079*sin(t*4.38),droop=.03+.12*sin(j*.63);
      const branch=(l,b)=>[x+lean+h*(l*A*cos(t)-b*sin(t)),h*(.73+.189*sin(PI*l)+l*droop-.081*l*l-.46*abs(b)),z+h*(l*A*sin(t)+b*cos(t))];
      for(const k of [-1,1]){
        const c=k<0?'#197861':j%2?'#69b844':'#40a65a',B=.063*k;
        const o=branch(0,0),a=branch(.41,0),b=branch(.41,B),tip=branch(1,0);
        tri(c,o,a,b,b,a,tip)
      }
    }
    return
   }
   cyl(g,'#845f45',x,h*.26,z,h*.036,h*.055,h*.52,5);
   if(type===0){
     cyl(g,greens[n],x,.54*h,z,.13*h,.2*h,.47*h,6);
     cyl(g,greens[n+1],x,.8*h,z,.003,.172*h,.52*h,6)
   }else{
     rock(greens[n],x,h*.61,z,a,h*.34,a);
     rock(greens[n+2],x-a*.46,h*.76,z+a*.05,a*.92,h*.25,a*.86);
     if(type===3)rock(greens[n+1],x+a*.65,h*.63,z+a*.15,a*.83,h*.25,a*.93)
   }
 }
 const lots=Object.values(WinterScene.lots);
 function taken(x,z){
  if(lots.some(([u,v])=>hypot(x-u,z-v)<43))return true;
  if(pads.some(([a,b,w,d])=>abs(x-a)<w&&abs(z-b)<d))return true;
  if((x<665&&x>323&&z>610&&z<799)||(x>610&&x<949&&z>805&&z<1158)||(x>1160&&z<390)||(x>250&&x<615&&z>150&&z<245))return true;
  if((z<305&&x>875&&x<1130)||(abs(x-375)<35&&abs(z-880)<52)||(abs(x-640)<39&&abs(z-369)<50))return true;
  if(z>1053&&z<1141&&[[218,298],[325,451],[521,649],[965,1126]].some(([a,b])=>x>a&&x<b))return true;
  if((abs(z-1046)<15&&x>402&&x<443)||(abs(z-358)<13&&abs(x-1055)<13)||(abs(x-675)<13&&abs(z-455)<13))return true;
  return onPath(x,z,10)
 }
 // Flat-shaded crowns and open triangular trunks in the garden buffer.
 // One ring for shrubs, two tiers for pine, a sloping crown for broadleaf.
 const canopy=['#187469','#268866','#4b9d5b','#70b952','#9ccc55','#bdd958'];
 function sapling(x,y,z,h,kind,pig){
   const angle=r(tau),radius=h*(kind===0?.27:kind===1?.38:.97);
   function ring(n,e,w){
     const t=angle+n*tau/5;
     return [x+radius*w*cos(t),y+h*e,z+radius*w*sin(t)]
   }
   if(kind!==2){
     const post=(i,t)=>[x+.052*h*cos(i*tau/3),y+h*t,z+.052*h*sin(i*tau/3)];
     for(let j=0;j<3;j++)tri('#815744',post(j,-.12),post(j,.58),post(j+1,.58),post(j+1,.58),post(j+1,-.12),post(j,-.12))
   }
   for(let i=0;i<5;i++){
     if(kind===0){
       for(let l=0;l<2;l++){
         const a=ring(i,.24+l*.25,1-.27*l),b=ring(i+1,.24+l*.25,1-.27*l);
         tri(canopy[pig+l],a,[x,y+h*(.81+.19*l),z],b,b,[x,y+h*(.21+l*.25),z],a)
       }
     }else{
       const side=k=>ring(k,(kind===1?.59:.18)+.095*cos(k*tau/5),1+.13*sin(k*2*tau/5));
       const a=side(i),b=side(i+1);
       tri(canopy[pig+1],a,[x-.19*radius,y+h,z],b);
       tri(canopy[pig],b,[x,y+h*(kind===1?.28:-.26),z],a)
     }
   }
 }
 const slopes=[];
 for(let i=0;i<9;i++)hill(-51+i*189,r(-248,-215),r(122,210),r(92,134),r(33,69));
 const foothills=[[795,168,96,76,31],[159,239,154,108,49],[1205,211,71,127,32],[1374,562,192,157,64],[1355,814,83,89,39],[1207,953,64,80,17],[-68,304,100,178,57],[95,190,105,75,54]];
 for(const item of foothills)hill(...item);
 // Take the exact height of a random point on a hill triangle. Keeping
 // roots inside the tessellated surface avoids floating trees on the ridges.
 seed=7828;
 const planted=[];
 function plant(x,y,z,h,k,tone){
   if(y<0||taken(x,z)||planted.some(([a,b,w])=>(x-a)**2+(z-b)**2<(w+h*.32)**2))return;
   planted.push([x,z,h*.32]);
   sapling(x,y,z,h,k,tone)
 }
 // Populate the visible surface only. A shared slope can have two heights
 // where ridges overlap, so plant at the upper triangle, not the last one.
 const faces=slopes.map(([a,b,c])=>{
   const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2];
   return {a,b,c,u,v,s,t,det:u*t-s*v}
 });
 function summitAt(x,z){
   let y=-3;
   for(const {a,b,c,u,v,s,t,det} of faces){
     const dx=x-a[0],dz=z-a[2];
     if(abs(dx)>abs(u)+abs(s)||abs(dz)>abs(v)+abs(t)||abs(det)<1e-5)continue;
     const m=(dx*t-dz*s)/det,n=(dz*u-dx*v)/det;
     if(m>=0&&n>=0&&m+n<=1)y=max(y,a[1]+m*(b[1]-a[1])+n*(c[1]-a[1]))
   }
   return y
 }
 for(const [cx,cz,w,d] of foothills){
   const count=Math.ceil(w*d/1340);
   for(let j=0;j<count;j++){
     const angle=tau*(j*.381966+r(-.043,.043)),l=r(.24,.88);
     const x=cx+w*(.08+l*cos(angle)),z=cz+d*l*sin(angle);
     for(let i=0;i<6;i++){
       const t=i*2.39+angle,u=x+i*4.1*cos(t),v=z+i*3.6*sin(t);
       if(u< -20||u>1540||v<15||v>1030)continue;
       const y=summitAt(u,v);
       if(y<1.2||y>cz*.3)continue;
       const h=i>3?r(5.1,8.6):r(13,25)*(1.02-i*.086);
       plant(u,y,v,h,i>3?2:r()>.3?0:1,floor(r(2.8)))
     }
   }
 }
 seed=46321;
 for(const [x,z,w,d,angle,count] of groves){
   const local=z>1000||x>310&&x<1180&&z>255;
   for(let i=0;i<count*2;i++){
     const t=r(tau),k=Math.sqrt(r()),u=w*k*cos(t),v=d*k*sin(t);
     const X=x+u*cos(angle)-v*sin(angle),Z=z+u*sin(angle)+v*cos(angle);
     const shrub=i>=count,h=shrub?r(3,6):(local?15:25)*(1-.36*k)*r(.73,1.24);
     if(summitAt(X,Z)>0)continue;
     plant(X,0,Z,h,shrub?2:((r()<.67||local)?1:0),min(4,floor(r(2.2)+1.9*k)))
   }
 }
 // Leave generous sightlines between the woodland and the promenade.
 for(let i=0;i<124;i++){
   const x=r(20,1390),z=r(104,1060);
   if(foothills.some(([a,b,W,D])=>((x-a)/W)**2+((z-b)/D)**2<1.18))continue;
   plant(x,0,z,r(10,20),r()<.55?0:1,floor(r(4)))
 }
 seed=3391;
 window.buildSeaside(K,g,surf);
 for(const [x,z] of [[363,420],[463,413],[466,559],[610,573],[606,536],[408,845],[609,945],[952,983],[924,961],[892,539],[890,566],[907,553],[630,595],[757,664],[759,633],[788,594],[947,617],[715,864],[943,865],[954,805],[929,797],[950,699],[651,1017],[658,986],[712,1120],[704,1073],[652,1110],[899,1117],[916,1106],[999,447],[997,473],[1017,465],[948,387],[960,355],[137,609],[175,648],[304,660],[373,622],[781,490],[792,493],[815,572],[954,784],[947,748]])if(!onPath(x,z,3))tree(x,z,r(15,22),1);
 // Loose arcs of flowering ground cover, kept below the architecture.
 const petals=['#ff916d','#ef7d80','#ffdc63','#fff6c4','#ef8aaa'];
 for(const [x,z,t] of [[301,540,-.2],[280,673,.43],[379,904,1.1],
   [380,963,.4],[471,1060,.1],[528,1063,.2],[632,955,-1.1],[662,1002,-.4],
   [688,1102,.85],[788,1110,-.34],[883,1109,-.72],[966,886,1.04],
   [973,788,1.42],[961,750,1.5],[938,654,-.25],[906,599,-.5],[899,547,.88],
   [793,573,1.36],[774,481,-.21],[857,456,.38],[632,424,-.18],[695,412,.54],
   [570,355,-.98],[536,382,-1.21],[311,489,-.3],[260,424,-.6],[868,259,.74],
   [1046,382,.13],[1050,1005,-.82],[1108,1052,-.35],[501,1138,.28]]){
   const bloom=one(petals);
   for(let k=-3;k<=3;k++){
     const a=x+4*k*cos(t)-.51*k*k*sin(t),b=z+4*k*sin(t)+.51*k*k*cos(t);
     if(onPath(a,b,6)||lots.some(([u,v])=>hypot(a-u,b-v)<38)||pads.some(([u,v,w,d])=>abs(u-a)<w&&abs(v-b)<d))continue;
     const h=r(2.3,3.2);
     sapling(a,0,b,h,2,k%2?2:3);
     if(k%3)tri(bloom,[a-1.6,h-.8,b],[a,h+.81,b+.4],[a+1.4,h-.8,b],[a-1.6,h-.8,b],[a,h,b+1.4],[a+1.4,h-.8,b])
   }
 }
 // Garden groups along the green edges of the hotel and museum.
 for(const [x,z,h] of [[390,911,29],[399,954,18],[410,972,15],[553,1002,30],[587,990,21],[621,945,26],[626,919,24],[883,175,18],[873,186,22],[992,147,21],[1078,155,15],[1029,164,12],[884,275,17],[874,264,13],[791,556,24],[817,579,19],[877,554,16],[900,513,25]]){
   if(onPath(x,z,5))continue;
   tree(x,z,h,h%3===0?1:2);
   rock('#73b853',x+5,2,z-3,5,3,5)
 }
 // Small staggered borders: the median remains low and the hotel door
 // stays clear when looking through the gateway from the path.
 seed=801;
 for(const [x,z,h,angle] of [
   [408,575,8,-1.42],[411,542,12,-1.46],[421,510,9,-1.09],[438,481,7,-.85],
   [468,451,9,-.84],[500,420,15,-.67],[538,374,10,-1.1],
   [358,808,13,.21],[386,818,8,.13],[440,822,10,.12],[476,842,7,.04],
   [568,846,8,.36],[603,876,7,-.24],[632,878,11,-.14],[656,884,9,-.17],
   [596,1010,13,-.95],[628,971,8,-1.06],[657,931,10,-1.2],
   [706,795,9,.87],[733,814,11,.41],[764,824,9,.37],
   [911,1053,9,-.3],[940,1042,7,-.21],[938,1016,11,-.08],
   [985,452,10,-.95],[956,464,8,-.41],[897,480,12,-.23],
   [708,778,10,.85],[879,775,10,-.27],[889,821,10,-.45],[837,778,8,.12],
   [423,873,12,-.45],[392,894,14,-.72],[597,971,11,-.87],
   [558,632,11,.33],[611,554,13,1.1],[448,552,13,.96],[397,414,9,.43]
 ]){
   if(!onPath(x,z,4)&&h>8)tree(x,z,h,1);
   const petal=one(petals);
   for(let i=-2;i<=2;i++){
     const x0=x+i*4.25*cos(angle)+r(-1,1),z0=z+i*4.25*sin(angle)+r(-1.8,1.8);
     if(onPath(x0,z0,3.3))continue;
     const H=r(1.7,3.5);
     sapling(x0,0,z0,H,2,i%2?2:3);
     if(i%2)tri(petal,[x0-1.35,H-.82,z0],[x0,H+.52,z0],[x0+1.35,H-.82,z0],[x0-1.13,H-.75,z0],[x0,H,z0+1.2],[x0+1.13,H-.75,z0])
   }
 }
 // Timber jetties, illuminated bollards and stairs.
 seed=516;
 for(const x of docks){
   const p=K.group(g,x,0,surf(x));p.rotation.y=pierAngle(x);
   for(let k=0;k<29;k++)box(p,k%2?'#db9460':'#ecac68',0,1.48,k*3-28,13,.95,2.82);
   const strip=[];
   for(let s of [-1,1])for(let k=0;k<6;k++){
    cyl(p,'#905e45',s*6.5,2.05,k*16-25,1,1,4.8,6);
    cyl(p,'#fff4a9',s*6.5,4.64,k*16-25,1.1,1.1,.69,6);
    if(k===5)continue;
    // A slack rope between each pair of posts. One ribbon per span.
    const rope=(u,y)=>[s*6.5,4.12+y-3.83*u*(1-u),k*16-25+16*u];
    for(let n=0;n<4;n++){
      const a=n/4,b=(n+1)/4;
      strip.push(...rope(a,0),...rope(a,.41),...rope(b,.41),...rope(b,.41),...rope(b,0),...rope(a,0))
    }
   }
   const ribbon=new T.BufferGeometry();
   ribbon.setAttribute('position',new T.Float32BufferAttribute(strip,3));
   mesh(p,'#f2d39f',ribbon)
   for(const side of [-1,1]){
     box(p,'#91593f',side*16.45,3.8,56,1.38,6.34,1.38);
     box(p,'#fff4a9',side*16.45,7.6,56,1.87,2,1.87);
     box(p,'#23585e',side*16.45,8.78,56,2.29,.44,2.29);
   }
   box(p,'#b4744e',0,1.12,59,37,1.5,10);
   for(let k=0;k<3;k++)box(p,'#e6ae74',0,2.05,56+k*3,37,.38,2.87);
 }
 // Striped shades and paired reclining chairs on the sand.
 for(const [i,x] of [95,163,192,251,365,400,482,574,603,712,778,814,954,987,1068,1162,1240,1272].entries()){
   const z=surf(x)-r(13,18);
   if(onPath(x,z,11))continue;
   const col=['#159fbd','#ff613a','#ffad14','#ff6c50','#20a8ba'][i%5];
   cyl(g,'#bd744d',x,5.4,z,.45,.55,10.8,6);
   for(let j=0;j<10;j++){
     const pt=(i,Y)=>[x+10*sin(i*.2*PI),Y,z+10*cos(i*.2*PI)];
     const c=j%2?col:'#fff9dc',l=pt(j,9),m=pt(j+1,9);
     tri(c,[x,13,z],l,m,l,m,pt(j+.5,7.68))
   }
   for(let d of [-1,1]){
    box(g,'#e69850',x+5*d,1,z+6,4.8,1.42,10);
    box(g,'#fffbe0',x+5*d,1.81,z+7.6,4.86,.89,7.9);
    box(g,'#fffbe0',x+5*d,2.87,z+2.29,4.86,.86,4.85).rotation.x=.58;
    box(g,col,x+5*d,2.31,z+8,4.16,.15,2.77)
   }
 }
 for(let x=45;x<1375;x+=r(35,65)){
   if(docks.some(d=>abs(x-d)<18))continue;
   const z=surf(x)-r(30,38);
   if(onPath(x,z,9))continue;
   tree(x,z,r(30,44),1);
   if(r()<.32&&!onPath(x+13,z+3,7))tree(x+13,z+3,r(17,25),1)
 }
 function makeCar(col){
   const car=K.group(g);
   cyl(car,'#b38e7e',.3,.02,-.48,9.8,9.8,.09,10).scale.z=.52;
   box(car,col,0,3.2,0,17.5,3.96,8.2);
   box(car,'#245478',-.87,6.67,0,12.1,3.43,7.58);
   box(car,'#fffce7',-.87,8.6,0,12.51,.78,8.03);
   box(car,'#f2f6dc',8.8,2,0,.59,.85,8.23);
   for(let d of [-1,1]){
    box(car,col,-1,6.9,3.84*d,.76,3.54,.4);
    box(car,'#fff4a9',8.86,3.7,2.9*d,.56,1.29,1.89);
    box(car,'#fe473a',-8.87,3.7,2.85*d,.61,1.3,1.67);
    for(let u of [-5.76,5.76]){
     for(let [color,rad,v] of [['#2c3b57',1.92,3.95],['#fff0da',.98,4.65]])
      cyl(car,color,u,1.94,v*d,rad,rad,1.08,8).rotation.x=PI/2
    }
   }
   return car
 }
 WinterScene.parking(K,g,makeCar);
 // Vehicles use exactly the same curves as the road paint. At a junction
 // sample the tangent across both segments to round the steering transition.
 function carOn(route,sign,start,tint,offset,k,closed=true){
   const car=makeCar(tint),{samples,length}=route;
   car.scale.setScalar(k);car.name=closed?'园区接驳车':'湖滨小汽车';
   function at(s){
    let d=(s%length+length)%length,lo=0,hi=samples.length-1;
    while(hi>lo+1){let m=(hi+lo)>>1;if(samples[m][2]<d)lo=m;else hi=m}
    const [x,z,a]=samples[lo],[X,Z,b]=samples[hi],f=(d-a)/(b-a||1);
    return [x+(X-x)*f,z+(Z-z)*f]
   }
   function drive(t){
    const d=(start+sign*t*.071/tau)*length;
    const [x,z]=at(d),[l,b]=at(d-7),[r,e]=at(d+7),a=Math.atan2(e-b,r-l);
    car.position.set(x-sign*offset*sin(a),0,z+sign*offset*cos(a));
    car.rotation.y=(sign<0?PI:0)-a;
    car.visible=closed||x>-120&&x<1720
   }
   drive(0);K.animate(car,drive)
 }
 // The two fleets reverse their shared shore segment and turn outside the frame.
 for(const [sign,start,tint] of [[1,.14,'#ff6750'],[-1,.37,'#009b9e'],[1,.5,'#fda321'],[-1,.66,'#367bb2'],[1,.815,'#ff6044'],[-1,.95,'#ffbb32']])
   carOn(waterfront,sign,start,tint,5.6,1,false);
 for(const [sign,start,tint] of [[1,.08,'#f5a01e'],[-1,.22,'#1484bd'],[1,.42,'#ea6043'],[-1,.565,'#16aa97'],[1,.76,'#f66655'],[-1,.93,'#2684b4']])
   carOn(loop,sign,start,tint,3.52,.64,false);
 for(let [col,pts] of bins){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();mesh(g,col,geo)
 }
}
})();
