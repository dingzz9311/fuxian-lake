(()=>{
'use strict';
window.buildCoast=function buildCoast(id,K){
 const {T,g,mesh,box,cyl,ball,beam,group}=K;
 const {PI,cos,sin,hypot}=Math;
 const W='#fffef1',ivory='#ffecc4',stone='#efc4a3',clay='#df9465',tile='#cd6e4e',red='#d52e42',coral='#fc7f50',peach='#ffb079',pink='#ed7998',amber='#feb33c',honey='#ffd96a',green='#359564',leaf='#a5cc55',palm='#117469',wood='#865450',slate='#5b7195',roof='#394e72',metal='#9bb9c9',dark='#1b3856',glass='#4384a4',aqua='#59cdd2',pool='#34bace',foam='#d6f3f0',blue='#377fcf';
 // Batch the panel work by pigment. All facets have independent normals.
 const bins=new Map();
 function panel(color,...p){
  let a=bins.get(color);if(!a){a=[];bins.set(color,a)}
  for(let i=2;i<p.length;i++)a.push(...p[0],...p[i-1],...p[i]);
 }
 // All miniatures have a bottom at ground level. Uplifted natural edges, no display plinths.
 let seed=83+id.charCodeAt(0)*83;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choose=a=>a[Math.floor(r()*a.length)];
 const B=(s,x,y,z,w,h,d)=>box(g,s,x,y,z,w,h,d);
 const C=(s,x,y,z,a,b,h,n=8)=>cyl(g,s,x,y,z,a,b,h,n);
 const A=(s,p,q,d,n=5)=>beam(g,s,...p,...q,d,n);
 const rock=(s,x,y,z,a,b=a,d=a)=>{
   let m=mesh(g,s,new T.IcosahedronGeometry(1,0),x,Math.max(y,.86*b),z);
   m.scale.set(a,b,d);m.rotation.y=x*.71;return m
 };
 function land(x,z,a,d,h=1.32,colors=['#9fce59','#8bc658','#aed464'],y=0){
  const n=28;
  function p(i,k){let t=(i%n)*PI*2/n,v=k*(1+.063*sin(7*t)+.058*cos(3*t));return[x+a*v*cos(t),y+(k>.9?.08:h),z+d*v*sin(t)]}
  for(let i=0;i<n;i++){
   let q=p(i,.76),u=p(i+1,.76);
   panel(colors[0],[x,y+h,z],q,u);
   panel(choose(colors),q,p(i,1),p(i+1,1),u)
  }
 }
 function grove(...args){
  for(let j=0;j<args.length;j+=4){
   let [x,y,z,s]=args.slice(j,j+4);
   rock(palm,x,y,z,s,s*.77,s*.93);
   for(let i=0;i<5;i++){
    let a=i*2*PI/5,t=s*(.48+.16*r());
    rock(i===3?leaf:choose([green,green,leaf,palm]),x+s*cos(a)*.51,y+.43*s,z+s*sin(a)*.51,t,t*(.91+r()*.41),t)
   }
  }
 }
 function reed(x,z,h){C(wood,x,h*.3,z,.28,.4,h*.57,5);C(palm,x,h*.52,z,h*.1,h*.19,h*.42,6);C(green,x,h*.77,z,.18,h*.16,h*.51,6)}
 function sunshade(x,z,h,c){
  C(wood,x,h*.47,z,.19,.23,h*.94,6);
  const pt=(k,t)=>[x+h*t*.53*cos(PI*k/5),1+h*(1-t*.28),z+h*t*.53*sin(PI*k/5)];
  for(let j=0;j<10;j++){
   let col=j%2===1?c:W;
   panel(col,[x,h+1,z],pt(j,1),pt(j+1,1));
   let a=pt(j,1),b=pt(j+1,1);
   panel(col,a,[a[0],a[1]-.72,a[2]],[b[0],b[1]-.72,b[2]],b)
  }
  C(amber,x,h+1,z,.28,.4,.65,6)
 }
 function palmTree(x,z,h,dir){
   const y=h*.77,a=x+dir*h*.16;
   const trunk=u=>[x+dir*h*(u*.03+.13*u*u),.6+(y-.6)*u,z];
   for(let j=0;j<6;j++){
    A(j%2?'#a9794a':'#af7958',trunk(j/6),trunk((j+1)/6),h*(.033-.002*j),6)
   }
   for(let i=0;i<13;i++){
    let t=i*2.4,b=.27+.114*Math.sin(i*2.73)+.03,l=.095+.089*Math.cos(i*2.19);
    const q=(k,s)=>[a+h*(b*k*cos(t)-s*sin(t)),y+h*(l*sin(PI*k*.91)-k*k*(.055+.041*sin(i))-.44*Math.abs(s)),z+h*(b*k*sin(t)+s*cos(t))];
    let colors=i%2?[palm,green]:['#81b246','#4e933b'];
    for(let d of [-1,1]){
     const c=colors[d===-1?0:1];
     let a=q(0,0),f=q(.38,.042*d),m=q(.44,0),b=q(.84,.031*d),n=q(.77,0),u=q(1.16,0);
     panel(c,a,f,m);panel(c,m,f,b,n);panel(c,n,b,u);
     panel(c,f,q(.59,.059*d),q(.49,.029*d));
     panel(c,q(.59,.035*d),q(.88,.06*d),b)
    }
   }
   for(let k=0;k<3;k++)rock(k===0?amber:'#966634',a+.5*Math.cos(k*2),y-.5,z+.41*sin(k*2),.58,.67,.61)
 }
 function pavilion(x,y,z,s,warm=false){
   const a=group(g,x,y,z);a.scale.setScalar(s);
   cyl(a,wood,0,.63,0,8,8,1.23,6);cyl(a,amber,0,2.14,0,7.18,7.18,1.79,6);
   cyl(a,ivory,0,3,0,7.56,7.56,.35,6);
   const p=(k,y,r)=>[x+r*s*cos(k*PI/3),y*s+a.position.y,z+r*s*sin(k*PI/3)];
   for(let k=0;k<6;k++){
    cyl(a,red,6*cos(k*PI/3),5.75,6*sin(k*PI/3),.49,.58,7.9,6).rotation.y=.28;
    panel(warm?'#df7733':roof,p(k,11.2,11.1),p(k+.5,9.3,8.22),p(k+.5,12,4),p(k,13.9,4.84));
    panel(warm?'#f5ab43':slate,p(k+.5,9.3,8.22),p(k+1,11.2,11.1),p(k+1,13.9,4.84),p(k+.5,12,4));
    panel(warm?'#ffb149':roof,p(k+.5,12,4),p(k,13.9,4.84),p(0,17.8,0),p(k+1,13.9,4.84));
    A(amber,p(k,11.26,11.1),p(k,13.95,4.84),.26*s);
    A(honey,p(k,13.95,4.84),p(0,17.95,0),.22*s);
    A(wood,p(k,9.95,8.56),p(k,11.2,11.1),.4*s)
   }
   cyl(a,dark,0,9.25,0,8.26,7.88,1.1,6);cyl(a,amber,0,17.92,0,.37,.71,2.35,6)
 }
 function yacht(x,y,z,s,trim=amber){
  const a=group(g,x,y,z);a.scale.setScalar(s);
  const F=(c,...v)=>panel(c,...v.map(([i,j,k])=>[x+s*i,y+s*j,z+s*k]));
  for(let j of [-1,1]){
   let h=2.63*j,k=1.86*j;
   F(dark,[-8.5,2,0],[-5,2,h],[-4,0,k],[-6,0,0]);
   F(W,[-5,2,h],[5,2,h], [4,0,k],[-4,0,k]);F(dark,[5,2,h],[8.5,2,0],[6,0,0],[4,0,k]);
   F(ivory,[-8.5,2,0],[-5,2,h],[5,2,h],[8.5,2,0]);
   F(trim,[-5,2,h],[5,2,h],[5,2.68,h],[-5,2.68,h])
  }
  box(a,glass,-1,2.99,0,6.2,1.3,2.63);box(a,W,-1,3.71,0,6.46,.25,3.26);
  cyl(a,dark,0,12.5,0,.14,.22,20.99,5);
  for(let dir of [-1,1]){
   beam(a,metal,0,21.35,0,dir*8.15,2.22,0,.094,4);
   beam(a,W,-5,2.71,dir*2.55,5,2.71,dir*2.55,.122,4);
   for(let j=-1;j<=1;j++)box(a,dark,j*1.45-1,3,dir*1.32,1.09,.59,.14)
  }
  F(red,[0,23,0],[4,22,0],[0,21,0]);
  const jib=(u,v)=>[.47+(1-v)*u*6.61,4.12+v*15.7+u*.47*(1-v),-.21-1.69*sin(u*PI)*(1-v)];
  for(let i=0;i<6;i++)F(i<3?ivory:W,jib(i/6,0),jib((i+1)/6,0),jib(0,1));
  const q=(u,v)=>[-.33-u*(1-v)*7,4.48+v*16.9+(1-v)*u,2.6*sin(PI*u)*(1-v)];
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   let k=[0,.45,.66,1];
   F(j===1?trim:i===1?ivory:W,q(i/4,k[j]),q((i+1)/4,k[j]),q((i+1)/4,k[j+1]),...(j<2?[q(i/4,k[j+1])]:[]))
  }
 }
 // Reeds and cattails stay at the waterline, away from seating and paths.
 function marsh(x,z,h){
  for(let k=0;k<8;k++){
    const t=2.4*k,X=x+cos(t)*Math.sqrt(k),Z=z+.54*sin(t)*Math.sqrt(k),H=h*(.57+.43*r());
    for(let i=0;i<5;i++){
     const a=i*1.257+t;
     panel(i%2?green:leaf,[X-.36,.32,Z],[X+.36,.32,Z+.22],[X+1.1*cos(a),H*(i%2?.64:1),Z+sin(a)])
    }
    if(k%3===0){C(palm,X,H*.59,Z,.06,.095,H*1.18,4);C(tawny,X,H*1.15,Z,.16,.17,.91,5)}
  }
 }
 function road(points,width,styles,bank=false){
  let path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),n=bank?72:32;
  let frames=[];
  for(let i=0;i<=n;i++){let t=i/n,p=path.getPoint(t),u=path.getTangent(t);frames.push([p.x,bank?Math.max(.04,p.y):p.y,p.z,u.z,-u.x])}
  const step=(i,k,d=0)=>{let [x,y,z,dx,dz]=frames[i],q=width*k*(.71+.29*i/n);return[x+dx*q,y+d,z+dz*q]};
  for(let i=0;i<n;i++){
    for(let j=0;j<styles.length;j++){
     let [color,u,v]=styles[j];panel(color,step(i,u),step(i,v),step(i+1,v),step(i+1,u))
    }
    if(bank)for(let d of [-1,1]){
      // Match the outer road edges through every bend down to the hillside.
      const a=step(i,d),b=step(i+1,d);
      panel(i%3?stone:'#deaf81',a,b,[b[0],0,b[2]],[a[0],0,a[2]]);
      if(i>=15&&i<57){
       const m=step(i,d,1.04),n=step(i+1,d,1.04);
       panel(ivory,m,n,step(i+1,d,.74),step(i,d,.74));
       if(i%3===0)A(W,a,m,.12,4);
       if(i===56)A(W,b,n,.12,4);
      }
    }
    if(i%3===1)panel(W,step(i,-.04,.18),step(i+1,-.04,.18),step(i+1,.04,.18),step(i,.04,.18))
  }
 }
 function straw(x,z,s){
   C(wood,x,s*.48,z,.17,.25,s,5);
   const pt=(r,j,y)=>[x+r*s*Math.cos(j*PI/9),y,z+r*s*Math.sin(j*PI/9)];
   for(let j=0;j<18;j++){
    const u=j%2?tawny: '#efc27e';
    panel(u,[x,1+s,z],pt(.51,j,.76*s+1),pt(.51,j+1,.76*s+1));
    panel(u,pt(.51,j,.76*s+1),pt(.51,j+1,.76*s+1),pt(.54,j+1,.76*s+.38),pt(.54,j+.41,.76*s+.05),pt(.54,j,.76*s+.36))
   }
   C(wood,x,s+1.26,z,.09,.31,.78,5)
 }
 const tawny='#d39652';
 function beach(content){
  // The shoreline undulates in a shallow arc. A quartz edge catches the light.
  const s=(i,k)=>{
   const t=-1+2*i/26,scale=Math.sqrt(Math.max(0,1-t*t));
   return [t*25,[-.29,1.26,1.04,.8,.65,.41,.10,-.48][k]*scale+.05,
     2.5*t+scale*([-16,-12,-3.7,6.61,7.36,8.1,11.1,16.1][k]+2.6*Math.cos(t*PI*1.44))+(id==='redbeach'?9*t*t:0)]
  };
  for(let i=0;i<26;i++)for(let k=0;k<7;k++){
   const paint=['#bbdf86',content[0],content[1],content[2],i%4===1?foam:W,'#86eee2','#58d9df'][k];
   panel(paint,s(i,k),s(i,k+1),s(i+1,k+1),s(i+1,k));
   if(i%2===0&&k===6){
    const [x,y,z]=s(i,k);B(foam,x,.42,z+.41,1+r()*2,.085,.19);
   }
  }
 }
 function recliner(x,z,color){
   for(let k of [-1,1])A(wood,[x+k*.98,1.26,z+1.91],[x+k*.98,1.82,z-2.24],.11,4);
   B(color,x,1.5,z,1.95,.24,3.03);
   B(color,x,2.24,z-1.87,1.95,.25,1.98).rotation.x=.82;
   B(ivory,x,2.68,z-2.15,1.63,.34,.57).rotation.x=.82
 }
 switch(id){
 case 'boat':yacht(0,0,0,1);break;
 case 'luchong':{
  land(0,1,22,16,1.1);
  rock('#8c9372',-6,7,-3,15,8.5,9);rock(green,10,6,-4,12,8,9);
  for(let i=0;i<8;i++){
    let x=-17+4.63*i,z=5+4*sin(i*.67),h=5+8*Math.sin(i*.44+.04);
    C(i%2?'#c1af8d':'#ece1c3',x,h*.5,z,2.65,4.04,h,6).rotation.z=.17*sin(i);
    rock(choose(['#dde0c7','#dac8ab','#acb6af']),x,h*.2,z+2.54,4,3,3.8)
  }
  grove(-14,11,-4,5,-7,15,-4,6,-1,13,-3,5,-15,3.62,9,3,3,2,11,3,15,4,6,4);
  pavilion(9,11.65,0,1.08);rock(metal,3,3,11,5,3,4);
  for(let n=0;n<14;n++){
   const t=n/13;
   for(const d of [-1,1]){
    const post=(u,h)=>[1+9*u+d*1.69,1.1+11.16*u+h,14-10*u+d*1.3];
    if(n%2===0||n===13)A(wood,post(t,0),post(t,2.27),.14,4);
    if(n===0)A(clay,post(0,2.26),post(1,2.26),.18,5);
   }
   B(n%2?'#cf8e52':ivory,9*t+1,1.1+11.16*t,14-10*t,4.33,.92,1.64).rotation.y=-.65
  }
  break
 }
 case 'gushan':{
  // Shoreline of Gushan, OSM 13499 inner ring. Origin 102.84297E 24.40864N.
  // As elsewhere the miniature is enlarged to make the ridge legible.
  const coast=[[-1.7,-10.7],[-5.5,-7.6],[-8,-3.1],[-13.8,4.9],[-15.6,8.6],[-18.8,11.6],[-19.5,13.9],[-18.9,15.2],[-17.2,15.6],[-15.5,14],[-13.6,14.3],[-12.2,13.5],[-5.4,12.4],[.4,10.4],[1.6,10.5],[5.1,9.9],[8.6,6.9],[9.1,5.5],[10.7,4],[11.1,2.3],[12.1,-.4],[15.2,-2.4],[16,-4.1],[17.2,-5.7],[19.6,-11.6],[19,-14.8],[17.4,-15.8],[14.1,-16.1],[11.1,-15.5],[9.5,-14.7],[1.7,-10.9],[-.9,-10.2]];
  const h=(i,k)=>[.12,.51,1.35,4.3+1.05*sin(i*2.21),7.1+1.15*sin(i*.57)][k];
  function terrace(i,k){
   const j=i%coast.length,[x,z]=coast[j],d=[1,.969,.914,.793,.48][k];
   return [x*d,h(j,k),z*d]
  }
  const bluff=['#ffc38b','#fff0bd','#f3be8a','#f1d6ae'],lichen=['#659546','#238056','#428948','#4ea159','#2f7964'];
  for(let i=0;i<coast.length;i++){
   for(let j=0;j<4;j++){
    const p=terrace(i,j),q=terrace(i+1,j),u=terrace(i+1,j+1),v=terrace(i,j+1);
    const colors=j===0?[W,foam,foam]:j===1?bluff:j===2?['#a6815c','#cfad84','#bba275','#759559']:lichen;
    panel(choose(colors),p,q,v);panel(choose(colors),q,u,v);
   }
   panel(green,terrace(i,4),terrace(i+1,4),[0,9,0]);
   if(i%2===0){
    let [x,y,z]=terrace(i,3);rock(choose(lichen),x,y,z,2.1,2.1,2.31);
    if(i<10||i>20)rock(choose(bluff),x*1.22,1.1,z*1.22,1.43,1.22,1.08)
   }
  }
  for(let i=-5;i<=5;i++){
   const x=i*2.55,z=-x*.69;
   for(const k of [-1,0,1]){
    let a=x+2.44*k,b=z+k*3.13;
    if(a*a*.6+b*b>247)continue;
    const v=8.14-.087*x*x*.24-1.1*Math.abs(k);
    rock(choose(lichen),a,v-.94,b,3.84,2.41,3.45);
    for(let j=0;j<4;j++)rock(choose(['#16735d','#47973d','#85b344','#359658','#5da443']),a+cos(j*1.58)*1.98,v-.13+r()*1.65,b+sin(j*1.58)*1.76,1.3+r()*.9,2.47,1.74)
   }
  }
  for(const [x,z,h,s] of [[-7,5,8.1,.36],[7,-5,9.4,.39],[12,-8,7.61,.29],[-10,8,7.26,.3]]){
   B('#e58040',x,h+1.3,z,11*s,2.75,9*s);
   C('#fbbb47',x,h+3.54,z,1.13,10*s,1.81,4).rotation.y=.79;
   C('#e06e2e',x,h+3.94,z,.22,8*s,1.48,4).rotation.y=.79
  }
  pavilion(1,9.42,-1,.49,true);
  B(clay,.35,.77,11,9,.84,1.99).rotation.y=.26;
  B(wood,3,.77,12.41,1.76,.86,5.2);
  B(W,2.2,.98,14.8,6.45,.57,1.22);
  for(let j of [-1,1]){B(blue,3+j*2.5,.61,16,3.82,.97,.92);B(W,3+j*2.5,1.18,16,2.99,.4,.86)}
  break
 }
 case 'jianshan':{
  land(0,0,23,15,1.2);
  const n=17,stages=[[-3,29,-2,1.3,.9],[-2,26,-2,5.41,5.24],[-1,18,-1,8.93,7.44],[2,9,0,14.7,10.34],[0,1,0,22.34,14.62]];
  const slopes=stages.map(([x,y,z,a,b],k)=>Array.from({length:n},(_,j)=>{
   const t=PI*2*j/n+.05*k,d=1+.032*sin(j*3.27)+.21*sin(j*2.17+k*.79);
   return [x+a*cos(t)*d,y+Math.min(y*.31,1.13*k)*sin(2.4*j+.91*k),z+b*sin(t)*d]
  }));
  const peak=[-3,30.37,-2.34];
  for(let i=0;i<n;i++){
   let j=(i+1)%n;
   panel(choose([leaf,'#c9cc79']),peak,slopes[0][i],slopes[0][j]);
   for(let k=0;k<4;k++){
    let a=slopes[k],b=slopes[k+1];
    let faces=(i===4||i===6||i===5||i===11||i===15)&&k<3?['#f0ca92','#edd5ae','#9e9569','#ad8654']:
      k>2?[green,'#91b550','#72a444','#aaca52']:['#358459','#609557','#2e684e','#708f47'];
    panel(choose(faces),a[i],a[j],b[j]);panel(choose(faces),a[i],b[j],b[i]);
   }
  }
  for(let i=-3;i<=3;i++)grove(i*5.9,3.42,11.6-Math.abs(i)*1.4,4.1);
  for(let i=0;i<18;i++)rock(choose(['#649246','#769d52','#8d9f49']),6+8*r(),4+r()*3,-4+r()*7,2.37,3.67,2.81);
  break
 }
 case 'sailing':{
  // East bank dock, yachts lie to the west and the launch shelter to the east.
  yacht(-10,.04,8,1.29,coral);yacht(-6,.04,-9,1.02,amber);
  B(wood,1,.74,0,42,1.26,4.35);
  for(let j=0;j<31;j++)B(j%3?stone:clay,-19.6+1.37*j,1.44,0,1.29,.32,4.6);
  for(const d of [-1,1]){
   for(let i=0;i<=7;i++){
    let x=-19+5.6*i;
    C(dark,x,1.43,d*2.2,.38,.51,2.86,7);
    C(W,x,2.82,d*2.2,.4,.4,.47,7);
    if(i>3)A(W,[x,2.66,d*2.2],[x-5.6,2.66,d*2.2],.13,5)
   }
   for(let j of [-1,1]) B(wood,13+j*4,4.72,4.9*d,.48,9.44,.48);
   panel(d===1?'#f96847':W,[6,9,6*d],[20,8.4,6*d],[18,14,0],[8,14,0]);
   A(W,[6,9,6*d],[20,8.4,6*d],.32);
   for(let j=0;j<5;j++)C(j%2?coral:W,-18+6*j,.27,d*14,.48,.77,.81)
  }
  // Red-and-white life rings hung over the two open rail sections.
  for(let d of [-1,1]){
   const p=(i,l)=>[.6+cos(i*PI/8)*l,2.41+sin(i*PI/8)*l,d*2.45];
   for(let i=0;i<16;i++)panel(i%4===0?W:coral,p(i,.66),p(i,1.14),p(i+1,1.14),p(i+1,.66));
   A(wood,[-2.2,2.65,d*2.2],[3.4,2.65,d*2.2],.13,5)
  }
  B(clay,13,.91,0,11,1.55,10.56);B(W,13,1.71,0,11.11,.22,10.8);
  C(W,14,11.5,0,.14,.22,20,5);
  panel(red,[14,21.5,0],[20.22,20.9,0],[14,18,0]);
  panel(ivory,[14,18.47,0],[17,19.92,0],[14,20.56,0]);palmTree(19,-8,18,1);
  break
 }
 case 'moonbay':{
  beach(['#f1ddb8','#fff1ca','#f8dfab']);
  palmTree(-12,-6,27,-.47);palmTree(0,-10,34,.46);palmTree(14,-3,23,.32);
  straw(-13,1.9,8.4);straw(7,2.94,9.6);straw(17,7.1,6.1);
  recliner(-14,4,foam);recliner(6,4.6,foam);recliner(9,4.66,foam);
  grove(-18,2,-3,3.36,-11,2,-9,3,3,2,-6,3);
  marsh(-19,1.7,5.2);marsh(-6,7.6,3.6);marsh(21,3.1,5.8);
  break
 }
 case 'sakuravalley':{
  beach(['#e3bb8c','#ffeac9','#ffda99']);
  road([[-21,1.21,-7],[-6,1.26,-5],[6,1.22,-1],[19,1.12,-2]],2.43,[[W,-1,-.9],[coral,-.9,.9],[W,.9,1]]);
  palmTree(-16,-7,22,.13);palmTree(13,-9,25,.57);straw(-13,2.39,10.5);straw(14,4.71,8.51);
  B(stone,0,1,3,15,1.91,8.9);B(W,0,2.06,3,15.3,.51,9.11);
  for(let j=-2;j<3;j++)B(slate,j*3.4,3.73,7.28,.12,3,.12);
  B(slate,0,5.25,7.28,15,.14,.13);
  B(W,0,5.1,2.15,10.5,.56,2.57);for(let x of [-4.76,4.76])B(W,x,3.8,2.15,.72,3,2.57);
  C(foam,1.27,6.47,2.15,.74,.92,2.4);
  for(let i=0;i<10;i++)rock(choose([pink,'#fe99bb','#f36578']),1.28+1.5*cos(i*2.44),8+r(),2.12+sin(i*2.44),1.54,1.42,1.8);
  grove(6,4,-10,5,1,4,-8,5);
  // The handrail follows the water side of the little viewing platform.
  B(wood,0,3.55,7.28,14,.19,.17);B(tawny,0,5.37,7.28,14.91,.19,.29);
  for(let d of [-1,1]){
   for(let i=0;i<3;i++){
    const z=5.8-i*1.62;
    B(stone,d*7.18,2.46,z,.73,.54,1.46);
    rock(green,d*7.18,3.02,z,.71,.58,.82);
    rock(i%2?W:pink,d*7.34,3.46,z,.49,.4,.62)
   }
   marsh(d*19.2,d+3,3.8)
  }
  break
 }
 case 'redbeach':{
  beach(['#cc5640','#f0775f','#ffa083']);
  for(let i=-2;i<=2;i++)grove(i*7,3.8,-10+sin(i),4.44);
  for(let j=0;j<41;j++){
   const x=(r()-.5)*35,z=r()*6-4+.17*x;
   rock(choose(['#ff9675','#ffa277','#c64d35']),x,1.25,z,.79,.16,.47)
  }
  palmTree(12,-6,20,.18);sunshade(12,2.82,8.5,ivory);sunshade(-12,-2.89,6.9,ivory);recliner(11,4.37,W);recliner(14,4.39,W);break
 }
 case 'mingxing':{
  beach(['#ecd5b9','#fff7dc','#fcda9e']);
  for(let i=-3;i<=3;i++)grove(i*6,3.2,-9+i,4.65);
  B(ivory,7,3.25,-6,19,4.77,5);
  for(let j=0;j<6;j++)B(dark,-.9+3.21*j,3.26,-3.43,2.63,4.14,.18);
  for(let d of [-1,1])B(tile,7,6.38,-6+d*1.58,21,.57,3.97).rotation.x=d*.41;
  for(let i=0;i<3;i++){straw(4+i*7.44,3.1+i*.73,7.83-i*.62);recliner(3+i*7.44,4+i*.72,foam)}
  for(let j=0;j<6;j++)rock(j%2?stone:metal,-16+j*.91,1.36,-1+j*1.64,3.3,2.5,2.86);
  // Bamboo lifting wheel and split bamboo spokes beside the jetty.
  for(let side of [-1,1]){
    const X=-11+side*1.2,z=7.2,Y=4.86;
    A(wood,[X,.24,z-2],[X,Y,z],.22);A(wood,[X,.24,z+2],[X,Y,z],.22);
    const edge=t=>[X,Y+4.5*sin(t),z+4.5*cos(t)];
    for(let i=0;i<16;i++){
      const t=i*PI/8;
      A(wood,edge(t),edge(t+PI/8),.24);A(clay,[X,Y,z],edge(t),.105);
      if(side===1)B(honey,-11,Y+4.4*sin(t),z+4.4*cos(t),2.98,.24,1.1).rotation.x=-t
    }
  }
  A(wood,[-12.9,4.86,7.2],[-9.1,4.86,7.2],.33);
  // Narrow timber lookout and hand-woven fish traps.
  B(wood,-5,.77,8,4.3,1.53,21);
  for(let j=0;j<16;j++)B(j%3===0?clay:stone,-5,1.57,-1.33+j*1.28,4.58,.22,1.21);
  for(let k of [-1,1]){
   const x=-5+k*2.23;
   A(wood,[x,3.9,-2],[x,3.9,18],.22,5);
   for(let j=0;j<6;j++)C(tile,x,2.07,-2+4*j,.24,.31,4.14)
   for(let j=0;j<4;j++)C(honey,x+k*1.4,1.12,7+3*j,.55,.92,3.21).rotation.x=.3
  }
  break
 }
 case 'sunmountain':{
  land(0,0,23,15,1.1,['#ffdeb0','#c8da77','#9dcb63']);
  reed(-21,-5,17);reed(20,-8,21);
  // Half-timbered street with ochre plaster, lighted shops and the open belfry.
  function house(x,z,w,h,d,c){
   B(c,x,h/2,z,w,h,d);
   for(const s of [-1,1]){
    let a=z+d*s*.5;
    panel(c,[x-w*.5,h,a],[x,h+.54*w,a],[x+.5*w,h,a]);
    B(roof,x+w*s*.275,h+.24*w,z,w*.81,.69,d+1.4).rotation.z=-s*.84;
    B('#702d2a',x+w*s*.274,h+.245*w,z+d*.5+.74,w*.81,.55,.48).rotation.z=-s*.84;
    B(honey,x+w*s*.274,h+.245*w,z+d*.5+1.02,w*.81,.17,.11).rotation.z=-s*.84;
    B(wood,x+s*w*.47,h*.5,a,.59,h,.36);
    B(wood,x,h,a,w,.45,.38);
    B(wood,x,h+w*.242,a,.58,w*.5,.33);
    B(wood,x+s*w*.22,h+w*.104,a,.4,w*.21,.4);
    for(let j=-1;j<2;j++){
     const X=x+j*w*.28;
     B(wood,X,h*.4,a+s*.13,w*.26,h*.59,.27);B(j===0?glass:honey,X,h*.4,a+s*.27,w*.19,h*.49,.17);
     B(wood,X,h*.48,a+s*.37,w*.24,.31,.11);
    }
   }
   for(let i=0;i<10;i++)B(i%2?red:ivory,x-w*.5+w*(i+.5)/10,h*.75,z+d*.5+1.16,w/10,.39,2.88).rotation.x=.56
  }
  B('#cf482a',4,10,-7,11,20,10);
  for(let i of [-1,1]){
   B('#7c3e33',4+i*4.87,10,-1.93,.61,19.91,.43);
   B(wood,4+2.04*i,10.32,-1.94,2.89,10.22,.51);B(honey,4+2.04*i,10.32,-1.66,2.28,9.76,.45)
  }
  for(let j=0;j<6;j++)B('#934932',4,5.82+1.82*j,-1.38,8.24,.27,.29);
  B(ivory,4,17.41,-7,11.66,.31,10.66);
  B(ivory,4,19.4,-7,11.9,.75,10.9);
  for(let i of [-1,1])for(let j of [-1,1]){
   B('#ae372d',4+4.5*i,24,-7+4*j,1.35,9,1.36);
   B(amber,4+4.5*i,27.8,-7+4*j,1.88,.9,1.88);
  }
  C(honey,4,25,-7,1.68,2.42,4.78,9);C(amber,4,22.38,-7,2.41,2.98,.96);
  B(ivory,4,28.47,-7,13,.88,13);C(roof,4,32.16,-7,.33,10.1,7.76,4).rotation.y=.785;
  C(wood,4,36.94,-7,.15,.27,3.7,6);rock(amber,4,38.69,-7,.81);
  house(-14,3,12,9.6,8,amber);house(-6,-7,11,14.2,8,ivory);house(14,6,14,11.4,9,'#e65235');
  for(let k of [-1,1]){
   C(dark,k*6,5.5,9,.19,.33,11);C(honey,k*6,11.45,9,1.09,.78,2.36,4);
   C(roof,k*6,13,9,.21,1.51,.87,4);
  }
  // Brick footway around the cafe and the slatted seats beneath the bell.
  for(let j=0;j<7;j++)for(let i=-1;i<=1;i++)
   B((i+j)%2?stone:'#ebaf85',i*3.53,1.17,j*2-1,3.46,.16,1.93);
  for(let d of [-1,1]){
   const X=d*3.6;
   C(wood,X,2.38,4,.19,.27,2.22,5);C(ivory,X,3.54,4,1.34,1.34,.29);
   for(let j of [-1,1]){
    B(wood,X,1.96,4+2*j,1.91,1.51,1.29);
    B(clay,X,3.07,4+2.61*j,1.91,1.24,.29);
    B(coral,X,2.75,4+2*j,1.92,.21,1.31)
   }
   C(wood,X,3.89,4,.27,.22,.66,6);rock(leaf,X,4.25,4,.48,.34,.42)
  }
  grove(-18,2,8,3,19,3,11,3,-6,3,3,3);break
 }
 case 'xiaowan':{
  land(0,-2,23,16);
  grove(-15,7,-8,7,2,6,-9,7,16,4,-8,7);
  function inn(x,z,w,d,h,n){
   B(W,x,h/2,z,w,h,d);B(foam,x,h,z,w+.45,.63,d+.45);B(stone,x,h+.21,z,w-1.3,.26,d-1.3);
   for(let k=0;k<n;k++)for(let i=0;i<3;i++){
    let a=x+w*((i+.5)/3-.5),y=(k+.5)*h/n+.26,v=z+d*.5;
    // Arched glazing with a limestone reveal and a low, planted balcony.
    const radius=w*.106,top=y+2.21-radius,bottom=y-2.24;
    const arch=(j,l)=>[a+l*cos(j*PI/10),top+l*sin(j*PI/10),v+.13];
    for(let j=0;j<10;j++){
     panel(j%2?stone:ivory,arch(j,radius),arch(j+1,radius),arch(j+1,radius+.28),arch(j,radius+.28));
     panel(glass,[a,top,v+.13],arch(j,radius),arch(j+1,radius))
    }
    for(let d of [-1,1]){
     panel(d<0?glass:dark,arch(d<0?10:0,radius),[a,top,v+.13],[a,bottom,v+.13],[a+d*radius,bottom,v+.13]);
     B(ivory,a+d*(radius+.14),(top+bottom)/2,v+.09,.28,top-bottom,.19)
    }
    B(wood,a,(top+bottom)/2,v+.16,.12,top-bottom,.12);
    B(wood,a,top,v+.16,radius*2,.13,.13);
    B(foam,a,bottom,v+.51,w*.29,.23,1.21);
    if(i%2===k%2){
     B(clay,a,bottom+.34,v+.7,w*.22,.53,.59);
     for(let j=-1;j<=1;j++)rock(j?green:pink,a+j*radius*.62,bottom+.77,v+.73,radius*.47,.46,.46)
    }
   }
   for(let s of [-1,1])for(let i=0;i<n;i++)B(glass,x+w*.5*s,(i+.5)*h/n,z,.14,4,d*.48);
   B(W,x,h+.96,z-d*.39,w+.44,1.88,.44);B(W,x-w*.5,h+.96,z,.44,1.88,d+.45);
   for(let i=0;i<5;i++)B(W,x+w*.28,h+1.84,z-d*.44+i*1.13,w*.43,.26,.44);
   for(let k of [-1,1])B(W,x+w*.45,h+1.03,z+2.18*k,.41,2.02,.41)
  }
  inn(6,-8,17,9,22.3,3);inn(-8,-4,13,8,15.4,2);inn(15,1,13,9,12,2);inn(-14,5,11,7,8.9,1);
  for(let i=0;i<8;i++)B(W,-1,2.435-i*.19,-3+i*1.19,8,4.87-i*.38,1.28);
  // White hotel terrace with an infinity pool and a folded parasol.
  B(W,0,1.28,10,25,2.3,8.7);B('#3d9ab7',0,2.46,10.31,23.65,.16,7.44);
  for(let i=0;i<8;i++)B(i%2?foam:pool,8.4*sin(i*4),2.57,8+.77*i,1.5+r()*2,.06,.21)
  sunshade(12,8,9.44,ivory);palmTree(-17,8,15.5,-.48);break;
 }
 case 'guanglong':{
  land(0,0,23,14);
  reed(20,-3,17);reed(-20,-3,18);
  for(let [j,z] of [9,-2,-12].entries()){
   let h=21-j*1.27,w=17-j*.57;
   for(let i=0;i<14;i++){
    let q=i*PI/14,v=q+PI/14;
    A(clay,[w*cos(q),h*sin(q)+1,z],[w*cos(v),h*sin(v)+1,z],1.71,6)
   }
   B(wood,0,h+1,z,w*2,2.91,5);B(amber,0,h+1.9,z,w*2.12,.61,5.53);
   for(let s of [-1,1]){
    B(roof,0,h+3.2,z+s*1.62,w*2.27,.95,3.92).rotation.x=.48*s;
    B(honey,0,h+2.2,z+s*3.18,w*2.28,.67,.67);B(ivory,s*w,2,z,5.9,4,5);
    for(let k=0;k<2;k++){
     let x=s*(5+k*5);C(amber,x,h-1,z,.16,.16,3,5);rock(red,x,h-4,z,1.61,2.48,1.54);
    }
   }
  }
  // Chime and tall gilded tablet above the first timber hoop.
  B(amber,0,22.4,13.11,6,11,.63);B('#733e27',0,22.4,13.55,5.1,10.1,.39);
  const strokes=[
   [[-.39,26.52,.02,26.16],[-1.22,25.79,1.16,25.79],[-1.08,25.75,-1.21,24.56],[-1.21,24.56,-1.48,24.04]],
   [[-1.36,22.95,1.21,22.95],[-.38,23.65,-.57,22.11],[-.57,22.11,-1.38,21.12],[.34,22.91,.27,21.2],[.27,21.2,1.18,21.2],[1.18,21.2,1.27,21.72],[.51,23.57,.88,23.26],[1.12,22.53,-.25,21.53]],
   [[-1.27,20.33,-.81,19.97],[-1.24,19.61,-1.24,17.97],[-.37,20.11,1.27,20.11],[1.27,20.11,1.27,18.03],[1.27,18.03,.79,18.13]]
  ];
  for(const glyph of strokes)for(const [x,u,y,v] of glyph)A(honey,[x,u,13.87],[y,v,13.87],.156,4);
  for(const k of [-1,1]){
   B(wood,7*k,19.6,-2,.87,1.4,31);
   // A row of canvas stalls and lit eaves, leaving the central passage open.
   for(let i=0;i<3;i++){
    const X=k*9,Z=4-5.35*i;
    B(wood,X,2.48,Z,4.13,2.6,4.83);B(clay,X,3.87,Z,4.58,.34,4.99);
    for(let d of [-1,1]){
     B(wood,X,5.68,Z+d*2.19,.32,3.57,.32);
     B(i===1?coral:tile,X+d*1.39,6.84,Z,3.24,.29,5.08).rotation.z=-d*.51;
     B(honey,X+d*2.78,6,Z,.22,.41,5);
     rock(i===1?amber:leaf,X+d*.89,4.32,Z,.84,.66,1.42)
    }
   }
   for(const z of [9,-2,-12])for(const l of [5,10]){
     const low=21-(9-z)*.121-6;
     C(honey,k*l,low,z,.79,.63,.52,6);C(amber,k*l,low-.69,z,.18,.24,1.27,5)
   }
   for(const z of [9,-2,-12])for(const d of [-1,1]){
    A(wood,[16*k,23,z+2*d],[21*k,25.3,z+2*d],.44);
    A(amber,[16*k,23.3,z+2*d],[21*k,25.61,z+2*d],.23)
   }
  }
  C(amber,0,25,13,.33,.33,7,6);C('#ad7852',0,14,13,2.45,4.66,7,10);C(honey,0,10.7,13,4.94,5.37,.82,10);C(honey,0,12.31,13,4.18,4.44,.38,10);
  grove(-21,3,10,3.1,21,3,9,3.4);break;
 }
 case 'sbay':
  land(2,0,21,18,5.07,['#96b44a','#f4be72','#7dc268']);grove(-8,6,-9,3.55,0,6,-11,2.5,19,5,-8,2.5,19,6,3,4);
  reed(-6,-11,21);reed(18,-15,19);reed(20,-6,23);
  // Taper both ends to the V5 road at (587,455) and (577,482).
  road([[-24.7,.035,-5.7],[-16,1.46,-14],[-7,4.57,-18],[2,5.5,-17],[12,5.68,-13],[13,5.73,-8],[-5,5.77,-4],[-7,5.77,0],[9,5.66,8],[9,5.66,12],[-4,5.4,16],[-6,.5,20.5],[-10.2,.035,27.2]],3.6,[[ivory,-1,-.85],[slate,-.85,.85],[ivory,.85,1]],true);
  for(let [x,z,t] of [[-23,-7.45,-.8],[-9.8,26.8,-.53]]){
   B('#f3e8bd',x,.22,z,6.62,.16,1.04).rotation.y=t;
   for(let side of [-1,1])C(W,x+side*3.5*cos(t),1.04,z-side*3.5*sin(t),.27,.31,2.09,6)
  }
  let v=group(g,1,5.73,4.12);v.rotation.y=-.355;box(v,red,0,1.65,0,8.4,2.8,4.15);box(v,dark,0,3,0,5.4,2.2,3.88);box(v,W,0,4,0,4.3,.44,4);
  for(let x of [-2.8,2.8])cyl(v,dark,x,.85,0,1.03,1.03,4.5,7).rotation.x=PI/2;
  for(let d of [-1,1]){
   box(v,honey,4.17,1.87,d*1.37,.24,.65,.78);
   box(v,ivory,.31,3.46,d*1.96,.28,1.07,.1);
   box(v,glass,1.53,3.43,d*1.96,1.88,.85,.11);
   box(v,metal,0,.76,d*2.12,3.52,.22,.16)
  }
  grove(-12,5,5,4,-7,5,8,3,-2,5,9,2.2,15,5,-1,2.8);break;
 case 'starrytown':{
  land(0,-7,23,12);reed(21,-3,18);reed(10,-14,15);reed(-17,-9,16);
  let x=-8,z=5;
  C(metal,x,2.17,z,15,14.77,4.34,20);C(W,x,4.4,z,14.64,14.64,.51,20);C(clay,x,4.69,z,12.27,12.27,.48,20);
  C(foam,x,12.2,z,14.5,14,1.91,20);C(W,x,13.21,z,13.91,13.91,.65,20);
  for(let j=0;j<7;j++){
   C(metal,x+11.36*cos(j*2*PI/7),8.66,z+11.36*sin(j*2*PI/7),.57,.58,8.6,6)
  }
  // Narrow reveal bands and the underside of the white pedestrian gallery.
  C(slate,x,11.1,z,14.6,14.28,.38,24);
  for(let j=0;j<24;j++){
   let t=j*PI/12,v=t+PI/12;
   const p=(a,h)=>[x+14.31*cos(a),h,z+14.31*sin(a)];
   A(glass,p(t,13.4),p(t,15.16),.118,4);A(W,p(t,15.16),p(v,15.16),.15,4)
  }
  // Leaf-like tension roof supported over the round viewing deck.
  let Q=(t,s)=>[-19+34*t,15+17*t*t+13*t*(1-t)-6*s*s*(1-t),7-17*t+13*s*sin(PI*t)];
  for(let i=0;i<10;i++){
   let a=.1*i,b=a+.1;
   for(let j=0;j<4;j++){
    let s=j*.5-1;
    panel(j===0?foam:j===3?metal:W,Q(a,s),Q(a,s+.5),Q(b,s+.5),Q(b,s));
   }
   for(let s of [-1,1])A(glass,Q(a,s),Q(b,s),.39,4);
   A(metal,Q(a,0),Q(b,0),.14,4);
   if(i>0&&i%2===0)for(let k of [-1,1]){
    A(metal,Q(a,0),Q(a,k*.5),.16,4);
    A(metal,Q(a,k*.5),Q(a,k),.16,4);
    A(metal,Q(a,k),[-8+10*a,13,5+8*k],.28,4)
   }
  }
  A(slate,[-19,12,7],[15,32,-10],.54);A(slate,[1,12,1],[15,32,-10],.59);
  // The gallery leaves the circular deck tangentially, then descends to
  // the hillside. Offset both rails across the local tangent at each bend.
  const walkway=(u,d,h=0)=>{
   const dz=-19+4*PI*cos(u*PI),q=d/hypot(20,dz),t=Math.max(0,(u-.15)/.85);
   return [3+20*u-dz*q,13.53-13.29*t*t*(3-2*t)+h,-19*u+4*sin(u*PI)+20*q]
  };
  for(let j=0;j<18;j++){
   const t=j/18,s=(j+1)/18;
   panel(W,walkway(t,-2.62),walkway(t,2.62),walkway(s,2.62),walkway(s,-2.62));
   for(const d of [-2.62,2.62]){
    panel(d<0?glass:metal,walkway(t,d),walkway(s,d),walkway(s,d,-.79),walkway(t,d,-.79));
    A(foam,walkway(t,d,1.52),walkway(s,d,1.52),.15,4);
    if(j%2===0)A(glass,walkway(t,d),walkway(t,d,1.52),.12,4);
    if(j===17)A(glass,walkway(1,d),walkway(1,d,1.52),.12,4)
   }
   if(j%4===1){const [a,h,b]=walkway(t,0);C(metal,a,h/2,b,.92,.74,h,6)}
  }
  grove(-20,3,-7,4,17,3,3,5);break;
 }
 }
 for(const [color,arr] of bins){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();
   mesh(g,color,geo)
 }
};
})();
