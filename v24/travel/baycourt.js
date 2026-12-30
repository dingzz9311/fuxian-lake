// The exit, stairs, reflecting basin and garden all share the right wing's normal.
// +Z is out of the building. The pool is a separate, lower court on the east.
(()=>{
'use strict';
const {cos,sin,PI,atan2}=Math;
const wall=[8,-18,41,20], [x1,z1,x2,z2]=wall, a=atan2(z2-z1,x2-x1);
const cx=(x1+x2)/2,cz=(z1+z2)/2, waterZ=33.5, poolX=33,poolZ=64;
const {atlas,scale,yaw}=window.SURVEY,heading=yaw.baoli*PI/180;
function view(key,label,x,z,y,angle,tilt,distance,span,depth){
 const at=[atlas.baoli[0]+scale.baoli*(x*cos(heading)+z*sin(heading)),y,
           atlas.baoli[1]+scale.baoli*(-x*sin(heading)+z*cos(heading))];
 return {key,label,at,yaw:yaw.baoli+angle,tilt,distance,span,depth}
}
window.BAY={wall,views:[
 view('court','庭院全景',cx-42*sin(a),cz+42*cos(a),6,-a*180/PI,33,248,142,109),
 view('axis','水景中轴',cx-34*sin(a),cz+34*cos(a),5,-a*180/PI,22,105,55,53),
 view('garden','山茶花园',-34,12,3,6,36,121,71,58),
 view('pavilion','宝麗阁',cx-70*sin(a),cz+70*cos(a),4.62,180-a*180/PI,5.5,50,44,42),
 view('pool','AQUA 泳池',cx+poolX*cos(a)-poolZ*sin(a),cz+poolX*sin(a)+poolZ*cos(a),3.2,-a*180/PI,40,90,44,47),
 view('front','酒店正门',36.6,-9.5,10,139,15.6,148,103,77)
]};
window.buildBayCourt=function(K){
 const {T,mesh,group,g,box:B,cyl:C,animate}=K;
 const lamp='#ffdb85',ivory='#fff5d9',gold='#f6b754',slate='#314463',blush='#e67561',cream='#ffdaae',pine='#30785c';
 const ct=group(g,cx,0,cz);ct.rotation.y=-a;ct.name='right-wing';
 // Batch small facets, keeping movable sections in their own local frame.
 const batches=new Map();
 function facet(p,c,...pts){
   if(!batches.has(p))batches.set(p,new Map());
   const colors=batches.get(p);if(!colors.has(c))colors.set(c,[]);
   const data=colors.get(c);
   for(let k=2;k<pts.length;k++)data.push(...pts[0],...pts[k-1],...pts[k])
 }
 function palm(p,x,z,h,r){
   const phi=x*2+z;
   C(p,'#986644',x,h*.5,z,.24,.51,h,7);
   for(let i=0;i<10;i++){
     const t=i*2.4+phi,R=r*(.86+.14*cos(i*.78)),bend=(.6+.22*sin(i*2))*r;
     const P=(u,v)=>[x+u*R*cos(t)+v*sin(t),h+sin(u*PI)*r*.35-bend*u*u-.41*Math.abs(v),z+u*R*sin(t)-v*cos(t)];
     for(let s of [-1,1]){
       const c=s<0?(i%2?'#25826b':'#146557'):(i%3?'#87bf55':'#c4dc61'),v=s*r*.16;
       facet(p,c,P(0,0),P(.46,v),P(.46,0));
       facet(p,c,P(.46,0),P(.46,v),P(.79,.6*v),P(.79,0));
       facet(p,c,P(.79,0),P(.79,.6*v),P(1,0))
     }
   }
 }
 function mix(p,x,z,u,r=1.3){
   C(p,u?'#90be55':'#35855b',x,1,z,r*.84,r,1.58,7);
   C(p,u?'#bfdc6e':'#6eae51',x,2,z,r*.32,r*.84,.63,7)
 }
 function glint(p,x,y,z,w,d,c){
   facet(p,c,[x-w,y,z],[x+w*.4,y,z-d],[x+w,y,z],[x-w*.33,y,z+d])
 }
 // Broad sandstone portico set into the first two storeys of the diagonal wing.
 const door=group(ct,0,0,9.2);door.name='garden-exit';
 B(door,'#ab7664',0,3.8,-1.03,28,7.6,2.36);
 B(door,'#255075',0,3.82,.21,27.45,6.96,.24);
 for(let i=-6;i<=6;i++){
   B(door,'#90ceb9',i*2.04,6.46,.36,1.90,.72,.12);
   if(Math.abs(i)>1){
     // Reflective sidelights sit behind the arcade. Bring the warmer pane
     // back from the mullion and leave the central doors unobstructed.
     const x=i*2.04;
     B(door,'#4384a4',x,3.8,.365,1.69,4.31,.055);
     B(door,'#dda578',x,5.58,.46,1.96,.12,.12)
   }
   B(door,'#f5cc96',i*2.04-1.02,3.6,.4,.13,6.25,.16)
 }
 B(door,'#183954',0,3.81,.57,7.74,5.12,.35);
 for(let s of [-1,1]){
   B(door,'#43869a',s*1.52,3.66,.87,2.94,4.62,.16);
   B(door,gold,s*.31,3.46,1.02,.13,1.66,.11);
   B(door,'#75473a',s*4.26,4.6,.67,.59,1.72,.46);
   B(door,lamp,s*4.26,4.6,1,.45,1.52,.43);
   for(let j=0;j<3;j++){
     let x=s*(5.25+3.99*j);
     B(door,'#e5b093',x,4.03,2.65,.98,7.09,1);
     B(door,'#b57155',x,1.04,2.65,1.32,2.08,1.37);
     B(door,cream,x,7.22,2.65,1.49,.6,1.51)
   }
 }
 B(door,'#edb28b',0,.59,1.6,29,1.16,5.74);
 B(door,ivory,0,1.21,1.65,29.3,.16,5.81);
 B(door,slate,0,7.59,1.35,29.3,.47,6.3);
 B(door,ivory,0,7.84,1.43,29.5,.18,6.3);
 B(door,'#435f77',0,8.12,1.41,29.7,.44,6.62);
 B(door,'#ae6e45',0,7.39,4.61,9.7,.56,.2);
 for(let i=-5;i<=5;i++)B(door,'#6b8396',i*2.62,8.37,1.5,.13,.07,6.22);
 for(let i=0;i<5;i++)B(ct,i%2?ivory:'#ffe8c5',0,1.13-.18*i,14.12+.79*i,11.6+i*.58,.28,.86);
 // Shallow mirror and low brass lights. Small waves share a single animation.
 const mirror=group(ct,0,0,waterZ);mirror.name='reflecting-basin';
 B(ct,'#efb689',0,.1,34.3,28.8,.25,42.8);
 B(mirror,ivory,0,.27,0,15.8,.16,31.6);
 B(mirror,'#795249',0,.37,0,15,.26,30.85);
 B(mirror,'#127775',0,.51,0,14.31,.08,30.2);
 B(mirror,'#196969',0,.56,0,13.55,.04,29.46);
 const shimmer=group(mirror,0,.607,0);
 for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
   if(j===0)continue;
   let x=i*4.53,z=j*5.96;
   C(mirror,'#278382',x,.589,z,.89,.89,.038,10);
   C(mirror,'#915435',x,.76,z,.39,.18,.32,8);
   C(mirror,gold,x,.96,z,.31,.43,.15,8);
   C(mirror,lamp,x,1.13,z,.12,.26,.26,7);
   // Broken reflections at the lamp feet, carried by the existing ripple.
   for(let n=0;n<3;n++){
     const width=.34-.062*n;
     glint(shimmer,x+.065*sin(n*4+x),.018,z+.39+n*.205,width,.063,n===1?'#ffedbe':'#faf4da')
   }
   glint(shimmer,x+.25,.025,z+1.12,.68,.073,'#94e3ce');
   glint(shimmer,x-.3,.029,z+1.5,.31,.057,'#65cdc1')
 }
 // A pair of flamingos on the mirror. Each neck is a single faceted sweep.
 for(const side of [-1,1]){
   const bird=group(mirror,side*2.98,.59,side*1.46);
   bird.scale.setScalar(.77);bird.name='flamingo';bird.rotation.y=side>0?2.98:-.18;
   const rose='#ff6482',pink='#ff92a0';
   K.ball(bird,'#195060',0,.017,0,2.12,.02,.85,12);
   for(const k of [-1,1]){
     const knee=k===1?-.78:.26;
     K.beam(bird,rose,knee,1.25,k*.3,0,2.54,k*.43,.102);
     K.beam(bird,rose,knee,1.25,k*.3,k===1?.55:.22,k===1?.73:0,k*.3,.095);
   }
   K.ball(bird,rose,0,2.9,0,1.95,1,1,12);
   for(const k of [-1,1])K.ball(bird,pink,-.44,3.09,.61*k,1.63,.73,.54,10).rotation.z=.23;
   const neck=group(bird,1.18,3.24,0);
   const curve=new T.CatmullRomCurve3([[0,0],[.64,.82],[.15,2.12],[.42,3.17],[1.24,3.48]].map(([x,y])=>new T.Vector3(x,y,0)));
   mesh(neck,pink,new T.TubeGeometry(curve,13,.256,7,false));
   K.ball(neck,pink,1.32,3.46,0,.58,.51,.49);
   K.beam(neck,'#ffddbe',1.7,3.42,0,2.27,3.24,0,.25);
   K.beam(neck,'#35213a',2.23,3.26,0,2.38,2.85,0,.194);
   for(let s of [-1,1])K.ball(neck,'#342842',1.49,3.55,.45*s,.082,.092,.072);
   animate(neck,t=>neck.rotation.z=-.1+.12*sin(t*.89+side))
 }
 animate(shimmer,t=>{shimmer.position.x=.28*sin(t*1.42);shimmer.position.z=.24*cos(t*1.05)});
 for(const s of [-1,1]){
   B(ct,ivory,s*9,.238,33,2.36,.06,33);
   B(ct,'#77b956',s*12.9,.26,33.45,3.05,.12,33);
   for(let i=0;i<=6;i++){
     const z=17.25+5.38*i;
     B(ct,'#b34b46',s*10.9,2.09,z,.42,3.73,.48);
     B(ct,blush,s*10.9,4.05,z,3.28,.36,.43);
     B(ct,gold,s*10.9,2.98,z,.52,.36,.52);
     mix(ct,s*13.18,z,i%2,1.11)
   }
   for(let j of [9.6,12.2])B(ct,'#ce5e4e',s*j,3.85,33.4,.33,.29,33.3);
   for(let i=0;i<4;i++)palm(ct,s*13.65,19.8+9.32*i,9+1.23*cos(i*2+s),4.45);
   for(let j=0;j<3;j++){
     B(ct,'#cd7256',s*8.67,.27,51.7+j*.86,7,.09,.15);
     mix(ct,s*(6.33+2.63*j),55,j%2,1.12)
   }
 }
 for(let i=0;i<4;i++)B(ct,i%2?cream:ivory,0,.19-.05*i,55.61+.72*i,9+.51*i,.15,.77);
 // The football lawn follows the western guest wing. Camellias grow on the
 // adjoining terrace. The lower reception pavilion closes the central vista.
 const field=group(g,-46,0,17);field.rotation.y=.34;field.scale.set(.81,1,.81);field.name='football-lawn';
 for(let j=0;j<10;j++)B(field,j%2?'#4eb755':'#3ba847',-14.85+3.3*j,.14,0,3.32,.29,14);
 const line=(x,z,w,d)=>B(field,ivory,x,.316,z,w,.056,d);
 line(0,0,.18,13);
 for(let j=0;j<24;j++)K.beam(field,ivory,2.3*cos(j*PI/12),.33,2.3*sin(j*PI/12),2.3*cos((j+1)*PI/12),.33,2.3*sin((j+1)*PI/12),.098);
 for(const s of [-1,1]){
   line(15.6*s,0,.19,13);line(0,6.44*s,31.3,.18);line(12*s,0,.18,8);
   for(let k of [-1,1]){
    line(13.8*s,k*4,3.6,.18);
    B(field,ivory,15.6*s,1.32,k*2.05,.19,2.08,.19);
    K.beam(field,ivory,15.6*s,2.36,k*2.05,17*s,.29,k*2.05,.095)
   }
   B(field,ivory,15.6*s,2.36,0,.21,.21,4.3);
   for(let j=-4;j<=4;j++)K.beam(field,ivory,15.6*s,2.32,j*.5,17*s,.29,j*.5,.038)
 }
 K.ball(field,ivory,1,.75,.2,.5,.5,.5);
 for(let j=0;j<7;j++){
   mix(field,-13+j*4.4,-8.8,j%2,1);
   if(j%2===0)K.ball(field,'#f9798c',-13+j*4.4,1.7,-8.8,.59,.54,.53)
 }
 const camellia=group(ct,-25,0,30);camellia.scale.set(.8,1,.8);camellia.name='camellia-garden';
 B(camellia,'#e8a67e',0,.1,1,23,.24,22);
 for(let s of [-1,1])for(let k of [-1,1]){
   B(camellia,'#569854',s*5.45,.56,k*5.1+1,8.7,.8,8.1);
   for(let j=0;j<8;j++){
     const x=s*5.45+3.3*sin(j*PI/4),z=k*5.1+1+3*cos(j*PI/4);
     mix(camellia,x,z,j%2,1.35);
     K.ball(camellia,j%3?'#ff7e86':'#fff9df',x,2.27,z,.74,.54,.71,6)
   }
 }
 for(let j=0;j<5;j++){
  const x=-14+j*6.8;
  B(field,'#eb9b80',x,.22,11,6.6,.4,5.9);
  for(let s of [-1,1])for(let k of [-1,1])B(field,'#a65f4b',x+2.65*s,1.88,11+k*2,.24,3.76,.24);
  B(field,ivory,x,3.92,11,6.48,.37,5.55)
 }
 const lawn=group(ct,0,0,70);lawn.name='central-lawn';
 B(lawn,'#e99871',0,.13,1,26,.28,29);
 for(let j=-5;j<=5;j++)B(lawn,j%2?'#88c561':'#82be55',j*1.85,.3,0,1.86,.15,26);
 for(let s of [-1,1]){
   B(lawn,pine,s*11.25,.88,0,1.48,1.45,26);
   for(let i=0;i<6;i++)mix(lawn,s*11.26,-11+4.52*i,i%2,1.24);
   for(let z of [59,72,82])palm(ct,14*s,z,7.8,3.4);
   for(let z=20;z<=82;z+=6){
     // Ground lights align with the existing halo row along the lawn.
     const x=s*10.16;
     B(ct,'#6a4336',x,.77,z,.43,1.16,.47);
     B(ct,lamp,x,1.35,z,.54,.37,.54);
     B(ct,'#634238',x,1.59,z,.62,.12,.62)
   }
 }
 const hall=group(ct,0,0,87);hall.name='baoli-pavilion';
 // Open gallery with an elevated lantern screen, seen through the lawn axis.
 B(hall,'#e99070',0,.14,0,42,.32,5.75);
 for(const s of [-1,1]){
   B(hall,'#e85445',0,5.24,s*2.2,43,.86,.67);
   B(hall,'#ffa276',0,5.69,s*2.2,43,.1,.73);
   for(let x=-20;x<=20;x+=8){
     C(hall,'#d94738',x,2.6,s*2.2,.25,.29,5.2,10);
     C(hall,'#983c38',x,.65,s*2.2,.38,.42,.72,10)
   }
 }
 for(let x=-21;x<=21;x+=1.5)B(hall,'#ad4137',x,5.2,0,.19,.29,4.42);
 const bronze='#50383a';
 for(const s of [-1,1]){
   for(let k=0;k<=4;k++)B(hall,bronze,2*k-4,8,s*1.96,.124,4.91,.11);
   for(let j=0;j<=15;j++)B(hall,bronze,0,5.61+j*.32,s*1.96,8.13,j%3?.043:.112,.105);
   for(let j=0;j<=5;j++)B(hall,bronze,s*4,5.61+j*.96,0,.115,.117,4);
   // Compact cut-glass lights on both faces of the bronze screen.
   for(let k=0;k<4;k++)for(let j=0;j<5;j++){
     const x=k*2-3,y=6.09+j*.96,z=s*2.04;
     const points=[[x-.145,y,z],[x,y+.182,z],[x+.145,y,z],[x,y-.182,z]];
     for(let i=0;i<4;i++)facet(hall,i%2?lamp:'#ffd679',points[i],points[(i+1)%4],[x,y,z+.145*s])
   }
 }
 for(let k=-4;k<=4;k++)B(hall,bronze,k,10.41,0,.09,.09,4);
 for(let i=0;i<7;i++)mix(ct,-18,63+i*3.1,i%2,1.7)

 // AQUA: a curved children's bay, lap basin and shallow sun terrace.
 const pool=group(ct,poolX,0,poolZ);pool.name='outdoor-pool';
 const coast=[[-13,-10],[-2,-10],[3,-15],[8,-16],[14,-14],[18,-8],[18,-3],[14,4],[12,10],[11,16],[8,19],[1,19],[-8,19],[-9,11],[-13,10]].map(([x,z])=>[poolX+x,poolZ+z]);
 const edges=coast.flatMap(([x,z],i)=>{
   const [u,v]=coast[(i+1)%coast.length];
   return [.16,.84].map(t=>[x+(u-x)*t-poolX,z+(v-z)*t-poolZ])
 });
 function surround(s,r,h,y,c,d=c){
   const pt=(i,k,l)=>[edges[i][0]*k,l,edges[i][1]*k];
   for(let i=0;i<edges.length;i++){
     const j=(i+1)%edges.length;
     facet(pool,i%2?c:d,pt(i,s,h),pt(i,r,y),pt(j,r,y),pt(j,s,h))
   }
 }
 surround(1.14,1.14,-.06,.51,'#b7725f');
 surround(1.14,1.03,.51,.51,'#f1a580','#eda17c');
 surround(1.03,1,.51,.54,'#ffe7c2');
 surround(1,.99,.54,.33,'#186f71');
 surround(1,.89,.32,.32,'#63c7b7');
 surround(.89,.76,.32,.32,'#239989');
 facet(pool,'#127f75',...edges.map(([x,z])=>[x*.76,.32,z*.76]));
 const play=group(pool,0,.32,0);
 play.name='aqua-play';play.scale.set(-.93,.93,.93);
 window.buildAquaPlay({...K,g:play});
 // In the hotel photos the shallow water has a dark jade tile bed.
 const wave=group(play);
 for(const [x,z] of [[-9.45,4.65],[-.85,3.95],[4.05,2.1],[7.6,3.15],[11.15,2.1]]){
   for(let i=0;i<3;i++)glint(wave,x+.21*cos(x+i*3),.074,z+.33+i*.47,1.21-i*.26,.14-i*.032,i?'#99ebdc':'#effff2');
   for(let s of [-1,1])facet(play,'#c5f6dc',[x+s*.53,.06,z+.21],[x+s*.88,.54,z+.34],[x+s*.75,.06,z+.5])
 }
 for(let i=0;i<54;i++){
   const t=i*2.4,r=11.2*Math.sqrt((i+.5)/54);
   glint(wave,r*cos(t),.065,(sin(t)*.81+.13)*r,.48+.32*sin(5*i),.079,i%3?'#73dbc8':'#d6ffe6')
 }
 animate(wave,t=>{wave.position.z=.19*cos(3.55*t);wave.position.x=.13*sin(t*2.13)});
 // Floating peninsulas with ribbed woven sunshades and reclined loungers.
 function shade(x,z,R){
   C(pool,'#935c4c',x,.45,z,R,R,.45,23);
   C(pool,'#e5997e',x,.73,z,R+.07,R+.07,.16,23);
   C(pool,'#aa7542',x,3.02,z,.4,.29,4.48,9);
   C(pool,'#b47339',x,4.48,z,R*.8,.35,1.13,16);
   C(pool,'#f0b762',x,5.57,z,.3,R*.88,1.08,16);
   for(let i=0;i<16;i++){
     const P=(j,r,y)=>[x+r*cos(j*PI/8),y,z+r*sin(j*PI/8)];
     facet(pool,i%2?'#ffd881':'#de954c',P(i,R*.9,5.12),P(i+1,R*.9,5.12),P(i+.5,R*.865,4.89));
     facet(pool,'#ffdd95',P(i,R*.89,5.05),P(i+.24,R*.89,5.05),P(i,.15,6.21))
   }
 }
 function chaise(x,z,t){
   let c=group(pool,x,0,z);c.rotation.y=t;
   B(c,'#8c6955',0,.73,0,1.38,.35,3.27);
   B(c,ivory,0,1,.35,1.49,.28,2.77);
   B(c,ivory,0,1.47,-1.44,1.49,.26,1.55).rotation.x=.78;
   B(c,'#f7c476',0,1.17,.92,1.5,.06,.46)
 }
 shade(2.41,4.3,3.03);shade(.19,11.24,2.78);
 for(let [x,z,r] of [[2.41,4.3,3.52],[.19,11.24,3.17]]){
   for(let j=0;j<36;j++){
     let edge=k=>{let a=k*PI/18,b=r*(1+.17*cos(a*3));return [x+b*cos(a),5.21,z+b*sin(a)]};
     facet(pool,j%2?'#f6bf77':'#ffda95',[x,6.36,z],edge(j),edge(j+1))
   }
 }
 for(let j=0;j<5;j++){
   let z=-7.55+4.3*j;
   B(pool,'#ba7364',-15.9,.47,z,3.66,.51,3.86);
   B(pool,ivory,-15.9,3.11,z,3.45,.36,3.38);
   for(let k of [-1,1])B(pool,cream,-15.96,1.76,z+1.51*k,.24,2.79,.25)
 }
 for(let j=-3;j<=3;j++){
   const x=26+j*3.45;
   mix(ct,x,21+1.35*cos(j*1.3),j%2,1.38);
   mix(ct,x,39+2.23*cos(j),j%2,1.81)
 }
 for(let j=0;j<7;j++)B(ct,j%2?'#8bc462':'#96cc68',25.5+j*2.24,.23,30,2.25,.28,15);
 for(let x of [18,29,39])palm(ct,x,22+sin(x),7,3.2);
 B(ct,'#eba57b',23.5,.24,44,18,.21,2.54);
 B(ct,'#eba57b',18,.24,53,2.41,.19,19);

 B(pool,'#f4b298',0,.56,10,22,.42,2.8);
 B(pool,'#efaf88',-10,.47,14,5.8,.75,8.2);B(pool,pine,-10,.97,14,4.91,.34,7.4);
 for(let j=0;j<4;j++)chaise(3.6+1.84*j,10.31,PI);
 for(let j=0;j<6;j++)chaise(-13.31,-6.36+j*2.7,PI/2);
 for(let j=0;j<3;j++)chaise(14.9-j*.55,4.11+j*2.35,-1.22);
 for(let [x,z,h] of [[-16,-10,8],[-17,-1,6],[-17,6,6],[-13,15,6],[16,1,9],[14,12,8],[18,-11,8],[1,-14,9]])palm(pool,x,z,h,3.51);
 for(let j=-1;j<=1;j++)for(let i=0;i<12;i++){
   let u=(i-4)*.412;B(pool,'#a6ebd8',j*5+1.43*sin(u),.54,16-1.43*cos(u),.66,.37,.3).rotation.y=u
 }
 for(let j=0;j<5;j++)for(let s of [-1,1])mix(pool,-16+s*1.25,-8+j*5.2,j%2,1.17);
 // Low planting and camellias outside the children's pool.
 for(let i=0;i<21;i++){
   const a=i*.088;
   mix(pool,20.8*cos(a),2+20*sin(a),i%3,1.21+.29*sin(3*i));
   if(i%3===0)K.ball(pool,i%2?'#f68380':ivory,20.8*cos(a),2.24,2+20*sin(a),.51,.46,.51,6)
 }
 for(let i=0;i<7;i++)mix(ct,22+i*3.4,15.72+2.68*sin(i*.5),i%2,1.37);
 for(const [p,b] of batches)for(const [color,pts] of b){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));mesh(p,color,geo)
 }
}
})();
