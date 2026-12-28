/* ---------- App ---------- */
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KEY='woodshed.v1';
let S={days:{},len:25,best:{},focus:'grace',mine:[],bpm:{},opt:{mel:true,band:true,click:false,count:true,names:false,mix:{sax:true,voice:false,piano:true,bass:true,drums:true,strings:true},fing:true,ramp:false,size:12,vb:.8,vm:.5},a4:440,look:'dark',prog:{}};
const look=()=>{document.documentElement.dataset.look=S.look==='auto'?'':S.look;};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o,opt:{...S.opt,...o.opt,mix:{...S.opt.mix,...(o.opt&&o.opt.mix)}}};}catch(e){}
look();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){if(!save.w){save.w=1;UI.toast('This browser isn’t saving data. Save a backup before you close the page.');}}};
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>S.days[dkey()]||(S.days[dkey()]={sec:0,done:[]});
const press=(b,v)=>b.setAttribute('aria-pressed',!!v);
const UI={
  toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(this.tt);this.tt=setTimeout(()=>e.hidden=true,4200);},
  dialog(html){const d=$('dlg');d.innerHTML=html;d.showModal();return d;},
  show(v){if(this.v==='player'&&v!=='player')P.stop();if(this.v==='tuner'&&v!=='tuner')Tuner.off();this.v=v;document.body.dataset.v=v;$('more').hidden=true;document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
    document.querySelectorAll('nav button').forEach(b=>b.dataset.v===(v==='player'?P.from:v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0);
    if(v==='today')Today.draw();if(v==='songs')Lib.draw();if(v==='player')P.draw();if(v==='scales')Sc.draw();if(v==='tuner')Tuner.size();},
  mic(){$('tgo').textContent=Tuner.live&&Mic.on?'Stop listening':'Start listening';},
  noSound(e){this.dialog(`<h2>Sound didn’t start</h2>${e&&e.message==='audio'?'<p>Your device is holding the sound back. Close this and tap Play once more.</p><p>If it still won’t start, end any call or voice chat, close other apps that are playing audio, and open this page in Safari.</p>':'<p>The instrument sounds didn’t load. Reload the page and try again.</p>'}<p class="dim" style="font-size:14px">Details: ${esc(e&&(e.state||e.message)||'unknown')}</p><form method="dialog"><button class="btn go">OK</button></form>`);},
  micFail(e){this.dialog(`<h2>The microphone isn’t available</h2><p>${e&&e.message==='insecure'||!isSecureContext?'Browsers only allow the microphone on a secure address. Open the app from an https:// link, such as GitHub Pages.':e&&e.name==='NotFoundError'?'No microphone was found on this device.':'Permission was refused, or this window doesn’t allow it. Open the app in Safari, tap the page settings button beside the address, and set Microphone to Allow. Then reload.'}</p><p class="dim">Songs, scales, the metronome and fingerings all work without it.</p><form method="dialog"><button class="btn go">OK</button></form>`);}
};
async function micOn(){try{await Mic.start();return true;}catch(e){UI.micFail(e);return false;}}
let lock=null;async function awake(){try{if(!lock&&navigator.wakeLock&&!document.hidden){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null;}}catch(e){}}
async function saveFile(name,blob){const c=window.claude&&await Promise.race([window.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),3000))]).catch(()=>null);
  if(c){try{await c.save({filename:name,data:blob});}catch(e){UI.toast('The file wasn’t saved.');}return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);}
function pick(accept,cb){const f=$('file');f.accept=accept;f.value='';f.onchange=()=>f.files[0]&&cb(f.files[0]);f.click();}

/* Navigation */
const ic={today:'<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7.500V12l3 2"/><path d="M16 3.900a9 9 0 0 1 4 4"/>',songs:'<path d="M9 18V5.500l11-2.300v12.600"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="15.800" r="2.500"/>',scales:'<path d="M4 20V15M9.300 20v-9M14.700 20V8M20 20V4"/>',tuner:'<path d="M3.500 17.500a8.700 8.700 0 1 1 17 0"/><path d="M12 17l3.500-7"/><circle cx="12" cy="17.500" r="1.200"/>',metro:'<path d="M9 3.500h6L19 20.500H5z"/><path d="M12 16l6.500-9.500M7 15.500h10"/>',finger:'<circle cx="8.500" cy="5" r="2.500"/><circle cx="8.500" cy="12" r="2.500"/><circle cx="8.500" cy="19" r="2.500"/><path d="M16 6.500v3M16 14.500v3"/>',play:'<path d="M7 4.600v14.800a1 1 0 0 0 1.520.850l12-7.400a1 1 0 0 0 0-1.700l-12-7.400A1 1 0 0 0 7 4.600z"/>',stop:'<rect x="5.500" y="5.500" width="13" height="13" rx="2.500"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 tone:'<path d="M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/>',flex:'<path d="M8 20V5M4.500 8.500L8 5l3.500 3.500M16 4v15M12.500 15.500L16 19l3.500-3.500"/>',tongue:'<path d="M5 8v8M10 5v14M15 8v8M20 10v4"/>',slow:'<path d="M12 7v5l3.500 2"/><circle cx="12" cy="12" r="8.500"/>'};ic.scale=ic.scales;ic.band=ic.songs;
const icon=(k,f)=>`<svg class="i${f?' f':''}" viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
document.querySelector('nav').innerHTML=[['today','Today'],['songs','Songs'],['scales','Scales'],['tuner','Tuner'],['metro','Metronome'],['finger','Fingerings']].map(([v,l])=>`<button data-v="${v}">${icon(v)}<span>${l}</span></button>`).join('');
const nn=()=>{const m=innerWidth<=640;document.querySelector('nav [data-v=metro] span').textContent=m||innerWidth<=1000?'Click':'Metronome';document.querySelector('nav [data-v=finger] span').textContent=m||innerWidth<=1000?'Keys':'Fingerings';};nn();addEventListener('resize',nn);
/* Cover art: machined shapes from the horn, picked by title */
function art(t){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h=(h^h>>>16)>>>0;const P=[['#2b2f36','#4a515c','#aeb8c6'],['#14283b','#23486a','#8fb6da'],['#ff7a1a','#e05f00','#1a0a00'],['#3a1a0c','#7a3410','#ff9a4d'],['#25302a','#40574a','#a9c4b3'],['#d9dade','#b4b6bd','#26272b'],['#3b1518','#702a2e','#e58a86']][h%7],k=(h>>>5)%5,a=(h>>>11)%8;let g='';
 if(k===0)for(let i=5;i>0;i--)g+=`<circle cx="${28+a*5}" cy="${72-a*3}" r="${i*15}" fill="${i%2?P[1]:P[0]}"/>`;else if(k===1)for(let i=0;i<7;i++)g+=`<rect x="${6+i*13.200}" y="${18+Math.abs(i-a%7)*9}" width="8" height="90" rx="4" fill="${i===a%7?P[2]:P[1]}"/>`;
 else if(k===2)for(let i=0;i<9;i++)g+=`<circle cx="${22+i%3*28}" cy="${22+Math.floor(i/3)*28}" r="10.500" fill="${(h>>(i+6))&1?P[2]:P[1]}"/>`;else if(k===3)g=`<path d="M-5 ${60+a}C20 ${10+a*3} 38 ${95-a} 60 50S95 ${30+a*3} 110 40V110H-5Z" fill="${P[1]}"/><path d="M-5 ${78}C25 ${50+a*2} 45 105 70 72S100 60 110 66V110H-5Z" fill="${P[2]}"/>`;
 else g=`<path d="M0 100L${40+a*4} 0H100V100Z" fill="${P[1]}"/><circle cx="${56+a*2}" cy="52" r="19" fill="${P[2]}"/>`;
 return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${P[0]}"/>${g}</svg>`;}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){if(b.dataset.v==='songs'){Lib.co=null;Lib.lv=0;$('find').value='';}UI.show(b.dataset.v);}};

