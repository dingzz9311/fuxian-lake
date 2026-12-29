// Summer atlas • architectural groups. Dimensions are local, +Z = courtyard.
// Sloped roofs, curved plates and facade reveals are geometry, including the back elevations.
(()=>{
'use strict';
window.buildHotel=function buildHotel(id,K){
 const {T,g,mesh,box,cyl,ball,beam,group}=K;
 const {PI,cos,sin,hypot}=Math;
 const W='#fffef1',ivory='#ffecc4',stone='#efc4a3',clay='#df9465',tile='#cd6e4e',red='#d52e42',coral='#fc7f50',peach='#ffb079',pink='#ed7998',amber='#feb33c',honey='#ffd96a',green='#359564',leaf='#a5cc55',palm='#117469',wood='#865450',slate='#5b7195',roof='#394e72',metal='#9bb9c9',dark='#1b3856',glass='#4384a4',aqua='#59cdd2',pool='#34bace',foam='#d6f3f0',blue='#377fcf';
 const palette=['#68c7ca','#8ecfdf','#a6dcd3','#97ceea','#ffe5a4','#feb480','#f39098','#f6b7c1'];
 // Batch the panel work by pigment. All facets have independent normals.
 const bins=new Map(),windowBatches=[],lamp='#ffdb85';
 // Bake a few groups of rooms from their own origins. The atlas uses the
 // local origin to vary window warmth. Both sides of a pane stay together.
 const guestRooms=id==='baoli'||id==='dolphinHotel';

 function panel(color,...p){
  if(guestRooms&&color===glass){
   const [x,y,z]=p[0],slot=Math.abs(Math.round(x*17+y*41+z*23))%23;
   const b=windowBatches[slot]||(windowBatches[slot]={origin:p[0],data:[]});
   const [u,v,w]=b.origin;
   for(let i=2;i<p.length;i++){
     for(const [X,Y,Z] of [p[0],p[i-1],p[i]])b.data.push(X-u,Y-v,Z-w)
   }
   return
  }
  let a=bins.get(color);if(!a){a=[];bins.set(color,a)}
  for(let i=2;i<p.length;i++)a.push(...p[0],...p[i-1],...p[i]);
 }
 function basis(x,z,angle=0){
  let C=cos(angle),S=sin(angle);
  let pt=(a,y,b)=>[x+a*C-b*S,y,z+a*S+b*C];
  let F=(co,...vs)=>panel(co,...vs.map(q=>pt(...q)));
  let B=(co,a,y,b,l,h,d)=>{let m=box(g,co,...pt(a,y,b),l,h,d);m.rotation.y=-angle;return m};
  let R=(co,X,Y,Z,U,V)=>F(co,[X,Y,Z],[X+U,Y,Z],[X+U,Y+V,Z],[X,Y+V,Z]);
  let A=(co,a,b,r)=>beam(g,co,...pt(...a),...pt(...b),r,4);
  return {pt,F,B,R,A}
 }
 function axis(x,z,u,v){return {...basis((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),L:hypot(x-u,z-v)}}
 function bush(x,z,size,color=green){
  let m=mesh(g,color,new T.IcosahedronGeometry(1,0),x,size*.87,z);m.scale.set(size,.89*size,size*.94);m.rotation.y=x;
 }
 function cypress(x,z,h){
  cyl(g,wood,x,h*.21,z,.21,.27,h*.42,5);
  cyl(g,palm,x,h*.6,z,.55,h*.21,h*.57,6);
  cyl(g,green,x,h*.82,z,.02,h*.15,h*.47,6)
 }
 function hipped(w,h,d,base,high,mid,ridge,trim=ivory){
  const {B,F,A,L}=w;
  let a=L/2+.88,b=d/2+.9,n=Math.max(a-b*.92,.35),k=h+high;
  B(trim,0,h,0,a*2,.54,b*2);B(base,0,h-.46,0,a*2-.59,.38,b*2-.65);
  F(mid,[-a,h+.27,b],[a,h+.27,b],[n,k,0],[-n,k,0]);
  F(base,[a,h+.27,-b],[-a,h+.27,-b],[-n,k,0],[n,k,0]);
  F(ridge,[-a,h+.27,-b],[-a,h+.27,b],[-n,k,0]);F(base,[a,h+.27,b],[a,h+.27,-b],[n,k,0]);
  for(let s of [-1,1])for(let d of [-1,1])A(ridge,[s*a,h+.33,d*b],[s*n,k,0],.16);
  B(ridge,0,k,0,n*2+.4,.37,.48);
  if(id==='baoli'){
   // Follow the actual hips, along both the courtyard and the arrival side.
   const eave=(s,t,u)=>[s*(a+(n-a)*t),h+.32+(high-.27)*t,u*b*(1-t)];
   for(const u of [-1,1]){
    F(lamp,eave(-1,.045,u),eave(1,.045,u),eave(1,.086,u),eave(-1,.086,u));
    F(lamp,[-a,h-.23,u*(b+.04)],[a,h-.23,u*(b+.04)],[a,h+.02,u*(b+.04)],[-a,h+.02,u*(b+.04)])
   }
  }
 }
 function wing(x,z,X,Z,H,D,N,M,kind,nth=0){
  let b=axis(x,z,X,Z),{R,B,F,L}=b,a=L/2,d=D/2,df=H/M,dw=(L-.4)/N,arch=kind==='bay',bali=kind==='baoli',ea=kind==='emerald';
  let color=arch?'#ffe0c1':bali?stone:ea?'#fac498':ivory;
  B(color,0,H/2,0,L,H,D);
  // Two glazed short ends.
  for(let s of [-1,1])for(let j=0;j<M;j++){
   let X=(a+.08)*s,y=j*df+.65;
   F(glass,[X,y,-d*.7],[X,y+df*.64,-d*.7],[X,y+df*.64,d*.7],[X,y,d*.7]);
   F(dark,[X,y,-d*.7],[X,y,-d*.88],[X,y+df*.64,-d*.88],[X,y+df*.64,-d*.7])
  }
  for(let row=0;row<M;row++){
   let y=df*row+.10,h=df*.9;
   if(!ea){
    B(arch?ivory:W,0,y+.18,d+.48,L,.26,1.39);
    if(!arch)B(ivory,0,y+.22,-d-.12,L,.17,.44)
   }
   for(let k=0;k<N;k++){
    let l=-a+.23+k*dw,m=l+dw*.5,t=l+dw-.31,s=y+h-.43;
    // Rear elevation: dark inset, cool mullion and a few warm panes.
    R(dark,l+.17,y+.56,-d-.07,dw-.8,h-.72);
    R((k+row+nth)%7===0?honey:glass,l+.19,y+.63,-d-.15,dw*.36,h-.98);
    if(ea){
     R(dark,l+.1,y+.55,d+.09,dw-.59,h-.51);R((k+2*row)%8===1?honey:glass,l+.13,y+.65,d+.17,dw*.36,h-.76);
     R(ivory,l+.01,y+.37,d+.16,dw-.43,.29); continue
    }
    R(dark,l,y+.1,d+.06,dw-.33,h);
    R((k+2*row)%9===1?honey:glass,l+.28,y+.34,d+.15,dw*.33,h-.76);
    R(metal,t-.65,y+.31,d+.19,.29,h-.59);
    if(arch){
     // Recessed arches on the sunny courtyard, including the undersides.
     let Rr=(t-l)/2;
     for(let j=0;j<5;j++){
      let p=PI*j/5,q=PI*(j+1)/5,X=m-Rr*cos(p),U=m-Rr*cos(q),Y=s-.39+sin(p)*df*.24,V=s-.39+sin(q)*df*.24;
      F(palette[(row+1)%7],[X,Y,d+1.14],[U,V,d+1.14],[U,y+df+.03,d+1.14],[X,y+df+.03,d+1.14]);
      F(tile,[X,Y,d+.09],[U,V,d+.09],[U,V,d+1.14],[X,Y,d+1.14])
     }
     R(palette[row],l,y+.27,d+1.11,dw-.21,.59);
     R(ivory,l,y+.85,d+1.16,dw-.21,.13)
    }else{
     R(row%2===0?glass:pool,l,y+.33,d+1.09,dw-.21,h*.26);R(W,l,y+.29+h*.26,d+1.16,dw-.21,.14)
    }
   }
  }
  if(!ea)for(let k=0;k<=N;k++){
    let t=-a+k*dw+.2;
    B(arch?peach:ivory,t,H*.5,d+.63,.54,H,1.25)
  }
  if(arch){
    B(ivory,0,H+.08,0,L+.22,.51,D+.49);B(peach,0,H+.53,0,L-.72,.58,D-.7);
    let r=D*.32,span=L*.36;
    // Gently vaulted skylight, peach roof edges.
    for(let j=0;j<6;j++){
     let p=j*PI/6,q=(j+1)*PI/6,V=H+.84+1.87*sin(p),U=H+.84+1.87*sin(q),Y=r*cos(p),Z=r*cos(q);
     F(j===1?W:j===4?stone:ivory,[-span,V,Y],[span,V,Y],[span,U,Z],[-span,U,Z]);
     for(let t of [-span,span])F(amber,[t,H+.81,0],[t,V,Y],[t,U,Z])
    }
  }else if(ea)hipped(b,H,D,tile,2.8,'#c75a42',paperClay);
  else hipped(b,H,D,roof,3.6,slate,metal);
  return b
 }
 const paperClay='#fd986d';
 function frond(p,x,z,h){
   cyl(p,wood,x,h/2,z,.23,.42,h,7);
   for(let j=0;j<10;j++){
     const t=j*2.4+x,d=3.3+1.17*sin(j*3.1+x),v=[x,h,z],u=[x+d*.54*cos(t),h+1.23,z+d*.54*sin(t)],q=[x+d*cos(t),h-1.1+cos(j),z+d*sin(t)];
     for(let s of [-1,1])K.face(p,s<0?palm:green,[v,[u[0]+s*.88*sin(t),h+.45,u[2]-s*.88*cos(t)],q,u])
   }
 }
 function jewel(x,z,s=1){
  const a=group(g,x,0,z);a.scale.setScalar(s);
  box(a,'#f9ac88',0,12.7,0,6.9,25.4,9.3);
  box(a,'#ffce97',-.22,12.8,.24,6.17,25.5,9.1);
  for(let side of [-1,1]){
   box(a,glass,0,13,side*4.88,3.7,16,.14);
   for(let j=0;j<4;j++)box(a,j%2===1?pool:blue,0,6+j*3.92,side*4.99,2.96,2.6,.13);
   for(let i of [-1,1])box(a,ivory,i*2.48,12.6,side*4.86,.47,24.8,.49)
  }
  box(a,honey,0,24.7,0,7.25,1.1,9.63);box(a,ivory,0,25.65,0,7.96,.8,10.1);
  cyl(a,'#ac1039',0,27.6,0,4.08,2.26,3.09,8);cyl(a,'#fa2f47',0,30.13,0,2.55,4.08,1.98,8);
  cyl(a,red,0,31.24,0,1.73,2.57,.29,8);
  // A gold girdle and small crown facets on the red jewel.
  cyl(a,lamp,0,29.14,0,4.11,4.12,.22,8);
  for(let i=0;i<8;i++){
   const vertex=(j,r,h)=>[x+r*s*cos(j*PI/4),h*s,z+r*s*sin(j*PI/4)];
   panel(i%2?'#f77a84':'#fa525a',vertex(i,1.73,31.39),vertex(i+1,1.73,31.39),vertex(i,0,32.04))
  }
  beam(a,W,-2.8,29.06,2.92,-1.83,31.16,1.84,.29,4)
 }
 function turret(x,z,s=1){
  let a=group(g,x,0,z);a.scale.setScalar(s);
  box(a,stone,0,10.55,0,8.2,21.1,8.2);
  box(a,ivory,-.13,10.5,.18,7.46,21,8.1);
  for(let k of [-1,1]){
   box(a,glass,0,11,4.28*k,2.72,17,.18);box(a,dark,k*4.15,11,0,.17,16,1.91);
   for(let j=0;j<5;j++)box(a,stone,0,4+j*3.73,4.4*k,3.7,.55,.2)
  }
  cyl(a,slate,0,21.1,0,6.7,5.2,1.16,8);
  cyl(a,glass,0,23.04,0,4.08,4.08,2.77,8);
  cyl(a,metal,0,21.87,0,6.79,6.87,.36,8);
  for(let k=0;k<8;k++){
   let C=cos(k*PI/4),S=sin(k*PI/4);
   box(a,ivory,4*C,23.22,4*S,.38,2.55,.38)
  }
  // Warm light at the bell of the octagon. Leave dark gaps between the
  // metal tracery and the glazing so the window bays read at close range.
  cyl(a,roof,0,24.66,0,6.33,6.72,.52,8);
  cyl(a,lamp,0,24.64,0,6.5,6.72,.25,8);
  cyl(a,lamp,0,22.17,0,4.29,4.32,.22,8);
  cyl(a,slate,0,25.99,0,3.51,6.4,2.23,8);
  cyl(a,slate,0,29.12,0,.33,3.51,4.03,8);
  for(let k=0;k<8;k++){
   let C=cos(k*PI/4),S=sin(k*PI/4);
   beam(a,lamp,C*6.46,24.92,S*6.46,C*3.56,27.2,S*3.56,.117,4);
   beam(a,lamp,C*3.56,27.2,S*3.56,C*.27,31.32,S*.27,.117,4)
  }
  cyl(a,lamp,0,32,0,.1,.22,2.26,5);
 }
 function door(x,z,s=1,tint=roof){
  let a=group(g,x,0,z);a.scale.setScalar(s);
  box(a,glass,0,3.7,-3,15,7.3,1.2);
  for(let i=-3;i<=3;i++)box(a,ivory,i*2,3.7,-2.33,.17,7.3,.18);
  for(let d of [-8,-6,6,8]){
   box(a,stone,d,3.7,3,.91,7.4,1.15);box(a,ivory,d,1,3,1.19,2,1.43)
  }
  box(a,ivory,0,7.4,0,18.1,.66,9.18);
  for(let j of [-1,1])box(a,tint,4.5*j,9,0,9.88,.52,9.3).rotation.z=-.34*j;
  for(let i=0;i<3;i++)box(a,ivory,0,.57-.2*i,4.5+i,18+i,.31,1.09)
 }
 switch(id){
 case 'dolphinHotel':
  wing(-19,-20,19,-20,23,11,7,7,'bay');
  for(let side of [-1,1]){
   if(side<0){wing(-48,-2,-19,-20,21,11,6,7,'bay');wing(-54,20,-48,-2,17,10,5,4,'bay')}
   else{wing(19,-20,48,-2,21,11,6,7,'bay');wing(48,-2,54,20,17,10,5,4,'bay')}
   jewel(19*side,-15.1,1.06);jewel(44*side,-1.5,.94);jewel(54*side,19,.75);
   bush(36*side,1,2.15);bush(33*side,3,2.44);cypress(41*side,9,7);bush(44*side,18,2.67)
  }
  {
   const e=group(g,0,0,-25.6);e.rotation.y=PI;e.name='dolphin-arrival';
   const B=(...a)=>box(e,...a);
   B('#235988',0,10,.56,32,20,1.04);
   // Recessed double doors, brass pulls and a clerestory beneath the canopy.
   B(dark,0,3.12,1.28,13.3,5.98,.35);
   for(let i=-3;i<=3;i++){
    B(glass,i*1.84,2.65,1.53,1.72,4.59,.11);
    B('#1aaed2',i*1.84,5.51,1.57,1.74,.84,.1)
   }
   B('#103f67',0,2.65,1.62,.11,4.61,.11);
   B(lamp,0,5.02,1.69,13,.13,.11);
   for(const s of [-1,1]){
     B(lamp,s*.38,2.28,1.68,.14,1.72,.18);
     B(foam,s*7.02,3.61,16.62,.25,4.11,.18);
     B(lamp,s*7.02,5.58,16.69,.72,.68,.28);
     B('#1aaed2',s*9.09,6.43,10,.19,.28,17.8)
   }
   const arc=(x,y,z,w,h,c,r)=>{
    // A continuous moulding instead of twelve capped cylinders per arch.
    // A shared ring at each angle also prevents seams along the neon edge.
    const pts=[],n=w<1?10:16;
    const f=(i,d,v)=>[x+(w+d)*cos(i*PI/n),y+(h+Math.sign(h)*d)*sin(i*PI/n),z+v];
    const q=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
    for(let j=0;j<n;j++){
      const a=f(j,-r,r),b=f(j+1,-r,r),u=f(j,r,r),v=f(j+1,r,r);
      q(a,u,v,b);q(u,f(j,r,-r),f(j+1,r,-r),v);q(a,b,f(j+1,-r,-r),f(j,-r,-r))
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
    mesh(e,c,geo)
   };
   for(let s of [-1,1]){
     let x=s*19;
     jewel(x,-23,.966);
     B('#0063ad',x,15.2,2.83,4.73,15.8,.18);
     B('#0b9ad1',x,12.51,3,4.66,9.15,.18);
     for(let j=0;j<10;j++)ball(e,[W,amber,coral,foam][j%4],x+1.62*sin(j*3.71),8.39+j*1.26,3.15,.21+j%3*.18,.31,.16,6);
     ball(e,foam,x,18.65,3.13,1.85,.73,.36,8).rotation.z=.54;
     B(amber,x,23.43,2.88,5.14,.56,.45);
     for(let j of [3,16])B('#176194',s*7,3.42,j,1.11,6.71,1.12);
     B(blue,s*7,6.75,9.5,1.46,.69,17.3);
     frond(e,s*12,12,7.9);
     cyl(e,'#102c61',s*10,8.92,2.76,2.1,1.27,2.89,8);cyl(e,'#234384',s*10,10.8,2.76,1.17,2.13,.96,8)
   }
   for(let i=0;i<5;i++){
    const c=['#1aaed2','#84cfa8','#f6cc60','#ff9675','#f77a84'][i],y=8.04+i*3.02;
    B(c,0,y,1.74,31,.64,2);
    for(let j=-3;j<=3;j++){
     let x=j*4.37;
     B(peach,x-2.11,y+1.29,2,.36,2.86,1.34);
     B(glass,x,y+1.6,1.36,3.76,2.34,.15);
     B(ivory,x,y+1.68,1.52,.14,1.85,.18);
     B('#5094b2',x,y+.62,2.61,3.78,.75,.19);
     arc(x,y+2.27,2.77,2.18,.79,c,.27)
    }
   }
   arc(0,22.21,1.8,6.1,3.2,amber,.65);
   B(foam,0,6.79,9.78,17.7,.38,17.8);
   B('#0264a2',0,6.44,10,18.21,.79,17.76);
   for(let j=-5;j<=5;j++)arc(j*1.62,6.71,18.94,.81,-.52,aqua,.13);
   for(let j=0;j<12;j++){
     let t=(j+.5)*PI/12;
     B(j%2?'#27547a':'#4179a0',4.5*cos(t),7.05+3.05*sin(t),9.54,1.39,.19,12.3).rotation.z=Math.atan2(3.05*cos(t),-4.5*sin(t))
   }
   for(let i=0;i<5;i++)arc(0,7.13,3.38+i*3.09,4.57,3.13,i===4?lamp:dark,.15);
   for(const s of [-1,1]){
    B(lamp,s*7,6.69,18.99,3.78,.19,.14);
    for(const z of [5,9,13,17]){
      B('#144775',s*4.77,5.89,z,.97,.26,.97);
      B(lamp,s*4.77,5.71,z,.73,.19,.73)
    }
   }
   B('#07558d',0,6.51,18.97,12.81,1.78,.18);
   window.atlasLetter(K,e,'海豚湾酒店',0,6.56,19.11,1.86,1.47,ivory);
   cyl(e,'#debb98',0,.13,15,16,16,.21,28).scale.z=.66;
   cyl(e,green,0,.32,23,7,7,.24,20).scale.z=.44;
   for(let i=-2;i<=2;i++)ball(e,i%2?leaf:coral,i*2.65,.81,23,1.51,1,1.1,7)
  }
  // Broad turquoise podium, glass lantern and two deep blue jewels.
  box(g,ivory,0,3.52,-7,34,7,13);
  box(g,'#43bdb1',0,7.17,-7,33.8,.35,13.2);
  for(const [y,rt,rb,h,c] of [[3.45,10,10,6.9,glass],[7.11,10.44,10.44,.6,W],[7.9,9.34,9.92,1.18,dark],[8.8,6.6,9.36,.64,slate]]){
   cyl(g,c,0,y,-4,rt,rb,h,24).scale.z=.85
  }
  for(let i=0;i<13;i++){
   const a=i*PI/12;
   box(g,W,10*cos(a),3.5,8.52*sin(a)-4,.23,6.75,.23);
   beam(g,metal,9.92*cos(a),7.52,8.58*sin(a)-4,6.6*cos(a),9,5.6*sin(a)-4,.1)
  }
  for(let s of [-1,1]){
   const x=15*s;
   box(g,W,x,3.96,-2,7,8,8);
   for(let j=-1;j<=1;j++)box(g,glass,x+1.9*j,3.6,2.1,1.41,6,.25);
   cyl(g,'#243660',x,9.72,-2,2.71,1.47,3.45,8);cyl(g,'#515681',x,12.07,-2,1.77,2.72,1.25,8);
   for(let i=0;i<3;i++)bush(s*(22+3*i),5+i*1.4,2.39)
  }
  box(g,ivory,0,.56,8,14,1,6);
  for(let k=0;k<3;k++)box(g,W,0,.72-k*.22,11+k,14+k,.25,1.1);
  // Terrace at the foot of the lobby, before the separate thermal pools.
  {
   const p=group(g,0,0,27);p.name='show-pool';
   const rim=(t,s,y)=>{let a=2*PI*t,r=1+.1*cos(3*a)+.13*sin(4*a);return [s*r*32*cos(a),y,s*r*13.6*sin(a)]};
   for(let j=0;j<48;j++){
    const A=(s,y)=>rim(j/48,s,y),D=(s,y)=>rim((j+1)/48,s,y);
    for(let [r,u,h,b,c] of [[1.24,1.24,0,.35,stone],[1.24,1.04,.35,.35,ivory],[1.04,1,.35,.37,W],[1,.88,.37,.33,'#7be6e4'],[.88,0,.33,.33,'#24bde1']])
     K.face(p,c,[A(r,h),D(r,h),D(u,b),A(u,b)])
   }
   for(let i=0;i<32;i++)box(p,foam,25*sin(1.8*i),.41,8*cos(i),1+.87*sin(i),.05,.23);
   for(let i=0;i<5;i++){
     let x=-21+5*i;
     for(let s of [-1,1])box(p,W,x+2.5*s,2.23,-8,.39,4.4,.47);
     for(let j=0;j<8;j++){
       let a=j*PI/8;
       beam(p,i%2?blue:W,x+2.48*cos(a),4.4+2.38*sin(a),-8,x+2.48*cos(a+PI/8),4.4+2.38*sin(a+PI/8),-8,.33)
     }
   }
   cyl(p,blue,-11,1.03,-1,4.43,4.88,1.33,24);cyl(p,W,-11,1.73,-1,4.43,4.43,.16,24);
   let seal=group(p,-11,1.79,-1);seal.name='sea-lion';
   let fur='#364865';
   for(let s of [-1,1]){
    ball(seal,fur,s*1.07,.35,0,1.21,.34,.81,8);
    ball(seal,dark,s*1.14,3.33,0,.47,1.65,.58,8).rotation.z=-s*.91;
   }
   ball(seal,fur,0,1.89,0,1.36,1.96,1,10);
   ball(seal,fur,.22,3.66,0,.88,1.77,.72,10).rotation.z=-.21;
   ball(seal,fur,.62,5.12,0,1.09,1.09,.94,10);
   for(let s of [-1,1]){
    ball(seal,dark,.62+.53*s,5.3,.78,.16,.21,.16);
    ball(seal,'#dbc3a3',.62+s*.24,5.62,.79,.36,.4,.29)
   }
   ball(seal,dark,.62,5.99,.76,.28,.2,.22);
   let toy=group(seal,.62,7.16,.66);
   for(let i=0;i<8;i++)for(let j=0;j<6;j++){
     const pt=(u,v)=>[1.21*sin(v*PI/6)*cos(u*PI/4),1.21*cos(v*PI/6),1.21*sin(v*PI/6)*sin(u*PI/4)];
     K.face(toy,[W,red,W,amber,W,aqua,W,blue][i],[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)])
   }
   K.animate(seal,t=>{seal.rotation.z=.115*sin(2*t)});
   K.animate(toy,t=>{toy.position.y=7.16+2.4*Math.max(0,sin(t*2.1));toy.rotation.y=t*2.35});
   for(let j=0;j<5;j++){
     const bubbles=group(p,8+4*j,0,-2+sin(j*4)*5);
     for(let i=0;i<12;i++){
      let x=4.4*sin(i*1.48),z=2.49*cos(i),r=.31+.41*(1+sin(i*2.41)),y=.81+i*.51;
      ball(bubbles,[foam,'#c5f2fc','#ffdcec',W][i%4],x,y,z,r,r,r,7);
      ball(bubbles,W,x-.31*r,y+.42*r,z+.78*r,r*.23,r*.23,r*.23,5)
     }
     K.animate(bubbles,t=>{bubbles.scale.y=.7+.54*sin(t*2.8+j*2);bubbles.position.x=8+4*j+1.7*cos(t*2.8+j)})
   }
   for(let s of [-1,1]){
    for(let j=0;j<3;j++){frond(p,s*(37-j*2),-10+j*12,9);box(p,W,s*31,.79,6+j*2.11,4,.44,1.47)}
   }
  }
  break;
 case 'baoli':{
  // The plan forks at the lobby. The two through-wings frame a long
  // reflecting court towards the lake. A second court faces the road.
  function range(x,z,u,v,h,n,step=5){
    const w=wing(x,z,u,v,h,13,n,step,'baoli'),{B,F,L}=w;
    for(const t of [-1,1]){
     B('#283e57',0,h-.75,t*7.08,L+.65,.29,.76);
     for(let i=-1;i<=1;i++)B('#b0c6c7',i*L*.27,h-.9,t*7.21,.29,.74,.53)
    }
    for(let i=0;i<n;i++)for(let k=0;k<step;k++){
      let X=(i+.5)*(L-.4)/n-L/2+.2,Y=k*h/step+.59;
      const a=(L-.4)/n*.4;
      // Slightly projecting frames around recessed mint balcony glass.
      w.R((i+k)%3?'#74cfc6':'#96dfd4',X-a,Y,7.69,a*2,.78);
      w.R('#faf4da',X-a,Y+.77,7.73,a*2,.13);
      w.R('#645050',X-a,Y+2.82,7.74,a*2,.24)
    }
    if(n>=7){
     B(roof,0,h+3.1,0,L-13,.73,6);
     B('#59697a',0,h+3.57,0,L-14,.34,5);
     for(let i=-1;i<=1;i++)B('#344963',i*(L-14)/3,h+3.79,0,(L-15)/3,.14,4.32)
    }
  }
  // Share the angled right facade with the courtyard and its cameras.
  const {wall:[east,wallZ,endX,endZ]}=window.BAY;
  const west=east-38;
  range(-70,7,west,wallZ,19.6,9);
  range(west,wallZ,east,wallZ,21,8);
  range(east,wallZ,endX,endZ,20.2,10);
  range(41,20,55,49,14.8,6,4);
  range(-77,-1,-67,16,14.3,4,4);
  range(42,55,64,44,13.7,5,4);
  range(west+3,wallZ,20,-55,16,10,4);
  range(42,20,78,7,14.8,7,4);
  // Lanterns at the stair cores, each with a pointed octagonal cap.
  for(let [x,z,s] of [[-70,8,.76],[west,wallZ,1],[east,wallZ,1],[40,20,.94],[54,49,.74],[20,-55,.73]]){
    turret(x,z,s*1.10);
    for(let d of [-1,1]){
     box(g,'#eab697',x+3.58*d*s,10*s,z+4.08*s,.52*s,20*s,.51*s);
     box(g,'#f6ba74',x,24.32*s,z+d*4.22*s,4.96*s,.31*s,.38*s)
    }
  }
  // Arrival court opposite the reflecting garden. The axis runs through the lobby.
  const entry=group(g,24.5,0,1);entry.rotation.y=PI-Math.atan2(38,33);entry.name='baoli-entry';
  const B=(...a)=>box(entry,...a);
  function disc(c,z,y,w,d){cyl(entry,c,0,y,z,w,w,.14,36).scale.z=d/w}
  disc('#e1bc9b',29,.17,23,15.7);disc(ivory,30,.26,13.6,7.42);disc('#78b85b',30,.38,13,6.98);
  B('#eac7a6',-3,.15,43,10,.27,13);
  for(let i=0;i<17;i++){
    let x=13.4*cos(i*PI/8.5),z=30+7.2*sin(i*PI/8.5);
    ball(entry,i%3?'#629a48':'#c4cc65',x,.84,z,1.76,1.05,1.32,8)
  }
  for(let s of [-1,1])for(let j=0;j<6;j++){
    let x=s*(23+2*sin(j)),z=19+4*j;
    ball(entry,j%3?green:leaf,x,1,z,2.72,2.14,2.29,8);
    if(j%2===0)frond(entry,x,z,8.96)
  }

  B('#5e423a',0,10,8,37,20,1.89);
  for(let i=-4;i<=4;i++){
    let x=i*3.99;
    for(let k=0;k<5;k++){
      let y=2.38+k*3.84;
      B((i+2*k)%4?'#264562':'#ab7861',x,y,9,3.54,3.61,.42);
      B(glass,x+.51,y+.33,9.29,1.68,2.64,.12);
      B('#dda982',x,y+1.79,9.2,4,.28,1.32);
      B('#9dd7d2',x,y-.99,9.91,3.66,.89,.14);
      B('#fdd387',x,y-.49,9.91,3.79,.105,.24);
    }
    B('#bc7f63',x-1.92,10.4,9.8,.46,20.7,.76);
  }
  for(let [y,w,z,d] of [[20,39,7.9,7],[21.3,25,9.1,8],[24,28,1.9,7]]){
    B(wood,0,y-.68,z,w-1.22,1.5,d-1);
    B(lamp,0,y,z,w,.36,d+.55);
    B(roof,0,y+1.18,z,w,.47,d+.4).rotation.x=.26;
    B(slate,0,y+2.29,z-d*.49,w,.33,.61);
    for(let i=-1;i<=1;i+=2)B(ivory,i*(w*.5-.23),y+1.51,z,.38,.35,d+.65).rotation.x=.26
  }
  B('#4d3427',0,3.62,10.13,10.8,5.7,.42);
  for(let i=-2;i<=2;i++)B(ivory,i*2.44,3.62,10.51,.19,5.22,.21);
  for(const s of [-1,1]){
    for(const u of [1.22,3.66]){
     B(glass,u*s,3.19,10.4,2.31,4.22,.09);
     B(lamp,u*s,5.73,10.46,2.28,.6,.13)
    }
    B(lamp,.32*s,3.02,10.71,.14,1.77,.14);
    B('#704630',s*5.28,3.88,10.48,.54,1.74,.36);
    B(lamp,s*5.28,3.88,10.74,.32,1.39,.23)
  }
  for(let i=0;i<5;i++)B(i%2?stone:ivory,0,.23+(4-i)*.2,11+i,13+i,.29,1.08);
  B(wood,0,6.6,17.4,14.2,.74,14.7);
  for(let s of [-1,1]){
    for(let z of [12,18,23.6]){
      B('#a8694a',s*5.9,3.29,z,1.03,6.58,1.03);B(stone,s*5.9,1.05,z,1.41,2.1,1.41);
      B(honey,s*5.9,5.71,z,1.44,.49,1.44)
    }
    B(slate,s*3.72,8.54,17.5,8.28,.47,15.88).rotation.z=-s*.39;
    B(lamp,s*3.72,8.54,25.5,8.28,.37,.31).rotation.z=-s*.39;
    B(amber,s*7.53,6.81,17.4,.35,.24,15.85);
    for(let j=0;j<5;j++)B(slate,s*3.72,8.8,11.3+j*3,8.2,.16,.14).rotation.z=-s*.39;
    for(let j=0;j<5;j++){let x=s*(13+j*2),z=12+j*1.51;ball(entry,j%2?leaf:green,x,1.72,z,2.5,2.6,2.4,7)}
  }
  for(const z of [13,17.4,21.8]){
    B('#643831',0,6.18,z,2.31,.32,1.81);
    B(lamp,0,5.93,z,1.92,.25,1.4)
  }
  B(slate,0,10.2,17.5,.6,.48,16.5);
  B(wood,0,7.54,24.75,8.44,1.39,.32);
  window.atlasLetter(K,entry,'宝麗湾酒店',0,7.5,25,1.28,1.22,honey);
  for(let i=0;i<14;i++)ball(entry,i%4?green:coral,10*cos(i*.449),1.32,30+4.53*sin(i*.449),2.23,1.16,1.96,7);
  for(let [x,z] of [[8,29],[-8,30],[16,20],[-16,17],[-21,30],[19,32],[11,42],[-15,40]])frond(entry,x,z,7.3+sin(x)*1.33);
  window.buildBayCourt(K);
  break;
 }
 case 'emerald':{
  // Jade-tinted balcony recesses, shell pink limestone and burnt-clay tiles.
  // The mountain-facing pair opens out slightly to preserve both elevations
  // from an orthographic street view. The lake wings extend behind the lobby.
  const sun='#ffc2a7',rose='#ec9a85',light='#ffdec1',redTile='#bb5241',
   redLight='#e97855',redDark='#973c36',blush='#f7ae97',jade='#59bcb3',
   sea='#237c88',mist='#9cded2',recess='#173e54',ochre='#d78c4d',shade='#a65049';
  const front=basis(0,0);
  function arch(b,color,cx,cy,z,r,h,side=1,depth=0){
   // Arc-shaped opening and the shadow under its shallow barrel vault.
   let F=b.F,at=i=>[cx-r*cos(i*PI/8),cy+h*sin(i*PI/8),z];
   for(let i=0;i<8;i++){
    const a=at(i),e=at(i+1);
    F(color,a,e,[e[0],cy+h+.04,z],[a[0],cy+h+.04,z]);
    if(depth)F(shade,a,[a[0],a[1],z-side*depth],[e[0],e[1],z-side*depth],e)
   }
  }
  function fenestration(b,D,count,main){
   const {B,R,F,A,L}=b;
   const H=19.5,a=L/2,d=D/2;
   B(sun,0,H/2,0,L,H,D);
   B(rose,0,.48,0,L+.25,.95,D+.24);
   for(let s of [-1,1]){
    const edge=(d+.68)*s;
    for(let r=0;r<6;r++){
     const y=.37+r*3.14;
     R(recess,-a+.19,y,s*(d+.05),L-.38,2.68);
     R(r===0?sea:jade,-a+.2,y+.09,s*(d+.13),L-.4,1.11);
     R(mist,-a+.22,y+1.13,s*(d+.23),L-.44,.105);
     B(blush,0,y-.05,s*(d+.33),L,.37,.74);
     if(r===0||r===5)B(light,0,y-.12,s*(d+.42),L+.14,.19,.96)
    }
    const step=(L-.48)/count;
    for(let u=0;u<=count;u++){
     const x=-a+.24+u*step;
     B(u===0||u===count?light:sun,x,H*.5,s*(d+.38),u===0||u===count?.6:.88,H,.91);
     if(u===count)continue;
     const cx=x+step*.5;
     if(main&&s>0){
      R(light,cx-.06,.38,edge,.105,16.68);
      for(let r=0;r<6;r++){
       const y=.37+r*3.14;
       R((u+r)%4===0?'#448794':'#28677a',cx-.15*step,y+1.21,edge-.06,step*.375,1.34)
      }
     }
     arch(b,blush,cx,17.89,edge+.18*s,(step-.71)/2,.86,s,.42);
     if(main&&s>0)arch(b,sun,cx,2.25,edge+.18*s,(step-.7)/2,.69,s,.3)
    }
   }
   for(let side of [-1,1]){
    const X=side*(a+.07);
    for(let i=0;i<6;i++){
     let h=.52+i*3.14;
     F(sea,[X,h,-d+.84],[X,h,d-.84],[X,h+2.15,d-.84],[X,h+2.15,-d+.84]);
     F(jade,[X+.05*side,h,-d+.84],[X+.05*side,h,d-.84],[X+.05*side,h+.68,d-.84],[X+.05*side,h+.68,-d+.84])
    }
    for(let u of [-1,0,1])B(sun,X,H/2,u*d*.47,.32,H,.44)
   }
   hipped(b,H,D+.68,redDark,3.28,redTile,redLight,light);
   // Roof equipment runs in short parallel rows on the sunny slope.
   if(main)for(let j=-2;j<3;j++){
    let c=j*4;
    F('#89433a',[c-1.65,20.92,d-.87],[c+1.65,20.92,d-.87],[c+1.65,22.42,1.81],[c-1.65,22.42,1.81]);
    A('#ffd4a2',[c-1.6,22.48,1.91],[c+1.6,22.48,1.91],.26)
   }
   for(let j=-1;j<=1;j++)B(blush,j*7,22.42,-1.68,1.21,1.46,1.46)
  }
  for(const sign of [-1,1]){
   let far=47.4*sign,inner=16.7*sign;
   const f=sign===1?axis(inner,-1,far,15.2):axis(far,15.2,inner,-1);
   fenestration(f,11.5,9,true);
   const b=axis(sign*18.9,-33.5,sign*18.9,-1.36);
   fenestration(b,12.3,8,false);
   const t={...basis(14.52*sign,.43),L:8.65};
   t.B(blush,0,12.24,0,8.65,24.48,12.27);
   t.B(sun,0,12.45,4.35,7.98,24.9,4.8);
   t.B(rose,0,15.86,0,8.92,.4,13.8);
   for(let a of [-1,1])t.B(light,a*3.55,12.35,6.79,.35,24.7,.21);
   for(let i=0;i<7;i++){
    const h=.85+i*3.41;
    t.R(recess,-1.35,h,6.81,2.7,1.8);
    t.R(jade,-1.19,h+.09,6.84,1.92,1.58);
    t.R(light,.54,h+.1,6.92,.11,1.62);
    t.R(recess,-1.4,h,-6.18,2.8,1.78)
   }
   hipped(t,24.87,12.29,redDark,2.13,redTile,redLight,light)
  }
  // Low cross-plan central hall and its glazed lake-facing lounge.
  front.B(sun,0,4.62,-1,26,9.24,20);
  hipped({...basis(0,-1),L:26},9.26,20,redDark,3.43,redTile,redLight,light);
  front.B(blush,0,5.24,-7.73,13.6,10.48,17.4);
  hipped({...basis(0,-8.75),L:13.6},10.47,15.4,redDark,2.42,redTile,redLight,light);
  front.R('#64bec1',-5.72,.58,-16.49,11.44,8.46);
  for(let u=-5;u<=5;u++)front.B(light,u,4.94,-16.6,.14,8.8,.23);
  front.B(rose,0,4.17,-16.6,11.8,.38,.55);
  for(let side of [-1,1]){
   const x=side*9.7;
   front.R(recess,x-1.57,.15,9.06,3.14,6.42);
   front.R(sea,x-1.45,.28,9.09,1.4,5.65);
   front.R(ochre,x-1.79,4.51,9.19,3.58,.23);
   arch(front,sun,x,5.1,9.22,1.58,1.48,1,.31);
   for(let t of [-1,1])front.B(light,x+t*1.74,2.74,9.15,.38,5.48,.31);
  }
  front.B(wood,0,4.34,8.87,12.9,8.68,.66);
  front.B(ochre,0,3.14,9.21,10.5,6.28,.38);
  front.R('#103850',-4.82,.12,9.49,9.64,5.52);
  for(let j=-3;j<4;j++)front.B(honey,j*1.32,2.88,9.63,.13,5.5,.13);
  front.B(honey,0,4.31,9.72,9.86,.19,.19);
  for(let i=-10;i<=10;i++)front.B(ochre,i*.58,7.45,9.4,.16,2.11,.25);
  // The projecting gable encloses a real opening and four round columns.
  for(let side of [-1,1]){
   front.B(light,side*5.86,7.77,12.8,3.26,.58,11.24);
   for(let p of [4.98,6.66]){
    cyl(g,light,p*side,3.96,17.04,.56,.68,7.34,9);
    cyl(g,rose,p*side,.43,17.04,.81,.95,.86,9);
    cyl(g,light,p*side,7.31,17.04,.97,.64,.6,9)
   }
   front.B(sun,side*6.19,8.96,12.62,4.08,2.15,10.72);
   front.B(rose,side*6.37,7.91,17.91,4,.22,.7);
   front.B(rose,side*4.49,11.87,10.21,9.51,.68,16.41).rotation.z=-.32*side;
   front.B(redTile,side*4.49,12.32,10.21,9.54,.39,16.53).rotation.z=-.32*side;
   front.A(light,[0,13.37,18.43],[side*9,10.38,18.43],.22)
  }
  front.F(light,[-8.16,9.97,17.99],[8.16,9.97,17.99],[8.16,10.65,17.99],[0,13.4,17.99],[-8.16,10.65,17.99]);
  arch(front,light,0,7.83,18.03,4.31,2.28,1,8.61);
  const cameo=cyl(g,'#a66b36',0,11.56,18.17,.96,.96,.18,12);cameo.rotation.x=PI/2;
  for(let j=0;j<5;j++)ball(g,'#ffe899',.44*sin(j*PI*.4),11.56+.44*cos(j*PI*.4),18.34,.22,.22,.09,5);
  // Forecourt, formal planting, basalt marker and the circular drop-off.
  function disc(color,x,z,r,a,h,v){let m=cyl(g,color,x,h/2+v,z,r,r,h,32);m.scale.z=a/r;return m}
  front.B('#ffe3bc',0,.16,14,16.01,.32,10.26);
  front.B('#f1c591',0,.19,14,14.94,.16,9.64);
  for(let s of [-1,1]){
   let lawn=s>0?axis(13.94,12,42.1,26.6):axis(-42.1,26.6,-13.94,12);
   lawn.B('#9fca69',0,.14,0,lawn.L+3,.28,8.18);
   lawn.B('#43865a',0,.93,3.5,lawn.L+3,1.86,1.8);
   lawn.B('#bdd949',0,1.93,3.55,lawn.L+3,.3,1.73);
   for(let j=0;j<16;j++)lawn.B(j%2?'#fba67b':'#fde29b',j*2-15,1.31,4.53,1.86,.45,.4)
  }
  disc('#bec0b5',0,26.3,16.1,11.02,.22,.01);
  disc('#8c928f',0,26.3,15.57,10.45,.26,.02);
  disc('#fff0ce',0,26.3,9.48,6.5,.37,.15);
  disc('#669749',0,26.3,8.73,5.78,.36,.18);
  const rock=cyl(g,'#524345',0,1.91,26.32,4.62,6.64,2.82,24);rock.scale.z=.55;
  disc('#ae8270',0,26.32,4.65,2.52,.19,3.31);
  for(let i=0;i<5;i++){
   const x=(i-2)*1.04;
   const z=29.72-.044*x*x;
   front.F('#ffd18c',[x-.38,1.45,z],[x+.38,1.45,z],[x+.38,2.11,z-.24],[x-.38,2.11,z-.24]);
  }
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(16.72+8.6*i),z=12.8+i*4.24,h=6.8+i%2;
    cyl(g,wood,x,2.1,z,.19,.37,4.2,5);
    for(let k of [-1,1]){
     let m=mesh(g,k===1?'#50974f':'#82b54c',new T.IcosahedronGeometry(1,0),x+k*.82,h-.41*k,z);
     m.scale.set(2.39,3.29,2.49);m.rotation.y=x*.7
    }
    bush(x,z+1.88,1.66,'#30804e');bush(x+2.2,z+1.42,1.44,leaf)
   }
   for(let i=0;i<5;i++)bush(s*(6.67+.81*sin(i*.71)),22.9+1.48*i,.96,i%2?pink:coral)
  }
  break;
 }
 case 'villas':{
  // Separate terrace group. Ground anchors are taken from the same satellite
  // plate as the hotel, in its own local frame centred on (780,775).
  const tileSide='#b54e35',claySun='#e56942',clayHip='#fa9562',ivoryWall='#fff7e4',
   blush='#ffccae',band='#f7aa87',mint='#94d6c5',olive='#307e66',sea='#246469';
  function villa(x,z,angle,joined=false,sz=1){
   const b={...basis(x-780,z-775,angle),L:17.78*sz}, {B,F,R,L}=b;
   const h=joined?10.1:10.6,d=joined?9.12:9.18,glow=joined?ivoryWall:blush;
   B(glow,0,h/2,0,L,h,d);
   B(band,0,1.4,.2,L+.32,2.8,d+.68);
   B(ivoryWall,0,2.97,.28,L+.3,.32,d+.91);
   hipped(b,h,d,tileSide,2.33,claySun,clayHip,ivoryWall);
   B(ochreLocal,L*.28,h+1.37,-d*.29,1.18,2.5,1.41);
   B(ivoryWall,L*.28,h+2.63,-d*.29,1.39,.25,1.66);
   for(let sign of [-1,1]){
    for(let j=0;j<3;j++){
     const y=.37+3.42*j,D=d/2;
     R(j===0?wood:sea,-L*.43,y,sign*(D+.64),L*.86,2.3);
     R(mint,-L*.43,y+.21,sign*(D+.69),L*.86,.57);
     for(let t of [-1,1]){
      let u=t*L*.216;
      R(glow,u-.46,y,sign*(D+.73),.92,2.37);
      R(ivoryWall,u+1.53,y+.18,sign*(D+.72),.12,2.06);
      let q=sign*(L/2+.12);
      F(sea,[q,y,-D*.72],[q,y+2.4,-D*.72],[q,y+2.4,D*.72],[q,y,D*.72])
     }
    }
    for(let t of [-1,1])B(glow,sign*L*.44,h/2,t*(d/2+.4),.69,h,1.5);
   }
   B(glow,0,h/2,d/2+.35,L*.21,h,1.96);
   B(ivoryWall,0,6.65,d/2+.72,L+.4,.33,1.83);
   B(ivoryWall,0,3.29,d/2+.72,L+.4,.33,1.83);
   R(wood,-1.22,.24,d/2+1.46,2.44,2.7);
   R(sea,-1.26,7.34,d/2+1.46,2.5,2.2);
   R(glass,-1.29,3.74,d/2+1.46,2.52,2.3);
   if(joined){
    B(ivoryWall,0,h-.32,d*.43,4.5,2.03,4.8);
    F(ivoryWall,[-2.25,h+.53,d*.43+2.42],[2.25,h+.53,d*.43+2.42],[0,h+2.11,d*.43+2.42]);
    for(let t of [-1,1])B(claySun,t*1.26,h+1.36,d*.43,3.07,.34,5.21).rotation.z=-t*.52
   }else{
    B(band,0,3.19,5.86,8.4,.31,2.96);
    B(ivoryWall,0,3.88,7.31,8.48,1.08,.28);
    B('#ddd6bd',0,.22,5.81,L+.52,.43,3.69)
   }
   const [xx,,zz]=b.pt(-L*.39,0,6.7);bush(xx,zz,1.33,olive);bush(xx+.71,zz+.98,1.06,leaf)
  }
  const ochreLocal='#e79662';
  for(let [x,z,t] of [[702,735,1.19],[725,723,1.14],[695,767,1.08],[715,788,.86],[738,807,.53],[733,755,.97],[750,773,.92],[767,791,.94],[779,814,1.14]])villa(x,z,t);
  for(let [x,z,t] of [[757,745,.91],[788,779,.97]]){
   for(let i of [-1,1])villa(x+i*8.65*cos(t),z+i*8.65*sin(t),t,true,.81)
  }
  for(let i of [0,1]){
   let b={...basis(i?99:44,i?15:33,-.29),L:38.6}, {R,B,F,A}=b;
   B(ivoryWall,0,7,0,38.6,14,12.42);
   B(band,0,2.07,0,39,4.14,13.23);
   B(ivoryWall,0,4.14,.88,39.38,.58,15.84);
   hipped(b,14,12.65,tileSide,2.58,claySun,clayHip,ivoryWall);
   for(let j=-3;j<=3;j++){
    let k=j*5.32;
    for(let t of [-1,1]){
     R(j%2===0?sea:glass,k-1.81,.34,6.84*t,3.61,12.81);
     for(let n=0;n<3;n++){
      R(ivoryWall,k-1.85,3.67+n*3.28,6.92*t,3.69,.55);
      R(mint,k-1.77,4.26+n*3.28,6.91*t,3.54,.66)
     }
    }
    B(blush,k-2.36,6.86,6.61,.79,13.72,1.28);
    B(ivoryWall,k+1.95,2.06,8,.5,4.12,.58);
    if(j>-3&&j<3){
     F('#684864',[k-1.66,15.08,5.37],[k+1.66,15.08,5.37],[k+1.66,16.19,2.29],[k-1.66,16.19,2.29]);
     A(honey,[k-1.65,16.36,2.24],[k+1.65,16.36,2.24],.22)
    }
   }
   B(ivoryWall,-12,14.72,-1,7.12,2.87,7.82);
   B(clayHip,-12,16.22,-1,7.79,.33,8.29)
  }
  break;
 }
 case 'visitor':{
  // A wishbone in plan. White projecting decks stop at the double-height
  // curved glass corner. A glazed bridge leads to the western pavilion.
  const rim=[[-35,-10],[-33,-14],[-27,-14],[-7,-5],[1,-4],[24,-14],[31,-14],[34,-10],[32,-5],[12,14],[4,19],[-3,19],[-12,14],[-32,-5]];
  const jade='#195868',mint='#8ed7cd',spruce='#28666a',cloud='#fffdf3';
  const path=new T.CatmullRomCurve3(rim.map(([x,z])=>new T.Vector3(x,0,z)),true).getSpacedPoints(84);
  // Scale around an interior point and triangulate the concave roof.
  const at=(i,h,s)=>[path[i].x*s,h,3+(path[i].z-3)*s];
  const triangles=T.ShapeUtils.triangulateShape(path.slice(0,-1).map(a=>new T.Vector2(a.x,a.z)),[]);
  function plate(y,h,s,c,cap,skip=false){
   for(let j=0;j<84;j++){
    const p=at(j,y,s),q=at(j+1,y,s);
    if(skip&&p[2]>13)continue;
    panel(c,p,q,at(j+1,y+h,s),at(j,y+h,s));
    if(skip)panel(cap,at(j,y+h,s),at(j+1,y+h,s),at(j+1,y+h,.88),at(j,y+h,.88))
   }
   if(!skip)for(let tri of triangles)panel(cap,...tri.map(i=>at(i,y+h,s)))
  }
  plate(.12,1.39,1.08,'#b6ae9f',stone);
  plate(1.52,.47,1.091,cloud,cloud);
  for(let j=0;j<84;j++){
   for(let f=0;f<3;f++){
    const y=1.94+4.48*f,H=y+4.52,s=f===0?.88:.923;
    const a=at(j,y,s),b=at(j+1,y,s),c=at(j+1,H,s),d=at(j,H,s);
    const tint=f===0?jade:(j%7<2?glass:spruce);
    panel(tint,a,b,c,d);
    const k=(v,w,t)=>v.map((x,i)=>x*(1-t)+w[i]*t);
    const e=at(j,y,s+.004),f0=at(j+1,y,s+.004),r=at(j+1,H,s+.004),l=at(j,H,s+.004);
    panel(j%5===2?mint:'#41868e',k(e,f0,.14),k(e,f0,.39),k(l,r,.74),k(l,r,.49));
    const left=.06;
    panel(j%4?metal:W,at(j,y,s+.009),k(at(j,y,s+.009),at(j+1,y,s+.009),left),k(at(j,H,s+.009),at(j+1,H,s+.009),left),at(j,H,s+.009))
   }
  }
  for(let [y,h,s,skip] of [[6.12,.69,1.095,false],[10.69,.68,1.084,true],[15.18,.95,1.017,false]]){
   plate(y-.22,.21,s-.02,metal,metal,skip);
   plate(y,h,s,cloud,cloud,skip)
  }
  plate(16.14,.14,.913,'#509a65','#78bc7c');
  for(let i=0;i<4;i++)box(g,foam,-18+2.55*i,16.49,-4+i*1.08,2.22,.38,1.49).rotation.y=-.41;
  const stonePath=axis(-17,5,-32,14);
  stonePath.B(W,0,6.23,0,19,.66,6.9);
  stonePath.B(mint,0,10.23,0,19,.31,6.9);
  for(let i=-3;i<=3;i++){
    stonePath.B(W,i*2.91,10.46,0,.16,.22,7);
    for(let d of [-1,1])stonePath.B(W,i*2.91,8.32,d*3.3,.19,4.33,.19)
  }
  cyl(g,cloud,-33,6.3,14,6.81,6.54,.56,18);
  for(let i of [-1,1])cyl(g,W,-33+i*2.3,3.08,14,.37,.37,6.16,6);
  // North forecourt and fountain, on the side of the uphill drive.
  for(let [r,h,c] of [[14,.21,'#ceb493'],[9,.34,W],[8.33,.47,'#74ad66'],[5,.64,ivory],[4.45,.78,pool],[2.53,.9,aqua],[1.45,1.08,W]])cyl(g,c,0,h,-26,r,r,.21,30);
  box(g,'#d5b799',0,.25,-39,7,.18,9);box(g,stone,0,.24,-12,8,.24,17);
  for(let d of [-1,1])for(let j=0;j<4;j++)bush(d*(5+j*3.26),-12.8-j*1.6,1.72,j%2?leaf:green);
  for(let i=0;i<6;i++)box(g,W,0,1.87-.3*i,-4.9-.62*i,10.41,.32,.81);
  box(g,ivory,0,6.63,-7,11,.51,6.15);
  for(let d of [-1,1])cyl(g,W,4.8*d,3.96,-9.26,.22,.29,4.84,7);
  // Low garden suites and an arc of white masonry enclosing the event lawn.
  for(let i=0;i<4;i++){
   const w=axis(i*8.2-26,18+i*3.4,i*8.2-18,21+i*3.4);
   w.B(W,0,1.63,0,8.79,3.26,5.2);
   w.R(jade,-3.63,.23,2.67,7.26,2.44);
   w.B(foam,0,3.4,0,9.05,.33,5.65);
   bush(-26+i*8.2,23.7+i*3.4,1.76)
  }
  cyl(g,'#75bb58',18,.14,25,11.5,11.5,.28,24);
  for(let i=0;i<18;i++){
    const pt=(u,r,h)=>[18+r*cos(u*.17-1.72),h,25+r*sin(u*.17-1.72)];
    panel(W,pt(i,10,2.9),pt(i+1,10,2.9),pt(i+1,13,2.9),pt(i,13,2.9));
    panel(ivory,pt(i,13,2.9),pt(i+1,13,2.9),pt(i+1,13,2.47),pt(i,13,2.47));
    if(i%2===0)cyl(g,cloud,...pt(i,11.69,1.29),.27,.27,2.59,6)
  }
  break;
 }
 case 'museum':{
  // One continuous shell. A high ribbon curls inside the teardrop plan
  // and meets the multicolour walking terrace beside the central skylight.
  const curve=(p,n)=>new T.CatmullRomCurve3(p.map(([x,z,y])=>new T.Vector3(x,y,z)),false).getPoints(n).map(v=>v.toArray());
  const outer=[[-40,11,14.5],[-36,-1,16],[-12,-21,18.9],[4,-28,19.1],[18,-27,18],[26,-19,15.8],[27,-7,14],[23,1,12.5],[15,6,10.8],[3,8,8.8],[-9,4,7.32],[-12,-3,7.08]];
  const inner=[[-29,10,14.5],[-26,3,16],[-8,-12,18.9],[3,-18,19.1],[11,-18,18],[16,-14,15.8],[17,-7,14],[14,-2,12.5],[8,2,10.8],[2,4,8.8],[-6,3,7.32],[-12,-3,7.08]];
  const base=[...outer.slice(0,6),[37,-11,7.2],[41,1,7.1],[36,9,7.1],[13,14,7.1],[-6,17,9.1],[-26,22,13.5],[-36,20,14.1],outer[0]];
  const N=78,full=curve(base,N);
  const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
  const center=[-1,7,-4],jewel='#397789',gold='#e8caa9';
  const flat=(v,h)=>[v[0],h,v[2]];
  // Upward winding also controls the direction of the shadow bias. A
  // double-sided roof or paving strip still needs a consistent top normal.
  function top(color,a,b,c,d){
    if((b[0]-a[0])*(c[2]-a[2])>(b[2]-a[2])*(c[0]-a[0]))panel(color,a,d,c,b);
    else panel(color,a,b,c,d)
  }
  function face(a,b,top,btm,c){
    panel(c,flat(a,btm),flat(b,btm),flat(b,top),flat(a,top))
  }
  for(let i=0;i<N;i++){
    const u=full[i],v=full[i+1],a=flat(u,7),b=flat(v,7);
    for(let k=0;k<3;k++){
      const h=k*2.3;
      face(a,b,h+1.08,h,k===0?dark:'#987d63');face(a,b,h+2.36,h+1.06,k%2?ivory:'#faead4');
      face(a,mix(a,b,.06),h+1.1,h,stone)
    }
    if(i<29||i>53){
      if(i>53)panel(W,a,b,v,u);
      panel('#f2d9be',u,v,flat(v,v[1]-.66),flat(u,u[1]-.66));
    }
    for(let k=0;k<6;k++){
      let l=k/6,r=(k+1)/6;
      top(['#dfbea0','#65b5c7','#f3cc98','#387cab','#e9b77b','#266086'][k],mix(a,center,l),mix(b,center,l),mix(b,center,r),mix(a,center,r))
    }
  }
  const A=curve(outer,66),B=curve(inner,66);
  // Curl the outer deck into the left cheek of the entrance.
  const lip=curve([outer[0],[-36,20,14.1],[-26,22,13.5],[-6,17,9.1],[13,14,7.1]],24);
  const reveal=curve([inner[0],[-27,12,14.1],[-22,13,13.5],[-6,11,9.1],[13,14,7.1]],24);
  for(let j=0;j<24;j++){
    const a=lip[j],b=lip[j+1],c=reveal[j],d=reveal[j+1];
    top(j%7?W:'#fbecd7',a,b,d,c);
    panel(j%3===0?glass:jewel,c,d,flat(d,7),flat(c,7));
    beam(g,metal,...c,...flat(c,7),.12,4)
  }
  for(let i=0;i<66;i++){
    const [a,b,c,d]=[A[i],A[i+1],B[i],B[i+1]];
    top(i%7===0?'#f9ebd5':W,a,b,d,c);
    for(const [u,v,coat] of [[a,b,W],[d,c,i%5===1?'#83cacd':jewel]]){
      const x=flat(u,7),y=flat(v,7);
      panel(coat,u,v,y,x);
      panel(gold,u,v,flat(v,v[1]-.67),flat(u,u[1]-.67));
      if(coat!==W){
        beam(g,'#d0e1dc',...u,...x,.099,4);
        for(let h=1;h<3;h++)beam(g,'#375568',...mix(u,x,h/3),...mix(v,y,h/3),.059,4)
      }
    }
    beam(g,'#e1d6bc',...c,...d,.18,5);
    beam(g,'#eab890',...a,...b,.12,5);
    if(i%3===0)beam(g,'#d8c6ab',...a,...c,.06,4)
  }
  for(let [r,h,c] of [[10,7.17,ivory],[9.5,7.39,'#397c9d'],[8,7.52,'#437fa9']])cyl(g,c,0,h,-5,r,r,.27,36).scale.z=.77;
  for(let i=-3;i<=3;i++){
    const q=Math.sqrt(1-i*i*.069);
    box(g,'#679bbc',i*2.34,7.68,-5,.09,.05,12.61*q)
  }
  // Front crease and bronze name band over the glazed doors.
  const ent=axis(-8,17.8,9,14.8);
  ent.B('#26465a',0,2.42,0,17,4.84,1.12);
  ent.B('#fbead9',0,5.83,0,18.8,2.31,1.84);
  ent.B(gold,0,4.65,1.53,19.7,.3,3.4);
  for(let i=-4;i<=4;i++)ent.B('#a8cecc',i*1.94,2.31,.68,.14,4.6,.23);
  for(let j=0;j<3;j++)ent.B(W,0,.65-j*.17,1.23+j*.74,18+j,.23,.87);
  for(let i=0;i<13;i++){
    const x=i*.98-6.28;
    ent.R(wood,x,5.57,.99,.12,.7);
    ent.R(wood,x+.43,5.57,.99,.12,.7);
    ent.R(wood,x,5.83,.99,.57,.1);
    ent.R(wood,x,5.57,.99,.57,.1)
  }
  // The rear crescent follows the slope behind the main roof.
  const rear=curve([[-53.8,18,9],[-52,-8,11],[-36,-28,13],[-16,-38,14],[1,-43,12]],36);
  function ribbon(line,width,height,color,skirt){
    const rail=line.map(([x,h,z],i)=>{
      const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
      const u=b[0]-a[0],v=b[2]-a[2],s=width*.5/hypot(u,v);
      return [-1,1].map(d=>[x+d*v*s,h+height,z-d*u*s])
    });
    for(let i=1;i<rail.length;i++){
      const [a,b]=rail[i-1],[c,d]=rail[i];
      top(color,a,b,d,c);
      if(skirt)for(const [u,v] of [[a,c],[b,d]]){
        panel(skirt,u,v,flat(v,0),flat(u,0));
        beam(g,stone,...u,...v,.18,4)
      }
    }
    if(skirt)for(const [a,b] of [rail[0],rail[rail.length-1]])panel(skirt,a,b,flat(b,0),flat(a,0))
  }
  ribbon(rear,8.5,0,'#c1b6ab','#bd9283');
  // Glazed end of the rear wing.
  const edge=axis(-58,17.65,-49.6,18.35);
  edge.B('#caa996',0,4.54,0,8.54,9.05,.51);
  edge.B('#38576a',0,3.42,.28,6.55,5.96,.24);
  for(let j=-2;j<=2;j++)edge.B('#e7b585',1.34*j,3.52,.48,.13,6.03,.23);
  edge.B('#f9d1a1',0,6.74,.6,7.34,.34,1.64);
  for(let j=0;j<24;j++){
    const a=j*PI/12;
    beam(g,'#284666',0,7.76,-5,9.2*cos(a),7.76,-5+7*sin(a),.047,4)
  }
  // The drop-off, service loop and car park share the same asphalt.
  // Keep every curb below every road surface, including at the forks.
  const asphalt='#556374',curb='#f6e1bf',pavers='#fce6c3',hedge='#86b750';
  const line=(points,h,n)=>curve(points.map(([x,z])=>[x,z,h]),n);
  const oval=(x,z,w,d,h,color,n=36)=>{
    const pt=i=>[x+w*cos(2*PI*i/n),h,z+d*sin(2*PI*i/n)];
    for(let i=0;i<n;i++)panel(color,[x,h,z],pt(i+1),pt(i))
  };
  function drive(points,h,n){
    const path=line(points,h,n);
    ribbon(path,6.9,-.09,curb);ribbon(path,6.12,0,asphalt)
  }
  drive([[126,72],[110,68],[85,55],[60,47],[39,39],[22,27],[8,23.9],[-14,26],[-32,28],[-43,20],[-44,0],[-37,-12],[-15,-29],[15,-34],[36,-20],[44,-7],[44.45,3],[42,16],[34,23],[22,27]],.16,92);
  drive([[126,72],[145,67],[152,49],[149,30],[140,21],[128,17.4],[99,17.4],[91,15],[89,10],[92,4],[99,2.5],[112,2.5],[127,2.5],[135,5],[137,11],[134,15],[128,17.4]],.19,84);
  // Leave room for the ramp mouth where the external sand-coloured
  // avenue arrives from the southwest. Bronze leaf island in the centre.
  oval(126,72,15.25,11.1,.065,curb,48);
  oval(126,72,14.83,10.72,.22,asphalt,48);
  oval(126,72,9.5,5.55,.4,curb);
  oval(126,72,9,5.12,.56,green);
  oval(126,72,6.66,4,.72,'#b06e48');
  oval(126,72,6.17,3.58,.78,'#d98658');
  for(let j=0;j<15;j++){
    const a=j*PI*2/15;
    bush(126+7.67*cos(a),72+4.17*sin(a),.93,j%3?hedge:leaf)
  }
  // Bridge the last few metres of the approach with a flared threshold.
  // Local coordinates of the final half-segment of grounds.museum,
  // from the quadratic midpoint (1072,310.5) to the roundabout.
  const apron=axis(115.39,84.13,126,76.92);
  // Lay the crossing clear of the island. Its sides splay to the curb.
  const lipPoint=(a,b)=>apron.pt(a,.135,b);
  top(asphalt,lipPoint(-4.95,-6.27),lipPoint(5,-7.1),lipPoint(5,6.2),lipPoint(-4.95,6.27));
  apron.B('#c38967',-6.67,.046,0,3.55,.14,12.54);
  for(let j=-4;j<=4;j++)apron.B('#fff3cf',-6.65,.179,j*1.31,2.56,.05,.61);
  // Landscaped forecourt. The road passes the building in front of
  // the doors, leaving a continuous path around the shallow garden pool.
  const landing=axis(-8.4,21.43,10.41,18.22);
  landing.B(pavers,0,.079,.29,18.18,.17,3.28);
  for(const x of [-8.64,8.64])landing.B('#dbac77',x,.193,.47,.48,.13,3.3);
  oval(3,36.94,20.6,9.21,.26,curb);
  oval(3,36.94,20,8.97,.31,pavers);
  oval(3,36.94,10.7,4.6,.4,hedge);
  oval(3,36.94,8.23,3.48,.49,W);
  oval(3,36.94,7.58,3.06,.55,'#447991');
  oval(3,36.94,6.86,2.53,.60,aqua);
  for(let j=0;j<8;j++){
    const pt=(r,a)=>[3+(11+r*8)*cos(a),.39,36.94+(5+r*3.08)*sin(a)];
    const a=.12+j*.368;
    top([green,hedge,'#d78e70',palm][j%4],pt(.23,a),pt(.96,a-.05),pt(1,a+.24),pt(.27,a+.28))
  }
  const crossing=axis(-6,25.05,10,23.98);
  crossing.B(pavers,0,.078,3.97,8.59,.218,2.09);
  for(let j=-3;j<=3;j++)crossing.B('#fff2cb',j*1.12,.205,0,.58,.055,5.95);
  oval(119,45,28.8,18.4,.37,pavers);
  for(let j=0;j<11;j++){
    const a=.09+j*.076;
    bush(119+29.3*cos(a),45+19.68*sin(a),1.37+.31*cos(1.52*j),j%3?green:leaf)
  }
  oval(58,0,9.79,11.67,.28,curb);
  oval(58,0,9.45,11.27,.35,'#a5c9c2');
  // Red and teal promenade. Rounded ends let the stripes flow straight
  // into the entrance plazas, including the cinema's short branch.
  const strip=line([[18,35.3],[29,31],[45,25],[61,22],[77,24],[88,29],[96,40]],.41,48);
  ribbon(strip,10.8,0,curb);
  ribbon(strip,10,.05,'#d36c4d');
  ribbon(strip,2.36,.10,'#297576');
  const entry=line([[58,9],[58,14],[58,18],[58,21.9]],.39,10);
  ribbon(entry,5.1,.09,curb);ribbon(entry,4.43,.14,'#70abb1');
  for(const [x,z,r] of [[18,35.3,6.32],[58,21.9,4.32],[96,40,6.12]]){
    oval(x,z,r,r,.56,curb,24);oval(x,z,r-.53,r-.53,.6,pavers,24);
    oval(x,z,r*.62,r*.62,.64,'#ca684b',24);oval(x,z,r*.53,r*.53,.68,'#297576',24);
    for(let j=0;j<7;j++){
      const a=j*PI*2/7;
      top('#acd1ca',[x,.7,z],[x+r*.19*cos(a-.35),.7,z+r*.19*sin(a-.35)],[x+r*.46*cos(a),.7,z+r*.46*sin(a)],[x+r*.19*cos(a+.35),.7,z+r*.19*sin(a+.35)])
    }
  }
  // A short path from the car park to the visitor centre.
  const path=line([[116,20],[116,23],[121,27],[122,32]],.23,9);
  ribbon(path,4.7,0,curb);ribbon(path,4.1,.04,pavers);
  for(let j=-2;j<=2;j++)box(g,W,116+j*.92,.245,17.42,.45,.05,4.7);
  for(let j=0;j<5;j++)bush(121.1+j*3,23.4+.68*cos(j*1.9),1.48+.23*sin(j),j%2?green:hedge);
  // A single white ovoid cinema, recessed glazed lobby and inclined roof.
  function skin(profile,colors,pt,n=48){
    for(let j=1;j<profile.length;j++){
      const p=(i,k)=>pt(i*2*PI/n,...profile[k]);
      for(let i=0;i<n;i++)top(colors[j-1],p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j))
    }
  }
  const egg=(a,r,h,t=0)=>[58+12*r*cos(a),h+r*t*cos(a),9.6*r*sin(a)*(1+.12*cos(a))];
  skin([[.74,0],[.74,3.4],[.88,3.7],[1,8.1,.6],[.97,10.4,1],[.86,11.5,1.4],[.78,11.5,1.4],[.74,11.3,1.4],[.001,11.3,1.4]],
   ['#194260',gold,'#f1f6fb',W,'#fffdf4',W,'#aecad8','#e6f4fe'],egg);
  skin([[.881,3.69],[.885,3.78]],[lamp],egg);
  skin([[.785,11.515,1.4],[.811,11.515,1.4]],['#e8caa9'],egg);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const x=58+side*2.36,z=12+j*2.6;
      box(g,'#526574',x,.86,z,.29,.8,.29);
      box(g,lamp,x,1.32,z,.32,.16,.32)
    }
  }
  for(let i=0;i<28;i++){
    let a=i*PI/14;beam(g,'#cfe7f2',...egg(a,.75,.3),...egg(a,.75,3.48),.10,4)
  }
  beam(g,'#a4b6cb',...egg(0,.74,11.35,1.4),...egg(PI,.74,11.35,1.4),.14);
  box(g,'#846c5d',58,3.47,8.1,9,.32,4);
  box(g,lamp,58,3.47,10.13,9,.10,.075);
  for(let i=-2;i<=2;i++)box(g,'#194260',58+1.28*i,2.04,7.21,1.16,2.37,.21);
  for(let j=0;j<3;j++)box(g,W,58,.8-j*.11,8.5+j*.72,8+j,.21,1);
  // Visitor centre. Continuous curved piers, layered facade, almond glazing.
  const shell=(a,r,h)=>[120+24*r*cos(a),h,44+13.5*r*sin(a)*(1-.1*cos(3*a))];
  const band=(a,k)=>{
    let wave=1.01*sin(4*a+.8)+.66*cos(7*a);
    return shell(a,[.89,1,1,1,1,1,1,1,.986][k],[4,4.35+wave,4.53+wave,5.71+wave*.96,6+wave*.96,7.32+wave,7.54+wave,15.48,15.76][k])
  };
  const coat=['#ba947c',W,'#dc9c96',W,'#e5c8af',W,'#fff8eb',gold];
  for(let i=0;i<108;i++){
    const a=i*PI/54,b=(i+1)*PI/54;
    coat.forEach((c,j)=>panel(c,band(a,j),band(b,j),band(b,j+1),band(a,j+1)));
    top('#f9f6ea',band(a,8),band(b,8),shell(b,.001,15.76),shell(a,.001,15.76))
  }
  skin([[.79,.2],[.79,4.35]],['#194260'],shell);
  for(let j=0;j<12;j++){
    const [x,,z]=shell((j+.5)*PI/6,.86,0);
    cyl(g,'#e7c396',x,2.2,z,2.98,1.54,4.42,10)
  }
  function eye(a,h,w,d,slope){
    const point=(n,side)=>{
      const u=n/14;
      return shell(a+w*(2*u-1),1.006,h+d*side*sin(u*PI)+slope*(u-.5))
    };
    for(let n=0;n<14;n++){
      const p=point(n,1),q=point(n+1,1);
      panel('#183953',p,q,point(n+1,-1),point(n,-1));
      if(w>.22)beam(g,'#397c9d',...p,...point(n,-1),.042,4)
    }
  }
  for(let j=0;j<2;j++){
    let a=j*PI;
    for(const [x,h,w,d,l] of [[.34,12.3,.18,.95,-.5],[.72,12.6,.14,.8,.63],[1.07,12.1,.16,1.14,-1.37],[1.37,12.43,.05,.28,.28],[1.6,12,.09,.44,0],[1.78,12.2,.04,.26,-.23],[2.15,12.55,.14,1.03,.2],[2.53,12,.13,.9,-.4],[2.9,12.4,.16,1.06,.2],[.52,8.9,.18,.97,-1],[.95,8.67,.107,.54,.55],[1.57,9.2,.28,1.42,0],[2.35,9.19,.16,.69,-.65],[2.83,8.6,.175,.71,.4]])eye(a+x,h,w,d,l)
  }
  // Recessed oval roof lantern and a row of folded blue roof bays at the back.
  for(const [r,h,c] of [[8.8,15.87,'#d1dcde'],[8.1,16,'#397c9d']])cyl(g,c,121,h,44,r,r,.22,36).scale.z=.78;
  for(let i=-5;i<=5;i++)box(g,'#b9dae5',121+i*1.4,16.16,44,.12,.08,12.43*Math.sqrt(1-i*i*.03));
  for(let i=0;i<4;i++){
    const x=101+6*i,z=32+(i-2)**2*.97;
    box(g,'#e1d6bc',x,4.8,z,6,9,10);
    for(let j=0;j<4;j++){
      const corn=n=>[x+(n===0||n===3?-3:3),9.3,z+(n<2?-5:5)];
      panel(j%2?'#407abf':'#25559c',corn(j),corn((j+1)%4),[x,12.1,z])
    }
  }
  // Shaded glazed arrival portal behind the flared supports.
  for(let j=-3;j<=3;j++){
    const a=PI*.5-j*.076;
    const [x,,z]=shell(a,.793,0);
    box(g,'#a8cecc',x,2.14,z,.12,3.41,.19);
    if(Math.abs(j)===3)box(g,lamp,x,2.21,z+.26,.16,2.4,.23)
  }
  // Bronze flower in the drop-off island.
  const bronze='#d89432';
  cyl(g,bronze,126,5,72,.67,1.2,8.4,14);
  for(let j=0;j<16;j++){
    const a=j*PI/8,petal=(r,h,da=0)=>[126+cos(a+da)*r,h,72+sin(a+da)*r];
    beam(g,bronze,...petal(.53,6),...petal(2.3,10),.21,5);
    const h=11+sin(j*2);
    panel(j%2?amber:bronze,petal(1.6,9),petal(3.8,h,-.22),petal(5.6,h+1),petal(3.8,h,.22));
    beam(g,honey,...petal(2,9.7),...petal(4.9,h+.75),.13,4)
  }
  // Keep the car park aligned with its P marker and the night lamps.
  box(g,asphalt,112,.052,10,34.4,.19,9.75);
  const paint=['#ffefe1','#e4effa','#ec754d','#7ab8c7','#ffe6b4'];
  for(let j=0;j<=10;j++){
    const x=96+j*3.2;
    box(g,'#ffeed5',x,.226,10,.11,.055,7.18);
    if(j===10)break;
    box(g,'#e9c9a3',x+1.6,.36,6.88,1.8,.28,.33);
    const i=[0,2,3,7,9].indexOf(j);
    if(i<0)continue;
    const car=group(g,x+1.58,.23,10);
    box(car,dark,0,.25,0,2,.38,4.14);
    box(car,paint[i],0,.73,0,2.28,.82,4.62);
    box(car,dark,0,1.38,0,2.16,.55,3.21);
    box(car,paint[i],0,1.74,0,2.03,.21,2.53);
    for(const d of [-1,1])box(car,W,d*.72,.69,2.34,.54,.22,.075)
  }
  for(const x of [96,104,112,120,128]){
    box(g,wood,x,.78,6,.18,1.29,.18);box(g,lamp,x,1.48,6,.44,.27,.44)
  }
  // Overlapping groups rather than a picket fence of identical shrubs.
  for(const [x,z,h] of [[94,10,1.45],[131.3,10,1.7],[79,-7,6],[87,-13,8.3],[104,-8,5],[128,-10,7],[140,-1,6.2],[155,15,7.1],[158,30,7.6],[160,54,6.1],[34,14,3],[65,34,3],[84,45,4.6],[46,55,4.2],[73,61,3.2],[-32,38,4.4]]){
    bush(x,z,h*.62,green);
    bush(x-1.26,z+1.1,h*.43,hedge);
    bush(x+1.26,z+1.33,h*.36,leaf);
    if(h>3)cypress(x-2.57,z-2,h*1.46)
  }
  for(let i=0;i<20;i++)cypress(-52+i*7,-49-5*sin(i*.44),7+3*cos(i*.72));
  for(let i=0;i<12;i++){
    const x=42+4.11*i,z=31.3+.11*(i-5)**2+.31*i;
    if(i%4===0){
      box(g,wood,x,1.03,z,.33,1.76,.33);box(g,lamp,x,2,z,.57,.37,.57)
    }else bush(x,z,1.21+.34*cos(i*1.34),i%3?green:leaf)
  }
  // A continuous belt of woodland around the rear and outer boundaries.
  for(let i=0;i<103;i++){
    let x=-59+(i*17.72)%207,z=-55+6*sin(i*1.81)+4*cos(i*.72);
    if(i>72)z+=x<0?5:16;
    if(x>53)z+=13;
    if(i>85){x=-64+3*cos(i);z=-40+(i-86)*5}
    if(x>2&&x<22&&z>-39)z-=7;
    const h=7+3.1*sin(i*9.83)+i%4;
    cyl(g,wood,x,h*.35,z,.36,.51,h*.64,5);
    const crown=mesh(g,[green,'#298363','#387a56','#56aa60'][i%4],new T.IcosahedronGeometry(1,0),x,h*.82,z);
    crown.scale.set(h*.45,h*.52,h*.48);crown.rotation.y=i
  }
  for(const [x,z] of [[77,6],[80,13],[73,12],[96,28],[92,47],[97,54],[145,15],[143,13],[108,58],[136,59],[26,18],[32,16],[22.6,43],[-19,38],[-24,36]]){
    cypress(x,z,8);bush(x+2,z,1.4)
  }
  break;
 }
 }
 for(const room of windowBatches){
  if(!room)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(room.data,3));
  geo.computeVertexNormals();mesh(g,glass,geo,...room.origin)
 }
 for(const [color,arr] of bins){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();
  mesh(g,color,geo)
 }
};
})();
