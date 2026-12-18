/* Lakeside summer • 480×780 original pixel scene. The attractions are an
   illustrated guide, not surveyed footprints. All coordinates are scene pixels. */
window.drawPark = function drawPark(canvas) {
  const W=480,H=780, tau=Math.PI*2, {round:R,abs,sin,cos,sqrt,max,min,floor:F}=Math;
  canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d',{alpha:false});
  const frame=ctx.createImageData(W,H), rgba=new Uint32Array(frame.data.buffer);
  const colors=Object.create(null);
  function c(k) {
    if(typeof k==='number') return k;
    if(!colors[k]){
      const n=parseInt(k,16);
      colors[k]=(0xff000000 | (n&255)<<16 | n&0xff00 | n>>>16)>>>0;
    }
    return colors[k];
  }
  let dx=0,dy=0;
  let seed=1286, pixels=rgba;
  function r(n) {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return F((seed/4294967296)*n)}
  function pick(s){return s[r(s.length)]}
  const navy='173956', dark='143754', white='fffdf1', sand='ffe7ab', cream='fff5d4', red='eb3c42', gold='ffbf42';
  const grad=(a,b,t)=>{
    a=c(a);b=c(b);t=max(0,min(1,t));let v=0xff000000;
    for(let i=0;i<24;i+=8)v|=R(((a>>>i)&255)*(1-t)+((b>>>i)&255)*t)<<i;
    return v>>>0;
  };
  function dot(x,y,k){x=R(x+dx);y=R(y+dy);if(x>=0&&y>=0&&x<W&&y<H)pixels[y*W+x]=c(k)}
  function rect(x,y,w,h,k){
    x=R(x+dx);y=R(y+dy);let z=min(x+R(w),W),d=min(y+R(h),H);x=max(x,0);
    if(z<=x)return;
    k=c(k);for(let j=max(y,0);j<d;j++)pixels.fill(k,W*j+x,W*j+z);
  }
  function line(x,y,X,Y,k,d=1){
    k=c(k);let n=R(max(abs(X-x),abs(Y-y)))||1;
    for(let i=0;i<=n;i++){
      let p=R(x+(X-x)*i/n),q=R(y+(Y-y)*i/n);
      if(d===1)dot(p,q,k);else rect(p,q,d,d,k);
    }
  }
  function path(p,k,d=1){for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1],k,d)}
  function oval(x,y,a,b,k){
    for(let i=-b;i<=b;i++){
      let w=R(a*sqrt(1-i*i/(b+.25)**2)); rect(x-w,y+i,2*w+1,1,k);
    }
  }
  function poly(p,k){
    let y0=H,y1=0;
    for(let i=1;i<p.length;i+=2){y0=min(y0,p[i]);y1=max(y1,p[i])}
    for(let y=Math.ceil(y0);y<=y1;y++){
      let xs=[];
      for(let i=0,n=p.length;i<n;i+=2){
        let j=(i+2)%n;
        if((p[i+1]<=y)!==(p[j+1]<=y))
          xs.push(R(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,k);
    }
  }
  function band(y,Y,a,b){for(let j=y;j<Y;j++)rect(0,j,W,1,grad(a,b,(j-y)/(Y-y)))}
  function cloud(x,y,w,s){
    // Stepped cumulus shelves, blue reflected light and warm sun-facing crowns.
    let forms=[];
    for(let i=0;i<13;i++) {
      let t=i/12, h=R(s*(.16+sin(t*Math.PI)*(.38+.36*sin(t*10+4)+r(20)/100)));
      h=max(4,h);forms.push([R(x+w*t),y-R(h*.45),R(h*.66)+r(4),R(h*.7)]);
    }
    for(let [a,b,l,h] of forms)oval(a,b,l,h,'e8ffff');
    for(let [a,b,l,h] of forms){
      oval(a+1,b+3,l,h,'beebfb');
      oval(a-2,b-2,l-1,h-2,'fffef6');
      oval(a-3,b+1,l-2,h-2,'fffef6');
    }
    for(let [a,b,l,h] of forms){
      oval(a+3,b+R(h*.46),max(2,l-1),max(2,R(.72*h)),'d7f6fc');
      oval(a+1,b+R(h*.76),l+3,max(2,R(h*.56)),'b4e6fb');
    }
    for(let i=0;i<38;i++)rect(x-22+r(w+16),y-2+r(7),12+r(40),r(3)+1,pick(['aadafa','cef1fc','eefdfb']));
    for(let i=0;i<7;i++)rect(x-36+r(w+60),y-5-r(16),r(18)+3,1,'efffff');
  }
  function ridge(y,a,k,light){
    let walk=0;
    for(let x=0;x<W;x++){
      walk=walk*.89+r(3)-1;
      const Y=R(y+walk+a*(sin(x*.026+y)*.61+sin(x*.073+y*.33)*.24+sin(.151*x)*.11));
      rect(x,Y,1,116-Y,k);
      if(sin(.095*x+y)+sin(.152*x+y)>.04){
        for(let j=0;j<3;j++)line(x,Y+r(4),x-r(8),Y+r(10),light);
        line(x,Y+2,x-15,Y+12+r(6),light);
      }
    }
  }
  const green=['185b52','21845d','3ba862','79c74e','c4e666'],
        jade=['10495a','176563','20866b','4eae65','a4d951'],
        leaf=['235a54','388248','71ac3c','a9d949','dfeb73'],
        pine=['134460','176068','248573','40a674','83cc64'];
  function crown(x,y,s,p=green){
    oval(x,y+1,s,s,p[0]);
    for(let i=0;i<8;i++){
      let a=i*tau/8, t=R(s*.55+r(2));oval(x+cos(a)*t,y+sin(a)*t,max(1,R(s*.46)),max(1,R(s*.47)),sin(a)>.6?p[0]:p[1]);
    }
    for(let i=0;i<s*.88;i++){
      let a=R(x+r(s*1.45)-s*.7),b=R(y+r(s*1.15)-s*.79);
      let z=max(1,R(s*.22)+r(2));oval(a,b,z+1,z,p[2]);
      oval(a-1,b-1,z,z-1||1,p[3]);rect(a-1,b-z,1+r(3),1,p[4]);
    }
    if(s>4)for(let i=0;i<s;i++)rect(x+r(s*2)-s,y+r(s*2)-s-1,2,1,p[r(4)+1]);
  }
  function woods(x,X,y,s,n){
    for(let i=0;i<n;i++)crown(x+r(X-x),y+r(6),s+r(4),pick([jade,pine,green,leaf]));
  }
  function palm(x,y,h){
    let m=R(h*.39),u=x-R(h*.15),v=y-h;
    oval(x+2,y,4,1,'778841');
    line(x,y,u,v,'764b43',2);line(x,y,u,v,'e4a25d');
    for(let d of [-1,1])for(let j=0;j<3;j++){
      const a=m*(1-j*.17),b=m*(.07+j*.31);
      for(let i=0;i<a;i++){
        let z=i/a, py=R(v-4*b*z*(1-z)+(1-j)*z*z*m*.71);
        rect(u+i*d,py,1,R(1+2*sin(z*3))+1+i%2,'164a49');
        rect(u+i*d,py-1,1,2,pick(['218457','2c9556']));
        if(i<a*.8)dot(u+i*d,py-1,j===0?'7cba3e':'c5e157');
      }
    }
    rect(u-1,v,2,2,'a45a31');
  }

  function parkway(points,w,k=sand){
    for(let i=2;i<points.length;i+=2){
      let [a,b,d,e]=points.slice(i-2,i+2), l=R(Math.hypot(d-a,e-b));
      for(let j=0;j<=l;j++)oval(a+(d-a)*j/l,b+(e-b)*j/l,w,R(w*.59),k);
    }
  }
  function water(x,y,a,b){
    oval(x,y+1,a+2,b+2,'975f43');oval(x,y,a+2,b+1,'fff0be');oval(x,y,a,b,'15809e');
    oval(x,y+1,a-1,b-1,'20cfdd');
    for(let i=0;i<a*.9;i++)rect(x+r(a*1.34)-a*.7,y+r(b)-b*.45,r(5)+1,1,pick(['87f7dd','279fbe','fffdf0']));
  }

  // The green shoulders and sand-coloured paths use the same directional
  // highlights as the buildings. Artist's guide, no routing coordinates.
  const spots={
    visitor:[155,87],museum:[365,80],dolphinHotel:[95,177],pets:[255,177],
    emerald:[397,201],springs:[66,263],wheel:[207,337],ocean:[62,344],
    dolphins:[63,437],theatre:[401,371],wonder:[230,444],baoli:[164,579],
    rainbow:[387,573]
  }, labels={
    visitor:[155,125],museum:[364,122],dolphinHotel:[93,227],pets:[254,220],
    emerald:[398,250],springs:[64,296],wheel:[206,250],ocean:[62,383],
    dolphins:[62,479],theatre:[405,440],wonder:[226,519],baoli:[162,657],
    rainbow:[385,655]
  };
  const meadow='afe36d', lush='78c15a', moss='77b96a', asphalt='f9e2b4';
  function spot(x,y,a,b,base='fbe2a6',edge='dae48d'){
    oval(x,y+2,a+2,b+2,'81bc5e');oval(x,y,a+1,b+2,edge);oval(x,y,a,b,base);
  }
  function pathCurve(p) {
    let out=[];
    for(let i=0;i<p.length-2;i+=2){
      let x=p[i],y=p[i+1],a=p[i+2],b=p[i+3];
      for(let j=0;j<10;j++){
        let t=j/10, u=t*t, v=u*t;
        for(let k=0;k<2;k++){
          let m=p[max(0,i-2)+k],n=p[min(p.length-2,i+4)+k],d=p[i+k],e=p[i+2+k];
          out.push(R(d+.5*((e-m)*t+(2*m-5*d+4*e-n)*u+(3*d-m-3*e+n)*v)));
        }
      }
    }
    out.push(...p.slice(-2));return out;
  }
  const roads=[
    [[-8,117,43,103,105,124,180,131,219,100,289,104,333,130,426,117,500,106],11],
    [[25,106,15,145,9,194,9,248,-9,287],10],
    [[178,133,179,163,191,207,166,237,111,244,101,274,124,311,120,381,132,425,125,460,107,474,30,481,-8,513],9],
    [[-12,324,24,307,94,292,160,282,207,255,258,231,316,233,378,250,475,247],11],
    [[291,108,306,144,320,209,321,288,336,322,338,411,349,447,321,491,309,550,314,614,357,646,469,641,493,662],10],
    [[-15,524,45,524,127,511,185,523,290,517,351,487,439,470,481,456],10],
    [[-20,672,69,647,117,661,186,684,260,666,304,655,388,666,448,675,500,656],12]
  ];
  function flowers(x,y,w,n=15){
    for(let i=0;i<n;i++){
      let u=x+r(w),v=y+r(5);rect(u,v,3,2,'4a9c44');rect(u+1,v-1,2,2,pick(['ff7154','ffd53f','ffd53f','fff0ad','fff9e5','f35883']));
    }
  }
  function streetLamp(x,y){
    oval(x+3,y+1,5,1,'c6a668');rect(x-1,y-18,3,19,'156883');rect(x,y-18,1,17,'48b7be');
    rect(x-2,y-2,5,3,'0d5f77');path([x-5,y-13,x-4,y-16,x+4,y-16,x+5,y-13],'155a76');
    for(let i of [-5,5]){oval(x+i,y-12,2,2,'a3643f');rect(x+i-1,y-12,3,2,cream)}
  }
  function foliage(x,y,s=7){
    oval(x+4,y,s+2,R(s*.46),'76ae56');rect(x-2,y-s,4,s+1,'87563c');
    rect(x-1,y-s,1,s,'e6a669');crown(x,y-s-3,s,pick([green,jade,leaf]));
  }
  function grass(){
    band(0,70,'269feb','adf6f3');cloud(-24,30,100,28);cloud(130,27,78,18);cloud(318,30,114,22);cloud(414,34,111,32);
    ridge(40,18,'77c1d5','ace1e8');ridge(51,16,'489bb9','77c8bd');ridge(62,16,'337f80','5eaa81');
    band(68,H,'89cd61','cfec7f');
    for(let x=0;x<W;x++){
      let y=R(68+5*sin(x*.05)+4*sin(x*.017));rect(x,y,1,30,'90cd5d');
      for(let i=0;i<4;i++){
        let z=y+i*4+R(4*sin(x*.1));rect(x,z,1,2,i%2?'a7de6d':'70b96d');
      }
    }
    for(let j=0;j<390;j++){
      let x=r(W),y=81+r(604),w=r(56)+13,z=r(11)+4;
      oval(x,y,w,z,pick(['b2e66d','b5e572','bcdf72','9ed764','a6df6f','c4e779']));
    }
    for(let i=0;i<2100;i++){
      let x=r(W),y=80+r(598);rect(x,y,2+r(4),1,pick(['ddf688','caed78','84c45f']));
      if(i%6===0){dot(x+2,y-1,'6fbb5b');dot(x+4,y-1,'6fbb5b')}
    }
    woods(-8,W+10,68,4,75);
    for(let [a,b] of [[15,83],[55,85],[89,93],[240,78],[400,77],[473,80],[15,217],[412,276],[20,495],[463,585]])woods(a-24,a+24,b,5,7);
    for(let [road,w] of roads){
      let p=pathCurve(road);parkway(p,w+2,'80ba60');parkway(p,w+1,'fff3b5');parkway(p,w,'dfba83');parkway(p,w-1,asphalt);
    }
    for(let [road,w] of roads)parkway(pathCurve(road),w-1,asphalt);
    for(let [x,y] of [[166,238],[311,488],[308,656],[28,307],[326,240],[52,524]])for(let i=0;i<5;i++)rect(x-8+i*4,y-4,2,9,'fff3d6');
    for(let [x,y,s] of [[4,109,7],[62,103,8],[12,165,7],[178,144,6],[208,120,8],[70,531,9],[12,610,7],[51,581,7],[44,647,8],[467,609,9],[449,502,7],[305,484,8],[327,623,6],[254,680,6],[469,666,8],[314,266,7],[298,292,9],[443,305,8],[446,285,8],[370,300,7],[109,264,9],[7,345,6],[128,467,7],[415,144,7]])foliage(x,y,s);
    for(let [x,y,w] of [[9,118,38],[67,92,29],[176,157,10],[33,512,29],[375,288,44],[239,280,39],[440,665,38],[396,502,18],[220,656,29],[306,508,20],[80,424,19],[337,268,26]])flowers(x,y,w);
  }
  function visitor(){
    // Three lobed green roofs echo the hill contour.
    spot(154,98,61,19);
    for(let [x,y,a] of [[134,78,24],[172,77,25],[153,82,28]]){
      oval(x+2,y+19,a+1,10,'996949');
      rect(x-a,y,2*a,18,'196387');
      for(let j=-a;j<=a;j++){
        let z=R(8*sqrt(max(0,1-j*j/(a*a))));
        rect(x+j,y+z,1,19, j%5===0?'fff7df':j%3===0?'369fbb':'217193');
        rect(x+j,y+z+17,1,2,'f5bd8e');
      }
      oval(x,y,a+2,11,'77a5aa');oval(x,y-2,a+2,10,white);
      oval(x,y-3,a,9,'428869');oval(x,y-4,a-1,8,'89c95f');
      for(let i=0;i<16;i++)rect(x-a*.6+r(a),y-7+r(7),3,1,pick(['b2e162','64af58']));
    }
    rect(141,99,25,12,navy);rect(146,101,14,10,'218fa6');rect(152,102,2,9,'ffa35f');rect(137,97,33,3,cream);
    for(let x of [120,133,173,187])palm(x,109,18);
    for(let i=0;i<180;i++){
      let a=i*.058,d=a*3;oval(70+d*cos(a),83+d*.5*sin(a),2,2,'33805d');
      dot(70+d*cos(a),82+d*.5*sin(a),'c8e365');
    }
  }
  function museum(){
    spot(363,95,65,18,'f6d1a7');
    oval(365,75,57,20,'9e6554');oval(365,73,57,19,cream);oval(364,73,47,15,'c7865b');oval(361,73,38,11,'1889a2');
    for(let i=0;i<106;i++){
      const t=i/105,x=311+i,y=R(68+12*sin(t*tau)-4*cos(t*3)),b=R(95-5*sin(t*tau)+2*cos(t*7));
      let h=b-y;
      rect(x,y,1,h,i%4===0?'cdd7cc':grad('0e5074','4fa6bd',sin(t*tau)*.4+.48));
      if(i%4===1)rect(x,y+3,1,5,'ace5e5');
      rect(x,y-2,1,6,white);rect(x,y+4,1,2,'ffc18e');rect(x,b-4,1,4,'c98667');rect(x,b,1,2,'ffebc7');
    }
    for(let i=0;i<=46;i++){
      const a=i*.035;line(413+cos(a)*8,74+24*sin(a),413+cos(a)*15,75+24*sin(a),cream,3);
    }
    oval(325,96,6,9,white);oval(327,98,4,5,'e4a536');rect(330,102,26,1,white);
    for(let i=0;i<8;i++){
      let x=358+i*6,y=100+R(2*sin(i*.55));rect(x-2,y,1,6,'794577');rect(x+1,y,1,6,'ad4187');
      oval(x,y,3,3,'b4498a');oval(x,y-1,2,2,'f58698');dot(x,y-1,cream);
    }
    palm(309,105,21);palm(425,104,23);
  }
  function jewel(x,y){
    poly([x-7,y-7,x-4,y-12,x+4,y-12,x+7,y-7,x+4,y-1,x-5,y-1],'ba1744');
    poly([x-6,y-7,x-3,y-11,x+3,y-11,x+6,y-7,x+2,y-2,x-3,y-2],'f01c3f');
    poly([x-3,y-7,x+2,y-11,x+5,y-7,x+2,y-3],'b00c43');
    line(x-6,y-7,x-3,y-11,'ffbab0');line(x-3,y-11,x+3,y-11,'ffb8b0');line(x-5,y-7,x-3,y-3,'ff6865');dot(x-4,y-9,white);
    rect(x-7,y-1,15,2,'ffe996');rect(x-8,y+1,17,2,'fff8ce');
  }
  function dolphinHotel(){
    spot(95,198,86,20);
    let rails=['fd767d','ffad68','ffd264','93d3a3','65c8d7','4fa4cc'];
    // Faceted arcades and five jewel-topped towers.
    function balcony(x,y,w,slant,step){
      let n=R(w/8),h=step*6;
      for(let i=0;i<w;i++){
        let b=R(y+slant*i/w);
        rect(x+i,b,1,h+3,'ffcca7');rect(x+i,b-7,1,8,'fda486');rect(x+i,b-7,1,2,cream);rect(x+i,b-2,1,2,white);
      }
      for(let i=0;i<n;i++)for(let j=0;j<6;j++){
        let a=x+i*8,b=R(y+slant*(i*8+3)/w)+step*j;
        rect(a,b,8,step,rails[j]);oval(a+3,b+3,3,3,navy);rect(a,b+3,7,step-3,navy);
        rect(a+1,b+2,2,step-4,'30779b');rect(a+4,b+2,2,step-4,'1d668d');
        rect(a,b+step-2,8,1,rails[j]);rect(a,b+step-1,8,1,cream);dot(a,b+1,'ffddb4');
      }
    }
    balcony(56,150,72,0,7);balcony(23,166,40,-13,7);balcony(124,152,40,13,7);
    oval(93,144,14,7,'cc6e56');oval(93,145,12,6,'fda671');oval(93,145,9,5,'ffda86');
    rect(79,147,28,3,cream);dot(93,143,white);
    for(let [x,y] of [[23,154],[62,139],[124,139],[163,154]]){
      rect(x-6,y+2,13,53,'e18f75');rect(x-5,y+2,10,53,'ffbc9a');rect(x-5,y+6,10,2,'de8f68');
      rect(x-5,y+4,10,2,'ffe4ad');rect(x-3,y+10,6,36,'277b9c');rect(x-2,y+11,4,32,'5bc0d6');
      for(let j=0;j<4;j++)line(x-2,y+16+7*j,x+1,y+13+7*j,cream);
      jewel(x,y);
    }
    for(let x of [73,113]){oval(x,148,7,4,'ffab72');oval(x,148,5,3,'fbd6a5');rect(x-7,149,15,2,cream)}
    rect(78,186,32,13,'e8846d');oval(94,195,12,8,'874847');rect(83,195,23,4,'874847');rect(87,194,14,5,navy);
    rect(74,188,40,3,'ffd99e');rect(76,187,37,2,white);rect(75,199,39,2,cream);
    for(let x of [40,53,128,147])palm(x,212,25);
    for(let x of [20,119])flowers(x,210,37);
  }
  function springs(){
    spot(64,266,42,18,'c4a47f');
    water(50,260,17,8);water(75,269,26,11);
    for(let i=0;i<22;i++){
      let a=i*tau/22;
      const x=75+28*cos(a), y=269+12*sin(a);
      oval(x,y,4,3,'6d664f');oval(x,y-1,4,2,pick(['9d8972','b0a78c','d4b688']));
    }
    foliage(23,269);palm(92,257,21);palm(37,253,17);
    flowers(30,278,19);flowers(93,270,14);
  }
  function pets(){
    spot(253,179,53,29,'bdeb76');
    for(let j=0;j<16;j++){
      let x=203+j*7,y=R(170-18*sin(j*Math.PI/15));
      rect(x,y,2,8,'a45737');rect(x,y,1,7,'f9d981');dot(x,y-1,white);
      if(j<15)line(x,y+2,x+7,172-18*sin((j+1)*Math.PI/15),'ae7440',2);
    }
    rect(232,148,35,22,'aa5e39');rect(232,148,28,22,'fcaa55');
    for(let j=0;j<6;j++)rect(232,149+j*4,28,1,'cb6435');
    oval(246,159,7,7,'975033');rect(239,159,15,12,'975033');rect(241,158,11,12,'532c36');
    poly([225,150,246,135,263,135,280,150],'c95d40');
    poly([225,150,246,135,266,150],'fec36a');
    path([225,150,246,135,266,150],'803d36',2);path([225,149,246,134,266,149],white);
    oval(246,145,3,3,'9a4233');rect(229,151,2,19,'a95e32');
    water(279,193,17,7);palm(299,178,24);palm(210,172,21);
    flowers(210,199,30);flowers(285,200,22);
  }
  function emerald(){
    spot(398,216,68,20);
    function building(x,y,w,h){
      rect(x,y,w,h,'c88262');rect(x,y,w-6,h,'ffdcab');
      for(let a=x+3;a<x+w-9;a+=8)for(let b=y+3;b<y+h-5;b+=8){
        rect(a,b,6,6,'794f46');rect(a+1,b+1,5,4,'2c6380');dot(a+1,b+1,'bde4e7');
        rect(a,b+5,6,1,'eaa66c');rect(a,b+6,6,1,'fff4c1');
      }
      poly([x-4,y,x+4,y-9,x+w-7,y-9,x+w+4,y,x+w+4,y+3,x-4,y+3],'914539');
      poly([x-4,y,x+4,y-9,x+w-7,y-9,x+w+2,y],'c06841');
      for(let i=5;i<w-6;i+=3)line(x+i,y-8,x+i-5,y-1,'df824b');
      rect(x+4,y-9,w-11,1,'ffe6b7');rect(x-4,y,w+8,1,cream);
    }
    building(348,163,102,46);building(333,177,39,42);building(421,177,39,42);
    rect(381,188,32,27,'e5a674');rect(382,190,27,23,'ffc997');
    poly([377,190,395,176,417,190],cream);path([375,191,395,176,417,191],'aa5240',3);
    oval(396,203,10,10,'a46a48');rect(386,203,21,12,'a46a48');rect(389,202,15,13,navy);rect(396,202,1,13,'d4dfc9');
    for(let x of [381,408])rect(x,191,4,24,cream);
    for(let x of [348,370,418,452])palm(x,224,23);
    flowers(338,223,33);flowers(412,225,28);oval(393,222,14,4,'a2cf49');oval(393,221,12,3,'77ba43');
  }
  function top(){
    grass();visitor();museum();dolphinHotel();springs();pets();emerald();
  }

  function theatre(){
    // Banded drum of the Fuxian Lake International Theatre. Surface coordinates
    // wrap across an oblate shell with a shallow conical roof, dark flared ribs,
    // and a raised gilt skylight distinct from the rainbow arcade down the hill.
    spot(405,407,73,21,'f6dba6');
    oval(404,398,61,14,'916f55');oval(404,396,62,14,'574859');rect(343,382,123,15,'634b58');
    for(let x=345;x<467;x+=6){rect(x,388,4,13,'243751');rect(x,391,2,8,'ed9258')}
    const tiles=['155b8f','68c2d7','29a06a','ffce48','ff8a34','ed4444','a72d69','343b67'];
    for(let j=-72;j<=72;j++){
      let u=j/72,x=402+j;
      let depth=sqrt(max(0,1-u*u)), y0=R(344-23*depth), y1=R(362+37*depth);
      for(let y=y0;y<=y1;y++){
        let b=(y-y0)/(y1-y0),stretch=.976+.04*sin(4.5*b)-.092*b*b;
        if(abs(u)>stretch)continue;
        let phi=Math.asin(u/stretch);
        let v=b*9,w=6.65*phi+.62*(b-.3);
        let val=tiles[(F(w)+F(v)+81)%8];
        if(b<.25){
          let top=phi*7;
          val=tiles[((F(top)+86)%8)];
          if(b<.04)val=grad(val,white,.54);
        }
        // Three irregular black expansion joints widen into the shaded base.
        let d=min(abs(phi+.81+.056*b),abs(phi-.205+.06*b),abs(phi-1.01+.04*b));
        let gap=.049+.21*b**3;
        if(d<gap)val='182e48';
        if(abs(d-gap)<.011)val='ffe69f';
        if((w-F(w))<.08||v-F(v)<.11)val=grad(val,'473757',.15);
        let shade=min(.49,max(0,.32*u+.28*b-.12));
        if(shade>.04)val=grad(val,'1a2b48',shade);
        if(u<0)val=grad(val,'fff3d5',-.13*u);
        if(y===y1||y===y1-1)val='3d343f';
        dot(x,y,val);
      }
    }
    oval(402,327,19,5,'573345');oval(402,326,18,5,'ffcb42');
    for(let i=-17;i<=17;i++){
      let z=R(12*sqrt(1-i*i/300));
      rect(402+i,326-z,1,z+1,grad(i%3?'ffc544':'eb9343','ac5836',(i+17)/41));
      dot(402+i,326-z,'ffed9f');dot(402+i,326,'fff1a3');
    }
    // Inset illuminated archway
    poly([382,411,382,398,412,377,444,396,444,411],'463755');
    poly([386,411,386,399,412,381,440,399,440,411],'ec4d40');
    path([379,409,379,398,412,377,445,398,445,408],'28718d',3);
    path([379,409,379,398,412,377,445,398,445,408],cream,2);
    for(let x=389;x<=436;x+=3)rect(x,397,2,14,x%2?'ff9e51':'a72b38');
    rect(405,398,16,13,navy);rect(409,398,3,12,'be5650');rect(415,398,4,12,'c55348');
    oval(412,391,19,6,'d35346');rect(393,390,40,6,'ed7150');rect(395,391,36,4,'ffda81');
    for(let i=-24;i<=24;i++){
      
      let b=R(375+.032*i*i+3*sin(i*.21));
      dot(412+i,b,cream);dot(412+i,b+1,gold);
      if(i%4===0)dot(412+i,b+2,white);
    }
    for(let side of [-1,1]){
      oval(412+23*side,390,4,4,gold);oval(412+23*side,390,2,2,'cf4e33');
      rect(412+19*side,396,3,13,cream);
    }
    for(let [x,y] of [[405,375],[412,372],[419,375]]){
      oval(x,y,4,4,'d68444');oval(x-1,y-1,3,3,'ffe685');dot(x,y-2,'8b4b37');
    }
    palm(354,407,27);palm(462,412,24);
    streetLamp(374,418);streetLamp(453,418);
    flowers(342,411,21);flowers(457,415,19);
  }
  function oceanHouse(){
    spot(60,354,47,19);
    // Turquoise vaulted aquarium glass and caustic blue side galleries.
    for(let [x,y,w,h] of [[27,348,17,15],[91,348,15,15],[59,339,33,27]]){
      oval(x,y,w,h,'1b648d');oval(x,y-1,w-1,h-1,'43cee4');
      for(let k=-4;k<=4;k++){
        let u=k/4.6;
        const a=x+R(w*u),b=y-R(h*sqrt(1-u*u));
        line(a,b,a+u*3,y+5,'1c83a8',2);line(a,b,a+u*3,y+5,'affbef');
      }
      for(let i=-w;i<=w;i++){
        let depth=R(6*sqrt(1-i*i/w**2)),b=y+depth;
        rect(x+i,b-4,1,20,'126896');rect(x+i,b-3,1,3,white);
        rect(x+i,b+1,1,8,i%5===0?'a2ecf4':'1f8ab3');rect(x+i,b+10,1,2,'51d4db');rect(x+i,b+16,1,2,cream);
      }
    }
    oval(59,350,14,11,'fcdd9f');rect(45,350,29,14,'fcdd9f');
    oval(59,352,10,9,'123d66');rect(49,352,21,13,'123d66');
    rect(52,353,14,11,'2483a4');rect(57,353,2,11,'86cbe0');
    for(let i=0;i<7;i++)oval(43+i*5,339+R(sin(i)*2),4,3,'78dada');
    rect(41,362,35,3,'e8a567');rect(40,365,37,1,cream);
    palm(25,365,20);palm(99,364,24);flowers(15,366,22);flowers(80,366,19);
    spot(61,444,50,22,'f3dba5');
    for(let a=0;a<4;a++){
      oval(61,435+a*2,48-a*2,20-a,a%2?'2f92b6':'f5f4ce');
    }
    water(61,443,43,16);
    for(let i=0;i<16;i++)rect(30+r(59),439+r(11),2+r(4),1,pick(['55e1ef','c3fff1']));
    palm(14,447,26);palm(110,446,19);
    flowers(19,454,18);flowers(89,454,20);
  }
  function wonderBase(){
    spot(223,457,106,37,'f2c792');
    // Open deck, white cap rail and shadow cast by the wheel's A-frames.
    // Deliberately isolate this area's detailing from the plant scatter downstream.
    poly([120,413,144,398,236,392,296,385,323,389,302,428,131,430],'124c73');
    poly([122,411,144,399,236,393,296,386,320,390,292,414,132,429],'64adcb');
    poly([128,410,146,401,238,394,296,387,318,390,294,403,224,414,151,417],'bbe1e6');
    path([119,412,144,398,235,392,296,385,321,389],'fff8df',2);
    for(let x=145;x<=279;x+=9){
      let y=R(396-(x-145)*.079);line(x,y,x+1,y+3,'f2f5eb');
    }
    line(145,395,283,384,'fafff8');
    line(175,412,220,403,'69b3c4',3);line(234,411,271,397,'68afbf',3);
    // Keep the subsequent scenery's original deterministic sequence intact.
    for(let i=0;i<640;i++)r(1);
  }
  function skyBirdTower(){
    // Pale stone platform and four buttresses supporting five horizontal collars.
    const x=285, y=480, outline='655b54', shade='967e65', mid='c0aa89', sun='f0e0b8';
    oval(x+5,y+2,32,6,'c9905e');
    poly([x-25,y-3,x-20,y-9,x+19,y-9,x+26,y-4,x+26,y+3,x-25,y+3],outline);
    for(let j=0;j<4;j++){
      const w=26-2*j,b=y-2*j;
      rect(x-w,b,w*2,2,j%2?'b6a184':'8d7159');rect(x-w,b,w*2,1,'f7dfad');
    }
    rect(x-20,y-19,41,13,outline);rect(x-18,y-19,32,13,'a89577');
    for(let i=-18;i<=18;i+=6){
      rect(x+i,y-20,3,14,sun);rect(x+i+2,y-19,1,12,mid);
      rect(x+i-1,y-21,5,2,'fff0c7');
    }
    poly([x-18,460,x-7,417,x+7,417,x+18,460],outline);
    poly([x-15,460,x-5,419,x+2,419,x+6,460],mid);
    poly([x+8,460,x+4,420,x+6,420,x+15,460],shade);
    for(let i=0;i<5;i++){
      const v=420+i*9,w=8+2*i;
      rect(x-w,v,2*w+1,4,outline);rect(x-w,v,2*w+1,1,cream);
      rect(x-w,v+1,w+2,2,sun);rect(x+1,v+1,w,2,mid);
      rect(x-2,v+4,4,5,'665c55');rect(x-1,v+4,2,3,'aa9376');
    }
    for(let i of [-1,1]){
      for(let j of [0,1]){
        const a=x+i*(4+3*j), b=x+i*(7+10*j);
        line(a-1,419,b-1,461,outline,3);line(a,420,b,460,mid,2);
        line(a-1,419,b-1,460,sun);
        for(let n=0;n<5;n++)rect(a+(b-a)*(n*9+1)/41-1,421+n*9,4,2,'e9d3ac');
      }
    }
    for(let j=0;j<3;j++){
      const w=22-2*j;rect(x-w,458+2*j,2*w+1,2,shade);rect(x-w,458+2*j,w*2,1,sun);
    }
    rect(x-11,414,23,4,outline);rect(x-10,414,21,2,sun);rect(x-7,411,15,3,shade);rect(x-6,411,10,2,'ffdea6');
    // Verdigris phoenix. Separate rows of primary feathers lift from each wing.
    for(let s of [-1,1]){
      const wing=[x,407,x+s*3,401,x+s*14,396,x+s*18,388,x+s*17,398,x+s*12,404,x+s*6,407];
      poly(wing,'156460');path(wing,'174d4e');
      for(let i=0;i<5;i++){
        const a=x+s*(7+3*i), b=391+R(3*sin(i*.94));
        line(x+s*(3+2*i),403-R(i*.85),a,b,'144645',2);
        line(x+s*(3+2*i),402-R(i*.85),a,b,'43b398');dot(a,b,'aadf9a');
      }
      line(x+s*2,403,x+s*11,397,'a6d79a');
    }
    path([x,404,x+4,407,x+10,405,x+13,407,x+11,411,x+7,412,x+4,411],'103f45',2);
    path([x,404,x+4,407,x+10,405,x+13,407,x+11,410,x+7,411,x+5,410],'60b68f');
    oval(x,403,4,5,'113d43');oval(x-1,402,2,4,'3aa17c');
    path([x,403,x-2,398,x,395,x+3,394],'134349',3);rect(x+1,395,3,2,'4aaa85');
    rect(x+3,396,4,1,'ffc153');dot(x+2,395,'fffbab');rect(x-2,407,3,4,'133e45');
  }
  function timeGate(){
    // Radial bands recessed in a sandstone gateway.
    const x=214,y=475;
    oval(x+3,y+15,41,6,'b67b55');
    for(let d of [-1,1]){
      const a=x+25*d;
      let wall=[x+d*15,458,x+d*21,456,x+d*25,461,x+d*32,460,x+d*36,467,x+d*36,485,x+d*13,486];
      poly(wall,'935040');path(wall,'9d5e3d');
      for(let j=0;j<5;j++){
        line(a+d*7,463+j*5,a-d*6,461+j*5,'dd9657',2);
        line(a+d*7,465+j*5,a-d*6,463+j*5,'b77845');
        dot(a+d*j,463+5*j,'704035');
      }
      rect(a-3,457,7,32,'733a32');rect(a-2,458,5,29,'d16e38');
      for(let j=0;j<5;j++)rect(a-3,459+6*j,7,2,'fac65f');
      poly([a-4,457,a,450,a+4,457],'f5ae58');
    }
    oval(x,y,23,22,'71372c');oval(x,y-1,22,21,'b13e27');oval(x,y-1,21,20,'ff5726');
    oval(x,y-1,19,18,'fc9a24');oval(x,y-1,17,16,'fff495');oval(x,y-1,15,15,'da6130');
    oval(x,y-1,14,14,'843c2b');oval(x,y-1,13,13,'f8af47');oval(x,y-1,12,12,'462d3e');
    oval(x,y,9,9,'b44229');oval(x,y,8,8,'f4762c');oval(x,y,7,7,'492836');
    rect(x-6,y,13,10,'583038');rect(x-5,y+1,11,7,'321e2c');
    for(let i=0;i<18;i++){
      let a=(i+1)*tau/20;dot(x+20*cos(a),y-1+19*sin(a),'fff0b4');
      dot(x+20*cos(a),y+19*sin(a),'e94b20');
    }
    for(let i=0;i<5;i++) {
      let a=7+i*3;rect(x-a,481+i*3,a*2,3,'a25939');rect(x-a,481+i*3,a*2,1,'ffc684');
    }
    rect(x-24,495,49,2,'f7d896');
  }
  function ship(){
    // A long white hull, parallel recesses of deep navy glazing, a flared right
    // prow, and red antifouling strip. No speculative roof or deck attractions.
    oval(208,458,84,7,'c38e65');
    rect(164,410,85,8,'54849b');rect(164,409,85,3,white);
    rect(167,407,81,2,'ffefe2');rect(169,406,75,1,'c47b54');
    for(let i=0;i<=202;i++){
      let u=i/202, x=119+i, bow=max(0,(u-.55)/.45),stern=max(0,1-u*14);
      let y=R(415-3*u-22*bow*bow+4*stern), bottom=R(461-3*u-6*bow*bow-40*bow**6-5*stern);
      let length=bottom-y, ivory=i<4?'cde3e5':'fffdf1';
      rect(x,y,1,length,ivory);
      if(i<185){
        if(i%9===0)rect(x,y-4,1,4,'587b89');
        dot(x,y-5,'1f5572');dot(x,y-6,white);
      }
      if(i<195){
        for(let j of [0,1]){
          let top=y+4+j*11;
          if(top+7>bottom-10)continue;
          rect(x,top,1,7,'123855');rect(x,top+1,1,5,i%8===0?'87b8c6':i%5===0?'22557d':'1c5281');
          if((i+j*7)%39<4)rect(x,top+2,1,4,'308cbc');
          dot(x,top+7,'b6d7e0');
        }
      }
      if(i<181){
        rect(x,y+26,1,3,'164866');
        if(i%13===0)dot(x,y+27,'9ed5d6');
      }
      rect(x,bottom-8,1,3,'194569');rect(x,bottom-5,1,1,'a5c8c7');
      rect(x,bottom-4,1,4,'ec4234');dot(x,bottom,'a92f35');
      if(i%13===5&&i<169)rect(x,y+32,3,2,navy);
    }
    // Boarding platform and steps on the stern side.
    rect(145,447,40,14,navy);rect(143,446,44,3,white);
    for(let i=0;i<6;i++)rect(147+i*6,451,4,10,'4c98af');
    for(let i=0;i<4;i++){rect(145-2*i,461+2*i,40+4*i,2,'c18655');rect(145-2*i,461+2*i,40+4*i,1,cream)}
    line(152,463,144,470,'775540');line(179,463,186,470,'775540');
    timeGate();skyBirdTower();
    for(let i=0;i<2;i++)palm(124+i*11,466,20+i*7);
    streetLamp(150,487);flowers(138,492,21);flowers(268,495,26);
  }

  function baoli(){
    spot(162,617,124,32,'f4d19c');
    // Courtyard, projecting hotel wings, dark blue hip roofs with sunlit ridges.
    function wing(x,y,w,h,lean){
      for(let i=0;i<w;i++){
        let u=i/w,a=x+i,b=R(y+lean*u);
        rect(a,b,1,h,i>w-4?'ba896d':'ffe5bc');
        for(let j=0;j<4;j++){
          let v=b+3+j*10;
          if(i<3||i>w-5)continue;
          rect(a,v,1,9,i%9<2?'efbb89':'143957');
          if(i%9>=2){
            rect(a,v+2,1,5,i%9===6?'79b1b5':'2a6484');
            dot(a,v+5,'c8d5bf');dot(a,v+7,'e5ae83');
          }else if(i%9===1)rect(a,v,1,8,cream);
          dot(a,v+8,cream);
        }
        rect(a,b-1,1,3,'996a5d');
      }
      let p=[x-5,y-1,x+7,y-12,x+w-7,y-12+lean,x+w+5,y+lean-1];
      poly(p.concat([x+w+5,y+lean+1,x-5,y+1]),'28527a');
      for(let i=8;i<w-7;i+=3)line(x+i,y-11+i/w*lean,x+i-4,y-2+(i-4)/w*lean,'39769b');
      line(x+7,y-12,x+w-7,y-12+lean,'9edde1',2);
      line(x-5,y,x+w+5,y+lean,cream,2);
      line(x+w-7,y-11+lean,x+w+4,y-1+lean,'6295a6');
      line(x-5,y-1,x+7,y-12,'a3d9d7');
    }
    function tower(x,y){
      rect(x-8,y,17,48,'af745e');rect(x-8,y,13,47,'ffddb0');rect(x-8,y,2,46,cream);
      rect(x-5,y+6,7,34,'fbc891');for(let i=0;i<2;i++)rect(x-4+4*i,y+9,2,25,'745c58');
      for(let h=0;h<5;h++)rect(x-4,y+10+6*h,6,1,'edc695');
      rect(x-9,y-2,18,4,'ffefcc');rect(x-6,y-10,13,8,navy);
      for(let i=-5;i<=5;i+=5)rect(x+i,y-9,2,7,'ffc473');
      poly([x-13,y-10,x-7,y-13,x,y-23,x+8,y-13,x+13,y-10,x+11,y-8,x-10,y-8],navy);
      poly([x-13,y-10,x-7,y-13,x,y-23,x-2,y-10],'3c80a0');
      line(x,y-23,x-3,y-11,'b3d5ce');line(x,y-23,x+4,y-11,'679bab');
      line(x-13,y-10,x+13,y-10,'ffe5a5');
      rect(x,y-27,1,5,gold);dot(x,y-27,white);
    }
    wing(91,554,141,47,0);wing(51,571,55,46,-10);wing(222,561,55,46,11);
    tower(104,556);tower(223,556);tower(51,576);tower(275,576);
    wing(60,594,36,33,-8);wing(235,585,36,33,9);
    rect(123,582,82,21,'bd7a5b');rect(127,586,74,18,navy);
    for(let i=0;i<7;i++){let x=128+i*11;rect(x,588,7,16,'277a98');rect(x,592,8,2,'87d4d8');rect(x-2,586,2,19,cream)}
    poly([118,586,164,569,208,586,208,589,118,589],navy);
    poly([127,585,164,571,200,585],'3b7292');
    poly([138,585,164,574,190,585],'df905a');
    path([119,585,164,569,209,585],cream,2);rect(118,585,92,3,'fff2cc');
    for(let x of [120,132,193,205])rect(x,588,4,18,cream);
    for(let j=0;j<4;j++)rect(122-2*j,605+2*j,86+4*j,2,j%2?'ebac73':'ffedbd');
    oval(164,629,61,16,'85b34e');oval(164,629,58,14,'99ce58');
    parkway([162,611,162,640],11);parkway([66,624,112,622,167,622,212,622,265,626],6);
    for(let x of [68,227]){
      woods(x,x+34,625,4,10);woods(x+17,x+32,633,3,8);
      flowers(x,631,41);
    }
    water(161,630,22,6);oval(161,626,7,3,'ffe8aa');oval(161,625,4,2,'599499');
    rect(184,625,30,14,cream);rect(185,626,28,12,'42ac9e');
    rect(187,628,24,8,white);rect(188,629,22,6,'53bcad');rect(198,627,1,11,cream);
    for(let x of [62,89,111,131,198,219,242,266])palm(x,620+r(12),21+r(10));
    for(let x of [53,73,250,269])palm(x,643,21);
    streetLamp(119,638);streetLamp(226,637);
  }
  function rainbow(){
    // Celebratory pedestrian lane, turquoise double lamps, shopfront awnings.
    spot(394,594,74,45,'f8cb92');
    parkway([395,553,388,584,397,607,375,639],24,'f5cf9d');
    for(let j=0;j<10;j++)for(let i=0;i<4;i++){
      let x=365+i*13+j%2*4,y=559+7*j;line(x,y,x+9,y,'ffdcac');
    }
    function shop(x,y,w,h,k,awn){
      rect(x,y,w,h,'a05745');rect(x,y,w-4,h,k);rect(x-2,y-3,w+4,4,cream);
      poly([x-2,y-3,x+2,y-8,x+w-2,y-8,x+w+2,y-3],grad(k,white,.37));
      rect(x+2,y-8,w-2,1,cream);rect(x+3,y+h-13,w-10,13,navy);
      for(let a=x+3;a<x+w-6;a+=7){
        rect(a,y+4,5,9,cream);rect(a+1,y+5,3,7,navy);rect(a,y+8,4,1,'70bec0');
        rect(a+1,y+h-8,4,8,'236689');
      }
      for(let i=0;i<w-3;i+=3){
        rect(x-1+i,y+h-15,3,5,(i%2)?cream:awn);rect(x-1+i,y+h-11,3,2,(i%2)?'f0c491':grad(awn,navy,.19));
      }
      rect(x-1,y+14,w-2,2,'ffe899');
    }
    shop(357,525,36,33,'ff9750','e44535');shop(395,521,39,36,'2baebb','176a86');
    shop(339,547,32,37,'29b3b3','1074a3');shop(410,544,35,35,'f06c44','ef3d35');
    shop(324,572,35,43,'f27943','e74a35');shop(426,570,37,39,'ecb33f','f55d3d');
    for(let x of [367,413])streetLamp(x,589);
    palm(463,612,28);palm(329,616,23);
    for(let j=0;j<7;j++){
      let col=['e34337','ff8856','ffdb6b','b3d353','23bc9e','2695d8','73528c'][j];
      for(let i=0;i<120;i++)rect(391+cos(i*Math.PI/119)*(30-j),626-sin(i*Math.PI/119)*(32-j),2,2,col);
    }
    for(let x of [362,418]){rect(x-4,625,12,9,cream);rect(x-3,626,10,3,'ffb843')}
    flowers(324,630,25);flowers(426,625,34);palm(348,631,23);palm(435,628,24);
  }
  function lakeside(){
    for(let x=0;x<W;x++){
      let b=R(707+8*sin(x*.021)+5*sin(.052*x));
      rect(x,b-14,1,18,'9cce59');rect(x,b-12,1,13,'d89762');rect(x,b-12,1,10,'ffe6a0');dot(x,b-12,cream);
      rect(x,b,1,8,'ffdc8c');rect(x,b+6,1,r(3)+3,'fffbe3');
      for(let y=b+11;y<H;y++)dot(x,y,grad('75ecd7','188cd1',(y-b-9)/55));
      rect(x,b+8+r(4),1,1,'d8f9e5');
    }
    for(let i=0;i<1100;i++){
      let x=r(W),y=723+r(73);
      if(y<731+8*sin(x*.021)+5*sin(.052*x))continue;
      rect(x,y,1+r(9),1,pick(['15b0c6','8ff5df','44deda','199cc6','d2fff0']));
    }
    for(let j=0;j<37;j++){
      let x=180-R(j*.41),y=690+j;rect(x,y,20,1,j%3===2?'a35f48':j%3===0?'ffd173':'e39146');
      if(j%9===0)for(let i of [1,16]){rect(x+i,y-4,2,9,'6f493c');rect(x+i,y-4,2,1,cream)}
    }
    rect(165,727,19,2,'69444a');rect(166,729,2,4,'164565');rect(181,729,2,4,'164565');
    for(let [x,y] of [[67,702],[93,702],[119,701],[206,692],[232,691],[258,690],[387,698],[414,697]]){
      oval(x+4,y+3,11,3,'de9a5d');line(x,y,x,y-10,'87613b');oval(x,y-10,10,4,'f66346');oval(x,y-10,4,4,cream);rect(x-8,y+2,6,2,white);rect(x+3,y+2,6,2,white);
    }
    for(let [x,y,h] of [[9,688,31],[28,706,32],[47,690,20],[137,693,28],[154,694,29],[291,687,28],[310,701,26],[353,701,30],[441,690,30],[459,706,33]])palm(x,y,h);
    flowers(42,682,51);flowers(297,681,33);flowers(345,686,33);
    woods(-4,19,696,6,5);woods(461,485,695,6,7);
  }

  function wheel(t){
    const x=207,y=338, rad=69, n=28;
    function pt(a,b){return [x+cos(a)*b*.965,y+sin(a)*b]}
    for(let i=0;i<118;i++){
      let a=tau*i/118,b=tau*(i+1)/118;
      line(...pt(a,rad+2),...pt(b,rad+2),'447f97',3);
      line(...pt(a,rad+1),...pt(b,rad+1),'d9ede8');
      line(...pt(a,rad-7),...pt(b,rad-7),'3a738d');
    }
    let progress=fx('wheel',t);
    let boost=progress<0?0:(.5-.5*cos(Math.PI*progress))*(tau/7);
    let phase=spin+boost+t*.000133;
    for(let j=0;j<n;j++){
      let a=phase+j*tau/n,b=a+tau/n;
      let p=pt(a,rad),q=pt(b,rad),m=pt(a,rad-6);
      line(...p,...q,'346391',2);line(...m,...pt(b,rad-6),'73adc6',2);
      line(...p,...pt((a+b)/2,rad-6),'bfdae2');line(...q,...pt((a+b)/2,rad-6),'b5ccda');
      line(...m,...pt(b,rad-6),white);line(...p,...q,white,2);
      line(...pt(a,rad-1),...pt(b,rad-1),'d0eff5');
      line(x,y,...m,'fffce7');
      if(j%2)line(x+4,y+2,...pt(a,rad-8),'acdbea');
    }
    for(let j=0;j<n;j++){
      let [u,v]=pt(phase+j*tau/n,rad+1);u=R(u);v=R(v);
      let paint=['f14d39','febf44','209eb7','f75e4e','0685a2','f9462d','ffc65d'][j%7];
      rect(u-1,v-2,3,5,navy);
      oval(u,v+3,5,5,navy);oval(u,v+2,4,4,paint);
      rect(u-3,v+1,7,3,'126283');rect(u+1,v+1,1,3,paint);rect(u-2,v+1,2,2,'71e7ea');
      if(progress>=0&&sin(j*.72-progress*tau*3)>.4) {
        rect(u-3,v+1,7,3,'fffc92');dot(u-1,v+1,white);star(u+3,v-4,2,white);
      }
      rect(u-3,v+5,7,1,paint);rect(u-2,v-2,4,1,'fff5cc');dot(u-3,v-1,white);
    }
    for(let sign of [-1,1]){
      line(x-1,y-1,x+sign*31-1,411,'ac2950',5);
      line(x-1,y-1,x+sign*31-1,411,'fa4844',3);
      line(x,y,x+sign*31,411,'ff8962');
      line(x+6,y+4,x+6+sign*33,411,'c12e42',2);
      for(let i=0;i<6;i++){
        let a=x+(i+1)*4*sign,b=y+10*(i+1);
        line(a,b,a+7,b-2,'e74d43');line(a+6,b-2,a+4*sign,b+8,'e74d43');
      }
    }
    for(let j of [31,50]){rect(x-R(j*.41),y+j,R(j*.84),4,'a23741');rect(x-R(j*.41),y+j,R(j*.84),2,'ff6040')}
    if(progress>=0){
      for(let j=0;j<28;j++){
        const a=j*tau/28+phase,b=28+24*sin(a*3-progress*tau*2.4);
        dot(...pt(a,b),white);dot(...pt(a,b+1),'fff291');
        if(j%3===0)star(...pt(a,78+6*sin(progress*tau*3+j)),2,white);
      }
    }
    oval(x,y,7,7,'a92947');oval(x-1,y-1,6,6,'ff4937');oval(x-1,y-1,4,4,'ffc875');oval(x-1,y-1,2,2,'e94638');
  }

  function sail(x,y,s){
    x=R(x);y=R(y);
    for(let j=0;j<3;j++)rect(x-s-j*4,y+j+2,6+2*j,1,j%2?'fff9db':'9ceccc');
    rect(x-s,y+4,2*s,1,'13769d');rect(x-R(s*.5),y+5,s+2,1,'79e8d9');
    line(x,y-2*s,x,y,navy);line(x+1,y-2*s,x+1,y,sand);
    poly([x-2,y-s*1.85,x-2,y-2,x-s,y-3,x-s*.6,y-s],'fffdf1');
    poly([x+3,y-s*1.6,x+s,y-3,x+3,y-2],'ffeab8');
    line(x-4,y-s*1.14,x-s*.66,y-s*.77,'ff6554',2);
    rect(x+1,y-2*s,5,2,red);rect(x-s-1,y,2*s+3,2,white);rect(x-s+2,y+2,2*s-3,2,navy);
    rect(x-s+1,y+1,2*s-1,1,'ff7043');
  }
  function star(x,y,n,k=white){
    if(n<1)return;
    rect(x-n,y,2*n+1,1,k);rect(x,y-n,1,2*n+1,k);
    if(n>2){rect(x-1,y-1,3,3,white);dot(x,y,cream)}
  }
  function sprite(x,y,art,keys,dir=1){
    for(let row=0;row<art.length;row++)for(let i=0;i<art[row].length;i++){
      let key=art[row][i];if(key!=='.')dot(x+i*dir,y+row,keys[key]);
    }
  }
  const pandaColors={p:'422631',g:'702f2d',h:'b03d26',o:'f8672b',w:'fff5cc',k:'fd9d46',b:'251f30'};
  const pandaFace=[
    '.ww.....ww.',
    'wgwwgggwwgw',
    'wghokkkohgw',
    '.hkohohooh.',
    'goowooowoog',
    'gwbwohowbwg',
    'gwbgwwwgbwg',
    '.wwwpbpwww.',
    '..hwwgwwh..',
    '...ggggg...'
  ];
  const pandaBlink=['ghwoohoowhg','gwwwohowwwg','gppgwwwgppg'];
  const pandaClosed=pandaFace.slice(0,4).concat(pandaBlink,pandaFace.slice(7));
  function critters(t){
    const u=fx('pets',t), liked=u>=0, jump=liked?max(0,sin(u*tau*2.4)):0;
    // Red panda balances with its ringed tail. The front paws leave the grass together.
    let x=R(262+2*sin(t*.0022)),y=R(136-7*jump),lift=R(sin(t*.0044)+jump*2);
    oval(x,137,10,2,'839f39');
    for(let j=11;j>=1;j--){
      const h=R(y-4+2*sin(j*.47)-j*.32+sin(t*.005+j*.14)*j*.32);
      oval(x-4-j,h,2,3,'77322b');oval(x-4-j,h-1,2,2,j%5<2?'ffab56':'ba3e22');
    }
    oval(x,y-4,7,5,'6c282a');oval(x-1,y-5,6,4,'d24d25');
    rect(x-4,y-9,5,2,'fa8736');rect(x-6,y-4,12,4,'45222a');
    for(let j of [-5,-2,3,6])rect(x+j,y-2,2,4+R(sin(t*.006+j)),j%2?'2e2430':'522433');
    sprite(x,y-11-lift, t%3600>3350?pandaClosed:pandaFace,pandaColors);
    if(liked){for(let i of [0,1]){
      let h=(u*2+i*.5)%1;let a=x+5+i*5+sin(h*4)*3,b=y-13-h*14;
      sprite(a,b,['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'f53e5e',w:white});
    }}
    // Flamingo dips its beak into the pond and opens its outer wing.
    const bx=290,by=132, tilt=liked?.14:Math.pow(max(0,sin(t*.002-.9)),4), flap=liked?R(5*abs(sin(t*.013))):0;
    rect(bx,by-1,1,8,'a3353a');path([bx+2,by+5,bx-2,by+3,bx+1,by],'cb3e43');
    rect(bx-2,by+7,5,1,white);
    let neck=[bx,by-1,bx-2+tilt*5,by-6+tilt*3,bx-1+tilt*7,by-9+tilt*12,bx+3+tilt*6,by-12+tilt*16];
    path(neck,'c73e4e',3);path(neck,'ff998d',2);
    let ax=neck[6], ay=neck[7];
    oval(ax,ay,3,2,'c73e4e');oval(ax,ay-1,2,2,'ffad9a');dot(ax+1,ay-1,navy);
    rect(ax+2,ay,3,2,cream);rect(ax+4,ay+1,2,3,navy);
    oval(bx-1,by-1,6,3,'c43640');oval(bx-1,by-2,6,3,'ff735f');
    poly([bx+2,by-2,bx-1,by-5-flap,bx-10,by-5-flap,bx-6,by-2,bx-1,by],'ffb198');
    line(bx-9,by-5-flap,bx-5,by-5-flap,cream);line(bx-9,by-4-flap,bx-5,by-2-flap,'d7424a');
    if(liked)for(let j=0;j<6;j++)dot(bx+R(sin(t*.003+j)*10),by+6-abs(sin(t*.007+j))*5,white);
  }
  function splash(x,y,u){
    if(u<0||u>=1)return;
    let w=R(3+u*10),h=R(sin(u*3.14)*11);
    for(let j of [-1,1]){
      for(let i=0;i<4;i++){
        let b=R(x+j*w*((i+1)*.23)),d=R(y-h*(1+.33*cos(i*1.3)));
        rect(b,d,1+i%2,2,white);line(x+j*i,y,b,d+5,'80ffff');
        dot(b+j*2,d-3,white);
      }
      rect(x+j*w-4,y+1,7,1,white);rect(x+j*w-2,y+2,3,1,'c7fff2');
    }
  }
  function perform(t){
    const f=fx('dolphins',t),show=f>=0, phase=show?f*1.36:(t/4100+.35)%1;
    for(let j=0;j<3;j++)rect(40+j*6+R(3*sin(t/370)),176+j,4,1,'a1ffe9');
    for(let j=0;j<(show?2:1);j++){
      const a=(phase-j*.185)/.72;
      const left=show?16+j*26:16,end=show?53+j*28:80,level=174+j*6;
      if(a<0)continue;
      const x=R(left+(end-left)*a),y=R(level-(show?(43-j*12):30)*4*a*(1-a));
      if(a<1){
        let ang=Math.atan(5*(a-.5));
        const ca=cos(ang),sa=sin(ang);
        function p(m,n){return [R(x+m*ca-n*sa),min(level+2,R(y+m*sa+n*ca))]}
        let curve=[...p(-11,5),...p(-7,0),...p(-3,-3),...p(-5,-7),...p(-1,-6),...p(2,-4),...p(6,-4),...p(9,-2),...p(10,0),...p(14,1),...p(13,3),...p(3,4),...p(-4,3),...p(-9,6)];
        path(curve.map((n,i)=>n-1),'ddffff',3);
        poly(curve,navy);path(curve,navy);
        poly([...p(-8,3),...p(-2,-2),...p(4,-3),...p(8,-2),...p(10,1),...p(12,2),...p(0,2),...p(-6,3)],'2e76bc');
        path([...p(-6,2),...p(-1,-2),...p(5,-3)],'70d2f2');
        path([...p(-4,3),...p(4,2),...p(12,2)],'cbf4ff');
        line(...p(1,2),...p(-3,7),navy,2);line(...p(2,2),...p(-1,6),navy);
        line(...p(-15,1),...p(-11,6),'e3ffff',3);line(...p(-11,5),...p(-11,10),'e3ffff',3);
        line(...p(-14,1),...p(-10,6),navy,2);line(...p(-10,5),...p(-10,10),navy,2);
        dot(...p(7,0),white);dot(...p(8,0),navy);
        for(let i=0;i<9;i++){
          let [bx,by]=p(-10-i*.7,i*.73);
          if(by+i<level)dot(bx,by+i,'dbffff');
        }
      }
      splash(left,level,a*2.4);splash(end,level,(a-.89)*2.8);
    }
  }

  function walker(x,y,k,t,hat){
    x=R(x);y=R(y);
    const step=R(sin(t/115));
    oval(x+2,y+2,3,1,'dab076');rect(x-1,y-3,3,4,navy);dot(x-1+step,y+1,navy);dot(x+1-step,y+1,navy);
    rect(x-1,y-8,4,4,'ffb46c');rect(x-2,y-5,5,4,k);
    rect(x-3,y-4+step,1,2,'fba665');rect(x+3,y-4-step,1,2,'fba665');
    rect(x-2,y-9,5,2,hat);rect(x-1,y-10,3,1,hat);dot(x+2,y-7,'472d31');
  }
  function cart(x,y,body){
    x=R(x);y=R(y);
    oval(x+2,y+1,12,2,'d0a265');
    rect(x-9,y-4,19,5,'345066');rect(x-10,y-5,21,4,body);
    for(let i of [-6,6]){
      rect(x+i-2,y-2,5,4,navy);rect(x+i-1,y-1,3,2,'b7e1dd');rect(x+i,y-10,1,6,white);
    }
    rect(x-5,y-9,11,4,'267293');rect(x-4,y-9,4,3,'60c5ca');
    rect(x-8,y-12,17,3,body);rect(x-7,y-13,15,1,cream);rect(x-10,y-5,21,1,cream);rect(x+9,y-4,2,2,'fffbb8');
  }
  function bustle(t){
    seed=1248;
    for(let i=0;i<67;i++){
      const x=r(W),y=730+r(54),w=R(4*sin(i+t/460));
      if(w<1||x>152&&x<195&&y<737)continue;
      rect(x-w,y,2*w+1,1,'e8ffff');
      if(i%6===0&&w>2)star(x,y,2,white);
    }
    sail(295+sin(t/17500)*51,760+sin(t/630),14);sail(81+sin(t/14700)*21,761+cos(t/760),9);
    sail(426+sin(t/16800)*17,745+cos(t/570),7);
    for(let i=0;i<3;i++){
      let x=207+sin(t/9700)*49+19*i,y=24+7*sin(t/3500+i),k=R(2*sin(t/200+i));
      path([x-5,y-k,x-3,y-k,x,y+1,x+3,y-k,x+5,y-k],navy);
    }
    // Rotating warm glints on the recessed gold time gate.
    for(let i=0;i<4;i++){
      let a=t*.0014+i*tau/4;rect(213+17*cos(a),473+16*sin(a),2,2,'fff9bb');
      let z=(t/175+i*4)%12;
      for(let j=0;j<4;j++)rect(65+i*7+R(2*sin(z*.48+j*.6)),270-z-j,2,1,cream);
    }
    for(let i=0;i<5;i++){
      let z=(t/700+i*.2)%1;const x=R(161+(i-2)*z*7),y=R(626-10*z*(1-z)*4);
      rect(x,y,1,3,white);
    }
    for(let [x,y,k,h] of [[127,114,red,gold],[133,115,white,navy],[279,102,'1e9aba',cream],[338,109,red,navy],[88,207,'2b8699',cream],[96,208,'fb6740',gold],[412,223,white,navy],[256,207,gold,red],[33,369,'1688ba',cream],[139,476,'da4942',gold],[248,494,'3382a3',navy],[172,482,red,cream],[160,686,'ff8760',navy],[227,645,cream,red],[93,642,red,gold],[396,421,red,cream],[401,422,gold,navy],[173,710,'1f7db3',gold]]){
      walker(x+4*sin(t*.001+x),y,k,t+x,h);
    }
    for(let i=0;i<5;i++){
      let u=(t/7700+i*.2)%1,x=R(377+8*sin(u*6+i)),y=R(556+72*u);
      walker(x+8*(i%2),y,['3c8dc3','f9614f','b4619f','ff943a',cream][i],t+i*515,i%2?navy:gold);
    }
    cart(368+36*sin(t*.00066),479-14*sin(t*.00066),'ff7586');
    cart(50+37*sin(t*.00061),525-3*sin(t*.00061),'219dab');
    cart(405+43*sin(t*.00067),247-2*sin(t*.00067),'ff7452');
    cart(102+21*sin(t*.0008),117+9*sin(t*.0008),'2093a3');
  }
  const glass=[c('1c6f9b'),c('145685'),c('1a6391'),c('1c5281'),c('236996'),c('308cbc')],
        windows=[c(navy),c('338791'),c('137c90'),c('266479'),c('30779b'),c('1d668d'),c('143957'),c('2a6484'),c('2c6380')];
  function lightshow(t){
    const f=fx(active,t);
    if(!active||f<0||active==='pets'||active==='dolphins'||active==='wheel')return;
    if(active==='wonder'){
      for(let y=396;y<458;y++)for(let x=123;x<323;x++){
        let idx=x+y*W,k=rgba[idx];
        if(!glass.includes(k))continue;
        let u=sin((x+y*.54)*.089-f*22);if(u>.3)rgba[idx]=grad(k,'a0ffff',u*.89);
      }
      for(let i=0;i<15;i++){
        let a=tau*i/15+f*3;star(214+19*cos(a),474+18*sin(a),R(2*abs(sin(i+f*9))),white);
      }
    }
    if(active==='rainbow'){
      for(let i=0;i<=28;i++){
        let a=i*Math.PI/28;rect(391+cos(a)*31,626-sin(a)*33,2,2,sin(i*.56-f*tau*4)>0?white:gold);
      }
    }
    if(active==='theatre'){
      for(let j=0;j<8;j++){
        let a=j*.14-f*.09;const x=413+18*sin(j*3.7);
        line(x,394,406+72*cos(a*3),339+sin(a*5)*17,j%2?'ffc570':'ffffc5');
      }
      for(let i=0;i<14;i++)star(413+R(45*sin(i+f*3)),387-R(43*abs(sin(i+f*10))),R(2*abs(sin(i*3+f*14))),white);
    }
    if(active==='springs'||active==='ocean'){
      const [x,y]=spots[active];
      for(let j=0;j<10;j++){
        let k=(f*2+j*.1)%1,bx=x+18*sin(j*12+k*2),by=y-27*k;
        oval(bx,by,3,3,'bafbfd');oval(bx,by,2,2,'7fd2f6');dot(bx-1,by-1,white);
      }
    }
    const [x,y]=spots[active];
    if(['baoli','emerald','dolphinHotel'].includes(active)){
      let w=active==='baoli'?115:66;
      for(let j=y-25;j<y+20;j++)for(let i=x-w;i<=x+w;i++){
        let n=j*W+i;
        if(windows.includes(rgba[n])&&sin(i*.12-f*16)>.13)rgba[n]=c('ffd07a');
      }
    }
    for(let i=0;i<8;i++){
      let a=i*tau/8+f,w=30+20*sin(f*3.14);
      star(x+w*cos(a),y+w*sin(a)*.5-9,R(4*abs(sin(f*tau*2+i))),i%2?white:'fff282');
    }
  }
  let spin=0,active='',start=-Infinity;
  const duration=3000;
  function fx(id,t){return active===id&&t>=start&&t<=start+duration?(t-start)/duration:-1}
  top();oceanHouse();theatre();wonderBase();baoli();rainbow();lakeside();
  const bg=pixels.slice();pixels=new Uint32Array(W*H);
  ship();
  const front=pixels,spans=[];
  for(let i=0;i<front.length;){
    if(!front[i]){i++;continue}
    let a=i;while(i<front.length&&front[i])i++;spans.push([a,front.subarray(a,i)]);
  }
  pixels=rgba;
  function paint(t=0){
    if(active&&t>start+duration){if(active==='wheel')spin=(spin+tau/7)%tau;active=''}
    rgba.set(bg);wheel(t);
    for(let i=0;i<spans.length;i++){const s=spans[i];rgba.set(s[1],s[0])}
    dx=-21;dy=55;critters(t);dx=13;dy=270;perform(t);dx=dy=0;
    bustle(t);lightshow(t);
    ctx.putImageData(frame,0,0);
  }
  function play(id,t=0){
    if(!Object.prototype.hasOwnProperty.call(spots,id))return;
    if(active==='wheel'){
      let u=max(0,min(1,(t-start)/duration));spin=(spin+(.5-.5*cos(Math.PI*u))*tau/7)%tau;
    }
    start=t;active=id;paint(t);
  }
  paint();
  return {paint,play,spots,labels,width:W,height:H};
}
