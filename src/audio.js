/* ---------- Sound ---------- */
const DRUM=new Set(['kick','snare','brush','rim','hat','foot','ride','crash','openhat']);
const Snd={ctx:null,ready:null,a4:440,
  /* iPhone and iPad only start sound from inside a tap, and can leave a context that looks alive but whose clock never moves.
     So: samples are decoded ahead of time, a fresh context is made during the tap when the last one is suspect,
     and nothing plays until the clock is seen moving. */
  init(){ // call from a tap, before any await
    if(this.ctx&&(this.stale||this.ctx.state==='closed')&&!Mic.on)this.drop();
    if(!this.ctx)this.build();this.kick();return this.start();},
  build(){this.session();const C=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new C({latencyHint:'interactive'});this.stale=false;
      this.out=c.createDynamicsCompressor();this.out.threshold.value=-14;this.out.ratio.value=3;this.out.connect(c.destination);
      const len=c.sampleRate*1.7,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const k=.35+.5*i/len;lp=lp*k+(Math.random()*2-1)*(1-k);d[i]=lp*Math.pow(1-i/len,3.2);}}
      this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.55;this.rev.connect(rg).connect(this.out);
      this.bus={};for(const[k,v,r]of[['band',.8,0],['sax',.6,.32],['voice',.7,.4],['click',.7,0],['drone',.5,.15]]){const g=c.createGain();g.gain.value=v;g.connect(this.out);if(r){const s=c.createGain();s.gain.value=r;g.connect(s).connect(this.rev);}this.bus[k]=g;}
      for(const[k,r]of[['piano',.25],['bass',.05],['drums',.18],['strings',.4]]){const g=c.createGain(),s=c.createGain();s.gain.value=r;g.connect(this.bus.band);g.connect(s).connect(this.rev);this.bus[k]=g;}},
  drop(){const c=this.ctx;this.ctx=null;this.live.clear();if(this.drone){this.drone=null;Tuner.dn=null;}try{c.close().catch(()=>{});}catch(e){}},
  kick(){const c=this.ctx;try{const p=c.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}try{const n=c.createBufferSource();n.buffer=c.createBuffer(1,1,22050);n.connect(c.destination);n.start(0);}catch(e){}},
  async moving(ms){const c=this.ctx,t=c.currentTime,e=performance.now()+ms;while(performance.now()<e){await new Promise(r=>setTimeout(r,30));if(c!==this.ctx)return false;if(c.state==='running'&&c.currentTime>t)return true;}return false;},
  async start(){await this.load();if(await this.moving(700))return;
    if(Mic.on)this.kick();else{this.drop();this.build();this.kick();}
    if(await this.moving(1000))return;this.stale=true;const e=Error('audio');e.state=this.ctx.state;throw e;},
  session(){try{const a=navigator.audioSession,t=Mic.on||Mic.wait?'play-and-record':'playback';if(a&&a.type!==t)a.type=t;}catch(e){}},
  load(){return this.ready||(this.ready=this.decode().catch(e=>{this.ready=null;throw e;}));},
  async decode(){const b=atob(SAMPLES),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);
    const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(1,1,44100);
    this.buf=await new Promise((ok,no)=>{const p=c.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no);});
    const d=this.buf.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.25)i++;this.off=i/this.buf.sampleRate-0.001;}, // a click marks where samples begin; encoders pad differently
  play(inst,m,t,dur,v,bus=DRUM.has(inst)?'drums':this.bus[inst]&&inst!=='sax'?inst:'piano'){const S=SMAP[inst];if(!this.buf||!S)return;let b=S[0];for(const s of S)if(Math.abs(s[0]-m)<Math.abs(b[0]-m))b=s;
    const c=this.ctx,n=c.createBufferSource(),g=c.createGain();n.buffer=this.buf;const drum=S.length===1,r=drum?1:Math.pow(2,(m-b[0])/12)*this.a4/440;n.playbackRate.value=r;
    const max=b[2]/r-.02,rel={piano:.22,bass:.09,strings:.45,sax:.09,voice:.16}[inst]||.05,hold=drum?max:Math.min(dur,max-rel);t=Math.max(t,c.currentTime);const soft=inst==='strings'||inst==='voice';
    g.gain.setValueAtTime(soft?0:v,t);if(soft)g.gain.linearRampToValueAtTime(v,t+Math.min(inst==='voice'?.05:.18,hold*.4));
    g.gain.setValueAtTime(v,t+hold);if(!drum)g.gain.linearRampToValueAtTime(0,t+hold+rel);
    n.connect(g).connect(this.bus[bus]);n.start(t,this.off+b[1],b[2]);n.stop(t+(drum?max:hold+rel+.02));this.live.add(n);n.onended=()=>this.live.delete(n);},
  live:new Set(),hush(){this.live.forEach(n=>{try{n.stop();}catch(e){}});this.live.clear();},
  click(t,lvl){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=lvl===2?1760:lvl===1?1175:880;o.type='triangle';const v=[.22,.55,.9][lvl];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.001);g.gain.exponentialRampToValueAtTime(.001,t+.045);o.connect(g).connect(this.bus.click);o.start(t);o.stop(t+.06);this.live.add(o);o.onended=()=>this.live.delete(o);},
  drone:null,setDrone(midi,fifth=true){const c=this.ctx;if(this.drone){const d=this.drone,t=c.currentTime;d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(0,t,.08);d.o.forEach(o=>o.stop(t+.6));this.drone=null;}
    if(midi===null)return;const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(g).connect(this.bus.drone);g.gain.value=0;g.gain.setTargetAtTime(.32,c.currentTime,.12);
    const f0=this.a4*Math.pow(2,(midi-69)/12),o=[];for(const[r,v,ty]of[[1,.5,'sawtooth'],[1,.4,'triangle'],[2,.18,'triangle'],[.5,.35,'triangle'],...(fifth?[[1.5,.22,'triangle']]:[])]){const x=c.createOscillator(),y=c.createGain();x.type=ty;x.frequency.value=f0*r;y.gain.value=v;x.connect(y).connect(f);x.start();o.push(x);}this.drone={o,g};}
};
/* ---------- Microphone and pitch ---------- */
const Mic={on:false,users:new Set(),
  async start(){if(this.on)return;this.wait=true;try{await Snd.init().catch(()=>{});await this.open();}finally{this.wait=false;}},
  async open(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Error('insecure');
    this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const c=Snd.ctx;if(c.state!=='running')await c.resume();this.src=c.createMediaStreamSource(this.stream);this.an=c.createAnalyser();this.an.fftSize=4096;this.src.connect(this.an);this.b=new Float32Array(4096);this.on=true;Snd.session();
    this.timer=setInterval(()=>this.tick(),28);UI.mic();},
  stop(){if(!this.on)return;clearInterval(this.timer);this.src.disconnect();this.stream.getTracks().forEach(t=>t.stop());this.on=false;Snd.session();Snd.stale=true;UI.mic();},
  tick(){this.an.getFloatTimeDomainData(this.b);const r=detect(this.b,Snd.ctx.sampleRate);r.now=Snd.ctx.currentTime;this.users.forEach(f=>f(r));}};
const _d=new Float32Array(700);
function detect(b,sr){ // YIN with cumulative mean normalisation, tuned to the alto's range
  const N=1600,off=b.length-N-600;let e=0;for(let i=off;i<b.length;i++)e+=b[i]*b[i];const rms=Math.sqrt(e/(b.length-off));if(rms<.004)return{f:0,rms,c:0};
  const lo=Math.floor(sr/1500),hi=Math.min(598,Math.ceil(sr/110));let run=0;_d[0]=1;
  for(let l=1;l<=hi;l++){let s=0;for(let i=0;i<N;i+=2){const x=b[off+i]-b[off+i+l];s+=x*x;}run+=s;_d[l]=run?s*l/run:1;}
  let t=-1;for(let l=lo;l<hi;l++)if(_d[l]<.14){while(l+1<hi&&_d[l+1]<_d[l])l++;t=l;break;}
  if(t<0)return{f:0,rms,c:0};const a=_d[t-1],m=_d[t],z=_d[t+1],p=t+(a-z)/(2*(a-2*m+z)||1);return{f:sr/p,rms,c:1-m};
}
const f2m=f=>69+12*Math.log2(f/Snd.a4);