/* ---------- Player ---------- */
const P={song:null,base:null,playing:false,wait:false,listen:false,pos:0,bpm:80,loop:null,segs:[],from:'songs',marks:{},
  open(song,o={}){this.stop();this.base=song;this.shift=0;this.from=UI.v==='player'?this.from:UI.v||'songs';this.bpm=o.bpm||S.bpm[song.id]||song.bpm;this.wait=!!o.wait;this.listen=false;$('res').hidden=true;this.queue=o.queue||(song.kind?null:inCo((byId(song.id)||{g:['all']}).g[0]).map(s=>s.id));this.set(song);UI.show('player');},
  set(song){this.song=song;const w=t=>warp(t,song.swing);this.loop=null;this.pos=0;this.marks={};
    this.mel=song.ev.map((e,i)=>({t:w(e.t),d:w(e.t+e.d)-w(e.t),k:'mel',m:e.midi-ALTO,e,i}));
    this.acc=band(song).map(e=>({...e,t:w(e.t),d:Math.max(.05,w(e.t+e.d)-w(e.t)),k:'acc'}));this.cl=[];
    this.unit=song.den===8?(song.num>3&&song.num%3===0?1.5:.5):song.den===2?2:1;
    song.bars.forEach((b,i)=>{const o=i===0&&b.len<song.barLen?song.barLen-b.len:0;for(let t=0;t<song.barLen-.01;t+=this.unit)if(t>=o-.01&&t-o<b.len-.01)this.cl.push({t:b.t+t-o,d:0,k:'click',l:t===0?2:1});});
    this.q=[...this.mel,...this.acc,...this.cl].sort((a,b)=>a.t-b.t);},
  draw(){const s=this.song;if(!s)return;$('ptitle').textContent=s.title;$('pby').textContent=s.by;$('pmid').classList.toggle('nof',!S.opt.fing);
    const w=$('score').clientWidth-parseFloat(getComputedStyle($('score')).paddingLeft)*2;if(w<100)return;const r=engrave(s,w,Math.min(S.opt.size,w/46>S.opt.size?S.opt.size:Math.max(6.6,w/46)),{names:S.opt.names,chords:!s.kind});$('score').innerHTML=r.html;this.lay=r;
    this.anch=[];s.bars.forEach(b=>b.notes.forEach(n=>{const p=r.pos[n.i];this.anch.push({t:warp(n.T,s.swing),x:p.x,l:p.line});}));
    this.svgs=[...$('score').querySelectorAll('.line')];this.ng={};$('score').querySelectorAll('.n').forEach(g=>this.ng[g.dataset.i]=g);this.lastL=-1;this.lastN=null;
    for(const i in this.marks)this.paint(+i,this.marks[i]);this.showLoop();this.cursor(this.pos,true);this.ui();this.mixer();},
  ui(){$('play').innerHTML=icon(this.playing?'stop':'play',1);$('play').setAttribute('aria-label',this.playing?'Stop':'Play');$('score').classList.toggle('paper',!!S.opt.paper);$('bpm').textContent=Math.round(this.bpm);press($('loop'),this.loop);press($('wait'),this.wait);press($('listen'),this.listen);press($('along'),!this.wait&&!this.listen);$('nx').disabled=!this.queue;$('nx').style.display=this.queue?'':'none';},
  paint(i,c){this.mel[i].e.ids.forEach(id=>{const g=this.ng[id];if(g){g.classList.remove('ok','miss');if(c)g.classList.add(c);}});},
  clearMarks(a=0,b=1e9){for(const i in this.marks){const t=this.mel[i].t;if(t>=a-.01&&t<b-.01){this.paint(+i,null);delete this.marks[i];}}this.st={};},
  showLoop(){document.querySelectorAll('#score .bar').forEach(r=>r.classList.toggle('lp',!!this.loop&&+r.dataset.b>=this.loop.a&&+r.dataset.b<=this.loop.b));},
  range(){const B=this.song.bars;return this.loop?[B[this.loop.a].t,B[this.loop.b].t+B[this.loop.b].len]:[0,this.song.total];},
  async play(){if(this.playing)return this.stop();if(this.busy)return;this.busy=true;$('res').hidden=true;
    try{if((this.wait||this.listen)&&!await micOn())return;try{await Snd.init();}catch(e){UI.noSound(e);return;}if(Metro.on)Metro.toggle();awake();
    this.levels(0);
    const[a,b]=this.range();if(this.loop||this.pos>=b-.05)this.pos=a;this.clearMarks(this.pos);this.wrong=0;this.whole=!this.loop&&this.pos<this.song.total*.15;this.full=false;this.playing=true;this.runs=0;this.ui();
    if(this.wait){this.wi=this.mel.findIndex(e=>e.t>=this.pos-.01);if(this.wi<0)this.wi=0;this.arm=true;this.hits=0;this.bad=0;this.peak=0;this.slip={};this.cursor(this.mel[this.wi].t);}
    else{const st=this.pos,sp=60/this.bpm,L=this.song.barLen,b0=this.song.bars[0].len,pk=st===0&&b0<L-.01?L-b0:0;let c=S.opt.count?L+pk:0;if(c&&L<2&&c<3)c+=L;
      this.count=c>0;this.start=st;this.hb=st-c;this.ht=Snd.ctx.currentTime+.12;this.cn=0;this.segs=[];this.end=null;this.seen=-1;const go=()=>{try{this.tick();}catch(e){this.halt('Playback hit a problem ('+e.message+'). Tap Play to try again.');}};this.timer=setInterval(go,30);go();if(!this.playing)return;}
    if(this.wait||this.listen)Mic.users.add(this.hear);this.frame();}finally{this.busy=false;}},
  halt(msg){this.full=this.whole=false;this.stop();Snd.stale=true;UI.toast(msg);},
  tick(){const now=Snd.ctx.currentTime,sp=60/this.bpm,wall=performance.now();if(now!==this.seen){this.seen=now;this.seenAt=wall;}else if(wall-this.seenAt>1200)return this.halt('Something interrupted the sound. Tap Play to start again.');
    if(this.ht<now-.3)this.ht=now+.05;
    while(this.ht<now+.2&&!this.end){const[a,b]=this.range(),lim=this.count?this.start:b,nb=Math.min(this.hb+.08/sp,lim);this.segs.push({t:this.ht,b:this.hb,sp,c:this.count});if(this.segs.length>60)this.segs.splice(0,30);
      if(this.count){for(let t=this.start-this.song.barLen*4;t<nb-1e-6;t+=this.unit)if(t>=this.hb-1e-6)Snd.click(this.ht+(t-this.hb)*sp,1);}
      else{let l=0,h=this.q.length;while(l<h){const m=(l+h)>>1;this.q[m].t<this.hb-1e-6?l=m+1:h=m;}
        for(;l<this.q.length&&this.q[l].t<nb-1e-6;l++){const e=this.q[l],T=this.ht+(e.t-this.hb)*sp,d=Math.min(e.d,lim-e.t)*sp;
          if(e.k==='mel'){const L=Math.max(.06,d*.94-.03);if(S.opt.mix.sax)Snd.play('sax',e.m,T,L,.5,'sax');if(S.opt.mix.voice)Snd.play('voice',e.m,T,Math.max(.1,d*.98),.55,'voice');}else if(e.k==='acc'){if(S.opt.mix[DRUM.has(e.i)?'drums':e.i==='sax'?'strings':e.i])Snd.play(e.i,e.m,T,d,e.v);}else if(S.opt.click)Snd.click(T,e.l);}}
      this.ht+=(nb-this.hb)*sp;this.hb=nb;
      if(nb>=lim-1e-6){if(this.count)this.count=false;else if(this.loop){this.hb=a;this.wrapAt=this.ht;this.runs++;if(S.opt.ramp){this.bpm=Math.min(260,this.bpm+3);this.ui();}}else this.end=this.ht;}}
    if(this.end&&now>this.end+.25)this.finish();},
  beat(now){let s=null;for(let i=this.segs.length-1;i>=0;i--)if(this.segs[i].t<=now){s=this.segs[i];break;}return s?{b:s.b+(now-s.t)/s.sp,c:s.c}:null;},
  frame(){if(!this.playing)return;if(!this.wait){const p=this.beat(Snd.ctx.currentTime-(Snd.ctx.outputLatency||0));if(p){if(!p.c){if(p.b<this.pos-.5&&this.loop&&this.listen)this.clearMarks(...this.range());this.pos=Math.min(p.b,this.song.total);this.cursor(this.pos);}else this.cursor(this.start);}}
    requestAnimationFrame(()=>this.frame());},
  cursor(b,force){const A=this.anch;if(!A||!A.length)return;let i=0;while(i+1<A.length&&A[i+1].t<=b+1e-3)i++;const c=A[i],n=A[i+1],end=n&&n.l===c.l?n.x:this.lay.lines[c.l].end,tn=n?n.t:warp(this.song.total,0),x=c.x+(end-c.x)*clamp((b-c.t)/(tn-c.t||1),0,1);
    if(c.l!==this.lastL){this.svgs.forEach((s,k)=>{if(k!==c.l)s.querySelector('.ph').setAttribute('x',-9);});const el=this.svgs[c.l],sc=$('score');if(this.lastL!==-1||force)sc.scrollTo({top:c.l?Math.max(0,el.offsetTop-sc.clientHeight*.22):0,behavior:force?'auto':'smooth'});this.lastL=c.l;}
    this.svgs[c.l].querySelector('.ph').setAttribute('x',x.toFixed(2));
    let k=-1;for(let j=0;j<this.mel.length&&this.mel[j].t<=b+1e-3;j++)k=j;const cur=this.mel[Math.max(0,k)],on=k<0||b<cur.t+cur.d;
    const id=on?Math.max(0,k):-1-k;if(id!==this.lastN){document.querySelectorAll('#score .now').forEach(g=>g.classList.remove('now'));this.lastN=id;const show=on?cur:this.mel[k+1]||cur,nx=this.mel[show.i+1];if(on)show.e.ids.forEach(q=>this.ng[q]&&this.ng[q].classList.add('now'));
      $('fname').textContent=nameOf(show.e.p);$('fnow').innerHTML=saxSVG(FING[show.e.midi]);$('fnext').innerHTML=nx?saxSVG(FING[nx.e.midi]):'';}},
  hear:r=>P.onHear(r),
  onHear(r){const m=r.f?f2m(r.f):null;$('heard').textContent=m?midiName(Math.round(m)+ALTO):'';if(!this.playing)return;
    if(this.wait){const e=this.mel[this.wi];if(!e)return;this.peak=Math.max(this.peak*.97,r.rms);if(!this.arm){if(!m||r.rms<this.peak*.5||r.now>this.armT)this.arm=true;else return;}
      if(m&&Math.abs(m-e.m)<.6){this.bad=0;if(++this.hits>=3)this.next(!this.slip[this.wi],r);}else{this.hits=0;if(m&&!(this.wi&&Math.abs(m-this.mel[this.wi-1].m)<.7)){if(++this.bad===7)this.slip[this.wi]=1;}}return;}
    const lat=(Snd.ctx.outputLatency||.01)+.05,p=this.beat(r.now-lat);if(!p||p.c)return;const j=this.mel.findIndex(e=>p.b>=e.t&&p.b<e.t+e.d);
    if(this.lj!==undefined&&this.lj!==j&&this.lj>=0)this.judge(this.lj);this.lj=j;if(j<0)return;const e=this.mel[j],sp=60/this.bpm;if((p.b-e.t)*sp<.05)return;const s=this.st[j]||(this.st[j]={n:0,h:0,c:0});s.n++;if(m&&Math.abs(m-e.m)<.6){s.h++;s.c+=(m-e.m)*100;}},
  judge(j){const s=this.st[j];if(!s||s.n<2)return;this.marks[j]=s.h/s.n>=.38?'ok':'miss';this.paint(j,this.marks[j]);},
  next(ok,r){this.marks[this.wi]=ok?'ok':'miss';this.paint(this.wi,this.marks[this.wi]);const e=this.mel[this.wi],[a,b]=this.range();this.wi++;this.hits=0;this.bad=0;const n=this.mel[this.wi];
    if(!n||n.t>=b-.01){if(this.loop){this.wi=this.mel.findIndex(x=>x.t>=a-.01);setTimeout(()=>{if(this.playing){this.clearMarks(a,b);this.slip={};}},500);}else return this.finish();}
    const t=this.mel[this.wi];if(t.m===e.m){this.arm=false;this.armT=r.now+Math.max(.35,e.d*60/this.bpm*.9);this.peak=r.rms;}this.pos=t.t;this.cursor(t.t);},
  stop(){if(!this.playing)return;this.playing=false;clearInterval(this.timer);Snd.hush();Mic.users.delete(this.hear);$('heard').textContent='';if(!Tuner.live&&!Rec.r)Mic.stop();if(this.loop)this.pos=this.range()[0];this.lj=undefined;this.ui();if(this.full||((this.listen||this.wait)&&Object.keys(this.marks).length>3))this.report();if(this.lay&&UI.v==='player')this.cursor(this.pos);},
  finish(){if(this.listen&&this.lj>=0)this.judge(this.lj);this.pos=0;this.full=this.whole&&!this.base.kind;this.stop();},
  report(){const ks=Object.keys(this.marks),chk=(this.listen||this.wait)&&ks.length>3,ok=ks.filter(k=>this.marks[k]==='ok').length,bars={};ks.filter(k=>this.marks[k]==='miss').forEach(k=>{const b=this.mel[k].e.bar;bars[b]=(bars[b]||0)+1;});
    let c=0,n=0;for(const k in this.st||{}){c+=this.st[k].c;n+=this.st[k].h;}const worst=Object.entries(bars).sort((a,b)=>b[1]-a[1])[0],o=this.song.bars[0].len<this.song.barLen?0:1,cents=n?Math.round(c/n):null,el=$('res'),id=this.base.id,pct=chk?Math.round(ok/ks.length*100):0;let up=false,best=false;
    if(this.full){const p=S.prog[id]=S.prog[id]||{};p.p=(p.p||0)+1;p.t=Date.now();if(chk&&pct>(p.b||0)){best=!!p.b;p.b=pct;}if(!p.s)p.s=1;if(chk&&pct>=90&&p.s<2&&this.bpm>=this.base.bpm*.8){p.s=2;up=true;}save();}
    const p=S.prog[id]||{},nid=this.queue&&upNext(this.queue,id),nx=nid&&byId(nid);
    el.innerHTML=`<h2>${up?'Learned: '+esc(this.base.title):chk?`${ok} of ${ks.length} notes ${this.wait?'right first time':'on pitch'}`:'Played all the way through'}</h2><p>${up?`${pct}% right at close to full speed. `:''}${best?'That’s your best score yet. ':''}${!chk?`${p.p>1?`That’s ${p.p} times now. `:''}Try Check notes to score yourself. At 90% it counts as learned.`:''}${chk&&!this.wait&&cents!==null?(Math.abs(cents)<6?'You were in tune overall. ':`You sat about ${Math.abs(cents)} cents ${cents>0?'sharp. Relax the jaw or pull the mouthpiece out a little. ':'flat. Give it more air, or push the mouthpiece in a little. '}`):''}${chk?(worst?`Bar ${+worst[0]+o} gave you the most trouble.`:'No trouble spots.'):''}</p><div class="row">${worst&&!up?'<button class="btn go" id="lw">Loop that spot slower</button>':''}${this.full&&p.s<2?'<button class="btn" id="rl">Mark as learned</button>':''}${this.full&&nx?`<button class="btn ${up||!worst?'go':''}" id="rn">Next: ${esc(nx.title)}</button>`:''}<button class="btn" id="rc">Close</button></div>`;el.hidden=false;
    $('rc').onclick=()=>el.hidden=true;if($('rl'))$('rl').onclick=()=>{setStat(id,2);learned(id);this.report2();};if($('rn'))$('rn').onclick=()=>this.skip();if(up)learned(id);
    if($('lw'))$('lw').onclick=()=>{const b=+worst[0];this.loop={a:Math.max(0,b-1),b:Math.min(this.song.bars.length-1,b+1)};this.bpm=Math.max(30,Math.round(this.bpm*.75));this.clearMarks();this.pos=this.range()[0];el.hidden=true;this.showLoop();this.cursor(this.pos,true);this.ui();};},
  report2(){const b=$('rl');if(b)b.remove();UI.toast('Marked as learned');},
  skip(){const q=this.queue,id=q&&(upNext(q,this.base.id)||q[(q.indexOf(this.base.id)+1)%q.length]);if(id){const f=this.from;UI.v=f;this.open(getSong(id),{queue:q});}},
  levels(q=.03){const o=S.opt,t=Snd.ctx.currentTime,f=(k,v)=>q?Snd.bus[k].gain.setTargetAtTime(v,t,q):(Snd.bus[k].gain.cancelScheduledValues(t),Snd.bus[k].gain.setValueAtTime(v,t));f('band',o.vb);f('sax',o.mix.sax?o.vm:0);f('voice',o.mix.voice?o.vm*1.5:0);for(const k of['piano','bass','drums','strings'])f(k,o.mix[k]?1:0);},
  mixer(){const has=new Set(this.acc.map(e=>DRUM.has(e.i)?'drums':e.i==='sax'?'strings':e.i));$('mix').innerHTML=[['sax','Alto sax'],['voice','Voice'],['piano','Piano'],['bass','Bass'],['drums','Drums'],['strings','Strings']].filter(([k])=>k==='sax'||k==='voice'||has.has(k)).map(([k,l])=>`<button class="btn" data-k="${k}" aria-pressed="${!!S.opt.mix[k]}">${l}</button>`).join('');},
  tempo(d){this.bpm=clamp(Math.round(this.bpm)+d,30,260);if(!this.base.kind){S.bpm[this.base.id]=this.bpm;save();}this.ui();}
};
$('play').onclick=()=>P.play();$('nx').onclick=()=>P.skip();
// when the daily song is learned, the session moves on to the next one in its collection
function learned(id){if(S.focus!==id)return;const m=byId(id),n=m&&upNext(inCo(m.g[0]).map(s=>s.id),id);if(n){S.focus=n;save();UI.toast('Your daily song moves on to '+byId(n).title+'.');}}
$('rew').onclick=()=>{const w=P.playing;P.stop();$('res').hidden=true;P.pos=P.range()[0];P.cursor(P.pos,true);if(w)P.play();};
const hold=(b,f)=>{let t;b.onpointerdown=()=>{f();t=setTimeout(function r(){f();t=setTimeout(r,70);},420);};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(t);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f();}};};
hold($('bdn'),()=>P.tempo(-2));hold($('bup'),()=>P.tempo(2));$('pback').onclick=()=>UI.show(P.from);
$('loop').onclick=()=>{const w=P.playing;P.stop();if(P.loop){P.loop=null;P.pick=null;}else{const B=P.song.bars;let a=B.findIndex(b=>P.pos<b.t+b.len-.01);if(a<0)a=0;P.loop={a,b:Math.min(B.length-1,a+3)};P.pick=[];P.pos=B[a].t;UI.toast('Looping four bars. Tap a first bar and a last bar to change it.');}P.showLoop();P.cursor(P.pos,true);P.ui();if(w)P.play();};
const mode=m=>{const w=P.playing;if(w)P.stop();P.wait=m==='wait';P.listen=m==='listen';$('res').hidden=true;P.clearMarks();P.ui();if(P.wait)UI.toast('The score waits until you play the right note.');if(P.listen)UI.toast('Wear headphones, so the microphone hears you and not the band.');};
$('along').onclick=()=>mode('');$('wait').onclick=()=>mode('wait');$('listen').onclick=()=>mode('listen');
$('score').onclick=e=>{const n=e.target.closest('.n'),x=e.target.closest('.line');if(!x)return;const r=x.getBoundingClientRect(),ux=(e.clientX-r.left)/r.width*x.viewBox.baseVal.width;let bar=[...x.querySelectorAll('.bar')].find(b=>ux>=+b.getAttribute('x')&&ux<+b.getAttribute('x')+ +b.getAttribute('width'));if(!bar)return;const bi=+bar.dataset.b,w=P.playing;
  if(P.loop){P.stop();P.pick=P.pick||[];if(P.pick.length!==1){P.pick=[bi];P.loop={a:bi,b:bi};}else{P.loop={a:Math.min(P.pick[0],bi),b:Math.max(P.pick[0],bi)};P.pick=[];}P.pos=P.range()[0];P.showLoop();P.cursor(P.pos);if(w)P.play();return;}
  P.stop();$('res').hidden=true;const all=P.song.bars.flatMap(b=>b.notes),q=n?all.find(k=>k.i===+n.dataset.i):P.song.bars[bi].notes[0];P.pos=warp(q.T,P.song.swing);P.cursor(P.pos);if(w)P.play();};
