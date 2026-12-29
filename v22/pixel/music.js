/* 湖风来信 • original 32-bar score and one-shot effects for Fuxian Lake.
   Four-four at 94 BPM. No fetched samples, no audio context before opt-in.
   Short, band-limited instrument recordings are synthesised once and reused. */
(() => {
  'use strict';
  const hz = 22050, beat = 60 / 94, bar = 4 * beat, span = bar * 32;
  const {sin,exp,PI,min,max,round,pow} = Math, tau = 2 * PI;
  const notes = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11};
  const midi = n => typeof n === 'number' ? n : 12 * (+n.slice(-1) + 1) + notes[n.slice(0,-1)];
  const speed = (n,r) => n && r ? pow(2,(midi(n) - midi(r)) / 12) : 1;
  // Bass, alternating bass, guide tones. Inversions keep the inner parts close.
  const changes = {
    D:'D2 A2 F#3 A3 B3 E4', A3:'C#2 A2 E3 A3 C#4 E4',
    Bm:'B1 F#2 D3 A3 C#4 F#4', Fm:'F#2 C#3 E3 A3 C#4 F#4',
    G:'G2 D3 F#3 A3 B3 D4', D3:'F#2 A2 D3 A3 D4 E4',
    Em:'E2 B2 G3 B3 D4 F#4', A:'A1 E2 G3 B3 C#4 E4',
    Am:'A1 E2 G3 A3 C4 E4', D7:'D2 A2 F#3 A3 C4 D4',
    C:'C2 G2 E3 G3 B3 D4', E:'E2 B2 E3 G#3 B3 D4',
    F7:'F#2 C#3 E3 A#3 C#4 F#4', B7:'B1 F#2 D#3 A3 B3 F#4',
    Gm:'G2 D3 D3 G3 A#3 E4', Asus:'A1 E2 G3 B3 D4 E4'
  };
  const harmony = ('D A3 Bm Fm G D3 Em A D A3 Bm Fm G D3 Em A '+
                   'G Fm Em A Am D7 G F7 Bm Fm G D3 Em Gm D Asus').split(' ');
  // Detailed phrasing in swung eighths. Dashes carry notes; dots leave breath.
  const tune = [
    '. A4 B4 D5 - - E5 F#5','E5 - C#5 - - A4 - .',
    '. F#4 A4 B4 - D5 C#5 B4','A4 - - - . F#4 E4 .',
    'G4 - B4 D5 - . B4 A4','F#4 - A4 - D5 - E5 -',
    'B4 - - A4 G4 - F#4 E4','E4 - - . . A4 B4 C#5',
    'D5 - - A4 B4 - E5 F#5','E5 - C#5 - - E5 - .',
    'F#5 - E5 D5 - B4 C#5 D5','C#5 - - A4 - . F#4 A4',
    'B4 - D5 - - E5 F#5 A5','F#5 - E5 - D5 - A4 -',
    'G4 - E4 G4 B4 - A4 -','C#5 - - - . E5 D5 C#5',
    'B4 - - D5 - F#5 - .','A4 - C#5 - E5 - F#5 -',
    'G5 - F#5 E5 - D5 B4 -','C#5 - - - . A4 C#5 E5',
    'G5 - - E5 - C5 A4 -','F#4 - A4 - D5 - C5 -',
    'B4 - - A4 G4 - B4 D5','C#5 - - . A#4 - C#5 -',
    'D5 - C#5 B4 - . D5 F#5','A5 - F#5 - E5 - C#5 -',
    'B4 - D5 - - A4 B4 D5','F#4 - - A4 D5 - E5 -',
    'G5 - E5 D5 - B4 - .','A#4 - - A4 - G4 E4 -',
    'F#4 - A4 - D5 - - -','- - . . . E4 F#4 E4'
  ];
  function score(){
    const out=[];
    for(let b=0;b<32;b++){
      const ch=changes[harmony[b]].split(' ').map(midi), middle=b>=16&&b<24;
      const rest=b===7 || b===15 || b===23 || b===31;
      const add=(slot,voice,n,vol,beats=1,bus='both',delay=0) => {
        const at=b*bar + (slot*.5 + ((slot % 2)===1?.038:0))*beat + delay;
        out.push({at,voice,n,vol,dur:beats*beat,bus});
      };
      const phrase=tune[b].split(' ');
      for(let i=0;i<8;i++){
        if(phrase[i]==='.'||phrase[i]==='-')continue;
        let length=1;
        while(phrase[i+length]==='-')length++;
        if(i+length===8&&b<31){
          for(const s of tune[b+1].split(' ')){if(s!=='-')break;length++}
        }
        const pitch=midi(phrase[i]), amp=(i===0?.19:i%2?.138:.16) * (pitch>=78?.87:1);
        if(middle || b>=28){
          add(i,'reed',pitch,amp*.83,length*.46);
          add(i,'wood',pitch-12,amp*.47,length*.48);
        } else {
          add(i,'wood',pitch,amp,length*.48+.12);
          if(length>=2)add(i,'reed',pitch,amp*.30,length*.5);
        }
        if(length>=2 && i<6) add(i+1.5,'wood',pitch,.022,.53);
        if(i===0||i===3||length>2)add(i,'bell',pitch,.058,.97,'park',.016);
      }
      // Deliberately spare low end for small speakers.
      add(0,'bass',ch[0],.16,1.26);
      add(3,'bass',ch[1],.104,.43);
      if(!rest)add(4,'bass',ch[0]+(b%4===2?12:0),.123,.84);
      if(b%2===1 && !rest)add(6.5,'bass',ch[1],.08,.45);
      if(rest) add(6,'bass',ch[0],.085,.72);
      for(let j=2;j<6;j++){
        add(0,'pad',ch[j],.042,3.88,'both',.013*(j-2));
        if(!rest)add(3,'wood',ch[j],.043,.37,'park',.009*(j-2));
      }
      // Bright counterpoint uses the same pulse width at two octaves.
      const answer=b%2?[3,4,5,4]:[2,3,5,4];
      for(let j=0;j<4;j++){
        if(!rest||j<2) add(1+2*j,'pluck',ch[answer[j]]+(middle?0:12),.039,.51);
        if(j<3 && !rest)add(2*j,'pluck',ch[answer[3-j]],.036,.45,'park',.013);
      }
      if(b%4===3&&!rest)add(7,'bell',ch[4]+12,.04,1.3);
      add(0,'kick',0,.094,.49);
      if(!rest)add(4,'kick',0,.079,.46);
      if(b%4===2)add(5.5,'kick',0,.053,.3,'park');
      for(const i of [2,6]){
        if(!rest||i===2)add(i,'rim',0,.048,.35);
        add(i+1,'brush',0,.048,.23);
        add(i-.5,'brush',0,.032,.22,'park');
      }
      if(b===0||b===13||b===25)add(.25,'water',0,.043,4.55);
      if(b===6||b===22){
        add(4.5,'bird',0,.019,.56,'lake');
        add(5.5,'bird',0,.012,.42,'lake');
      }
    }
    return out.sort((a,b)=>a.at-b.at);
  }
  // Each instrument has a small mono sample and a reference pitch.
  const specs = {
    wood:['D5',1.65], reed:['D5',2.4], bell:['E5',1.7],
    pluck:['A4',.92], pad:['A3',3.85], bass:['E2',1.8],
    kick:[0,.33], brush:[0,.18], rim:[0,.18], water:[0,3.1],
    bird:[0,.37], splash:[0,.66], bubble:[0,.36], twit:[0,.23]
  };
  function printVoice(name){
    const [root,seconds]=specs[name], len=round(hz*seconds);
    const wav=new Float32Array(len), pitch=root?440*pow(2,(midi(root)-69)/12):1;
    let seed=719761,soft=0,hard=0,phase=0;
    for(let i=0;i<len;i++){
      let t=i/hz, a=t*tau*pitch, y=0, attack=.004;
      if(root){
        switch(name){
          // Struck wood, a very short fourth partial and a hollow resonator.
          case 'wood':
            y=.92*sin(a)*exp(-3.4*t) + .34*sin(a*3.92)*exp(-29*t) + .21*sin(a*2.02)*exp(-12*t);
            break;
          case 'bell':
            y=(sin(a)+.18*sin(2*a))*exp(-3.1*t)+.32*sin(2.76*a)*exp(-10*t);
            break;
          case 'reed':{
            attack=.027;
            const p=a+.085*sin(t*31)*min(1,t*3);
            y=(sin(p)+.13*sin(2*p)+.066*sin(3*p))*exp(-.92*t);
            break;
          }
          case 'pad':
            attack=.14;
            y=(.50*sin(a)+.46*sin(a*1.006)+.094*sin(a*1.998))*exp(-.28*t);
            break;
          case 'pluck':
            y=(sin(a)+.28*sin(a*2)+.11*sin(a*3)-.08*sin(a*5))*exp(-6.9*t);
            break;
          case 'bass':
            attack=.008;
            y=(sin(a)-sin(3*a)/9+sin(5*a)/25+.23*sin(2*a))*exp(-1.02*t);
            break;
        }
      }else{
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const noise=seed/2147483648-1;
        soft+=.045*(noise-soft); hard+=.56*(noise-hard);
        switch(name){
          case 'kick': y=sin(tau*(55*t+1.32*(1-exp(-56*t))))*exp(-15*t);break;
          case 'brush': y=(noise-hard)*exp(-34*t);break;
          case 'rim': y=(.86*hard+.5*sin(1017*tau*t)+.32*sin(762*tau*t))*exp(-34*t);break;
          case 'water': y=(2.2*soft+.42*hard)*pow(sin(PI*t/seconds),2)*(.7+.29*Math.cos(7*t));break;
          case 'splash': y=(soft*2+.84*hard)*exp(-5*t);attack=.014;break;
          case 'bubble':
            phase+=tau*(415+520*(1-exp(-12*t)))/hz;
            y=sin(phase)*exp(-15*t);break;
          case 'bird': case 'twit':
            phase+=tau*(name==='bird'?1580+355*sin(25*t)+235*t:800+625*sin(15*t))/hz;
            y=(sin(phase)+.061*sin(2*phase))*pow(sin(PI*t/seconds),2);
            break;
        }
      }
      wav[i]=y*min(1,t/attack,(seconds-t)*42);
    }
    return wav;
  }
  // A small, consistent melodic vocabulary for touch feedback.
  function chime(id){
    const events=[], note=(dt,voice,n,vol,dur)=>events.push({at:dt,voice,n,vol,dur});
    const hit=(dt,n,vol=.15,dur=.38)=>note(dt,'wood',n,vol,dur);
    switch(id){
      case 'tap':hit(0,'A5',.104,.122);break;
      case 'open':hit(0,'A4');hit(.078,'D5');hit(.16,'F#5');break;
      case 'boat':
        note(0,'splash',0,.14,.54);note(.022,'bubble',0,.097,.23);
        hit(.14,'E5',.11,.21);hit(.227,'A5',.096,.25);break;
      case 'save':
        hit(0,'D5');hit(.09,'F#5');hit(.18,'A5');note(.27,'bell','D6',.127,.82);break;
      case 'dolphins':
        note(0,'twit',0,.087,.23);note(.18,'bubble',0,.12,.33);note(.25,'splash',0,.117,.55);break;
      case 'pets':hit(0,'B4',.13,.18);hit(.11,'F#5',.152,.17);note(.21,'bird',0,.035,.35);break;
      case 'wheel':for(const [j,n] of ['D5','A5','F#5','B5','D6'].entries())note(.095*j,'bell',n,.081,.57);break;
      case 'view':hit(0,'E5',.132);hit(.072,'B4',.115);hit(.145,'D5',.128);break;
    }
    return events;
  }
  let ac, master, park, lake, common, fx, events, t0, idx=0, loop=0, timer=0;
  let active=false, hidden=false, setting='lake', epoch=0, halt=0, lastHit=-5;
  const buffers=new Map();
  function gain(to,value){
    const g=ac.createGain();g.gain.value=value;g.connect(to);return g;
  }
  function ramp(node,value,seconds){
    if(!node)return;
    const now=ac.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value,now,seconds*.28);
  }
  function play(ev,start,bus){
    const {voice,n,vol,dur}=ev;
    let sample=buffers.get(voice);
    if(!sample){
      const pcm=printVoice(voice);
      sample=ac.createBuffer(1,pcm.length,hz);
      sample.getChannelData(0).set(pcm);buffers.set(voice,sample);
    }
    const source=ac.createBufferSource(), volume=gain(bus || (ev.bus==='park'?park:ev.bus==='lake'?lake:common),vol);
    const rate=speed(n,specs[voice][0]), end=start+min(sample.duration/rate,dur);
    source.buffer=sample;
    source.playbackRate.value=rate;
    volume.gain.setValueAtTime(vol,max(start,end-min(.12,dur*.35)));
    volume.gain.linearRampToValueAtTime(0,end);
    source.connect(volume); source.start(start);source.stop(end+.002);
    // One-shot sources and their unreferenced gains are collected by Web Audio.
  }
  function schedule(){
    if(!active||hidden||!ac)return;
    const now=ac.currentTime, head=now+.32;
    // Missed beats are skipped, never replayed in a burst.
    if(now>t0+(loop+1)*span){loop=Math.floor((now-t0)/span);idx=0}
    while(t0+loop*span+events[idx].at<head){
      const e=events[idx], at=t0+loop*span+e.at;
      if(at>=now-.022) play(e,max(now,at));
      if(++idx===events.length){idx=0;loop++}
    }
  }
  function install(){
    const C=window.AudioContext || window.webkitAudioContext;
    if(!C)return false;
    ac=new C();
    master=gain(ac.destination,0);
    common=gain(master,.91);fx=gain(master,.91);
    lake=gain(master,setting==='lake'?1:0);
    park=gain(master,setting==='park'?1:0);
    events=score();idx=0;loop=0;buffers.clear();
    t0=ac.currentTime+.058;
    return true;
  }
  function stop(silent=false){
    clearInterval(timer);timer=0;clearTimeout(halt);
    if(!ac)return;
    ramp(master,0,silent?.017:.063);
    const suspend=()=>{if((!active||hidden)&&ac.state!=='closed')ac.suspend?.().catch(()=>{})};
    if(silent)suspend();else halt=setTimeout(suspend,90);
  }
  function start(){
    clearTimeout(halt);
    ramp(master,.775,.091);schedule();
    if(!timer)timer=setInterval(schedule,133);
  }
  async function enable(on){
    const request=++epoch;
    if(!on){active=false;stop();return false}
    try{
      if((!ac||ac.state==='closed')&&!install())return false;
      clearTimeout(halt);
      // Calling resume before the first await keeps the initiating user gesture.
      if(ac.state!=='running')await ac.resume();
      if(request!==epoch)return active;
      active=ac.state==='running';
      if(active&&!hidden)start();else stop(true);
      return active;
    }catch(e){
      if(request===epoch){active=false;stop(true)}
      return false;
    }
  }
  window.LakeMusic={
    enable,
    mode(next){
      setting=next==='park'?'park':'lake';
      ramp(lake,setting==='lake'?1:0,.71);ramp(park,setting==='park'?1:0,.71);
    },
    effect(id){
      if(!active||hidden||!ac)return;
      const now=ac.currentTime;
      if(now-lastHit<(id==='tap'?.054:.018))return;
      lastHit=now;
      for(const ev of chime(id))play(ev,now+.004+ev.at,fx)
    },
    pause(isHidden){
      hidden=!!isHidden;
      if(!active)return;
      if(hidden)stop(true);
      else enable(true);
    },
    isOn:()=>active
  };
})();
