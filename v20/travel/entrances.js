// The upper glass arcade and the lower sculpture are separate landmarks.
// Keep the gallery's centreline pointing through the tower at the ship's bow.
window.buildGate=function(K){
 const {T,g,group,box,ball,cyl,beam,face}=K,{cos,sin,PI,atan2}=Math;
 const p=group(g),{plots:{gate:[x,z],wonder:[a,b,s]}}=window.SURVEY;
 p.name='portal';p.rotation.y=atan2(x-(a+87*s),z-(b+38*s));
 const red='#ef493c',red2='#b92f36',blue='#3559a5',navy='#253251',gold='#ffc03c',white='#fff6dd',aqua='#86d1e4';
 const bins=new Map();
 function draw(c,...ps){if(!bins.has(c))bins.set(c,[]);let a=bins.get(c);for(let i=2;i<ps.length;i++)a.push(...ps[0],...ps[i-1],...ps[i])}
 const polar=(r,k,t)=>[r*cos(t),6.2+r*sin(t),k];
 function ring(r1,r2,z1,z2,c,start=-.46,end=PI+.46){
  for(let i=0;i<46;i++){
   let t=start+(end-start)*i/46,u=t+(end-start)/46;
   draw(c,polar(r1,z1,t),polar(r2,z2,t),polar(r2,z2,u),polar(r1,z1,u))
  }
 }
 // Skylight, curved mullions, galleries and rear arch.
 ring(17.2,17.2,-15,14,'#74bace',0,PI);
 // A second return on the inside keeps the skylight legible on the
 // walk-through camera, where the outer ribs sit behind the glazing.
 for(let i=0;i<=10;i++){
  const z=-15+2.9*i;
  ring(17.22,17.48,z,z+.39,white,0,PI);
  if(i>0&&i<10)ring(17.04,17.04,z,z+.31,'#d8f0ee',0,PI);
 }
 for(let i=1;i<20;i++){
  const a=PI*i/20;
  draw(white,polar(17.02,-13,a-.006),polar(17.02,13,a-.006),
   polar(17.02,13,a+.006),polar(17.02,-13,a+.006));
 }
 for(let i=0;i<21;i++){const t=i*PI/20;beam(p,'#d8f0ee',...polar(17.56,-15,t),...polar(17.56,14,t),.16,4)}
 for(let d of [-1,1]){
  let k=14*d;
  ring(18,20.6,k,k,'#ff5540');ring(20.6,20.6,k,k-2.65*d,red2);
  ring(18,18,k,k-1.48*d,'#95333a');
  ring(17.3,18,k-.82*d,k-.82*d,blue);ring(9.45,17.3,k-1.16*d,k-1.16*d,d===1?'#343851':'#a83636');
  ring(11.6,13.65,k+.24*d,k+.24*d,'#5784e4');ring(13.65,13.65,k+.24*d,k-1.22*d,navy);
  ring(11.6,11.6,k+.24*d,k-.86*d,blue);ring(9.2,9.96,k-.78*d,k-.78*d,red);
  ring(9.2,9.2,k-.8*d,k-3*d,'#eb994a');
  // Inset metal returns pick up the daylight on the curved fascia.
  ring(20.33,20.58,k+.03*d,k+.02*d,red,-.29,PI+.29);
  ring(13.48,13.66,k+.29*d,k+.3*d,gold,-.45,PI+.45);
  ring(9.98,10.18,k-1.06*d,k-1.15*d,gold);
  // Flecks on the red arc form three staggered rows like the real gate.
  for(let j=0;j<42;j++){
   const a=(j+.47)*PI/42;
   for(const s of [-1,1]){
    const t=a+s*.011,r=19.3+s*(.66+.12*sin(j*3));
    draw(j%4?white:gold,polar(r-.15,k+.08*d,t),polar(r,k+.08*d,t-.008),
     polar(r+.15,k+.08*d,t),polar(r,k+.08*d,t+.008));
   }
  }
  for(let i=0;i<37;i++){
   const a=(i+.5)*PI/37,lamp=polar(19.34,k+.27*d,a);
   for(let j=0;j<6;j++){
    const rim=t=>polar(19.34+.19*sin(t),k+.08*d,a+.01*cos(t));
    draw(gold,lamp,rim(j*PI/3),rim((j+1)*PI/3));
   }
  }
  box(p,navy,d*15,3.24,0,7,6.48,27);
  for(let h of [3.65,6.55])box(p,white,d*14,h,0,7,.53,27);
  for(let j=0;j<=10;j++)box(p,white,d*11.5,3.34,j*2.5-12.5,.39,6.7,.34);
  // Continuous handrail and recessed shop glazing inside the arcade.
  for(let i=0;i<10;i++){
   const z=-12.5+2.5*i;
   draw('#32789b',[11.46*d,.58,z+.26],[11.46*d,.58,z+2.24],
    [11.46*d,3.26,z+2.24],[11.46*d,3.26,z+.26]);
   draw('#81bcc5',[11.17*d,3.92,z],[11.17*d,3.92,z+2.5],
    [11.17*d,4.83,z+2.5],[11.17*d,4.83,z]);
  }
  box(p,white,11.16*d,4.86,0,.13,.16,25.1);
  // Paired ribbon wings curl up at the outer ends.
  for(let i=0;i<27;i++){
   const A=i/27,B=(i+1)/27;
   const at=(t,h,v)=>[d*(14+t*25),h,12.3+t*6-2*sin(PI*t)+v];
   for(let [color,h,w,y,ph] of [[navy,3.9,3.9,-1,0],[gold,3,2.69,0,1],[blue,5.12,.44,.22,1],[red,9.47,2.05,-.3,-1]]){
    const H=t=>h+ph*1.43*sin(PI*1.48*t);
    draw(color,at(A,H(A)-w,y),at(B,H(B)-w,y),at(B,H(B)+w,y),at(A,H(A)+w,y));
    // Clip the wing roofs at the side of the rotunda. They previously
    // pierced the glass when viewed from inside the arcade.
    if(i>3)draw(color===red?'#ff9270':white,at(A,H(A)+w,y),at(B,H(B)+w,y),at(B,H(B)+w,-13),at(A,H(A)+w,-13));
    if(i===4)draw(color,at(A,H(A)-w,y),at(A,H(A)+w,y),at(A,H(A)+w,-13),at(A,H(A)-w,-13));
    if(i===26)draw(color,at(B,H(B)-w,y),at(B,H(B)+w,y),at(B,H(B)+w,-13),at(B,H(B)-w,-13))
   }
  }
  for(let i=0;i<6;i++)box(p,'#32789b',d*(24+i*2.36),2.36,13.8+i*.7,2.1,4.28,.55)
 }
 // Graded paving in the upper square, paired palms and the coloured canopy.
 for(let [w,d,c,h] of [[66,40,'#d69077',.2],[63,38,'#f7c18e',.25],[57,36,'#ffdfb1',.29]]){
  cyl(p,c,0,h,42,w,w,.15,64).scale.z=d/w
 }
 for(let t=-3;t<=3;t++)for(let j=0;j<=4;j++){
   let x=t*8,z=19+j*8;
   box(p,(j+t)%2?'#efd5ad':'#f1c59a',x,.37,z,7.91,.08,7.9);
 }
 for(let d of [-1,1]){
   for(let i=0;i<3;i++){
    let x=d*(17+i*5),z=25+i*15,h=12+i*2.8;
    cyl(p,'#d25b3c',x,1.06,z,4.1,3.3,1.3,16);
    cyl(p,'#ffbc6e',x,1.8,z,4.34,4.03,.31,16);cyl(p,'#69b74f',x,2.1,z,3.66,4.08,.52,16);
    // Two clipped tiers sit low enough for a clear view through the gate.
    const bed=(a,r,b)=>[x+r*cos(a),b,z+r*sin(a)];
    for(let j=0;j<16;j++){
     const a=j*PI/8,b=a+PI/8,m=(a+b)*.5,y=3.08+.15*sin(j*1.9);
     const peak=bed(m,2.68,y);
     draw(j%2?'#548f47':'#7fba51',bed(a,3.54,2.28),bed(b,3.54,2.28),peak);
     draw('#93c95b',bed(a,1.04,2.32),bed(b,1.04,2.32),peak);
     draw('#689342',bed(a,1.04,2.32),bed(a,3.54,2.28),peak);
     draw('#669c47',bed(b,3.54,2.28),bed(b,1.04,2.32),peak);
     if(j%3===1)cyl(p,j%2?'#ff9972':'#ffdc77',...peak,.36,.2,.31,4);
    }
    cyl(p,'#977257',x,h/2+1,z,.51,.98,h,9);
    for(let j=0;j<6;j++)cyl(p,'#b99468',x,2+j*1.43,z,.89,.98,.21,8);
    for(let j=0;j<18;j++){
     const a=j*2.4,l=5+2*sin(j*.43);
     const Q=(r,k)=>[x+r*l*cos(a)+k*sin(a),h+1+2.45*sin(PI*r)+r*1.63*cos(j*.9)-1.4*r*r-0.27*Math.abs(k),z+r*l*sin(a)-k*cos(a)];
     for(let k of [-1,1])for(let n=0;n<4;n++){
      let a=n/4,b=(n+1)/4;
      draw(k===-1?'#047966':j%2?'#48a64f':'#8cc73f',Q(a,0),Q(a,.77*k*sin(a*PI)),Q(b,.77*k*sin(b*PI)),Q(b,0))
     }
    }
   }
 }
 // Axial strip and fine stone joints on the pedestrian approach.
 for(let j=0;j<9;j++)for(let i=-4;i<=4;i++){
  const x=i*5,z=55+j*5;
  draw((i+j)%2?'#f4d1a4':'#f6d8af',[x-2.45,.4,z],[x-2.45,.4,z+4.93],[x+2.45,.4,z+4.93],[x+2.45,.4,z])
 }
 for(const d of [-1,1]){
  for(const x of [.6,1.15])box(p,'#cda681',x*d,.434,62,.12,.025,73);
  for(let i=0;i<3;i++){
   // Keep the sail, its mast and the three palm beds in separate rows.
   const x=d*(29+i*6),z=30+i*10;
   const corners=[[-4.7,4],[4.7,4],[4.7,-4],[-4.7,-4]].map(([u,v])=>[x+u,7.2,z+v]);
   for(let j=0;j<4;j++)draw(j%2?'#ffdd5d':'#ffad38',[x,8.8,z],corners[j],corners[(j+1)%4]);
   cyl(p,'#1a8f97',x,4.6,z,.22,.32,8.5,6);
   for(const s of [-1,1]){
    const seat=x+s*2.47;
    box(p,'#a8583d',seat,.76,z,1.02,.86,4.36);
    box(p,'#efb675',seat,1.25,z,1.32,.21,4.72)
   }
  }
 }
 // The real plaza and red tunnel are on opposite ends of the gallery.
 box(p,'#efd1a0',0,.15,-8,23,.4,69);box(p,'#fff2d1',0,.41,-10,14,.12,70);
 for(let i=-5;i<=4;i++)box(p,'#d9b394',0,.51,i*5,14,.08,.24);
 for(let d of [-1,1])for(let i=0;i<4;i++){
   let z=19+i*6,x=d*11.6;cyl(p,'#247a89',x,2.39,z,.13,.23,4.74,6);
   ball(p,white,x,5,z,.53,.74,.53);cyl(p,gold,x,5.82,z,0,.76,.65,6)
 }
 // The skylight grid continues across the floor as stone inlays.
 for(let i=-2;i<=2;i++){
  const x=i*2.94;
  box(p,'#bf967a',x,.49,0,.13,.03,27.3);
  if(i)continue;
  for(let z=-10;z<=10;z+=5){
   for(const d of [-1,1])draw(d===1?blue:aqua,[0,.57,z-.94],[d*.6,.57,z],[0,.57,z+.94]);
  }
 }
 // Brick lining at the inner portal, framing the tower.
 for(let row=0;row<6;row++){
  const a=-14+row*1.22;
  ring(9.16,9.16,a,a+1.22,'#805748');
  for(let i=0;i<26;i++){
    const t=i*PI/20-.47+(row%2)*PI/40;
    ringSegment(9.12,a+.03,a+1.19,t,t+PI/20-.004,(row+i)%3?'#cf9b7d':'#e9b68e')
  }
  function ringSegment(r,u,v,t,q,c){draw(c,polar(r,u,t),polar(r,u,q),polar(r,v,q),polar(r,v,t))}
 }
 // Brass reveal at both ends of the brick passage.
 for(const z of [-14.03,-6.61]){
  ring(8.82,9.48,z,z,red2);
  ring(8.82,8.82,z,z+.26,'#ac5d43');
  ring(8.8,8.95,z+.27,z+.27,gold);
 }
 // Twin brass pendants, tucked close to the glazed galleries.
 for(const d of [-1,1]){
  for(let j=0;j<4;j++){
   let x=8.88*d,z=-5+j*5;
   cyl(p,'#247a89',x,2.84,z,.12,.23,5.15,6);
   cyl(p,'#3faaa9',x,.91,z,.38,.48,1.02,6);
   for(const s of [-1,1]){
    const foot=x+1.15*s;
    const arch=a=>[x+s*.575*(1-cos(a)),5.12+.68*sin(a),z];
    for(let n=0;n<6;n++){
     const A=arch(n*PI/6),B=arch((n+1)*PI/6);
     draw('#ce9754',A,B,[B[0],B[1]+.11,z],[A[0],A[1]+.11,z]);
    }
    cyl(p,'#ca8646',foot,4.93,z,.16,.58,.45,7);
    ball(p,white,foot,4.67,z,.34,.32,.34,5);
   }
   cyl(p,'#9c6145',x,1.1,z+1.05,.79,.55,1.15,8);ball(p,'#42a858',x,1.98,z+1.05,.92,.81,.86,6);
  }
 }
 // End the arcade before the vehicle crossing. Beyond this point the
 // pedestrian strip is painted on the ground, flush with the roadway.
 box(p,'#dca678',0,.24,-39,21,.45,6);
 for(let i=0;i<2;i++)box(p,i?'#ededc6':'#ffe8bf',0,.53,-34.1-i*3.5,17.8,.12,3.42);
 for(let d of [-1,1])for(let i=0;i<2;i++){
   cyl(p,'#cc7e58',d*10,1.1,-21-5*i,1.92,1.43,2,10);
   ball(p,'#38965f',d*10,2.8,-21-5*i,2.13,2.22,2.1)
 }
 for(const d of [-1,1]){
   let x=d*16,z=-28,h=18;
   cyl(p,'#9a7251',x,h/2,z,.44,.8,h,8);
   for(let i=0;i<14;i++){
     let a=i*2.4,l=6+sin(a*4)*1.9;
     const pt=(u,v)=>[x+l*u*cos(a)+v*sin(a),h+2.1*sin(PI*u)-u*(.8+2.5*cos(i*.45))-.3*Math.abs(v),z+l*u*sin(a)-v*cos(a)];
     for(let e of [-1,1]){
      draw(e<0?'#278154':'#86bd4d',pt(0,0),pt(.55,.91*e),pt(.55,0));
      draw(e<0?'#177859':'#489649',pt(.55,0),pt(.55,.91*e),pt(1,0));
     }
   }
 }
 for(let [c,pts] of bins){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.computeVertexNormals();K.mesh(p,c,geom)}
};

