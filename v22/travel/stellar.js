// Star Bay hillside cluster. Local coordinates relative to core (1500,128).
// Visitor-facing canopy is illustrative. No entrance/pin is encoded here.
(()=>{
'use strict';
const glass='#397999',lake='#6ababf',deep='#294864',gold='#ffb633',white='#fff6d5',stone='#f3b597',rose='#de8f71',honey='#ffdf88';
function parts({g,T,mesh}){
 const bins=new Map();
 function quad(c,a,b,d,e){
  if(!bins.has(c))bins.set(c,[]);
  bins.get(c).push(...a,...b,...d,...a,...d,...e);
 }
 function wall(c,a,b,y,h){
  quad(c,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]])
 }
 function finish(){
  for(const [c,arr] of bins){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
   geo.computeVertexNormals();mesh(g,c,geo)
  }
 }
 return {wall,quad,finish};
}
window.buildStellar=function(K){
 const {T,g,box,cyl,mesh}=K,{wall,quad,finish}=parts(K);
 // Round returns and continuous double bend. Local balcony edge faces south.
 const angle=-.53,C=Math.cos(angle),S=Math.sin(angle);
 const pt=(x,z)=>[C*x-S*z,S*x+C*z];
 const path=[[-52,12],[-48,9],[-40,2],[-34,-3],[-30,-5],[-25,-6],[-18,-5],[-10,-3],[0,0],[9,2.8],[16,4.7],[21,5.3],[25,5],[29,3.6],[34,.3],[39,-4],[45,-9],[49,-12]];
 const levels=13,floor=3.74,base=6,H=base+floor*levels;
 function edge(r){
  const P=[],N=[];
  path.forEach(([x,z],i)=>{
   const [a,b]=path[Math.max(0,i-1)],[u,v]=path[Math.min(i+1,path.length-1)];
   const t=Math.atan2(v-b,u-a);
   const p=k=>pt(x+r*Math.cos(k),z+r*Math.sin(k));
   P.push(p(t+Math.PI/2));N.push(p(t-Math.PI/2));
   if(i===path.length-1)for(let j=1;j<8;j++)P.push(p(t+Math.PI/2-j*Math.PI/8));
   if(!i)for(let j=1;j<8;j++)N.splice(0,0,p(t-Math.PI/2-j*Math.PI/8));
  });
  return P.concat(N.reverse())
 }
 const outside=edge(9.65),inside=edge(7.7),rim=edge(10.15),interior=edge(8.91);
 function top(pts,y,c){
  const shape=pts.map(([x,z])=>new T.Vector2(x,z));
  const a=T.ShapeUtils.triangulateShape(shape,[]).flatMap(t=>t.flatMap(k=>[pts[k][0],y,pts[k][1]]));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals();mesh(g,c,geo)
 }
 function band(c,p,q,i,j,y){
  const v=P=>[P[0],y,P[1]];
  quad(c,v(p[i]),v(p[j]),v(q[j]),v(q[i]))
 }
 function pair(p,q,t){return [p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t]}
 for(let i=0;i<outside.length;i++){
  const j=(i+1)%outside.length,A=outside[i],B=outside[j],a=inside[i],b=inside[j];
  wall(deep,a,b,.04,H-.04);
  wall(gold,rim[i],rim[j],H-.28,1.53);
  wall(honey,rim[i],rim[j],H+1.25,.44);
  band(white,rim,interior,i,j,H+1.69);
  wall(stone,interior[i],interior[j],H+.52,1.17);
  for(let k=0;k<levels;k++){
   const y=base+floor*k;
   wall(stone,A,B,y,.74);
   wall(k%3?lake:glass,A,B,y+.74,.79);
   band(white,outside,inside,i,j,y+1.53);
   wall((k*3+i)%13===0?honey:glass,pair(pair(a,b,.1),pair(A,B,.1),.092),pair(pair(a,b,.73),pair(A,B,.73),.092),y+1.56,2.06);
  }
  // Thin vertical reveals under balcony runs.
  if(i%2===0)wall(rose,pair(A,a,.45),pair(B,b,.45),.02,base);
 }
 top(interior,H+.55,'#f1d0a4');
 function block(c,x,y,z,w,h,d){const [X,Z]=pt(x,z);box(g,c,X,y,Z,w,h,d).rotation.y=-angle}
 for(const [x,z] of [[-23,-5],[18,4]]){
  block(stone,x,H+1.82,z,9,2.53,6);block(white,x,H+3.18,z,10,.55,7);
  block(glass,x,H+3.52,z,7,.16,4.5)
 }
 const [x,z]=pt(-5,10);
 for(const [c,y,r,h] of [[stone,.24,12,.46],[white,.61,10,.33],[gold,5.63,10.75,.86],[white,6.2,10.8,.34],[lake,6.44,9,.17]]){
  cyl(g,c,x,y,z,r,r,h,24).scale.z=.69;
 }
 for(let i of [-8,-5,5,8]){
  cyl(g,white,x+i,2.97,z+3,.4,.56,5.4,8)
 }
 finish()
};
window.buildBlocks=function(K){
 const {g,box}=K,{wall,finish}=parts(K);
 // V-shaped residential terraces along the uphill curve.
 [[1224,361],[1282,318],[1341,281],[1400,245]].forEach(([X,Z],idx)=>{
  const x=X-1500,z=Z-128,n=11+idx,H=n*3.51;
  for(const [u,v] of [[-6,-24],[20,-14]]){
   const L=Math.hypot(u,v),a=u/L,b=v/L;
   const P=(l,d)=>[x+a*l-b*d,z+b*l+a*d];
   function slab(c,y,h,d,l=L+3,s=L*.5){
    const [X,Z]=P(s,0);box(g,c,X,y,Z,l,h,d).rotation.y=-Math.atan2(b,a)
   }
   slab(idx%2?stone:'#f9c89b',H*.5,H,12);
   slab(white,H+.34,.72,13.4);slab(rose,H+.9,.6,11,L+1);
   slab(stone,H+2.1,2.4,6,8,7);slab(white,H+3.4,.45,7,9,7);
   for(let d of [-1,1]){
    for(let k=0;k<n;k++){
     const Y=3.51*k+.41;
     wall(glass,P(-.9,6.1*d),P(L+.8,6.1*d),Y,2.5);
     wall(white,P(-1.6,6.3*d),P(L+1.6,6.3*d),Y,.58);
    }
    for(let i=0;i<=4;i++)wall(stone,P(L*i/4-.53,6.21*d),P(L*i/4+.53,6.21*d),0,H)
   }
  }
 });
 finish()
};
})();
