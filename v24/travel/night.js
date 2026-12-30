// The lantern palette is assigned once while combining meshes. No per-window
// materials, dynamic shadow passes or full-screen bloom buffers on mobile.
window.Lanterns=(()=>{
 const holiday={value:0},time={value:0},dusk={value:0},T=THREE;
 const terrainInk=new Set([0x369178,0x5dae67,0x77bd63,0x91ce6b,0xa8d76e,0xc8e573]);
 const glass=new Set([0x5598ac,0x286987,0x4384a4,0x30748a,0x14608a,0x175783,0x8bcada,0x005687,0x08518d,0x156a9e,0x1374a6]);
 const gold=new Set([0xfff4a9,0xffb442,0xffdb85,0xffd96a,0xf6ba74,0xffd679,0xf6b754,0xffc03c,0xffc057,0xffedbe,0xfeb33c]);
 // Pigments in the architectural builders. One tag per triangle survives
 // batching and every camera change, including the close-up tour.
 const accents={
  garden:{1:'163c60 2692ad',8:'fff9de'},
  dolphins:{1:'2776a3 0768a7',4:'357fc2',5:'eaffff 61dddd 4cd9e3',6:'f68440 fa633c eb4d58',8:'fff8da'},
  dolphinHotel:{5:'1aaed2',6:'f77a84 ff9675',8:'ffecc4'},
  springs:{5:'45bbc4 4cd9e3 eafff1',8:'f4d8ae fffdf6'},
  pets:{2:'ffb837 ffd284',6:'eb4d58 f68440 b2d94a',7:'17c6ac 4da4e5 9a8fd5',8:'fff8da',10:'45bbc4'},
  happy:{4:'28cfc9 449fcf 50579d 9257ae eb477c f76e75 ae559e 386dcb',6:'ff8736 f68440',8:'fffdf6'},
  visitor:{1:'195868 28666a 41868e',5:'d6f3f0 8ed7cd',8:'fffdf3 fffef1'},
  farm:{2:'ffdf83',5:'e7fcff 55b8ae',8:'fff8da ffb837 ffdc9e',10:'59d4cb'},
  emerald:{1:'237c88 59bcb3',6:'e97855',8:'ffdec1 fde29b ffd4a2'},
  villas:{1:'246469',8:'fff7e4'},
  future:{9:'407b92 37748c',8:'fff2d2'},
  xiyuan:{5:'30bacc',8:'fffae4'},
  wonder:{1:'055386 094d81 105788 096198',5:'1586ad 299dbd 4bbdc0',8:'fffae7 fbf1cb'},
  baoli:{1:'43869a',8:'fff5d9 ffecc4 9bb9c9 fffef3',6:'f37071',5:'63c7b7 239989',10:'127f75'},
  rainbow:{2:'ffca62 ffe2ac fff0a1',6:'ff7131 ff924c ff9426 ffbe50',8:'fff5db',5:'7ecde1 a2eef1'},
  gate:{1:'32789b',8:'fff6dd ffdfb1'},
  plaza:{5:'5e92e1 559bfc',8:'fff8e6 fff3d3 fff1ca ffdaac'},
  stellar:{1:'397999',2:'ffb633 ffdf88',5:'6ababf',8:'fff6d5'},
  museum:{8:'e1d6bc eab890',1:'375568 987d63 26465a 194260',2:'e8caa9 d89432',5:'679bbc a8cecc 83cacd 397c9d',10:'397789 437fa9'}
 };
 const palette={};
 for(const [id,groups] of Object.entries(accents)){
   const table=palette[id]=new Map();
   for(const [k,hex] of Object.entries(groups))for(const c of hex.split(' '))table.set(parseInt(c,16),Number(k))
 }
 palette.resort=palette.wonder;
 function material(id,m,p){
   const c=m.material.color.getHex();
   if(p.name==='prism')return 3;
   if(id==='garden'&&terrainInk.has(c))return 11;
   if(id==='museum'&&c===0x556374)return 11;
   const kind=palette[id]?.get(c);
   if(kind)return kind;
   if(id==='plaza'&&c!==0xeec69e&&c!==0xc48564&&c!==0xd19c77&&c!==0xf7c99a)return 7;
   if(id==='rainbow'&&(c===0x31b6c1||c===0x65d9df||c===0x2fbdc4))return 5;
   if(id==='baoli'&&c===0x196969)return 14;
   if(id==='baoli'&&(c===0x283e57||c===0xfaf4da))return 2;
   if(id==='gate'){
     if(c===0xff5540||c===0x5784e4||c===0xef493c||c===0xd8f0ee)return 4;
     if(c===0x74bace||c===0x86d1e4)return 5;
   }
   if(id==='wonder'||id==='resort'){
     // Registered local surfaces for the spillway, mirror pool, screen and pavers.
     if(c===0x33788c||c===0x365866||c===0x246385||c===0x2d6e91)return 21;
     if(c===0xbadcdf)return 15;
     if(c===0x226077)return 16;
     if(c===0xf2e8d7)return 17;
     if(c===0xd0bfae)return 18;
     if(c===0x2086a7)return 19;
     if(c===0xa14f38||c===0xb86e4d||c===0xcd8765||c===0xba7556||c===0xae5c41||c===0xd18a62)return 20;
     if(c===0xfff2cc||c===0xffab77)return 2;
     if(c===0xf34038||c===0x19adb8||c===0x8ad4e3)return 6;
   }
   if(id==='theatre'&&m.material.color.r+m.material.color.g+m.material.color.b>.76)return 7;
   if(glass.has(c))return 1;
   if(gold.has(c))return 2;
   if(c===0x196969||c===0x34bace||c===0x59cdd2)return 5;
   if(c===0xe85445||c===0xffa276||c===0xff6482||c===0xff92a0||c===0xffddbe)return 6;
   return 0
 }
 // Soft light on the ground, baked once from the very same world coordinates
 // as the meshes. Only the park uses this sampler.
 // Warm pier lamps and their water reflections use the same transformed
 // bollard coordinates. Bake the soft footprint once, then ripple its UVs.
 function pierLights(put){
   for(const x of PARK_WAY.docks){
     const turn=x>500?.25:-.21;
     for(const side of [-1,1])for(let i=0;i<6;i++){
       const dx=6.5*side,dz=16*i-25;
       const [wx,wz]=SURVEY.project([x+dx*Math.cos(turn)+dz*Math.sin(turn),PARK_WAY.surf(x)+dz*Math.cos(turn)-dx*Math.sin(turn)]);
       put(wx,4.98*SURVEY.unit,wz,i===5?10:6.8)
     }
   }
 }
 let atlas;
 function lightMap(){
   if(atlas)return atlas;
   const {w,h,cx,cz}=SURVEY.ground,canvas=document.createElement('canvas');
   canvas.width=w/2;canvas.height=h/2;
   const c=canvas.getContext('2d');
   c.fillStyle='#000';c.fillRect(0,0,w,h);c.scale(.5,.5);c.translate(w/2-cx,h/2-cz);
   c.globalCompositeOperation='lighter';
   function pool(x,z,r,color){
     const g=c.createRadialGradient(x,z,0,x,z,r);
     g.addColorStop(0,color);g.addColorStop(.45,color+'72');g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
   }
   for(const [x,z] of [...PARK_WAY.farmLights,...PARK_WAY.lights])pool(x,z,14,'#ffad54');
   pierLights((x,y,z,r)=>{
     c.save();c.translate(x,z);c.scale(.64,1.52);
     pool(0,0,r,'#ffba60');c.restore();
     if(r<9)return;
     c.save();c.translate(x,z);c.scale(.103,1.12);
     pool(0,32,76,'#ffad4d');c.restore()
   });
   for(const [id,[x,z]] of Object.entries(SURVEY.atlas)){
     const size=({wonder:124,farm:107,baoli:105,pets:85,gate:64,plaza:43,theatre:61,rainbow:85})[id]||75;
     pool(x,z,size,['gate','wonder','plaza'].includes(id)?'#9c76dd':'#f69b52')
   }
   for(const pt of [[755,914],[785,992],[696,970]])pool(...SURVEY.project(SURVEY.street(pt)),34,'#ffaf41');
   atlas=new T.CanvasTexture(canvas);return atlas
 }
 // Lake road and village lights are baked into a second small texture.
 // Use the same design-to-plan transform as the POIs, even in oblique view.
 let shoreInk;
 function shoreLights(){
   if(shoreInk)return shoreInk;
   const can=document.createElement('canvas');can.width=1000;can.height=1140;
   const c=can.getContext('2d');
   c.fillStyle='#000';c.fillRect(0,0,1000,1140);
   const [a,b,d,e,x,z]=MAP_DATA.world.plan.matrix;
   c.save();
   c.translate(500-463*.52,570-587*.52);c.scale(.52,.52);
   c.transform(a,b,d,e,x,z);
   c.globalCompositeOperation='lighter';c.lineCap=c.lineJoin='round';
   for(const path of MAP_DATA.paths.filter(p=>p.width>4)){
     const loop=new Path2D(path.d);
     for(const [w,ink] of [[14,'#522541'],[6,'#c07436'],[2.5,'#ffdc83']]){
       c.lineWidth=w;c.strokeStyle=ink;c.stroke(loop)
     }
   }
   c.restore();c.globalCompositeOperation='lighter';
   for(const [id,[x,z]] of Object.entries(COAST_LAYOUT)){
     const r=id==='resort'?45:id==='gushan'?17:28;
     const g=c.createRadialGradient(x,z,0,x,z,r);
     g.addColorStop(0,'#ffad5a');g.addColorStop(.55,'#a3523d88');g.addColorStop(1,'#52244100');
     c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
   }
   shoreInk=new T.CanvasTexture(can);return shoreInk
 }
 const terrain=park=>`
 if(dusk>.01){
   float path=smoothstep(.12,.44,col.r-col.b)*smoothstep(.04,.26,col.r-col.g);
   float shadowInk=1.-getShadowMask();
   vec3 base=vec3(.005,.013,.044)+outgoingLight*vec3(.042,.098,.271);
   base+=path*vec3(.178,.093,.048);
   vec3 pool=texture2D(illumination,uv).rgb;
   if(winter>.5){
     float driftSnow=.56*col.g+.19*col.r+.052*clouds;
     vec3 bank=vec3(.009,.031,.10)+vec3(.122,.267,.54)*driftSnow;
     base=mix(bank,vec3(.385,.246,.169),path*.82);
   }
   // Let lamps warm up the cobbles without erasing the contact shadows.
   base+=pool*mix(vec3(.205,.174,.26),vec3(.275,.205,.16),winter);
   base*=1.-shadowInk*mix(.19,.33,winter);
   float lake=smoothstep(.055,.23,col.b-col.r)*${park?'(1.-smoothstep(.24,.28,uv.y))':'1.'};
   if(lake>.001){
     float drift=sin(q.y*.95+t*.34+sin(q.x*.72+t*.23))+.76*cos(q.y*.65-t*.31+sin(q.x*1.26));
     drift+=.3*sin(q.x*1.96+q.y*.36+t*.22);
     float chop=sin(q.y*4.3+sin(q.x*.67)+t*.32);
     float shimmer=smoothstep(.78,1.89,drift)*(.64+.36*chop);
     float band=sin(q.x*.37+drift*.28+sin(q.x*.093));
     vec3 still=vec3(.002,.012,.052)+vec3(.006,.09,.18)*col.g;
     still+=vec3(.011,.041,.082)*shimmer*(.42+.58*band*band);
     ${park?`
       vec2 wave=vec2(drift*.0029+.0019*sin(q.y*3.+t*.53),sin(q.x*.7+t*.35)*.002);
       vec3 reflected=texture2D(illumination,uv+wave).rgb;
       float sparkle=.25+.75*smoothstep(-.25,.92,sin(q.y*3.81+drift+q.x*.45+t*.58));
       still+=reflected*vec3(.92,.63,.36)*sparkle;
       still+=vec3(.12,.066,.028)*shimmer*smoothstep(.48,1.,band)*smoothstep(.19,.238,uv.y);
     `:'still+=pool*vec3(.147,.094,.038)*(.41+.59*shimmer);'}
     float moon=exp(-.044*abs(q.x-${park?'157.':'169.'}+1.5*drift));
     still+=vec3(.092,.155,.25)*moon*(.12+shimmer)*(.52+winter*.43);
     base=mix(base,still,lake);
   }
   outgoingLight=mix(outgoingLight,base,dusk);
 }`;
 const buildings=`
 if(dusk>.01){
   vec3 base=outgoingLight*vec3(.155,.232,.443)+vec3(.008,.012,.05);
   float k=vKind;
   // Two extra palette indices stay in the existing byte attribute. Every
   // pane has one colour across all its triangles, even as the camera turns.
   if(k>11.5&&k<13.5)k=1.;
   if(k>13.5&&k<14.5){
     // Reflecting court. The basin and its brass lamps are measured in
     // right-wing coordinates. Keep the crests local when orbiting.
     const float theta=-.05235988;
     vec2 a=vec2(cos(theta),sin(theta));
     vec2 local=mat2(a.x,a.y,-a.y,a.x)*vLocal.xz-vec2(24.5,1.);
     vec2 axis=normalize(vec2(33.,38.));
     vec2 uv=vec2(dot(local,axis),dot(local,vec2(-axis.y,axis.x)))-vec2(0.,33.5);
     float t=summerTime;
     float r=sin(10.24*uv.y+sin(2.8*uv.x+t*.57)+t*.76)+.51*cos(15.1*uv.y+3.27*uv.x-.83*t);
     float ripple=.46+.48*sin(uv.y*3.9+r+sin(uv.x*.91));
     float x=abs(uv.x+.15*r);
     float dx=x-4.53*floor(x/4.53+.5);
     float dz=abs(uv.y)-5.96*clamp(floor(abs(uv.y)/5.96+.5),1.,2.);
     float gleam=exp(-17.*dx*dx-1.04*dz*dz)*ripple;
     float halo=exp(-1.56*(dx*dx+dz*dz));
     base=vec3(.006,.058,.10)+vec3(.004,.056,.073)*(.5+.2*r);
     base+=vec3(.90,.42,.11)*(gleam+.24*halo);
     base+=vec3(.07,.08,.08)*ripple*smoothstep(3.,6.6,x);
     base+=vec3(.125,.093,.067)*smoothstep(8.,15.,abs(uv.y))*ripple;
     float rose=abs(uv.x)-2.98;
     float bird=uv.y-sign(uv.x)*1.46;
     base+=vec3(.33,.042,.061)*exp(-.84*rose*rose-.46*bird*bird)*ripple;
     base*=.86+.14*direct;
   }
   if(k<.5){
     float skyFacing=max(0.,dot(normal,viewMatrix[1].xyz));
     base+=skyFacing*vec3(.009,.022,.051)*(.4+.6*direct);
     base*=.76+.24*smoothstep(-.8,3.,vLocal.y);
   }
   if(k>.5&&k<10.5){
    float a=summerTime;
    if(k<1.5){
      vec3 room=vKind>12.5?vec3(.16,.33,.54):vKind>11.5?vec3(1.16,.46,.126):vec3(1.38,.806,.36);
      base=room*(.93+.07*cos(vLocal.y*1.34));
    }
    else if(k<2.5)base=vec3(1.55,.779,.246);
    else if(k<4.5){
      vec2 q=vLocal.xy;
      float angle=atan(q.y,q.x+.0001);
      float sweep=k<3.5?angle*3.+length(q)*.088-a*.88:q.y*.19+q.x*.092-a*.79;
      vec3 neon=.57+.52*cos(sweep+vec3(.0,2.01,4.13));
      base=neon*(1.48+.4*cos(sweep*3.))+vec3(.15,.038,.19);
    }
    else if(k<5.5)base=vec3(.025,.79,1.17)*(.81+.15*cos(vLocal.z*1.45+a));
    else if(k<6.5)base=diffuseColor.rgb*1.44+vec3(.23,.041,.038);
    else if(k<7.5)base=diffuseColor.rgb*(1.16+.26*cos(a+vLocal.x*.13))+vec3(.067,.044,.12);
    else if(k<8.5)base=vec3(.94,.553,.268)*(.58+.31*smoothstep(2.,17.,vLocal.y))+outgoingLight*.15;
    else if(k<9.5)base=vec3(.19,.28,.51)+vec3(.68,.23,.041)*step(.46,fract(vLocal.x*.16+floor(vLocal.y*.22)*.318));
    else base=vec3(.008,.32,.32)+vec3(.007,.086,.095)*cos(vLocal.z*1.7+a);
   }
   if(winter>.5){
     float up=abs(dot(normal,viewMatrix[1].xyz));
     // Preserve the paving pattern and dark separation between roof tiers.
     float snow=smoothstep(.49,.94,up)*mix(.66,1.,smoothstep(.4,5.,vLocal.y));
     vec3 frost=mix(vec3(.23,.41,.69),vec3(.694,.824,.984),direct);
     if(k>13.5){base+=vec3(.008,.016,.031);}
     else if(k>10.5){
       base=mix(vec3(.035,.09,.18),vec3(.12,.235,.395),direct*.68);
     }else if(k<.5){
       vec3 blue=vec3(.013,.046,.123)+outgoingLight*vec3(.186,.25,.49);
       float cover=diffuseColor.r<.13&&diffuseColor.g>diffuseColor.r*1.3?.41:.75;
       base=mix(blue,frost,snow*cover);
     }else if(k<2.5){
       base=mix(base,vec3(1.58,.72,.205),vKind>12.5?.032:.145);
     }else if(k<4.5){
       float arc=atan(vLocal.y,vLocal.x+.0001)*5.+summerTime*.65;
       base=mix(vec3(.30,.79,1.48),vec3(1.6,.91,.44),smoothstep(-.6,.86,sin(arc)));
     }else if(k>6.5&&k<8.5)base=mix(base,frost,.84*snow);
     else if(k<5.5)base=mix(base,vec3(.12,.52,.99),.47);
   }
   outgoingLight=mix(outgoingLight,base,dusk);
 }
 ${window.ShipSurface?.shade||''}`;
 function install(shader,map,park){
   if(map){
     shader.uniforms.illumination={value:park?lightMap():shoreLights()};
     shader.fragmentShader='uniform sampler2D illumination;\n'+shader.fragmentShader
   }
   shader.uniforms.winter=holiday;shader.uniforms.dusk=dusk;shader.uniforms.summerTime=time;
   shader.fragmentShader='uniform float winter; uniform float dusk;\n'+shader.fragmentShader;
   if(!map){
    const vars='varying float vKind; varying vec3 vLocal;\n';
    shader.vertexShader=vars+'attribute float kind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=kind;vLocal=position;');
    shader.fragmentShader=vars+shader.fragmentShader
   }
 }
 // A small additive pass for each illuminated landmark. Depth testing keeps
 // the lights behind the roofline when the camera turns.
 const pixelScale={value:1};
 function halos(parent,make){
   if(!parent)return;
   const positions=[],glows=[];
   make((x,y,z,r,c=0)=>{positions.push(x,y,z);glows.push(r,c)});
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('glow',new T.Float32BufferAttribute(glows,2));
   const m=new T.ShaderMaterial({
     uniforms:{time,dusk,pixelScale},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`uniform float pixelScale; attribute vec2 glow; varying float hue;
     void main(){
       vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
       hue=glow.y;
       float scale=length(modelMatrix[0].xyz)*projectionMatrix[1][1]*pixelScale/max(.2,p.w);
       gl_PointSize=clamp(scale*glow.x,3.5,116.);
       gl_Position=p;
     }`,
     fragmentShader:`uniform float time,dusk; varying float hue;
     void main(){
       vec2 q=gl_PointCoord-.5;
       float d=dot(q,q);
       vec3 c=hue==0.?vec3(1.,.57,.17):.57+.42*cos(hue+vec3(.0,2.01,4.13)-time*.88);
       float a=.225*exp(-20.*d)+.70*exp(-128.*d)+.97*exp(-860.*d);
       c=mix(c,vec3(1.,.94,.805),.78*exp(-440.*d));
       gl_FragColor=vec4(c,a*dusk);
     }`
   });
   const points=new T.Points(geo,m);points.raycast=()=>{};points.renderOrder=3;
   points.onBeforeRender=renderer=>{pixelScale.value=renderer.domElement.height*.5};
   parent.add(points)
 }
 // Each effect has a single draw call. It shares the parent landmark's
 // visibility, projection and depth buffer. Never take over picking.
 function effect(parent,positions,uv,vertexShader,fragmentShader){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mat=new T.ShaderMaterial({uniforms:{time},vertexShader,fragmentShader,
     side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
   mat.forceSinglePass=true;
   const o=new T.Mesh(geo,mat);o.renderOrder=2;o.userData.afterDark=true;
   o.raycast=()=>{};parent.add(o);return o
 }
 function show(ship){
   const xyz=[],uv=[];
   const rigs=[[-78,30.4,-23],[-70,30.4,-23],[-22,37.44,-27],[-14,37.44,-27],[34,30.9,-19],[42,31.2,-19],[6.8,14.42,61.24],[27.2,14.42,61.24]];
   halos(ship,put=>rigs.forEach(([x,y,z],i)=>put(x,y,z,27,i+1)));
   rigs.forEach((p,i)=>{
     for(let [side,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
       xyz.push(...p);uv.push(side,i*2+t)
     }
   });
   const cones=effect(ship,xyz,uv,`
    uniform float time;
    varying vec2 coord;
    varying vec3 tint;
    void main(){
      float i=floor(uv.y*.5),t=uv.y-i*2.,pair=floor(i*.5),side=mod(i,2.)*2.-1.;
      float stage=step(2.5,pair);
      float sweep=.57*sin(time*.68+pair*1.55)+side*(.29+.15*cos(time*1.23+pair))+.14*(pair-1.);
      sweep=mix(sweep,.31*sin(time*.83)+side*.41,stage);
      vec3 axis=normalize(vec3(sin(sweep),cos(sweep),-.23+.14*cos(time*.7+i)));
      vec3 along=mat3(modelViewMatrix)*axis;
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.xyz+=along*mix(218.+21.*cos(i),54.,stage)*t;
      p.xy+=normalize(vec2(-along.y,along.x)+.00001)*uv.x*(1.3+24.*t)*mix(1.,.17,stage)*length(modelMatrix[0].xyz);
      tint=side<0.?vec3(.27,.77,1.):mix(vec3(1.,.35,.87),vec3(1.,.82,.33),min(1.,pair*.48));
      coord=vec2(uv.x,t);gl_Position=projectionMatrix*p;
    }`,`
    varying vec2 coord;
    varying vec3 tint;
    void main(){
      float r=abs(coord.x),f=coord.y;
      float scatter=(.64*(1.-smoothstep(.04,1.,r))+.17*(1.-smoothstep(.0,.83,r))+.27*exp(-24.*r*r));
      gl_FragColor=vec4(tint+vec3(.24)*exp(-f*7.),scatter*(1.-smoothstep(.0,1.,f))*.76);
    }`);
   cones.frustumCulled=false
 }
 function promenade(root){
   // Start at the foot of the gallery. The steps themselves have illuminated
   // risers. Resume at the top, skirt the fountain, pass through the centre
   // of the time portal and stop just short of the bird tower.
   const xyz=[],uv=[],{street,project,plots}=SURVEY;
   const [X,Z]=plots.gate,[u,v,k]=plots.wonder;
   const angle=Math.atan2(X-u-87*k,Z-v-38*k);
   const axial=d=>[X+Math.sin(angle)*d,Z+Math.cos(angle)*d];
   function ribbon(path,h,width){
     const curve=new T.CatmullRomCurve3(path.map(pt=>{
       const [x,z]=project(pt);return new T.Vector3(x-root.position.x,h,z-root.position.z)
     }));
     const len=curve.getLength(),pts=curve.getSpacedPoints(Math.ceil(len/1.3));
     const edge=(j,s)=>{
       const dir=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
       const p=pts[j];
       xyz.push(p.x+s*dir.z*width,p.y,p.z-s*dir.x*width);
       uv.push(s,j*len/(pts.length-1))
     };
     for(let j=1;j<pts.length;j++){
       edge(j-1,-1);edge(j-1,1);edge(j,1);edge(j-1,-1);edge(j,1);edge(j,-1)
     }
   }
   ribbon([[793,1013],[786,1002],[785,993]].map(street),1.31,5.3);
   const arc=Array.from({length:11},(_,j)=>{
     const a=1.01+.263*j;return street([755+18.2*Math.cos(a),914+18.2*Math.sin(a)])
   });
   ribbon([street([782,966]),street([771,942]),...arc,axial(72),axial(48),axial(18),axial(-19),axial(-39),axial(-53)],.78,6.45);
   effect(root,xyz,uv,`
    varying vec2 trail;
    void main(){trail=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,`
    uniform float time;varying vec2 trail;
    void main(){
      float x=abs(trail.x),d=trail.y;
      float wave=pow(.5+.5*cos(d*.155-time*3.45),5.);
      float tick=abs(fract((d+4.*x-time*8.)/10.)-.5);
      float arrow=(1.-smoothstep(.036,.126,tick))*(1.-smoothstep(.36,.53,x));
      float bead=exp(-135.*pow(abs(x-.625),2.)-40.*pow(abs(fract(d/4.5)-.5),2.));
      vec3 gold=vec3(1.,.355,.042);
      vec3 col=gold*(.18+.46*wave)*(1.-smoothstep(.32,1.,x));
      col+=vec3(1.,.814,.25)*(arrow*(.77+.66*wave)+bead*(.74+wave));
      col+=mix(vec3(1.,.25,.12),vec3(.12,.74,1.),wave)*exp(-46.*(x-.57)*(x-.57))*.68;
      gl_FragColor=vec4(col,.89);
    }`)
 }
 function light(models){
   const ship=models.wonder||models.resort;
   if(models.wonder){show(ship);promenade(models.garden)}
   if(models.coastline)halos(models.coastline,put=>{
     const {matrix:[a,b,d,e,dx,dz]}=MAP_DATA.world.plan;
     const {step,w,h,data}=RIDGE,H=atob(data);
     for(const road of MAP_DATA.paths.filter(p=>p.width>4)){
       let last=null;
       for(const point of road.d.match(/[\d.-]+ [\d.-]+/g)||[]){
         const [u,v]=point.split(' ').map(Number);
         const x=500+(a*u+d*v+dx-463)*.52,z=570+(b*u+e*v+dz-587)*.52;
         if(last&&Math.hypot(x-last[0],z-last[1])<6.4)continue;
         const y=H.charCodeAt(Math.round(z/step)*w+Math.round(x/step))*.2;
         if(!Number.isFinite(y)||y>2.5)continue;
         put(x,y+1.3,z,6+2*Math.sin(x));last=[x,z]
       }
     }
   });
   halos(ship?.getObjectByName('prism'),put=>{
     for(let i=0;i<72;i++){
       const a=i*Math.PI/36;
       put(39.2*Math.cos(a),39.2*Math.sin(a),2.1,10,a*3+3.45);
       if(i%4===0)put(23*Math.cos(a),23*Math.sin(a),1.8,9,a*3+2.02)
     }
     put(0,0,7,26)
   });
   halos(ship,put=>{
     for(let i=-60;i<=78;i+=6)for(const s of [-1,1]){
       const lift=9*Math.pow(Math.max(0,(i-8)/86),3.4);
       put(i,30.22+lift,-9+s*31.9*(1-Math.pow((i+63)/157,4.85)),9)
     }
     const angle=models.wonder?window.ShipSurface.axis:0;
     const axial=(x,y,z,d)=>put(87+Math.sin(angle)*z+Math.cos(angle)*x,y,38+Math.cos(angle)*z-Math.sin(angle)*x,d);
     for(let j=0;j<6;j++)for(const s of [-1,1])axial(0,12.89+3.37*j,s*(7.1-.76*j),8);
     if(models.wonder){
       for(let j=0;j<5;j++)for(const s of [-1,1])axial(s*5.67,5.21,11.94+j*7.6,7);
       for(let i=-4;i<=4;i++)put(17+i*4,10.96,59.57,7.41);
       for(let i=-2;i<=2;i++)put(17+i*6.55,14.76,61.14,7.62);
       put(-20.24,18.45,41,12);
       for(const z of [21.18,29.24])put(-17.82,5.95,z,4.7);
       put(-55,18.5,27,8);
       for(let j=1;j<=3;j++){
         put(38+1.75*j,.67,28.31,3.34);
         put(56+2.75*j,.67,28.31,3.34)
       }
       for(const s of [-1,1])put(-19.94,2.31,41+s*8.66,9.7);
     }
     put(87,35,38,24)
   });
   const frame=id=>models[id]?.getObjectByName('site-frame');
   halos(frame('rainbow'),put=>{
     for(let j=0;j<32;j++){
       const a=j*Math.PI/16;
       put(15+13.3*Math.cos(a),1.04,-31+13.3*Math.sin(a),8.6,a+.1)
     }
     for(const s of [-1,1])for(let j=0;j<8;j++){
       const x=3.27*s,z=.71-j*3.1;
       put(45+x*Math.cos(.12)+z*Math.sin(.12),1.52+j*1.34,47-x*Math.sin(.12)+z*Math.cos(.12),6)
     }
   });
   halos(models.plaza?.getObjectByName('sculpture'),put=>{
     for(let j=0;j<22;j++){
       const a=j*Math.PI/11;put(17.4*Math.cos(a),1.86,7.5*Math.sin(a),6.3,a+3)
     }
   });
   halos(models.museum,put=>{
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6;
       put(126+4.2*Math.cos(a),11,72+4.2*Math.sin(a),4);
       put(58+10.66*Math.cos(a),3.66,8.54*Math.sin(a)*(1+.12*Math.cos(a)),3.35);
     }
     for(let x=96;x<=128;x+=8)put(x,1,6,5);
     for(let x=-8;x<=8;x+=4)put(x,4.8,18.5-.17*x,5)
   });
   halos(models.pets,put=>{
     for(let i=0;i<=18;i++){
       const s=i/18,mid=1+7*Math.sin(2*Math.PI*s)*Math.sin(Math.PI*s);
       for(const d of [-1,1])put(mid+d*5.45,.94+6.63*Math.max(0,(s-.78)/.22),-59+152*s,8.5)
     }
   });
   halos(models.happy,put=>{
     for(let i=0;i<28;i++){
       const a=i*Math.PI/14;
       put(-24+17.6*Math.sin(a),12.12,10+17.6*Math.cos(a),8,a+.2)
     }
   });
   halos(models.farm,put=>{
     for(const point of models.farm.userData.farmLights||[])put(...point)
   });
   halos(frame('theatre'),put=>{
     for(let j=0;j<48;j++)put(49.2*Math.cos(j*Math.PI/24),21.6,49.2*Math.sin(j*Math.PI/24),12,j*Math.PI/8)
   });
   halos(models.gate?.getObjectByName('portal'),put=>{
     for(let i=0;i<=22;i++){
       const a=i*Math.PI/22;
       for(let s of [-1,1])put(19.34*Math.cos(a),6.2+19.34*Math.sin(a),s*14.38,9.6,2+3*Math.sin(a)+Math.cos(a))
     }
   });
   // Snap downlights to the original canopy frame, including its rotation.
   halos(models.baoli?.getObjectByName('baoli-entry'),put=>{
     for(const s of [-1,1]){
       put(5.28*s,3.88,10.96,5.8);
       put(5.9*s,5.7,24.35,5.7);
       put(7.54*s,6.91,25.7,4.2);
       for(const z of [19,27,35])put(s*(23+2*Math.sin((z-19)/4)),2.34,z,5.9)
     }
     for(const z of [13,17.4,21.8])put(0,5.67,z,7.5);
     put(0,10.14,25.91,5.2)
   });
   halos(models.dolphinHotel?.getObjectByName('dolphin-arrival'),put=>{
     for(const s of [-1,1]){
       put(s*7,6.68,19.14,5.7);
       for(const z of [5,9,13,17])put(s*4.77,5.51,z,4.8);
       put(s*7,5.58,16.92,4.3)
     }
   });
   halos(models.baoli?.getObjectByName('right-wing'),put=>{
     for(const s of [-1,1])put(4.26*s,4.6,10.55,5.1);

     for(let s of [-1,1]){
       for(let z=20;z<=82;z+=6)put(s*11,1.25,z,8);
       for(let j=-20;j<=20;j+=5)put(j,5.58,87+s*2.56,6);
       for(let x=-3;x<=3;x+=2)for(let j=0;j<5;j++)put(x,6.09+j*.96,87+2.08*s,1.55)
     }
     for(let i=-1;i<=1;i++)for(let j of [-2,-1,1,2])put(4.53*i,1.26,33.5+5.96*j,3.1)
   });
   if(models.garden)halos(models.garden,put=>{
     pierLights(put);
     for(const [x,z] of PARK_WAY.farmLights)put(x,.2,z,13);
     for(const [x,z] of PARK_WAY.lights)put(x,.19,z,13)
   })
 }
 return {holiday,halos,time,dusk,material,terrain,buildings,install,light}
})();
// Seeded shells: air resistance, gravity and ember decay. All particles
// are sampled from the show clock, never integrated on the gesture path.
window.festival=(()=>{
 let start,active=false,last=-1,score=[];
 const swatches=[['#ff9854','#ffdc8b','#fffada'],['#ff4479','#ff84a7','#ffe3aa'],['#639aff','#50eaff','#f8f6ff'],['#a871ff','#ff87ee','#ffdfb5']];
 const starSprites=new Map();
 function star(c,x,y,r,color){
   let cv=starSprites.get(color);
   if(!cv){
     cv=document.createElement('canvas');cv.width=cv.height=48;
     const p=cv.getContext('2d'),g=p.createRadialGradient(24,24,0,24,24,24);
     g.addColorStop(0,'#fff');g.addColorStop(.12,color);g.addColorStop(.38,color+'70');g.addColorStop(1,color+'00');
     p.fillStyle=g;p.fillRect(0,0,48,48);starSprites.set(color,cv)
   }
   c.drawImage(cv,x-r,y-r,2*r,2*r)
 }
 function compose(n){
   let seed=1893+97*n;
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   score=[];
   function shell(at,u,v,size,palette,willow){
     const sparks=[],N=willow?96:73;
     for(let j=0;j<N;j++){
       const a=(j+rand()*.54)*2.399963,r=(.9+rand()*.19)*Math.sqrt(1-(j/N)**2);
       sparks.push([r*Math.cos(a),r*Math.sin(a),1.14+rand()*.85+(willow?.6:0),rand()*6.28,swatches[palette][j%5===0?2:j%2]])
     }
     score.push({at,u,v,size,sparks,willow,hue:swatches[palette][0]})
   }
   const left=n%2?.78:.26;
   shell(.78,left,.51,1.05,0,true);
   shell(1.29,1-left,.52,.81,n%2?2:1,false);
   shell(2.43,.46,.445,.69,n%2?1:3,false);
   shell(2.64,.55,.535,.47,0,true);
 }
 let wasDistant;
 return (canvas,w,h,time,on,distant=false)=>{
   if(!on){if(active)canvas.hidden=true;active=false;return}
   if(!active||wasDistant!==distant){start=time;active=true;last=-1;wasDistant=distant}
   const age=time-start,period=distant?24:12,cycle=age%period,n=Math.floor(age/period);
   if(cycle>5.25){if(!canvas.hidden)canvas.hidden=true;return}
   if(n!==last){last=n;compose(n);if(distant)score.length=2}
   const H=Math.round(Math.min(360,h*.42)),dpr=Math.min(2,devicePixelRatio,1500/w);
   if(canvas.hidden)canvas.hidden=false;
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(H*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(H*dpr);
     canvas.style.height=H+'px'
   }
   const c=canvas.getContext('2d');
   c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,H);
   c.globalCompositeOperation='lighter';c.lineCap='round';
   const span=Math.min(w,H*2);
   for(const {at,u,v,size,sparks,willow,hue} of score){
     const t=cycle-at;if(t<-.77||t>2.64)continue;
     const x=w*.5+(u-.5)*span*(distant?.62:1),y=(v-(distant?.164:.048))*H,R=Math.min(.237*H,.207*span)*size*(distant?.53:1);
     if(t<0){
       for(let i=0;i<19;i++){
         const q=-t+i*.013,Y=y+H*(.49*q+.68*q*q),X=x+R*.16*Math.sin(q*3);
         c.globalAlpha=.98-i*.051;
         star(c,X+Math.sin(i)*i*.103,Y,i?3:9,'#ffb548')
       }
       continue
     }
     c.globalAlpha=.85*Math.exp(-3.9*t);
     star(c,x,y,R*(.56+t),hue);
     const gravity=willow?.224:.185;
     for(const [a,b,life,phase,col] of sparks){
       if(t>life)continue;
       const fade=Math.min(1,(life-t)*1.6);
       const flicker=.8+.2*Math.sin(phase+t*24);
       let X,Y;
       for(let j=0;j<6;j++){
         const q=Math.max(0,t-j*(willow?.102:.064)),r=R*(1-Math.exp(-2.47*q));
         const U=x+a*r+q*q*R*.035,V=y+b*r+gravity*R*q*q;
         if(!j){
           c.globalAlpha=fade*flicker*Math.min(1,t*6+.04);
           star(c,U,V,3.7+1.9*flicker,col);
           c.fillStyle='#fff9df';c.fillRect(U-.61,V-.61,1.32,1.32)
         }else{
           c.globalAlpha=fade*(1-j/6)*.78*Math.min(1,t*6+.04);c.strokeStyle=col;c.lineWidth=1.56-j*.19;
           c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke();
           if(Math.sin(phase*36+j*2+t*15)>.72){
             c.globalAlpha=fade*.85;c.fillStyle='#fff7cf';c.fillRect(U+2*Math.cos(phase+j),V+j*.7,1.25,1.3)
           }
         }
         X=U;Y=V;if(q===0)break
       }
     }
   }
 }
})();