const Rec={r:null,async toggle(){if(this.r){this.r.stop();return;}if(!window.MediaRecorder)return UI.toast('This browser can’t record audio.');if(!await micOn())return;const ch=[],r=this.r=new MediaRecorder(Mic.stream);r.ondataavailable=e=>ch.push(e.data);r.onstop=()=>{this.r=null;this.b=new Blob(ch,{type:r.mimeType});if(this.u)URL.revokeObjectURL(this.u);this.u=URL.createObjectURL(this.b);if(!P.playing&&!Tuner.live)Mic.stop();P.opts();UI.toast('Take saved. Play it back from Options.');};r.start();P.opts();UI.toast('Recording. Press Play when you’re ready.');}};
P.opts=function(){const o=S.opt,t=(k,l)=>`<button class="set" data-t="${k}" aria-pressed="${!!o[k]}">${l}<i></i></button>`,sh=this.shift;
  $('more').innerHTML=`${this.base.kind?'':`<button class="set" data-ln aria-pressed="${stat(this.base.id)===2}">Learned<i></i></button>`}${t('click','Click')}${t('count','Count-in')}${t('names','Note names')}${t('fing','Fingerings')}${t('paper','White page')}${t('ramp','Speed up each loop')}
  <label class="set">Band volume<input type="range" id="vb" min="0" max="1.2" step=".05" value="${o.vb}"></label><label class="set">Tune volume<input type="range" id="vm" min="0" max="1" step=".05" value="${o.vm}"></label>
  <div class="set">Key<span class="step"><button data-s="-1" aria-label="Transpose down">−</button><b>${sh>0?'+'+sh:sh}</b><button data-s="1" aria-label="Transpose up">+</button></span></div><div class="set">Note size<span class="step"><button data-z="-1" aria-label="Smaller notes">−</button><b>${o.size}</b><button data-z="1" aria-label="Bigger notes">+</button></span></div>
  <div class="row" style="margin-top:14px"><button class="btn" id="rec" aria-pressed="${!!Rec.r}">${Rec.r?'Stop recording':'Record a take'}</button>${Rec.b?'<button class="btn" id="rp">Play last take</button><button class="btn" id="rs">Save take</button>':''}${this.base.mine?'<button class="btn" id="del">Remove this score</button>':''}</div>`;
  $('vb').oninput=e=>{o.vb=+e.target.value;if(Snd.bus)P.levels(.03);save();};$('vm').oninput=e=>{o.vm=+e.target.value;if(Snd.bus)P.levels(.03);save();};$('rec').onclick=()=>Rec.toggle();
  if($('rp'))$('rp').onclick=()=>{const a=$('take');if(!a.paused){a.pause();return;}a.src=Rec.u;a.play();};if($('rs'))$('rs').onclick=()=>saveFile('sax-take-'+dkey()+(/mp4/.test(Rec.b.type)?'.mp4':'.webm'),Rec.b);
  if($('del'))$('del').onclick=()=>{const d=UI.dialog(`<h2>Remove ${esc(this.base.title)}?</h2><p>You can import the file again later.</p><div class="row"><button class="btn go" id="dy">Remove</button><form method="dialog"><button class="btn">Keep it</button></form></div>`);$('dy').onclick=()=>{S.mine=S.mine.filter(m=>m.id!==this.base.id);save();d.close();UI.show('songs');};};};
