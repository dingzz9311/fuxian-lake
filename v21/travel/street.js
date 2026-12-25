// Rainbow Plaza. North-up site coordinates, local origin at (740,945).
window.buildStreet=function(K){
 const {T,g,box,cyl,mesh,group}=K,{sin,cos,PI}=Math;
 const r=group(g,-740,0,-945), W='#fff5db',glass='#286987',ink='#2c4662',red='#dd5143',or='#ff924c',sun='#ffbe50',blue='#388ac3',sea='#31b6c1',rose='#ed8571',lim='#f2d2a9';
 const bins=new Map();
 function face(c,...pts){
  if(!bins.has(c))bins.set(c,[]);
  const a=bins.get(c);for(let j=2;j<pts.length;j++)a.push(...pts[0],...pts[j-1],...pts[j]);
 }
 function frame(x,z,t){
  const a=cos(t),b=sin(t);
  return (i,y,k)=>[x+i*a-k*b,y,z+i*b+k*a];
 }
 function wall(P,c,x,y,z,w,h){
  face(c,P(x-w/2,y,z),P(x+w/2,y,z),P(x+w/2,y+h,z),P(x-w/2,y+h,z));
 }
 function slab(P,c,x,y,z,w,d){
  face(c,P(x-w/2,y,z+d/2),P(x+w/2,y,z+d/2),P(x+w/2,y,z-d/2),P(x-w/2,y,z-d/2));
 }
 function block(x,z,t){const p=group(r,x,0,z);p.rotation.y=-t;return p}
 function strip(a,b,w,col,h){
  const t=Math.atan2(b[1]-a[1],b[0]-a[0]),P=frame((a[0]+b[0])/2,(a[1]+b[1])/2,t);
  slab(P,col,0,h,0,Math.hypot(a[0]-b[0],a[1]-b[1])+2,w);
 }
 // Open square and the bend west of the third group of stores.
 for(const [a,b,d] of [[[634,1026],[679,998],25],[[677,998],[732,931],27],[[729,932],[766,912],51],[[763,925],[837,927],35],[[748,930],[792,1004],23],[[748,1015],[787,993],23],[[787,993],[833,990],19],[[744,968],[746,1003],26],[[795,924],[796,976],29]]){
  strip(a,b,d,'#efc6a5',.49);strip(a,b,d*.48,'#fce3b9',.51);strip(a,b,2.2,'#e49d82',.53);
 }
 function discs(x,z,t,sy,ar){
  const p=block(x,z,t);
  ar.forEach(([d,C,y],i)=>{cyl(p,C,0,y||.55+i*.045,0,d,d,.05,32).scale.z=sy});
 }
 discs(755,914,0,1,[[28,'#e8ad8a'],[25,lim],[22,'#ce8b72'],[21,lim],[15,'#dd9076'],[13,W],[12,sea],[9,'#65d9df'],[5,'#a2eef1'],[2,W]]);
 // Use the same radii as the night light rig. Leave the 18.2-unit
 // walking loop completely free. Two spirals lead into the central jets.
 {
  const point=(a,r,y,t=0)=>[755+r*cos(a)-t*sin(a),y,914+r*sin(a)+t*cos(a)];
  for(let i=0;i<32;i++){
   const a=i*PI/16,b=a+PI/16;
   face('#c78066',point(a,13.71,.72),point(b,13.71,.72),point(b,13.71,1.28),point(a,13.71,1.28));
   face(i%4===0?'#ffca62':W,point(a,13.71,1.28),point(b,13.71,1.28),point(b,12,1.28),point(a,12,1.28));
   face('#7ecde1',point(a,12,.82),point(b,12,.82),point(b,12,1.28),point(a,12,1.28));
   if(i%2===0)face('#e5b08d',point(a,15.1,.78),point(a,20.8,.78),point(a+.015,20.8,.78),point(a+.015,15.1,.78));
  }
  for(let j=0;j<2;j++)for(let i=0;i<36;i++){
   const a=PI*j+i*PI/30,b=a+.094,r=2+i*.23;
   face('#a2eef1',point(a,r,1.05),point(b,r+.23,1.05),point(b,r+.68,1.05),point(a,r+.45,1.05));
  }
  for(let i=0;i<10;i++){
   const a=i*.2*PI;
   const jet=(t,u)=>point(a,9.58-6.75*t,1+4*t*(1-t)*(i%2?3.4:4.6),u);
   for(let j=0;j<8;j++){
    const l=j/8,h=(j+1)/8;
    face(j%3?'#a2eef1':'#eeffff',jet(l,-.13),jet(l,.13),jet(h,.13),jet(h,-.13));
   }
   cyl(r,'#7ecde1',...point(a,9.58,1.06),.26,.47,.57,5);
   const drop=point(a,2.85,1.24);
   K.ball(r,'#e3ffff',...drop,.45,.32,.45,4);
  }
 }
 // A narrow rolled valance keeps the two pedestrian frontages readable
 // from street level and above, without introducing new materials per bay.
 function awning(P,x,y,z,w,tint,depth){
  for(let i=0;i<5;i++){
   const L=x+w*(i/5-.5),R=L+w/5,C=i%2?W:tint;
   const pt=(a,t)=>P(a,y+.64*(1-t),z+t*depth);
   face(C,pt(L,0),pt(L,1),pt(R,1),pt(R,0));
   face(C,pt(L,1),pt(R,1),P(R,y-.31,z+depth),P((L+R)*.5,y-.41,z+depth),P(L,y-.31,z+depth));
  }
 }
 // Seven different footprints. Window strips, fly roofs and alternating recessed bays.
 function store(x,z,t,w,d,h,c,n=2){
  const p=block(x,z,t),P=frame(x,z,t),u=w/n;
  box(p,c,0,h/2,0,w,h,d);
  box(p,W,0,h+.33,0,w+.54,.7,d+.5);
  slab(P,'#95a5a9',0,h+.71,0,w-1.7,d-1.7);
  if(w>17){
   const a=-w*.23,b=-d*.18;
   box(p,lim,a,h+1.05,b,4.5,1.6,3.3);
   slab(P,W,a,h+1.88,b,4.68,3.52);
   for(let j=-2;j<=2;j++)slab(P,'#738c99',a+j*.71,h+1.93,b,.46,2.42);
  }
  // Fine light rail and pilasters frame both rows of shop windows.
  const trim=c===or||c===rose?red:c===sea?'#1a979f':c;
  for(const k of [-1,1])wall(P,'#ffca62',0,h+.05,k*(d*.5+.28),w+.5,.23);
  for(let i=0;i<n;i++){
   const X=(i+.5)*u-w/2;
   wall(P,ink,X,.4,d*.5+.05,u-1.45,h-2.2);
   wall(P,glass,X,.6,d*.5+.1,u-1.95,h-2.85);
   wall(P,'#83c6cb',X-u*.22,.65,d*.5+.14,.55,h-2.98);
   wall(P,W,X,.65,d*.5+.15,.17,h-3);
   wall(P,ink,X,h*.49,d*.5+.19,u-1.24,1.24);
   awning(P,X,h*.48,d*.5+.26,u-.9,trim,1.37);
   wall(P,W,X,h*.54+.5,d*.5+.22,u*.45,.35);
  }
  // The uphill side faces the pedestrian street.
  const R=frame(x,z,t+PI);
  wall(R,glass,0,.65,d*.5+.11,w-1.44,h-2);
  wall(R,c,0,h*.49,d*.5+.19,w,1.46);
  for(let i=1;i<n;i++)wall(R,c,i*u-w*.5,.7,d*.5+.26,.92,h-1);
  for(let i=0;i<n;i++){
   const X=(i+.5)*u-w/2;
   wall(R,ink,X,.66,d*.5+.22,.21,h*.43);
   wall(R,'#99d6d9',X+.21*u,.75,d*.5+.21,.37,h*.38);
   wall(R,'#ffe2ac',X-.5*u+.7,h*.23,d*.5+.28,.35,1.48);
   awning(R,X,h*.48,d*.5+.29,u-1.2,trim,1.19);
  }
  const E=frame(x,z,t-PI/2);
  wall(E,glass,0,1,w*.5+.08,d-3,h-3);wall(E,c,0,h*.5,w*.5+.13,d,1.22);
 }
 for(const args of [
  [634,1014,-.45,12,13,9,or],[644,1007,-.47,12,14,12,sea],[655,1000,-.66,12,13,9,sun],
  [641,1031,-.37,16,14,10,red],[657,1024,-.49,13,13,9,blue],[670,1017,-.44,14,16,12,sun],
  [677,981,-.86,31,19,11,rose,4],[698,956,-.96,31,18,13,or,4],[709,937,-.94,13,14,13,blue],
  [691,1006,-.68,22,16,12,or,3],[708,987,-.95,26,16,13,sea,3],[724,968,-.78,19,15,12,rose],
  [743,978,.84,21,16,12,sun],[730,992,.75,19,15,11,blue],[744,1004,.62,14,12,11,or],
  [802,963,-.11,22,16,12,sun,3],[822,962,.15,17,17,12,red],
  [795,894,-.29,22,16,13,sea,3],[817,890,.04,23,17,13,rose,3]
 ])store(...args);
 const round=block(730,957,0);
 for(const [y,d,h,C] of [[5.6,7,11,or],[3.2,7.05,5,glass],[6.3,7.9,1.2,red],[8.5,7.1,2.9,blue],[11,7.5,.55,W]])cyl(round,C,0,y,0,d,d,h,16);
 // Lower Rainbow Plaza. This is the street end of the ascending gallery.
 // The northern entrance, at (696,870), is a separate landmark.
 {
 const p=block(785,992,-.12), A=frame(785,992,-.12);
 const scarlet='#d34123',umber='#963e25',apricot='#ff7131',saffron='#ffb442',edge='#ffdb85',clay='#e75822',rust='#b33421',amber='#ff9426';
 const sky='#7ecde1',cobalt='#2c638f',aqua='#2fbdc4',jade='#147272',plum='#483e61';
 
 
 function medal(X,Y,Z,D,C,N=20,sy=1,P=A){
  const pt=i=>P(X+D*cos(2*PI*i/N),Y+sy*D*sin(2*PI*i/N),Z);
  for(let i=0;i<N;i++)face(C,P(X,Y,Z),pt(i),pt(i+1));
 }
 // Raised profiles run from the left jamb, around the crown, down to the right.
 function profile(x,h,r,foot=0,key=0,segments=24){
  const left=[[x-r,foot]];
  if(key)left.push([x-r,h-4.3],[x-r+key,h-3.25]);
  const t=key ? .55 : 0;
  for(let i=0;i<=segments;i++){
   let a=PI+t-(PI+t*2)*i/segments;
   left.push([x+r*cos(a),h+r*sin(a)]);
  }
  if(key)left.push([x+r-key,h-3.25],[x+r,h-4.3]);
  left.push([x+r,foot]);return left;
 }
 function relief(U,V,z,w,C){
  for(let j=1;j<U.length;j++)
   face(typeof C==='string'?C:C(j),A(...U[j-1],z),A(...V[j-1],w),A(...V[j],w),A(...U[j],z));
 }
 const outside=d=>profile(0,19,d,.5,0,32);
 const door=d=>profile(0,19,d,.5,.91,32);
 const trim=(spline,data)=>{for(let i=1;i<data.length;i++){
  const [a,z]=data[i-1],[b,w,c]=data[i];relief(spline(a),spline(b),z,w,c);
 }};
 // Main gold-edged orange hood. A second scalloped edge surrounds the open stair.
 trim(outside,[[11.65,-4],[11.65,1.05,apricot],[11.28,1.39,edge],[10.94,1.39,amber],
  [10.44,.92,apricot],[10.03,-.58,scarlet],[9.78,-.86,saffron],[9.61,-1.09,rust]]);
 trim(door,[[6.28,-1.09],[6.09,-.26,saffron],[5.91,.18,apricot],[5.55,.3,edge],[5.24,.11,amber],
  [5.12,-.33,scarlet],[5.01,-3.68,apricot],[4.91,-4.05,saffron]]);
 // Mosaic laid over the continuous reveal. Lapped, two-tone glass leaves.
 const inP=door(6.29);
 const mosaic=(a,b,c,d,col,i)=>{
  const blend=(h,v,z=-1.02)=>A(...[0,1].map(k=>(a[k]*(1-h)+b[k]*h)*(1-v)+(d[k]*(1-h)+c[k]*h)*v),z);
  face(ink,blend(0,0,-1.12),blend(1,0,-1.12),blend(1,1,-1.12),blend(0,1,-1.12));
  for(let j=0;j<3;j++){
   const k0=j/3,k1=(j+1)/3,q=col[(j+i+48)%col.length],f=col[(j+i+47)%col.length];
   const X=blend(k0+.006,.04),Y=blend(k1-.006,.04),Z=blend(k1-.006,.967),B=blend(k0+.006,.967);
   const M=blend((k0+k1)/2,.46,-.989);
   face(q,X,Y,M);face(q,X,M,B);face(f,Y,Z,M);face(f,B,M,Z);
  }
 };
 for(let k of [-1,1]){
  const edgeX=(r,y)=>[k*r,y];
  for(let j=0;j<8;j++){
   const y=.5+j*1.775,v=y+1.775;
   mosaic(edgeX(6.29,y),edgeX(9.63,y),edgeX(9.63,v),edgeX(6.29,v),[jade,sky,cobalt,aqua,'#96e0dd'],j);
  }
 }
 for(let j=0;j<32;j++){
  const inner=i=>inP[i+3],radialCol=[scarlet,apricot,saffron,'#f5ce5c',apricot,rust,sky];
  const U=i=>[Math.sign(i-16)*9.63,14.7+Math.min(i,32-i)*4.3/3];

  const R=i=>{
   if(i<4||i>28)return U(i);
   const t=PI*(1-(i-3)/26);
   return [9.63*cos(t),19+9.63*sin(t)];
  };
  mosaic(inner(j),R(j),R(j+1),inner(j+1),radialCol,Math.abs(j-15));
 }
 for(const k of [-1,1]){
  const b=k===1?inP.slice(-4).reverse():inP.slice(0,4);
  const mid=[9.63*k,14.7];
  face(aqua,A(...b[1],-1.1),A(...b[2],-1.1),A(...b[3],-1.1),A(...mid,-1.1));
 }
 medal(0,26.88,-.8,1.49,rust,10);medal(0,26.88,-.68,1.2,scarlet,10);
 face(amber,A(-.99,27.16,-.61),A(-.22,27.99,-.61),A(.45,27.8,-.61),A(0,26.28,-.61));
 // Sunburst transom hanging over the open portal. The disk bears a cut-glass fish.
 for(let j=0;j<9;j++){
  let a=j*PI/8;
  face(amber,A(4.99*cos(a-.03),19+4.99*sin(a-.03),-2.93),
   A(4.99*cos(a+.03),19+4.99*sin(a+.03),-2.93),A(0,19,-2.87));
 }
 for(let [d,z,c] of [[3.99,-2.2,umber],[3.74,-2.16,amber],[3.48,-2.11,scarlet],[3.18,-2.06,plum],[3.01,-1.99,'#ffe464']])medal(0,19,z,d,c,32);
 const M=(x,y,z)=>A(x,19+y,z);
 face(scarlet,M(-2.62,-.91,-1.87),M(2.64,-.91,-1.87),M(2.64,.91,-1.87),M(-2.62,.91,-1.87));
 face(cobalt,M(1,-.04,-1.74),M(2,-1.07,-1.74),M(2,1.08,-1.74));
 medal(-.11,19,-1.66,1.47,aqua,14,.74);
 for(let j=-1;j<=1;j++)medal(.49*j,19+j*.25,-1.57,.16,W,7);
 medal(-1.02,19.18,-1.53,.27,W,10);medal(-1.05,19.23,-1.45,.16,ink,8);
 for(let j=0;j<3;j++)for(let k of [-1,1])medal(-.62+j*.52,19+k*.52+(j-1)*.15,-1.58,.098,W,6);
 face('#ff8437',M(-.61,.92,-1.62),M(.63,.93,-1.62),M(-.36,1.49,-1.62));
 face(blue,M(-.71,-.9,-1.62),M(.59,-.9,-1.62),M(.02,-1.41,-1.62));
 medal(-1.72,19.93,-1.57,.198,W,8);medal(-2.1,20.36,-1.57,.107,W,7);
 // Behind the opening the staircase rises through the vaulted, glazed arcade.
 for(let j=0;j<24;j++){
  const height=.86+j*.38,z=.62-j*.91;
  wall(A,'#b2603e',0,height-.4,z,6.44,.4);wall(A,'#ffe2ac',0,height-.081,z+.02,6.44,.08);slab(A,'#ffdaa1',0,height,z-.46,6.44,.93);
 }
 const D=-26.5;
 for(let k of [-1,1]){
  for(const [a,b,col] of [[3.2,3.5,ink],[3.5,4.54,'#615a5a'],[4.54,5,ink]]){
   face(col,A(k*a,.75,.73),A(k*b,.75,.73),A(k*b,10.12,-21.01),A(k*a,10.12,-21.01));
  }
  for(const x of [3.27,4.81]){
   face(umber,A(k*x,.8,.71),A(k*x,1.48,.71),A(k*x,10.87,-21.04),A(k*x,10.12,-21.04));
   K.beam(p,'#ffca62',k*x,1.48,.71,k*x,10.87,-21.04,.085,4);
  }
  box(p,clay,k*5.61,6.46,-14,1.2,12.8,24.9);
  box(p,amber,k*6,11.65,-14,1.9,.56,24.9);
  for(let j=0;j<6;j++)box(p,or,k*6.69,15.49,-4.4-j*4.31,.44,6.8,.49);
  face('#ffdfac',A(k*6.8,12,-4),A(k*6.8,18,-4),A(k*6.8,18,D),A(k*6.8,12,D));
 }
 slab(A,lim,0,10,-23.57,10.8,5.9);
 const tunnel=radius=>profile(0,17,radius,11.1,0,16);
 relief(tunnel(7.05),tunnel(7.05),-4,D,'#ffead5');
 relief(outside(11.65),outside(9.5),-4,-4,clay);
 relief(outside(9.5),outside(9.5),-4,-1.12,umber);
 const last=profile(0,17,7.08,11.1,0,32);
 relief(outside(9.5),last,-4.01,-4.01,'#fa8a51');
 for(let j=0;j<=5;j++){
  let z=-4.25-j*4.4;
  relief(tunnel(7.16),tunnel(7.16),z,z-.45,j===5?scarlet:rose);
 }
 // Two smaller arched galleries on either side. Inset navy oval posters.
 function poster(x,y,z,a,b){
  medal(x,y,z,a,amber,15,b/a);medal(x,y,z+.05,a-.25,ink,15,(b-.3)/(a-.25));
  for(let i=-1;i<=1;i++){
   const Y=y+i*.58;
   face([aqua,sky,saffron][i+1],A(x-a*.7,Y,z+.12),A(x,Y+.12*i+.13,z+.12),A(x+a*.7,Y-.3*i,z+.12),A(x,Y+.72,z+.12));
  }
 }
 for(const k of [-1,1]){
  poster(k*7.96,7.62,-.58,1.83,3.11);
  for(let j=0;j<2;j++){
   let x=k*(15.24+7.62*j),h=14.15+j*.84,z=-1.51+j*.53;
   let curve=d=>profile(x,h,d,.46,0,14);
   trim(curve,[[3.95,z-5.6],[3.95,z,apricot],[3.61,z+.28,saffron],[3.35,z,clay],[3.13,z-1.43,scarlet],[2.95,z-2.75,apricot]]);
   const back=d=>profile(x,h-3.46,d,.37,0,14);
   trim(back,[[3.36,z-4.72],[3.36,z-3.41,apricot],[3.07,z-3.02,amber],[2.87,z-3.08,apricot],[2.54,z-4.17,rust]]);
   wall(A,umber,x,.1,z-5.9,7.8,10.3);
   for(let i=-2;i<=2;i++){
    const xx=x+i*1.04,y=11.9+j*.84-.24*i*i;
    wall(A,sky,xx,10.16,z-5.05,.98,y-10.16);
    wall(A,amber,xx+.49,10.16,z-5.04,.13,y-10.16);
   }
   wall(A,glass,x,.1,z-5.71,4.8,6.7);
   wall(A,sky,x-1,.38,z-5.6,.29,4.6);
   poster(x,7.46,z-2.91,2.48,3.03);
  }
 }
 // Paired curves of the lower storefronts, including the blue scalloped canopies.
 for(let k of [-1,1])for(let j=0;j<4;j++){
  const angle=-.12+k*(j+.5)*.145,px=785+k*(26+8.4*(j+.5)),pz=992-.12*(px-785)+.59*(j+.5)**2;
  const Q=frame(px,pz,angle),q=block(px,pz,angle),C=k===1?'#74bde7':or,F=k===1?'#accfeb':amber;
  box(q,C,0,5.25,-5,9.3,10.47,9.98);
  box(q,W,0,10.62,-5,9.5,.35,10.2);
  slab(Q,'#9ba2a3',0,10.85,-5,8.9,8.85);
  wall(Q,ink,0,.48,.12,7.6,8.22);
  wall(Q,glass,0,.66,.15,7.06,7.78);
  for(const x of [-1.71,0,1.71])wall(Q,'#90bfca',x,.78,.18,.125,7.37);
  wall(Q,C,0,4.43,.21,7.18,.48);
  box(q,F,-4.19,5.42,.11,1.17,10.84,1.13);
  box(q,W,-4.19,10.91,.11,1.41,.34,1.45);
  for(let i=0;i<12;i++){
   const Q0=(u,f)=>Q((i-6+u)*.606,4.36+1.22*cos(f),.1+1.75*sin(f));
   for(let b=0;b<3;b++)face(i%2?W:k===1?'#388fc7':scarlet,Q0(0,b*PI/6),Q0(0,(b+1)*PI/6),Q0(1,(b+1)*PI/6),Q0(1,b*PI/6));
  }
 }
 // Curved planting beds follow the tangent to each shopfront.
 for(const k of [-1,1]){
  const P=(theta,R,y)=>A(k*(27+R*sin(theta)),y,R*(1-cos(theta))+1.9+(R-38));
  for(let j=0;j<14;j++){
   const a=j*.044,b=a+.044;
   for(const [R,S,y,h,C] of [[38,38,.58,1.36,lim],[40,40,.58,1.36,'#db9568'],[37.85,40.15,1.36,1.36,W],[38.23,39.77,1.46,1.46,'#558a46']])
    face(C,P(a,R,y),P(b,R,y),P(b,S,h),P(a,S,h));
   const pt=P((a+b)/2,39,1.63);cyl(r,j%2?'#b0c747':'#70a14d',...pt,.75,1.06,.79,6);
   const bloom=P(b,39.66,1.98);cyl(r,j%3===0?'#ffa05f':'#fff0a1',...bloom,.25,.31,.46,5);
  }
 }
 // Fan paving, low fluted flower boxes and slender ornamental trees.
 discs(795,1005,-.19,.48,[[48,'#dfa987',.622],[46.8,'#ffddad',.669],[38.5,'#e4ae87',.72],[37.35,'#ffdbab',.76]]);
 for(let i=0;i<24;i++){
  const Q=frame(795,1005,-.19),f=(a,d)=>Q(d*cos(a),.78,.48*d*sin(a));
  const a=(i+.28)*PI/24;
  face('#f6c995',f(a,17),f(a,37),f(a+.009,37),f(a+.009,17));
 }
 for(const k of [-1,1])for(let j=0;j<2;j++){
  const tree=A(k*(19+j*15),0,4+5*j);
  const h=9+j*.4;
  for(const [a,b,y,c] of [[3,2.44,1.24,lim],[3.08,3.07,1.88,W],[2.84,2.76,2.11,'#72aa4e']])cyl(r,c,tree[0],y,tree[2],a,b,y>1.8 ? .26 : 1.14,14);
  cyl(r,'#96563d',tree[0],4.42,tree[2],.15,.37,6.38,6);
  for(let i=0;i<5;i++){
   const X=tree[0]+1.35*cos(i*PI*.4),Z=tree[2]+1.35*sin(i*PI*.4);
   K.beam(r,'#96563d',tree[0],4.65,tree[2],X,h-1.26,Z,.12,4);
   K.ball(r,['#96bf48','#ffbb3d','#67a350','#f79842','#b3d25c'][i],X,h-1+cos(i*4.7),Z,1.37,1.97,1.37,5);
  }
  for(let i=0;i<9;i++)cyl(r,i%2?'#ff8887':'#f5c653',tree[0]+2.18*cos(i*PI*2/9),2.38,tree[2]+2.18*sin(i*PI*2/9),.42,.31,.48,4);
 }
 }
 // Triangular fabric shades either side of the fountain.
 for(let k of [-1,1])for(let j=-2;j<=2;j++){
  const P=frame(755+k*21+j*4.6,914-k*14+j*6,-.65),top=P(0,7.6,0);
  const pts=[P(-4,4,-3.7),P(-4,4,3.7),P(4,4,3.7),P(4,4,-3.7)];
  pts.forEach((pt,i)=>face([sun,blue,W,sea][(j+i+4)%4],pt,pts[(i+1)%4],top));
  cyl(r,lim,top[0],3.6,top[2],.28,.3,7,5);
 }
 // Turquoise bronze twin lanterns follow the lane, as in rainbow.webp.
 for(const [x,z,t] of [[661,1007,-.48],[673,1002,-.48],[694,983,-.89],[717,954,-.89],[742,948,-.89],[810,940,0],[828,944,0]]){
  const P=frame(x,z,t);
  cyl(r,'#218c94',x,4.46,z,.16,.26,8,6);
  cyl(r,'#1e9ca5',x,1.33,z,.43,.66,1.71,6);
  cyl(r,'#ffca62',x,2.15,z,.47,.49,.24,6);
  cyl(r,'#fff0a1',x,8.55,z,.19,.22,.45,6);
  for(const k of [-1,1]){
   const neck=(u,v)=>P(k*.92*(1-cos(u)),7.49+.69*sin(u)+v,0);
   for(let j=0;j<6;j++){
    const a=j*PI/6,b=(j+1)*PI/6;
    face('#d49257',neck(a,0),neck(b,0),neck(b,.15),neck(a,.15));
   }
   cyl(r,'#bb794e',...P(1.84*k,7.32,0),.2,.81,.5,7);
   K.ball(r,'#fff0a1',...P(1.84*k,7.02,0),.46,.38,.46,5);
  }
 }
 for(const [x,z] of [[706,899],[722,885],[729,892],[721,915],[755,952],[811,946]]){
  cyl(r,'#995745',x,4,z,.28,.67,8.4,6);
  cyl(r,'#4d9662',x,.85,z,2.8,3.1,.45,8);
  for(let j=0;j<9;j++){
   const P=frame(x,z,j*PI*2/9),h=j%2===0?9.56:10.72;
   const base=P(0,8,0),l=P(-1.13,h,2),m=P(0,h+.45,2.7),n=P(1.13,h,2),tip=P(0,h-2.27,5.2);
   face('#5fa659',base,l,m);face('#37945e',base,m,n);
   face('#91c858',m,l,tip);face('#5fa659',n,m,tip);
  }
 }
 for(const [C,verts] of bins){
  const G=new T.BufferGeometry();
  G.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  G.computeVertexNormals();mesh(r,C,G,0,0,0);
 }
};
