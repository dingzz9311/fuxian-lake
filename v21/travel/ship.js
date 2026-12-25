// The plaza, water curtain, reflecting pool and hull share one batched shader.
// Local coordinates remain registered when the whole ship is rotated or scaled.
window.ShipSurface={
 axis:Math.atan2(699-491-87*1.46,879-731-38*1.46),
 shade:`
 if(vKind>14.5&&vKind<18.5){
   float t=summerTime;
   if(vKind<15.5){
     // An accelerating curtain. Its final quarter sweeps out over the rock apron.
     float h=clamp(vLocal.y/10.9,0.,1.);
     float flight=sqrt(1.03-h)+max(0.,48.-vLocal.z)*.128;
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
     float apron=43.68-vLocal.z;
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
   }else if(vKind>17.5){
     // Polished plaza pavers catch the moving wash of light from the stage.
     vec2 p=vLocal.xz-vec2(17.,34.);
     vec2 seam=abs(fract(p*vec2(.241,.4))-.5);
     float joint=smoothstep(.459,.497,max(seam.x,seam.y));
     outgoingLight*=1.-.17*joint;
     float splash=exp(-.198*abs(10.-p.y))*(1.-smoothstep(15.,20.,abs(p.x)));
     outgoingLight+=vec3(.013,.123,.18)*splash*(.88+.12*cos(p.x*3.+t*1.62));
     if(dusk>.01){
       float warm=exp(-.16*abs(p.x+38.));
       vec3 flood=mix(vec3(.18,.09,.017),vec3(.019,.089,.18),.5+.5*cos(t*.51+p.x*.13));
       float glint=sin(p.x*.35+t*.37)*.5+.5;
       float wash=exp(-.34*abs(p.y-8.9))*(1.-smoothstep(15.,20.,abs(p.x)));
       float broken=.76+.12*sin(p.x*3.+1.53*t+sin(p.y*16.))+.12*cos(p.y*42.+t);
       outgoingLight+=dusk*(flood*splash*.24+vec3(.27,.096,.017)*warm
         +vec3(.63,.24,.032)*wash*broken*(.72+.28*glint));
     }
   }else if(dusk>.01){
     // Night projection on the curved white bow. Fade before the prow.
     vec2 q=vec2((vLocal.x-30.)*.040,(vLocal.y-18.)*.084);
     float band=1.-smoothstep(1.01,1.61,abs(q.x));
     float rim=smoothstep(.69,1.19,abs(q.y));
     float curl=sin(q.x*3.85+t*.83)*.28+.17*sin(q.x*6.-t*.74);
     float trace=abs(q.y-curl);
     float streak=pow(.5+.5*sin(31.*q.y-18.*curl+t*.97),4.)*exp(-3.27*trace);
     vec3 gauze=.5+.48*cos(q.x*2.4+q.y*2.9+t*.91+vec3(.41,2.66,4.3));
     vec3 glow=vec3(.23,.13,.56)+gauze*vec3(.44,.37,.59)+streak*vec3(.67,.84,.94);
     outgoingLight=mix(vec3(.14,.21,.39)+vec3(.21,.073,.0)*rim,glow,band*(1.-rim));
   }
 }`};

/* The four emblems of Xianhu Wonder World. Local +z is the lake side.
   Deck profile is procedural. Glass, ribs, chine, canopy and keel all follow
   the same closed frames, so the silhouette also reads from the hillside. */
