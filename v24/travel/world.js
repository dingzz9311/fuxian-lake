/* Fuxian in summer. All roofs, facades, moving parts and silhouettes are
   built in local coordinates. Static parts in the same coordinate frame
   share one vertex-colour buffer. Cameras can orbit the actual geometry. */
(()=>{
'use strict';
const T=THREE, V=T.Vector3, {cos,sin,PI}=Math;
function kit(g,steps){
 const mesh=(p,c,geo,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m};
 return {T,g,mesh,animate:(obj,fn)=>{obj.userData.joint=true;steps.push(fn)},
 group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a},
 box:(p,c,x,y,z,w,h,d)=>mesh(p,c,new T.BoxGeometry(w,h,d),x,y,z),
 cyl:(p,c,x,y,z,rt,rb,h,n=16)=>mesh(p,c,new T.CylinderGeometry(rt,rb,h,n),x,y,z),
 ball(p,c,x,y,z,w,h,d=w,n=8){let m=mesh(p,c,new T.SphereGeometry(1,n,Math.ceil(n*.5)),x,y,z);m.scale.set(w,h,d);return m},
 beam(p,c,x,y,z,a,b,d,r,n=6){let v=new V(a-x,b-y,d-z),m=mesh(p,c,new T.CylinderGeometry(r,r,v.length(),n),(x+a)*.5,(y+b)*.5,(z+d)*.5);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m},
 face(p,c,pts){let a=[];for(let j=2;j<pts.length;j++)a.push(...pts[0],...pts[j-1],...pts[j]);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));return mesh(p,c,geo)}
 }
}
const clock=Lanterns.time,shadowInclude='#include <shadowmap_pars_fragment>';
function ink(texture=null,park=false){
 // Shader variants only depend on having a map. Do not retain the old
 // preview texture in the compile and cache-key closures after an upgrade.
 const map=!!texture;
 const mat=new T.MeshLambertMaterial({vertexColors:!map,map:texture,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
  Lanterns.install(s,map,park);
  let f=s.fragmentShader.replace(shadowInclude,shadowInclude+'\n#include <shadowmask_pars_fragment>\nuniform float summerTime;');
  let paint=map?`
  vec2 uv=vMapUv;
  vec3 col=diffuseColor.rgb;
  ${park?'':`
  // A second band of directional detail keeps the underlying 3-D
  // height field readable without sharpening UI or inflating device DPR.
  col=texture2D(map,uv,-.58).rgb;
  vec3 facet=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
  float hillLight=dot(normalize(mix(normal,facet,.45)),directionalLights[0].direction);
  float shade=1.-smoothstep(.25,.77,hillLight);
  float crest=smoothstep(.825,.96,hillLight);
  col*=mix(vec3(1.),vec3(.41,.69,.93),shade);
  col+=vec3(.091,.06,.018)*crest;
  `}
  float periphery=max(abs(uv.x-.5),abs(uv.y-.5));
  float fall=smoothstep(.44,.54,periphery);
  vec2 uv2=clamp(uv,0.,1.);
  vec2 c=uv-uv2;
  vec2 r=uv2-sign(c)*.14*abs(sin(7.*c));
  r+=fall*.004*vec2(cos(uv.y*85.),sin(uv.x*112.));
  vec3 edge=texture2D(map,r).rgb;
  vec3 coast=${park?'vec3(.44,.73,.33)':'vec3(.39,.72,.35)'};
  ${park?`
  // Extend water beyond the survey texture on broad screens, without
  // reflecting the beaches back onto the lake.
  float openWater=1.-smoothstep(.22,.277,uv.y);
  coast=mix(coast,vec3(.031,.315,.706),openWater);
  edge=mix(edge,vec3(.031,.292,.715),1.-smoothstep(.11,.20,uv.y));`:''}
  col=mix(col,mix(edge,coast,fall*.77),fall);
  vec2 air=uv*vec2(23.,36.)+vec2(summerTime*.063,summerTime*.034);
  float clouds=sin(air.y+sin(air.x*.4))+cos(air.x-air.y*.41)+.3*cos(air.y*3.+air.x);
  float shadow=smoothstep(1.1,1.78,clouds)*.115;
  col*=vec3(1.0,.991,1.025)-shadow*vec3(1.,.7,.29);
  
  float w=smoothstep(.05,.27,col.b-col.r)*smoothstep(-.02,.1,col.b-col.g);
  vec2 q=vMapUv*vec2(330.,1100.);
  float t=summerTime;
  float rip=sin(q.y+sin(q.x*.89+t)*1.45+t*1.8)+cos(q.x*.44+q.y*.48-t);
  col+=w*vec3(.28,.32,.28)*smoothstep(1.78,2.,rip)*(.54+.46*sin(q.x*1.81+t));
  vec3 outgoingLight=col*mix(vec3(.46,.55,.79),vec3(1.),getShadowMask());`:`
  float light=dot(normal,directionalLights[0].direction);
  float direct=(.66*smoothstep(-.08,.0,light)+.34*smoothstep(.56,.60,light))*getShadowMask();
  vec3 outgoingLight=diffuseColor.rgb*mix(vec3(.39,.48,.76),vec3(1.19,1.095,.96),direct)
    + mix(vec3(.014,.018,.056),vec3(.018,.009,.003),direct);
  `;
  s.fragmentShader=f.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',paint+(map?Lanterns.terrain(park):Lanterns.buildings));
  if(map&&!park)installXingyun(s);
  LakeLight.install(s,!!map);
 };
 mat.customProgramCacheKey=()=>park?'gardens':map?'paper':'cel';return mat
}
const enamel=ink();
function bake(root){
 root.updateMatrixWorld(true);
 const parts=new Map(),v=new V(),matrix=new T.Matrix4();
 function visit(o,parent){
  if(o.userData.joint||o.parent?.userData.joint&&o.isGroup)parent=o;
  if(!o.isMesh){for(const child of [...o.children])visit(child,parent);return}
  if(!parts.has(parent))parts.set(parent,{meshes:[],size:0,inverse:parent.matrixWorld.clone().invert()});
  const part=parts.get(parent);
  part.meshes.push(o);part.size+=o.geometry.index?.count??o.geometry.attributes.position.count;
 }
 visit(root,root);
 // Allocate one contiguous buffer per joint. Don't retain a second JS copy
 // of every vertex on mobile. Keep 16-bit linear colour for dark windows.
 for(const [p,{meshes,size,inverse}] of parts){
  const positions=new Float32Array(size*3),colors=new Uint16Array(size*3),kind=new Uint8Array(size);
  let j=0;
  for(const mesh of meshes){
   const geom=mesh.geometry,pos=geom.attributes.position,idx=geom.index?.array;
   const {r,g,b}=mesh.material.color,R=Math.round(r*65535),G=Math.round(g*65535),B=Math.round(b*65535);
   matrix.multiplyMatrices(inverse,mesh.matrixWorld);
   let k=Lanterns.material(root.name,mesh,p);
   if(k===1){
     const e=matrix.elements,grain=Math.sin(31.7*e[12]+17.9*e[13]+53.3*e[14])*418.4;
     const room=grain-Math.floor(grain);
     k=room<.13?13:room<.63?12:1
   }
   if(k)kind.fill(k,j/3,j/3+(idx?idx.length:pos.count));
   for(let i=0,n=idx?idx.length:pos.count;i<n;i++){
    v.fromBufferAttribute(pos,idx?idx[i]:i).applyMatrix4(matrix);
    positions[j]=v.x;colors[j++]=R;positions[j]=v.y;colors[j++]=G;positions[j]=v.z;colors[j++]=B
   }
   mesh.removeFromParent();geom.dispose();mesh.material.dispose()
  }
  meshes.length=0;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('kind',new T.BufferAttribute(kind,1));geo.setAttribute('color',new T.BufferAttribute(colors,3,true));geo.computeVertexNormals();geo.computeBoundingSphere();
  const normals=geo.attributes.normal.array,packed=new Int8Array(normals.length);
  for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*127);
  geo.setAttribute('normal',new T.BufferAttribute(packed,3,true));
  const o=new T.Mesh(geo,enamel);o.receiveShadow=true;
  // Only static objects belong in the cached directional shadow map.
  o.castShadow=p===root&&root.name!=='winter';p.add(o)
 }
 function prune(o){for(const child of [...o.children])if(child.isGroup){prune(child);if(!child.children.length&&!['portal','right-wing','site-frame','sculpture','baoli-entry','dolphin-arrival'].includes(child.name))child.removeFromParent()}}
 prune(root)
}
const parksY={wheel:118,wonder:29,theatre:43,visitor:19,museum:19,dolphinHotel:36,emerald:28,stellar:57,baoli:35,pets:49,happy:35,farm:40,xiyuan:47,springs:8,dolphins:19,rainbow:22};
window.createAtlas=canvas=>{
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const street=new T.PerspectiveCamera(45,1,.45,2900),ortho=new T.OrthographicCamera(-1,1,1,-1,1,9400), cache={},projected=new V(),ray=new T.Raycaster();
 let camera=ortho;
 const focus=new V(),dir=new V();
 let current,W,H,redraw=true;
 // Only hand the shader complete textures. Keep the small local lake on
 // screen through a timeout, a failed decode or a trip back to the resort.
 const limit=renderer.capabilities.maxTextureSize;
 const plan=(Math.min(innerWidth,innerHeight)<680||limit<4000?'travel/mobile/':'travel/')+'plan.webp';
 const localPlan=window.INLINE_PIXEL?.[plan];
 let lakeGround,detail,pending=false,retryTimer=0,attempt=0;
 function texture(image){
  const tex=new T.Texture(image);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate=true;
  return tex
 }
 function upgradeLake(){
  if(!detail||!lakeGround||lakeGround.map===detail)return;
  const preview=lakeGround.map;
  lakeGround.map=detail;
  preview.dispose();redraw=true;
 }
 function loadPlan(){
  if(detail||pending||retryTimer||document.hidden||(!localPlan&&navigator.onLine===false))return;
  pending=true;
  const img=new Image();
  img.decoding='async';
  if(current?.key!=='lake')img.fetchPriority='low';
  const timer=setTimeout(()=>{fail();img.removeAttribute('src')},14000);
  function clear(){
   clearTimeout(timer);img.onload=img.onerror=null;pending=false
  }
  function fail(){
   clear();
   // A failed preload gets another chance on selection. Never replace
   // the live map with a blank sampler and never start an unbounded loop.
   if(current?.key==='lake'&&attempt<2&&!localPlan){
    retryTimer=setTimeout(()=>{retryTimer=0;if(current.key==='lake')loadPlan()},[850,3200][attempt++])
   }
  }
  img.onerror=fail;
  img.onload=()=>{
   if(!img.naturalWidth||!img.naturalHeight)return fail();
   clear();
   detail=texture(img);upgradeLake()
  };
  img.src=localPlan||plan+'?v=13'
 }
 function resumePlan(){
  if(current?.key!=='lake'||document.hidden||pending||detail)return;
  clearTimeout(retryTimer);retryTimer=0;attempt=0;loadPlan()
 }
 window.addEventListener('online',resumePlan);
 document.addEventListener('visibilitychange',resumePlan);
 function make(key){
  const park=key==='park',raw=key==='aerial',x0=park?SURVEY.ground.cx:raw?800:500,z0=park?SURVEY.ground.cz:raw?600:570;
  const scene=new T.Scene(),steps=[],models={},anchors={},tags={},boats=[],hits=[];
  scene.background=new T.Color(raw?'#7dac92':'#a8d899');
  const sun=new T.DirectionalLight(0xffefd2,2);
  sun.position.set(x0-320,520,z0+240);sun.target.position.set(x0,0,z0);scene.add(sun.target,sun);
  sun.castShadow=!raw;
  Object.assign(sun.shadow.camera,{left:-690,right:690,top:650,bottom:-650,near:30,far:1430});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.55;
  function floor(tex,w,h){
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const relief=!raw&&!park,geom=relief?mountainMesh(T):new T.PlaneGeometry(7*w,7*h);
   const uv=geom.attributes.uv;
   if(!relief)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7-3,uv.getY(i)*7-3);
   const aerialMat=new T.MeshBasicMaterial({map:tex});
   if(raw)aerialMat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
     vec2 edge=vMapUv-clamp(vMapUv,0.,1.);
     vec2 coord=clamp(vMapUv,0.,1.)-edge*.2;
     vec3 a=texture2D(map,clamp(coord,0.,1.)).rgb;
     float border=length(edge);
     vec3 fadeColour=mix(vec3(.045,.17,.14),vec3(.33,.64,.97),smoothstep(.38,.9,coord.y));
     diffuseColor.rgb=mix(a,fadeColour,smoothstep(.0,.115,border));
    `);
   };
   const m=new T.Mesh(geom,raw?aerialMat:ink(tex,park));
   m.rotation.x=-PI/2;m.position.set(x0,-.16,z0);m.receiveShadow=!raw;scene.add(m);return m.material
  }
  function add(id,x,z,scale,build,hit=true){
   const g=new T.Group();g.name=id;
   build(kit(g,steps));bake(g);g.position.set(x,0,z);g.scale.setScalar(scale);
   scene.add(g);models[id]=g;
   if(hit)hits.push(g);
   return g
  }
  if(raw){
   floor(new T.TextureLoader().load('travel/aerial.webp',()=>redraw=true),1600,1200);
   for(let [id,[x,z]] of Object.entries(SURVEY.photos))tags[id]=anchors[id]=new V(x,0,z)
  }else if(park){
   if(window.parkTexture){
    const tex=new T.CanvasTexture(parkTexture());floor(tex,SURVEY.ground.w,SURVEY.ground.h);
    add('garden',0,0,1,buildGrounds,false);
   }
   for(let [id,[x,z]] of Object.entries(SURVEY.atlas)){
    const scale=SURVEY.scale[id];
    if(!['blocks','villas','future'].includes(id)){
     anchors[id]=new V(x,0,z);tags[id]=new V(x,(parksY[id]||18)*scale,z)
    }
    add(id,x,z,scale,k=>SURVEY.build(id,k),!['blocks','future','villas'].includes(id))
   }
   const ship=([x,y,z])=>new V(x,y,z).multiplyScalar(SURVEY.scale.wonder).add(models.wonder.position);
   anchors.wheel=ship([-46,74,-6]);tags.wheel=ship([-46,117,-6]);
   anchors.wonder=ship([0,14,0]);tags.wonder=ship([18,22,8]);
   tags.ocean=tags.dolphins;anchors.ocean=anchors.dolphins;
   tags.tower=ship([87,41,38]);tags.gate.y=23;tags.plaza.y=18;
  }else{
   lakeGround=floor(detail||texture(lakePreview()),1000,1140);
   add('coastline',0,0,1,buildLandscape,false);
   for(let {id} of MAP_DATA.pois){
    const [x,z,s,bearing]=COAST_LAYOUT[id];
    tags[id]=anchors[id]=new V(x,0,z);
    const factor=({resort:.93,redbeach:.77,guanglong:.79,luchong:.85,jianshan:.85,moonbay:.79,museum:.88,sakuravalley:.79,xiaowan:.70,sbay:.76,sunmountain:.72})[id]??1;
    const site=add(id,x,z,s*factor,k=>id==='resort'?buildShip(k):id==='museum'?buildHotel(id,k):buildCoast(id,k));
    site.userData.coastScale=factor;
    site.rotation.y=bearing*PI/180
   }
   // Hinged, tapered gull wings. The small flock banks around the upper basin.
   for(let i=0;i<3;i++){
    let bird=add('flight'+i,0,0,i===1?.58:.77,K=>{
     const {g,face,ball,group,animate}=K;
     ball(g,'#fff8e9',0,0,0,3.6,1.18,1.2);
     ball(g,'#fffafa',2.5,.75,0,1.6,1.4,1.2);
     face(g,'#f5ac43',[[3.6,1,-.68],[5.7,.75,0],[3.6,1,.68]]);
     face(g,'#fffffa',[[-1.2,.4,0],[-5.7,.22,-1.9],[-5.3,.27,1.9]]);
     for(const sign of [-1,1]){
      const wing=group(g);
      face(wing,'#fffff5',[[2,0,0],[1.4,1.8,sign*5.6],[-1.3,1.2,sign*7.3],[-2,0,0]]);
      face(wing,'#fffbe8',[[1.4,1.8,sign*5.6],[-3.8,.8,sign*11.4],[-1.3,1.2,sign*7.3]]);
      face(wing,'#21415e',[[-2.42,1.06,sign*9.66],[-5.3,.4,sign*12.8],[-2.39,.93,sign*9.]]);
      animate(wing,t=>wing.rotation.x=sign*(.06+.42*sin(t*4.7+i)*Math.pow(.5+.5*sin(t*.79+i),2)))
     }
    },false);
    bird.traverse(o=>o.castShadow=false);
    steps.push(t=>{let a=t*.147+i*.23;
     bird.position.set(501+68*sin(a)+i*5,28+i*3+3*sin(t+i),481+73*cos(a)+i*12);
     bird.rotation.y=a;bird.rotation.x=-.35+.12*sin(a*2)
    });
   }
   // Project each animated hull, sail and rig onto the plane of the water,
   // parallel to the sun. Reuse the boat buffer, skip a per-frame shadow pass.
   const drop=new T.Matrix4().set(1,320/520,0,0, 0,0,0,.025, 0,-240/520,1,0, 0,0,0,1);
   const shade=new T.MeshBasicMaterial({color:0x07588c,side:T.DoubleSide,transparent:true,opacity:.30,depthFunc:T.LessDepth});
   shade.forceSinglePass=true;
   const foam=new T.MeshBasicMaterial({color:0xe9fffc,side:T.DoubleSide,transparent:true,opacity:.74,depthWrite:false});
   foam.forceSinglePass=true;
   SAIL_ROUTES.forEach(([[x,z],[b,d]],i)=>{
    const boat=add('boat'+i,x,z,.9,k=>buildCoast('boat',k));
    boat.traverse(n=>n.castShadow=false);
    const shadow=new T.Mesh(boat.children[0].geometry,shade);
    shadow.matrixAutoUpdate=false;shadow.frustumCulled=false;scene.add(shadow);
    const foamPts=[];
    for(let sign of [-1,1])for(let j=0;j<3;j++){
      const u=-5-j*4,v=sign*(1.4+j*1.35);
      foamPts.push(u,0,v,u-5,0,v+sign*2.1,u-2,0,v+sign*1.46)
    }
    const wakeGeo=new T.BufferGeometry();
    wakeGeo.setAttribute('position',new T.Float32BufferAttribute(foamPts,3));
    const wake=new T.Mesh(wakeGeo,foam);scene.add(wake);
    const item={boat,shadow,wake,boost:0};boats.push(item);
    let time=1;
    steps.push(t=>{
     const a=(t+i*6.5+item.boost)*.154;
     item.boost+=Math.max(0,Math.min(.12,t-time))*Math.max(0,(item.until||0)-t)*5;
     time=t;let mix=.5+.46*sin(a);
     boat.position.set(x+(b-x)*mix,.32,z+(d-z)*mix);
     boat.rotation.y=-Math.atan2(d-z,b-x)+PI*(.5-.5*Math.tanh(6*cos(a)));boat.rotation.z=.049*sin(t*1.77+i);
     boat.updateMatrix();shadow.matrix.multiplyMatrices(drop,boat.matrix);shadow.matrixWorldNeedsUpdate=true;
     wake.position.copy(boat.position);wake.position.y=.09;wake.rotation.y=boat.rotation.y;
     wake.scale.x=.54+.46*Math.abs(cos(a))+.3*Math.max(0,(item.until||0)-t);
     wake.visible=Math.abs(cos(a))>.17
    })
   });
  }
  const skyFlyers=[],traffic=[],sails=[];
  models.garden?.traverse(o=>{
   if(o.userData.sail)sails.push(o);
   if(o.name==='lakeside-flyover')skyFlyers.push(o);
   if(o.userData.joint)traffic.push(o)
  });
  return {lanterns:false,key,scene,steps,models,anchors,tags,hits,boats,sails,skyFlyers,traffic,background:scene.background,sun}
 }
 function resize(w,h){
  if(W===w&&H===h)return;W=w;H=h;renderer.setPixelRatio(Math.min(2.25,Math.max(1.55,devicePixelRatio),Math.sqrt(1620000/(w*h))));renderer.setSize(w,h,false);redraw=true
 }
 function select(key){
  current=cache[key]||=make(key);renderer.shadowMap.needsUpdate=true;redraw=true;
  if(key==='lake')resumePlan();
  else if(key==='park'&&!localPlan&&!navigator.connection?.saveData&&!attempt)loadPlan();
  LakeLight.scene(key,()=>{redraw=true});return current
 }
 function frame({x,z,y,yaw,tilt,s,lens=0},cy){
  const rad=PI/180,a=yaw*rad,b=tilt*rad;
  focus.set(x,y,z);dir.set(sin(a)*cos(b),sin(b),cos(a)*cos(b));
  // A continuously increasing inverse camera distance opens up a real
  // perspective view at the plaza. Match the map scale at the focus plane.
  const portrait=current.key==='park'&&!current.ride&&lens>.0025&&tilt<19;
  current.hideFlights=lens>.0001||tilt<25||s>W/225;
  current.scene.background=portrait?null:current.background;
  if(current.key==='park'&&current.portrait!==portrait){
    current.portrait=portrait;
    current.sun.position.x=SURVEY.ground.cx-(portrait?80:320);
    renderer.shadowMap.needsUpdate=true
  }
  if(lens>.00008){
   const d=1/lens;
   camera=street;street.near=Math.max(.44,d*.007);street.far=d+3000;
   street.fov=2*Math.atan(H/(2*d*s))/rad;street.aspect=W/H;
   camera.position.copy(focus).addScaledVector(dir,d);
   street.setViewOffset(W,H,0,H*.5-cy,W,H);
   if(!current.scene.fog)current.scene.fog=new T.Fog('#c7e9fc',d+100,d+680);
   current.scene.fog.color.set(portrait?'#c7e9fc':'#9cd7ac');current.scene.fog.near=d+84;current.scene.fog.far=d+490;

  }else{
   camera=ortho;current.scene.fog=null;
   camera.position.copy(focus).addScaledVector(dir,4680);
   Object.assign(camera,{left:-W/2/s,right:W/2/s,top:cy/s,bottom:(cy-H)/s});
  }
  camera.lookAt(focus);
  if(current.ride)camera.rotateZ(current.ride.bank);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();redraw=true
 }
 function screen(pt){projected.copy(pt).project(camera);return [(1+projected.x)*W/2,(1-projected.y)*H/2]}
 function hit(x,y,t){
  for(let item of current.boats){
   if(!item.boat.visible)continue;
   let [u,v]=screen(item.boat.position);
   if(Math.hypot(x-u,y-v+6)<18){item.until=t+1.35;return 'boat'}
  }
  ray.setFromCamera({x:x*2/W-1,y:1-y*2/H},camera);
  // A transparent picking disc fills the gaps between spokes. Intersect
  // in world space so that the disc foreshortens with the wheel itself.
  let wheelDistance=Infinity;
  if(current.key==='park'){
   const hub=current.anchors.wheel,rz=ray.ray.direction.z;
   const t0=(hub.z-ray.ray.origin.z)/rz;
   if(t0>0&&Math.abs(rz)>.04&&ray.ray.at(t0,projected).distanceToSquared(hub)<(44*SURVEY.scale.wonder)**2)wheelDistance=t0
  }
  const result=ray.intersectObjects(current.hits.filter(o=>o.visible),true).find(r=>{
   for(let o=r.object;o;o=o.parent)if(!o.visible)return false;return true
  });
  if(wheelDistance<(result?.distance??Infinity))return 'wheel';
  if(!result){
   let best=19,id;
   for(let [key,v] of Object.entries(current.anchors)){
    if(current.key==='park'&&!current.models[({ocean:'dolphins',wheel:'wonder'})[key]||key]?.visible)continue;
    const [u,h]=screen(v),gap=Math.hypot(x-u,y-h);
    if((!current.models[key]||current.models[key].visible)&&gap<best&&v.clone().project(camera).z<=1){best=gap;id=key}
   }
   return id
  }
  let o=result.object;while(o.parent!==current.scene)o=o.parent;
  if(o.name==='future')return;
  if(o.name==='rainbow'&&current.key==='park'){
    const [x,z]=SURVEY.project(SURVEY.street([785,992]));
    if(Math.abs(result.point.x-x)<22&&Math.abs(result.point.z-z)<18)return 'plaza'
  }
  if(o.name==='wonder'&&current.key==='park'&&result.point.y>34*SURVEY.scale.wonder&&result.point.x<o.position.x-3*SURVEY.scale.wonder&&Math.abs(result.point.z-current.anchors.wheel.z)<14*SURVEY.scale.wonder)return 'wheel';
  return o.name==='villas'?'emerald':o.name
 }
 // The shoreline camera has a horizon painted on the same GPU surface.
 // Reuse the actual aircraft mesh, tilt and articulated rotors in a sky pass.
 // This keeps the aircraft above rooftops without a second WebGL context.
 let horizon;
 // Restoration gives the renderer a new WebGL resource store. Retire the
 // old sky wrappers without sending their handles to the restored context.
 canvas.addEventListener('webglcontextlost',()=>{
   for(const entry of Object.values(cache)){
     if(!entry.backdrop)continue;
     entry.backdrop.material.uniforms.sky.value=null;
     delete entry.backdrop.userData.stamp
   }
   if(horizon){horizon.material.map=null;horizon.stamp=null}
   rig=null
 });
 function flyover(source,sky,h,t){
   const stamp=sky._view+window.nightMode+window.winterMode;
   if(!horizon){
     const view=new T.OrthographicCamera(0,1,1,0,.1,1200),background=new T.Scene();
     const key=new T.DirectionalLight(0xfff5ce,1.8);
     key.position.set(-4,7,5);background.add(key);
     const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false});
     const card=new T.Mesh(new T.PlaneGeometry(1,1),material);
     card.renderOrder=-2;card.frustumCulled=false;
     const backdrop=new T.Scene();backdrop.add(card);
     const plane=source.clone(),pivot=new T.Group();
     plane.visible=true;pivot.add(plane);background.add(pivot);
     const linked=[];source.traverse(a=>{if(a.isGroup)linked.push(a)});
     let i=0;plane.traverse(a=>{if(a.isGroup)a.userData.originalGroup=linked[i++]});
     view.position.z=600;
     horizon={view,background,backdrop,plane,pivot,material,card}
   }
   const {view,background,backdrop,plane,pivot,material,card}=horizon;
   if(stamp!==horizon.stamp||view.top!==H){
      material.map?.dispose();
      const map=new T.CanvasTexture(sky);map.colorSpace=T.SRGBColorSpace;
      map.generateMipmaps=false;map.minFilter=T.LinearFilter;
      material.map=map;material.needsUpdate=true;horizon.stamp=stamp;
      view.right=W;view.top=H;view.updateProjectionMatrix();
      card.scale.set(W,h,1);card.position.set(W*.5,H-h*.5,-160)
   }
   const a=.142*t-1;
   pivot.position.set(W*(.5+.366*sin(a)),H-h*.60-3.5*sin(2*a),0);
   pivot.rotation.x=.22;pivot.scale.setScalar(Math.min(1.14,h/141,W/345));
   plane.position.set(0,0,0);
   plane.traverse(o=>{if(o.isGroup)o.quaternion.copy(o.userData.originalGroup.quaternion)});
   renderer.autoClear=false;
   renderer.clearDepth();renderer.render(backdrop,view);renderer.render(background,view);
   renderer.autoClear=true
 }
 // Match the painted sky to a depth in camera space. Opaque geometry nearer
 // than this plane (including cabins, cables and the pergola) always wins.
 function panorama(canvas,shot,waterline=0,freeSky=false,skyHeight){
   if(!canvas){if(current.backdrop)current.backdrop.visible=false;return}
   if(!current.backdrop){
     const material=new T.ShaderMaterial({
       uniforms:{sky:{value:null},depthZ:{value:0},ratio:{value:0},lift:{value:0},shore:{value:0},
         resolution:{value:new T.Vector2()},clock,dusk:Lanterns.dusk,snow:Lanterns.holiday},
       vertexShader:`
        varying vec2 st;
        uniform float depthZ;
        void main(){st=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,depthZ,1.);}
       `,
       fragmentShader:`
        varying vec2 st;
        uniform sampler2D sky;
        uniform float ratio,lift,shore,clock,dusk,snow;
        uniform vec2 resolution;
        float rand(vec2 p){return fract(sin(dot(p,vec2(12.53,73.192)))*1364.92);}
        void main(){
          vec2 tex=vec2(st.x,1.-(st.y+lift)/ratio);
          if(shore==0.){
            if(tex.y<0.)discard;
            vec4 skyInk=texture2D(sky,tex);
            gl_FragColor=vec4(skyInk.rgb,skyInk.a*smoothstep(.0,.27,tex.y));
            return;
          }
          vec2 p=st*resolution;
          float y=p.y-shore;
          if(y<0.){gl_FragColor=vec4(texture2D(sky,tex).rgb,1.);return;}
          // Broken reflections get longer towards the terrace. Sample the
          // painted mountains on the other side of the waterline.
          float t=clock*.48;
          float row=floor(36.*log(1.+y/19.));
          float seed=rand(vec2(row,5.6));
          float u=p.x/(4.+y*.12)+seed*27.;
          float light=sin(u*.68+t+row*1.9)+.55*sin(3.4*u-2.*t+row);
          float v=1.-(shore-min(40.,y*.6)*(1.+light*.51))/(resolution.y*ratio);
          vec3 reflection=texture2D(sky,vec2(st.x+.02*light,v)).rgb;
          vec3 far=mix(vec3(.63,.88,.97),mix(vec3(.56,.52,.65),vec3(.52,.72,.88),snow),dusk);
          vec3 near=mix(vec3(.08,.58,.79),vec3(.065,.21,.4),dusk);
          vec3 col=mix(near,far,exp(-y/34.));
          col=mix(col,reflection,.23*exp(-y/65.));
          float axis=abs(p.x-resolution.x*mix(.58,.52,snow))/(10.+.33*y);
          vec3 tint=mix(vec3(1.,.84,.59),vec3(.93,.99,1.),snow);
          float streak=smoothstep(.48,1.48,light);
          col+=tint*(.12+.72*streak)*exp(-axis*axis)*(.6+.4*dusk);
          col+=vec3(.46,.83,1.)*(.048*light+.19*smoothstep(1.25,1.51,light));
          float village=step(.86,rand(vec2(floor(p.x*.38),2.)));
          col+=vec3(1.,.76,.32)*village*exp(-y*.64)*dusk;
          gl_FragColor=vec4(col,1.);
        }
       `
     });
     const mesh=current.backdrop=new T.Mesh(new T.PlaneGeometry(2,2),material);
     mesh.frustumCulled=false;mesh.renderOrder=-5;current.scene.add(mesh)
   }
   const mesh=current.backdrop,mat=mesh.material,u=mat.uniforms;
   mesh.visible=true;mat.transparent=!waterline;mat.depthWrite=!!waterline;
   const stamp=canvas._view+'-'+window.nightMode+'-'+window.winterMode+(current.ride?'-ride':'');
   if(mesh.userData.stamp!==stamp){
     // The canvas can change size between a portrait and an orbit. WebGL2
     // cannot upload a resized canvas into immutable texture storage.
     u.sky.value?.dispose();
     const sky=new T.CanvasTexture(canvas);
     sky.generateMipmaps=false;sky.minFilter=T.LinearFilter;
     u.sky.value=sky;mesh.userData.stamp=stamp
   }
   u.resolution.value.set(W,H);u.shore.value=waterline;
   // During flight the ridgeline slides up with the horizon. Keep the
   // texture's aspect fixed so the moon doesn't flatten on the high pass.
   u.ratio.value=(current.ride?canvas.height*.5:canvas.clientHeight)/H;
   u.lift.value=current.ride?u.ratio.value-skyHeight/H:0;
   u.depthZ.value=projected.set(0,0,-1/shot.lens-(current.ride?200:freeSky?550:waterline?24:128)).applyMatrix4(camera.projectionMatrix).z
 }
 // Reuse the shore helicopter, with an independent rotor clock and no
 // terrain clipping. The dashboard lives in this same WebGL context.
 let rig;
 function rideForeground({t,inCabin,blend,bank,edge,reduced},night){
   if(!rig){
     const view=new T.PerspectiveCamera(50,1,.1,480),overlay=new T.Scene();
     overlay.add(view);
     const cabin=window.makeCabin(T);view.add(cabin);
     const craft=current.skyFlyers.find(o=>o.userData.aircraft).clone(),pivot=new T.Group();
     craft.visible=true;craft.position.set(0,0,0);craft.scale.setScalar(1);
     const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
     craft.traverse(o=>{if(o.isMesh){o.material=paint;o.castShadow=o.receiveShadow=false}});
     pivot.add(craft);overlay.add(pivot);
     const sun=new T.DirectionalLight(0xffedc7,2.3);
     sun.position.set(-3,6,4);
     const ambient=new T.HemisphereLight(0xedf7ff,0x8bb5c7,1.85);
     overlay.add(sun,ambient);
     rig={view,overlay,cabin,craft,pivot,sun,ambient}
   }
   const {view,overlay,cabin,craft,pivot,sun,ambient}=rig;
   view.aspect=W/H;view.updateProjectionMatrix();
   cabin.visible=inCabin;pivot.visible=!inCabin;
   if(cabin.visible){
     cabin.userData.fit(view.aspect,night);cabin.userData.turn(bank);
     cabin.scale.set(1+.23*blend**2,1+.16*blend**2,1)
   }
   if(pivot.visible){
     const d=140,unit=d*2*Math.tan(25*PI/180)/H;
     pivot.position.set(-W*(.13-.03*blend)*unit,-H*.15*unit,-d);
     pivot.scale.setScalar(Math.min(W*.43,H*.31,280)*(1+blend*blend*.23)*unit/52);
     pivot.rotation.set(.33,0,bank*2);
     craft.rotation.set(0,.8+Math.min(1,edge/4)*.35,-.04,'YXZ');
     for(const part of craft.children)if(part.isGroup){
       if(part.position.x<-20)part.rotation.z=reduced?0:t*21;
       else part.rotation.y=reduced?0:-t*13
     }
     sun.intensity=night?1.6:2.4;ambient.intensity=night?1.35:2
   }
   renderer.autoClear=false;
   try{renderer.clearDepth();renderer.render(overlay,view)}finally{renderer.autoClear=true}
 }
 function paint(t){
   clock.value=t;
   const night=window.nightMode&&current.key!=='aerial';
   const festive=night&&current.key==='park'&&window.winterMode;
   Lanterns.holiday.value=festive?1:0;
   if(festive&&!current.firs){
     const tree=new T.Group();tree.name='winter';
     const glow=WinterScene.decor(kit(tree,[]));bake(tree);glow(tree);
     current.scene.add(tree);current.firs=tree;
     const wish=new T.Group();wish.name='winter';
     const stars=WinterScene.decor(kit(wish,[]),true);bake(wish);stars(wish);
     current.scene.add(wish);current.wishTree=wish
   }
   if(current.firs)current.firs.visible=!!festive;
   if(current.wishTree)current.wishTree.visible=!!festive&&!current.pavilionView;
   Lanterns.dusk.value=night?1:0;
   if(night&&!current.lanterns){Lanterns.light(current.models);current.lanterns=[];
     current.scene.traverse(o=>{if(o.isPoints||o.userData.afterDark)current.lanterns.push(o)})
   }
   if(current.lanterns&&current.lit!==night){
     for(const batch of current.lanterns)batch.visible=night;
     current.lit=night
   }

   current.scene.fog?.color.set(current.ride?(night?'#304e76':'#b6def0'):festive?'#6593c0':night?(current.portrait?'#192d52':'#3c5581'):current.portrait?'#abd9fb':'#9cd7ac');
   if(current.scene.fog)current.background.copy(current.scene.fog.color);
   else if(current.key!=='aerial')current.background.set(festive?'#214975':night?'#172444':'#a8d899');
   if(current.wasGate&&!current.gateView)for(const o of current.traffic)o.visible=true;
   current.wasGate=current.gateView;
   for(let cb of current.steps)cb(t);
   for(const o of current.sails)o.visible=!night;
   for(const {boat,shadow,wake} of current.boats){
     boat.visible=shadow.visible=!night;
     if(night)wake.visible=false
   }
   let craft;
   for(const o of current.skyFlyers){
     if(night)o.visible=false;
     else if(o.userData.aircraft&&current.coastFlight){craft=o;o.visible=false}
     else o.visible=!current.hideFlights
   }
   if(current.gateView)for(const o of current.traffic)o.visible=false;
   renderer.render(current.scene,camera);
   if(current.ride)rideForeground(current.ride,night);
   else if(craft)flyover(craft,current.coastFlight,current.skyHeight,t);
   redraw=false
 }
 return {frame,screen,hit,select,paint,panorama,resize,shadow:()=>renderer.shadowMap.needsUpdate=true,dirty:()=>redraw}
}
})();
