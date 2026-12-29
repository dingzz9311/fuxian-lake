// Optional light study. Static geometry and the painted ground share a world-space
// irradiance volume. Keep the original palette available at the same camera pose.
window.LakeLight=(()=>{
 const T=THREE,enabled={value:Number(new URLSearchParams(location.search).get('gi')==='1')};
 const probes={value:null},ready={value:0},resort={value:0};
 let pending=false,render;
 function load(){
   if(pending||ready.value||!enabled.value||!resort.value)return;
   pending=true;
   new T.TextureLoader().load(window.INLINE_PIXEL?.['travel/bounce.png']||'travel/bounce.png?v=22.1',tex=>{
     tex.flipY=false;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;
     tex.minFilter=tex.magFilter=T.LinearFilter;
     probes.value=tex;ready.value=1;pending=false;render?.()
   },undefined,()=>{
     pending=false;
     if(enabled.value)window.dispatchEvent(new Event('probe-failed'))
   })
 }
 // Six height slices, day on the left, night on the right. No interpolation
 // between adjacent columns or between the last and first row of a slice.
 const library=`
 varying vec3 giPosition;
 uniform sampler2D giVolume;
 uniform float giOn,giReady,giPark;
 vec4 sampleParkLight(vec3 p,float night){
   vec2 grid=(p.xz+vec2(132.,480.))*.25;
   vec2 within=min(grid,223.-grid);
   float inside=smoothstep(0.,6.,min(within.x,within.y))*(1.-smoothstep(43.,62.,p.y))*giReady*giPark;
   vec4 openSky=vec4(0.,0.,0.,1.);
   if(inside<=0.)return openSky;
   float y=clamp((p.y-1.)*.25,0.,1.)+clamp((p.y-5.)/6.,0.,1.)+
       clamp((p.y-11.)/8.,0.,1.)+clamp((p.y-19.)*.1,0.,1.)+clamp((p.y-29.)/14.,0.,1.);
   float low=min(4.,floor(y));
   vec2 coord=(grid+.5+224.*vec2(night,low))/vec2(448.,1344.);
   vec4 a=texture2D(giVolume,coord),b=texture2D(giVolume,coord+vec2(0.,1./6.));
   return mix(openSky,mix(a,b,y-low)*vec4(.5,.5,.5,1.),inside);
 }
 // Filtering is in world units so grain fades smoothly on zooming out.
 float speckle(vec2 a){
   vec3 b=fract(a.xyx*vec3(.1031,.11369,.13787));
   b+=dot(b,b.yzx+19.19);
   return fract((b.x+b.y)*b.z);
 }
 float grain(vec2 a){
   vec2 cell=floor(a),r=fract(a);r=r*r*(3.-2.*r);
   return mix(mix(speckle(cell),speckle(cell+vec2(1.,0.)),r.x),
              mix(speckle(cell+vec2(0.,1.)),speckle(cell+1.),r.x),r.y)-.5;
 }
 vec3 finishFilm(vec3 c){
    c=max(c,vec3(0.));
    float v=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(v),c,.93);
    return (c*(1.32*c+.14))/(c*(1.22*c+.425)+.101);
 }
 `;
 const solid=`
 if(giOn>.5){
   vec3 n=normalize(normal*mat3(viewMatrix));
   vec3 v=normalize((isOrthographic?vec3(0.,0.,1.):vViewPosition)*mat3(viewMatrix));
   vec3 l=directionalLights[0].direction*mat3(viewMatrix);
   vec4 field=sampleParkLight(giPosition+n*1.65,dusk);
   float visibility=field.a;
   vec3 body=diffuseColor.rgb;
   float g=body.g-max(body.r,body.b);
   float leaf=smoothstep(.025,.17,g);
   float pane=float(abs(vKind-1.)<.45||abs(vKind-12.5)<1.||abs(vKind-21.)<.45);
   float brass=float(abs(vKind-2.)<.49);
   float rock=float(abs(vKind-20.)<.49);
   float deck=float(abs(vKind-18.)<.49);
   float painted=float(abs(vKind-17.)<.49);
   float water=float(abs(vKind-14.)<.45||abs(vKind-16.)<.45||abs(vKind-19.)<.45||abs(vKind-10.)<.45);
   float special=float(abs(vKind-15.)<.45);
   float nl=max(light,0.);
   float ndv=max(dot(n,v),0.);
   float glancing=pow(1.-min(ndv,1.),4.);
   vec2 face=giPosition.xz+vec2(.66,1.43)*giPosition.y;
   float footprint=max(length(dFdx(giPosition)),length(dFdy(giPosition)));
   float micro=grain(face*4.3)*(1.-smoothstep(.07,.64,footprint));
   float broad=grain(face*.46);
   float mottled=micro*.114+broad*.075;
   float strata=grain(vec2(giPosition.x*.45+giPosition.z*.36,giPosition.y*2.3));
   float surface=1.+mottled*(.45+leaf+deck+.7*rock)+rock*(.112*strata+.05*broad);
   float shadowVisibility=getShadowMask();
   float contact=visibility*(.74+.26*visibility);
   vec3 sky=mix(vec3(.135,.129,.122),vec3(.34,.438,.59),n.y*.5+.5);
   vec3 ambient=sky*(.26+.74*contact);
   vec3 bounce=field.rgb*(1.68-.75*n.y);
   vec3 key=vec3(1.18,1.021,.798)*shadowVisibility*(.94*nl+.06*smoothstep(-.07,.07,light));
   vec3 baseColour=body*surface;
   baseColour=mix(baseColour,baseColour*vec3(.68,.842,.72),leaf);
   vec3 day=baseColour*(ambient+bounce+key);
   day+=vec3(.14,.24,.034)*leaf*max(-light,0.)*shadowVisibility*(.34+.66*ndv);
   // Environment reflections: deep vegetation below the horizon, bright
   // high-altitude sky above, warm rim at the angle of the sun.
   vec3 refl=reflect(-v,n);
   float h=refl.y+.028*sin(refl.x*16.)+.061*cos(refl.z*12.);
   vec3 env=mix(vec3(.029,.09,.10),mix(vec3(.62,.82,.93),vec3(.045,.236,.49),smoothstep(0.,.75,h)),smoothstep(-.09,.15,h));
   vec3 halfVec=normalize(l+v);
   float nh=max(.001,dot(n,halfVec));
   float gloss=pow(nh,24.+pane*74.+brass*38.+painted*29.);
   float ks=.031+.128*painted+.36*brass+.23*pane+.065*deck;
   vec3 spec=vec3(1.,.86,.63)*gloss*ks*shadowVisibility*1.72;
   float wet=water*(1.-smoothstep(.36,1.,footprint));
   float wave=sin(giPosition.z*3.+summerTime+3.*broad)*sin(giPosition.x*2.-summerTime*.61);
   vec3 reflection=env*(.35+.65*visibility);
   vec3 glazing=baseColour*vec3(.32,.51,.74)*(.76+.43*nl)+reflection*(.18+.41*glancing)+.13*field.rgb;
   day=mix(day,glazing,pane*.84);
   if(rock+painted+water+special+deck>.5){
     // Keep procedurally shaded water, white enamel and grout patterns.
     vec3 relief=outgoingLight*surface*(ambient+key*.77+bounce);
     relief=mix(relief,outgoingLight*(.81+.16*contact+.07*nl),.75*painted);
     day=mix(relief,outgoingLight*(.59+.23*contact+.23*nl)+wet*reflection*(.09+.18*glancing+.07*wave),max(water,special));
   }
   day+=vec3(.007,.010,.017)*(.6+.4*contact);
   day+=spec+reflection*glancing*(.032+brass*.18+painted*.062);
   vec3 night=outgoingLight*(.57+.43*contact)*surface;
   float emit=float((vKind>.5&&vKind<9.5)||(vKind>11.5&&vKind<13.5));
   night+=field.rgb*(.17+sqrt(body)*.94)*(1.-emit*.82);
   night+=reflection*(.031*glancing+.048*pane+.031*wet);
   night=mix(night,outgoingLight,emit*.52);
   outgoingLight=mix(finishFilm(day),night,dusk);
 }
 `;
 const floor=`
 if(giOn>.5){
   vec4 field=sampleParkLight(giPosition,dusk);
   float contact=field.a;
   vec2 plan=giPosition.xz;
   float grass=smoothstep(.023,.173,col.g-max(col.r,col.b));
   float shore=smoothstep(.05,.31,col.b-col.r);
   float stone=smoothstep(.045,.32,col.r-col.b);
   float footprint=max(length(dFdx(plan)),length(dFdy(plan)));
   float fleck=grain(plan*2.45)*(1.-smoothstep(.13,1.34,footprint));
   float tone=grain(plan*.198)+.65*grain(plan*.067);
   float texel=1.+(fleck*.122+.060*tone)*(.74+.95*grass-.34*shore);
   vec3 albedo=col*texel*mix(vec3(1.),vec3(.564,.742,.694),grass);
   albedo*=mix(vec3(1.),vec3(.92,.797,.685),stone*.64);
   float directSun=getShadowMask();
   vec3 groundSky=vec3(.25,.325,.446)*(.12+.88*contact);
   vec3 day=albedo*(groundSky+vec3(.909,.749,.591)*directSun+.95*field.rgb);
   vec3 now=outgoingLight;
   float ray=sin(q.y*.86+sin(q.x*.87+t*.4)*2.8+t*.71);
   vec3 reflecting=col*vec3(.54,.84,1.02)+vec3(.023,.041,.061)*smoothstep(.65,.99,ray);
   day=mix(day,reflecting,shore*.82);
   vec3 night=now*(.49+.51*contact)*texel+field.rgb*(.19+albedo*.62);
   outgoingLight=mix(finishFilm(day),night,dusk);
 }
 `;
 function install(s,isGround){
   s.uniforms.giVolume=probes;s.uniforms.giOn=enabled;s.uniforms.giReady=ready;s.uniforms.giPark=resort;
   s.vertexShader='varying vec3 giPosition;\n'+s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n giPosition=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=library+s.fragmentShader.replace('#include <opaque_fragment>',(isGround?floor:solid)+'\n#include <opaque_fragment>');
 }
 return {install,get enabled(){return !!enabled.value},get ready(){return !!ready.value},
   set(value){enabled.value=Number(value);load();render?.()},
   scene(key,redraw){render=redraw;resort.value=Number(key==='park');load()}};
})();
