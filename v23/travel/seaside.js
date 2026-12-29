/* Lakeside miniatures. North-up coordinates before SURVEY.project.
   Every moving assembly uses the same 2π/.071 second loop as the GLB. */
(()=>{
'use strict';
window.buildSeaside=function(K,g,surf){
 const {T,group,box,beam,cyl,ball,mesh,animate}=K;
 const {cos,sin,PI,atan2}=Math;
 const ivory='#fff9de',white='#fffffa',navy='#163c60',aqua='#2692ad',
       gold='#ffb42e',coral='#ff5e3e',teal='#15877b';
 // Batch the illustrated panels per coordinate frame and pigment before baking.
 const panels=new Map();
 function poly(p,c,...v){
   if(!panels.has(p))panels.set(p,new Map());
   const pigments=panels.get(p);
   if(!pigments.has(c))pigments.set(c,[]);
   const a=pigments.get(c);
   for(let j=2;j<v.length;j++)a.push(...v[0],...v[j-1],...v[j])
 }
 function joint(o,f){f(0);animate(o,f)}
 function rod(p,c,a,b,d){beam(p,c,...a,...b,d,5)}
 // Three small groups of guesthouses leave the approach to both piers open.
 const paint=[
  ['#ffdc9b','#e4613e','#44758c'],['#91dcd0','#347fa0','#d95d44'],
  ['#ff9275','#a44637','#1b838b'],['#fff1cb','#46788f','#f0ab30'],
  ['#ffbf49','#e7563e','#217787'],['#72bfdc','#2b7382','#e25343']
 ];
 // A window is flush with the plaster; only its outward face is visible.
 function pane(p,c,x,y,z,w,h,side=0){
   const at=(u,v)=>[x+(side?0:u*w),y+v*h,z+(side?-side*u*w:0)];
   poly(p,c,at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5))
 }
 function cottage(x,z,n,tone,a,w,d,terrace=false){
   const p=group(g,x,0,z),[plaster,roof,accent]=paint[tone],h=n*6.1,l=w/2,r=d/2;
   p.rotation.y=a;
   box(p,'#efd4a1',0,.24,1,w+4,.55,d+6);
   box(p,plaster,0,h/2,0,w,h,d);
   for(let j=0;j<n;j++){
     const v=3.3+6.1*j;
     for(let i=-1;i<=1;i++){
       const u=i*w*.31;
       if(!i&&!j){
         // The ground floor has a real doorway beneath the striped awning.
         pane(p,ivory,0,2.99,r+.09,w*.26,5.12);
         pane(p,accent,0,2.84,r+.2,w*.22,4.61);
         for(const s of [-1,1]){
           pane(p,navy,s*w*.05,3.2,r+.34,.084*w,3.12);
           pane(p,'#fff4a9',s*w*.153,3.51,r+.22,.62,.97)
         }
         continue
       }
       pane(p,ivory,u,v,r+.09,.24*w,3.98);
       pane(p,navy,u,v,r+.22,.19*w,3.43);
       pane(p,'#5598ac',u-w*.048,v+.36,r+.35,w*.076,2.61);
     }
     for(let s of [-1,1])for(let k of [-1,1])
       pane(p,aqua,(l+.14)*s,v,k*d*.24,d*.2,3.42,s);
     if(j>0){
       box(p,ivory,0,v-2,r+1,w*.95,.65,2.65);
       box(p,accent,0,v-1,r+2.18,w*.95,.95,.27);
       // Planters tucked behind alternating balcony rails, facing the lake.
       const x=w*(j%2===tone%2?.3:-.3),b=v-.54;
       for(let i=-1;i<=1;i++){
         const u=x+1.21*i,y=b+.94-.32*i*i;
         poly(p,i===0?'#63ac44':'#2e8f68',[u-1,b,r+1.96],[u,y,r+2.1],[u+1,b,r+1.96]);
         poly(p,i===0?'#fda884':'#ffdee1',[u-.42,y-.34,r+2.16],[u,y+.24,r+2.16],[u+.42,y-.34,r+2.16])
       }
     }
   }
   // Canvas cornice over a shaded lake-facing loggia.
   if(tone!==3)for(let i=-3;i<=3;i++){
     const dx=w*.136,u=i*dx;
     box(p,i%2?accent:ivory,u,4.94,r+1.93,dx,.52,4.32).rotation.x=.34
   }
   box(p,ivory,0,h,0,w+1,.92,d+1);
   if(terrace){
     box(p,'#f0cd98',0,h+.42,0,w-.81,.3,d-.81);
     for(let s of [-1,1]){
       box(p,ivory,0,h+.99,s*r,w+.5,1,.7);
       box(p,ivory,s*l,h+.99,0,.6,1,d)
     }
     box(p,plaster,l*.4,h+2,-r*.36,w*.48,3.94,d*.56);
     box(p,roof,l*.4,h+4,-r*.36,w*.54,.8,d*.64)
   }else{
     const ridge=h+4.84;
     for(let s of [-1,1]){
       poly(p,plaster,[s*l,h,-r],[s*l,ridge,0],[s*l,h,r]);
       poly(p,roof,[-l-1,h,s*(r+1)],[l+1,h,s*(r+1)],[l+1,ridge,0],[-l-1,ridge,0]);
       box(p,roof,0,h,s*(r+1),w+2,1,.5)
     }
     box(p,roof,0,ridge,0,w+2,.63,.84);
     for(const s of [-1,1]){
       const edge=(x,t)=>[x,h+.09+4.84*t,s*(r+1)*(1-t)];
       poly(p,ivory,edge(-l-1,0),edge(l+1,0),edge(l+1,.09),edge(-l-1,.09))
     }
   }
 }
 for(const house of [
   [239,1087,2,4,.22,19,13],[264,1095,3,1,.24,16,14,true],[281,1079,2,2,.28,16,14],
   [347,1090,2,3,-.04,23,16],[370,1086,4,2,-.12,17,15,true],[391,1088,3,4,-.13,19,16],
   [418,1100,2,1,-.17,21,16],[366,1113,2,5,.13,18,13],[389,1110,1,0,.19,21,13,true],
   [546,1109,2,2,-.24,21,16],[568,1090,3,0,-.18,21,16],[591,1094,4,1,-.14,18,16,true],
   [613,1098,2,4,-.2,22,15],[579,1116,2,3,.18,19,15],[629,1117,1,2,.14,17,11],
   [992,1101,2,4,.22,17,14],[1013,1097,3,1,.16,19,15,true],[1036,1095,2,0,.06,20,16],
   [1059,1086,4,2,.12,19,16],[1082,1092,2,3,-.16,20,15],[1105,1099,2,5,-.2,17,14],
   [1048,1113,2,5,.2,19,13,true],[1071,1114,1,0,.16,20,13]
 ])cottage(...house);
 for(const [x,z] of [[258,1079],[279,1102],[338,1103],[348,1108],[401,1119],[430,1086],[531,1108],[556,1091],[602,1113],[619,1121],[980,1096],[1028,1113],[1089,1117],[1116,1085]]){
   const h=12+3*sin(x);
   cyl(g,'#9d7350',x,h*.38,z,.68,.98,h*.74,5);
   ball(g,teal,x,h*.84,z,5,6,5,5);
   ball(g,'#90c94a',x-2,h*.98,z+1,4.35,4.3,4.35,5)
 }
 // Four displacement hulls. The tiny shadow triangle rotates relative to
 // the mast, so the tip always falls *away* from the sun as the hull tacks.
 function sailboat(cx,cz,rx,rz,phase,k,trim,direction){
   // Leave room for the 59-unit pier and its crosspiece in both bays.
   const pierX=cx<660?302:870;
   cz=Math.max(cz,surf(pierX)+rz+101);
   const boat=group(g),umbra=group(boat),ink='#2389b9';
   boat.scale.setScalar(k);
   const stern=[-16,4.2,0],bow=[18,4.7,0];
   for(const s of [-1,1]){
     const v=5.18*s,a=[-13,4.2,v*.84],b=[5,4.3,v],c=[13,4.5,v*.58],
       A=[-11,.05,v*.55],B=[4,.05,v*.72],C=[11,.06,v*.35];
     poly(boat,white,stern,a,b,c,bow);
     poly(boat,navy,stern,[-13,0,0],A,a);
     poly(boat,ivory,a,A,B,b);poly(boat,white,b,B,C,c);
     poly(boat,ivory,c,C,[13,0,0],bow);
     poly(boat,trim,a,[-12.4,3,v*.775],[4.8,3,v*.925],b);
     poly(boat,trim,b,[4.8,3,v*.925],[12.6,3,v*.517],c);
     poly(boat,ink,[-15,-.02,0],[-11,-.02,v],[6,-.02,v*1.21],[18,-.02,0]);
     for(let j=0;j<3;j++){
       let x=-9-j*6.8,z=s*(3.86+j*1.93);
       poly(boat,j===1?'#92f3f4':'#e8ffff',[x,.14,z],[x-10,.14,z+3.24*s],[x-3,.14,z+1.92*s])
     }
     rod(boat,navy,[1,41.5,0],[s*15.8,4.4,0],.113)
   }
   poly(umbra,ink,[-2,0,-8],[30,0,0],[-2,0,5]);
   box(boat,navy,-1,5.1,0,10.4,1.85,5.38);box(boat,white,-1,6.2,0,10.82,.62,5.87);
   cyl(boat,navy,1,23,0,.18,.42,38.3,6);
   poly(boat,coral,[1,43,0],[-6,41.6,.63],[1,40,0]);
   // Convex cloth with a two-colour racing band. The headsail is sheeted
   // on the other side of the mast so both silhouettes read on the turn.
   for(const s of [-1,1]){
     const cloth=(u,v)=>[1+s*(.75+14.95*u*(1-v)),6.9+(s<0?33:30)*v+2.87*u*(1-v),-s*(3.22*sin(u*PI)+u*.91)*(1-v)];
     const bands=[0,.41,.48,.58,.74,1];
     for(let j=0;j<5;j++)for(let l=0;l<6;l++){
       let u=l/6,v=(l+1)/6,t=bands[j],b=bands[j+1];
       const col=s<0?[white,trim,white,'#2478b9',ivory][j]:j===1?trim:white;
       if(j===4)poly(boat,col,cloth(u,t),cloth(v,t),cloth(u,b));
       else poly(boat,col,cloth(u,t),cloth(v,t),cloth(v,b),cloth(u,b))
     }
   }
   boat.userData.sail=true;
   joint(boat,t=>{
     const a=.071*t*direction+phase,heading=-atan2(-rz*sin(a)*direction,rx*cos(a)*direction);
     boat.position.set(cx+rx*sin(a),.08,cz+rz*cos(a));
     boat.rotation.y=heading;
     umbra.rotation.y=atan2(240,320)-heading
   })
 }
 sailboat(340,1372,91,20,-.73,1.06,gold,1);
 sailboat(512,1455,89,31,.21,.77,coral,-1);
 sailboat(793,1362,105,18,.72,.9,gold,1);
 sailboat(947,1440,107,24,3.5,1.04,'#19afa9',-1);
 // A ram-air wing with tapering end cells and doubled risers. Local +Z is
 // forward. A curved leading edge, scalloped seams and underwing shadows
 // make the canopy legible from both the overhead and shoreline cameras.
 function paraglider(cx,cz,phase,span,ratio,accent){
 const glider=group(g);
 glider.name='lakeside-flyover';
 glider.scale.setScalar(ratio);
 const canopy=(u,v,down=0)=>{
   const q=1-u*u,span=11.4+8.6*q;
   return [u*34,36-13*u*u+4.1*sin(v*PI)-down*(1+q),span*(v-.51)+7*q]
 };
 const cells=18, stops=[0,.21,.41,.67,.9,1];
 for(let i=0;i<cells;i++){
   const u=-1+i/9,v=u+1/9,side=Math.min(i,17-i);
   const color=side<2?'#0d7fb3':side===2?white:side===3?gold:side===4?'#ff8b20':accent;
   for(let l=0;l<5;l++){
     const a=stops[l],b=stops[l+1],w=(u+v)/2;
     const tint=l===4?'#ffcf35':l===0&&side>2?'#d94246':color;
     const m=canopy(w,a),n=canopy(w,b);
     m[1]+=.73;n[1]+=.73;
     poly(glider,tint,canopy(u,a),m,n,canopy(u,b));
     poly(glider,tint,m,canopy(v,a),canopy(v,b),n);
     poly(glider,side<2?navy:'#e96c39',canopy(u,a,1),canopy(v,a,1),canopy(v,b,1),canopy(u,b,1));
     if(!i||i===17){
       const x=i===0?u:v;poly(glider,aqua,canopy(x,a),canopy(x,b),canopy(x,b,1),canopy(x,a,1))
     }
   }
   for(let b of [0,1])poly(glider,b?gold:'#a93939',canopy(u,b),canopy(v,b),canopy(v,b,1),canopy(u,b,1))
 }
 for(const s of [-1,1]){
   for(const u of [.14,.44,.74,.98])for(const v of [.23,.83])
     rod(glider,'#4b5365',[s*1.7,4,1],canopy(u*s,v,1),.182);
   rod(glider,navy,[s*1.65,5,1],[s*1.42,-1.6,0],.4);
   rod(glider,gold,[s*1.12,1,0],[s*2.03,3.63,.62],.46);
   rod(glider,navy,[s*.81,-1,0],[s*1.16,-1.53,2.91],.72);
   rod(glider,navy,[s*1.16,-1.53,2.91],[s*1.37,-3.96,3.47],.62)
 }
 ball(glider,navy,0,-.7,-.65,1.85,2.58,1.66,7);
 ball(glider,gold,0,.5,.41,1.19,1.68,1.16,7);
 ball(glider,white,0,2.72,.77,1.29,1.39,1.26,7);
 box(glider,navy,0,2.6,1.83,1.76,.8,.64);
 joint(glider,t=>{
   const a=t*.071*2+phase;
   // Gliding turns into the lake, the wing banks while the suspended
   // seat swings around the centreline. Crosswind keeps it facing open water.
   glider.position.set(cx+span*sin(a),82+12*sin(2*a),cz-23*cos(a));
   glider.rotation.set(.12+.045*sin(5*a),.62*cos(a),-.22*sin(a)+.018*cos(3*a),'YXZ')
 });
 }
 paraglider(403,1473,.49,124,1.18,coral);
 paraglider(859,1485,-1.09,117,1.09,'#ee5564');
 // Bubble cockpit and tapering tail boom, white fairings, twin landing
 // skids and the blue-and-gold livery of a tiny sightseeing helicopter.
 const heli=group(g);
 heli.name='lakeside-flyover';heli.userData.aircraft=true;
 const sections=[[-12,1,2.2,2.1],[-8,1,4.9,4],[-4,.68,6.16,4.84],[2,.42,6.42,5.06],[8,.26,5.63,4.35],[13,-.62,3.2,3.37],[15,-1.49,1,.92]];
 const skin=(index,j)=>{
   const [x,h,ry,rz]=sections[index],a=j*PI/6;
   return [x,h+ry*cos(a),rz*sin(a)]
 };
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
   const band=Math.min(j,11-j);
   let color=white;
   if(i>1&&band===4)color='#167cba';
   if(i>=2&&i<5&&band<4&&band>0)color=(band===1?'#4c9abb':band===2?'#1a4268':'#123851');
   if(i===5&&band<3)color=navy;
   poly(heli,color,skin(i,j),skin(i+1,j),skin(i+1,j+1),skin(i,j+1))
 }
 ball(heli,white,14.77,-1.51,0,.79,1.33,1.11,6);
 ball(heli,white,-4,5.24,0,6.6,2.61,3.05,9);
 for(let s of [-1,1]){
   for(let i of [2,3,4])for(let j=1;j<4;j++)
     rod(heli,white,skin(i,s*j),skin(i,s*(j+1)),i===3?.36:.24);
   for(let i=1;i<5;i++)rod(heli,gold,skin(i,4*s),skin(i+1,4*s),.32);
   for(let x of [-6,6])rod(heli,navy,[x,-2.6,2*s],[x,-7.74,4.6*s],.37);
   rod(heli,navy,[-10,-7.75,4.6*s],[10,-7.75,4.6*s],.46);
   rod(heli,navy,[10,-7.75,4.6*s],[12,-6.42,4.6*s],.46);
   box(heli,'#278dc8',-7.12,5.42,s*2.4,3.21,1.4,1.36)
 }
 const boom=cyl(heli,white,-19.35,2.03,0,.83,2.57,18.8,7);
 boom.rotation.z=PI/2-.11;
 rod(heli,'#1786b5',[-10,.75,1.98],[-28.2,3.13,.78],.44);
 rod(heli,'#1786b5',[-10,.75,-1.98],[-28.2,3.13,-.78],.44);
 poly(heli,white,[-24,3,0],[-28,10,0],[-31,10,0],[-29,-1,0],[-27,-1,0]);
 poly(heli,coral,[-28,10,0],[-31,10,0],[-31.4,11.95,0],[-28.92,11.95,0]);
 box(heli,white,-21.42,3,0,3.67,.63,10.93);
 for(let d of [-1,1])box(heli,'#157fb9',-21.42,3.1,d*5.55,3.68,.96,.71);
 cyl(heli,navy,-1,8,0,.47,.55,4.1,7);
 cyl(heli,white,-1,9.65,0,1.35,1.46,1.17,8);
 const blades=group(heli,-1,9.48,0),tail=group(heli,-27.4,4.97,1.48);
 for(let i=0;i<3;i++){
   const theta=i*PI*2/3;
   const blade=(x,z)=>[x*cos(theta)-z*sin(theta),0,x*sin(theta)+z*cos(theta)];
   const tint=i===1?'#587487':'#2c4c6a';
   poly(blades,tint,blade(0,-.45),blade(21,-.82),blade(21,1.2),blade(0,.45));
   poly(blades,gold,blade(21,-.82),blade(23,-.8),blade(23,1.36),blade(21,1.2));
   box(tail,navy,1.93*cos(theta),1.93*sin(theta),0,4.71,.74,.36).rotation.z=theta;
   box(tail,coral,4.25*cos(theta),4.25*sin(theta),0,.9,.79,.39).rotation.z=theta
 }
 joint(blades,t=>blades.rotation.y=-.071*241*t);
 joint(tail,t=>tail.rotation.z=.071*339*t);
 heli.scale.setScalar(1.48);
 joint(heli,t=>{
   const a=.142*t-1;
   heli.position.set(640+382*sin(a),389+40*cos(a)+11*cos(3*a),1282+86*cos(a));
   heli.rotation.set(.135*sin(a),atan2(92*sin(a),401*cos(a)),-.064+.026*sin(4*a),'YXZ')
 });
 for(const [p,pigments] of panels)for(const [color,pts] of pigments){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   mesh(p,color,geo)
 }
}
})();
