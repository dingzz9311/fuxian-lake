/* 宝麗湾亲水庭院 · local origin on the pool surface. The slide ends
   share coordinates with the ripples painted by the courtyard builder. */
window.buildAquaPlay = function buildAquaPlay(K) {
  'use strict';
  const {g,T,mesh,group,animate,cyl,ball}=K;
  const white=0xfffef3, jade=0x8ad0b1, sage=0xbce5bd, dark=0x388f82, ice=0xd9f7ed,
        mint=0x8dd9d4, gold=0xf7c766, coral=0xf37071, blush=0xff9993, red=0xc54655;
  // Collect faceted surfaces by paint. Curved elements share the same
  // spine for the inside, outside, white lips and raised tube flanges.
  const paint=new Map();
  function face(c,...pts){
    if(!paint.has(c))paint.set(c,[]);
    const dest=paint.get(c);
    for(let i=2;i<pts.length;i++)dest.push(...pts[0],...pts[i-1],...pts[i]);
  }
  function slab(c,x,y,z,w,h,d){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h/2,u=y-h/2;
    face(c,[l,t,f],[r,t,f],[r,t,b],[l,t,b]);
    face(c,[l,u,b],[r,u,b],[r,u,f],[l,u,f]);
    face(c,[l,u,f],[r,u,f],[r,t,f],[l,t,f]);
    face(c,[r,u,b],[l,u,b],[l,t,b],[r,t,b]);
    face(c,[l,u,b],[l,u,f],[l,t,f],[l,t,b]);
    face(c,[r,u,f],[r,u,b],[r,t,b],[r,t,f]);
  }
  function bar(c,x,y,z,X,Y,Z,r=.075){
    // Square rails, open where embedded in another frame.
    const a=new T.Vector3(x,y,z), b=new T.Vector3(X,Y,Z), v=b.clone().sub(a).normalize();
    const u=new T.Vector3(Math.abs(v.y)>.95?1:0,Math.abs(v.y)>.95?0:1,0).cross(v).normalize().multiplyScalar(r);
    const w=v.cross(u);
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(u,i).addScaledVector(w,j).toArray());
    const s=ring(a),t=ring(b);
    for(let i=0;i<4;i++){const j=(i+1)%4;face(c,s[i],s[j],t[j],t[i])}
  }
  function rail(x,z,X,Z,y,n,wall=false){
    bar(white,x,y+1.22,z,X,y+1.22,Z);
    for(let i=0;i<=n;i++){
      const a=x+(X-x)*i/n,b=z+(Z-z)*i/n;
      bar(white,a,y,b,a,y+1.22,b,(i===0||i===n) ? .08 : .047);
    }
    if(wall)slab(sage,(x+X)/2,y+.57,(z+Z)/2,Math.abs(X-x)||.07,1.1,Math.abs(Z-z)||.07);
  }
  function sweep(pts,profile,colors){
    let prev;
    for(let i=0;i<pts.length;i++){
      const [x,y,z]=pts[i],a=pts[Math.max(i-1,0)],b=pts[Math.min(i+1,pts.length-1)];
      const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
      const ring=profile(i).map(([u,v])=>[x+u*dz/l,y+v,z-u*dx/l]);
      if(prev)for(let j=1;j<ring.length;j++)face(colors(i,j),prev[j-1],prev[j],ring[j],ring[j-1]);
      prev=ring;
    }
    return prev;
  }
  // All flumes have a continuous curved trough, contrasting outer hull
  // and a solid rolled edge that reads at the low mobile viewing scale.
  function flume(pts,w,frame,lip){
    const profile=[[-1,.72],[-.86,.72],[-.68,.23],[-.36,.035],[.36,.035],[.68,.23],[.86,.72],[1,.72],[.83,.1],[.48,-.12],[-.48,-.12],[-.83,.1],[-1,.72]];
    const p=profile.map(([x,y])=>[x*w,y]);
    const end=sweep(pts,()=>p,(i,j)=>j===1||j===7?lip:j>7?frame:i===2||i===5||i===8?sage:white);
    face(lip,end[0],end[1],end[11]);
    for(let j=1;j<5;j++)face(lip,end[j],end[j+1],end[11-j],end[12-j]);
    face(lip,end[5],end[6],end[7]);
  }
  // Coral hill with three scalloped chutes, raised gate and twin awnings.
  const cx=7.6;
  for(const i of [-1,0,1]){
    const x=cx+3.55*i,h=i?2.31:3.45,z=i?2.1:3.15;
    slab(coral,x,h/2,-5.89,3.55,h,3.54);
    slab(blush,x,h,-5.89,3.55,.18,3.6);
    const path=[[-4.15,h],[-3.74,h-.05],[-3.31,h-.2],[-2.74,h-.55],[-1.41,h*.48],[-.55,h*.30],[.18,h*.16],[.87,.19],[z,.095]];
    flume(path.map(([p,y])=>[x,y,p]),1.29,coral,white);
    for(const v of [-1,1])slab(coral,x+v*1.37,h+.56,-4.83,.225,1.32,.43);
    for(const s of [-1,1]){
      const a=x+s*1.43,b=x+s*1.16;
      const wall=[[-4.17,h+.85],[-3.51,h+.8],[-2.66,h+.41],[-1.23,h*.59+.48],[.16,.57]];
      for(let j=1;j<wall.length;j++){
        const [z1,y1]=wall[j-1],[z2,y2]=wall[j];
        for(const u of [a,b])face(coral,[u,0,z1],[u,y1,z1],[u,y2,z2],[u,0,z2]);
        face(blush,[a,y1,z1],[b,y1,z1],[b,y2,z2],[a,y2,z2]);
      }
      face(red,[a,0,.16],[b,0,.16],[b,.57,.16],[a,.57,.16]);
    }
    const t=h+1.02;
    slab(blush,x,t,-4.29,2.98,2.02,.41);
    cyl(g,white,x,t,-4.061,1,1,.115,14).rotation.x=Math.PI/2;
    cyl(g,0xe95560,x,t,-3.984,.85,.85,.09,14).rotation.x=Math.PI/2;
    if(i){
      for(const v of [-1,1])slab(coral,x+v*1.46,3.92,-5.47,.27,3.28,.3);
      const corners=[[x-1.58,5.69,-7.06],[x+1.58,5.48,-7.06],[x+1.58,5.69,-4.52],[x-1.58,5.48,-4.52]];
      for(let j=0;j<4;j++)face(j%2?0xffdaac:0xffedc6,corners[j],corners[(j+1)%4],[x,5.23,-5.79]);
    }
  }
  for(const i of [-1,1])for(const z of [-7.15,-4.52])slab(coral,cx+i*1.31,5.23,z,.36,3.7,.36);
  slab(red,cx,6.76,-5.84,3.64,.36,3.55);
  for(let i=0;i<4;i++)slab(i%2?coral:blush,cx,7.02+i*.21,-5.84,3.42-i*.69,.23,3.34-i*.66);
  slab(0x574564,cx+.19,7.23,-4.127,.15,.92,.12);
  cyl(g,0x574564,cx-.027,6.89,-4.04,.239,.239,.13,8).rotation.x=Math.PI/2;

  // Staggered platforms and stairs on the mint water tower.
  const tx=-6.2,tz=-5;
  slab(gold,tx,5.58,tz,4.03,.25,3.7);
  slab(white,tx,5.75,tz,4.06,.11,3.73);
  slab(gold,-7.54,3.22,-2.24,4.04,.24,2.11);
  slab(white,-7.54,3.38,-2.24,4.09,.11,2.19);
  slab(gold,-3.87,2.46,-2.3,3.16,.27,2.13);
  for(const x of [-7.98,-4.42])for(const z of [-6.62,-3.38]){
    bar(white,x,0,z,x,8.78,z,.12);
    slab(dark,x,.19,z,.35,.4,.35);
  }
  for(const x of [-9.37,-5.58,-2.48])for(const z of [-3.13,-1.36]){
    bar(white,x,0,z,x,x===-2.48?3.75:4.62,z,.101);
    slab(dark,x,.15,z,.31,.32,.31);
  }
  rail(-7.99,-3.36,-4.41,-3.36,5.78,4,true);
  rail(-7.99,-6.62,-4.41,-6.62,5.78,5);
  rail(-4.41,-6.62,-4.41,-3.36,5.78,4,true);
  rail(-7.99,-6.62,-7.99,-4.84,5.78,2);
  rail(-9.4,-1.34,-5.64,-1.34,3.43,5,true);
  rail(-5.62,-1.34,-5.62,-2.19,3.43,1);
  rail(-4.16,-1.34,-2.44,-1.34,2.6,2,true);
  rail(-2.44,-1.34,-2.44,-3.19,2.6,3);
  slab(gold,-5.4,2.78,-2.65,.5,.4,1.16);
  slab(gold,-5.65,3.11,-2.65,.42,.36,1.16);
  // Small crossing flight behind the foredeck, visible through the posts.
  for(let i=0;i<7;i++)slab(i%2?0xffdfa5:0xf7b04e,-7.85+i*.415,3.6+i*.32,-3.83,.43,.33,1.23);
  for(const z of [-3.62,-4.4]){
    bar(white,-8.05,3.45,z,-5.18,5.74,z);
    bar(white,-8.05,4.54,z,-5.18,6.83,z);
    for(const i of [0,1,2,3])bar(white,-8.05+i*.957,3.45+i*.764,z,-8.05+i*.957,4.54+i*.764,z,.052);
  }
  // Gold ship's wheel set into the upper rail.
  const spoke=i=>[tx+Math.sin(i*Math.PI/4)*.54,6.96+Math.cos(i*Math.PI/4)*.54,-3.13];
  for(let i=0;i<8;i++){
    bar(gold,...spoke(i),...spoke(i+1),.064);
    if(!(i%2))bar(gold,tx,6.96,-3.13,...spoke(i),.054);
  }
  cyl(g,0xfda034,tx,6.96,-3.09,.17,.17,.15,8).rotation.x=Math.PI/2;
  function stairs(x,z,h,Z,H,n,w){
    const d=(Z-z)/n,s=(H-h)/n;
    for(let i=0;i<n;i++)slab(i%2?0xffe0a1:0xf3b968,x,h+s*(i+.5),z+d*(i+.5),w,Math.abs(s)+.04,Math.abs(d)+.035);
    for(const u of [x-w/2,x+w/2]){
      for(const k of [0,.5,1])bar(white,u,h+(H-h)*k,z+(Z-z)*k,u,h+(H-h)*k+1.15,z+(Z-z)*k);
      for(const y of [0,1.15])bar(white,u,h+y,z,u,H+y,Z);
    }
  }
  stairs(-8.73,-5.81,5.78,-3.17,3.43,7,1.31);
  stairs(-3.26,-3.29,2.57,-6.73,.04,7,1.42);
  // Pointed pavilion, pierced lantern, fish-scale vents on four faces.
  function hip(y,a,Y,A,c){
    for(let i=0;i<4;i++){
      const dx=[-1,1,1,-1],dz=[1,1,-1,-1],j=(i+1)%4;
      const p=(k,r,h)=>[tx+dx[k]*r,h,tz+dz[k]*r];
      const p0=p(i,a,y),p1=p(j,a,y),q0=p(i,A,Y),q1=p(j,A,Y);
      face(c,p0,p1,q1,q0);
      bar(white,...p0,...q0,.044);
      bar(white,...p0,...p1,.071);
      if(Y>12){
        for(const t of [.26,.57])for(const u of (t>.5?[.5]:[.27,.5,.73])){
          function roof(v,w){
            const r=a+(A-a)*v+.014;
            return [tx+(dx[i]+(dx[j]-dx[i])*w)*r,y+(Y-y)*v,tz+(dz[i]+(dz[j]-dz[i])*w)*r];
          }
          face(dark,roof(t-.072,u),roof(t,u+.046),roof(t+.072,u),roof(t,u-.046));
        }
      }
    }
  }
  hip(8.47,2.27,9.84,1.07,mint);
  slab(0x4f9d9d,tx,10.22,tz,2.01,.87,2.01);
  for(const s of [-1,1])for(const u of [-1,-.5,0,.5,1]){
    bar(white,tx+s*1.039,9.8,tz+u,tx+s*1.039,10.72,tz+u,.065);
    bar(white,tx+u,9.8,tz+s*1.039,tx+u,10.72,tz+s*1.039,.065);
  }
  hip(10.69,1.25,13.34,.042,0xace4e2);
  cyl(g,white,tx,13.35,tz,.03,.15,.27,6);
  // Hinged bucket and the small toucan perched on its supply pipe.
  const bx=-9.39,bz=-1.82;
  for(const s of [-1,1])bar(white,bx+1.23*s,3.42,bz,bx+1.23*s,7.54,bz,.094);
  bar(white,bx-1.32,7.49,bz,bx+1.32,7.49,bz,.104);
  const bucket=group(g,bx,7.49,bz);
  cyl(bucket,jade,0,-.48,0,.91,.76,.65,10);
  cyl(bucket,white,0,.27,0,1.07,.91,.89,10);
  cyl(bucket,ice,0,.76,0,1.1,1.1,.12,10);
  cyl(bucket,0x51c9cf,0,.83,0,.969,.969,.03,10);
  // A pulse of water follows the tip of the hinged bucket.
  const fall=group(g,bx,7.38,bz+1.36);
  for(let j=-2;j<=2;j++){
    const x=.31*j,z=.19*Math.cos(j*2);
    cyl(fall,j%2?0x8de3e6:0xc6fff5,x,-2.86,z,.168,.065,5.69,5);
    cyl(fall,0xe7fff9,x,-6.22+.32*Math.sin(j*3.4),z,.07,.116,.61,5);
  }
  animate(bucket,t=>{bucket.rotation.x=.10+1.19*Math.pow(.5+.5*Math.sin(t*.071*12),8)});
  animate(fall,t=>{
    const phase=t*.071*12-.16;
    const flow=Math.pow(.5+.5*Math.sin(phase),22);
    fall.scale.set(.002+flow,.002+flow,.002+flow);
    fall.position.y=7.47-6.93*(1-flow)*(Math.cos(phase)<0?1:0)
  });
  bar(white,bx,7.6,bz-1.25,bx,9.37,bz-1.25);
  bar(white,bx,9.35,bz-1.25,bx,9.35,bz-.19);
  ball(g,0x184765,bx,9.82,bz-.83,.34,.53,.3,6);
  ball(g,0xffdf85,bx+.13,9.865,bz-.65,.24,.33,.19,5);
  ball(g,0xffad36,bx+.39,10.15,bz-.78,.435,.18,.17,6);

  // Enclosed twisting tube, terminating at (-9.45, .18, 4.65).
  const tube=new T.CatmullRomCurve3([
    [-9.45,4.36,-2.24],[-11.53,4.16,-2.21],[-12.81,3.46,-1.16],
    [-12.55,2.75,.31],[-10.17,1.81,1.89],[-9.45,1.11,3.35],[-9.45,1.05,4.65]
  ].map(v=>new T.Vector3(...v)));
  const sections=[],radii=[];
  for(let i=0;i<=20;i++){
    const band=i%4===0;
    const offsets=band?[-.10,-.064,.064,.10]:[0];
    for(const off of offsets){
      if((!i&&off<0)||(i===20&&off>0))continue;
      const t=i/20+off/13;
      const p=tube.getPointAt(t);
      if(t>.94) p.x=-9.45;
      sections.push(p.toArray());
      radii.push(band&&Math.abs(off)<.08 ? .96 : .87);
    }
  }
  const circle=r=>Array.from({length:11},(_,j)=>[r*Math.cos(j*Math.PI/5),r*Math.sin(j*Math.PI/5)]);
  const rim=sweep(sections,i=>circle(radii[i]),(i,j)=>radii[i]>.9||radii[i-1]>.9?white:j<6?ice:jade);
  const opening=circle(.76).map(([x,y])=>[-9.45+x,1.05+y,4.666]);
  const deep=circle(.7).map(([x,y])=>[-9.45+x,1.09+y,4.02]);
  for(let j=0;j<10;j++){
    face(white,rim[j],rim[j+1],opening[j+1],opening[j]);
    face(dark,opening[j],opening[j+1],deep[j+1],deep[j]);
  }
  face(0x245e67,...deep.slice(0,10));
  for(const [x,h,z] of [[-12.74,3.31,-1.11],[-10.44,1.73,1.74]])bar(white,x,0,z,x,h-.73,z,.123);
  flume([[-4.94,2.55,-1.33],[-4.69,2.5,-.69],[-4.13,2.17,-.21],[-3.3,1.79,.15],
         [-2.3,1.27,.54],[-1.48,.73,1.06],[-1.01,.38,1.87],[-.85,.158,2.87],[-.85,.115,3.95]],.98,jade,ice);
  for(const [c,pts] of paint){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    mesh(g,c,geo);
  }
};
