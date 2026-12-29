// The plaza, water curtain, reflecting pool and hull share one batched shader.
// Local coordinates remain registered when the whole ship is rotated or scaled.
window.ShipSurface={
 axis:Math.atan2(699-491-87*1.46,879-731-38*1.46),
 shade:`
 if(vKind>14.5&&vKind<21.5){
   float t=summerTime;
   if(vKind>20.5){
     // The shop is lit from within. Keep the one pane above it cool.
     vec3 pane=mix(vec3(.29,.129,.035),vec3(.011,.107,.158),smoothstep(10.,12.,vLocal.y));
     outgoingLight+=pane*dusk*(.81+.16*cos(.64*vLocal.y));
   }else if(vKind<15.5){
     // An accelerating curtain. Its final quarter sweeps out over the rock apron.
     float h=clamp(vLocal.y/10.9,0.,1.);
     float flight=sqrt(1.03-h)+max(0.,60.-vLocal.z)*.128;
     float x=vLocal.x+.06*sin(19.*flight-5.*t+vLocal.x);
     float strands=.5+.26*sin(x*8.+sin(13.*x))+.17*sin(17.4*x)+.07*sin(x*27.);
     float mist=.47+.24*sin(24.*flight-12.4*t+x*16.)+.17*cos(37.*flight-17.*t+x*6.5)+.12*sin(x*10.);
     float edge=smoothstep(.78,1.,h)+1.-smoothstep(.02,.22,h);
     float foam=pow(clamp(mist+.24*strands,0.,1.),3.)*(.13+.35*edge);
     vec3 colour=mix(vec3(.08,.32,.41),vec3(.60,.89,.97),strands*.63+edge*.24);
     float warm=smoothstep(.65,1.,h)+.82*(1.-smoothstep(.02,.29,h));
     vec3 gold=mix(vec3(.068,.069,.11),vec3(1.04,.47,.092),warm*.76+strands*.16);
     gold+=vec3(.28,.15,.047)*strands+vec3(.13,.28,.73)*winter;
     outgoingLight=mix(colour,gold,dusk)+foam*vec3(.53,.64,.73);
     // A narrow, flush collection channel at the foot of the rock face.
     float apron=55.68-vLocal.z;
     if(apron>0.){
       float chop=.54*sin(2.7*x+7.2*apron+3.5*t)+.46*cos(x*5.-3.*t+apron*11.);
       float crest=1.-smoothstep(.08,.64,apron+.17*chop);
       vec3 deep=mix(vec3(.037,.35,.4),vec3(.13,.08,.055),dusk);
       vec3 shine=mix(vec3(.58,.89,.96),vec3(1.,.51,.08),dusk);
       outgoingLight=mix(deep,shine,.26+.17*chop+.17*strands+.19*crest)
         +vec3(.58,.58,.51)*crest*(.4+.6*mist);
     }
   }else if(vKind<16.5){
     // The long pool is on the sightline from the time portal to the bird tower.
     vec2 p=vLocal.xz-vec2(87.,38.);
     vec2 uv=vec2(dot(p,vec2(.752,-.659)),dot(p,vec2(.659,.752)));
     float wave=sin(9.*uv.y+sin(1.7*uv.x+t)+t*.94)+.48*cos(17.*uv.y+4.*uv.x-t*1.22);
     float a=abs(uv.x+wave*.18);
     float rays=exp(-a*a*4.)*(.37+.29*wave)+exp(-2.*pow(abs(a-3.47),2.))*.27;
     float ripple=smoothstep(1.09,1.47,wave);
     vec3 ink=mix(vec3(.024,.22,.247),vec3(.005,.052,.122),dusk);
     float mirror=1.-smoothstep(1.5,1.86,abs(uv.x+.16*wave)*(.51+.045*(uv.y-11.)));
     float band=.61+.29*cos(uv.y*3.87+wave);
     outgoingLight=ink*(.84+.19*wave)+vec3(.18,.49,.54)*ripple*.56+mix(vec3(.39,.43,.42),vec3(1.,.43,.1),dusk)*rays
       +mix(vec3(.21,.109,.028),vec3(.36,.16,.019),dusk)*mirror*band;
   }else if(vKind>19.5){
     // Pools of uplight pick up the rock strata below the planting.
     float foot=exp(-.18*max(0.,vLocal.y-.79));
     float lamp=pow(.5+.5*cos(.67*vLocal.x+vLocal.z*.41),2.);
     outgoingLight+=dusk*vec3(.52,.154,.038)*foot*(.23+.77*lamp);
   }else if(vKind>18.5){
     // A shallow stone-lined basin. Subtle broken reflections below the
     // palms, a soft canoe shadow, and small ripples around the chain.
     vec2 p=vLocal.xz;
     float d=length(p-vec2(52.66,18.23));
     float w=sin(4.4*p.y+sin(.85*p.x+t)+t*.77)+.53*cos(8.*p.y+1.68*p.x-t);
     float ring=pow(.5+.5*cos(d*6.2-1.85*t+.46*w),7.)*exp(-.57*d);
     vec2 v=p-vec2(60.1,22.77);
     vec2 local=vec2(.853*v.x-.523*v.y,.523*v.x+.853*v.y);
     float occlusion=exp(-dot(local*vec2(.51,.039),local));
     float sunlit=smoothstep(16.,26.,p.y+.37*w+sin(1.53*p.x))*(1.-.69*occlusion);
     vec3 jade=mix(vec3(.042,.108,.087),vec3(.19,.335,.213),sunlit);
     vec3 gold=vec3(.574,.231,.036)*pow(.5+.5*cos(p.x*1.6+.48*w),8.);
     vec3 water=mix(jade,vec3(.01,.076,.093)+.54*gold*sunlit,dusk);
     outgoingLight=water*(.99+.089*w)+vec3(.2,.24,.187)*(.97*ring+.38*smoothstep(1.27,1.53,w));
   }else if(vKind>17.5){
     // Polished plaza pavers catch the moving wash of light from the stage.
     vec2 p=vLocal.xz-vec2(17.,41.);
     vec2 seam=abs(fract(p*vec2(.241,.4))-.5);
     float joint=smoothstep(.459,.497,max(seam.x,seam.y));
     vec2 tile=floor(p*vec2(.241,.4));
     float fade=1.-smoothstep(.08,.36,max(fwidth(p.x),fwidth(p.y)));
     float grout=1.-.093*joint*fade+.019*cos(12.3*tile.x+8.62*tile.y);
     float border=smoothstep(9.3,10.1,abs(p.y));
     outgoingLight*=mix(vec3(.92,.654,.557),vec3(.99,.799,.667),border)*grout;
     float splash=exp(-.198*abs(14.-p.y))*(1.-smoothstep(15.,20.,abs(p.x)));
     outgoingLight+=vec3(.013,.123,.18)*splash*(.88+.12*cos(p.x*3.+t*1.62));
     if(dusk>.01){
       vec2 doorway=(vLocal.xz-vec2(-16.,25.21))*vec2(.224,.328);
       outgoingLight+=vec3(.24,.108,.027)*dusk*exp(-dot(doorway,doorway));
       float warm=exp(-.16*abs(p.x+38.));
       vec3 flood=mix(vec3(.18,.09,.017),vec3(.019,.089,.18),.5+.5*cos(t*.51+p.x*.13));
       float glint=sin(p.x*.35+t*.37)*.5+.5;
       float wash=exp(-.34*abs(p.y-13.9))*(1.-smoothstep(15.,20.,abs(p.x)));
       float broken=.76+.12*sin(p.x*3.+1.53*t+sin(p.y*16.))+.12*cos(p.y*42.+t);
       outgoingLight+=dusk*(flood*splash*.24+vec3(.27,.096,.017)*warm
         +vec3(.63,.24,.032)*wash*broken*(.72+.28*glint));
     }
   }else{
     // White enamel follows the smooth bow rather than the triangulation
     // of its underlying loft. Resolve perforations only at close range.
     vec2 panel=vLocal.xy*vec2(.99,1.14);
     vec2 hole=abs(fract(panel)-.5);
     float fine=1.-smoothstep(.13,.47,fwidth(panel.x)+fwidth(panel.y));
     float relief=(1.-smoothstep(.05,.174,max(hole.x,hole.y)))*fine*smoothstep(10.,17.,vLocal.y);
     float side=smoothstep(59.,93.,vLocal.x);
     float light=smoothstep(5.,26.,vLocal.y)-.57*side;
     vec3 enamel=mix(vec3(.618,.658,.716),vec3(.985,.959,.91),light);
     vec2 dp=vLocal.xy-vec2(52.,11.);
     enamel*=1.-.14*relief-.179*exp(-.075*dot(dp,dp));
     // Night projection on the curved white bow. Fade before the prow.
     vec2 q=vec2((vLocal.x-30.)*.040,(vLocal.y-18.)*.084);
     float band=1.-smoothstep(.37,.81,abs(q.x));
     float rim=smoothstep(.69,1.19,abs(q.y));
     float curl=sin(q.x*3.85+t*.83)*.28+.17*sin(q.x*6.-t*.74);
     float trace=abs(q.y-curl);
     float streak=pow(.5+.5*sin(31.*q.y-18.*curl+t*.97),4.)*exp(-3.27*trace);
     vec3 gauze=.5+.48*cos(q.x*2.4+q.y*2.9+t*.91+vec3(.41,2.66,4.3));
     vec3 glow=vec3(.23,.13,.56)+gauze*vec3(.44,.37,.59)+streak*vec3(.67,.84,.94);
     vec3 base=mix(vec3(.087,.146,.242)+vec3(.21,.073,.0)*rim,glow,band*(1.-rim));
     base+=vec3(.394,.191,.049)*exp(-.014*dot(dp,dp));
     outgoingLight=mix(enamel,base,dusk);
   }
 }`};

/* The four emblems of Xianhu Wonder World. Local +z is the lake side.
   Deck profile is procedural. Glass, ribs, chine, canopy and keel all follow
   the same closed frames, so the silhouette also reads from the hillside. */
