/* ---------- Music: pitches, songs, scales, accompaniment, MusicXML ---------- */
const STEP='CDEFGAB', SEMI=[0,2,4,5,7,9,11], LOF=[1,3,5,0,2,4,6]; // LOF: place on the line of fifths, F=0
const ALTO=9; // written pitch minus sounding pitch
const midiOf=p=>12*(p.o+1)+SEMI[p.s]+p.a;
const dia=p=>p.o*7+p.s;
const accTxt=a=>a>0?'♯'.repeat(a):'♭'.repeat(-a);
const nameOf=p=>STEP[p.s]+accTxt(p.a);
const keyAlter=(s,f)=>f>0?(LOF[s]<f?1:0):(6-LOF[s]<-f?-1:0);
const SHARPN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const midiName=(m,oct=true)=>SHARPN[((m%12)+12)%12]+(oct?Math.floor(m/12)-1:'');
function spell(m,f=0){ // choose the spelling that suits the key
  let best=null,bs=99;
  for(let s=0;s<7;s++)for(const a of[-1,0,1]){
    if((SEMI[s]+a+12)%12!==((m%12)+12)%12)continue;
    const d=Math.abs(LOF[s]+7*a-(f+2.4)); if(d<bs){bs=d;best={s,a,o:Math.round((m-SEMI[s]-a)/12)-1};}
  }
  return best;
}
const DUR={w:4,h:2,q:1,e:.5,s:.25,x:.125};
function parseBars(src,chords,f){
  let last=1,oct=4;
  const ch=chords.split('|');
  return src.split('|').map((b,i)=>{
    let t=0;const notes=b.trim().split(/\s+/).filter(Boolean).map(tok=>{
      const m=/^([A-GR])([#bn]?)(\d?)([whqesx]?)(\.?)(t?)(~?)$/.exec(tok); if(!m)throw Error('Bad note '+tok);
      if(m[3])oct=+m[3]; if(m[4])last=DUR[m[4]]*(m[5]?1.5:1)*(m[6]?2/3:1);
      const n={d:last,t,trip:!!m[6],tie:!!m[7],p:null};
      if(m[1]!=='R'){const s=STEP.indexOf(m[1]);n.p={s,a:m[2]==='#'?1:m[2]==='b'?-1:m[2]==='n'?0:keyAlter(s,f),o:oct};}
      t+=last;return n;});
    const cs=(ch[i]||'').trim().split(/\s+/).filter(Boolean);let ct=0;
    return{notes,len:t,chords:cs.map(c=>{const[sym,l]=c.split(':');const r={t:ct,sym};ct+=l?+l:t/cs.length;return r;})};
  });
}
function finalize(s){
  let T=0,i=0;s.barLen=s.num*4/s.den;const ev=[];let open=null;
  s.bars.forEach((b,bi)=>{b.t=T;b.i=bi;b.notes.forEach(n=>{
      n.i=i++;n.T=T+n.t;n.bar=bi;
      if(n.p){n.midi=midiOf(n.p);
        if(open&&open.midi===n.midi&&Math.abs(open.t+open.d-n.T)<.01){open.d+=n.d;open.ids.push(n.i);}
        else ev.push(open={t:n.T,d:n.d,midi:n.midi,p:n.p,ids:[n.i],bar:bi});
        if(!n.tie)open=null;
      }else open=null;});
    T+=b.len;});
  s.total=T;s.ev=ev;return s;
}
const mk=(id,title,by,level,key,num,den,bpm,style,about,notes,chords,x={})=>finalize({id,title,by,level,key,num,den,bpm,style,about,bars:parseBars(notes,chords,key),...x});

const SONGS=()=>[
mk('ode','Ode to Joy','Ludwig van Beethoven, 1824',1,1,4,4,96,'hymn','Mostly steps, so all your attention can go to an even sound.',
'B4q B C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | B4q. A4e A4h | B4q B C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4q. G4e G4h | A4q A B4 G4 | A4q B4e C5 B4q G4 | A4q B4e C5 B4q A4 | G4q A4 D4h | B4q B C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4q. G4e G4h',
'G|D7|G|G D|G|D7|G|D7 G|D7 G|D7 G|D7 B7|Em:1 A7:1 D7:2|G|D7|G|D7 G'),
mk('saints','When the Saints Go Marching In','Traditional',1,1,4,4,138,'swing','A New Orleans standard with a walking bass and ride cymbal behind you.',
'Rq G4 B4 C5 | D5w~ | D5q G4 B4 C5 | D5w~ | D5q G4 B4 C5 | D5h B4 | G4h B4 | A4w~ | A4h B4q A4 | G4h. G4q | B4h D5 | D5q C5h.~ | C5h B4q C5 | D5h B4 | G4h A4 | G4w~ | G4h Rh',
'|G|G|G|G|G|G|D7|D7|G|G7|C|Cm|G|D7|G|G',{swing:true}),
mk('grace','Amazing Grace','Traditional, tune “New Britain”, 1829',1,1,3,4,80,'hymn3','Long phrases. Breathe where the words would breathe and keep the air moving.',
'D4q | G4h B4e G4 | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4 | B4h A4q | D5h.~ | D5h B4q | D5h B4e G4 | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4 | B4h A4q | G4h.~ | G4h',
'|G|G7|C|G|G|Em|D|D7|G|G7|C|G|G|D7|G|G'),
mk('ferry','Slow Ferry','Written for this app',1,1,4,4,66,'ballad','An original ballad built from long notes. This is your tone piece.',
'D5h. B4q | A4h. G4q | E5h. C5q | B4w | C5h. A4q | B4h G4 | A4h. E4q | D4w | D5h. B4q | A4h. B4q | C5h. E5q | G5w | F#5h. E5q | D5h B4 | A4h F#4 | G4w',
'Gmaj7|Em7|Cmaj7|G|Am7|G Em7|A7|D7|Gmaj7|Em7|Am7|Em7|D7|G E7|Am7 D7|Gmaj7'),
mk('auld','Auld Lang Syne','Traditional Scottish',2,1,4,4,92,'ballad','Dotted rhythms with a gentle lilt. Just in time for New Year.',
'D4q | G4q. G4e G4q B4 | A4q. G4e A4q B4 | G4q. G4e B4q D5 | E5h. E5q | D5q. B4e B4q G4 | A4q. G4e A4q B4 | G4q. E4e E4q D4 | G4h. E5q | D5q. B4e B4q G4 | A4q. G4e A4q E5 | D5q. B4e B4q D5 | E5h. E5q | D5q. B4e B4q G4 | A4q. G4e A4q B4 | G4q. E4e E4q D4 | G4h.',
'|G|D7|G|C|G|D7|C D7|G|G|D7|G|C|G|D7|C D7|G'),
mk('minuet','Minuet in G','Christian Petzold, from Bach’s Notebook',2,1,3,4,112,'waltz','Clean finger changes between a leap and a run of eighth notes.',
'D5q G4e A4 B4 C5 | D5q G4 G4 | E5q C5e D5 E5 F#5 | G5q G4 G4 | C5q D5e C5 B4 A4 | B4q C5e B4 A4 G4 | F#4q G4e A4 B4 G4 | A4h. | D5q G4e A4 B4 C5 | D5q G4 G4 | E5q C5e D5 E5 F#5 | G5q G4 G4 | C5q D5e C5 B4 A4 | B4q C5e B4 A4 G4 | A4q B4e A4 G4 F#4 | G4h.',
'G|G|C|G|Am|G|D7|D7|G|G|C|G|Am|G|D7|G'),
mk('sailor','Drunken Sailor','Traditional sea shanty',2,1,2,4,100,'folk','Tonguing practice in disguise. Keep every repeated note the same length.',
'E5e E5s E5 E5e E5s E5 | E5e A4 C5 E5 | D5e D5s D5 D5e D5s D5 | D5e G4 B4 D5 | E5e E5s E5 E5e E5s E5 | E5e F#5 G5 A5 | G5e E5 D5 B4 | A4q A4 | E5q. E5e | E5e A4 C5 E5 | D5q. D5e | D5e G4 B4 D5 | E5q. E5e | E5e F#5 G5 A5 | G5e E5 D5 B4 | A4q A4',
'Am|Am|G|G|Am|Am|G|Am|Am|Am|G|G|Am|Am|G|Am'),
mk('green','Greensleeves','Traditional English, 16th century',2,0,3,4,108,'waltz','Dotted figures and a G sharp that needs a firm little finger.',
'A4q | C5h D5q | E5q. F5e E5q | D5h B4q | G4q. A4e B4q | C5h A4q | A4q. G#4e A4q | B4h G#4q | E4h A4q | C5h D5q | E5q. F5e E5q | D5h B4q | G4q. A4e B4q | C5q. B4e A4q | G#4q. F#4e G#4q | A4h.~ | A4h. | G5h. | G5q. F#5e E5q | D5h B4q | G4q. A4e B4q | C5h A4q | A4q. G#4e A4q | B4h G#4q | E4h. | G5h. | G5q. F#5e E5q | D5h B4q | G4q. A4e B4q | C5q. B4e A4q | G#4q. F#4e G#4q | A4h.~ | A4h.',
'|Am|Am|G|G|Am|Am|E|E|Am|Am|G|G|Am|E|Am|Am|C|C|G|G|Am|Am|E|E|C|C|G|G|Am|E|Am|Am'),
mk('danny','Londonderry Air','Traditional Irish, the “Danny Boy” tune',2,-1,4,4,68,'ballad','A wide, singing line that climbs to high A. Support the top, don’t pinch it.',
'E4e F4 G4 | A4q. G4e A4 D5 C5 A4 | G4e F4 D4q Re F4 A4 Bb4 | C5q. D5e C5 A4 F4 A4 | G4h Re E4 F4 G4 | A4q. G4e A4 D5 C5 A4 | G4e F4 D4q Re E4 F4 G4 | A4q. Bb4e A4 G4 F4 G4 | F4h Re C5 D5 E5 | F5q. E5e E5 D5 C5 D5 | C5e A4 F4q Re C5 D5 E5 | F5q. E5e E5 D5 C5 A4 | G4h Re C5 C5 C5 | A5q. G5e G5 F5 D5 F5 | C5e A4 F4q Re E4 F4 G4 | A4e D5 C5 A4 G4 F4 D4 E4 | F4w',
'|F F7|Bb|F Dm|G7 C7|F F7|Bb|F C7|F|F Bb|F Dm|F Bb|C7|F Bb|F Dm|F C7|F'),
mk('blues','Low Light Blues','Written for this app',2,1,4,4,104,'swing','A 12-bar blues with a trio. Learn the tune, then make up your own.',
'Rq D4e G4 Bb4 Bn4 D5q | D5e Bb4 G4h. | Rq D4e G4 Bb4 Bn4 D5q | F5q D5 Bb4e G4 Rq | Rq E4e G4 Bb4 C5 E5q | Eb5e C5 G4h. | Rq D4e G4 Bb4 Bn4 D5q | E5q D5 B4e G4 Rq | A4e C5 E5q F#5e E5 C5q | D5e C#5 Cn5 Bb4 A4h | G4q. Bb4e Bn4 G4 D4q | G4h Rh',
'G7|C7|G7|G7|C7|C7|G7|E7|Am7|D7|G7 E7|G7 D7',{swing:true}),
mk('canon','Canon in D','Johann Pachelbel, arranged',3,2,4,4,60,'canon','Starts with long notes and ends with running sixteenths. Slow the last page down.',
'F#5h E5 | D5h C#5 | B4h A4 | B4h C#5 | D5h C#5 | B4h A4 | G4h F#4 | G4h E4 | D4q F#4 A4 G4 | F#4q D4 F#4 E4 | D4q B3 D4 A4 | G4q B4 A4 G4 | A5e F#5s G5 A5e F#5s G5 A5s A4 B4 C#5 D5 E5 F#5 G5 | F#5e D5s E5 F#5e F#4s G4 A4s B4 A4 G4 A4 F#4 G4 A4 | G4e B4s A4 G4e F#4s E4 F#4s E4 D4 E4 F#4 G4 A4 B4 | G4e B4s A4 B4e C#5s D5 A4s B4 C#5 D5 E5 F#5 G5 A5 | F#5w',
'D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D'),
mk('elise','Für Elise, main theme','Ludwig van Beethoven, 1810, arranged',3,0,3,8,63,'arp','Light, quiet tonguing and slurs across the break between C and D.',
'E5s D#5 | E5s D#5 E5 B4 Dn5 C5 | A4e Rs C4 E4 A4 | B4e Rs E4 G#4 B4 | C5e Rs E4 E5 D#5 | E5s D#5 E5 B4 Dn5 C5 | A4e Rs C4 E4 A4 | B4e Rs E4 C5 B4 | A4e Rs B4 C5 D5 | E5e. G4s F5 E5 | D5e. F4s E5 D5 | C5e. E4s D5 C5 | B4e Rs E4 E5 E4 | E5s D#5 E5 D#5 E5 D#5 | E5s D#5 E5 B4 Dn5 C5 | A4e Rs C4 E4 A4 | B4e Rs E4 C5 B4 | A4q.',
'|Am|Am|E|Am|Am|Am|E|Am|C|G|Am|E|E|Am|Am|E|Am'),
mk('entertainer','The Entertainer','Scott Joplin, 1902, first strain',3,0,4,4,132,'rag','Ragtime syncopation. Count out loud before you play it.',
'Rh. D4e D#4 | E4e C5q E4e C5q E4e C5~ | C5h Re C5 D5 D#5 | E5e C5 D5 E5q B4e D5q | C5h. D4e D#4 | E4e C5q E4e C5q E4e C5~ | C5h. A4e G4 | F#4e A4 C5 E5q D5e C5 A4 | D5h. D4e D#4 | E4e C5q E4e C5q E4e C5~ | C5h Re C5 D5 D#5 | E5e C5 D5 E5q B4e D5q | C5h Rq C5e D5 | E5e C5 D5 E5q C5e D5 C5 | E5e C5 D5 E5q C5e D5 C5 | E5e C5 D5 E5q B4e D5q | C5h. Rq',
'|C C7|F C|C G7|C|C C7|F C|D7|G7|C C7|F C|C G7|C|C C7|F Fm|C G7|C'),
];

/* Scales and tone exercises, all in written alto pitch */
const MAJKEY={C:0,'D♭':-5,D:2,'E♭':-3,E:4,F:-1,'F♯':6,G:1,'A♭':-4,A:3,'B♭':-2,B:5};
const SCALES={
 major:['Major',[0,2,4,5,7,9,11],0,'maj7'],natmin:['Natural minor',[0,2,3,5,7,8,10],-3,'m7'],harmin:['Harmonic minor',[0,2,3,5,7,8,11],-3,'m'],
 melmin:['Melodic minor (rising)',[0,2,3,5,7,9,11],-3,'m'],dorian:['Dorian',[0,2,3,5,7,9,10],-2,'m7'],mixo:['Mixolydian',[0,2,4,5,7,9,10],-1,'7'],
 majpent:['Major pentatonic',[0,2,4,7,9],0,''],minpent:['Minor pentatonic',[0,3,5,7,10],-3,'m7'],blues:['Blues',[0,3,5,6,7,10],-3,'7'],
 arpmaj:['Major arpeggio',[0,4,7],0,''],arpmin:['Minor arpeggio',[0,3,7],-3,'m'],arp7:['Dominant 7 arpeggio',[0,4,7,10],-1,'7'],
 chrom:['Chromatic',[0,1,2,3,4,5,6,7,8,9,10,11],0,'']};
const DEG={major:[0,1,2,3,4,5,6],majpent:[0,1,2,4,5],minpent:[0,2,3,4,6],blues:[0,2,3,4,4,6],arpmaj:[0,2,4],arpmin:[0,2,4],arp7:[0,2,4,6]};
function normKey(f){while(f>6)f-=12;while(f<-6)f+=12;return f;}
function barsFrom(list,num,den,chord){ // list of {d,p}; splits over barlines with ties
  const L=num*4/den,bars=[];let b=null;
  const nb=()=>{b={notes:[],len:L,chords:chord?[{t:0,sym:chord}]:[]};bars.push(b);b.f=0;};nb();
  for(const n of list){let d=n.d;while(d>1e-6){if(L-b.f<1e-6)nb();const x=Math.min(d,L-b.f);b.notes.push({d:x,t:b.f,trip:false,p:n.p,tie:!!n.p&&d-x>1e-6});b.f+=x;d-=x;}}
  let left=L-b.f;while(left>1e-6){const x=[4,2,1,.5,.25].find(v=>v<=left+1e-6);b.notes.push({d:x,t:b.f,p:null,trip:false,tie:false});b.f+=x;left-=x;}
  return bars;
}
function makeScale(root,type,octs,pattern,rhythm,bpm){
  const[label,iv,kd,q]=SCALES[type];const f=type==='chrom'?0:normKey(MAJKEY[root]+kd);
  const rs=STEP.indexOf(root[0]),ra=root[1]==='♯'?1:root[1]==='♭'?-1:0;
  let base={s:rs,a:ra,o:4};let rm=midiOf(base);if(rm>=69&&octs>1){base.o=3;rm-=12;}if(rm<58){base.o++;rm+=12;}
  while(rm+12*octs>89&&octs>1)octs--;
  const deg=DEG[type]||(iv.length===7?DEG.major:null),seq=[];
  for(let o=0;o<octs;o++)iv.forEach((x,k)=>{const m=rm+12*o+x;
    if(!deg)seq.push(spell(m,0));
    else{const d=dia(base)+7*o+deg[k],s=d%7,oc=Math.floor(d/7),p={s,o:oc,a:0};p.a=m-midiOf(p);seq.push(Math.abs(p.a)>1?spell(m,f):p);}});
  seq.push({...base,o:base.o+octs});
  let line;const n=seq.length;
  if(pattern==='thirds'&&n>3){line=[];for(let i=0;i<n-2;i++)line.push(seq[i],seq[i+2]);line.push(seq[n-1]);for(let i=n-1;i>1;i--)line.push(seq[i],seq[i-2]);line.push(seq[0]);}
  else if(pattern==='four'&&n>4){line=[];for(let i=0;i<=n-4;i++)line.push(...seq.slice(i,i+4));line.push(seq[n-1]);for(let i=n-1;i>=3;i--)line.push(seq[i],seq[i-1],seq[i-2],seq[i-3]);line.push(seq[0]);}
  else line=[...seq,...seq.slice(0,-1).reverse()];
  const d=+rhythm,list=line.map((p,i)=>({d,p}));list[list.length-1].d=Math.max(d,1);
  const rt=root.replace('♯','#').replace('♭','b');
  return finalize({id:'scale',kind:'scale',title:`${root} ${label.toLowerCase()}`,by:`Sounds as ${midiName(rm-ALTO,false)} in concert pitch`,level:0,key:f,num:4,den:4,bpm,style:'pad',about:'',bars:barsFrom(list,4,4,rt+q)});
}
function exercise(kind){
  const P=(m,f=0)=>spell(m,f);let list=[],title,by,bpm=60,key=0,chord='',style='pad';
  if(kind==='octaves'){title='Octave slurs';by='Change octave with the thumb and air only. Keep the jaw still.';
    for(const m of[62,64,65,67,69,71])list.push({d:4,p:P(m)},{d:4,p:P(m+12)},{d:3,p:P(m)},{d:1,p:null});style='drone';}
  if(kind==='tongue'){title='Tongue and air';by='One stream of air. The tongue only touches the reed, it never stops the breath.';key=1;bpm=72;chord='G';style='folk';
    for(const m of[67,69,71,72,74])for(const[d,k]of[[1,4],[.5,8],[.25,16],[4,1]])for(let i=0;i<k;i++)list.push({d,p:P(m,1)});}
  if(kind==='fifths'){title='Falling fifths';by='Match the color of the low note to the high one.';style='drone';
    for(const m of[74,72,71,69,67,65])list.push({d:4,p:P(m)},{d:4,p:P(m-7)},{d:3,p:P(m)},{d:1,p:null});}
  const bars=barsFrom(list,4,4,chord);
  if(style==='drone')for(const b of bars){const n=b.notes.find(n=>n.p);b.chords=n?[{t:0,sym:nameOf(bars[bars.indexOf(b)-bars.indexOf(b)%3].notes[0].p).replace('♯','#').replace('♭','b')+'5'}]:[];}
  return finalize({id:'ex-'+kind,kind:'exercise',title,by,level:0,key,num:4,den:4,bpm,style:style==='drone'?'pad':style,about:'',bars});
}

/* Transposing keeps spelling sensible by moving along the line of fifths */
function transposeSong(s,semi){
  if(!semi)return s;const f2=normKey(s.key+7*semi-12*Math.round((s.key+7*semi)/12)),df=f2-s.key;
  const mv=p=>{const m=midiOf(p)+semi;let x=LOF[p.s]+7*p.a+df;while(x>13)x-=12;while(x<-7)x+=12;
    const a=Math.floor(x/7),st=LOF.indexOf(x-7*a);return{s:st,a,o:Math.round((m-SEMI[st]-a)/12)-1};};
  const ms=c=>{const m=/^([A-G])([#b]?)(.*)$/.exec(c);if(!m)return c;const p=mv({s:STEP.indexOf(m[1]),a:m[2]==='#'?1:m[2]==='b'?-1:0,o:4});
    let r=m[3].replace(/\/([A-G])([#b]?)/,(_,x,y)=>{const q=mv({s:STEP.indexOf(x),a:y==='#'?1:y==='b'?-1:0,o:4});return'/'+STEP[q.s]+(q.a>0?'#':q.a<0?'b':'');});
    return STEP[p.s]+(p.a>0?'#':p.a<0?'b':'')+r;};
  return finalize({...s,key:f2,shift:(s.shift||0)+semi,bars:s.bars.map(b=>({len:b.len,chords:b.chords.map(c=>({t:c.t,sym:ms(c.sym)})),notes:b.notes.map(n=>({d:n.d,t:n.t,trip:n.trip,tie:n.tie,p:n.p&&mv(n.p)}))})),
    parts:s.parts&&s.parts.map(e=>({...e,m:e.m+semi}))});
}

/* ---------- The band ---------- */
function chordTones(sym){
  const m=/^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(sym);if(!m)return null;
  const pc=(l,a)=>(SEMI[STEP.indexOf(l)]+(a==='#'?1:a==='b'?-1:0)+12)%12;const q=m[3],r=pc(m[1],m[2]);
  let iv=q==='5'?[0,7]:/^(dim|o|°)/.test(q)?[0,3,6]:/^(m\d*b5|ø)/.test(q)?[0,3,6]:/^\d+#5/.test(q)?[0,4,8]:/^\d+b5/.test(q)?[0,4,6]:/^(m(?!aj)|min|-)/.test(q)?[0,3,7]:/^(aug|\+)/.test(q)?[0,4,8]:/sus4?/.test(q)?[0,5,7]:/sus2/.test(q)?[0,2,7]:[0,4,7];
  if(/maj[79]|M7/.test(q))iv.push(11);else if(/69/.test(q))iv.push(9);else if(/dim7|°7|o7/.test(q))iv.push(9);else if(/7|9|11|13|ø/.test(q))iv.push(10);else if(/6/.test(q))iv.push(9);
  return{r,b:m[4]?pc(m[4],m[5]):r,iv,min:iv.includes(3)};
}
function band(s){
  const out=[],add=(t,d,i,m,v)=>out.push({t,d,i,m,v});
  if(s.parts){s.parts.forEach(e=>add(e.t,e.d,e.i,e.m-ALTO,e.v||.5));return out.sort((a,b)=>a.t-b.t);}
  const segs=[];let held=null;s.bars.forEach(b=>(s.hold&&!b.chords.length?[{t:0,sym:'-'}]:b.chords).forEach((c,i)=>{const end=b.chords[i+1]?b.chords[i+1].t:b.len;const x=chordTones(c.sym)||(s.hold&&held);if(x&&s.hold)held=x;if(x)segs.push({t:b.t+c.t,d:end-c.t,bar:b.i,bt:c.t,...x,c:(x.r-ALTO+24)%12,bc:(x.b-ALTO+24)%12});}));
  let prev=[57,60,64];
  const voice=(g,rootless)=>{const pcs=g.iv.filter((_,i)=>!(rootless&&i===0&&g.iv.length>3)).map(x=>(g.c+x)%12);
    let best=null,bs=1e9;for(let lo=52;lo<64;lo++){const v=[];let m=lo;const left=new Set(pcs);while(left.size&&m<lo+14){if(left.has(m%12)){v.push(m);left.delete(m%12);}m++;}
      if(left.size)continue;const c=v.reduce((a,x)=>a+Math.min(...prev.map(p=>Math.abs(p-x))),0)+Math.abs(v[0]-56)*.3;if(c<bs){bs=c;best=v;}}
    prev=best||prev;return prev;};
  const low=pc=>{let m=36+pc;return m>43?m-12:m;};
  segs.forEach((g,k)=>{
    const v=voice(g,s.style==='swing'),B=low(g.bc),n=segs[k+1],nb=n?low(n.bc):B,fifth=B+7>45?B-5:B+7,last=k===segs.length-1;
    const ch=(t,d,vel,vv=v)=>vv.forEach((m,i)=>add(t+i*.008,d,'piano',m,vel));
    if(last&&s.style!=='pad'){ch(g.t,g.d,.5);add(g.t,g.d,'bass',B,.75);add(g.t,g.d,'piano',B+12,.45);if(s.style==='swing')add(g.t,2,'crash',49,.18);return;}
    switch(s.style){
    case'pad':add(g.t,g.d,'strings',B+12,.5);v.forEach(m=>add(g.t,g.d,'strings',m,.28));break;
    case'hymn':for(let t=0;t<g.d-.01;t+=2)ch(g.t+t,Math.min(2,g.d-t),.42);add(g.t,g.d,'bass',B,.6);v.forEach(m=>add(g.t,g.d,'strings',m,.17));break;
    case'hymn3':ch(g.t,1,.34,[v[0]]);if(g.d>1)ch(g.t+1,1,.36,v.slice(1));if(g.d>2)ch(g.t+2,1,.32,v.slice(1));add(g.t,g.d,'bass',B,.6);v.forEach(m=>add(g.t,g.d,'strings',m,.18));break;
    case'waltz':add(g.t,.9,'bass',k%2?fifth:B,.65);for(let t=1;t<g.d-.01;t++)ch(g.t+t,.6,.34);break;
    case'folk':{const st=s.num===2?.5:1;for(let t=0,i=0;t<g.d-.01;t+=st,i++){if(i%2===0)add(g.t+t,st*.9,'bass',i%4?fifth:B,.7);else{ch(g.t+t,st*.6,.38);add(g.t+t,.3,'brush',38,.3);}}add(g.t,.3,'kick',36,.35);break;}
    case'rag':case'ragband':for(let t=0,i=0;t<g.d-.01;t++,i++){if(i%2===0){add(g.t+t,.8,'piano',B,.5);add(g.t+t,.8,'piano',B+12,.42);add(g.t+t,.7,'bass',B,.35);}else ch(g.t+t,.5,.4);}break;
    case'ballad':{add(g.t,Math.min(2,g.d),'bass',B,.62);if(g.d>2)add(g.t+2,2,'bass',fifth,.5);const ar=[...v,v[0]+12],pt=[0,1,2,3,2,1,3,2];
      for(let t=0,i=0;t<g.d-.01;t+=.5,i++)add(g.t+t,1.2,'piano',ar[pt[i%8]%ar.length],i%4?.26:.36);v.forEach(m=>add(g.t,g.d,'strings',m,.17));
      for(let t=0;t<g.d-.01;t++){add(g.t+t,.3,(g.bt+t)%2?'brush':'ride',(g.bt+t)%2?38:51,(g.bt+t)%2?.2:.09);}break;}
    case'canon':{add(g.t,g.d,'bass',B,.6);v.forEach(m=>add(g.t,g.d,'strings',m,.26));if(g.bar>3){const ar=[...v,v[0]+12];for(let t=0,i=0;t<g.d-.01;t+=.5,i++)add(g.t+t,.9,'piano',ar[i%ar.length],.24);}break;}
    case'arp':{const r=B+12;[r,r+7,r+12].forEach((m,i)=>add(g.t+i*.25,.8,'piano',m,.3-i*.03));break;}
    case'swing':{const third=B+(g.min?3:4),beats=Math.ceil(g.d-.01);const walk=[B,third,fifth,nb+(nb>fifth?-1:1)];if(beats===2)walk[1]=nb+(nb>B?-1:1);
      for(let t=0;t<beats;t++){add(g.t+t,.95,'bass',walk[t%4],.72);const o=(g.bt+t)%2;add(g.t+t,.5,'ride',51,o?.26:.2);if(o){add(g.t+t+.5,.4,'ride',51,.14);add(g.t+t,.2,'foot',44,.3);}add(g.t+t,.2,'kick',36,.12);}
      const comp=[[0,1.5],[.5,2],[1.5,3],[0,2.5],[1,2.5],[1.5]][(g.bar*5+k)%6];comp.filter(t=>t<g.d).forEach((t,i)=>ch(g.t+t,i?.35:.8,.3));if(g.bar%4===3)add(g.t+g.d-.5,.2,'snare',38,.12);break;}
    case'jwaltz':add(g.t,1.9,'bass',B,.68);if(g.d>2)add(g.t+2,.9,'bass',n?nb+(nb>B?-1:1):fifth,.5);[[1.5,.35],[2.5,.3]].slice(g.bar%2).concat(g.bar%2?[[0,1.2]]:[]).forEach(([t,d])=>t<g.d&&ch(g.t+t,d,.3));
      for(let t=0;t<g.d-.01;t++){add(g.t+t,.5,'ride',51,t?.17:.23);if(t===1){add(g.t+t,.2,'foot',44,.3);add(g.t+t+.5,.4,'ride',51,.12);}}break;
    case'six':{add(g.t,Math.min(1.5,g.d)*.95,'bass',B,.62);if(g.d>1.6)add(g.t+1.5,1.4,'bass',fifth,.5);const ar=[v[0],v[1],v[2]||v[0]+12,v[1]+12,v[2]||v[0]+12,v[1]];for(let t=0,i=0;t<g.d-.01;t+=.5,i++)add(g.t+t,.9,'piano',ar[i%6],i%3?.26:.38);v.forEach(m=>add(g.t,g.d,'strings',m,.15));break;}
    case'latin':[[0,B],[1.5,fifth],[2,fifth],[3.5,nb]].forEach(([t,m])=>t<g.d&&add(g.t+t,t%1?.45:1.3,'bass',m,.68));[0,1.5,2.5].forEach(t=>t<g.d&&ch(g.t+t,.4,.32));[0,1.5,3].forEach(t=>t<g.d&&add(g.t+t,.2,'rim',37,.3));for(let t=0;t<g.d-.01;t+=.5)add(g.t+t,.2,'hat',42,t%1?.12:.2);break;
    }});
  return out.sort((a,b)=>a.t-b.t);
}
const warp=(t,sw)=>{if(!sw)return t;const b=Math.floor(t+1e-6),f=t-b;return b+(f<.5?f*4/3:2/3+(f-.5)*2/3);};

/* ---------- MusicXML ---------- */
async function readScoreFile(file){
  const buf=await file.arrayBuffer(),u=new Uint8Array(buf);
  if(u[0]!==0x50||u[1]!==0x4b)return new TextDecoder(u[0]===0xfe?'utf-16be':u[0]===0xff?'utf-16le':'utf-8').decode(u);
  const dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('This .mxl file is damaged.');
  let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true),files={};
  for(let i=0;i<n;i++){const nl=dv.getUint16(p+28,true);files[new TextDecoder().decode(u.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),c:dv.getUint32(p+20,true),o:dv.getUint32(p+42,true)};p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true);}
  const get=async k=>{const f=files[k],s=f.o+30+dv.getUint16(f.o+26,true)+dv.getUint16(f.o+28,true),d=u.subarray(s,s+f.c);
    return new TextDecoder().decode(f.m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d);};
  let root=null;if(files['META-INF/container.xml'])root=/full-path="([^"]+)"/.exec(await get('META-INF/container.xml'))?.[1];
  root=root&&files[root]?root:Object.keys(files).find(k=>/\.(musicxml|xml)$/i.test(k)&&!/^META/.test(k));if(!root)throw Error('No score found inside this file.');
  return get(root);
}
function parseXML(txt){
  const doc=new DOMParser().parseFromString(txt.replace(/<!DOCTYPE[^>]*(\[[^\]]*\])?[^>]*>/,''),'text/xml');
  if(doc.querySelector('parsererror')||!doc.querySelector('score-partwise'))throw Error('This isn’t a MusicXML score. Export it as MusicXML (.musicxml or .mxl) and try again.');
  const q=(e,s)=>e.querySelector(s),tx=(e,s)=>{const x=q(e,s);return x?x.textContent.trim():'';};
  const names={};doc.querySelectorAll('score-part').forEach(p=>names[p.id]=tx(p,'part-name')||'Part');
  let bpm=0;const parts=[...doc.querySelectorAll('score-partwise > part')].map(pe=>{
    let div=1,tr=0,key=0,num=4,den=4;const ms=[];
    [...pe.children].filter(x=>x.tagName==='measure').forEach(me=>{
      const m={mel:[],all:[],chords:[],rep:0,back:0,end:null};let t=0,lt=0,max=0;
      for(const e of me.children){switch(e.tagName){
        case'attributes':if(tx(e,'divisions'))div=+tx(e,'divisions');if(tx(e,'key > fifths'))key=+tx(e,'key > fifths');if(tx(e,'beats')){num=+tx(e,'beats')||4;den=+tx(e,'beat-type')||4;}if(q(e,'transpose'))tr=(+tx(e,'transpose chromatic')||0)+12*(+tx(e,'octave-change')||0);if(!ms.length){m.key=key;m.num=num;m.den=den;}break;
        case'backup':t-=+tx(e,'duration')/div;break;case'forward':t+=+tx(e,'duration')/div;max=Math.max(max,t);break;
        case'direction':case'sound':{const s=e.tagName==='sound'?e:q(e,'sound[tempo]');if(!bpm&&s&&s.getAttribute('tempo'))bpm=+s.getAttribute('tempo');if(!bpm&&tx(e,'per-minute'))bpm=parseFloat(tx(e,'per-minute'))||0;break;}
        case'barline':{const r=q(e,'repeat'),en=q(e,'ending');if(r){if(r.getAttribute('direction')==='forward')m.rep=1;else m.back=+r.getAttribute('times')||2;}if(en&&en.getAttribute('type')==='start')m.end=en.getAttribute('number');break;}
        case'harmony':{const k={major:'',minor:'m',dominant:'7','major-seventh':'maj7','minor-seventh':'m7',diminished:'dim','diminished-seventh':'dim7','half-diminished':'m7b5',augmented:'aug','suspended-fourth':'sus4','suspended-second':'sus2','major-sixth':'6','minor-sixth':'m6','dominant-ninth':'9','minor-ninth':'m9','major-ninth':'maj9','dominant-13th':'13'};
          const a=x=>x>0?'#':x<0?'b':'';if(tx(e,'root-step')&&tx(e,'kind')!=='none')m.chords.push({t:t+(+tx(e,'offset')||0)/div,sym:tx(e,'root-step')+a(+tx(e,'root-alter'))+(k[tx(e,'kind')]??'')+(tx(e,'bass-step')?'/'+tx(e,'bass-step')+a(+tx(e,'bass-alter')):'')});break;}
        case'note':{if(q(e,'grace'))break;const d=+tx(e,'duration')/div,isC=!!q(e,'chord'),on=isC?lt:t;
          const p=q(e,'pitch')?{s:STEP.indexOf(tx(e,'pitch step')),a:Math.round(+tx(e,'pitch alter')||0),o:+tx(e,'pitch octave')}:null;
          const n={t:on,d,p,tie:!!q(e,'tie[type=start]'),ts:!!q(e,'tie[type=stop]'),trip:!!q(e,'time-modification'),v:tx(e,'voice')||'1',st:tx(e,'staff')||'1'};
          if(p)m.all.push(n);if(n.st==='1'){if(isC){const l=m.mel[m.mel.length-1];if(l&&l.p&&p&&midiOf(p)>midiOf(l.p)&&l.v===n.v)Object.assign(l,{p,tie:n.tie});}else m.mel.push(n);}
          if(!isC){lt=t;t+=d;max=Math.max(max,t);}break;}}}
      const v0=m.mel.length?m.mel[0].v:'1';m.mel=m.mel.filter(n=>n.v===v0);m.len=max||num*4/den;ms.push(m);});
    return{id:pe.id,name:names[pe.id]||'Part',ms,tr,key:ms[0]?.key||0,num:ms[0]?.num||4,den:ms[0]?.den||4};});
  // unfold repeats using whichever part marks them
  const N=Math.max(...parts.map(p=>p.ms.length)),mark=i=>{const r={};parts.forEach(p=>{const m=p.ms[i];if(m){r.rep|=m.rep;r.back=Math.max(r.back||0,m.back);r.end=r.end||m.end;}});return r;};
  const order=[];let start=0,pass=1,i=0,guard=0;
  while(i<N&&guard++<4000){const m=mark(i);if(m.rep&&i!==start){start=i;pass=1;}
    if(m.end&&!m.end.split(/[ ,]+/).includes(String(pass))){let j=i+1;while(j<N&&!mark(j).end&&!mark(j-1).back)j++;i=j;continue;}
    order.push(i);if(m.back&&pass<m.back){pass++;i=start;continue;}if(m.back){pass=1;start=i+1;}i++;}
  return{title:tx(doc,'work-title')||tx(doc,'movement-title')||'Untitled',by:tx(doc,'identification creator')||'Imported',bpm:Math.round(bpm)||90,parts,order};
}
const symShift=(sym,d)=>sym.replace(/(^|\/)([A-G])([#b]?)/g,(_,x,l,a)=>{const p=spell(60+SEMI[STEP.indexOf(l)]+(a==='#'?1:a==='b'?-1:0)+d,0);return x+STEP[p.s]+(p.a>0?'#':p.a<0?'b':'');});
function songFromXML(x,pi,already){ // already: the part is an alto part, even if the file doesn't say so
  const P=x.parts[pi],bars=[],back=[];let T=0;const shift=already?-ALTO:P.tr; // sounding = written + shift
  const har=x.parts.find(p=>p.ms.some(m=>m.chords.length));
  x.order.forEach(i=>{const m=P.ms[i];const len=m?m.len:P.num*4/P.den,notes=[];let t=0;
    (m?m.mel:[]).forEach(n=>{if(n.t-t>.01)notes.push({t,d:n.t-t,p:null,trip:false,tie:false});if(n.t<t-.01)return;notes.push({t:n.t,d:n.d,p:n.p,trip:n.trip,tie:n.tie});t=n.t+n.d;});
    if(len-t>.01)notes.push({t,d:len-t,p:null,trip:false,tie:false});
    const hm=har&&har.ms[i];bars.push({len,notes,chords:hm?hm.chords.map(c=>({t:c.t,sym:har===P?c.sym:symShift(c.sym,har.tr-shift)})):[]});
    x.parts.forEach((p,k)=>{if(!p.ms[i])return;const nm=p.name.toLowerCase(),inst=/bass(?!oon)|cello|tuba/.test(nm)?'bass':/violin|viola|string/.test(nm)?'strings':/sax|clar|flute|trum|horn/.test(nm)?'sax':'piano';
      if(k!==pi)p.ms[i].all.forEach(n=>{if(n.ts){const l=back.findLast?back.findLast(e=>e.k===k&&e.m0===midiOf(n.p)):null;if(l){l.d+=n.d;return;}}back.push({t:T+n.t,d:n.d,i:inst,m:midiOf(n.p)+p.tr+ALTO,m0:midiOf(n.p),k,v:inst==='bass'?.6:.4});});
      else if(new Set(p.ms[i].all.map(n=>n.st)).size>1)p.ms[i].all.filter(n=>n.st!=='1').forEach(n=>back.push({t:T+n.t,d:n.d,i:'piano',m:midiOf(n.p)+p.tr+ALTO,k,v:.4}));});
    T+=len;});
  let s=finalize({id:'my-'+Date.now(),mine:true,title:x.title,by:x.by,level:4,key:P.key,num:P.num,den:P.den,bpm:x.bpm,style:P.num%3===0&&P.den===4?'waltz':'ballad',about:'',bars,parts:back.length?back.map(({t,d,i,m,v})=>({t,d,i,m:m-ALTO-shift,v})):null});
  const up=shift+ALTO; // move the part so it reads correctly on alto
  if(up)s=transposeSong(s,up);
  // keep the top line inside the horn's range
  const ms=s.ev.map(e=>e.midi);if(ms.length){const hi=Math.max(...ms),lo=Math.min(...ms);let o=0;while(hi+o>90&&lo+o-12>=58)o-=12;while(lo+o<58&&hi+o+12<=90)o+=12;
    if(o){s.bars.forEach(b=>b.notes.forEach(n=>{if(n.p)n.p={...n.p,o:n.p.o+o/12};}));finalize(s);}}
  s.warn=s.ev.some(e=>e.midi<58||e.midi>90);return s;
}

/* Jazz library: kept as compact text and turned into a score only when opened */
const JZ=()=>JAZZ.map((j,i)=>({id:'jz-'+j[0].toLowerCase().replace(/[^a-z0-9]+/g,'-'),i,title:j[0],by:j[1],level:j[2],jazz:true,fam:!!j[10],g:j[11].split(' '),sc:j[12]}));
function jazzSong(m){const j=JAZZ[m.i];return mk(m.id,m.title,m.by,m.level,j[3],j[4],j[5],j[6],j[7],'',j[8],j[9],{swing:m.g[0]==='jazz'&&(j[7]==='swing'||j[7]==='jwaltz'||j[7]==='ballad'),hold:true,jazz:true});}

/* Collections. "when" says which part of the year a collection is in season: [from month, day, to month, day] */
const CO=[
 ['xmas','Christmas','carols, winter and New Year','holiday holidays xmas winter carol carols new year',[11,24,1,2],'#8f1d24'],
 ['jazz','Jazz standards','1910s to 1930','standard swing',null,'#23486a'],
 ['blues','Blues','from Handy to Basin Street style','',null,'#1d3a5f'],
 ['rag','Ragtime and Dixieland','hot tunes from the early days','dixie new orleans',null,'#7a3410'],
 ['stage','Broadway and songbook','Gershwin, Porter, Berlin, Kern','musical show tin pan alley pop popular',null,'#4b2a57'],
 ['love','Love songs','ballads for Valentine’s Day','romantic valentine valentines ballad wedding',[2,1,2,15],'#8a2342'],
 ['classic','Classical','famous themes and melodies','orchestra opera',null,'#4a515c'],
 ['gospel','Gospel and spirituals','hymns and spirituals','hymn church worship',null,'#5b4a1e'],
 ['folk','Folk and Americana','campfire and porch songs','traditional country western americana old time',null,'#40574a'],
 ['world','Around the world','Italy, Hawaii, France and beyond','international european',null,'#1f5a5c'],
 ['latin','Latin and tango','habanera, tango, Cuban','spanish cuban mexican',null,'#8a3b12'],
 ['irish','Irish','for St. Patrick’s Day','st patricks saint patrick ireland celtic',[3,1,3,18],'#1e6a3c'],
 ['easter','Easter','hymns for Holy Week','spring hymn',[3,19,4,26],'#5d4b86'],
 ['summer','Summer','ballparks, moonlight and sunshine','baseball beach',[7,6,8,31],'#a3560b'],
 ['us','Patriotic','anthems and marches for July 4','america fourth july 4th independence memorial veterans march military',[6,20,7,5],'#2b3f7c'],
 ['thanks','Thanksgiving','harvest and gratitude','fall autumn harvest',[11,1,11,30],'#7b4a16']];
const OWN={ode:'classic',saints:'rag gospel jazz',grace:'gospel folk',ferry:'jazz love',auld:'xmas folk',minuet:'classic',sailor:'folk',green:'folk love',danny:'irish folk',blues:'blues jazz',canon:'classic love',elise:'classic',entertainer:'rag'};
