/* V5 projection. Physical shoreline, cartographic footprints, true vertical
   relief with a short falloff at the water and around landmark foundations. */
window.COAST_LAYOUT={
 resort:[619,363,.34,0],redbeach:[444,369,.87,42],mingxing:[458,552,.84,104],
 sailing:[549,527.25,.89,-73],luchong:[421,460,.87,25],jianshan:[427,430,.82,35],
 guanglong:[458,342,.78,8],moonbay:[572,362,.73,-34],sakuravalley:[589,393,.72,-77],
 xiaowan:[609,421,.86,-25],sbay:[598,472,.8,-44],sunmountain:[617,445,.9,-26],
 starrytown:[439,789,.87,0],museum:[600,327,.26,0],gushan:[439,694,.56,0]
};
window.SAIL_ROUTES=[[[463,421],[553,482]],[[482,555],[500,651]],[[445,735],[491,675]]];
// Draw the same projected shoreline on the DEM before any HTTP image is
// available. The preview participates in the normal day/night water shader.
window.lakePreview=()=>{
 const canvas=document.createElement('canvas');
 canvas.width=1000;canvas.height=1140;
 const c=canvas.getContext('2d',{alpha:false}),{w,h,data}=RIDGE;
 const hills=document.createElement('canvas');hills.width=w;hills.height=h;
 const ctx=hills.getContext('2d'),pixels=ctx.createImageData(w,h),heights=atob(data);
 for(let i=0;i<w*h;i++){
  const k=Math.min(1,heights.charCodeAt(i)/138),j=i*4;
  pixels.data[j]=203-151*k;pixels.data[j+1]=229-64*k;
  pixels.data[j+2]=132-15*k;pixels.data[j+3]=255
 }
 ctx.putImageData(pixels,0,0);
 c.drawImage(hills,0,0,1000,1140);
 const [a,b,d,e,x,z]=MAP_DATA.world.plan.matrix;
 const projection=new DOMMatrix([a*.52,b*.52,d*.52,e*.52,500+(x-463)*.52,570+(z-587)*.52]);
 const shape=p=>{const path=new Path2D();path.addPath(new Path2D(p.d),projection);return path};
 const shoreline=shape(MAP_DATA.paths[1]);
 c.lineJoin=c.lineCap='round';
 const edge=(path,width,color)=>{c.lineWidth=width;c.strokeStyle=color;c.stroke(path)};
 let seed=734;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<2300;i++){
  c.fillStyle=i%2?'#edffb646':'#49985b29';
  c.beginPath();c.ellipse(280+rand()*450,230+rand()*661,1+rand()*4,.36+rand()*.5,-.37,0,Math.PI*2);c.fill()
 }
 for(const path of MAP_DATA.paths)if(path.width>4)edge(shape(path),3,'#fff6de');
 edge(shoreline,14,'#dceaa580');edge(shoreline,9,'#ffecbc');edge(shoreline,6,'#fffcdf');
 const water=c.createLinearGradient(450,356,520,764);
 water.addColorStop(0,'#5cd0ed');water.addColorStop(.36,'#418edf');
 water.addColorStop(.72,'#39bdec');water.addColorStop(1,'#4699e5');
 c.save();c.clip(shoreline);c.fillStyle=water;c.fillRect(0,0,1000,1140);
 for(const [n,col] of [[46,'#47c9ff55'],[31,'#38ece954'],[18,'#6aebed8e'],[9,'#93eee9ab'],[3,'#e5ffff']])edge(shoreline,n,col);
 for(let i=0;i<3000;i++){
  c.fillStyle=i%3?'#abf8fe59':'#fff8db8c';c.beginPath();
  c.ellipse(400+rand()*200,350+rand()*430,.5+rand()*2.6,.2+rand()*.32,.1-rand()*.25,0,Math.PI*2);c.fill()
 }
 c.restore();
 c.fillStyle='#fff6db';c.fill(shape(MAP_DATA.paths[2]));
 return canvas
};
window.mountainMesh=T=>{
 const {w,h,step,data}=window.RIDGE,bytes=atob(data);
 const geo=new T.PlaneGeometry(1,1,w+1,h+1),{position,uv}=geo.attributes;
 for(let j=-1,k=0;j<=h;j++)for(let i=-1;i<=w;i++,k++){
   const X=i<0?-3000:i>=w?4000:i*step,Z=j<0?-3420:j>=h?4560:j*step;
   const y=i>=0&&j>=0&&i<w&&j<h?bytes.charCodeAt(j*w+i)*.2:0;
   position.setXYZ(k,X-500,570-Z,y);uv.setXY(k,X/1000,1-Z/1140)
 }
 geo.computeVertexNormals();return geo
};
// Small, asymmetrical copses and holiday furniture. One mesh when baked.
window.buildLandscape=K=>{
 const {g,beam,face,cyl,ball,box}=K,{sin,cos,PI}=Math;
 let seed=23;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [x,y,z,size,kind] of window.RIDGE.details){
  const a=K.group(g,x,y-.35,z);a.scale.setScalar(size);a.rotation.y=r()*6.28;
  if(kind===1){
   const h=10+r()*3;
   beam(a,'#996246',0,0,0,1,h*.67,.2,.59,5);beam(a,'#bd7f46',1,h*.67,.2,2,h,0,.48,5);
   for(let j=0;j<8;j++){
    const A=j*PI/4,B=j%2?.73:1;
    const v=(q,l,f)=>[2+q*cos(A)-f*sin(A),h+l,q*sin(A)+f*cos(A)];
    const tip=v(B*5,-B*2.8,0),m=v(B*2.8,j%2?2:.64,0);
    for(let u of [-1,1])face(a,u===1?'#006e66':j%2?'#4dad55':'#229958',[m,v(.01,0,0),v(2.8*B,.27,u*1.24),tip])
   }
  }else if(kind===2){
    const accent=['#fb5640','#ffc43c','#11a4b0'][Math.floor(r()*3)];
    cyl(a,'#be8152',0,2.4,0,.21,.21,5,5);
    for(let j=0;j<10;j++){const q=k=>[3.8*cos(k*PI/5),4,3.8*sin(k*PI/5)];
      face(a,j%2?accent:'#fffceb',[[0,5.9,0],q(j),q(j+1)])}
    for(let t of [-1,1]){box(a,'#fff4cd',t*2,.68,3.8,1.8,.47,4.6);box(a,accent,t*2,.96,4,1.48,.1,3.6)}
  }else{
    cyl(a,'#836148',0,2,0,.51,.79,6,5);
    const c=kind===3?['#448f61','#248368','#78b950']:['#488c51','#98c548','#6cbc59'];
    for(let i=0;i<3;i++){
      const t=i*2.1;ball(a,c[i],2.4*cos(t),5.8+i*1.4,2.4*sin(t),3.8,3.3,3.5,5)
    }
  }
 }
 // Only plant on the ridges, leaving the shore, roads and model pads readable.
 // Interpolate the two actual triangles of each height cell, including the
 // floor offset used in world.js. Sloped terrain must meet every trunk.
 const {w,step,data}=window.RIDGE, elevations=atob(data);
 function height(x,z){
   const i=Math.floor(x/step),j=Math.floor(z/step),u=x/step-i,v=z/step-j;
   const sample=k=>elevations.charCodeAt(j*w+i+k)*.2;
   return (u+v<1 ? sample(0)*(1-u-v)+sample(1)*u+sample(w)*v :
     sample(w+1)*(u+v-1)+sample(1)*(1-v)+sample(w)*(1-u))-.16
 }
 // Forest fingers follow the DEM, with breaks at passes. Each row defines
 // a centre, horizontal and vertical spread, and number of small groups.
 const ridges=[
   [404,296,49,33,8],[375,366,33,43,6],[347,447,39,51,7],
   [371,530,48,38,9],[327,604,43,36,6],[305,670,22,44,4],
   [660,295,25,22,4],[675,417,15,36,4],[645,546,36,28,4],
   [588,583,37,24,6],[557,669,19,48,7],[661,699,31,44,5],
   [523,786,33,59,9],[635,797,42,47,7],[459,855,39,17,4]
 ];
 const keepOut=Object.values(window.COAST_LAYOUT),trees=[],colors=new Map();
 function facet(c,a,b,d){
   if(!colors.has(c))colors.set(c,[]);
   colors.get(c).push(...a,...b,...d)
 }
 // Each tree uses just 14 triangles. The taller, cooler evergreens sit
 // above lower sunlit lime and sage crowns. Small trees thin out at edges.
 function tree(x,y,z,h,spire){
   const dark=spire?'#196b62':'#368853', light=spire?'#34966b':r()<.5?'#8ec65b':'#69b062';
   const angle=r()*PI,tip=[x+.06*h,y+h,z],base=[x,y+.13*h,z];
   const edge=(i,t,radius)=>[x+radius*h*cos(angle+i*PI*.4),y+h*t,z+radius*h*sin(angle+i*PI*.4)];
   for(let i=0;i<5;i++){
     const a=edge(i,spire?.37:.51,spire?.24:.41),b=edge(i+1,spire?.37:.51,spire?.24:.41);
     facet(dark,base,b,a);facet(i===1?dark:light,a,b,tip)
   }
   for(let i=0;i<2;i++){
     const a=edge(i,-.09,.052),b=edge(i+2.5,-.09,.052);
     const c=edge(i,.28,.039),d=edge(i+2.5,.28,.039);
     facet('#835f46',a,b,d);facet('#835f46',a,d,c)
   }
 }
 for(const [cx,cz,rx,rz,count] of ridges){
   for(let i=0;i<count;i++){
     const a=i*2.4+r()*.5,d=Math.sqrt((i+.26)/count);
     const x=cx+rx*d*cos(a),z=cz+rz*d*sin(a),size=6+3*r(),n=3+Math.floor(4*r());
     for(let j=0;j<n;j++){
       const angle=2.4*j+i,spread=Math.sqrt(j)*4.7;
       const X=x+spread*cos(angle),Z=z+.72*spread*sin(angle),Y=height(X,Z);
       if(Y<4||Math.abs(height(X+2,Z)-height(X-2,Z))>2||
          Math.abs(height(X,Z+2)-height(X,Z-2))>2||
          keepOut.some(([u,v])=>(X-u)**2+(Z-v)**2<32**2)||
          trees.some(([u,v])=>(X-u)**2+(Z-v)**2<3.3**2))continue;
       const spire=Y>14?r()<.78:r()<.31;
       tree(X,Y,Z,size*(spire?1.18:.96)*(1-.43*j/n),spire);trees.push([X,Z])
     }
   }
 }
 // Break up the old print margin around Xingyun. These low, staggered
 // groups sit on dry ground beyond the beach and preserve the two bays.
 for(const [x,z,count,h] of [[365,711,4,6],[316,761,7,8],[301,804,3,5],[337,871,5,7],[400,831,4,6]]){
   for(let j=0;j<count;j++){
     const a=j*2.4+x*.2,d=4.1*Math.sqrt(j);
     const u=x+d*cos(a),v=z+d*.67*sin(a);
     tree(u,height(u,v),v,h*(1-.44*j/count),j%3===1)
   }
 }
 for(const [color,vertices] of colors){
   const geometry=new K.T.BufferGeometry();
   geometry.setAttribute('position',new K.T.Float32BufferAttribute(vertices,3));
   K.mesh(g,color,geometry)
 }
}

