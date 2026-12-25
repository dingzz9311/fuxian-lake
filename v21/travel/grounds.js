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
const east=[912,1146],west=[686,1190],bridge=[110,572],fork=[342,809],entrance=[643,855],back=[668,785],junction=[935,466],summit=[541,292],bend=[782,676],ridge=[638,313],hotelJ=[471,451];
const shoreA=[[-248,822],[12,1067],[218,1146],[386,1163],[550,1185],west],
 shoreB=[west,[790,1180],[858,1156],east],shoreC=[east,[996,1134],[1102,1160],[1273,1149],[1470,1062],[1730,1043],[1890,962]];
const museum=[junction,[922,419],[929,365],[956,326],[1005,318],[1061,318],[1083,303]],
 cambrian=[east,[960,1061],[992,973],[988,876],[957,849],[903,831],[802,855],[719,843],[688,831],[674,814],back,[653,754],[701,750],[752,728],bend,[822,651],[895,627],[935,582],[941,521],junction],
 hills=[junction,[876,425],[806,435],[748,413],[696,379],[656,322],ridge],
 // Approach loops behind the dolphin hall to meet the hotel road. No spur north.
 dolphin=[bridge,[235,477],[306,432],[301,356],[342,305],[413,246],[474,256],summit],
 hotel=[summit,[521,353],[493,408],hotelJ],
 turnIn=[hotelJ,[424,479],[400,524],[401,600],[412,608],[421,593],[436,504],[473,460],[510,439]],
 ridgeDrive=[hotelJ,[510,439],[564,429],[604,344],ridge],
 approach=[[-248,799],[-80,696],bridge],
 gateway=[bridge,[176,626],[283,625],[332,652],[330,751],fork],
 alongShip=[fork,[444,818],[535,823],[577,828],[611,848],entrance],
 baoliWest=[fork,[337,876],[345,942],[386,989],[474,1040],[546,1042],[584,1045]],
 baoliEast=[[584,1045],[623,1000],[652,955],[680,927]],
 baoliSouth=[[584,1045],[643,1057],[695,1144],[758,1157],[821,1131],[847,1106],[903,1083],[936,1050],lane(cambrian).samples.reduce((a,b)=>abs(b[1]-1036)<abs(a[1]-1036)?b:a).slice(0,2)],
 baoliGate=[entrance,[666,851],[688,831]],
 estate=[entrance,[619,874],[579,882]],
 visitor=[[888,496],[911,494],[941,522]];
const road=[shoreA,shoreB,shoreC,cambrian,museum,hills,dolphin,hotel,approach,gateway,alongShip,baoliWest,baoliEast,baoliSouth,baoliGate,estate,visitor,turnIn,ridgeDrive,
 [[956,949],[981,949],[990,951]],[[796,642],[806,660]],[[345,447],[316,442],[292,435]]];
