// Interior of the lakeside helicopter. Attach directly to a 50° camera.
// Screen-space stations set the sight lines; the folded metal and hardware
// have separate depths. One opaque mesh, no lights or texture allocations.
window.makeCabin = T => {
  const cabin = new T.Group();
  cabin.name = 'helicopter-canopy';
  const material = new T.MeshBasicMaterial({
    vertexColors:true, side:T.DoubleSide, fog:false, toneMapped:false
  });
  const span = 2*Math.tan(25*Math.PI/180);
  let mesh, width, dusk;
  function fit(aspect, night=false) {
    if (!(aspect>0 && Number.isFinite(aspect)) || (width===aspect && dusk===!!night)) return;
    width=aspect;
    dusk=!!night;
    const unit=Math.min(width,1.08);
    const pos=[], ink=[], indices=[];
    const palette = new Map();
    function paint(hex) {
      if (!palette.has(hex)) {
        const c=new T.Color(hex);
        // Reflected sky light fades indoors. Leave the instrument lights on.
        if (dusk && hex!==0x65f6eb && hex!==0xffc16a)
          c.multiply(new T.Color(.125,.21,.34));
        palette.set(hex,c);
      }
      return palette.get(hex);
    }
    // x is measured inwards from each screen edge, y down from the roof.
    function vertex(side,x,y,d,hex,light=1) {
      const c=paint(hex);
      pos.push(side*(width*.5-x)*span*d,(.5-y)*span*d,-d);
      ink.push(c.r*light,c.g*light,c.b*light);
      return pos.length/3-1;
    }
    function bridge(a,b) {
      for(let i=1;i<a.length;i++) indices.push(a[i-1],a[i],b[i],a[i-1],b[i],b[i-1]);
    }
    function sweep(start,end,steps,row) {
      let prev=row(start);
      for(let i=1;i<=steps;i++){
        const next=row(start+(end-start)*i/steps);
        bridge(prev,next);
        prev=next;
      }
    }
    // Recessed socket with a shaded stainless chamfer, or a small annunciator.
    function fitting(side,x,y,d,r,lamp) {
      const rings=lamp?[[1,0,0x081729],[.79,.003,0x285266],[.62,.004,lamp],[0,.006,lamp]]
        :[[1,0,0x192b40],[.86,.004,0x51647b],[.69,.008,0xe7f1fb],[.43,.009,0x8695a6],[.34,.009,0x192737],[0,.009,0x101c2d]];
      sweep(0,2*Math.PI,12,a=>rings.map(([k,h,c])=>
        vertex(side,x+r*k*Math.cos(a),y+r*k*Math.sin(a),d-h,c,lamp?1:.77-.34*Math.sin(a+.3))));
    }
    for(const side of [-1,1]){
      // Curve from the overhead sill through the corner into a thin A-pillar.
      // The outer quarter window is open to the landscape between the struts.
      const rail=t=>{
        const q=1-t;
        const x=unit*(.36*q*q*q+.034*t*q*q*3+.026*t*t*q*3-.012*t*t*t);
        const y=-.034*q*q*q+.026*t*q*q*3+.074*t*t*q*3+.58*t*t*t;
        const dx=unit*(-.326*q*q-.016*t*q-.038*t*t);
        const dy=.06*q*q+.096*t*q+.506*t*t;
        const thick=unit*(.046-.023*t);
        const k=thick/Math.hypot(dx,dy);
        return {x,y,u:-dy*k,v:dx*k,thick};
      };
      // Inside out: glazing seal, rolled lip, pearl paint, blue inset, trim.
      const rib=[
        [0,1.036,0x132b40],[.065,1.03,0x0c2339],[.088,1.014,0x6897ad],
        [.119,1.006,0xe3faff],[.15,.99,0xfafdff],[.25,.974,0xc5dce9],
        [.31,.972,0x466580],[.34,.962,0x203c54],[.36,.95,0x365e77],
        [.405,.932,0x137bb3],[.64,.929,0x165b89],[.72,.931,0x143c5d],
        [.76,.94,0x0d233c],[.79,.94,0xadc1ca],[.87,.95,0x647c8f],
        [.94,.964,0x192c41],[1,.979,0x0e1a28]
      ];
      function profile(t,sections) {
        const {x,y,u,v}=rail(t);
        const light=(side===1?.95:.8)*(.78+.23*Math.cos(5*t-1.6));
        return sections.map(([offset,d,col])=>vertex(side,x+offset*u,y+offset*v,d,col,light));
      }
      sweep(0,1,50,t=>profile(t,rib));
      for(const t of [.317,.47,.67]){
        const {x,y,u,v,thick}=rail(t);
        fitting(side,x+u*.54,y+v*.54,.921,thick*.134);
      }
      // Two narrow scarf joints indicate how the glazing is clamped.
      for(const t of [.392,.745]) {
        const band=rib.slice(4,16);
        let previous;
        for (const [dt,col] of [[-.004,0x344e64],[-.002,0xbdd4da],[.002,0x435d74],[.004,0x0b2239]]) {
          const row=profile(t+dt,band.map(([s,d])=>[s,d-.009,col]));
          if(previous)bridge(previous,row);
          previous=row;
        }
      }

      // Only the far shoulders of the coaming are visible. Leave the centre
      // of the windshield clear all the way to the lower edge.
      const lip=[
        [0,.896,0x091b2b],[.002,.891,0x98bac8],[.005,.881,0x416781],
        [.009,.861,0x1b364b],[.017,.831,0x152c41],[.021,.82,0x0b1b2b],
        [.022,.81,0x516877],[.024,.806,0x223749],[.082,.75,0x091522]
      ];
      sweep(0,1,24,t=>{
        const x=(-.025+.259*t)*unit;
        const y=1-unit*(.067+.01*Math.sin(Math.PI*t)-.080*t*t);
        return lip.map(([h,d,col])=>vertex(side,x,y+unit*h,d,col));
      });
      fitting(side,.025*unit,1-.031*unit,.739,.0052*unit);
      // Defroster grille on the left, dim instrument lamps on the right.
      if(side<0){
        for(let i=0;i<6;i++){
          const x=.047+i*.013;
          sweep(0,1,1,t=>[[-.004,0x081527],[.002,0x09182b],[.004,0x657d8b]].map(([w,c])=>
            vertex(side,unit*(x+w+.007*t),1-unit*(.031-.019*t-.001*i),.73,c)));
        }
      } else {
        for(let i=0;i<3;i++)fitting(side,unit*(.06+.017*i),1-unit*(.023-.002*i),.736,.0057*unit,i===2?0xffc16a:0x65f6eb);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(ink,3));
    geom.setIndex(indices);
    if(mesh){mesh.geometry.dispose();mesh.geometry=geom}
    else {
      mesh=new T.Mesh(geom,material);
      mesh.frustumCulled=false;
      cabin.add(mesh);
    }
  }
  cabin.userData.fit=fit;
  cabin.userData.turn=(bankRadians=0)=>{
    // The camera already banks with the aircraft. Only a trace of head roll.
    cabin.rotation.z=-.0035*Math.tanh(bankRadians*2.5);
  };
  fit(1);
  return cabin;
};
