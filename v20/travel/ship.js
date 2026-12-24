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
   for(let j=1;j<levels.length;j++){
     const [a,s]=levels[j-1],[b,t,col]=levels[j];
     let c=col===blue?glaze[(i+Math.floor(i/7)*2+j)%glaze.length]:col;
     quad(c,vertex(i,a,s),vertex(i+1,a,s),vertex(i+1,b,t),vertex(i,b,t));
   }
   for(let [a,b] of [[12.89,18.3],[21.04,26.23]]){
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
   if(i%2===0&&v[0]<72){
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
   beam(g,white,...vertex(i,31.4,-.6),...vertex(i+1,31.4,-.6),.145,5);
   if(i%2===0)beam(g,'#e7eeed',...vertex(i,29.9,-.6),...vertex(i,31.4,-.6),.13,4)
 }
 flush(g);
 // Teak and pale edging. The left side of the deck carries a row of
 // arched white shell roofs behind the boarding platform.
 // Deck markings and a short promenade with striped loungers.
 for(let d of [-1,1])for(let j=0;j<4;j++){
   const x=-16+j*12,z=-10+d*8.83,bed=group(g,x,29.56+max(0,pow(max(0,(x-8)/86),3.4))*9,z);
   bed.rotation.y=.25;
   for(let sign of [-1,1]){
     box(bed,'#aa7351',sign*1.77,.29,0,2.86,.59,6.22);
     box(bed,white,sign*1.77,.73,0,2.64,.41,5.9);
     box(bed,sign===1?'#1eaeb0':'#fa7d5e',sign*1.77,1.02,1.11*d,2.61,.21,.98);
     box(bed,'#fbf1cb',sign*1.77,1.19,-2*d,2.3,.66,1.37)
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
 for(let d of [-1,1]){
   
   for(let j=0;j<6;j++){
     const x=-20+j*11,z=-8+d*17.2,base=deck(x,z,0)[1];
     const edge=(a,h)=>[x+3.76*cos(a),base+h,z+3.76*sin(a)];
     const tint=j%3===0?'#ff8056':'#24b8ae';
     for(let n=0;n<10;n++){
      const a=n*PI/5,b=(n+1)*PI/5,col=n%2?tint:'#fff4d7';
      tri(col,[x,base+5.59,z],edge(b,4),edge(a,4));
      quad(col,edge(a,4),edge(b,4),edge(b,3.75),edge(a,3.75));
     }
     cyl(g,'#b48351',x,base+2.76,z,.22,.19,5.5,5);
     cyl(g,white,x,base+.94,z,1.4,1.14,1.96,8)
   }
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
 // The public entrance is its own site on the upper square.
};