// Both water polygons use the V5 Fuxian projection. The original illustration
// clipped Xingyun at its print trim. MAP_DATA.paths[0] now holds the complete
// OSM relation 1950338, Oct 22 2026 (549 WGS84 points including closure).
// A local texture keeps the restored shore on the same mesh as the main lake:
// terrain shading, wave highlights and night colours apply without a new draw.
window.installXingyun=(()=>{
 const x0=268,z0=704,w=144,h=208;
 let patch;
 function makePatch(){
  const canvas=document.createElement('canvas'),s=3.5;
  canvas.width=w*s;canvas.height=h*s;
  const c=canvas.getContext('2d');
  c.setTransform(s,0,0,s,-s*x0,-s*z0);
  const [a,b,d,e,dx,dz]=MAP_DATA.world.plan.matrix;
  const coords=MAP_DATA.paths[0].d.match(/[-.\d]+/g).map(Number),shore=new Path2D();
  for(let i=0;i<coords.length;i+=2){
   const u=coords[i],v=coords[i+1];
   const x=500+.52*(a*u+d*v+dx-463),z=570+.52*(b*u+e*v+dz-587);
   if(i)shore.lineTo(x,z);else shore.moveTo(x,z)
  }
  shore.closePath();
  let seed=1950338;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const base=c.createLinearGradient(302,740,338,893);
  base.addColorStop(0,'#c5e482');base.addColorStop(.6,'#cbe686');base.addColorStop(1,'#d9eb8f');
  c.fillStyle=base;c.fillRect(x0,z0,w,h);
  function wash(x,z,r,ink){
   const g=c.createRadialGradient(x,z,0,x,z,r);
   g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
  }
  for(let i=0;i<100;i++)wash(278+126*rnd(),715+188*rnd(),8+12*rnd(),i%3?'#86ca653d':'#ffef8e5a');
  for(let i=0;i<205;i++){
   c.beginPath();c.ellipse(280+120*rnd(),718+177*rnd(),.8+2.6*rnd(),.14+rnd()*.56,-.45+.5*rnd(),0,Math.PI*2);
   c.fillStyle=i%2?'#81be6677':'#fcffad65';c.fill()
  }
  c.lineJoin='round';
  function rim(width,color){c.lineWidth=width;c.strokeStyle=color;c.stroke(shore)}
  rim(19,'#fcf29926');rim(14,'#ffdf8f66');rim(10,'#fff3bf');rim(6.5,'#f3bd79');rim(4.8,'#fff9d5');
  c.save();c.clip(shore);
  const deep=c.createLinearGradient(320,735,383,875);
  deep.addColorStop(0,'#46a9df');deep.addColorStop(.45,'#399cda');deep.addColorStop(1,'#67cbef');
  c.fillStyle=deep;c.fill(shore);
  wash(328,815,36,'#82edffc9');wash(364,855,25,'#137bbda6');wash(352,767,27,'#25bed7ab');
  rim(24,'#6deee82b');rim(16,'#48eadf44');rim(10,'#4cdcdf85');rim(5,'#78eee7c4');rim(2,'#ccffffcf');
  for(let i=0;i<250;i++){
   const x=318+rnd()*71,z=726+rnd()*147;
   c.beginPath();c.ellipse(x,z,.42+rnd()*1.55,.12+rnd()*.2,-.04,0,Math.PI*2);
   c.fillStyle=i%4?'#b0faff57':'#efffff9f';c.fill()
  }
  c.restore();
  // Fade into the neighbouring fields. Keep the ring road east of the
  // double northern bay and the contour marks to its northwest intact.
  c.globalCompositeOperation='destination-in';
  function mask(x,z,X,Z,lo,hi){
    const g=c.createLinearGradient(x,z,X,Z);
    for(const [t,k] of [[0,0],[lo,1],[hi,1],[1,0]])g.addColorStop(t,'rgba(0,0,0,'+k+')');
    c.fillStyle=g;c.fillRect(x0,z0,w,h)
  }
  mask(272,0,400,0,.106,.968);mask(0,709,0,905,.061,.954);
  c.globalCompositeOperation='destination-out';
  const g=c.createRadialGradient(320,730,13,320,730,23);
  g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(x0,z0,w,h);
  patch=new THREE.CanvasTexture(canvas);patch.colorSpace=THREE.SRGBColorSpace;
  return patch
 }
 return shader=>{
  shader.uniforms.xingyunMap={value:patch||makePatch()};
  const sample='col=texture2D(map,uv,-.58).rgb;';
  shader.fragmentShader='uniform sampler2D xingyunMap;\n'+shader.fragmentShader.replace(sample,sample+`
    vec2 xingyunUV=(vec2(uv.x,1.-uv.y)*vec2(1000.,1140.)-vec2(${x0}.,${z0}.))/vec2(${w}.,${h}.);
    vec4 inlet=texture2D(xingyunMap,vec2(xingyunUV.x,1.-xingyunUV.y),-.58);
    col=mix(col,inlet.rgb,inlet.a);`);
 };
})();
