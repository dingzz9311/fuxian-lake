/* Fuxian, the short summer • hand-built cloud studies, gouache silhouettes
   and the little boats. One cropped transparent surface per orientation.
   The shoreline is traced once from the same V5 vertices as the landscape. */
(()=>{
 'use strict';
 const {sin,cos,PI,max,min,abs,round,floor,pow}=Math, tau=2*PI;
 function tile(w,h) {const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
 function gradient(c,x,y,X,Y,...stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function haze(c,x,y,r,tone){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,tone.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 function shape(c,col,path){c.fillStyle=col;c.fill(typeof path==='string'?new Path2D(path):path)}
 function wash(c,col,x,y,w,h,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
 let paper;
 function texture(c,w,h){
   if(!paper){
    const seed=random(1305);
    paper=tile(192,191);
    let q=paper.getContext('2d'),im=q.createImageData(192,191);
    for(let k=0;k<im.data.length;k+=4){let v=seed()>.48?255:25; im.data[k]=v;im.data[k+1]=v;im.data[k+2]=v;im.data[k+3]=seed()*14}
    q.putImageData(im,0,0)
   }
   c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,w,h);c.restore()
 }
 // One backlit thunderhead, painted from the darker core out to the glow.
 function summerCloud(c,x,y,k,h=k){
   c.save();c.translate(x,y);c.scale(k,h);
   const p=(s,d)=>shape(c,s,d);
   p(gradient(c,0,-54,36,3,'#fff8da','#ffe3bd','#ffeed4','#ffe4d6'),
    'M-85 2 Q-71 1-65-2 Q-58-7-50-7 Q-52-9-47-10 Q-43-19-33-18 Q-31-21-28-21 Q-30-24-25-26 Q-26-30-21-33 Q-21-37-15-38 Q-12-42-11-40 C-13-46-9-50-5-49 Q-4-57 2-56 Q6-59 10-57 Q20-59 23-54 Q29-55 31-51 Q40-50 41-41 Q47-39 46-35 Q53-33 51-29 Q57-26 55-21 Q62-23 62-19 Q65-20 67-17 C76-22 80-19 81-16 Q88-15 88-12 Q101-13 103-8 Q112-9 117-4 L143 0 Q69 1 56 6 L26 4 L-37 6 L-11 2Z');
   p('#fffcdf','M-8-48 Q-4-51-1-51 Q0-56 8-55 Q12-58 19-55 L16-54 Q20-55 23-53 Q19-53 16-51 Q10-54 8-52 Q0-53-1-48 L-4-46 Q-2-48-8-48 M-50-7 Q-47-11-44-10 Q-43-18-34-17 Q-31-19-25-19 Q-37-16-37-13 Q-43-12-44-9Z');
   p('#ffccaf','M13-49 Q22-54 26-49 Q31-51 32-46 C38-44 37-41 37-41 L34-42 Q36-39 34-39 Q33-44 27-43 Q25-48 19-45 Q21-49 13-49 M-11-34 Q-1-44 5-37 Q11-40 15-33 Q19-32 17-27 Q16-30 13-29 Q11-33 7-31 Q4-38-11-34');
   p(gradient(c,2,-40,9,4,'#bbcef2','#99c3ff','#b9d7ff','#dfeaff'),
    'M-57 1 Q-53-5-43-4 Q-41-12-32-11 Q-29-14-24-12 Q-21-20-15-19 Q-12-27-7-27 Q-5-30-1-29 Q4-34 8-31 Q8-35 7-35 Q14-33 14-28 Q19-30 22-23 Q24-23 25-19 Q31-23 31-27 Q26-26 26-30 Q22-32 24-36 Q21-38 18-38 Q23-41 26-38 Q31-39 31-36 Q38-36 39-31 Q45-29 44-25 Q51-24 50-18 Q53-19 57-15 Q60-15 60-12 Q69-15 70-10 Q73-13 76-11 Q79-15 81-12 L79-12 Q84-10 84-7 Q92-10 95-6 Q101-7 105-4 L125-1 Q63 4 53 5 L31 4 L9 6 L-10 4 L-41 5 L-24 1 Z');
   p('#ffefd4','M-36-6 Q-28-11-23-8 Q-20-14-15-13 Q-12-22-6-20 Q-3-26 2-22 Q8-23 10-17 Q14-16 14-13 Q16-14 19-13 Q12-12 12-9 Q9-14 7-12 Q4-16 1-13 Q-3-19-9-14 Q-9-11-11-11 Q-17-12-20-6 L-22-3 Q-28-8-36-6 M29-6 Q32-14 40-13 Q40-15 44-15 Q48-17 52-12 Q49-13 49-11 Q46-13 44-12 Q44-11 40-9 Q33-10 29-6 M-4-36 Q0-39 4-36 Q0-37-4-36 M-23-19 Q-23-24-17-24 L-21-21Z');
   p('#a4caf8','M-28 2 Q-18-4-14-1 Q-10-7-5-6 Q1-11 5-4 Q11-7 15-1 Q26-6 33-2 Q39-9 50-5 Q56-4 59-1 Q62-3 66 0 L82 2 L35 5 L28 2 L-3 3Z');
   p('#ffe5c9','M43-8 Q53-11 57-7 Q60-8 62-6 Q56-6 54-5 L51-7Z M-71-5 L-58-7 L-56-6Z M-53-14 L-48-16 L-49-14Z M-33-30 Q-32-34-29-33 L-30-32Z M8-42 L11-45 L17-43 L13-42Z M45-47 Q51-47 51-43 Q48-46 45-47Z');
   p('#fffadc','M-108 4 L-37-1 L-32 0 L-12-2 L-25 1 L-54 2 L-43 3Z M-57-5 L-23-7 L-42-5Z M-71-12 L-53-13 L-62-12Z M-4-6 L21-10 L30-9 L41-10 L22-7 L24-8Z M62-17 L104-14 L70-15Z M2 4 L38 1 L16 5Z');
   c.restore();
 }
 function mountains(c,w,y,height,phase,colors){
   const rng=random(phase*421+353), peaks=[],p=new Path2D();
   for(let i=-10;i<w+25;i+=1.65){
     let a=i/(82+phase*6)+phase;
     let h=(.44*sin(3.14*a)+.29*sin(5.2*a+1)+.2*cos(13*a)+.09*sin(24*a+4)+.05*cos(51*a)+.085*rng())*height;
     if(i===-10) p.moveTo(i,y+h);else p.lineTo(i,y+h);
     peaks.push([i,y+h])
   }
   p.lineTo(w+25,155);p.lineTo(-10,155);p.closePath();
   shape(c,gradient(c,0,y-height*.7,0,y+height,colors[0],colors[1]),p);
   c.save();c.clip(p);
   for(let [x,v] of peaks){
     if(rng()>.72)continue;
     const d=rng()*height,z=height*(.28+rng()*.9);
     c.beginPath();c.moveTo(x,v-2);c.lineTo(x+.8*d,v-2);c.lineTo(x+d+z*.5,v+z*.4);c.lineTo(x+d*.26,v+z*.21);c.lineTo(x+z,v+z*.74);c.closePath();c.fillStyle=rng()<.42?colors[2]:colors[3];c.fill()
   }
   c.restore()
 }
 window.skyline=(can,w,h)=>{
   if(!(h>0&&w>0)||can._view===w+'-'+h)return;
   can._view=w+'-'+h;
   can.width=round(w*2);can.height=round(h*2);
   const c=can.getContext('2d'),W=125*w/h;
   c.scale(can.width/W,can.height/125);
   if(window.nightMode){
     const seed=random(586),winter=window.winterMode;
     c.fillStyle=winter?gradient(c,0,0,0,100,'#041a3d','#0c3463','#3166a1','#81b3dc','#e3edf8'):gradient(c,0,0,0,90,'#091636','#182657','#43386f','#a15278','#ffac75');c.fillRect(0,0,W,125);
     haze(c,W*.66,82,57,winter?'#dbf4ff69':'#ff994986');
     for(let j=0;j<W*.42;j++){
       let x=W*seed(),y=seed()*64;
       wash(c,j%3?'#fffbe5af':'#a1cfffff',x,y,.25+seed()*.44,.47);
       if(!(j%18)){wash(c,'#ffdeb7',x,y,.24,2);wash(c,'#fff3bb',x,y,1.6,.27)}
     }
     const mx=W*(winter?.52:.58),my=winter?54:38;
     haze(c,mx,my,winter?38:22,winter?'#e3f4ff99':'#ffd7a13b');
     c.beginPath();c.arc(mx,my,6,-.28,4.41);c.bezierCurveTo(mx-3,my+1,mx+3,my+3,mx+5.83,my-1.66);c.fillStyle='#fff6cb';c.fill();
     if(winter){
       mountains(c,W,79,14,5,['#a9cbe9','#deeffd','#dbedffad','#7598c463']);
       mountains(c,W,88,16,3,['#4776a7','#abccee','#e3f1ff7a','#274e8556']);
       mountains(c,W,101,18,2,['#224978','#5985b0','#c6e6ff88','#203e6556']);
       mountains(c,W,114,15,4,['#102e54','#325886','#95bcee55','#0d2d5155']);
     }else{
     mountains(c,W,79,13,5,['#6a5688','#995875','#e9947e66','#4f427c44']);
     mountains(c,W,89,13,3,['#40396e','#61507a','#846da34f','#26265956']);
     mountains(c,W,99,16,2,['#20284f','#263762','#6576a03d','#1a21453d']);
     mountains(c,W,109,12,4,['#112344','#1f3453','#46487c44','#0c1b3d4d']);
     }
     c.globalCompositeOperation='destination-in';c.fillStyle=gradient(c,0,91,0,125,'#000','#000b','#0000');c.fillRect(0,0,W,125);
     return
   }
   c.fillStyle=gradient(c,0,0,0,95,'#1460d0','#2782f5','#59b5fa','#ade4ff','#ffe9c5');c.fillRect(0,0,W,125);
   haze(c,W*.85,51,159,'#ffd5956d');
   const rand=random(730);
   for(let j=0;j<W/12;j++){
     const x=rand()*W,y=rand()*63;
     wash(c,j%3?'#c0e8ff26':'#fff4ce4d',x,y,3+rand()*22,.2+rand()*.6,-.1)
   }
   summerCloud(c,12,88,.92,.49);
   summerCloud(c,W*.45,82,-.53,.34);
   if(W>530)summerCloud(c,W*.36,78,1.03,.78);
   if(W>810)summerCloud(c,W*.17,81,-1.2,.6);
   if(W>1020)summerCloud(c,W*.54,81,1.55,1.07);
   summerCloud(c,W-12,77,1.24,1.43);
   summerCloud(c,W-min(W*.36,220),77,min(.94,W/390),min(.91,W/408));
   summerCloud(c,W-66,79,-.92,.45);
   haze(c,W-93,73,45,'#fff3bc87');
   // A jet trail disappearing behind the hills.
   shape(c,'#f8fff296','M'+(W*.6-57)+' 55l84 -30l-70 26z');
   mountains(c,W,79,13,5,['#729fe3','#acd6f5','#fde6db55','#2d6aba33']);
   mountains(c,W,88,14,3,['#448dc1','#7ecfce','#bfece16a','#116ab043']);
   mountains(c,W,99,17,2,['#22899c','#89c895','#ddffab44','#12657c43']);
   mountains(c,W,109,12,4,['#69b883','#c9e995','#e8f58a55','#18866f36']);
   texture(c,can.width,can.height);
   c.globalCompositeOperation='destination-in';c.fillStyle=gradient(c,0,92,0,125,'#000','#000b','#0000');c.fillRect(0,0,W,125);
   c.globalCompositeOperation='source-over'
 };
})();