document.addEventListener('pointerdown',e=>{if(!$('more').hidden&&!e.target.closest('#more,#mbtn,dialog')){$('more').hidden=true;$('mbtn').setAttribute('aria-expanded',false);}});
$('mbtn').onclick=()=>{const m=$('more');m.hidden=!m.hidden;$('res').hidden=true;$('mbtn').setAttribute('aria-expanded',!m.hidden);if(!m.hidden)P.opts();};
$('more').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('ln'in b.dataset){const n=stat(P.base.id)===2?1:2;setStat(P.base.id,n);if(n===2)learned(P.base.id);P.opts();fo();return;}const{t,s,z}=b.dataset;if(t){S.opt[t]=!S.opt[t];save();P.opts();if(t==='names'||t==='fing'||t==='paper')P.draw();}
  if(s){P.stop();const n=clamp(P.shift+ +s,-6,6),x=transposeSong(P.base,n),ms=x.ev.map(v=>v.midi);if(Math.min(...ms)<58||Math.max(...ms)>90)return UI.toast('That key goes off the end of the horn.');P.shift=n;P.set(x);P.draw();P.opts();}
  if(z){S.opt.size=clamp(S.opt.size+ +z,7,16);save();P.draw();P.opts();}};

/* ---------- Library ---------- */
$('mix').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;S.opt.mix[k]=!S.opt.mix[k];press(b,S.opt.mix[k]);save();if(Snd.bus)P.levels();};
const ALL=SONGS(),JL=JZ();const strip=s=>({id:s.id,mine:true,title:s.title,by:s.by,level:4,key:s.key,num:s.num,den:s.den,bpm:s.bpm,style:s.style,about:'',parts:s.parts,bars:s.bars.map(b=>({len:b.len,chords:b.chords.map(c=>({t:c.t,sym:c.sym})),notes:b.notes.map(n=>({d:n.d,t:n.t,trip:n.trip,tie:n.tie,p:n.p}))}))});
const getSong=id=>{const m=S.mine.find(s=>s.id===id);if(m)return finalize(JSON.parse(JSON.stringify(m)));const z=JL.find(s=>s.id===id);return z?jazzSong(z):ALL.find(s=>s.id===id)||ALL[2];};
ALL.forEach(o=>{o.g=(OWN[o.id]||'').split(' ');o.sc=[0,1.300,2.100,3][o.level]+ALL.indexOf(o)*.01;});
const META=()=>[...S.mine.map(m=>({...m,g:['mine'],sc:9})),...ALL,...JL],byId=id=>META().find(m=>m.id===id);
const inCo=id=>META().filter(m=>id==='all'||m.g.includes(id)).sort((a,b)=>a.sc-b.sc),coName=id=>id==='all'?'All songs':id==='mine'?'Your scores':(CO.find(c=>c[0]===id)||[])[1];
const stat=id=>(S.prog[id]||{}).s||0,setStat=(id,s)=>{S.prog[id]={...S.prog[id],s,t:Date.now()};save();};
const season=()=>{const d=new Date(),n=(d.getMonth()+1)*100+d.getDate();return CO.find(c=>{if(!c[4])return false;const a=c[4][0]*100+c[4][1],b=c[4][2]*100+c[4][3];return a<=b?n>=a&&n<=b:n>=a||n<=b;});};
const upNext=(ids,id)=>{const i=ids.indexOf(id);return[...ids.slice(i+1),...ids.slice(0,Math.max(0,i))].find(x=>stat(x)<2);};
const flat_=s=>s.normalize('NFD').replace(/[\u0300-\u036f’'.,!]/g,'').toLowerCase();
const Lib={lv:0,co:null,
  item(s){const n=stat(s.id);return`<div class="srow"><button class="song" data-id="${esc(s.id)}">${art(s.title)}<span><b>${esc(s.title)}</b><small>${esc(s.by)}</small></span><em class="${S.focus===s.id?'me':''}">${S.focus===s.id?'Daily song':['','Easier','Medium','Harder'][s.level]||''}</em></button><button class="stt" data-st="${esc(s.id)}" aria-label="${esc(s.title)}: ${['not started','learning','learned'][n]}. Change"><i class="s${n}">${n===2?icon('check'):''}</i></button></div>`;},
  tile:s=>`<button class="tile" data-id="${esc(s.id)}">${art(s.title)}<b>${esc(s.title)}</b><small>${esc(s.by)}</small></button>`,
  draw(){const q=flat_($('find').value.trim()).split(/\s+/).filter(Boolean),lv=this.lv,L=$('lib');
    $('lvl').innerHTML=['All','Easier','Medium','Harder'].map((l,i)=>`<button data-l="${i}" aria-pressed="${i===lv}">${l}</button>`).join('');
    if(q.length||lv||this.co){const co=q.length&&!this.co?'all':this.co||'all';let l=inCo(co),full=l;if(lv)l=l.filter(s=>s.level===lv);
      if(q.length){const kw=s=>flat_(s.title+' '+s.by+' '+['','easy easier beginner','medium intermediate','hard harder advanced'][s.level]+' '+s.g.map(g=>{const c=CO.find(c=>c[0]===g);return c?c[1]+' '+c[3]:g;}).join(' ')),hit=w=>s=>kw(s).split(/[^a-z0-9]+/).some(x=>x.startsWith(w))||(w.length>3&&kw(s).includes(w));q.forEach(w=>l=l.filter(hit(w)));const f=q.join(' ');l=[...l].sort((a,b)=>flat_(b.title).startsWith(f)-flat_(a.title).startsWith(f));}
      this.ids=l.map(s=>s.id);const done=full.filter(s=>stat(s.id)===2).length,nx=!q.length&&this.ids.find(i=>stat(i)<2),ns=nx&&byId(nx);
      L.innerHTML=(this.co&&!q.length?`<div class="card chd"><div class="row"><div><h2>${esc(coName(co))}</h2><p class="dim">${done} of ${full.length} learned. Songs run from easiest to hardest.</p></div><button class="btn" id="cback">All collections</button></div><div class="bar2"><i style="width:${full.length?done/full.length*100:0}%"></i></div>${ns?`<div><button class="btn go" data-id="${esc(nx)}">Next up: ${esc(ns.title)}</button></div>`:''}</div>`:`<p class="dim">${l.length} ${l.length===1?'song':'songs'}${this.co?' in '+esc(coName(co)):''}</p>`)+(l.length?`<div class="list">${l.map(this.item).join('')}</div>`:'<p>No songs match. Try part of a title, a composer such as Gershwin, or a word like Christmas or blues.</p>');return;}
    this.ids=null;const se=season(),sh=(h,id,l,all)=>l.length?`<section><div class="sech"><h2>${h}</h2>${all?`<button data-co="${id}">See all ${all}</button>`:''}</div><div class="shelf" data-q="${id}">${l.map(this.tile).join('')}</div></section>`:'';
    const rec=Object.entries(S.prog).filter(([i,p])=>p.s===1&&p.t).sort((a,b)=>b[1].t-a[1].t).slice(0,10).map(([i])=>byId(i)).filter(Boolean),sl=se?inCo(se[0]):[];
    const card=([id,n,,,,c])=>{const l=inCo(id),d=l.filter(s=>stat(s.id)===2).length;return`<button class="coll" style="background:${c}" data-co="${id}"><b>${esc(n)}</b><small>${d?`${d} of ${l.length} learned`:l.length+' songs'}</small>${art(n)}</button>`;};
    L.innerHTML=sh('Keep going','all',rec)+(se?sh('In season: '+se[1],se[0],[...sl.filter(s=>s.fam),...sl.filter(s=>!s.fam)].slice(0,14),sl.length):'')+`<section><h2 style="margin-bottom:12px">Browse</h2><div class="browse">${(S.mine.length?[['mine','Your scores','','',null,'#3a3f47']]:[]).concat(CO,[['all','All songs','','',null,'#33353b']]).map(card).join('')}</div></section>`+sh('Famous jazz standards','jazz',JL.filter(s=>s.fam&&s.g[0]==='jazz').sort((a,b)=>a.sc-b.sc),inCo('jazz').length);},
  open(id,q){const l=q||this.ids||inCo('all').map(s=>s.id);P.open(getSong(id),{queue:l});}};
$('find').oninput=()=>Lib.draw();$('lvl').onclick=e=>{const b=e.target.closest('button');if(b){Lib.lv=+b.dataset.l;Lib.draw();}};
$('lib').onclick=e=>{const st=e.target.closest('[data-st]'),c=e.target.closest('[data-co]'),b=e.target.closest('[data-id]');
  if(st){const n=(stat(st.dataset.st)+1)%3;setStat(st.dataset.st,n);const y=scrollY;Lib.draw();scrollTo(0,y);UI.toast(['Marked as not started','Marked as learning','Marked as learned'][n]);return;}
  if(e.target.closest('#cback')){Lib.co=null;Lib.lv=0;Lib.draw();scrollTo(0,0);return;}if(c){Lib.co=c.dataset.co;Lib.draw();scrollTo(0,0);return;}
  if(b){const f=b.closest('[data-q]');Lib.open(b.dataset.id,f?inCo(f.dataset.q).map(s=>s.id):null);}};
$('import').onclick=()=>pick('.musicxml,.xml,.mxl,application/vnd.recordare.musicxml,application/xml,text/xml,application/octet-stream',async f=>{try{
  const x=parseXML(await readScoreFile(f));let g=x.parts.findIndex(p=>/alto|sax/i.test(p.name));if(g<0)g=0;
  const d=UI.dialog(`<h2>${esc(x.title)}</h2><p>Which part do you want to play?</p><select id="ip" style="width:100%">${x.parts.map((p,i)=>`<option value="${i}"${i===g?' selected':''}>${esc(p.name)}</option>`).join('')}</select><label class="row" style="flex-wrap:nowrap"><input type="checkbox" id="ia" style="width:24px;height:24px;flex:none"><span>This part is already written for alto sax</span></label><p class="dim">Leave that off and the part is moved into alto pitch, so it matches the other instruments.</p><div class="row"><button class="btn go" id="iy">Add to Songs</button><form method="dialog"><button class="btn">Cancel</button></form></div>`);
  const sy=()=>$('ia').checked=x.parts[+$('ip').value].tr===-9;$('ip').onchange=sy;sy();
  $('iy').onclick=()=>{try{const s=songFromXML(x,+$('ip').value,$('ia').checked);if(!s.ev.length)throw Error('That part has no notes.');S.mine.unshift(strip(s));save();d.close();P.open(getSong(s.id));if(s.warn)UI.toast('Some notes are outside the alto’s range. Try another key in Options.');}catch(e){d.close();UI.toast(e.message);}};
}catch(e){UI.toast(e.message||'That file couldn’t be read.');}});

/* ---------- Scales ---------- */
const Sc={root:'G',make(){return makeScale(this.root,$('stype').value,+$('soct').value,$('spat').value,$('srhy').value,+$('srhy').value<.5?60:80);},
  draw(){$('keys').innerHTML=Object.keys(MAJKEY).map(k=>`<button class="btn" data-k="${k}" aria-pressed="${k===this.root}">${k}</button>`).join('');const s=this.make();$('stitle').textContent=s.title;$('sby').textContent=s.by;const w=$('preview').clientWidth;if(w>100)$('preview').innerHTML=engrave(s,w,Math.max(6.6,Math.min(10,w/46)),{chords:false}).html;}};
$('stype').innerHTML=Object.entries(SCALES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');['stype','spat','srhy','soct'].forEach(i=>$(i).onchange=()=>Sc.draw());
$('keys').onclick=e=>{const b=e.target.closest('button');if(b){Sc.root=b.dataset.k;Sc.draw();}};$('sopen').onclick=()=>P.open(Sc.make());
$('exs').innerHTML=[['octaves','Octave slurs','Low note, high note, low note, with nothing changing but the thumb.'],['fifths','Falling fifths','Carry one color down through the horn.'],['tongue','Tongue and air','Quarters to sixteenths on a steady stream.']].map(([k,t,d])=>`<button data-x="${k}"><b>${t}</b><br><span class="dim">${d}</span></button>`).join('');
$('exs').onclick=e=>{const b=e.target.closest('button');if(b)P.open(exercise(b.dataset.x));};

/* ---------- Tuner ---------- */
const Tuner={live:false,hist:[],cur:null,log:[],
  async toggle(){if(this.live)return this.off();if(!await micOn())return;this.live=true;awake();Mic.users.add(this.h);UI.mic();this.loop();},
  off(){if(!this.live)return;this.end();this.live=false;Mic.users.delete(this.h);if(!P.playing&&!Rec.r)Mic.stop();UI.mic();$('ttime').textContent='Held';$('tnote').classList.remove('in');},
  h:r=>Tuner.on(r),buf:[],
  on(r){let m=r.f?f2m(r.f):null;if(m){this.buf.push(m);if(this.buf.length>3)this.buf.shift();m=[...this.buf].sort((a,b)=>a-b)[this.buf.length>>1];}else this.buf=[];
    this.hist.push({t:r.now,m,r:r.rms});while(this.hist.length&&this.hist[0].t<r.now-9)this.hist.shift();
    if(!m){if(this.cur&&r.now-this.cur.last>.16)this.end();return;}Mic.lastNote=Date.now();
    let n=Math.round(m);if(this.cur&&Math.abs(m-this.cur.n)<.62)n=this.cur.n;if(this.cur&&n!==this.cur.n){this.cur.off=(this.cur.off||0)+1;if(this.cur.off<3)return;this.end();}
    if(!this.cur)this.cur={n,t0:r.now,c:[],v:[]};const c=this.cur;c.off=0;c.last=r.now;if(r.now-c.t0>.25){c.c.push((m-n)*100);c.v.push(r.rms);}this.cent=(m-n)*100;},
  end(){const c=this.cur;this.cur=null;if(!c)return;const sec=c.last-c.t0;if(sec<2)return;const cut=c.c.slice(0,-4),a=cut.reduce((x,y)=>x+y,0)/cut.length,sd=Math.sqrt(cut.reduce((x,y)=>x+(y-a)**2,0)/cut.length),n=c.n+ALTO;
    this.log.unshift({n,sec,a,sd});this.log.length=Math.min(8,this.log.length);const b=S.best[n];if(sec>=4&&(!b||sd<b.sd)){S.best[n]={sd:+sd.toFixed(1),sec:+sec.toFixed(1)};save();}this.table();},
  table(){$('tlog').innerHTML=this.log.length?this.log.map(l=>`<tr><td><b>${midiName(l.n)}</b></td><td>${l.sec.toFixed(1)} s</td><td>${Math.abs(l.a)<1?'In tune':`${Math.round(Math.abs(l.a))} cents ${l.a>0?'sharp':'flat'}`}</td><td style="color:${l.sd<5?'var(--ok)':'inherit'}">${l.sd.toFixed(1)} cents</td></tr>`).join(''):'<tr><td colspan="4" class="dim">Nothing yet. Start listening and play a long, easy G.</td></tr>';},
  size(){const c=$('ribbon'),d=Math.min(2,devicePixelRatio||1);c.width=c.clientWidth*d;c.height=c.clientHeight*d;this.d=d;const cs=getComputedStyle(document.body),v=k=>{const e=document.createElement('i');e.style.color=`var(${k})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c;};this.col={ok:v('--ok'),acc:v('--acc'),dim:v('--dim'),line:v('--line'),fill:v('--card2')};this.paint();this.table();this.dk();},
  loop(){if(!this.live)return;this.paint();const c=this.cur;if(c){const w=c.n+ALTO;$('tnote').innerHTML=`${midiName(w,false)}<sub>${Math.floor(w/12)-1}</sub>`;$('tconc').textContent=midiName(c.n);const v=Math.round(this.cent),ok=Math.abs(v)<=5;$('tcents').textContent=ok?'In tune':v>0?`${v} sharp`:`${-v} flat`;$('tnote').classList.toggle('in',ok);$('needle').classList.toggle('in',ok);$('needle').style.transform=`translateX(${clamp(v,-50,50)*5.600}px)`;$('ttime').textContent=`Held ${(c.last-c.t0).toFixed(1)} s`;}requestAnimationFrame(()=>this.loop());},
  paint(){const c=$('ribbon'),g=c.getContext('2d'),W=c.width,H=c.height,d=this.d||1,y=v=>H/2-clamp(v,-50,50)/50*H*.44;g.clearRect(0,0,W,H);
    const C=this.col||{};g.fillStyle=C.fill;g.fillRect(0,y(5),W,y(-5)-y(5));g.strokeStyle=C.line;g.lineWidth=d;for(const v of[-40,-20,20,40]){g.beginPath();g.moveTo(0,y(v));g.lineTo(W,y(v));g.stroke();}
    g.fillStyle=C.dim;g.font=`${13*d}px -apple-system,system-ui,sans-serif`;g.fillText('20 sharp',12*d,y(20)-6*d);g.fillText('20 flat',12*d,y(-20)-6*d);if(!this.hist.length)return;
    const now=this.live?Snd.ctx.currentTime:this.hist[this.hist.length-1].t,x=t=>W*.97-(now-t)/8*W*.97;let p=null;g.lineCap='round';
    for(const h of this.hist){if(h.m===null){p=null;continue;}const n=Math.round(h.m),q={x:x(h.t),y:y((h.m-n)*100),n,c:Math.abs(h.m-n)*100};if(p&&p.n===n){g.strokeStyle=q.c<=5?C.ok:C.acc;g.lineWidth=(4+Math.min(1,h.r*7)*14)*d;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();}p=q;}},
  dn:null,dk(){$('dkeys').innerHTML=SHARPN.map((n,i)=>`<button class="btn" data-n="${i}" aria-pressed="${this.dn===i}">${n}</button>`).join('');$('a4').textContent=`A = ${S.a4}`;},
  drone(){Snd.a4=S.a4;Snd.setDrone(this.dn===null?null:48+((this.dn-ALTO+12)%12),$('dfifth').getAttribute('aria-pressed')==='true');}};
$('gauge').innerHTML=[...Array(21)].map((_,i)=>{const x=20+i*28,z=i===10;return`<line class="${z?'z':''}" x1="${x}" x2="${x}" y1="${z?14:i%5?30:24}" y2="46"/>`;}).join('')+'<path id="needle" d="M296 6h8a2 2 0 0 1 2 2v42a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/>';
$('tgo').onclick=()=>Tuner.toggle();$('dkeys').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;const want=Tuner.dn===n?null:n;try{await Snd.init();}catch(e){UI.noSound(e);return;}Tuner.dn=want;Tuner.dk();Tuner.drone();};
$('dfifth').onclick=e=>{press(e.target,e.target.getAttribute('aria-pressed')!=='true');if(Snd.ctx)Tuner.drone();};for(const[i,d]of[['adn',-1],['aup',1]])$(i).onclick=()=>{S.a4=clamp(S.a4+d,430,450);Snd.a4=S.a4;save();Tuner.dk();if(Tuner.dn!==null&&Snd.ctx)Tuner.drone();};Snd.a4=S.a4;

/* ---------- Metronome ---------- */
const Metro={on:false,bpm:80,beats:4,sub:1,gap:0,
  async toggle(){if(this.on){this.on=false;clearInterval(this.t);Snd.hush();this.draw();return;}if(P.playing)P.stop();try{await Snd.init();}catch(e){UI.noSound(e);return;}if(this.on)return;this.on=true;awake();this.n=0;this.nt=Snd.ctx.currentTime+.08;this.vis=[];this.t=setInterval(()=>this.tick(),25);this.draw();this.frame();},
  tick(){const c=Snd.ctx;if(this.nt<c.currentTime-.3)this.nt=c.currentTime+.05;const sw=this.sub==='sw',s=sw?2:this.sub;while(this.nt<c.currentTime+.15){const k=this.n%s,beat=Math.floor(this.n/s),bar=Math.floor(beat/this.beats),b=beat%this.beats,q=this.gap&&bar%(this.gap+2)>=2;if(!q)Snd.click(this.nt,k?0:b?1:2);if(!k)this.vis.push({t:this.nt,b,q});this.nt+=60/this.bpm*(sw?(k?1/3:2/3):1/s);this.n++;}},
  frame(){if(!this.on)return;const now=Snd.ctx.currentTime-(Snd.ctx.outputLatency||0);while(this.vis.length&&this.vis[0].t<=now){const v=this.vis.shift();[...$('mbeats').children].forEach((e,i)=>{e.classList.toggle('hit',i===v.b&&!v.q);});}requestAnimationFrame(()=>this.frame());},
  set(b){this.bpm=clamp(Math.round(b),30,240);$('mbpm').textContent=this.bpm;$('mr').value=this.bpm;const k=Math.round((this.bpm-30)/210*60);$('dial').innerHTML=[...Array(61)].map((_,i)=>{const a=(-225+i*4.500)*Math.PI/180,q=v=>v.toFixed(1);return`<line class="${i<=k?'on':''}" x1="${q(100+82*Math.cos(a))}" y1="${q(100+82*Math.sin(a))}" x2="${q(100+95*Math.cos(a))}" y2="${q(100+95*Math.sin(a))}"/>`;}).join('');},
  draw(){this.set(this.bpm);$('mgo').textContent=this.on?'Stop':'Start';$('mbeats').innerHTML='<i></i>'.repeat(this.beats);const r=(id,k,o)=>{$(id).innerHTML=o.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(this[k])===String(v)}">${l}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;this[k]=b.dataset.v==='sw'?'sw':+b.dataset.v;this.n=0;this.draw();};};
    r('mb','beats',[1,2,3,4,5,6,7].map(n=>[n,n]));r('ms','sub',[[1,'Nothing'],[2,'Eighths'],['sw','Swing eighths'],[3,'Triplets'],[4,'Sixteenths']]);r('mg','gap',[[0,'Off'],[1,'2 on, 1 off'],[2,'2 on, 2 off'],[4,'2 on, 4 off']]);}};
$('mgo').onclick=()=>Metro.toggle();$('mr').oninput=e=>Metro.set(+e.target.value);hold($('mdn'),()=>Metro.set(Metro.bpm-1));hold($('mup'),()=>Metro.set(Metro.bpm+1));
let taps=[];$('tap').onpointerdown=()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2200)taps=[];taps.push(n);if(taps.length>6)taps.shift();if(taps.length>1)Metro.set(60000*(taps.length-1)/(n-taps[0]));};Metro.draw();

/* ---------- Fingerings ---------- */
const Fg={m:67,alt:false,draw(){const a=ALT[this.m],k=this.alt&&a?a[0].split(' '):FING[this.m];$('fbig').innerHTML=saxSVG(k);const p=spell(this.m,this.m%12===6||this.m%12===8||this.m%12===1?3:-1);$('fbn').textContent=nameOf(p)+p.o;
  const e=[1,3,6,8,10].includes(this.m%12)?{1:'D♭',3:'D♯',6:'G♭',8:'A♭',10:'A♯'}[this.m%12]:null;$('fdesc').textContent=`Sounds as concert ${midiName(this.m-ALTO)}.${e?` Also written ${e}.`:''} ${this.alt&&a?a[1]+'.':k.length?'Press: '+k.map(x=>KEYNAME[x]).join(', ')+'.':'Nothing pressed. Balance the horn on your thumbs.'}`;
  $('falt').hidden=!a;$('falt').textContent=this.alt?'Show standard':'Show alternate';const s=finalize({key:0,num:4,den:4,bars:[{len:4,chords:[],notes:[{d:4,t:0,p}]}]});$('fstaff').innerHTML=engrave(s,260,11,{chords:false}).html;
  $('frow').innerHTML=Object.keys(FING).map(m=>{const q=spell(+m,[6,8,1].includes(m%12)?3:-1);return`<button class="btn" data-m="${m}" aria-pressed="${+m===this.m}">${nameOf(q)}${q.o}</button>`;}).join('');}};
$('frow').onclick=e=>{const b=e.target.closest('button');if(b){Fg.m=+b.dataset.m;Fg.alt=false;Fg.draw();}};$('falt').onclick=()=>{Fg.alt=!Fg.alt;Fg.draw();};$('fplay').onclick=async()=>{try{await Snd.init();}catch(e){UI.noSound(e);return;}Snd.play('sax',Fg.m-ALTO,Snd.ctx.currentTime+.03,1.4,.6,'sax');};Fg.draw();

/* ---------- Daily session ---------- */
const KEYDAY=[['G','major'],['D','major'],['F','major'],['C','major'],['E','minpent'],['A','major'],['B♭','major'],['D','dorian'],['G','blues'],['A','natmin'],['E♭','major'],['E','natmin'],['D','mixo'],['C','chrom']];
const TONES=['G, F, E and D, stepping down','B, A, G and F, matching each to the last','middle D, then C sharp, then C','low D, E flat, D and C, as softly as they will speak','high G, A and B, without biting'];
function plan(){const n=Math.floor((new Date().setHours(12)-Date.UTC(2026,0,1))/864e5),[r,t]=KEYDAY[n%KEYDAY.length],f=getSong(S.focus),ex=n%2?['fifths','Falling fifths','Long, slurred drops. Keep the low note as full as the high one.']:['octaves','Octave slurs','Slur up and down with the thumb alone. Same jaw, same air.'],m=S.len;
  const slow=Math.max(40,Math.round(f.bpm*.7)),P5=[['tone','Long tones',.24,`Hold ${TONES[n%TONES.length]}. Start from nothing, swell, and fade. Aim for a wobble under 5 cents.`,()=>{UI.show('tuner');if(!Tuner.live)Tuner.toggle();}],
  ['flex',ex[1],.12,ex[2],()=>P.open(exercise(ex[0]))],
  ['scale',`${r} ${SCALES[t][0].toLowerCase()}`,.17,'Play it evenly at a tempo where nothing trips. Then use Options to add the click.',()=>P.open(makeScale(r,t,t==='chrom'?1:2,'straight',m>20&&t!=='chrom'?'.5':'1',72))],
  ['tongue','Tongue and air',.1,'Keep blowing through every note. Lift the tempo only if it stays light.',()=>P.open(exercise('tongue'))],
  ['slow',`${f.title}, slowly`,.19,'Wait for me is on, so the score follows you. Loop the bar that trips you up.',()=>P.open(getSong(S.focus),{bpm:slow,wait:true})],
  ['band',`${f.title}, with the band`,.18,'Play right through without stopping, mistakes and all.',()=>P.open(getSong(S.focus))]];
  let left=m;return P5.map(([id,name,w,how,go],i)=>{const min=i===5?Math.max(1,left):Math.max(1,Math.floor(m*w+.15));left-=min;return{id,name,min,how,go};});}
const Sess={i:-1,run:false,left:0,
  go(i){this.pl=this.pl||plan();const s=this.pl[i];this.i=i;this.left=s.min*60;this.run=true;awake();s.go();this.draw();},
  start(){this.pl=plan();const d=today().done,i=this.pl.findIndex(s=>!d.includes(s.id));this.go(i<0?0:i);},
  next(ok=true){const s=this.pl[this.i],d=today();if(ok&&!d.done.includes(s.id))d.done.push(s.id);save();if(this.i+1<this.pl.length)this.go(this.i+1);else{this.end();UI.toast('Session finished. That’s today done.');}},
  end(){this.i=-1;this.run=false;this.pl=null;this.draw();save();UI.show('today');},
  draw(){const on=this.i>=0;$('sess').hidden=!on;document.body.classList.toggle('ses',on);if(!on)return;const s=this.pl[this.i],l=Math.max(0,this.left);$('sclock').textContent=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`;$('sname').textContent=s.name;$('show').textContent=this.left<=0?'Time’s up. Move on when you’re ready.':s.how;$('spause').textContent=this.run?'Pause':'Resume';$('snext').textContent=this.i===this.pl.length-1?'Finish':'Next';
    const h=$('sess').offsetHeight;if(h!==this.h){this.h=h;document.body.style.setProperty('--sh',h+'px');if(UI.v==='player'&&!P.playing)P.draw();}}};
$('start').onclick=()=>Sess.start();$('spause').onclick=()=>{Sess.run=!Sess.run;if(!Sess.run)P.stop();Sess.draw();};$('snext').onclick=()=>Sess.next();$('send').onclick=()=>Sess.end();
let tk=0;setInterval(()=>{const act=Sess.run||P.playing||Metro.on||(Mic.lastNote&&Date.now()-Mic.lastNote<3000);if(act&&!document.hidden){today().sec++;if(++tk%10===0)save();}if(Sess.run&&!document.hidden){Sess.left--;if(Sess.left===0&&Snd.ctx&&!P.playing)Snd.play('piano',76,Snd.ctx.currentTime,1.5,.4);Sess.draw();}},1000);
const Today={draw(){const pl=plan(),d=today(),h=new Date();$('date').textContent=h.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});const nx=pl.find(s=>!d.done.includes(s.id));$('nexth').textContent=nx?(d.done.length?'Next: ':'First up: ')+nx.name:'Session complete';$('planline').textContent=nx?nx.how:'That’s today done. Play something for fun, or run it again.';
  {const T=pl.reduce((a,s)=>a+s.min,0),G=.075*Math.PI*2/1.600;let a=-Math.PI/2,o='';for(const s of pl){const w=s.min/T*Math.PI*2,a1=a+G/2,a2=a+Math.max(w-G/2,G/2+.02),p=t=>(100+88*Math.cos(t)).toFixed(2)+' '+(100+88*Math.sin(t)).toFixed(2);o+=`<path class="${d.done.includes(s.id)?'d':s===nx?'c':''}" d="M${p(a1)}A88 88 0 ${a2-a1>Math.PI?1:0} 1 ${p(a2)}"/>`;a+=w;}const mn=Math.floor(d.sec/60);$('ring').innerHTML=o+`<text class="n" x="100" y="112">${mn}</text><text class="l" x="100" y="134">of ${S.len} min</text>`;$('ring').setAttribute('aria-label',`${mn} of ${S.len} minutes, ${d.done.length} of ${pl.length} steps done`);}
  $('look').innerHTML=[['dark','Dark'],['light','Light'],['auto','Automatic']].map(([k,l])=>`<button data-k="${k}" aria-pressed="${S.look===k}">${l}</button>`).join('');$('start').textContent=d.done.length&&d.done.length<pl.length?'Carry on':d.done.length?'Go again':'Start session';
  $('lens').innerHTML=[10,15,25,40].map(n=>`<button data-n="${n}" aria-pressed="${S.len===n}" aria-label="${n} minutes">${n}</button>`).join('')+'<span class="dim" style="align-self:center;padding:0 10px 0 6px;font-size:15px">min</span>';
  $('plan').innerHTML=pl.map((s,i)=>{const f=d.done.includes(s.id);return`<li class="${f?'done':''}"><button data-i="${i}"><span class="m">${icon(f?'check':s.id)}</span><span><b>${esc(s.name)}</b><small>${esc(s.how)}</small></span><span class="dim">${s.min} min</span><svg class="chev i" viewBox="0 0 9 16"><path d="M1.500 2l6 6-6 6"/></svg></button></li>`;}).join('');
  {const M=META(),n=M.filter(s=>stat(s.id)===2).length,f=byId(S.focus)||M[0],co=f.g[0],l=inCo(co),d=l.filter(s=>stat(s.id)===2).length,nid=stat(f.id)<2?f.id:upNext(l.map(s=>s.id),f.id);$('lcount').textContent=n;$('lbar').style.width=(l.length?d/l.length*100:0)+'%';$('lnext').textContent=`${coName(co)}: ${d} of ${l.length} learned.${nid?' Next is '+byId(nid).title+'.':''}`;$('lgo').hidden=!nid;$('lgo').onclick=()=>P.open(getSong(nid),{queue:l.map(s=>s.id)});}
  const ok=k=>(S.days[k]?.sec||0)>=300;let st=0,x=new Date(h);if(!ok(dkey(x)))x.setDate(x.getDate()-1);while(ok(dkey(x))){st++;x.setDate(x.getDate()-1);}$('streak').textContent=st;$('streaklab').textContent=st===1?'day':'days';
  const c=new Date(h);c.setDate(c.getDate()-c.getDay()-28);let o='',wk=0;for(let i=0;i<35;i++){const k=dkey(c),s=S.days[k]?.sec||0;if(i>=28)wk+=s;o+=`<div class="${s>=300?'hit':s>=30?'some':''}${k===dkey()?' now':''}${k>dkey()?' fut':''}" title="${k}, ${Math.round(s/60)} minutes">${c.getDate()}</div>`;c.setDate(c.getDate()+1);}$('cal').innerHTML=o;
  $('week').textContent=`${Math.round(wk/60)} min this week, ${Math.round(d.sec/60)} today. A day counts after five minutes.`;
  const b=Object.entries(S.best).sort((a,b)=>a[1].sd-b[1].sd).slice(0,4);$('tonebest').textContent=b.length?b.map(([n,v])=>`${midiName(+n)} held ${v.sec} seconds with ${v.sd} cents of wobble`).join('. ')+'.':'Hold a note for four seconds in the tuner and your best ones collect here.';}};
$('lens').onclick=e=>{const b=e.target.closest('button');if(b){S.len=+b.dataset.n;save();Today.draw();}};$('plan').onclick=e=>{const b=e.target.closest('button');if(b){Sess.pl=plan();Sess.go(+b.dataset.i);}};
$('focus').onclick=()=>{S.focus=P.base.id;save();fo();UI.toast('This is now the song in your daily session.');};const fo=()=>{const b=$('focus');b.hidden=!!P.base.kind;press(b,S.focus===P.base.id);};const _d0=P.draw;P.draw=function(){_d0.call(this);if(this.base)fo();if(!$('more').hidden)this.opts();};
$('backup').onclick=()=>{save();saveFile('woodshed-backup-'+dkey()+'.json',new Blob([JSON.stringify(S)],{type:'application/json'}));};
$('restore').onclick=()=>pick('.json,application/json',async f=>{try{const o=JSON.parse(await f.text());if(!o||typeof o.days!=='object'||!Array.isArray(o.mine))throw 0;S={...S,...o,opt:{...S.opt,...o.opt,mix:{...S.opt.mix,...(o.opt&&o.opt.mix)}}};save();Today.draw();UI.toast('Backup restored.');}catch(e){UI.toast('That isn’t a Woodshed backup file.');}});
$('look').onclick=e=>{const b=e.target.closest('button');if(b){S.look=b.dataset.k;look();save();Today.draw();}};
$('about').onclick=()=>UI.dialog('<h2>Credits</h2><p>The tunes were published in the United States by 1930 or are traditional, so they are in the public domain there. Rules differ in other countries. Slow Ferry and Low Light Blues are original.</p><p>Most of the lead sheets are converted from OpenBook by Mark Veltzer and contributors, under the MIT license. They are community transcriptions, so expect the odd wrong note.</p><p>Instrument sounds come from the TimGM6mb SoundFont by Tim Brechbill, under the GNU General Public License, version 2. If you share this page publicly, share it under that license too and keep this note.</p><p>Woodshed is independent and has no connection with Tomplay.</p><form method="dialog"><button class="btn go">Close</button></form>');
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(UI.v==='player')P.draw();if(UI.v==='scales')Sc.draw();if(UI.v==='tuner')Tuner.size();},180);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();P.stop();if(Metro.on)Metro.toggle();if(!Rec.r)Snd.stale=true;}else if(Sess.run)awake();});addEventListener('pagehide',save);
addEventListener('keydown',e=>{if(UI.v==='player'&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){if(e.key===' '){e.preventDefault();P.play();}}});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
UI.show('today');
// get the instruments ready before the first tap
setTimeout(()=>Snd.load().catch(()=>{}),400);
