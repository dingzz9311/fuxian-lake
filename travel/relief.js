/* V5 projection. Physical shoreline, cartographic footprints, true vertical
   relief with a short falloff at the water and around landmark foundations. */
window.COAST_LAYOUT={
 resort:[619,363,.34,0],redbeach:[444,369,.87,42],mingxing:[458,552,.84,104],
 sailing:[549,527.25,.89,-73],luchong:[421,460,.87,25],jianshan:[427,430,.82,35],
 guanglong:[458,342,.78,8],moonbay:[572,362,.73,-34],sakuravalley:[589,393,.72,-77],
 xiaowan:[609,421,.86,-25],sbay:[598,472,.8,-44],sunmountain:[617,445,.9,-26],
 starrytown:[439,789,.87,0],museum:[614,332,.46,-23],gushan:[439,694,.56,0]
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
}
