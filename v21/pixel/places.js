/* Fuxian • miniature travel scenes. Each sprite is 64 x 56 logical pixels.
   Shapes, palettes and details are inked directly onto a grid. No external files. */
(()=>{
  'use strict';
  const cached=new Map();
  window.placeArt=function placeArt(id){
    if(cached.has(id)) return cached.get(id);
    const W=64,H=56, sprite=document.createElement('canvas');
    sprite.width=W;sprite.height=H;
    const ctx=sprite.getContext('2d'), image=ctx.createImageData(W,H);
    const cells=new Array(W*H).fill(null);
    const {round:R,cos,sin,PI,sqrt}=Math;
    const ink='#173956', deep='#28466c', petrol='#13617d', blue='#168acb', aqua='#23c5db', sea='#7ce9dc', foam='#dffff0';
    const pine='#19575a', jade='#20825c', grass='#6cbe56', lime='#b9df62', citron='#ebf67c';
    const white='#fffef2', cream='#fff4ce', sand='#ffdc94', gold='#ffa63b', tan='#d5804c', earth='#914c43', ruby='#ab3041', red='#f45644', orange='#ff9261', peach='#ffbc88';
    const snow='#d4eff3', mist='#94c4db', slate='#5e85a8', navy='#2a537b', grape='#674367';
    // Integer pixel primitives. Keep each occupied cell fully opaque.
    const dot=(c,x,y)=>{x=R(x);y=R(y);if(x>=0&&x<W&&y>=0&&y<H)cells[y*W+x]=c};
    function box(c,x,y,w,h=1){for(let i=0;i<h;i++)for(let j=0;j<w;j++)dot(c,x+j,y+i)}
    function line(c,...a){
      for(let n=0;n<a.length-2;n+=2){
        const x=a[n],y=a[n+1],dx=a[n+2]-x,dy=a[n+3]-y,l=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
        for(let i=0;i<=l;i++)dot(c,x+i*dx/l,y+i*dy/l);
      }
    }
    function poly(c,...a){
      const ys=a.filter((v,i)=>i%2);
      for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++){
        const cuts=[];
        for(let i=0;i<a.length;i+=2){
          const j=(i+2)%a.length,ax=a[i],ay=a[i+1],bx=a[j],by=a[j+1];
          if((ay<=y&&by>y)||(by<=y&&ay>y))cuts.push(ax+(bx-ax)*(y-ay)/(by-ay));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)line(c,R(cuts[i]),y,R(cuts[i+1]),y);
      }
      line(c,...a,a[0],a[1]);
    }
    function oval(c,x,y,rx,ry=rx){
      for(let t=-ry;t<=ry;t++){
        const q=R(rx*sqrt(Math.max(0,1-t*t/(ry*ry))));
        box(c,x-q,y+t,2*q+1)
      }
    }
    function ring(c,x,y,r){
      for(let t=-r;t<=r;t++){
        const v=R(sqrt(r*r-t*t));
        dot(c,x+t,y-v);dot(c,x+t,y+v);dot(c,x-v,y+t);dot(c,x+v,y+t)
      }
    }
    function star(x,y,c=white){box(c,x-2,y,5);box(c,x,y-2,1,5);dot(c,x+1,y-1)}
    function surf(x=32,y=43,w=28,h=8){
      oval(petrol,x,y+1,w,h);oval(blue,x-1,y,w,h);
      oval(aqua,x-2,y-1,w-1,h-1);oval(sea,x-3,y-3,w-3,h-3);
      box(foam,x-w-1,y,6);box(white,x-12,y+h-2,9);box(sea,x+2,y+h-1,5);
      box(foam,x+w-11,y+h-4,6);box(white,x+w-5,y-1,6);dot(white,x+9,y+h-2);
      box(aqua,x-w+10,y+h,5);box(foam,x-3,y+h+1,3);box(sea,x+w-10,y+h-2,4)
    }
    function bush(x,y,r=4,p=[pine,jade,grass,lime]){
      oval(p[0],x,y,r,r-1);oval(p[1],x-1,y-1,r-1,r-1);
      oval(p[2],x-1,y-2,r-2,r-2);box(p[3],x-r+2,y-r+1,2);
      dot(p[2],x-r+1,y-1);box(p[1],x+1,y+1,2);dot(p[3],x,y-r);
    }
    function hedge(...a){for(let i=0;i<a.length;i+=3)bush(a[i],a[i+1],a[i+2])}
    function fir(x,y,h=13){
      box(earth,x,y-4,1,5);
      for(let j=2;j>=0;j--){
        const v=y-h+R(j*h/4),w=2+j;
        poly(pine,x-w,v+R(h*.4),x,v,x+w,v+R(h*.4));
        poly(jade,x-w,v+R(h*.36)-1,x,v,x+w-1,v+R(h*.36));
        line(grass,x,v,x-w,v+R(h*.36)-1);dot(lime,x-1,v+1)
      }
    }
    function pavilion(x,y,w=7){
      box(ink,x-w+2,y-7,w*2-3,8);box(sand,x-w+3,y-5,w*2-5,5);
      box(red,x-w+3,y-5,1,5);box(red,x+w-3,y-5,1,5);box(ink,x-1,y-4,3,4);
      box(gold,x-w+1,y-1,2*w-1);box(ink,x-w+1,y,2*w-1);box(ink,x,y-14,1,3);
      poly(earth,x-w,y-8,x-w+2,y-8,x,y-13,x+w-2,y-8,x+w,y-8,x+w-2,y-6,x-w+2,y-6);
      poly(gold,x-w-1,y-9,x-w+2,y-9,x,y-13,x+w-2,y-9,x+w+1,y-9,x+w-1,y-7,x-w+1,y-7);
      line(sand,x-w,y-8,x-3,y-9,x,y-12);dot(cream,x,y-14);
      box(red,x+w-3,y-8,2);box(cream,x-w+2,y-8,3)
    }
    function rock(x,y,w){
      poly(navy,x-w,y-1,x-w+2,y-w+1,x+1,y-w,x+w,y-1,x+1,y+1);
      poly(mist,x-w,y-1,x-w+2,y-w+1,x+1,y-w,x+w-2,y-2,x+1,y);
      line(cream,x-w,y-1,x-w+2,y-w+1,x+1,y-w);
      dot(white,x-w+2,y-w+2)
    }
    function parasol(x,y,r=10,c=red){
      box(ink,x-1,y-2*r+2,2,2*r);box(cream,x-1,y-r,1,r-1);
      const v=y-r;
      poly(ink,x-r,v,x-r+1,v-2,x-3,v-R(.6*r),x,v-R(.7*r),x+r-1,v-3,x+r,v,x+r-1,v+1,x-r+1,v+1);
      poly(c,x-r,v-1,x,v-R(.7*r),x+r,v-1,x+r-2,v,x-r+1,v);
      poly(cream,x,v-R(.7*r),x-4,v,x-r+3,v-1);
      poly(cream,x+1,v-R(.7*r)+1,x+2,v,x+5,v);
      box(sand,x-2,v-R(.7*r),3);dot(white,x-1,v-R(.7*r));
    }

    switch(id){
      case 'resort':{
        surf(32,45,28,6);
        // White lattice wheel, alternating coral cabins, bright red A-frame.
        const X=27,Y=20;
        oval(foam,X,Y,16);oval('#8fd3ed',X,Y,14);
        for(let i=0;i<16;i++){
          const t=2*PI*i/16;
          line(i%2?white:cream,X,Y,X+15*cos(t),Y+15*sin(t));
        }
        ring(petrol,X,Y,16);ring(white,X,Y,15);ring(navy,X,Y,14);
        for(let i=0;i<16;i++){
          const t=PI*2*i/16,x=R(X+17*cos(t)),y=R(Y+17*sin(t));
          oval(ink,x,y,2);box(i%2?red:'#e82e49',x-1,y-1,3,3);
          box(peach,x-1,y-1,2);dot(white,x-1,y);
        }
        for(const d of [-1,1]){
          poly(ruby,X-1,Y,X+1,Y,X+11*d+1,42,X+11*d-2,42);
          line(red,X,Y,X+11*d,42);line(orange,X-1,Y,X-1+11*d,42)
        }
        box(ruby,24,26,7,2);box(orange,24,26,6);oval(ruby,X,Y,3);oval(red,X,Y-1,2);box(cream,X-1,Y-2,2);
        hedge(8,37,5,15,34,7,55,35,5,59,40,3);
        // Treasure Bay: pale colonnades, cyan-tiled terraces, peaked towers.
        box(ink,33,28,25,16);box(sand,34,28,23,14);
        poly(ink,32,28,38,23,53,23,59,28);poly(navy,34,27,39,24,52,24,57,27);
        line(snow,33,27,38,23,52,23);box(slate,37,25,16);
        for(let j=0;j<3;j++){
          box(petrol,34,29+4*j,22,3);box(ink,34,29+j*4,22);
          box(cream,34,32+j*4,22);
          for(let k=0;k<6;k++)box(white,35+k*4,29+j*4,1,3)
        }
        for(const [x,top] of [[36,27],[47,22],[56,26]]){
          box(ink,x-3,top-1,7,42-top);box(peach,x-2,top-1,5,42-top);
          box(cream,x-2,top-1,3,42-top);
          for(let y=top+1;y<39;y+=5)box(petrol,x-1,y,2,3);
          box(ink,x,top-9,1,6);
          poly(ink,x-5,top-2,x,top-8,x+5,top-2,x+3,top,x-3,top);
          line(snow,x-4,top-2,x,top-7);box(slate,x-2,top-3,5);box(cream,x-3,top,7)
        }
        // Dolphin Bay: ruby finials above sunlit coral arcades.
        box(ink,5,31,24,14);box(orange,6,31,22,13);box(sand,7,31,21,1);
        for(let i=0;i<3;i++)for(let j=0;j<4;j++){
          const x=8+j*5,y=32+i*4;
          box(ink,x,y+1,4,3);box(ink,x+1,y,2);box(petrol,x,y+2,4);box(cream,x,y+3,4)
        }
        for(const [x,y] of [[8,26],[17,28],[27,32]]){
          box(earth,x-3,y,7,44-y);box(orange,x-2,y,5,44-y);box(peach,x-2,y,1,44-y);
          for(let j=y+2;j<42;j+=4)box(ink,x-1,j,2,3);
          poly(ruby,x-3,y-3,x-2,y-5,x+1,y-6,x+3,y-3,x+2,y-1,x-2,y-1);
          box('#ff3441',x-2,y-4,3,3);box(white,x-2,y-4,2);box(cream,x-3,y,7)
        }
        // The curved ship's bow of Wonder World.
        poly(ink,21,42,38,40,53,36,59,37,56,45,49,47,25,47);
        line(white,22,42,38,40,53,36,58,37);line(foam,26,44,42,42,55,39,57,39);
        line(aqua,28,45,45,43,54,41);line(cream,24,46,50,46,55,44);
        hedge(6,43,4,12,44,4,18,43,3,58,44,4);
        line(red,45,38,53,36,58,37);box(white,23,48,16);box(foam,41,49,6);star(44,48);
        break;
      }
      case 'luchong':{
        surf(32,44,27,7);
        poly(pine,9,42,12,26,23,16,35,21,46,17,51,24,55,39,46,43);
        poly(slate,30,40,35,24,47,20,53,38,56,39,48,43);
        poly(cream,34,25,44,20,46,27,45,33,44,27,40,35,43,38,34,40);
        hedge(35,22,4,40,21,3,47,23,4,49,26,3);
        pavilion(41,20,8);
        poly(ink,6,42,7,27,13,12,20,8,26,9,34,20,40,37,46,45,24,47);
        poly(slate,9,39,12,19,21,12,28,15,36,25,38,38,44,46,11,45);
        poly(snow,9,36,11,24,17,14,25,13,28,20,29,30,32,27,35,36,37,44,17,40);
        poly(cream,10,33,12,20,18,14,24,14,27,26,24,24,23,32,21,21,18,29,15,38);
        line(navy,17,19,15,26,15,31);line(slate,23,23,24,33,22,39);
        line(white,30,26,31,34,35,41);
        hedge(9,27,4,11,20,4,15,15,5,20,11,6,26,13,4,30,17,4,33,22,4,36,26,3,5,37,3,8,40,5,14,43,5,22,44,4,27,45,3,50,36,4,54,40,3);
        rock(40,45,4);rock(49,43,3);box(white,29,47,10);star(54,46);break;
      }
      case 'gushan':{
        surf(32,42,28,8);
        poly(cream,4,32,9,29,36,26,52,31,60,44,51,46,28,43,13,39);
        poly(pine,5,31,10,24,21,19,33,21,48,26,56,37,56,43,48,44,26,40,9,35);
        hedge(8,30,4,12,24,5,17,20,5,23,20,4,29,23,6,37,23,5,46,27,5,52,32,5,53,36,5);
        pavilion(20,25,7);pavilion(39,30,6);
        hedge(10,31,4,17,29,5,25,28,5,31,27,4,40,33,6,45,32,4,49,36,5,52,39,4);
        line(jade,16,34,27,32,31,35,39,35,45,40);
        hedge(19,36,3,25,36,4,31,37,4,37,39,4,44,40,4);
        box(earth,14,37,11,3);box(gold,13,36,12,2);box(sand,14,36,9);
        line(tan,24,39,38,42,45,42);rock(54,44,4);rock(58,44,2);
        box(white,12,43,9);box(ink,15,44,5);box(white,35,47,7);star(7,39);star(48,48);break;
      }
      case 'jianshan':{
        surf(32,44,27,7);
        poly(petrol,4,39,8,30,15,24,19,27,31,18,38,24,46,19,55,28,59,37,58,43,11,44);
        poly(jade,5,40,14,26,20,32,27,24,47,21,53,32,59,36,58,42);
        poly(ink,7,42,15,34,20,19,28,8,32,4,36,7,42,16,45,27,56,41,48,45,12,44);
        poly(pine,16,34,19,30,24,16,32,6,36,8,42,20,44,29,51,38,46,41,22,39);
        poly(grass,14,38,21,22,24,15,32,6,36,9,43,28,37,22,34,23,36,30,33,29,28,35,24,41);
        poly(jade,31,9,35,10,42,25,37,19,34,16,34,20,37,28,33,25,30,29,29,21);
        poly(lime,15,39,23,22,28,12,32,7,32,15,28,23,29,29,25,30,24,36);
        poly(cream,19,33,24,19,29,12,30,12,27,19,27,22,23,28,24,24);
        line(white,29,15,26,23,22,29);line(snow,31,17,28,26,26,30);
        line(grass,32,8,34,10,35,15);line(jade,40,23,44,32,48,35);
        hedge(8,42,4,13,39,4,18,37,5,22,39,4,27,41,4,31,39,3,34,37,4,40,39,5,45,41,4,51,41,5,56,42,3);
        box(white,19,46,18);box(sea,31,47,12);star(10,46);break;
      }
      case 'starrytown':{
        surf(32,44,27,7);hedge(7,35,4,12,32,6,42,32,7,50,30,6,55,27,5);
        fir(7,34,17);fir(12,34,20);fir(51,28,15);
        poly(petrol,14,37,58,21,58,31,31,45,13,43);
        box(ink,46,30,4,12);box(snow,47,30,2,11);box(ink,56,26,3,14);box(white,56,26,2,13);
        line(ink,26,34,59,18,59,25,29,41);
        for(let i=0;i<6;i++)box(snow,34+5*i,31-R(2.4*i),1,6);
        line(white,29,33,59,18);line(aqua,32,37,59,23);line(white,33,37,59,24);
        oval(ink,25,39,19,7);oval(white,25,37,19,7);oval(tan,25,37,15,5);
        oval(orange,25,36,14,4);box(white,11,37,24);
        for(const x of [13,20,31,37]){box(ink,x-1,26,4,11);box(snow,x,27,2,10);box(white,x,26,1,10)}
        // Tensioned leaf canopy.
        poly(ink,11,28,8,23,9,18,14,13,26,9,46,3,42,10,39,18,37,27);
        poly(snow,12,27,9,23,10,18,15,14,27,10,44,4,40,11,37,25);
        poly(white,10,22,14,15,24,11,43,5,33,12,29,15,27,20,18,18);
        line(slate,11,25,17,18,26,14,36,11,44,5);
        line(navy,22,27,25,19,29,14,36,11,39,16);
        line(slate,16,14,22,15,27,19,31,25);line(white,32,23,35,15,36,11);
        oval(ink,25,28,19,6);oval(white,25,27,18,5);oval(aqua,25,27,16,4);oval(petrol,25,28,15,3);
        for(let j=11;j<=40;j+=4)box(snow,j,25,1,5);
        line(white,8,28,16,30,32,31,42,28);line(snow,12,27,20,24,33,24,40,26);
        hedge(8,41,4,14,43,4,47,43,3,53,42,5,58,39,3);star(39,47);break;
      }
      case 'sailing':{
        surf(32,43,28,8);
        const sail=(x,y,h,d)=>{
          const w=R(h*.58);
          poly(ink,x-w,y-4,x+w-2,y-4,x+w-7,y+1,x-w+4,y+2);
          line(cream,x-w+1,y-3,x+w-4,y-3,x+w-6,y-1,x-w+4,y);
          line(d,x-w+4,y+1,x+w-7,y);box(ink,x,y-h,1,h-3);
          poly(ink,x-w+2,y-6,x-1,y-h+2,x-1,y-5);
          poly(white,x-w+4,y-7,x-2,y-h+6,x-2,y-6);
          poly(snow,x-w+5,y-7,x-4,y-h+12,x-2,y-6);
          poly(d,x-w+4,y-7,x-w+7,y-12,x-2,y-16,x-2,y-11);
          poly(ink,x+1,y-h+5,x+w-4,y-5,x+1,y-6);
          poly(white,x+2,y-h+10,x+w-6,y-7,x+2,y-7);
          line(sand,x+3,y-h+16,x+w-7,y-8);
          poly(red,x+1,y-h,x+7,y-h+2,x+1,y-h+3);
          box(foam,x-w+4,y+3,w+3);box(sea,x-4,y+4,9)
        };
        sail(50,38,23,gold);sail(27,44,39,red);
        poly(earth,4,43,17,40,24,43,10,48,5,48);
        line(sand,4,43,17,40,22,43,8,46,4,46);
        for(const x of [5,18]){box(ink,x,38,2,7);box(cream,x,38,2)}
        star(50,46);star(7,28);break;
      }
      case 'moonbay':{
        surf(32,43,28,8);
        poly(sand,6,39,11,34,42,33,34,37,29,39,32,42,45,45,19,48,6,45);
        poly(cream,5,41,11,34,42,33,31,37,27,40,34,44,20,46,6,44);
        line(white,46,33,34,37,30,40,35,42,45,45,28,47);
        const palm=(x,y,h,dir)=>{
          const u=x+dir*R(h*.25),v=y-h;
          for(let j=-2;j<=2;j++)line(j<=-2||j>=2?ink:j===-1?sand:j===0?tan:earth,x+j,y,x+j+dir*2,y-R(.4*h),u+j,v+3);
          for(let j=3;j<h-4;j+=4)box(earth,x+dir*R(j*.24)-1,y-j,3);
          for(const d of [-1,1])for(let j=0;j<3;j++){
            const l=R(h*(.55-j*.1)),t=j===0?3:j===1?-4:9;
            const xy=(a,b)=>[u+d*R(l*a),v+b];
            poly(pine,...xy(0,0),...xy(.35,t-5),...xy(.78,t-5),...xy(1,t-1),...xy(1,t+4),...xy(.65,t),...xy(.55,t+2),...xy(.35,t));
            line(grass,...xy(0,-1),...xy(.38,t-5),...xy(.74,t-5),...xy(1,t));
            line(jade,...xy(.25,t-2),...xy(.55,t-3),...xy(.94,t));
            box(lime,...xy(.49,t-5),3)
          }
          oval(earth,u-2,v+2,2);oval(tan,u+1,v+3,2);box(gold,u,v+2,2);
        };
        palm(13,39,17,1);palm(28,42,28,1);
        hedge(7,41,3,12,42,3,20,41,4,26,43,3);
        line(lime,29,9,33,6,37,5,41,7);line(grass,25,14,29,12,34,12);line(lime,9,18,11,16,16,16);box(white,41,38,8);star(52,41);box(white,32,48,8);break;
      }
      case 'sakuravalley':{
        surf(32,43,28,8);
        poly(cream,5,37,14,28,36,30,32,34,36,40,47,45,26,48,11,45);
        poly(earth,9,45,22,37,21,32,11,28,26,28,30,31,30,37,23,46);
        poly(orange,10,45,21,37,20,32,13,29,25,29,29,31,28,37,21,46);
        for(let j=0;j<4;j++)line(cream,20-j*2,36+j*2,27-j*2,38+j*2);
        line(red,15,29,22,32,22,36,10,45);box('#ffb0bd',7,31,2);
        parasol(49,37,8,blue);parasol(37,42,11,red);
        poly(earth,6,39,10,24,7,17,13,20,16,27,20,16,24,19,15,31,10,40);
        const bloom=[grape,'#d95484','#fa86aa','#ffe2da'];
        for(const [x,y,r] of [[10,22,7],[19,20,7],[25,16,6],[17,12,7],[9,15,5],[22,11,4]])bush(x,y,r,bloom);
        box('#ffc3ca',9,18,3);box(white,17,10,2);dot(white,13,21);box('#ffa9bf',27,24,2);dot('#ffceda',30,17);
        hedge(7,40,4,13,37,3,12,32,3);star(53,44);break;
      }
      case 'redbeach':{
        surf(32,43,28,8);
        poly(petrol,4,32,12,24,21,20,25,22,34,17,39,18,54,27,59,36);
        poly(grass,7,30,12,25,19,22,25,25,33,18,39,20,53,29);
        poly(aqua,5,35,12,30,39,30,48,38,38,43,12,44);
        poly(red,12,31,31,30,43,24,56,34,60,42,52,47,31,51,17,49,32,45,37,41,34,37,26,33);
        poly('#ff8571',22,31,37,30,49,34,54,38,51,42,36,47,20,49,36,44,40,40,34,35);
        line(cream,10,31,25,32,35,36,38,40,35,44,17,49);
        line(white,8,32,25,33,34,37,36,40,32,44,15,48);
        line(peach,36,33,46,36,48,40,45,43);
        hedge(30,28,4,37,25,5,43,22,6,48,25,6,53,30,6,57,35,4);
        line(pine,9,29,14,25,20,24,26,27);line(jade,10,29,18,26,25,28);box(white,10,36,12);box(foam,18,40,11);box(white,6,42,6);star(15,39);
        box(peach,36,47,4);box(earth,50,43,2);box(cream,53,38,2);break;
      }
      case 'mingxing':{
        surf(32,42,28,8);hedge(10,29,6,16,24,7,24,19,7,32,20,6,39,23,5,47,25,6,53,29,4);
        poly(cream,9,28,23,20,38,27,54,30,57,36,41,31,32,34,35,39,30,47,17,47,6,41);
        rock(12,34,7);rock(20,29,6);rock(11,40,6);rock(23,41,8);rock(28,46,5);rock(35,30,5);rock(42,31,4);
        // Wooden dragon-back pump with repeated paddles.
        poly(ink,13,22,22,18,51,42,41,49,14,28);
        poly(aqua,14,23,22,19,49,41,41,46);
        for(let j=0;j<5;j++){
          const x=16+6*j,y=23+5*j;
          line(ink,x,y,x+7,y-4);line(gold,x,y-1,x+7,y-5);line(foam,x+3,y,x+5,y-1)
        }
        for(const [x,y] of [[14,23],[22,18]]){
          for(let j=0;j<4;j++)line(j===0?sand:j<3?tan:earth,x,y+j,x+28,y+23+j);
          for(let k=0;k<5;k++){
            box(earth,x+k*7-1,y+R(5.75*k)-2,3,8);box(gold,x+k*7-1,y+R(5.75*k)-2,2,7);box(cream,x+k*7-1,y+R(5.75*k)-2,3)
          }
        }
        box(white,46,35,10);box(white,51,38,4);box(ink,46,40,11,3);box(sand,47,40,9);box(tan,55,37,2,6);star(40,49);break;
      }
      case 'sunmountain':{
        oval(pine,31,44,27,6);oval(grass,31,43,26,5);
        poly(cream,21,47,30,38,39,40,46,48,32,50);
        hedge(8,40,5,13,31,5,53,31,6,56,41,5);
        function gable(x,y,w,h,wall,roof){
          const v=y-h;
          box(ink,x-w,v,2*w+1,h);box(wall,x-w+1,v,2*w-1,h-1);
          poly(roof,x-w-2,v+1,x,v-w-2,x+w+2,v+1);
          poly(wall,x-w+1,v,x,v-w+1,x+w-1,v);
          line(ink,x-w-2,v+1,x,v-w-2,x+w+2,v+1);
          line(cream,x-w,v,x,v-w,x+w,v);
          box(ink,x-1,v-2,3,3);box(aqua,x-1,v-2,1,2);
          box(ink,x-2,y-7,5,7);box(tan,x-1,y-6,3,5);dot(sand,x+1,y-3);
        }
        gable(13,41,7,12,sand,red);gable(22,40,6,15,cream,navy);
        box(ink,28,15,15,28);box(ruby,29,16,13,26);box(red,29,16,9,24);
        box(orange,29,16,2,24);box(orange,37,16,1,24);
        poly(ink,25,16,35,6,45,16,44,17,26,17);poly(navy,27,15,35,7,43,15);
        line(snow,26,15,35,6,37,12);box(sand,27,16,17);box(ink,35,2,1,6);dot(gold,35,2);
        for(const x of [32,38]){
          box(ink,x,20,3,8);box(ink,x+1,19,1);box(cream,x+1,20,1,6)
        }
        box(ink,28,28,15,2);box(sand,29,28,12);box(ink,31,33,4,10);box(snow,11,32,1,4);box(petrol,20,29,3,4);box(gold,21,29,1,4);box(sand,33,34,1,5);
        gable(45,44,9,14,red,navy);box(orange,39,33,2,10);box(orange,50,33,2,10);
        box(ink,35,33,20,3);for(let i=0;i<6;i++)box(i%2?red:cream,36+i*3,32,3,3);
        hedge(7,43,4,13,44,3,27,43,3,54,43,4);box(white,25,47,12);break;
      }
      case 'xiaowan':{
        surf(32,44,27,7);hedge(10,36,5,17,29,6,23,25,6,35,19,7,44,16,7,52,18,5,56,29,4);
        function villa(x,y,w,h){
          poly(ink,x,y,x,y-h,x+w-5,y-h-3,x+w,y-h,x+w,y-2,x+5,y+1);
          box(white,x+1,y-h,w-6,h);poly(snow,x+w-5,y-h,x+w-1,y-h-1,x+w-1,y-2,x+w-5,y);
          poly(cream,x+1,y-h,x+w-6,y-h-2,x+w-2,y-h,x+w-5,y-h+1);
          box(ink,x+3,y-7,4,7);box(ink,x+4,y-8,2);box(tan,x+4,y-5,2,5);box(blue,x+w-4,y-6,2,4);
          if(w>=17){box(petrol,x+8,y-7,3,6);box(petrol,x+9,y-8,1);box(gold,x+9,y-5,1,4)}
          if(h>14)for(let j=3;j<w-6;j+=5){box(earth,x+j,y-h+3,3,4);box(petrol,x+j+1,y-h+3,2,3);box(gold,x+j,y-h+6,3)}
        }
        villa(36,32,19,20);villa(20,34,20,13);
        hedge(12,38,4,25,35,3,34,32,4,51,31,4);
        villa(7,43,16,12);villa(35,42,21,14);
        for(let i=0;i<6;i++){box(slate,27-i,34+i*2,7,2);box(cream,27-i,34+i*2,7)}
        hedge(8,44,4,17,43,3,33,43,4,53,41,4,56,42,3);
        poly(white,13,45,42,42,55,46,37,50,19,49);
        poly(aqua,17,46,41,43,50,46,36,49,20,48);box(foam,26,46,10);star(43,46);break;
      }
      case 'guanglong':{
        oval(pine,32,45,28,5);oval(grass,32,45,26,4);poly(sand,17,49,31,31,35,31,48,49,31,52);
        for(let i=0;i<4;i++)box(cream,27-2*i,39+3*i,12+4*i);
        hedge(9,37,6,13,30,6,19,35,6,48,33,6,54,29,5,55,38,5);
        // Framed circular arches, traditional tiled eaves and a bronze bell.
        for(let j=0;j<=3;j++){
          for(let y=45;y>=17;y--){
            const x=R((23-j)*sqrt(1-((y-45)/28)**2));
            const c=[earth,tan,gold,earth][j];dot(c,32+x,y);dot(c,32-x,y)
          }
        }
        for(const x of [9,55]){box(ink,x-4,39,9,8);box(snow,x-3,40,7,6);box(slate,x-3,43,7,2);box(cream,x-4,39,9,2)}
        const gate=(y,w)=>{
          box(earth,35-w,y+2,2*w-5,5);box(gold,36-w,y+3,2*w-7);
          box(ink,37-w,y+6,2*w-9,2);
          poly(ink,32-w,y-3,36-w,y,28,y,32,y-3,36,y,28+w,y,32+w,y-3,28+w,y+3,36-w,y+3);
          line(slate,32-w,y-3,36-w,y,28,y,32,y-3,36,y,28+w,y,32+w,y-3);
          for(let x=36-w;x<30+w;x+=3)dot(sand,x,y+2)
        };
        gate(16,27);gate(8,22);
        box(ink,28,6,9,13);box(sand,29,7,7,11);box(earth,30,8,5,9);
        poly(ink,27,7,32,3,37,7);line(sand,28,7,32,4,36,7);dot(cream,32,2);
        box(gold,32,10,1,5);box(ink,32,19,1,5);
        poly(earth,26,33,28,27,29,24,32,22,35,24,38,33,35,35,28,35);
        poly(gold,27,32,29,26,31,24,34,25,36,32);box(sand,30,25,2,6);box(sand,27,32,10);box(ink,31,35,3,2);
        for(const x of [16,22,42,48]){
          box(earth,x,22,1,9);oval(ruby,x,26,2,3);box(red,x-1,24,3,5);box(orange,x-1,24,1,4);dot(gold,x,30)
        }
        for(const s of [-1,1]){
          line(earth,32+s*14,44,32+s*13,37,32+s*7,31);
          line(gold,32+s*13,44,32+s*12,37,32+s*7,32);
        }
        hedge(15,43,4,21,42,3,45,43,4,50,44,3);break;
      }
      case 'museum':{
        oval(pine,32,43,28,6);oval(grass,32,42,27,6);oval(lime,32,42,22,4);
        hedge(8,30,5,16,24,6,28,21,7,39,18,5,50,23,6,55,31,5);
        fir(13,28,17);fir(48,25,16);
        poly(sand,14,48,29,37,36,38,45,49,29,51);
        // Curved quadrangle with a terraced roof around the fossil courtyard.
        const shape=[5,29,9,25,24,21,36,15,44,15,49,18,51,22,50,29,57,30,60,32,60,36,54,39,40,37,26,35,14,36,7,34];
        for(let i=8;i>=0;i--){
          poly([cream,white,tan,earth,tan,tan,earth,tan,earth][i],...shape.map((k,j)=>j%2?k+i:k))
        }
        poly(petrol,15,28,26,24,37,19,42,19,45,21,44,26,37,29,24,30);
        poly(earth,18,27,28,24,40,20,44,21,43,23,39,22,28,26,24,29);
        oval(sand,37,29,10,4);oval(cream,37,28,9,3);oval(petrol,37,28,7,2);
        line(white,7,29,25,32,48,33,57,32);
        line(ink,9,36,15,37,21,37);line(petrol,9,39,15,40,21,40);
        line(ink,40,39,53,41,57,40);line(ink,45,43,54,44,57,43);
        box(ink,26,39,10,5);box(petrol,27,40,8,3);box(cream,25,38,12);box(snow,30,40,1,3);
        line(snow,20,29,32,25,38,24);box(white,26,44,11);box(cream,23,46,17);box(white,19,48,22);
        hedge(8,43,3,15,45,4,47,45,3,56,44,3);break;
      }
      case 'sbay':{
        surf(32,42,28,8);poly(petrol,5,32,15,23,24,25,31,18,45,21,58,28,54,38,12,33);
        poly(aqua,5,34,24,30,45,34,53,44,16,45,5,42);box(foam,8,36,10);box(white,10,40,6);
        poly(earth,11,49,16,40,25,34,31,30,26,23,32,16,39,13,51,19,59,33,59,43,51,47,37,49);
        poly(orange,12,48,16,40,25,35,31,30,30,38,25,42,27,37,21,41,17,48);
        line(sand,13,46,16,41,18,39,23,38,19,46);
        poly(grass,18,38,22,32,32,30,28,24,31,17,43,14,53,22,58,35,58,42,44,49,23,42);
        hedge(27,32,5,24,36,4,36,16,4,42,14,5,48,17,4,54,22,4,51,28,5,56,32,4);
        // S-curve narrows with distance toward the upper grove.
        const road=[40,48,49,45,52,42,52,39,48,36,32,32,28,30,27,27,29,24,36,21,44,20,46,17,43,14,37,13];
        for(const [c,d] of [[sand,5],[ink,4],[navy,3]]){
          for(let j=0;j<road.length-2;j+=2){
            const [x,y,a,b]=road.slice(j,j+4),m=R(d*(1-.64*j/road.length));
            for(let i=0;i<=18;i++)oval(c,R(x+(a-x)*i/18),R(y+(b-y)*i/18),m,Math.max(1,m-1))
          }
        }
        for(let i=0;i<road.length-2;i+=4){const [x,y,a,b]=road.slice(i,i+4);line(white,x,y,(x+a)/2,(y+b)/2)}
        hedge(34,27,3,40,26,4,22,40,4,30,40,5,37,41,4,28,44,3,56,45,4);box(white,8,43,6);star(11,38);break;
      }
      default:return sprite;
    }
    const colors=Object.create(null);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=x+y*W;
      const c=cells[i]||(((x>0&&cells[i-1])||(x<W-1&&cells[i+1])||cells[i-W]||cells[i+W])?ink:null);
      if(!c)continue;
      if(!colors[c])colors[c]=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255];
      image.data.set(colors[c],i*4);
    }
    ctx.putImageData(image,0,0);cached.set(id,sprite);return sprite;
  };
})();