// Hand-faceted pink breaching dolphins on blue and lavender wave sculpture.
window.buildSculpture=function(K){
 const {g,cyl,group,mesh,T}=K,{sin,cos,PI}=Math,tau=PI*2;
 const p=group(g,0,.54,0);p.name='sculpture';p.rotation.y=.09;
 // The paved roundabout surrounds the sculpture.
 for(let i=0;i<3;i++)rim(-5,3,41-i*2,21-i,.11+i*.054,.042,['#c48564','#fff3d3','#f7c99a'][i]);
 for(let j=0;j<3;j++)rim(0,-3,34-j*2,15-j,.29+j*.073,.072,['#d19c77','#fff1ca','#ffdaac'][j]);
 for(let j=0;j<15;j++){const t=(j+.5)*Math.PI/15;K.beam(p,'#eec69e',19*cos(t),.55,7*sin(t),32*cos(t),.55,13*sin(t)-3,.085,4)}
 const pig=new Map();
 function tri(c,...vs){if(!pig.has(c))pig.set(c,[]);pig.get(c).push(...vs.flat())}
 function rim(x,z,w,d,h,f,c){const o=cyl(p,c,x,h,z,w,w,f,44);o.scale.z=d/w}
 rim(0,0,18,8,.64,1.25,'#aea4e4');rim(0,0,17.3,7.4,1.29,.21,'#fff8e6');rim(0,0,15,6.5,1.44,.36,'#5e92e1');
 const crest=(a,b,t,s,h)=>[a*cos(t)*(1+.04*sin(3*t)),h+s*(.8+.5*sin(t*3)+.27*cos(5*t)),b*sin(t)];
 for(const [a,b,h,s,pal] of [[18,8,.3,1.4,['#7874cf','#c4bdfa','#d6ecff']],[13.7,5.8,1.33,2.22,['#1847b5','#559bfc','#afe5ff']],[11,4.6,2.03,2.94,['#3e48c8','#70ccff','#a9ddff']]]){
  for(let i=0;i<52;i++){
   const pt=(q,t)=>crest(a-t*2,b-t*1.54,q*tau/52,s*t,h);
   for(let j=0;j<3;j++){
    let l=j/3,k=(j+1)/3,A=pt(i,l),B=pt(i,k),C=pt(i+1,k),D=pt(i+1,l);
    tri(pal[j],A,B,D);tri(pal[j],D,B,C)
   }
  }
 }
 function spindle(frames,colors,segments=8){
  const circles=frames.map(([x,y,z,r,d],i)=>{
   const u=frames[Math.max(0,i-1)],v=frames[Math.min(frames.length-1,i+1)],a=Math.atan2(v[1]-u[1],v[0]-u[0]);
   return Array.from({length:segments},(_,j)=>{
    const t=j*tau/segments+.19;return [x-r*sin(a)*cos(t),y+r*cos(a)*cos(t),z+d*sin(t)]
   })
  });
  for(let i=0;i<frames.length-1;i++)for(let j=0;j<segments;j++){
   const k=(j+1)%segments,a=circles[i],b=circles[i+1],f=colors[i%colors.length];
   tri(f[j%f.length],a[j],a[k],b[k]);tri(f[(j+1)%f.length],a[j],b[k],b[j])
  }
 }
 const blue=[['#374cc8','#4282e3','#66cdff','#3288ec'],['#376ad6','#5bc0fc','#98defe','#4290ff']];
 for(let k=-1;k<=1;k+=2)spindle([[-13,3,k*3,.1,.1],[-10,6,k*3.5,.72,.53],[-7,7,k*3.9,.83,.58],[-2,5,k*4.6,1.1,.8],[6,3.7,k*4.2,.8,.6],[11,5,k*3.4,.37,.33],[13,7,k*2,.08,.09]],blue,5);
 function leap(x,y,z,s){
   const point=(a,b,h,r=.08,d=r)=>[x+s*a,y+s*b,z+s*h,r*s,d*s];
   const mag=['#712786','#ab3692','#ed489d','#fd63b0','#ef64ae','#8046a3'],coral=['#ca3958','#f25f59','#ff9662','#ffbc62','#f4786e','#f95e88'],apricot=['#e76e46','#ff9649','#ffd06b','#ffb551','#fe7044','#fc8974'];
   spindle([point(4,0,0),point(1.5,1.9,0,.78,.76),point(-1,4.1,0,1.39,1.26),point(-2.3,7.7,0,1.72,1.5),point(-2.4,10.2,0,1.7,1.38),point(-1.6,11.54,0,1.28,1.06),point(-.37,12,.08,.56,.41),point(1.2,12.9,.1,.11,.1)],[mag,mag,mag,coral,apricot,coral,apricot],9);
   for(let k of [-1,1]){
    spindle([point(2.5,1.2,0,.36,.34),point(4.8,1.62,k*.92,.84,.6),point(6.8,2.64,k*2.07)],[mag,mag],5);
    spindle([point(-2.12,9,k*1.02,.72,.67),point(-1.38,8,k*2.47,.86,.41),point(-.35,6.03,k*3.08)],[coral,mag],5)
   }
   spindle([point(-3.18,8.7,0,1.1,.72),point(-4.5,9.9,0,.78,.34),point(-5.22,11.5,0)],[coral,apricot],5);
 }
 leap(-1.8,3.42,-.81,1);leap(2.14,3.22,1.07,.7);leap(5.42,3.27,-1.3,.8);
 for(const [c,arr] of pig){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));geom.computeVertexNormals();mesh(p,c,geom)}
};
