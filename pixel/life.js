/* Summer on the lake: integer sprites on a transparent low-rate surface.
   Offshore row bounds are delta-coded from the source coastline, inset ~2 pixels.
   This avoids per-frame pixel reads, per-frame allocation, and CSS water masks. */
(() => {
  'use strict';
  const rows={"plan":[357,505,512,-5,8,-4,5,-19,3,-1,9,-1,6,-7,3,-5,6,-5,4,-3,4,-1,3,-1,3,-3,2,-1,1,-3,2,-1,2,0,1,-1,0,-1,0,-2,0,0,0,0,0,0,1,1,1,0,2,0,1,0,1,-1,1,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,-1,0,-1,0,-2,0,-1,1,-1,0,0,0,0,0,1,0,0,1,0,0,1,-1,0,0,1,0,0,0,1,0,0,1,2,1,1,1,0,0,1,1,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,-1,0,-1,-2,0,-1,1,0,0,-1,0,-1,0,0,0,-1,0,0,-1,0,0,0,0,0,0,0,-1,0,0,1,-1,2,0,0,0,1,0,2,0,3,0,1,0,0,-1,0,-1,0,0,-1,-1,-1,0,0,1,-1,0,-3,2,-4,1,-1,0,0,0,-1,-1,-1,-1,0,0,0,0,1,0,0,-1,-1,0,-1,-1,-1,0,-1,-1,0,0,0,0,1,0,2,-1,1,-1,-1,0,0,1,0,0,0,0,-1,0,0,0,-1,0,-1,0,-1,0,0,0,0,-1,-1,0,0,0,0,0,0,0,0,0,0,1,0,1,-1,0,-1,0,0,1,0,1,1,1,0,0,0,0,1,0,-1,0,0,0,0,0,0,1,-1,0,0,0,0,1,0,0,0,1,0,1,1,0,0,1,1,1,0,1,0,0,0,1,0,1,-1,0,0,1,-1,0,0,1,-1,0,-5,1,-1,0,0,0,0,0,0,1,0,1,0,1,-3,1,-1,1,-4,1,-4,0,-1,0,-1,1,-17,0,-2,1,-1,0,0,0,-1,1,-1,1,0,0,-1,0,-1,1,0,0,0,0,0,1,-1,0,0,0,0,1,-1,0,0,0,0,0,1,0,0,-1,0,0,0,1,0,0,0,0,-1,1,0,0,0,1,0,0,0,0,-1,0,0,1,0,1,0,1,0,1,1,0,1,0,-1,1,-1,0,-1,0,-1,0,0,0,0,-1,0,0,-1,0,0,0,0,0,-1,0,-1,0,-1,0,-1,-1,-1,-1,-2,0,-1,0,0,-1,0,0,1,0,1,0,-1,0,0,0,0,1,0,0,0,0,0,-1,-1,-1,0,0,-1,-1,0,0,-1,1,0,0,-1,0,0,0,0,-1,0,-1,-1,-1,0,1,0,0,0,1,0,0,0,0,0,-1,-1,0,0,0,-1,0,0,0,0,0,0,0,1,-1,2,-1,1,-3,0,0,1,0,1,0,1,1,1,1,0,0,0,0,0,-1,0,-1,0,-2,0,0,0,-1,0,-1,0,-2,0,-1,0,-1,0,-1,1,0,1,-1,0,0,0,0,-1,-1,0,1,0,0,0,1,-1,0,-1,0,0,0,0,-1,0,0,1,-1,0,0,1,-1,1,-1,1,-1,0,0,-1,0,-1,1,-1,0,-1,0,0,0,0,0,0,0,-1,0,0,-1,0,-1,0,-1,0,-1,-1,0,-1,-1,0,-1,0,-1,1,0,0,-1,0,0,0,-1,-1,-3,0,0,0,0,-1,0,0,0,0,0,-1,0,0,0,-1,0,0,-1,-1,-3,-1,6,0,4,0,1,0,1,0,0,-1,1,-1,-1,0,0,0,-1,0,-1,-1,-4,-1,-14,-1,0,-1,0,-1,-1,0,-1,0,-2,0,-1,0,-2,0,-6,0,-1,-1,0,0,-1,-1,0,-1,0,-1,0,-1,1,0,0,-1,0,0,0,0,0,-1,0,0,0,0,0,-1,0,0,0,0,0,0,0,0,-1,0,0,-1,0,-1,1,0,0,0,1,0,1,-1,1,0,1,-2,1,-3,0,-1,1,-1,4,0,1,0,0,0,2,-1,1,0,1,-1,1,0,2,0,1,-1,1,0,0,0,1,-1,0,-1,0,-1,0,-1,1,0,0,-1,0,0,0,0,0,0,0,-1,0,0,0,-1,20,0,-20,-24,-1,-2,0,-1,0,0,0,-4,0,-1,0,-1,0,-1,1,-1,1,-2],"design":[356,777,789,0,4,-1,2,-4,6,-1,2,-1,2,-1,2,-12,2,-2,2,-1,2,-1,1,0,2,-1,5,0,2,-1,2,0,1,0,2,0,2,0,1,-1,1,-1,1,-1,1,-3,3,-5,1,-1,2,-1,2,-2,2,-3,1,-5,2,-3,1,-1,1,-7,1,-2,1,0,1,0,1,-1,1,-2,1,-3,1,-6,0,-3,1,-6,1,-1,1,-1,1,-2,1,-3,1,-3,1,-2,1,-1,1,0,1,-1,1,-1,0,0,1,0,1,-1,1,-1,1,-3,1,-1,1,-1,0,0,1,-1,1,-1,0,0,1,-1,1,0,0,0,1,-1,0,0,0,-1,0,0,1,-1,-1,-1,-3,-1,-1,-1,0,-1,0,0,0,0,0,0,1,0,0,-1,-1,-1,0,-1,-2,0,-3,-1,-2,-1,-1,0,0,-1,-2,-1,-1,-1,-1,-1,-5,-1,-1,-2,0,-1,0,-3,0,-1,-1,-1,-1,-1,-2,0,-3,-1,-1,-2,0,-1,-11,0,-4,0,-2,0,-1,-1,0,-1,0,-1,0,-4,0,-3,0,-1,0,-5,0,-4,-20,-2,-2,-1,-7,-1,-1,-6,0,-2,0,-1,-1,-7,-3,0,-8,-1,-86,-3,-3,-2,-5,-1,-1,-11,-1,0,-2,-1,-3,-23,-3,-1,-3,-1,-1,-4,-1,-9,-8,-1,-1,-1,-17,-1,-1,-14,0,-11,-4,-1,-1,-3,-6,1,-5,1,-4,0,-2,1,-2,-1,-5,0,-1,-1,0,-1,0,-4,0,-54,-1,-1,0,0,-1,0,0,1,0,0,-2,0,-2,0,-2,0,-2,0,-1,0,-1,0,-1,0,-1,0,-4,0,-4,0,-2,-1,-1,-1,0,-1,0,-1,0,-2,-9,-1,-3,-2,-3,-3,-4,-2,-2,-2,-1,-2,-4,1,-4,8,-5,2,-5,6,-6,4,-10,1,-2,1,-3,0,-12,1,-4,1,-1,3,-4,1,-19,2,-5,1,-4,0,-11,1,-4]};
  const {floor:F,round:R,abs:A,sin,cos,PI,max,min,pow}=Math;
  const tau=PI*2, navy='#173956',foam='#dffff3',white='#fffef1',ice='#a4e8f6';
  const pigment=['#fb593f','#ffd052','#32d1db'];
  function tile(w,h){
    const can=document.createElement('canvas');can.width=w;can.height=h;
    return can;
  }
  function brush(c){
    return (x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
  }
  // A toroidal field of moving caustics, rendered only once.
  const shimmer=()=>{
    const s=tile(256,128),c=s.getContext('2d'),p=c.createImageData(256,128);
    for(let j=0;j<128;j++){
      const y=j*tau/128;
      for(let i=0;i<256;i++){
        const x=i*tau/256,k=(i+256*j)*4;
        const f=.48*sin(2*x+3*y+.65*sin(x-2*y))+.34*cos(3*y-x+sin(x+2*y))+.18*sin(3*x-y*7+.6*cos(y*3));
        p.data[k]=f>0?91:6;p.data[k+1]=f>0?253:97;p.data[k+2]=f>0?250:206;
        p.data[k+3]=R(A(f)*8)*7;
      }
    }
    c.putImageData(p,0,0);
    return s;
  };
  function sail(index){
    const s=tile(31,28),pt=brush(s.getContext('2d')),wide=index===0;
    const height=[19,16,14][index],w=[11,9,8][index];
    const tone=pigment[index];
    pt(15,22-height,1,height,navy);pt(16,22-height,6,1,navy);pt(16,21-height,5,2,tone);pt(21,22-height,2,1,tone);pt(16,23-height,2,1,tone);
    for(let j=0;j<height-3;j++){
      const k=j/(height-4),y=24-height+j,w1=R(w*k),w2=R((w-3)*k);
      pt(15-w1,y,w1+1,1,navy);
      if(w1>=2){
        pt(16-w1,y,w1-1,1,k>.60&&k<.77?tone:white);
        if(w1>3&&k>.77)pt(15-F(w1*.45),y,F(w1*.45),1,ice);
      }
      if(j<3)continue;
      pt(16,y,w2+1,1,navy);
      if(w2>=2)pt(16,y,w2-1,1,k>.86?ice:white);
    }
    pt(15-w,21,w*2-2,1,navy);pt(15-w,22,2*w+1,1,white);
    pt(16-w,23,2*w-2,1,navy);pt(18-w,24,2*w-6,1,navy);
    pt(16-w,22,w+1,1,tone);pt(21,22,2,1,ice);
    if(wide){pt(5,22,2,1,white);pt(18,20,2,1,white)}
    return s;
  }
  function gull(frame){
    const canvas=tile(23,17),pt=brush(canvas.getContext('2d'));
    for(const d of [-1,1]){
      for(let u=0;u<=9;u++){
        const phase=[-1,-.55,0,.65,1,.5,0,-.55][frame];
        const k=u/9,y=R(8+phase*k*5-2.25*sin(k*PI));
        pt(10+d*u,y+1,1,u<6?2:1,navy);
        pt(10+d*u,y,1,u<6?2:1,u>7?navy:white);
      }
    }
    pt(9,9,5,2,navy);pt(10,8,5,2,white);pt(13,8,1,1,navy);pt(15,9,2,1,'#ff9444');
    return canvas;
  }
  function cloud(){
    const s=tile(110,46),pt=brush(s.getContext('2d'));
    for(const [x,y,r] of [[24,26,12],[37,21,15],[62,23,14],[49,18,17],[75,25,10],[87,29,7]]){
      for(let i=-r;i<=r;i++){
        const h=R(Math.sqrt(r*r-i*i)),b=R(h*.25);
        pt(x+i,y-h,1,h+b+6,'#a2d3ee');pt(x+i-1,y-h,1,h+b+3,'#d4f3f7');
        pt(x+i-1,y-h,1,h+1,white)
      }
    }
    pt(4,33,24,2,'#c9e9f0');pt(37,40,28,1,'#a2d3ee');pt(76,33,28,2,'#d4f3f7');pt(10,32,8,1,white);
    return s;
  }
  let waves,clouds;
  window.lakeLife=(canvas,stage,isWide)=>{
    canvas.width=stage.w;canvas.height=stage.h;
    const c=canvas.getContext('2d'),pt=brush(c),[mx,my]=stage.mid;
    c.imageSmoothingEnabled=false;
    if(!waves)waves=shimmer();
    if(!clouds&&isWide)clouds=cloud();
    // One clip region for moving water. The source shore is never stretched.
    const data=isWide?rows.design:rows.plan;
    let x0=stage.w,x1=0,y0=data[0],y1=y0,l=0,r=0;
    const mask=new Path2D();
    for(let i=1;i<data.length;i+=2){
      l+=data[i];r+=data[i+1];mask.rect(l,y1,r-l,1);x0=min(x0,l);x1=max(x1,r);y1++;
    }
    const birdFrames=Array.from({length:8},(_,i)=>gull(i));
    const boats=stage.seaPaths.map(([[ax,ay],[bx,by]],i)=>{
      const off=isWide&&i===2?4:0;
      const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
      return {i,s:sail(i),ax,ay:ay+off,dx,dy,length,
        speed:[4.25,3.4,2.6][i]/length,dir:i===1?-1:1,ref:0,p:[.38,.73,.29][i],flash:-1e4};
    });
    function position(b,ms){
      const u=max(0,ms-b.ref)/1000;
      const boost=b.ref===b.flash?.44*(1-pow(1-min(u/.87,1),3)):0;
      const f=(b.p+b.dir*(u*b.speed+boost))%2,t=f<0?f+2:f;
      const d=b.dir*(t>1?-1:1),p=t>1?2-t:t;
      b.x=R(b.ax+b.dx*p);b.y=R(b.ay+b.dy*p);
      b.d=d;b.mix=p;
    }
    function tap(x,y,ms){
      for(const b of boats){
        position(b,ms);
        if(Math.hypot(x-b.x,y-(b.y-8))>20)continue;
        b.p=b.mix;b.dir=b.p>.5?-1:1;
        b.flash=ms;b.ref=ms;
        return true;
      }
      return false;
    }
    function water(t){
      const sx=x0-R(7*t)%256,sy=y0-R(5*t)%128;
      for(let yy=sy;yy<y1;yy+=128)for(let xx=sx;xx<x1;xx+=256)c.drawImage(waves,xx,yy);
      for(let j=0;j<stage.glints.length;j++){
        const a=stage.glints[j],phase=a[2]+t*(1.43+(j%7)*.22),v=sin(phase),x=a[0]+R(sin(t+j)*2),y=a[1];
        if(v<-.5)continue;
        pt(x-4,y,3+R(v*2),1,'#79e9f3');
        pt(x+1,y-1,2+R(v*1.7),1,v>.57?white:'#bcfdf1');
        if(v>.75){
          pt(x+2,y+2,3,1,ice);
          if(j%3===1&&v>.9){pt(x,y-3,1,5,white);pt(x-2,y-1,5,1,white)}
        }
      }
    }
    function ship(b,ms){
      const t=ms/1000,age=ms-b.flash,surge=age<900;
      const x=b.x,y=b.y,ux=b.dx*b.d/b.length,uy=b.dy*b.d/b.length,k=ux<0?-1:1;
      c.save();
      for(const d of [-1,1]){
        for(let j=0;j<(surge?15:8);j++){
          const u=(j*2+t*(surge?30:9))%(surge?28:16),s=d*(3+u*.18);
          const px=x-ux*(u+4)-uy*s,py=y-uy*(u+3)+ux*s*.6;
          if((j+d)%4===0)continue;
          pt(px,py,1+(j%3),1,j%3===1?foam:'#6de9f6');
        }
      }
      if(surge){
        for(let j=0;j<7;j++){
          const a=age*.0011+j*.146,dy=4*sin((a%1)*PI);
          pt(x-ux*(5+j*1.5)+cos(j)*5,y-uy*(5+j)-dy,2,1,white)
        }
      }
      pt(x-8,y,16,1,foam);pt(x-6,y+1,12,1,'#126d9b');
      c.globalAlpha=.58;
      for(let i=0;i<5;i++)pt(x-4+R(sin(t*6+i)*2)+F(i/2),y+2+i,7-i,1,i%3===1?pigment[b.i]:foam);
      c.restore();
      c.save();c.translate(x,y+R(sin(t*3+b.i)*.7));c.scale(k,1);c.drawImage(b.s,-15,-24);c.restore()
    }
    function sky(t){
      if(isWide){
        c.globalAlpha=.77;
        for(let j=0;j<3;j++){
          const x=mx+((t*(3+j)+j*219+74)%790)-470,y=my+[-155,128,-199][j]+R(6*sin(t*.22+j));
          c.drawImage(clouds,x,y,j===1?94:79,j===1?39:33);
        }
        c.globalAlpha=1;
      }
      for(let i=0;i<(isWide?3:2);i++){
        const m=i===1?-1:1,x=mx+m*(R((t*(12+2*i)+[248,400,226][i])%620)-310);
        const y=my+(isWide?[24,-50,32]:[-87,65])[i]+R(sin(t*.43+i)*7-(x-mx)*(isWide?.26:.11));
        const u=(t*1.22+i*.47)%2.9,frame=u<1?F(u*8):1;
        c.save();c.translate(x,y);c.scale(m,1);c.globalAlpha=.91;
        c.drawImage(birdFrames[frame],-10,-8,i===2?13:19,i===2?10:14);c.restore();
      }
    }
    function paint(ms){
      c.clearRect(mx-510,my-235,1020,470);
      c.save();c.clip(mask);
      water(ms/1000);
      for(const b of boats){position(b,ms);ship(b,ms)}
      c.restore();sky(ms/1000);
    }
    return {paint,tap};
  }
})();
