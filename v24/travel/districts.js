// The two precincts use the same survey units and cel-shading as the park.
// The unfinished western site is scenery, with no visitor entrance.
(()=>{
'use strict';
const {PI,cos,sin,atan2,hypot}=Math;
const sand='#ffdfb4',cream='#fffae4',rose='#e99372',melon='#ffb486',sun='#ffb138',gold='#f9d875',
 tile='#d86646',brick='#aa443a',lagoon='#50bbba',sky='#9cdcd4',marine='#30748a',deep='#1b4257',
 water='#30bacc',pine='#2d8465',moss='#71bf56',pear='#bada4c',lawn='#98d15e';
window.buildDistrict=function(id,K){
 const {g,T,mesh}=K,bins=new Map();
 function face(color,...v){
   if(!bins.has(color))bins.set(color,[]);
   const a=bins.get(color);
   for(let k=2;k<v.length;k++)a.push(...v[0],...v[k-1],...v[k])
 }
 // Flat polys are batched by pigmented surface. Frame +z faces the promenade.
 function frame(x,z,angle=0){
   const c=cos(angle),s=sin(angle);
   const P=(X,Y,Z)=>[x+c*X-s*Z,Y,z+s*X+c*Z];
   const F=(col,...v)=>face(col,...v.map(a=>P(...a)));
   const wall=(col,u,y,d,w,h)=>F(col,[u-w/2,y,d],[u+w/2,y,d],[u+w/2,y+h,d],[u-w/2,y+h,d]);
   const deck=(col,u,y,v,w,d)=>F(col,[u-w/2,y,v-d/2],[u+w/2,y,v-d/2],[u+w/2,y,v+d/2],[u-w/2,y,v+d/2]);
   function block(col,u,y,v,w,h,d){
     deck(col,u,y+h,v,w,d);
     for(let i of [-1,1]){
       wall(col,u,y,v+d*i/2,w,h);
       const X=u+i*w/2;
       F(col,[X,y,v-d/2],[X,y+h,v-d/2],[X,y+h,v+d/2],[X,y,v+d/2])
     }
   }
   function disc(col,u,y,v,w,d,n=17){
     const pt=i=>[u+w*cos(i*PI*2/n),y,v+d*sin(i*PI*2/n)];
     F(col,...Array.from({length:n},(_,j)=>pt(j)))
   }
   return {P,F,wall,deck,block,disc}
 }
 const root=frame(0,0);
 function span(a,b){
   const [x,z]=a,[X,Z]=b;
   return {...frame((x+X)/2,(z+Z)/2,atan2(Z-z,X-x)),L:hypot(X-x,Z-z)}
 }
 function ribbon(col,y,width,p){
   const edge=(i,k)=>{
    let [x,z]=p[i],a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],r=atan2(b[1]-a[1],b[0]-a[0]);
    return [x-k*width/2*sin(r),y,z+k*width/2*cos(r)]
   };
   for(let i=1;i<p.length;i++)face(col,edge(i-1,1),edge(i,1),edge(i,-1),edge(i-1,-1))
 }
 function tree(x,z,h,col=moss){
   const at=(angle,y,r)=>[x+h*r*cos(angle),h*y,z+h*r*sin(angle)];
   for(let i=0;i<5;i++){
     let a=i*PI*.4,b=a+PI*.4;
     face('#926446',at(a,0,.05),at(b,0,.05),at(b,.46,.03),at(a,.46,.03));
     face(pine,at(a,.32,.14),at(b,.32,.14),at(b,.67,.31),at(a,.67,.31));
     face(i%2===0?col:moss,at(a,.67,.31),at(b,.67,.31),at(b,.94,.19),at(a,.94,.19));
     face(pear,at(a,.94,.19),at(b,.94,.19),[x,h,z+.07*h])
   }
 }
 function umbrella(x,z,c){
   const tilt=.3,side=i=>[x+3.24*cos(i*PI/4+tilt),4.1,z+3.24*sin(i*PI/4+tilt)];
   root.block('#7a5946',x,.14,z,.28,5,.28);
   for(let j=0;j<8;j++)face(j%2?cream:c,[x,5.36,z],side(j),side(j+1));
   root.block(sand,x,1.49,z,2.68,.24,2.68);
   for(let s of [-1,1])root.block(rose,x+s*2.09,.12,z,1.18,.89,1.85)
 }
 function basin(x,z,w,d){
   const k=frame(x,z,-.28);
   k.disc(cream,0,.28,0,w+1.17,d+1.17,25);
   k.disc(water,0,.31,0,w,d,25);
   k.disc('#68e1d4',0,.33,0,w*.86,d*.86,23);
   for(let i of [-1,0,1])k.disc('#c6fff5',i*w*.33,.35,-i*d*.41,w*.32,.29,8)
 }
 function border(x,z,angle,size,tone){
   const {block}=frame(x,z,angle);
   block(pine,0,.19,0,size,1.53,2.13);
   block(moss,0,1.72,0,size,.37,2.25);
   for(let j=-2;j<3;j++)block(j%2?pear:tone,j*size*.187,2.06,0,size*.151,.3,1.47)
 }
 function canopy(x,z,a){
   const {block}=frame(x,z,a);
   block('#c27458',0,.19,0,12.31,.31,5.93);
   for(let s of [-1,1]){
    for(let i of [-1,0,1])block('#db925c',i*5.71,.38,s*2.38,.56,4.67,.56);
    block(brick,0,5.04,s*2.38,12.63,.53,.55);
    block(sand,0,.49,s*1.71,10.34,.74,1.19)
   }
   for(let j=-5;j<=5;j++)block(tile,j*1.19,5.52,0,.75,.32,6.19)
 }
 if(id==='xiyuan'){
   // The stepped chevrons and a lower row enclose a long central garden,
   // after the aerial site plan of the slope east of the boulevard.
   const {disc,block}=root;
   ribbon('#aed971',.02,33,[[-75,24],[-51,40],[-19,47],[12,37],[41,28],[68,14]]);
   disc('#85c463',1,.04,0,81,49,25);
   const path=[[-89,27],[-72,26],[-59,18],[-41,18],[-29,27],[-15,24],[1,12],[24,1],[41,-3],[54,-1],[64,8],[73,9]];
   ribbon('#deab81',.095,5.8,path);ribbon('#fff1ce',.11,4.5,path);
   ribbon('#ffedc0',.13,3.1,[[-60,20],[-42,36],[-27,40],[-12,41],[10,32],[20,18],[38,11],[55,11],[61,4]]);
   basin(30,5.6,11,4.3);
   disc('#efc48c',73,.2,9,5.5,5.5,15);
   disc(cream,73,.22,9,3.89,3.89,15);tree(73,9,8,pear);
   for(let i=0;i<4;i++)disc(i%2?moss:pear,-19+i*4,.16,31+2*cos(i),2.4,2.12);
   function apartment(a,b,levels,tint,seed){
     const {L,wall,block,deck,F}=span(a,b),h=3.06*levels,edge=5.41;
     block(tint,0,0,0,L,h,2*edge);
     block(tint,0,h-.25,0,L+.84,.81,2*edge+.71);
     deck('#b98474',0,h+.58,0,L-.66,2*edge-.86);
     block(sand,.41,h+.59,-1.1,5.29,2.18,5.6);
     block(cream,.41,h+2.77,-1.1,5.97,.32,6.14);
     deck(marine,.41,h+3.11,-1.1,4.31,4.63);
     for(let s of [-1,1]){
       const e=edge*s;
       wall(s===1?deep:marine,0,.51,e+.1*s,L-1.1,h-.85);
       for(let j=0;j<levels;j++){
         const Y=j*3.06+.33;
         wall(j%3===0?cream:sand,0,Y,e+.44*s,L-.47,.64);
         wall(s===1?sky:lagoon,0,Y+.63,e+.38*s,L-1.48,.65);
         if(s===1){
           for(let i=-1;i<=1;i++)wall((j+seed+i+1)%10===1?gold:marine,i*L*.3-.73,Y+1.3,e+.21,1.81,1.66);
           deck(cream,0,Y+.63,e+.37,L-.64,.57)
         }
       }
       for(let i=-1;i<=1;i++){
         const X=i*(L/2-1.41);
         wall(tint,X,.2,e+.64*s,1.49,h);
       }
       const X=s*(L/2+.08);
       F(cream,[X,0,-3.1],[X,h,-3.1],[X,h,3.1],[X,0,3.1]);
       for(let j=0;j<levels;j++){
         const y=3.06*j+.62;
         F(marine,[X+s*.13,y,-1.53],[X+s*.13,y+1.68,-1.53],[X+s*.13,y+1.68,1.53],[X+s*.13,y,1.53])
       }
     }
     block('#e89870',0,0,-edge,3.91,h+.6,2);
     wall(cream,.12,0,-edge-1.12,1.44,h+.56);
     block(cream,0,3.04,edge+.7,6.1,.59,3.4);
   }
   const blocks=[[-65,10,10],[-37,-6,12],[-10,-22,13],[20,-35,13],[52,-41,12]];
   const mews=[[-58,18],[-27,21],[0,13],[27,1],[60,3]];
   for(let [i,[x,z,n]] of blocks.entries()){
     apartment([x-3,z-20],[x,z],n,i%2?'#fac1a3':'#ffcfaf',i*2);
     apartment([x,z],[x+17,z-9],n,i%2?'#f9af94':'#ffbf9e',i*2+1);
     root.block('#f4aa85',x,0,z,7.3,n*3.06+1.56,7.33);
     root.block(cream,x,n*3.06+1.56,z,7.91,.61,7.94);
     for(let k of [-1,1])root.wall(cream,x+1.54*k,.08,z+3.74,1.44,n*3.06+1.44);
     root.wall(marine,x,1,z+3.78,1.59,n*3.06-1);
     ribbon('#ffe0b6',.14,3.06,[[x,z+3.5],[x+7,z+7],[x+10,z+12],mews[i]]);
     for(let j of [0,1])tree(x+14-j*5,z+4,6+j*2,j?moss:pear)
   }
   function terrace(x,z,theta,color,n){
     const {F,block,wall,deck}=frame(x,z,theta),h=n*3.27,w=14.77,d=5.4;
     block(color,0,.04,0,2*w,h,d*2);
     for(let s of [-1,1]){
       for(let j=0;j<n;j++){
         const y=j*3.27;
         wall(j===0?deep:marine,0,y+.31,(d+.08)*s,2*w-1,2.51);
         wall(sky,0,y+.58,(d+.17)*s,2*w-1,.71);
         wall(cream,0,y+.24,(d+.34)*s,2*w,.34);
       }
       for(let i=-3;i<=3;i++)wall(color,i*4.39,.09,(d+.41)*s,1.04,h);
       F(s===1?'#ea8156':brick,[-w-.6,h+.07,s*(d+.61)],[w+.6,h+.07,s*(d+.61)],[11,h+2.37,0],[-11,h+2.37,0]);
       F(tile,[s*(w+.6),h+.07,d+.61],[s*(w+.6),h+.07,-d-.61],[11*s,h+2.37,0]);
       block(cream,s*8.02,h,.1,2,2.81,1.89);
     }
     deck(cream,0,h+.05,0,2*w+1,2*d+1);
     block('#fff5da',0,3.09,6,5.25,.36,3.19)
   }
   terrace(-55,47,-.25,cream,3);terrace(-21,53,-.17,sand,4);
   terrace(13,44,-.32,cream,4);terrace(46,30,-.25,sand,4);
   for(let [a,b] of [[-74,36],[-50,25],[-8,29],[17,12],[39,9],[65,24],[66,-20],[36,-11]]){
     tree(a,b,9,pear);tree(a+5.24,b+1.66,6.42,moss)
   }
   // Walks meet at the residents' garden and a small shaded loggia.
   ribbon('#ffedc0',.127,2.72,[[-47,20],[-46,7],[-27,5],[-13,0],[5,-9],[20,-21],[43,-24],[60,-27]]);
   for(const p of [[-17,11,11,6],[12,-1,8,5],[42,-14,10,5],[26,-10,6,4]]){
     const [x,z,w,d]=p,fp=frame(x,z,-.28);
     fp.disc('#5aac63',0,.22,0,w,d);fp.disc(lawn,0,.25,0,w-.88,d-.88);
     tree(x-w*.45,z-1,8,pear);tree(x+2,z-1.61,5.54,pear)
   }
   canopy(8,24,-.53);canopy(42,-20,-.32);
   for(let [x,z,a] of [[-16,19,-.35],[15,18,-.67],[25,-4,-.21],[51,-8,.11],[-31,45,-.18],[40,19,-.29]]){
     border(x,z,a,9.87,rose)
   }
   // A covered western pedestrian gate where the forecourt meets the boulevard.
   for(let i of [-1,1])block(tile,-78,.19,26+6.34*i,3.4,5,1.84);
   block('#9d6856',-78,4.92,26,5.45,1.59,16.3);block(sand,-78,6.5,26,5.79,.35,16.72);
   umbrella(-32,32,tile);umbrella(-26,34,lagoon)
 }else if(id==='future'){
   // The unfinished blocks west of the wheel. Trace the two courts and
   // the long low spans between them in the same north-up aerial frame.
   // Registration in the cropped satellite reference, increasing south.
   const point=(u,v)=>[(u-350)*.254,(v-415)*.224];
   const concrete='#f5bc90',edge='#fff2d2',slab='#d68b68',core='#407b92',shade='#37748c';
   function ground(col,y,p){
     const [x,z]=point(...p[0]);
     face(col,[x,y,z],...p.slice(1).map(([u,v])=>{const [x,z]=point(u,v);return [x,y,z]}))
   }
   ground('#9ece77',.02,[[80,487],[258,307],[557,101],[701,220],[532,458],[455,617],[380,672],[112,621]]);
   ground('#aabc77',.08,[[121,543],[208,468],[305,550],[226,599]]);
   ground('#bbbf92',.08,[[457,212],[554,136],[630,206],[536,297]]);
   ground('#f6cd98',.08,[[201,387],[386,277],[507,382],[363,530],[225,497]]);
   // Low rough vegetation follows the edges of the actual footprint.
   for(const [u,v,n] of [[132,437,4],[236,339,5],[347,250,6],[464,169,4],[501,513,5],[417,630,5],[208,557,3],[509,208,3],[260,515,2]]){
     const [x,z]=point(u,v);
     for(let i=0;i<n;i++){
       const X=x+4.06*sin(i*3.83),Z=z+3.28*cos(i*1.7),h=4.8+1.48*sin(i*1.8+u);
       root.disc(i%2?'#79a653':'#81ac60',X,.14,Z,3.17,2.38,7);
       for(let j=0;j<6;j++){
         const p=k=>[X+2.92*cos(k*PI/3),.15,Z+3.12*sin(k*PI/3)];
         face(j%2?'#609855':'#80ad61',p(j),[X,h,Z],p(j+1))
       }
     }
   }
   // The multi-storey shells have deep unglazed openings and stepped
   // parapets. Only the taller NE spine carries a full open roof grid.
   function shell(a,b,depth,levels,grid=false){
     const {block,deck,L}=span(point(...a),point(...b));
     const h=levels*3.45,dx=L/2-.48,dz=depth/2-.48,n=Math.round(L/3.82);
     block(core,0,.1,0,L-2.27,h-.37,depth-2.27);
     for(let k=0;k<=levels;k++){
       const y=k*3.45;
       block(k===levels?edge:concrete,0,y,0,L+.09,k===levels ? .84 : 1.09,depth+.09)
     }
     for(let sign of [-1,1]){
       for(let i=0;i<=n;i++){
         const x=dx*(2*i/n-1);
         block(i%2?concrete:edge,x,.1,sign*dz,i%2 ? .68 : 1.14,h,1.1)
       }
       for(let i of [-1,1])block(concrete,sign*dx,.13,i*dz/3,1.05,h,1.02)
     }
     deck(slab,0,h+.86,0,L-1.08,depth-1.08);
     for(let k=0;k<levels;k++)for(let s of [-1,1])block(k%2?'#92d6cf':'#7ac2c6',0,k*3.45+.66,s*(dz-.45),L-1.29,.72,.28);
     block('#8db7bd',0,h+.9,0,L*.46,.19,depth*.44);
     for(let s of [-1,1])block('#d37b58',0,3.7,s*dz,L+.2,.39,2.04);
     if(grid){
       for(let sign of [-1,1]){
         block(concrete,sign*(dx-1.16),h+.88,-dz+1.23,3.14,3.42,3.64);
         block(edge,sign*(dx-1.16),h+4.31,-dz+1.23,3.45,.4,3.95);
         block(shade,sign*(dx-1.16),h+.9,-dz+3.12,1.41,2.24,.17);
         for(let i=0;i<=n;i++)block(concrete,dx*(2*i/n-1),h+.85,sign*dz,.52,2.66,.55)
       }
       for(let j=-2;j<=2;j++)block(edge,0,h+3.49,j*dz/2,L,.55,.44);
       for(let i=0;i<=n;i++)block(concrete,dx*(2*i/n-1),h+3.5,0,.45,.59,depth)
     }else{
       block(concrete,-dx*.54,h+.88,-.5,2.92,1.21,3.4);
       deck(edge,-dx*.54,h+2.1,-.5,3.17,3.72);
       deck('#988f86',dx*.53,h+.88,1,2.11,1.65)
     }
   }
   shell([532,344],[660,231],12.4,6,true);
   shell([541,319],[474,245],11.2,5);
   shell([633,240],[564,169],11.2,5);
   shell([474,246],[450,219],9.9,4);
   shell([565,170],[540,143],9.9,4);
   shell([119,511],[209,454],10.8,5);
   shell([122,509],[125,566],9.4,6);
   shell([109,565],[223,591],11.6,5);
   // Open-sided concrete structures in parallel rows. Keep the voids
   // between the floors visible from the lake and overhead.
   function skeleton(a,b,w,levels,lift=false){
     const {block,deck,L}=span(point(...a),point(...b));
     const bays=Math.ceil(L/5),h=4.06*levels;
     for(let i=0;i<=bays;i++){
       const x=(L-1.86)*(i/bays-.5);
       for(let z of [-1,1])block(concrete,x,.08,z*(w/2-.83),.77,h,.77);
       if(i%2===0)block(slab,x,.09,0,.89,h,1.09)
     }
     for(let k=0;k<=levels;k++){
       block(k===levels ? edge : concrete,0,k*4.06,0,L,.57,w);
       deck(k===levels ? slab : shade,0,k*4.06+.58,0,L-.55,w-.55)
     }
     if(lift){
       block('#a29a91',L*.24,.05,0,3.19,h+1.89,3.84);
       block(edge,L*.24,h+1.94,0,3.39,.29,4.11)
     }
   }
   skeleton([230,394],[429,274],10,3,true);
   skeleton([260,456],[430,355],7.1,2,true);
   skeleton([296,490],[448,397],7.1,2);
   skeleton([353,512],[430,463],7.3,2,true);
   skeleton([432,466],[503,365],8.1,3);
   skeleton([366,514],[410,569],8.1,2);
   skeleton([263,596],[402,631],10.5,2,true);
   const [x,z]=point(386,589);
   for(let k=0;k<2;k++){
     const y=4.06*(k+1)+1.93;
     root.disc('#bfb2a2',x,y,z,7.39,7.39,20);
     for(let j=0;j<20;j++){
       const edgePoint=(i,h)=>[x+7.39*cos(i*PI/10),h,z+7.39*sin(i*PI/10)];
       face(edge,edgePoint(j,y),edgePoint(j+1,y),edgePoint(j+1,y-.64),edgePoint(j,y-.64));
       if(!k&&j%4===0)root.block(concrete,x+5.68*cos(j*PI/10),.06,z+5.68*sin(j*PI/10),.81,9.44,.81)
     }
   }
 }
 for(let [color,points] of bins){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();
   mesh(g,color,geo)
 }
};
})();