window.buildShip=function buildShip(K){
 const {T,g:site,box,cyl,ball,beam,mesh,group,animate}=K;
 const {PI,sin,cos,min,max,pow}=Math,TAU=2*PI;
 const white='#fffae7',ivory='#fff2cc',shell='#ffefcb',blue='#0972af',navy='#103a68',teal='#19adb8',ink='#1c425e',red='#f34038',ruby='#b51f3c',honey='#ffc057',sun='#ffe598',ochre='#ad572f',bronze='#75512f',jade='#106362';
 function torus(p,c,x,y,z,r,thick,n=56,m=6){
   return mesh(p,c,new T.TorusGeometry(r,thick,m,n),x,y,z)
 }
 // Build the shell as coloured triangle batches. Winding is outward.
 const batches=new Map();
 function tri(col,a,b,c){
   if(!batches.has(col))batches.set(col,[]);
   batches.get(col).push(...a,...b,...c)
 }
 function quad(col,a,b,c,d){tri(col,a,b,d);tri(col,d,b,c)}
 function flush(p){
   for(let [col,a] of batches){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
     geo.computeVertexNormals();mesh(p,col,geo)
   }
   batches.clear()
 }
 const full=site.name!=='resort';
 // Named construction frames let the authoring view isolate each assembly.
 // The mobile renderer still bakes stationary geometry into one buffer.
 const part=(parent,name)=>{const node=group(parent);node.name=name;return node};
 const g=part(site,'ship-and-plaza'),hull=part(g,'hull');
 const frames=[];
 // Radius of stern, flared bow and the high bulwark at the prow.
 for(let i=0;i<=18;i++){
   let a=PI*i/18;frames.push([-63-32*sin(a),-9-31.9*cos(a)])
 }
 const end=frames.length-1;
 for(let i=1;i<=34;i++){
   const u=i/34;frames.push([-63+157*u,-9+31.9*(1-pow(u,4.85))])
 }
 for(let i=33;i>0;i--){
   const u=i/34;frames.push([-63+157*u,-9-31.9*(1-pow(u,4.85))])
 }
 function vertex(i,y,s=0){
   let [x,z]=frames[i%frames.length],b=max(0,(x-8)/86),a=pow(b,3.4);
   const trim=pow(1-min(1,y/22),2),lo=max(0,(-63-x)/32);
   const cut=full&&i>=end-3&&i<=end-1&&y<=30;
   // At the bridge opening each coaming layer stays below the landing.
   const h=cut?min(y,29.4+.06*(y-29.4)):y+(9*a+.45*lo)*y/30;
   return [x+s*(b-lo)-trim*(a*17-lo*3.5),h,-9+(z+9)*(1+(s-3.75*trim)/31.9)]
 }
 // The bow is a continuous loft. In the transition bays, let both belts of
 // glass turn under one swept white return, as in the plaza elevations.
 // Each row describes a joint from keel to rail. Bow and stern share it,
 // including the stripe as it rises to meet the underside of the screen.
 const screen='#f2e8d7';
 // aft height, setback, finish, bow height, setback, finish, position of return
 const levels=[
   [0,-.2,null,0,-.2,null,0],[.85,-.2,navy,.95,-.17,navy,0],
   [3.6,0,'#da2730',5.6,.02,ruby,-.4],[4,.15,red,5.9,.03,ruby,-.55],
   [4.45,.25,navy,6.63,.14,navy,-.76],[5,.12,ivory,7,.2,'#b6bbc3',-.86],
   [11.6,0,white,11.6,.27,screen,-2.24],[11.9,.17,honey,11.9,.28,screen,-2.38],
   [12.55,.17,white,12.55,.29,screen,-2.65],[12.85,0,navy,12.85,.3,screen,-2.77],
   [18.32,0,blue,18.32,.38,screen,-5.82],[18.7,.29,navy,18.7,.39,screen,-6.08],
   [19.55,.42,white,19.55,.4,screen,-6.62],[20.7,.36,ivory,20.7,.41,screen,-7.18],
   [21,.08,navy,21,.42,screen,-7.28],[26.25,0,blue,26.25,.49,screen,-8.42],
   [26.7,.48,navy,26.7,.5,screen,-8.44],[28.15,.55,white,28.15,.52,screen,-8.42],
   [28.59,.56,red,28.66,.53,screen,-8.26],[29.6,.4,white,29.25,.63,white,-7.69],
   [30,.12,ivory,30,.17,'#e4edec',-7.6],
   [30,-1.1,white,30,-1.1,white,-7.6],[29.5,-1.1,'#8aacae',29.5,-1.1,'#8aacae',-7.6]
 ];
 const glazing=['#055386','#08518d','#156a9e','#1586ad','#299dbd','#005687','#094d81','#1374a6','#105788','#096198'];
 const aft=end+9,fore=end+17;
 function panel(i,j){
   const [y,s,,h,t,,x]=levels[j];
   if(j===0||j>19||i<=aft)return vertex(i,y,s);
   if(i>end+34){
     const [x,Y,z]=panel(2*(end+34)-i,j);
     return [x,Y,-18-z]
   }
   if(i>=fore)return vertex(i,h,t);
   // Interpolate the glass bays into the white plating on both sides.
   const a=vertex(aft,y,s),b=vertex(fore,h,t);
   const edge=[x,h,22.9+t-3.75*pow(1-min(1,h/22),2)];
   if(full){
     // Bring the white skin back to the apron over the single shop window.
     // Keep the upper belt level and the red ribbon continuous above it.
     const sweep=[0,13.83,13.8,13.74,13.69,13.61,13.19,13.12,13.02,12.98,
       10.48,10.28,9.87,9.35,9.25,8.11,8.09,8.07,8.13,8.66];
     edge[0]-=sweep[j];
   }
   const q=i-aft;
   if(q===4)return edge;
   const from=q<4?a:edge,to=q<4?edge:b,r=(q%4)*.25;
   return from.map((v,k)=>v+r*(to[k]-v))
 }
 for(let i=0;i<frames.length;i++){
   const v=vertex(i,0,0),prow=i>=aft+4&&i<2*(end+34)-aft-4;
   for(let j=1;j<levels.length;j++){
     const finish=levels[j][prow?5:2],c=finish===blue?glazing[(i+Math.floor(i/7)*2+j)%glazing.length]:finish;
     const a=panel(i,j-1),b=panel(i+1,j-1),d=panel(i,j),e=panel(i+1,j);
     quad(c,a,b,e,d);
     if(i===aft+4&&j>(full?13:5)&&j<20){
       const f=p=>[p[0]-.55,p[1],p[2]+.16];
       quad(white,f(a),a,d,f(d));
       beam(hull,'#e6c08a',...f(a),...f(d),.135,4)
     }
     if(finish!==blue)continue;
     const normal=vertex(i,15,.23),base=vertex(i,15);
     const point=(u,w)=>{
       return a.map((x,k)=>(1-w)*(x*(1-u)+b[k]*u)+w*(d[k]*(1-u)+e[k]*u)+normal[k]-base[k])
     };
     quad('#8ad4e3',point(0,0),point(.054,0),point(.054,1),point(0,1));
     if(i%8<3&&i<aft)quad('#56bad6',point(.49,.07),point(.88,.07),point(.34,.95),point(.09,.95))
   }
   if(i<end){
     tri('#ffe2a6',[-63,29.5,-9],vertex(i,29.5,-1.1),vertex(i+1,29.5,-1.1))
   }else if(i<end+34){
     let j=frames.length-(i-end),a=vertex(i,29.5,-1.1),b=vertex(i+1,29.5,-1.1),c=vertex(j-1,29.5,-1.1),d=vertex(j,29.5,-1.1);
     const cross=(a,b,t)=>[a[0],a[1],a[2]+t*(b[2]-a[2])];
     function band(s,t,col){quad(col,cross(a,d,s),cross(b,c,s),cross(b,c,t),cross(a,d,t))}
     band(0,.098,ivory);band(.098,.114,teal);band(.114,.44,i%2?'#eeb97e':'#f5d192');
     band(.44,.56,ivory);band(.56,.886,i%2?'#f3c584':'#eeb97e');band(.886,.902,teal);band(.902,1,ivory)
   }
   tri(navy,[-16,0,-9],vertex(i+1,0,-.2),vertex(i,0,-.2));
   if(!prow&&i%2===0&&v[0]<72&&(!full||v[0]<-32||v[2]<-9)){
     // Flat brass bezel with a recessed window follows the local hull
     // tangent. A cabin window must not bulge out like a fender.
     const p=vertex(i,8.8,.25),l=vertex((i+frames.length-1)%frames.length,8.8),r=vertex(i+1,8.8);
     const v=r[2]-l[2],u=r[0]-l[0],len=Math.hypot(u,v);
     const pt=(a,r,f)=>[p[0]+(r*cos(a)*u-f*v)/len,p[1]+r*sin(a),p[2]+(r*cos(a)*v+f*u)/len];
     for(let j=0;j<10;j++){
      const a=j*PI/5,b=(j+1)*PI/5;
      quad(j<5?'#ecc578':'#b37848',pt(a,1.09,0),pt(b,1.09,0),pt(b,.83,.17),pt(a,.83,.17));
      tri(j===3?'#8ad4e3':'#14608a',p,pt(a,.83,.17),pt(b,.83,.17));
     }
   }
   if(full&&i>=end-3&&i<end-1)continue;
   beam(hull,white,...vertex(i,31.4,-.6),...vertex(i+1,31.4,-.6),.145,5);
   if(i%2===0)beam(hull,'#e7eeed',...vertex(i,29.9,-.6),...vertex(i,31.4,-.6),.13,4)
 }
 flush(hull);
 if(full){
   // The nearly black hawse and its descending chain read even from the
   // tower. Mount the drum on a tangent, then hang the links by gravity.
   const hawse=group(g,52,11,15.9),iron='#243649',edge='#526678';
   hawse.rotation.y=.278;hawse.name='chain';
   beam(hawse,iron,0,0,-1,0,0,.59,2.11,24);
   beam(hawse,'#102133',0,0,.55,0,0,.7,1.66,24);
   torus(hawse,edge,0,0,.63,1.87,.24,24,5);
   torus(hawse,'#ac936e',0,0,.78,2,.043,24,4);
   for(let i=0;i<8;i++){
     const a=i*PI/4;
     beam(hawse,i%2?'#a88a67':white,1.86*cos(a),1.86*sin(a),.75,1.86*cos(a),1.86*sin(a),1,.12,5)
   }
   beam(hawse,edge,0,.52,.48,0,.42,1.46,.23,6);
   for(let i=0;i<7;i++){
     const link=torus(hawse,i%2?'#394f61':iron,0,-.42-1.22*i,1.36+min(i,2)*.53,.51,.164,12,5);
     link.scale.y=1.6;
     link.rotation.y=i%2?-1.14:.42
   }
   const hook=group(hawse,0,-8.62,2.42);
   hook.scale.setScalar(.55);
   torus(hook,edge,0,0,0,.59,.197,14,5);
   beam(hook,iron,0,-.57,0,0,-4.08,0,.37,8);
   beam(hook,iron,-1.9,-1.16,0,1.9,-1.16,0,.25,7);
   for(const d of [-1,1]){
     ball(hook,'#9c7047',d*1.89,-1.16,0,.33,.32,.32,6);
     beam(hook,iron,0,-4.05,0,d*1.36,-3.72,0,.39,6);
     beam(hook,iron,d*1.28,-3.76,0,d*2.36,-2.69,0,.34,6);
     const fluke=cyl(hook,edge,d*2.36,-2.57,0,.04,.79,1.64,4);
     fluke.rotation.z=-d*.43
   }
 }
 // A small deck inlay follows the arcing surface at the tip.
 const deck=(x,z,h)=>[x,29.5+8.85*pow(max(0,(x-8)/86),3.4)+h,z];
 for(let j=0;j<32;j++){
   let a=j*TAU/32,b=(j+1)*TAU/32;
   const ring=(r,a,h)=>deck(56+r*cos(a),-9+r*sin(a),h);
   const A=ring(12,a,.22),B=ring(12,b,.22);
   quad(white,A,B,ring(13,b,.22),ring(13,a,.22));
   tri('#4bbdc0',ring(0,a,.56),B,A);
   if(j%2===0){
     let v=ring(0,a,1.16),u=ring(j%8===0?11:7.6,a,1.16);
     tri(white,v,ring(3.2,a+.46,1.16),u);tri('#14557e',v,u,ring(3.2,a-.46,1.16))
   }
 }
 flush(g);
 for(let i=0;i<2;i++){
   const x=39+i*6,h=29.73+8.85*pow(max(0,(x-8)/86),3.4);
   for(const z of [-22,4]){
     cyl(g,white,x,h+.58,z,2.58,2.33,1.41,9);
     ball(g,'#248e70',x,h+1.56,z,2.4,1.28,2.44);
     ball(g,'#75b756',x+.5,h+2.04,z,1.89,1.7,1.84)
   }
 }

 // The port side carries a row of arched shell roofs behind the platform.
 for(let j=0;j<3;j++){
   let x=-81+j*7;
   for(let i=0;i<8;i++){
     let a=i*PI/8,b=(i+1)*PI/8;
     let pa=ax=>[x-3.56*cos(ax),30+3.85*sin(ax),-23],pb=ax=>[x-3.56*cos(ax),30+3.85*sin(ax),6];
     quad(i%2?'#fffae2':'#e5eef6',pb(a),pb(b),pa(b),pa(a));
     tri('#478ba3',[x,30,6],pb(b),pb(a));
     tri('#478ba3',[x,30,-23],pa(a),pa(b))
   }
 }
 flush(g);
 // The cafe and striped camper sit behind the sail shades, keeping
 // a clear walk from the lift and embarkation platform to the bow.
 if(full){
   const cafe=group(g,-9,29.54,-26);
   box(cafe,'#22485d',0,3.32,0,30,6.64,10);
   for(let j=-4;j<=4;j++){
     box(cafe,j%3===1?'#005687':'#297696',j*3.25,3.48,5.04,3.13,5.85,.16);
     box(cafe,bronze,j*3.25,3.45,5.19,.19,6.34,.27)
   }
   box(cafe,white,0,6.82,0,32,.64,12.8);
   box(cafe,ivory,0,6.39,6.22,31,.28,.24);
   for(let j=-3;j<=3;j++)box(cafe,'#d7b989',j*4.4,6.43,6.9,.23,.45,3.9);
   const van=group(g,18,deck(18,-22,.11)[1],-22);
   for(const x of [-4,4])beam(van,ink,x,1,-2.75,x,1,2.75,.96,9);
   box(van,'#eb8888',0,2.73,0,13,3.28,5.4);
   box(van,ivory,0,2.32,0,13.23,.3,5.51);
   box(van,'#fff4d7',0,4.62,0,12,.9,5.6);
   box(van,'#155266',0,3.41,2.7,10,1.57,.28);
   for(let i=-4;i<=4;i++)box(van,i%2?'#fc7b71':white,1.28*i,4.04,3.82,1.28,.27,2.8).rotation.x=.22;
   box(van,ochre,0,2.49,3.05,11,.18,1.43);
   // Small boarding arch. Its suspended roundel faces the lift.
   for(const s of [-1,1]){
     box(g,ink,-46+5.4*s,32.2,5.8,.83,5.37,1.14);
     box(g,ivory,-46+5.4*s,32.34,6.42,.26,4.9,.17)
   }
   for(let i=0;i<16;i++){
     const p=(j,r,z)=>[-46+r*cos(j*PI/16),34.75+r*sin(j*PI/16),z];
     quad(i%2?'#e7776f':'#eaa653',p(i,5,6.32),p(i+1,5,6.32),p(i+1,5.85,6.32),p(i,5.85,6.32));
     quad(white,p(i,5.85,6.32),p(i+1,5.85,6.32),p(i+1,5.85,5.28),p(i,5.85,5.28));
   }
   torus(g,ivory,-46,39.13,6.42,1.87,.25,20,4);
   beam(g,'#299dbd',-46,39.13,6.14,-46,39.13,6.5,1.77,14)
 }
 for(let i=0;i<4;i++){
   const x=-17+i*13;
   const pt=(a,b,h)=>deck(x+a,b,h);
   const a=pt(-5.4,-12,7.9),b=pt(-5.4,8,4.8),c=pt(5.4,8,8.5),d=pt(5.4,-12,4.7);
   const middle=pt(0,-2,5.35);
   for(const [p,q,col] of [[a,b,'#188e88'],[b,c,'#ffffdf'],[c,d,'#39bbaa'],[d,a,'#fff8db']]){
     tri(col,p,q,middle);
     beam(g,'#916447',p[0],deck(p[0],p[2],0)[1],p[2],...p,.16,5);
     beam(g,white,...p,...q,.1,4)
   }
   if(!full)continue;
   for(const z of [-6,3]){
     const y=deck(x,z,0)[1];
     cyl(g,white,x,y+1.25,z,1.66,1.66,.31,10);
     cyl(g,bronze,x,y+.6,z,.21,.31,1.18,6);
     for(const s of [-1,1]){
       box(g,'#9d5232',x+2.6*s,y+.63,z,1.19,1.29,3.8);
       box(g,'#f7f2dd',x+2.6*s,y+1.21,z,1.3,.26,3.96)
     }
   }
   cyl(g,'#f0e5cb',x,30.36,15,1.8,1.36,1.81,8);
   ball(g,'#387651',x,31.85,15,1.66,1.3,1.69,6);
 }
 flush(g);

 box(g,navy,-46,29.87,-6,33,.64,13);
 box(g,white,-46,30.37,-6,35,.41,13.5);
 for(let i=0;i<3;i++)box(g,['#2f738d','#59bfc3','#acf0dd'][i],-46,30.638,-9.9+i*4,32.5,.1,3.4);
 // Side rails and open access at both ends of the boarding deck.
 for(const d of [-1,1]){
  const z=-6+d*5.81;
  for(const k of [-1,1]){
   box(g,navy,-46+k*9.75,32.12,z,12,.19,.25);
   box(g,'#8ad4e3',-46+k*9.75,31.29,z,12,1.31,.15);
   for(let j=0;j<=4;j++)box(g,white,-46+k*(3.75+j*3),31.4,z,.18,1.52,.3);
  }
  for(let j=0;j<2;j++)box(g,j?ivory:navy,-46,29.72+j*.35,z+d*(2.38-j*.96),7,.38,1.09)
 }
 // The main hall is entered from the landing, above the lower arcade.
 if(full){
   // A continuous brushed canopy, six closed glazed leaves and two
   // pull handles facing the landing. Keep the external path unobstructed.
   const hall=group(g,-55,10.9,23.1);hall.name='access';
   box(hall,'#243e51',0,3.79,0,22,7.58,1.56);
   for(let i=-3;i<3;i++){
     const x=(i+.5)*3.43;
     box(hall,i===0||i===-1?'#235673':'#286c89',x,3.25,.87,3.35,6.35,.18);
     quad('#428ba4',[x-.36,.38,.982],[x+.71,.38,.982],[x-.23,6.23,.982],[x-1.34,6.23,.982]);
     box(hall,'#b9dedd',x,2.06,1,3.31,.13,.081);
     box(hall,bronze,x,.25,1,3.33,.34,.12);
     box(hall,'#deba80',i*3.43,3.19,1.01,.15,6.44,.21)
   }
   flush(hall);
   box(hall,'#deba80',10.29,3.19,1.01,.15,6.44,.21);
   for(const d of [-1,1]){
     box(hall,honey,.37*d,2.83,1.22,.11,1.91,.37);
     box(hall,ivory,10.71*d,3.66,1.71,.88,7.34,2.18);
     box(hall,bronze,10.71*d,.48,1.71,1.18,.97,2.69)
   }
   // One thin roof plane. One eave datum from the hall to the shell.
   box(g,white,-41.44,19.96,26.02,50.54,.84,9.58);
   box(g,'#d7b07a',-41.44,19.55,30.82,50.54,.16,.12);
   box(g,'#fff1c5',-41.44,19.48,30.57,50.54,.09,.24);
   box(hall,'#ba833f',0,8.12,5.44,23.44,1.03,.22);
   box(hall,ivory,0,7.43,4.91,23,.13,.17);
   box(hall,'#985c37',0,6.94,1.41,20.59,.87,1.32);
   box(hall,ivory,0,6.42,1.85,20.51,.17,.36);
   for(let i=-2;i<=2;i++)box(hall,i===0?honey:ivory,i*1.11,6.96,2.11,.47,.47,.21).rotation.z=PI/4;
 }
 // Ferris wheel. A separate carrier for each cabin keeps its floor level.
 const w=group(g,-46,74,-6),rot=group(w),R=39.18,N=36;
 w.name='wheel';rot.name='prism';
 for(let d of [-1,1]){
   for(let sign of [-1,1]){
     const x=sign*15;
     box(w,ivory,x,-43.2,d*10,5,2.65,4.6);
     beam(w,red,x,-42.3,d*10,0,0,d*4.6,1.08,8);
     beam(w,ruby,x+sign*1.26,-42.3,d*9.73,sign*.85,0,d*4.62,.37,6);
     beam(w,'#ffab77',x-sign*.58,-42,d*10.87,-sign*.61,-.4,d*5.4,.2,4)
   }
   for(let k of [8,22,35]){
     const a=k*.348,z=d*(4.6+k*.129);beam(w,red,-a,-k,z,a,-k,z,.72)
   }
   torus(rot,white,0,0,d*1.35,R,.48,72,5);
   torus(rot,'#d0eaff',0,0,d*1.35,R-2.3,.29,72,4)
 }
 beam(w,red,0,0,-6.3,0,0,6.3,2.43,12);
 for(let d of [-1,1])beam(w,honey,0,0,d*6.32,0,0,d*6.8,1.38,12);
 const hues=['#f84537','#f9b638','#129795','#e02b4b','#124c89','#6543a6'];
 for(let i=0;i<N;i++){
   const a=i*TAU/N,b=(i+.5)*TAU/N,l=(i+1)*TAU/N,x=cos(a),y=sin(a),cx=R*x,cy=R*y;
   beam(rot,ivory,cx,cy,-1.4,cx,cy,1.4,.32,4);
   for(let d of [-1,1]){
     const z=d*1.35;
     beam(rot,white,0,0,-d*2,cx,cy,z,.173,4);
     beam(rot,white,cx,cy,z,(R-2.3)*cos(b),(R-2.3)*sin(b),z,.207,4);
     beam(rot,white,(R-2.3)*cos(b),(R-2.3)*sin(b),z,R*cos(l),R*sin(l),z,.207,4)
   }
   const pod=group(rot,41.11*x,41.11*y,0),coat=hues[Math.floor(i/6)];
   cyl(pod,coat,0,-1.22,0,1.93,1.1,1.18,8);
   cyl(pod,'#175783',0,0,0,1.72,1.86,1.53,8);
   cyl(pod,coat,0,1.12,0,.93,1.87,1.13,8);
   cyl(pod,white,0,1.69,0,.58,.73,.23,6);
   // Both faces share the moving cabin's local frame and stay level.
   for(const s of [-1,1]){
    const pane=(x,h)=>[x,h,s*(1.88-.096*h-.416*Math.abs(x))];
    for(let q of [-1,1]){
     const a=q*.081,b=q*1.13;
     quad(q===1?'#17638a':'#8bcada',pane(a,-.58),pane(b,-.58),pane(b,.62),pane(a,.62));
     quad(white,pane(a,-.69),pane(b,-.69),pane(b,-.58),pane(a,-.58));
    }
    quad(navy,pane(-.081,-.69),pane(.081,-.69),pane(.081,.62),pane(-.081,.62));
   }
   flush(pod);
   animate(pod,t=>{pod.rotation.z=t*.071})
 }
 animate(rot,t=>{rot.rotation.z=-t*.071});

 // Stepped sandstone bird tower at the bow, with a glassy reflecting court.
 const torre=group(g,87,0,38);torre.name='tower';
 const limestone='#ffedbe',ochreStone='#dca96c',midStone='#bc8752',coal='#655145';
 box(torre,'#d8ae79',0,.32,0,23,.61,21);
 for(let i=0;i<3;i++)box(torre,i===1?midStone:limestone,0,.85+i*.58,0,21-i*2,.65,19-i*2);
 box(torre,coal,0,5.6,0,13,7,11);
 for(let d of [-1,1]){
   for(let i=-2;i<=2;i++){
     box(torre,limestone,3*i,5.7,d*5.95,1.53,6.95,1.3);
     if(Math.abs(i)!==2)box(torre,limestone,d*6.8,5.7,i*2.76,1.23,6.95,1.45)
   }
 }
 for(let j=0;j<4;j++)box(torre,[ochreStone,limestone,coal,limestone][j],0,9.3+.53*j,0,15.7-j*.45,.58,14.6-j*.4);
 for(let i=0;i<6;i++){
   let width=13.6-i*1.52,h=11.1+i*3.37;
   box(torre,midStone,0,h+1.65,0,width-1,3.5,width-1);
   box(torre,limestone,0,h+.12,0,width,.54,width);
   for(let s of [-1,1]){
     for(let d of [-1,1]){
       box(torre,limestone,s*(width*.5-.97),h+1.86,d*(width*.5-.76),1.2,3.22,1.25)
     }
     // A carved lozenge on each side wall. Face-local positions keep
     // the inlay flush as the tower tapers toward the bronze bird.
     const stone=(a,b,d=0)=>[s*(width*.5-.46+d),h+b,a];
     const edge=width*.5-1.47;
     for(let j=-1;j<=1;j++){
      const x=j*edge*.68,D=edge*.31;
      const u=stone(x-D,1.8),v=stone(x,.59),l=stone(x+D,1.8),r=stone(x,3.01),m=stone(x,1.8,.29);
      tri(ochreStone,u,v,m);tri('#aa7142',v,l,m);tri(ochreStone,l,r,m);tri('#ffe5ac',r,u,m);
     }
     // Offset joints split the sandstone flanking the vertical light.
     const front=(x,y)=>[x,h+y,s*(width*.5-.45)];
     for(let course=0;course<3;course++)for(const k of [-1,1]){
      const y=.51+course*.95,x0=.76*k,x1=(width*.5-1.57)*k;
      if(Math.abs(x1-x0)<.15)continue;
      quad(course===1?'#c88f56':'#d8a66e',front(x0,y),front(x1,y),front(x1,y+.84),front(x0,y+.84));
     }
     box(torre,coal,0,h+1.79,s*(width*.5-.25),1.32,3.09,.67);
     box(torre,ivory,0,h+1.79,s*(width*.5+.12),.65,3.09,.33)
   }
 }
 flush(torre);
 for(let j=0;j<4;j++)box(torre,[limestone,midStone,bronze,limestone][j],0,31.35+j*.65,0,[5.4,4.6,5.1,6.67][j],.71,[5.4,4.6,5.1,6.67][j]);
 // Open wings with alternating bronze and patinated feathers.
 const bird=group(torre,0,33.7,0);
 cyl(bird,bronze,0,.6,0,.72,1.8,1.31,8);
 ball(bird,jade,0,1.92,0,1.55,1.9,1.29,8);
 beam(bird,'#9c7037',0,2.3,.26,.15,3.6,.96,.59,6);
 ball(bird,jade,.12,3.84,1.18,.8,.82,.7,7);
 beam(bird,honey,.35,3.9,1.4,1.14,3.63,2,.23,5);
 for(let s of [-1,1]){
   for(let i=0;i<6;i++){
     const x=s*(3.1+i*.7),y=1.64+i*.71;
     let blade=ball(bird,[jade,'#9b7139','#347e75'][i%3],x,y,-.46+i*.26,3.3,.65,.54,5);
     blade.rotation.z=s*(.04+i*.144)
   }
   beam(bird,bronze,0,2,.25,s*4,3.36,.32,.53,6);
   beam(bird,jade,s*4,3.36,.32,s*7.63,7,.1,.4,6);
   for(let i=0;i<5;i++){
     let feather=ball(bird,[jade,'#276f6b',bronze][i%3],s*(3+i*1.07),1.3+i*.66,1.27,.42,1.47,.45,5);
     feather.rotation.z=-s*.5
   }
 }
 for(let d of [-1,1]){
   cyl(torre,midStone,11.5*d,1.54,0,2.33,2.87,3.13,8);
   cyl(torre,bronze,11.5*d,3.12,0,2.52,2.15,.38,8);
   cyl(torre,teal,11.5*d,3.21,0,2.05,2.05,.32,8);
   // Pairs of boxwood beds stay inside the court on the approach side.
   for(const k of [-1,1]){
    const x=d*11.87,z=k*7.79;
    cyl(torre,midStone,x,.59,z,2.16,2.38,1.18,8);
    cyl(torre,ochreStone,x,1.23,z,2.37,2.29,.28,8);
    cyl(torre,'#2e7f57',x,2.91,z,1.33,2.02,3.36,7);
    ball(torre,'#59994a',x,4.42,z,1.41,1.15,1.41,5);
   }
 }
 if(!full)return;
 // Plaza axis follows the centreline of the glazed time portal. The
 // reflecting pool stops before the crossing, with paths on both sides.
 torre.rotation.y=window.ShipSurface.axis;
 const coping='#d8bc99',paving='#d7c6b6',fern='#2c795e',grass='#65933c',lit='#4bbdc0';
 const stone=['#a14f38','#b86e4d','#cd8765','#ba7556','#ae5c41','#d18a62'];
 // Sandstone slopes flank the path. The ledges share a sinuous footprint
 // from toe to cap; variation is per outcrop, not a stack of identical drums.
 function mesa(p,x,z,w,h,d,seed){
   const q=seed*4.17,radial=[1,.97,.85,.94,.91,.84,.75,.82,.69];
   const up=[-.05,.19,.29,.31,.52,.61,.66,.7,.97];
   const rim=(k,i)=>{
     const a=TAU*(i%9)/9+.071*sin(q),ridge=sin(3*a+q);
     const r=radial[k]+.069*ridge+.061*cos(5*a-q)+.04*sin(k*1.3+a);
     return [x+w*(r*cos(a)+.13*up[k]*sin(q)),h*(up[k]+(.032+.025*up[k])*ridge+.047*cos(a+q)),z+d*(r*sin(a)+.13*up[k]*cos(q))]
   };
   for(let i=0;i<9;i++){
     for(let k=0;k<8;k++)quad(stone[[1,2,0,3,5,2,0,4][k]],rim(k,i),rim(k+1,i),rim(k+1,i+1),rim(k,i+1));
     tri('#d49770',[x,h,z],rim(8,i+1),rim(8,i))
   }
   flush(p)
 }
 // Lower aprons tuck into the next boulder. Green pockets break up the
 // rhythm of the rock and keep the walking side and the shaded side distinct.
 function bluff(parent,spine){
   for(const [i,[x,z,w,h,d]] of spine.entries()){
     const j=i*1.76+.7;
     mesa(parent,x,z,w,h,d,i+4);
     const dx=.66*w*cos(j),dz=.71*d*sin(j);
     if(i%3!==1)mesa(parent,x+dx,z+dz,.63*w,.42*h,.54*d,i+12);
     for(let k=0;k<4;k++){
       const a=j+1.53*k,r=1.56+.47*cos(j*2+a);
       ball(parent,[fern,'#93aa43','#4d923d','#277451'][k],x+.95*w*cos(a),1+r*.1,z+.91*d*sin(a),r*1.6,r,r*1.27,5)
     }
     if(i%2===0){
       for(let k=0;k<3;k++){
         const a=j+.43*k;
         ball(parent,k===2?'#96b747':fern,x+.54*w*cos(a),.91*h,z+.6*d*sin(a),1.13,.98,1.18,5)
       }
     }
   }
 }
 function palm(p,x,z,h){
   const base=x*.7+z*.9;
   beam(p,'#916049',x,0,z,x+.42,h,z,.38,6);
   for(let i=0;i<10;i++){
     const a=i*2.4+base,b=i%3,span=4.5-.45*b;
     const point=(s,t,y)=>[x+.42+span*s*cos(a)+t*sin(a),h+y,z+span*s*sin(a)-t*cos(a)];
     const start=point(0,0,0),tip=point(1,0,-1.87+2.2*b);
     const spine=point(.57,0,1.37+b);
     for(const d of [-1,1]){
       const edge=point(.56,d*.79,.86+b),col=d===1?[grass,fern,'#8ab849'][b]:['#43824d','#216653',grass][b];
       tri(col,start,spine,edge);tri(col,edge,spine,tip)
     }
   }
   flush(p)
 }
 const poolFrame=part(torre,'pool'),lanterns=part(torre,'lights');
 box(poolFrame,paving,0,.12,25.8,29,.25,41);
 box(poolFrame,midStone,0,.52,44.67,17,.6,1.13);
 box(poolFrame,coping,0,.87,44.67,17.18,.2,1.22);
 box(poolFrame,coal,0,.42,27.49,9.25,.62,34.38);
 box(poolFrame,'#226077',0,.76,27.46,8.6,.1,33.5);
 box(poolFrame,coping,0,.73,44.42,9.25,.43,.58);
 for(const s of [-1,1]){
   box(poolFrame,coping,s*4.52,.73,27.3,.45,.43,34);
   for(let j=0;j<5;j++){
     const z=11.94+j*7.6,x=s*5.67;
     cyl(lanterns,midStone,x,.81,z,1.09,1.23,1.33,6);
     cyl(lanterns,coal,x,2.76,z,.62,.79,3.39,6);
     cyl(lanterns,coping,x,4.49,z,1.12,.85,.65,6);
     cyl(lanterns,ivory,x,5.21,z,.53,.53,.86,6);
     cyl(lanterns,bronze,x,5.95,z,.25,1.02,.73,6);
     cyl(lanterns,'#196072',s*3.1,1.06,z,.83,.41,.57,8);
     cyl(lanterns,lit,s*3.1,1.38,z,.78,.81,.08,8);
     // Low planted coping and the sculpted capitals on the light posts.
     const border=s*7.6;
     box(poolFrame,midStone,border,.58,z,1.87,.78,5.96);
     for(let k=0;k<5;k++)ball(poolFrame,k%2?fern:grass,border,1.13,z+1.14*(k-2),.85,.42+.13*cos(k*3),.84,5);
     cyl(lanterns,midStone,x,6.52,z,.61,.84,.51,6);
     ball(lanterns,bronze,x,7.04,z,.62,.56,.58,6);
     beam(lanterns,midStone,x,7.31,z,x-s*.73,7.67,z+.29,.23,5);
     for(const radius of [1.12,1.38])torus(poolFrame,'#85c3bf',s*3.1,.836,z,radius,.028,16,3).rotation.x=PI/2;
     if(j===4)continue;
     box(poolFrame,fern,x,2.83,z+3.26,2.46,5.4,4.88);
     box(poolFrame,grass,x,5.48,z+3.26,2.33,.38,4.56);
     if(j%2===0)palm(poolFrame,s*6.98,z+3.8,12.8+1.16*j);
     mesa(poolFrame,(18.08+.65*cos(2*j))*s,z+3.68,4.2,12.47-1.4*j+1.7*sin(j*2.43+s),5.9,j+3);
   }
 }
 flush(torre);

 // At grade the "ship" is a building. Uninterrupted paving from the
 // stairs to the tower, with soft planted returns at the ends of the hull.
 function pave(pts,col,h,name){
   const path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
   mesh(part(g,name),col,new T.ShapeGeometry(path),0,h,0).rotation.x=-PI/2
 }
 function outline(points){
   const line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true);
   return line.getPoints(points.length*5).slice(0,-1).map(p=>[p.x,p.z])
 }
 pave(outline([[-86,35],[-89,20],[-95,3],[-96,-13],[-91,-26],[-77,-39],[-61,-41],
   [-5,-41],[41,-38],[68,-31],[82,-24],[89,-13],[92,5],[98,16],[103,23],[100,36],
   [87,52],[72,58],[46,60],[33,62],[3,62],[-15,56],[-24,55],[-48,54],[-74,54],[-83,50]]),'#d0bfae',.22,'square');
 function grove(x,z,w,d,h){
   // A broken line of groundcover. Small branching broadleaves stand
   // between the larger palms. Heights vary with distance to the path.
   const foliage=['#387944','#78a345','#52863b','#2c7061','#97ad54'];
   for(let i=0;i<10;i++){
     const r=1.2+.57*sin(5*i+x),a=i*2.4+.32*z,u=Math.sqrt(i/10);
     ball(g,foliage[i%5],x+w*u*cos(a),.84+r*.15,z+d*u*sin(a),1.21*r,r,1.25*r,6)
   }
   if(!h)return;
   beam(g,'#735038',x,0,z,x-.3,h*.72,z,.23,6);
   for(let i=0;i<5;i++){
     const a=2.4*i+x,dx=cos(a)*h*.18,dz=sin(a)*h*.16;
     const y=h*(i===4?1:.71+.05*i),r=h*(.17+.032*sin(a));
     beam(g,'#825a3d',x-.2,h*.48,z,x+dx,y,z+dz,.123,5);
     ball(g,foliage[i],x+dx,y,z+dz,r,r*1.16,r*.95,7)
   }
 }
 for(const plant of [[-86,26,3,7,10],[-89,17,4,5,0],[-93,9,3,6,6],[-96,0,2,4,0],
   [-92,-23,3,6,0],[-86,-34,5,3,8],[-72,-40,7,2.5,0],[48,-37,7,2.6,0],
   [70,-31,7,3,9],[80,-25,6,4,0],[89,-19,3,7,12],[93,-9,6,6,0],
   [98,-4,6,6,7],[96,6,4,7,0],[98,13,4,6,11],[-79,49,5,4,6]])grove(...plant);
 palm(g,-91,12,12.2);palm(g,89,-23,10.3);
 // The single shallow pool beside the hawse is recessed between two
 // stone planters. Leave a dry section along the portico and the stern.
 const sill='#e5c69d',ashlar='#b88e69';
 const pool=[[38,22],[46,22],[46,18],[55,15],[58,17],[65,17],[65,19],[67,19],[67,28],
   [56,28],[56,26.85],[53,26.85],[53,28],[49,28],[49,25.3],[45,25.3],[45,28],[38,28]];
 pave(pool,'#2086a7',.62,'harbour');
 function parapet(x,z,u,v,h,w,lamps=false){
   const len=Math.hypot(x-u,z-v),seg=group(g,(x+u)/2,0,(z+v)/2);
   seg.rotation.y=Math.atan2(z-v,u-x);
   box(seg,ashlar,0,.5*h,0,len+.11,h,w);
   box(seg,sill,0,h+.07,0,len+.16,.16,w+.11);
   if(lamps)for(let i=1;i<=3;i++){
     box(seg,'#70574a',len*(i/4-.5),.58,w*.5,.71,.28,.06);
     box(seg,ivory,len*(i/4-.5),.62,w*.5+.04,.55,.1,.03)
   }
 }
 for(let i=0;i<pool.length;i++){
   const [x,z]=pool[i],[u,v]=pool[(i+1)%pool.length];
   if(i===2||i===pool.length-1)continue;
   // Consistent exterior normal for the recessed step lights.
   parapet(u,v,x,z,i<7?1.45:.97,.44,z===28&&v===28&&x-u>6)
 }
 for(let i=0;i<3;i++)box(g,i===1?ashlar:sill,37.13+.54*i,.35+i*.14,25,.55,.31,5.8);
 for(let i=0;i<2;i++)box(g,i?ashlar:sill,54.51,.39+.16*i,27.96-.57*i,2.55,.34,.59);
 // Raised rock bed against the red stripe and castellated return wall
 // at the tower end of the plaza.
 for(let i=0;i<8;i++){
   const z=10.9+i*2.19,h=5.6+1.17*sin(i*1.43)+.89*cos(i*.82);
   for(let j=0;j<5;j++)box(g,[ashlar,'#c99f7d','#cfac86'][(i+2*j)%3],69.5,h*(.1+j*.2),z,1.47,h*.195,2.14);
   box(g,sill,69.5,h,z,1.67,.21,2.21)
 }
 parapet(69.5,27.2,73.3,24.8,4.71,1.25);
 parapet(73.3,24.8,78.4,19.1,3.96,1.25);
 parapet(78.4,19.1,80.6,13.6,3.27,1.25);
 for(const [i,[x,z,w,h,d]] of [[56.4,13.5,2.45,3.84,2.15],[59.6,12.82,2.57,5.83,2.24],
   [62.4,12.42,2.24,6.41,2.42],[65.3,12.3,2.87,5.18,2.51],[67.9,12.4,2.53,4,2.45],
   [76.5,13.46,4.6,6,4.8],[82.3,11.8,4,4.6,3.6],[86.7,10.4,3.4,3.1,3.9]].entries()){
   mesa(g,x,z,w,h,d,i+19)
 }
 parapet(38.3,19,38.3,22,1.75,.62);
 parapet(45,28,45,29.6,1.27,.46);
 parapet(49,29.6,49,28,1.27,.46);
 parapet(45,29.6,49,29.6,1.27,.47);
 palm(g,41.2,20.55,9.18);
 for(const plant of [[42.8,20.61,3.4,.86,0],[47.1,27.33,1.33,1.09,6.12],[57.9,15.5,2.3,.84,0],
   [63,15.4,2,.85,0],[66.6,16,1.3,1.24,10.85],[68,22,1,3.19,0],[76.8,21.8,2.83,3.61,0],
   [82.7,16.7,4.1,4.3,9.8],[90,14,4.1,3.2,0],[96,18,3,4,0]])grove(...plant);
 // Timber skiff. Both ends turn up, with recessed floor and three thwarts.
 const canoe=group(g,60.15,.62,22.77);canoe.name='skiff';
 canoe.rotation.y=.55;
 function rib(i,side,k){
   const t=i/8,r=1-t*t;
   return [side*(.021+1.16*r)*[.58,1,.82,.55][k],
     [.01,.91,.91,.21][k]+.48*t*t,5*t]
 }
 for(let i=-8;i<8;i++)for(const d of [-1,1]){
   for(let k=0;k<3;k++)quad(['#cd7b27','#ffda82','#9b501d'][k],rib(i,d,k),rib(i,d,k+1),rib(i+1,d,k+1),rib(i+1,d,k));
   if(d===1)quad('#7f431e',rib(i,-1,3),rib(i+1,-1,3),rib(i+1,1,3),rib(i,1,3));
 }
 flush(canoe);
 for(const i of [-1,0,1])box(canoe,'#edac54',0,.67+.12*i*i,2.32*i,2-.41*i*i,.15,.56);
 beam(canoe,'#895031',-.96,1.02,-2.26,.74,1.12,2.29,.069,6);
 for(const [x,z] of [[70,28.3],[71.46,28.3]])cyl(g,bronze,x,1.36,z,.09,.11,2.46,6);
 box(g,'#264451',70.73,2.31,28.3,1.86,1.21,.15);
 for(let i=0;i<3;i++)box(g,sill,70.68,2.61-i*.26,28.4,1.26-.2*i,.058,.04);
 // Leave a continuous open axis between the boarding arch and the tower.
 const stage=group(g,0,0,12);stage.name='falls';
 for(const s of [-1,1]){
   for(let j=-1;j<=2;j++){
     const x=17+j*20;
     box(g,ivory,x,.248,41+s*8.55,15,.04,.14);
     box(g,'#96897c',x,.249,41+s*8.96,19.51,.04,.22);
     box(g,ivory,x-7.5,.25,41+s*6.85,.14,.04,3.4)
   }
   for(let j=0;j<2;j++)mesa(stage,17+s*(20.29+5*j),48.17,4.05,15.41-5.92*j+(s+1)*1.35,4.35,j+2);
   palm(stage,17+s*30,45,10.89)
 }
 box(g,'#726561',23,.24,41,88,.05,.42);
 box(g,ivory,23,.28,41,87,.05,.12);
 box(stage,'#744739',17,5.42,49.82,36.7,10.9,3.38);
 // On approach from the hotel, the landward side is a planted stone wall.
 box(stage,ochreStone,17,10.48,51.52,35.86,.59,.57);
 box(stage,bronze,17,.62,51.81,35.07,1.19,1.82);
 for(let j=-3;j<=3;j++){
   const x=17+j*4.93;
   box(stage,'#c18460',x,5.52,51.52,4.58,9.82,.37);
   box(stage,ivory,x,9.92,51.77,3.99,.14,.18);
   box(stage,fern,x,1.87,51.96,5.06,1.81,1.43);
   ball(stage,grass,x,2.53,51.85,2.58,1.03,.87,5);
   for(const d of [-1,1])beam(stage,coping,x,4.72,51.81,x+d*1.79,7.68,51.81,.22,4);
 }
 palm(stage,5.47,52.91,11.66);
 palm(stage,29.86,52.43,9.11);
 box(stage,'#615044',17,.25,42.38,34.3,.075,.45);
 box(stage,coping,17,.282,42.07,34.3,.082,.21);
 for(let j=-4;j<=4;j++)box(stage,bronze,17+j*3.72,.325,42.06,.045,.013,.21);
 const profile=[[.28,42.55],[.28,43.64],[.36,44.89],[.67,46.01],[1.2,46.82],[2.21,47.45],[3.82,47.74],[7.12,47.93],[10.9,48]];
 for(let i=1;i<profile.length;i++){
   const point=(x,j)=>[x,...profile[j]];
   quad('#badcdf',point(-.58,i-1),point(-.58,i),point(34.58,i),point(34.58,i-1))
 }
 flush(stage);
 box(stage,ivory,17,10.97,47.97,35.51,.24,.36);
 box(stage,midStone,17,11.44,49.23,35.9,.69,3.49);
 box(stage,bronze,17,12.4,49.79,34.5,1.53,1.32);
 for(const s of [-1,1]){
   for(let j=0;j<=5;j++){
     const x=17+s*(2.3+j*2.67);
     box(stage,ochreStone,x,12.92,49.13,.58,2.67,.86);
     box(stage,limestone,x,14.24,49.13,.83,.26,1.07);
     if(j%2===1)continue;
     cyl(stage,bronze,x,14.59,49.13,.84,.48,.48,7);
     ball(stage,honey,x,15.21,49.13,.55,.75,.55,6)
   }
   for(let j=s===1?1:0;j<=3;j++){
     const x=17+s*j*.77;
     beam(stage,'#d79944',17,13.3,49.13,x,16.72-.12*j,49.13,.38,5)
   }
 }
 for(let i=0;i<4;i++){
   const a=17+i*1.26-2.52,b=a+1.26;
   beam(stage,ivory,a,16.7-.15*Math.abs(a-17),49,b,16.7-.15*Math.abs(b-17),49,.11,5)
 }
 // One low ridge turns west into the waterfall apron. Its opposite bank
 // sweeps north around the bow. Leave the mouth of the tower court open.
 const ridge=part(g,'bank'),outcrop=part(ridge,'rock');
 bluff(ridge,[[46,59,5.9,7.8,4.6],[53.3,58.2,5.1,4.3,4.4],[60,58.9,6.8,6.1,4.1],
   [67,58,5.4,9.7,5.2],[74,58,6.2,6.3,4.5],[80.5,58.8,4.8,5.1,4.4],[86,60.2,4.9,8.8,4.7]]);
 bluff(outcrop,[[107,36,5.4,10,5.3],[104.6,29,4.3,12.8,6.2],[103,22.5,6,8.1,5.3],
   [103.7,15,5.5,4.9,6.3],[106,7,4.9,6.2,5.2],[108,-.6,4.3,3.7,5],[108,-7,3.8,2.3,4.2]]);
 for(const [x,z,h] of [[55,56,9],[71,59.4,12.1],[76,61.3,9],[103,17,11.4],[109,29.6,14.2],[106,3.4,8.1]])palm(g,x,z,h);
 for(const s of [-1,1]){
   // Level stone sides along the pool; the lamp row stands inside the path.
   const x=14.86*s;
   box(torre,midStone,x,.67,28.4,1.16,1.27,33.8);
   box(torre,coping,x,1.35,28.4,1.3,.21,33.88);
   for(let j=0;j<9;j++){
     const z=12.6+j*3.87;
     ball(torre,j%3?fern:grass,x,1.84,z,1.05,.91+.23*cos(j),2.42,5)
   }
 }
 // A planted edge along the return to the service lift. Keep the landing
 // and the short approach from the hotel entirely clear.
 for(const [x,z,w] of [[-56,53.2,35],[-81.8,40.6,13]]){
   const bed=group(g,x,0,z);
   if(x< -80)bed.rotation.y=1.34;
   box(bed,midStone,0,.48,0,w,1,2.92);
   box(bed,coping,0,1,0,w+.1,.23,3.07);
   for(let j=0;j<w/2-1;j++){
     ball(bed,j%3?fern:grass,2*j+1.67-w/2,1.47,0,1.65,.82+.19*sin(j),1.3,5)
   }
   for(const d of [-1,1])palm(bed,d*w*.32,0,8.47+1.34*d);
 }
 // Wall-side seating leaves the open court clear along the entire ship.
 for(let i=0;i<3;i++){
   const x=8+i*10.5;
   box(g,'#b78f6e',x,.83,22.46,6.66,.44,1.44);
   for(const d of [-1,1])box(g,'#86604e',x+2.64*d,.49,22.46,.49,.84,1.41)
 }
 cyl(g,ashlar,-5,.62,23.36,2.52,2.48,.95,16);
 cyl(g,sill,-5,1.16,23.36,2.59,2.59,.19,16);
 grove(-5,23.36,1.71,1.57,4.62);
 palm(g,1.88,22,4.97);
 // The photograph shows paired escalators to the left of the ordinary steps.
 const entry=group(g,-22,0,41);entry.rotation.y=PI/2;entry.name='entry';
 const rail='#475966',tread='#81939e';
 function flight(x,top,z,run,rise,count,width,lane){
   const at=i=>[top+rise*i/count,z-run*i/count];
   for(let i=0;i<count;i++){
     const [y,t]=at(i+1);
     box(entry,lane?tread:coping,x,y-rise/count*.56,t+.5*run/count,width,rise/count*1.14,run/count+.012);
     box(entry,lane?rail:midStone,x,y-rise/count*.71,t+.925*run/count,width,rise/count*.64,run/count*.22);
   }
   // Sloping undercarriage and the uninterrupted handrails reach each landing.
   const p=(a,b,c=0)=>[x+a,top+rise*b-.64+c,z-run*b];
   for(const s of [-1,1]){
     const d=s*width*.5;
     quad(lane?ink:midStone,p(d,0,-1.62),p(d,0,1.39),p(d,1,1.39),p(d,1,-1.62));
     const h=lane?2.29:2.03;
     if(lane)quad('#67b2ca',p(d,0,1.38),p(d,0,h),p(d,1,h),p(d,1,1.38));
     beam(entry,lane?navy:bronze,...p(d,0,h),...p(d,1,h),lane ? .2 : .14,5);
     beam(entry,lane?lit:ivory,...p(d,0,1.23),...p(d,1,1.23),lane ? .144 : .1,5);
     for(let j=0;j<=4;j++)beam(entry,rail,...p(d,j/4,.46),...p(d,j/4,h),.067,4);
   }
   quad(rail,p(-width/2,0,-1.62),p(width/2,0,-1.62),p(width/2,1,-1.62),p(-width/2,1,-1.62))
 }
 for(const x of [-5.84,-3.08])flight(x,.28,-2,16,10.62,27,2.62,true);
 for(const x of [.38,4.97])flight(x,.28,-2,16,10.62,27,4.58,false);
 // Continue the landing return beneath the outer escalator edge.
 const sideY=t=>2.86+10.4*t;
 const sidePoint=(u,t,y)=>[u,y,-2-16*t];
 for(const u of [-7.39,-7.98]){
   const face=(t,h=0)=>sidePoint(u,t,sideY(t)+h);
   quad(ashlar,sidePoint(u,0,.22),sidePoint(u,1,.22),face(1),face(0));
   quad(sill,face(0),face(1),face(1,.22),face(0,.22))
 }
 quad(sill,...[[-7.39,0],[-7.39,1],[-7.98,1],[-7.98,0]].map(([u,t])=>sidePoint(u,t,sideY(t)+.22)));
 flush(entry); // Finish the flights in the gate frame before building the adjacent sign.
 // The upper landing runs along the closed hall to the lift at the far left.
 box(g,'#905e41',-55.31,5.23,36.55,30.62,10.36,23.5);
 box(g,midStone,-55.31,9.88,36.55,30.83,1.05,24.11);
 box(g,coping,-55.31,10.57,35.51,30.94,.66,27.48);
 box(g,'#b6845d',-39.79,5.29,49.13,1.05,10.52,1.88);
 box(g,limestone,-39.79,10.63,49.15,1.11,.54,1.98);
 // Along the lower storey, recess each window in a sandstone jamb.
 const base=group(g,-55.31,0,48.32);base.name='lower-storey';
 for(let i=-3;i<=3;i++){
   const x=i*4.14;
   box(base,'#7a5240',x,4.84,.11,3.89,7.98,.36);
   box(base,'#214865',x,4.71,.34,3.21,6.59,.12);
   box(base,'#356481',x-.81,4.71,.42,1.47,6.48,.09);
   box(base,bronze,x,4.71,.43,.12,6.69,.15);
   box(base,midStone,x,8.2,.31,3.27,.34,.55);
   box(base,ivory,x,8.8,.34,3.88,.23,.44);
   box(base,ochreStone,x-2.07,4.88,.37,.34,8.55,.84)
 }
 box(base,ochreStone,14.49,4.88,.37,.34,8.55,.84);
 box(base,limestone,0,9.67,.36,30.71,.22,.58);
 box(base,bronze,0,.66,.19,30.72,.86,.69);
 for(let i=0;i<6;i++){
   const x=-68.9+i*5.32;
   box(g,'#af845b',x,10.91,35.9,.062,.04,23.77)
 }
 for(let i=0;i<5;i++)box(g,'#af845b',-55.4,10.91,26.46+i*5.26,30.47,.04,.062);
 // The landing turns into the cutaway under the white prow. Local forward
 // here is +X (towards the bird tower), screen right is -Z at the stairs.
 const arcade=group(g,-18.55,0,25.21);arcade.scale.x=.812;arcade.name='services';
 arcade.rotation.y=PI/2;
 // Continuous sandstone deck to the foot of the glass; deep shaded recess
 // on the ground floor. Keep the pavement level, with no threshold steps.
 box(arcade,'#785748',.3,4.13,-14.04,13.68,8.16,14.8);
 box(g,ashlar,-29.25,5.08,31.2,21.6,10.11,2.23);
 box(g,coping,-29.25,10.54,31.2,21.6,.71,2.23);
 box(arcade,'#294050',-.43,4.01,-6.54,10.47,7.82,.41);
 box(arcade,'#a37752',0,9.38,-10.24,13.85,2.69,22.58);
 box(arcade,coping,0,10.72,-10.24,14.03,.36,22.58);
 box(arcade,'#463732',0,7.99,-2.7,13.86,.16,7.56);
 box(arcade,'#6f574a',-.22,.247,-2.92,11.6,.04,6.98);
 for(const s of [-1,1]){
   box(arcade,'#856246',s*5.88,4.08,-3,1.59,8.05,7.98);
   box(arcade,ochreStone,s*5.88,4.14,1.11,1.68,7.98,.33);
   box(arcade,ashlar,s*5.88,.52,1.11,1.95,.67,.63);
   box(arcade,'#111d27',s*2.31,3.52,-6.22,4.55,6.63,.22);
   box(arcade,'#365866',s*2.31,4.27,-6.08,3.67,4.77,.12);
   box(arcade,'#edbe73',s*2.31,5.44,-6.002,3.65,1.13,.045);
   for(const y of [1.95,3.3,4.56])box(arcade,'#ab7445',s*2.31,y,-6.01,3.65,.11,.06);
   box(arcade,'#233f4a',s*2.31,3.42,-5.97,.12,6.25,.13);
   box(arcade,ivory,s*2.31,7.86,-1.42,2.72,.08,.33);
   box(arcade,honey,s*4.99,4.23,.56,.11,6.26,.12)
 }
 for(let row=0;row<4;row++){
   for(let j=0;j<6;j++){
     const l=Math.max(-6.92,-7+2.82*j-(row%2)*1.45),r=Math.min(6.92,-4.18+2.82*j-(row%2)*1.45);
     if(r>l)box(arcade,[ashlar,'#c99f7d','#af8665'][(row+j)%3],(l+r)/2,8.34+row*.61,1.09,r-l,.58,.21)
   }
 }
 // One combined locator above a common opening. Draw the shopping bag
 // and restroom pictograms in geometry so they don't depend on a font.
 const sign=group(arcade,0,7.36,1.28);
 box(sign,'#124453',0,0,0,9.94,2.26,.39);
 for(const d of [-1,1])box(sign,sill,0,1.12*d,.09,10.11,.106,.42);
 box(sign,sill,-.55,0,.23,.078,1.47,.09);
 box(sign,ivory,-2.64,-.21,.267,1.37,.96,.14);
 torus(sign,ivory,-2.64,.22,.28,.39,.095,12,4);
 for(const x of [.97,2.95]){
   ball(sign,ivory,x,.59,.28,.234,.234,.105,8);
   box(sign,ivory,x,.02,.28,.51,.67,.13);
   for(const s of [-1,1]){
     beam(sign,ivory,x+.17*s,.28,.28,x+.43*s,-.24,.28,.084,6);
     box(sign,ivory,x+.145*s,-.53,.28,.18,.54,.12)
   }
 }
 tri(ivory,[2.95,.28,.38],[2.44,-.4,.38],[3.46,-.4,.38]);flush(sign);
 // Single recessed picture window and its planted sill. The white lip
 // above projects forward of the glass and wraps into the curved flank.
 // Back the pane with a thin reveal, not a separate roof block.
 box(arcade,'#d3af8b',.08,15.29,-.46,13.3,8.78,.57);
 // Close the return with the same recessed glass band as the main hall.
 box(g,'#b89166',-29.24,15.19,30.11,21.45,8.65,.59);
 box(g,'#1c4e70',-29.24,15.64,30.43,21.45,7.14,.11);
 for(let j=0;j<6;j++){
   const x=-38.12+j*3.52;
   box(g,j%2?'#246385':'#2d6e91',x,15.66,30.51,3.42,6.45,.095);
   box(g,'#91b8c2',x-1.72,15.65,30.57,.12,6.62,.1)
 }
 box(g,sill,-29.24,12.23,30.57,21.45,.21,.17);
 box(g,'#cbb295',-29.25,11.34,31.42,20.56,.93,1.54);
 for(let i=0;i<12;i++)ball(g,i%3?fern:grass,-38.62+i*1.7,11.89,31.43,1.18,.62+.21*cos(i),.71,6);
 box(arcade,'#183b49',.08,15.57,-.19,12.66,7.67,.32);
 box(arcade,'#33788c',.08,15.55,.034,12.11,7.08,.18);
 quad('#5899a5',[-5.97,12.02,.14],[6.12,12.02,.14],[6.12,14.99,.14],[-5.97,13.64,.14]);
 for(const x of [-3.42,1.28,2.44])quad('#75b1ba',[x-.3,13.26,.16],[x+.19,13.26,.16],[x+2.18,19.02,.16],[x+1.69,19.02,.16]);
 flush(arcade);
 for(const s of [-1,1]){
   box(arcade,sill,.08,15.56+s*3.64,.23,12.47,.21,.38);
   box(arcade,sill,.08+6.17*s,15.56,.23,.21,7.39,.39)
 }
 box(arcade,'#ad8364',.03,11.25,.71,13.56,.68,1.91);
 for(let i=0;i<11;i++){
   const size=.53+.23*sin(i*3.91);
   ball(arcade,[grass,fern,'#95a84a'][i%3],i*1.17-5.81,11.79,.82,.81,size+.24,.72,6)
 }
 // A ruled return follows the exact flared hull seam. The top stays
 // flush with the hall canopy; its narrow underside shades the window.
 const lip=[[5.84,4.8,4.97],[5.12,7.08,4.73],[4.31,11.6,4.35],
   [4.12,12.85,4.1],[3.82,15.63,3.77],[3.43,17.52,3.25],
   [2.81,18.49,2.87],[1.92,19.24,2.52],[.66,19.54,2.38]];
 const flank=([x,y,z])=>[x+.67,y,z+1.3];
 const underside=([x,y,z])=>[x,y,-.41];
 const seam=([x,y,z])=>[5.95-1.71*Math.min(1,(y-4.8)/12),y,z+1.39];
 for(let i=1;i<lip.length;i++){
   const a=lip[i-1],b=lip[i];
   quad('#e5dfd5',a,b,underside(b),underside(a));
   quad(screen,a,b,flank(b),flank(a));
   quad(screen,flank(a),flank(b),seam(b),seam(a));
 }
 // The inside corner is solid, with no exposed upper plating.
 const tip=lip.at(-1),tuck=[4,19.54,2.38];
 quad(screen,tip,tuck,seam(tip),flank(tip));
 flush(arcade);
 // Short sandstone reveal tucked behind the left pier, outside the stair.
 box(entry,'#a8754c',-8.43,5.64,-2.16,2.4,11.18,.7);
 // Finish the west end of the waterfall against the outside of the portal,
 // keeping both moving lanes and the open stair fully clear.
 parapet(-23.5,50.47,-15,56.54,9.17,1.34);
 parapet(-15,56.54,-6.18,59.81,9.12,1.38);
 bluff(outcrop,[[-22.62,53.4,3.12,13.24,2.34],[-17.54,55.57,4.24,13.94,3.33],
   [-12.78,57.81,3.97,11.48,3.49],[-9,59.37,3.8,11.67,3.11]]);
 grove(-17.2,52.86,2.33,1.3,8.51);
 grove(-12.6,54.08,3.6,1.3,0);
 palm(g,-18.8,54.86,14.2);
 // Closed hall threshold. Only this short section is cordoned off.
 for(let i=-1;i<=1;i++){
   const x=-55+4.35*i;
   cyl(g,bronze,x,11.74,27.6,.084,.11,1.61,7);
   cyl(g,bronze,x,11.02,27.6,.34,.46,.15,7);
   ball(g,honey,x,12.62,27.6,.17,.2,.18,6);
   if(i<1)for(const d of [0,1])beam(g,ruby,x+d*4.35,12.37,27.6,x+2.18,11.94,27.6,.104,5)
 }
 // A pair of compact planters below the balustrade, outside both routes.
 for(const x of [-65.64,-45.04]){
   box(g,'#b67746',x,11.4,46.54,6.74,.96,2.39);
   for(let i=-1;i<=1;i++)ball(g,i===0?grass:fern,x+i*2.04,12.08,46.54,1.44,.81,1.07,6)
 }
 // Low planting beside the doors leaves a full-width walk to the lift.
 for(const x of [-68.37,-42.24]){
   const pot=group(g,x,10.9,26.41);
   cyl(pot,midStone,0,.62,0,1.36,.96,1.24,8);
   cyl(pot,limestone,0,1.24,0,1.42,1.38,.22,8);
   for(let j=0;j<6;j++){
     const a=j*2.4;
     const leaf=ball(pot,j%2?fern:grass,cos(a)*.66,1.94+.28*(j%3),sin(a)*.66,.53,1.32,.54,5);
     leaf.rotation.z=-.51*cos(a);leaf.rotation.x=.51*sin(a)
   }
 }
 // Glass side-doors, the lower gate and the deck bridge all have distinct openings.
 const guard=(x,z,u,v,h)=>{
   const width=Math.hypot(u-x,v-z),n=Math.ceil(width/3.5);
   beam(g,rail,x,h+1.55,z,u,h+1.55,v,.13,5);
   beam(g,white,x,h+.55,z,u,h+.55,v,.078,4);
   for(let i=0;i<=n;i++){
     const px=x+(u-x)*i/n,pz=z+(v-z)*i/n;
     box(g,rail,px,h+.82,pz,.15,1.64,.15);
     if(i%2===0)box(g,white,px,h+1.63,pz,.32,.24,.32)
   }
 };
 guard(-70.58,49,-40,49,10.9);
 guard(-70.58,48.99,-70.58,43.52,10.9);
 guard(-70.58,37.53,-70.58,23,10.9);
 guard(-40,32.78,-40,33.5,10.9);
 box(g,'#cfa778',-74,29.17,26.79,6.3,.66,21.18);
 // End the guard rails at the actual opening in the curved deck rail.
 for(const [x,i] of [[-77,end-3],[-71,end-1]]){
   const [X,Y,Z]=vertex(i,31.4,-.6);
   guard(x,21.94,x,37.46,29.5);
   beam(g,rail,x,31.05,21.94,X,Y,Z,.15,5)
 }
 for(const x of [-8.6,8.6]){
   // Sandstone pylons, tapered shoulders and inlaid light glyphs.
   box(entry,'#a8754c',x,9.73,0,3.24,19.3,3.72);
   box(entry,midStone,x,.85,0,4.2,1.68,4.49);
   box(entry,bronze,x*1.192,9.85,0,.2,15.89,2.6);
   for(let j=0;j<4;j++){
     const y=4.22+j*3.51;
     box(entry,ivory,x*1.214,y,0,.16,.99,.99).rotation.x=PI/4
   }
   box(entry,limestone,x,.56,2.23,4.07,.27,.13);
   box(entry,'#735343',x,5.9,1.86,2.49,7.78,.21);
   for(let j=0;j<3;j++)box(entry,j===1?bronze:ochreStone,x,19.03+j*.73,0,3.64-.68*j,.83,3.99-.79*j);
   for(const s of [-1,1]){
     beam(entry,ochreStone,x+s*1.57,1,1.9,x+s*1.07,18.71,1.9,.24,5);
     beam(entry,midStone,x+s*.96,1.63,2.14,x+s*.38,7.76,2.14,.42,5)
   }
   for(let i=0;i<5;i++){
     const y=11.53+i*1.42;
     for(const s of [-1,1]){
       beam(entry,i%2?ivory:lit,x+.48*s,y,1.93,x,y+.52,1.93,.13,4);
       if(i%2===0)beam(entry,lit,x+.48*s,y,1.93,x,y-.52,1.93,.13,4)
     }
   }
 }
 for(let i=0;i<18;i++){
   const p=(j,t,z)=>{const x=(j-9)*.82;return [x,9.36+t+1.74*(1-x*x/54.5),z]};
   quad(i%2?'#b67949':'#c39061',p(i,0,1.61),p(i+1,0,1.61),p(i+1,3.7,1.61),p(i,3.7,1.61));
   quad(ochreStone,p(i,0,-1.5),p(i+1,0,-1.5),p(i+1,0,1.61),p(i,0,1.61));
   beam(entry,ivory,...p(i,.08,1.65),...p(i+1,.08,1.65),.13,5);
   beam(entry,bronze,...p(i,3.72,1.51),...p(i+1,3.72,1.51),.26,5)
 }
 flush(entry);
 for(let j=-4;j<=4;j++){
   const x=j*1.37,y=12.96-x*x*.032;
   box(entry,j===0?lit:'#e9a449',x,y,1.72,.96,.96,.28).rotation.z=PI/4;
   for(const d of [-1,1])box(entry,ivory,x,y+d*.97,1.74,1.17,.12,.2)
 }
 for(const x of [-3.21,3.21])beam(entry,ochreStone,x,13.45,0,x*1.17,18.58,0,.58,6);
 torus(entry,midStone,0,18.45,0,3.79,.52,28,6);
 torus(entry,ivory,0,18.45,.41,3.83,.12,28,4);
 torus(entry,ochreStone,0,18.45,0,2.14,.37,24,6);
 for(let j=0;j<4;j++){
   const a=j*PI/2+PI/4;
   beam(entry,bronze,2*cos(a),18.45+2*sin(a),0,3.76*cos(a),18.45+3.76*sin(a),0,.23,5)
 }
 ball(entry,lit,0,18.45,0,1.85,1.85,1.52,12);
 ball(entry,ivory,0,18.45,1.15,.85,.85,.52,8);
 // The exterior lift is diagrammatic. Its landings match both the deck
 // and the upper plaza. Only the car moves, all rails are statically batched.
 const lift=group(g,-74,0,40.52);lift.name='lift';
 // The back wall stops at the deck threshold.
 box(lift,'#396782',0,14.61,-3.19,6.94,29.22,.31);
 for(const s of [-1,1]){
   for(const d of [-1,1])box(lift,'#ead1a5',3.43*s,16.71,2.96*d,.44,33.42,.48);
   box(lift,lit,3.42*s,16.79,3.21,.17,33.58,.19);
   // Keep the platform entrance clear on the right side of the shaft.
   if(s<0)box(lift,rail,-3.24,16.55,0,.21,33.11,.26);
   else {
     box(lift,rail,3.24,5.2,0,.21,10.4,.26);
     box(lift,rail,3.24,24.67,0,.21,17.1,.26)
   }
 }
 // Hollow shaft. A full slab here would slice through the moving cabin.
 for(const h of [.28,10.9,29.5,34.55]){
   for(const c of [-1,1]){
     box(lift,navy,3.54*c,h-.36,0,.51,.57,6.73);
     box(lift,navy,0,h-.36,3.22*c,7.48,.57,.34);
     box(lift,ivory,0,h-.08,3.24*c,7.54,.16,.38)
   }
 }
 for(const y of [6,11,16,21,26])box(lift,'#6594ab',0,y,-3.01,6.89,.21,.08);
 box(lift,white,0,34.92,0,7.88,.86,7.15);
 box(lift,navy,0,32.04,3.14,6.19,3.13,.25);
 for(let s of [-1,1]){
   const x=1.11*s;
   beam(lift,ivory,x,31.04,3.38,x,32.96,3.38,.13,4);
   for(let d of [-1,1])beam(lift,ivory,x+d*.61,31.99-.28*s,3.38,x,31.99-.97*s,3.38,.13,4)
 }
 const car=group(lift,0,2.27,0);car.name='lift-car';
 box(car,'#4da1b5',0,0,0,6.11,3.61,5.61);
 for(const s of [-1,1]){
   box(car,'#e0edf1',0,1.78*s,0,6.22,.42,5.89);
   box(car,lit,0,1.52*s,0,6.17,.15,5.8);
   box(car,'#205773',1.02*s,-.17,2.81,1.77,2.4,.15)
 }
 // The landing and deck exits face different sides of the cabin.
 for(const d of [-1,1]){
   box(car,'#194266',3.09,-.17,1.04*d,.11,2.44,1.92);
   box(car,'#194266',1.04*d,-.17,-2.82,1.92,2.44,.11)
 }
 // Dwell at the entrance, hall landing and upper deck before returning.
 const stops=[[0,.28],[2,.28],[5,10.9],[7,10.9],[11,29.5],[13,29.5],[17,10.9],[19,10.9],[22,.28]];
 animate(car,t=>{
   const clock=t%22;
   for(let i=1;i<stops.length;i++){
     const [b,to]=stops[i];
     if(clock>b)continue;
     const [a,from]=stops[i-1],f=(clock-a)/(b-a);
     car.position.y=1.99+from+(to-from)*f*f*(3-2*f);
     break
   }
 });

};