window.buildShip=function buildShip(K){
 const {T,g,box,cyl,ball,beam,mesh,group,animate}=K;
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
 const full=g.name!=='resort';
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
   return [x+s*(b-lo)-trim*(a*17-lo*3.5),y+(9*a+.45*lo)*y/30,-9+(z+9)*(1+(s-3.75*trim)/31.9)]
 }
 function glide(i,t,y,s){
   const a=vertex(i,y,s),b=vertex(i+1,y,s);return a.map((v,j)=>v+(b[j]-v)*t)
 }
 const levels=[[0,-.2],[.85,-.2,navy],[3.6,0,'#da2730'],[4,.15,red],[4.45,.25,navy],[5,.12,ivory],[11.6,0,white],[11.9,.17,honey],[12.55,.17,white],[12.85,0,navy],[18.32,0,blue],[18.7,.29,navy],[19.55,.42,white],[20.7,.36,ivory],[21,.08,navy],[26.25,0,blue],[26.7,.48,navy],[28.15,.55,white],[28.59,.56,red],[29.6,.4,white],[30,.12,ivory],[30,-1.1,white],[29.5,-1.1,'#8aacae']];
 const glaze=['#055386','#08518d','#156a9e','#1586ad','#299dbd','#005687','#094d81','#1374a6','#105788','#096198'];
 for(let i=0;i<frames.length;i++){
   let v=vertex(i,0,0);
   const prow=v[0]>-6&&i<=end+33;
   // Wrap the projection skin around the actual ship, clear of the painted lower hull.
   if(prow){
     const edge=[[0,-.18],[.95,-.17,navy],[5.9,.03,ruby],[6.63,.14,navy],[7,.2,'#b6bbc3'],[28.66,.53,'#f2e8d7'],[29.25,.63,white],[30,.17,'#e4edec'],[30,-1.1,white],[29.5,-1.1,'#8aacae']];
     for(let j=1;j<edge.length;j++){
       const [a,s]=edge[j-1],[b,t,c]=edge[j];
       quad(c,vertex(i,a,s),vertex(i+1,a,s),vertex(i+1,b,t),vertex(i,b,t))
     }
   }else for(let j=1;j<levels.length;j++){
     const [a,s]=levels[j-1],[b,t,col]=levels[j];
     let c=col===blue?glaze[(i+Math.floor(i/7)*2+j)%glaze.length]:col;
     quad(c,vertex(i,a,s),vertex(i+1,a,s),vertex(i+1,b,t),vertex(i,b,t));
   }
   if(!prow)for(let [a,b] of [[12.89,18.3],[21.04,26.23]]){
     quad('#8ad4e3',glide(i,0,a,.18),glide(i,.065,a,.18),glide(i,.065,b,.18),glide(i,0,b,.18));
     if(i%8<3){
       quad('#56bad6',glide(i,.45,a+.41,.22),glide(i,.82,a+.41,.22),glide(i,.31,b-.4,.22),glide(i,0,b-.4,.22))
     }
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
   if(!prow&&i%2===0&&v[0]<72){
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
   beam(g,white,...vertex(i,31.4,-.6),...vertex(i+1,31.4,-.6),.145,5);
   if(i%2===0)beam(g,'#e7eeed',...vertex(i,29.9,-.6),...vertex(i,31.4,-.6),.13,4)
 }
 flush(g);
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
 // Glazed entrance on the long face.
 box(g,ink,-50,5.5,21.6,30,10.5,4.2);
 box(g,'#2d89ae',-50,5.2,23.8,28,8.9,.2);
 for(let i=0;i<=8;i++)box(g,ivory,-64+i*3.5,5.2,24,.34,9,.44);
 box(g,white,-50,10.4,24.3,34,1,6.3);
 box(g,red,-50,10.51,27.52,32,.44,.24);
 // Ferris wheel. A separate carrier for each cabin keeps its floor level.
 const w=group(g,-46,74,-6),rot=group(w),R=39.18,N=36;rot.name='prism';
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
 const torre=group(g,87,0,38);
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
 function mesa(p,x,z,w,h,d,seed){
   // Each stratum shares the eroded outline above and below it.
   const rim=(k,i)=>{
     const j=i%8,a=TAU*j/8,q=1-.21*k/7+.057*sin(k*6.8+j+seed)+.039*cos(5*k+seed);
     return [x+w*q*cos(a),h*(k/7+.023*sin(2*j+seed)-.016),z+d*q*sin(a)]
   };
   for(let i=0;i<8;i++){
     for(let k=0;k<7;k++)quad(stone[(k+seed)%6],rim(k,i),rim(k+1,i),rim(k+1,i+1),rim(k,i+1));
     tri(stone[2],[x,h,z],rim(7,i+1),rim(7,i))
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
 box(torre,paving,0,.12,18.4,24,.25,21.6);
 box(torre,coal,0,.42,18.46,9.25,.62,16.32);
 box(torre,'#226077',0,.76,18.41,8.6,.1,15.4);
 box(torre,coping,0,.73,26.36,9.25,.43,.58);
 for(const s of [-1,1]){
   box(torre,coping,s*4.52,.73,18.27,.45,.43,16);
   for(let j=0;j<3;j++){
     const z=11.34+j*6.66,x=s*5.67;
     cyl(torre,midStone,x,.81,z,1.09,1.23,1.33,6);
     cyl(torre,coal,x,2.76,z,.62,.79,3.39,6);
     cyl(torre,coping,x,4.49,z,1.12,.85,.65,6);
     cyl(torre,ivory,x,5.21,z,.53,.53,.86,6);
     cyl(torre,bronze,x,5.95,z,.25,1.02,.73,6);
     cyl(torre,'#196072',s*3.1,1.06,z,.83,.41,.57,8);
     cyl(torre,lit,s*3.1,1.38,z,.78,.81,.08,8);
     // Low planted coping and the sculpted capitals on the light posts.
     const border=s*7.6;
     box(torre,midStone,border,.58,z,1.87,.78,5.96);
     for(let k=0;k<5;k++)ball(torre,k%2?fern:grass,border,1.13,z+1.14*(k-2),.85,.42+.13*cos(k*3),.84,5);
     cyl(torre,midStone,x,6.52,z,.61,.84,.51,6);
     ball(torre,bronze,x,7.04,z,.62,.56,.58,6);
     beam(torre,midStone,x,7.31,z,x-s*.73,7.67,z+.29,.23,5);
     for(const radius of [1.12,1.38])torus(torre,'#85c3bf',s*3.1,.836,z,radius,.028,16,3).rotation.x=PI/2;
     if(j===2)continue;
     box(torre,fern,x,2.83,z+3.26,2.46,5.4,4.88);
     box(torre,grass,x,5.48,z+3.26,2.33,.38,4.56);
     palm(torre,s*6.3,z+2.97,10.57+1.16*j);
     mesa(torre,12.84*s,z+3.72,2.39,9.43-1.3*j,4.7,j+3)
   }
 }
 flush(torre);

 // Faceted rock wings, strip lighting and the stage over a curved spillway.
 // The cascade turns out into the trough at ground level.
 box(g,'#d0bfae',.15,.11,32.91,159.7,.23,27.81);
 for(const s of [-1,1]){
   for(let j=-2;j<=2;j++){
     const x=17+j*20;
     box(g,ivory,x,.253,34+s*6.14,15,.04,.12);
     box(g,'#96897c',x,.254,34+s*6.52,19.51,.04,.22);
     box(g,ivory,x-7.5,.255,34+s*4.45,.12,.04,3.4)
   }
   for(let j=0;j<2;j++)mesa(g,17+s*(20.29+5*j),48.17,4.05,15.41-5.92*j+(s+1)*1.35,4.35,j+2);
   palm(g,17+s*30,45,10.89)
 }
 box(g,'#726561',20,.24,34,80,.05,.42);
 box(g,ivory,20,.28,34,79,.05,.12);
 box(g,'#744739',17,5.42,49.82,36.7,10.9,3.38);
 // On approach from the hotel, the landward side is a planted stone wall.
 box(g,ochreStone,17,10.48,51.52,35.86,.59,.57);
 box(g,bronze,17,.62,51.81,35.07,1.19,1.82);
 for(let j=-3;j<=3;j++){
   const x=17+j*4.93;
   box(g,'#c18460',x,5.52,51.52,4.58,9.82,.37);
   box(g,ivory,x,9.92,51.77,3.99,.14,.18);
   box(g,fern,x,1.87,51.96,5.06,1.81,1.43);
   ball(g,grass,x,2.53,51.85,2.58,1.03,.87,5);
   for(const d of [-1,1])beam(g,coping,x,4.72,51.81,x+d*1.79,7.68,51.81,.22,4);
 }
 palm(g,5.47,52.91,11.66);
 palm(g,29.86,52.43,9.11);
 box(g,'#615044',17,.25,42.38,34.3,.075,.45);
 box(g,coping,17,.282,42.07,34.3,.082,.21);
 for(let j=-4;j<=4;j++)box(g,bronze,17+j*3.72,.325,42.06,.045,.013,.21);
 const profile=[[.28,42.55],[.28,43.64],[.36,44.89],[.67,46.01],[1.2,46.82],[2.21,47.45],[3.82,47.74],[7.12,47.93],[10.9,48]];
 for(let i=1;i<profile.length;i++){
   const point=(x,j)=>[x,...profile[j]];
   quad('#badcdf',point(-.58,i-1),point(-.58,i),point(34.58,i),point(34.58,i-1))
 }
 flush(g);
 box(g,ivory,17,10.97,47.97,35.51,.24,.36);
 box(g,midStone,17,11.44,49.23,35.9,.69,3.49);
 box(g,bronze,17,12.4,49.79,34.5,1.53,1.32);
 for(const s of [-1,1]){
   for(let j=0;j<=5;j++){
     const x=17+s*(2.3+j*2.67);
     box(g,ochreStone,x,12.92,49.13,.58,2.67,.86);
     box(g,limestone,x,14.24,49.13,.83,.26,1.07);
     if(j%2===1)continue;
     cyl(g,bronze,x,14.59,49.13,.84,.48,.48,7);
     ball(g,honey,x,15.21,49.13,.55,.75,.55,6)
   }
   for(let j=s===1?1:0;j<=3;j++){
     const x=17+s*j*.77;
     beam(g,'#d79944',17,13.3,49.13,x,16.72-.12*j,49.13,.38,5)
   }
 }
 for(let i=0;i<4;i++){
   const a=17+i*1.26-2.52,b=a+1.26;
   beam(g,ivory,a,16.7-.15*Math.abs(a-17),49,b,16.7-.15*Math.abs(b-17),49,.11,5)
 }
 // Planting and benches against the inner face of the screen.
 for(let i=0;i<3;i++){
   const x=15+i*10;
   box(g,'#856955',x,.83,21.91,6.66,.51,1.44);
   for(const d of [-1,1])box(g,'#745046',x+2.64*d,.49,21.92,.49,.84,1.41)
 }
 for(const s of [-1,1]){
   const x=17+24*s;
   box(g,'#906346',x,.65,23.99,6.69,.89,3.51);
   box(g,fern,x,1.47,23.99,6.57,1.08,3.35);
   palm(g,x,23.84,8.74)
 }

 // The photograph shows paired escalators to the left of the ordinary steps.
 // The return flight and exterior lift are schematic connections to deck level.
 const entry=group(g,-22,0,35);entry.rotation.y=PI/2;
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
 box(entry,'#af6c49',0,5.31,-20,17.7,10.55,5);
 box(entry,coping,0,10.62,-20,18.2,.56,5);
 box(entry,'#875d4a',.36,5.19,-33,15.3,10.4,21);
 // A second flight and bridge return across the facade to deck level.
 for(const x of [-4.26,-1.55])flight(x,10.9,-22.5,20.9,18.66,38,2.54,true);
 flight(3.6,10.9,-22.5,20.9,18.66,38,7.3,false);
 box(entry,'#a47855',0,18.98,-45.76,16.14,19.65,4.89);
 box(entry,coping,1,29.07,-45.76,18.14,.94,5.44);
 // Both the stairs and lift open into the same guarded walk.
 box(entry,white,.24,29.07,-49.59,13.11,.94,2.58);
 box(entry,white,10.22,29.1,-51.61,13.11,.91,6.31);
 box(entry,rail,-6.32,30.69,-48.89,.14,.22,6.94);
 for(let j=0;j<4;j++)box(entry,rail,-6.32,30,-51.69+1.81*j,.17,1.59,.14);
 for(const d of [-1,1]){
   const z=-51.61+d*3.06;
   box(entry,rail,11.66,30.69,z,9.91,.22,.17);
   for(let j=0;j<5;j++)box(entry,rail,6.94+j*2.39,30,z,.14,1.59,.14)
 }
 const trunk=group(g,-55,0,43.37);
 box(trunk,'#9a6647',0,4.99,0,26,9.92,1.28);
 for(let i=-3;i<=3;i++){
   const x=i*3.6,y=17-i*2.64;
   box(trunk,'#916344',x,5.21,.85,3.11,8.89,.52);
   box(trunk,bronze,x,4.15,1.2,2.72,6.43,.52);
   box(trunk,'#25536a',x,4.28,1.53,2.42,6.06,.22);
   box(trunk,ivory,x,7.79,1.82,2.74,.27,.52);
   box(trunk,fern,x,1.27,1.9,3.69,2.47,1.83);
   box(trunk,grass,x,2.62,1.85,3.58,.47,1.76);
   if(i===3)continue;
   box(trunk,'#b07751',x,(y+9)*.5,0,3.61,y-9,.68);
   box(trunk,coping,x,y,.39,3.81,.49,.83);
   box(trunk,fern,x,y+.6,.31,3.57,.96,.88);
   box(trunk,grass,x,y+1.14,.31,3.53,.24,.84);
   box(trunk,ivory,x,y-.41,.45,3.48,.15,.28);
   if(i<1){
     box(trunk,'#795744',x,(y+10.38)*.5,.44,2.77,y-11.17,.29);
     box(trunk,'#295271',x,(y+10.38)*.5,.66,2.48,y-11.45,.2);
     box(trunk,ochreStone,x,(y+10.38)*.5,.8,.22,y-11.21,.15);
   }
 }
 box(trunk,coping,0,9.98,0,26.59,.65,2.81);
 box(trunk,ivory,0,9.61,1.43,26.28,.18,.23);
 for(const x of [-7.9,7.7])for(let i=0;i<6;i++){
   const h=11.42+i*3.16;
   box(entry,i%2?midStone:ochreStone,x,h*.5,-24.52-i*3.5,.57,h,3.62)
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
 const lift=group(g,-74,0,34.52);
 box(lift,'#396782',0,16.72,-2.98,6.94,33.45,.49);
 for(const s of [-1,1]){
   for(const d of [-1,1])box(lift,'#ead1a5',3.43*s,16.71,2.96*d,.44,33.42,.48);
   box(lift,lit,3.42*s,16.79,3.21,.17,33.58,.19);
   box(lift,rail,3.19*s,16.55,0,.21,33.11,.26)
 }
 for(const y of [.09,29.2,34.11]){
   box(lift,navy,0,y+.11,0,7.5,.47,6.86);
   box(lift,ivory,0,y+.43,0,7.48,.2,6.9)
 }
 for(const y of [6,11,16,21,26])box(lift,'#6594ab',0,y,-2.66,6.89,.21,.17);
 box(lift,white,0,34.92,0,7.88,.86,7.15);
 box(lift,navy,0,32.04,3.14,6.19,3.13,.25);
 for(let s of [-1,1]){
   const x=1.11*s;
   beam(lift,ivory,x,31.04,3.38,x,32.96,3.38,.13,4);
   for(let d of [-1,1])beam(lift,ivory,x+d*.61,31.99-.28*s,3.38,x,31.99-.97*s,3.38,.13,4)
 }
 const car=group(lift,0,3.1,0);
 box(car,'#4da1b5',0,0,0,6.11,3.61,5.61);
 for(const s of [-1,1]){
   box(car,'#e0edf1',0,1.78*s,0,6.22,.42,5.89);
   box(car,lit,0,1.52*s,0,6.17,.15,5.8);
   box(car,'#205773',1.02*s,-.17,2.81,1.77,2.4,.15)
 }
 animate(car,t=>{
   // Soft stops at both platforms.
   const phase=min(1,max(0,1.55*(.5-.5*cos(t*.39))-.275));
   car.position.y=3.12+28.86*phase*phase*(3-2*phase)
 });

};
