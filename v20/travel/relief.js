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
 for(const [color,vertices] of colors){
   const geometry=new K.T.BufferGeometry();
   geometry.setAttribute('position',new K.T.Float32BufferAttribute(vertices,3));
   K.mesh(g,color,geometry)
 }
}