// Join only through segments, leaving the farm and residences pedestrian only.
const [farmX,farmZ]=window.SURVEY.plots.farm;
// The approach skirts the villas. It enters between the botanical garden
// and the play area, along the edge at the top of the April aerial.
const farmAccess=[[farmX+16,farmZ-49],[farmX+21,farmZ-65],[farmX-9,farmZ-69],[farmX-65,farmZ-77],[farmX-119,farmZ-66],lane(cambrian).samples.reduce((a,b)=>hypot(b[0]-902,b[1]-622)<hypot(a[0]-902,a[1]-622)?b:a).slice(0,2)];
const walks=[
 [[295,430],[343,399],[366,359]],
 [[765,673],[779,679]],[[822,680],[804,663]],[[699,732],[700,748]],
 [[959,439],[988,424]],[[959,439],[926,431]],
 [[971,588],[949,576],[932,569]],farmAccess,
 [[508,444],[511,455],[514,471]],[[883,1048],[893,1063],[904,1077]],

 ...docks.map(x=>[[x+8,x===302?1156:1153],[x-14,surf(x)-56],[x-27*sin(pierAngle(x)),surf(x)-27*cos(pierAngle(x))]])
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
const roadWidth=i=>i<3?23:i===3?18:[9,11,13].includes(i)?5.5:[5,6,7,10,18].includes(i)?16.6:i<10?13:10;
const corridors=road.concat(walks).map((path,i)=>{
 const width=i<road.length?roadWidth(i):8;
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
function trip(...parts){
 const samples=[];let length=0;
 for(const pts of parts){
   const segment=lane(pts);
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
const waterfront=trip(shoreA,shoreB,shoreC);
const loop=trip(reversed(shoreC),cambrian,hills,reversed(ridgeDrive),reversed(hotel),reversed(dolphin),reversed(approach));
const lights=[];
for(const [i,path] of road.entries()){
 const {samples}=lane(path);let next=8;
 for(let j=1;j<samples.length;j++){
   const [x,z,d]=samples[j];if(d<next)continue;
   const [u,v]=samples[j-1],r=(i<3?12:i===3?9:7)/hypot(x-u,z-v);
   if(!Number.isFinite(r))continue;
   lights.push(window.SURVEY.project([x+(z-v)*r,z-(x-u)*r]));
   next=d+(i<4?19:24)
 }
}
const farmLights=lane(farmAccess).samples.filter((p,i)=>i%7===3).map(([x,z])=>window.SURVEY.project([x+2.4,z-3.2]));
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
  if(x===509){
    oval(x,y,104,90,'#9ecf68');oval(x-33,y+27,74,53,'#a4d670',.29);continue
  }
  const q=c.createRadialGradient(x,y,0,x,y,w*1.12);
  q.addColorStop(0,'#ffebb4');q.addColorStop(.64,'#ffefc3cf');q.addColorStop(.96,'#edf09118');q.addColorStop(1,'#b3d97600');
  oval(x,y,w*1.14,d*1.21,q);oval(x,y,w*.84,d*.79,'#ffedc49e')
 }
 c.fillStyle='#ffe4b5';c.beginPath();c.roundRect(351,650,294,146,27);c.fill();
 for(let i=0;i<8;i++)line([[361,665+i*16],[630,665+i*16]],'#fff0c7',2);
 for(let p of walks)line(p,'#fff2bd',8);
 const spine=[[851,1020],[812,1007],[781,975],[731,924],[699,879],[650,817],[618,786]];
 line(spine,'#ecb486',25);line(spine,'#ffdfb4',18);line(spine,'#fff6ce',3.3);
 line([[832,947],[875,949]],'#ffebbc',23);
 for(let t=0;t<3;t++)road.forEach((p,i)=>{
  const w=roadWidth(i);
  line(p,['#70b36599','#fff7d5',i<3?'#edbd89':i<5?'#f3c48e':'#f8d297'][t],w+(w<6?[3.2,1.9,0]:[8,4,0])[t])
 });
 // Paint the avenue again to make its lane markings cross the intersections.
 for(const seg of [shoreA,shoreB,shoreC]){
   line(seg,'#edbd89',23);c.setLineDash([10,8]);line(seg,'#fffdef',1.9);c.setLineDash([]);
 }
 line(cambrian,'#f0bb84',17);
 c.setLineDash([7,9]);line(cambrian,'#fff3d8',1.38);c.setLineDash([]);
 // Short crossing stripes on either side of the plaza approaches.
 for(const [x,z,t,w] of [[700,748,-.29,17],[776,683,-.79,17],[871,1157,-.27,22],[307,1155,.11,22]]){
   c.save();c.translate(x,z);c.rotate(t);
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
 for(const [x,z] of [[363,420],[474,421],[466,559],[610,573],[606,536],[408,839],[609,945],[952,983],[924,961],[892,539],[890,566],[907,553],[630,595],[757,664],[759,633],[788,594],[947,617],[715,864],[943,865],[954,805],[929,797],[950,699],[651,1017],[658,986],[712,1120],[704,1073],[652,1110],[899,1117],[916,1106],[977,461],[997,473],[1017,465],[948,387],[960,355],[137,609],[175,648],[305,649],[373,622],[781,490],[792,493],[815,572],[954,784],[947,748]])tree(x,z,r(15,22),1);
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
   tree(x,z,h,h%3===0?1:2);
   rock('#73b853',x+5,2,z-3,5,3,5)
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
   carOn(loop,sign,start,tint,4.13,.64,false);
 for(let [col,pts] of bins){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();mesh(g,col,geo)
 }
}
})();
