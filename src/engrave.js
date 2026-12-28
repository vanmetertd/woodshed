/* ---------- Notation: draws a song as wrapped lines of SVG ---------- */
const CLEF=(()=>{ // brush stroke through a spine, in staff spaces around the G line
  const P=[[.02,-.42,.05],[-.42,-.3,.1],[-.52,.22,.13],[-.12,.72,.17],[.5,.6,.22],[.88,.02,.24],[.62,-.72,.2],[-.05,-1.02,.13],[-.85,-.8,.17],[-1.3,-.05,.23],[-1.08,.95,.25],[-.42,1.85,.2],[.22,2.65,.16],[.5,3.5,.13],[.3,4.25,.09],[.02,4.38,.05],[-.28,3.9,.09],[-.36,3.1,.09],[-.2,2,.08],[.12,.2,.08],[.38,-1.3,.08],[.4,-1.95,.09],[.1,-2.42,.09],[-.35,-2.4,.08],[-.6,-2.1,.06]];
  const L=[],R=[],N=8;const at=(i,t,k)=>{const g=j=>P[Math.max(0,Math.min(P.length-1,j))][k],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);};
  const pts=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<N;j++)pts.push([at(i,j/N,0),at(i,j/N,1),at(i,j/N,2)]);
  pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=p[2]*.62;L.push([p[0]-dy/l*w,-(p[1]+dx/l*w)]);R.push([p[0]+dy/l*w,-(p[1]-dx/l*w)]);});
  return'M'+[...L,...R.reverse()].map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'ZM-.75 2a.3 .3 0 1 0 .6 0a.3 .3 0 1 0-.6 0Z';})();
const GL={
 '1':'M-.22-1.35V1.4H-.1V-1.45ZM.1-1.45V1.3H.22V-1.55ZM-.42-.32L.42-.62V-.92L-.42-.62ZM-.42.78L.42.48V.18L-.42.48Z',
 '-1':'M-.3-1.75H-.18V-.02C.1-.42.55-.32.55.08C.55.48.1.72-.3 1.02ZM-.18.68C.08.45.27.28.27.05C.27-.18 0-.12-.18.18Z',
 '0':'M-.28-1.35H-.17V-.38L.28-.55V1.35H.17V.4L-.28.57ZM-.17-.05V.22L.17.08V-.2Z',
 r1:'M-.32-1.45L.38-.58C.02-.2.08.12.42.62C-.05.42-.28.75.12 1.3C-.6.85-.45.18.05.38L-.42-.22C-.08-.55-.02-.95-.32-1.45Z',
 r5:'M-.42-.62a.2 .2 0 1 1 .3 .2C.08-.42.22-.55.4-.78H.5L.02 1.1H-.12L.28-.35C.02-.12-.42-.12-.42-.62Z',
 r25:'M-.42-.62a.2 .2 0 1 1 .3 .2C.08-.42.28-.55.46-.78H.56L-.12 2.1H-.26L.02.95C-.2 1.05-.62 1-.62.55a.2 .2 0 1 1 .3 .2C-.1.7.02.62.14.4L.34-.38C.08-.12-.42-.12-.42-.62Z',
 fu:'M0 0V1C.35 1.1 1 1.65.7 2.9C1.35 1.75 1.05 1.1.62.72C.32.44.14.25.1 0Z',fd:'M0 0V-1C.35-1.1 1-1.65.7-2.9C1.35-1.75 1.05-1.1.62-.72C.32-.44.14-.25.1 0Z'};
const KEYS={1:[38,35,39,36,33,37,34],'-1':[34,37,33,36,32,35,31]}; // staff positions of key-signature marks
const KSTEP={1:[3,0,4,1,5,2,6],'-1':[6,2,5,1,4,0,3]};
function shape(n){let d=n.trip?n.d*1.5:n.d;for(const b of[4,2,1,.5,.25,.125])for(const[k,m]of[[0,1],[1,1.5],[2,1.75]])if(Math.abs(d-b*m)<.02)return{b,dots:k};return{b:[4,2,1,.5,.25,.125].find(x=>x<=d+.01)||.125,dots:0};}
const f2=v=>(Math.round(v*100)/100);
function engrave(s,widthPx,sp,opt={}){
  const W=widthPx/sp,lines=[],ks=Math.abs(s.key),sg=s.key<0?-1:1;
  const head=1.6+2.6+ks*.95+.6,timeW=2;
  s.bars.forEach(b=>{const acc={};let x=1.45;const grp=s.den===8?1.5:1;
    b.lay=b.notes.map(n=>{const q=shape(n);let a=null;if(n.p){const d=dia(n.p),cur=d in acc?acc[d]:keyAlter(n.p.s,s.key);if(cur!==n.p.a&&!(n.contAcc)){a=n.p.a;acc[d]=n.p.a;}}
      const w=(q.b>=4?6:q.b>=2?4.3:q.b>=1?3:q.b>=.5?2.15:1.75)*(q.dots?1.2:1)+(opt.names?.25:0);if(a!==null)x+=.95;const o={n,...q,a,x,g:Math.floor(n.t/grp+1e-6+(b.i===0&&b.len<s.barLen?((s.barLen-b.len)%grp)/grp:0))};x+=w;return o;});
    b.w=Math.max(x,5,opt.chords===false?0:b.chords.reduce((q,c)=>q+c.sym.length*.98+.9,.6));});
  let cur=null;s.bars.forEach((b,i)=>{const first=!lines.length;if(!cur||cur.w+b.w>W-.6){cur={bars:[],w:head+(first?timeW:0),h:head+(first?timeW:0)};lines.push(cur);}cur.bars.push(b);cur.w+=b.w;});
  const pos={};let svgs='';
  lines.forEach((ln,li)=>{
    const nat=ln.w-ln.h,room=W-.4-ln.h;let k=room/nat;if(li===lines.length-1&&k>1.45)k=1.45;const end=ln.h+nat*k;
    let mn=-1.2,mx=5;ln.bars.forEach(b=>b.lay.forEach(o=>{if(o.n.p){const y=(38-dia(o.n.p))/2;mn=Math.min(mn,y-(y>=2?3.4:.6));mx=Math.max(mx,y+(y<2?3.6:.8));}}));
    ln.bars.forEach(b=>{const G={};b.lay.forEach(o=>{if(o.n.p&&o.b<1)(G[o.g]=G[o.g]||[]).push((38-dia(o.n.p))/2);}); // leave room for beams
      for(const k in G){const v=G[k];if(v.length<2)continue;if(v.reduce((x,y)=>x+y,0)/v.length>=2)mn=Math.min(mn,Math.min(...v)-4);else mx=Math.max(mx,Math.max(...v)+4);}});
    const hasCh=ln.bars.some(b=>b.chords.length)&&opt.chords!==false,trip=ln.bars.some(b=>b.lay.some(o=>o.n.trip));if(trip)mn-=1;
    const top=-mn+(hasCh?2.1:.5),nameY=mx+1.15,H=top+mx+(opt.names?1.7:.6);let g='',bg='';
    for(let i=0;i<5;i++)g+=`<path class="sl" d="M.2 ${i}H${f2(end)}"/>`;
    g+=`<path d="${CLEF}" transform="translate(1.75 3)"/>`;
    for(let i=0;i<ks;i++)g+=`<path d="${GL[sg]}" transform="translate(${f2(3.75+i*.95)} ${(38-(KEYS[sg][i]+0))/2})"/>`;
    if(li===0){const x=head+.75;g+=`<g class="ts"><text x="${x}" y="1.93">${s.num}</text><text x="${x}" y="3.93">${s.den}</text></g>`;}
    let X=ln.h,chE=0;
    ln.bars.forEach((b,bi)=>{
      const w=b.w*k,L=b.lay;bg+=`<rect class="bar" data-b="${b.i}" x="${f2(X)}" y="${f2(-top+.1)}" width="${f2(w)}" height="${f2(H-.2)}"/>`;
      if(bi===0||1)g+=`<text class="bn" x="${f2(X+(bi?.15:.1))}" y="-.55">${bi===0&&b.i>0?b.i+(s.bars[0].len<s.barLen?0:1):''}</text>`;
      L.forEach(o=>{o.X=X+o.x*k;if(L.length===1&&!o.n.p)o.X=X+w/2-.6;pos[o.n.i]={x:o.X,line:li};});
      if(hasCh)b.chords.forEach(c=>{let i=L.findIndex(o=>o.n.t>=c.t-.01),x=i>=0&&Math.abs(L[i].n.t-c.t)<.01?L[i].X-.6:X+(1.45+(b.w-1.5)*c.t/b.len)*k-.6;if(c.t===0)x=Math.min(x,X+.9*k);if(c.sym==='-')return;x=Math.max(x,chE);chE=x+c.sym.length*.98+.5;g+=`<text class="ch" x="${f2(x)}" y="${f2(mn-.55)}">${(c.sym==='-'?'':c.sym).replace(/#/g,'♯').replace(/b(?!5)/g,'♭').replace('b5','♭5').replace(/[<&]/g,'')}</text>`;});
      // beams
      const gr=[];let c=null;L.forEach(o=>{if(o.n.p&&o.b<1){if(c&&c.g===o.g)c.l.push(o);else gr.push(c={g:o.g,l:[o]});}else c=null;});
      const beamed=new Set();let bm='';
      gr.filter(q=>q.l.length>1).forEach(({l})=>{const ys=l.map(o=>(38-dia(o.n.p))/2),up=ys.reduce((a,b)=>a+b,0)/ys.length>=2,sx=l.map(o=>o.X+(up?.58:-.58)),n=l.length-1;
        let sl=(ys[n]-ys[0])/(sx[n]-sx[0])*.5;sl=Math.max(-.22,Math.min(.22,sl));let c0=up?1e9:-1e9;const need=l.some(o=>o.b<.5)?3.3:2.9;
        l.forEach((o,i)=>{const v=ys[i]+(up?-need:need)-sl*(sx[i]-sx[0]);c0=up?Math.min(c0,v):Math.max(c0,v);});
        const yb=x=>c0+sl*(x-sx[0]),bar=(x1,x2,off)=>{const t=up?.48:-.48;return`<path d="M${f2(x1-.06)} ${f2(yb(x1)+off)}L${f2(x2+.06)} ${f2(yb(x2)+off)}V${f2(yb(x2)+off+t)}L${f2(x1-.06)} ${f2(yb(x1)+off+t)}Z"/>`;};
        bm+=bar(sx[0],sx[n],0);let i=0;while(i<=n){if(l[i].b<.5){let j=i;while(j<n&&l[j+1].b<.5)j++;const o=up?.75:-.75;bm+=j>i?bar(sx[i],sx[j],o):i>0?bar(sx[i]-1.1,sx[i],o):bar(sx[i],sx[i]+1.1,o);i=j+1;}else i++;}
        l.forEach((o,i)=>{o.up=up;o.se=yb(sx[i]);beamed.add(o);});
        if(l[0].n.trip)bm+=`<text class="tp" x="${f2((sx[0]+sx[n])/2)}" y="${f2(yb((sx[0]+sx[n])/2)+(up?-.45:1.35))}">3</text>`;});
      g+=bm;
      L.forEach(o=>{const n=o.n,x=o.X;let q='';
        if(!n.p){q=o.b>=4?`<path d="M${f2(x-.6)} 1h1.2v.5h-1.2Z"/>`:o.b>=2?`<path d="M${f2(x-.6)} 1.5h1.2v.5h-1.2Z"/>`:`<path transform="translate(${f2(x)} 2)" d="${o.b>=1?GL.r1:o.b>=.5?GL.r5:GL.r25}"/>`;for(let i=0;i<o.dots;i++)q+=`<circle cx="${f2(x+.85+i*.4)}" cy="1.5" r=".19"/>`;g+=`<g class="n rest" data-i="${n.i}">${q}</g>`;return;}
        const y=(38-dia(n.p))/2;for(let l=5;l<=y+.01;l++)q+=`<path class="ll" d="M${f2(x-1)} ${l}h2"/>`;for(let l=-1;l>=y-.01;l--)q+=`<path class="ll" d="M${f2(x-1)} ${l}h2"/>`;
        if(o.a!==null)q+=`<path transform="translate(${f2(x-1.28)} ${y})" d="${GL[Math.max(-1,Math.min(1,o.a))]}"/>`+(Math.abs(o.a)>1?`<path transform="translate(${f2(x-2)} ${y})" d="${GL[Math.sign(o.a)]}"/>`:'');
        q+=o.b>=4?`<path fill-rule="evenodd" transform="translate(${f2(x)} ${y})" d="M-.85 0a.85 .5 0 1 0 1.7 0a.85 .5 0 1 0-1.7 0ZM-.36-.2a.42 .28 40 1 0 .72 .4a.42 .28 40 1 0-.72-.4Z"/>`:o.b>=2?`<path fill-rule="evenodd" transform="translate(${f2(x)} ${y}) rotate(-22)" d="M-.66 0a.66 .46 0 1 0 1.32 0a.66 .46 0 1 0-1.32 0ZM-.54 0a.54 .22 0 1 0 1.08 0a.54 .22 0 1 0-1.08 0Z"/>`:`<ellipse transform="translate(${f2(x)} ${y}) rotate(-22)" rx=".66" ry=".46"/>`;
        if(o.b<4){const up=beamed.has(o)?o.up:y>=2,se=beamed.has(o)?o.se:up?Math.min(y-3.2,2):Math.max(y+3.2,2),sx=x+(up?.58:-.58);q+=`<path class="st" d="M${f2(sx)} ${f2(y+(up?-.18:.18))}V${f2(se)}"/>`;o.upp=up;
          if(o.b<1&&!beamed.has(o)){const N=o.b<.25?3:o.b<.5?2:1;for(let i=0;i<N;i++)q+=`<path transform="translate(${f2(sx-.05)} ${f2(se+(up?i*.8:-i*.8))})" d="${up?GL.fu:GL.fd}"/>`;}}else o.upp=y>=2;
        for(let i=0;i<o.dots;i++)q+=`<circle cx="${f2(x+1.15+i*.4)}" cy="${Number.isInteger(y)?y-.5:y}" r=".19"/>`;
        if(opt.names)q+=`<text class="nm" x="${f2(x)}" y="${f2(nameY)}">${nameOf(n.p)}</text>`;
        g+=`<g class="n" data-i="${n.i}">${q}</g>`;});
      X+=w;const lastBar=b.i===s.bars.length-1;
      g+=lastBar?`<path class="st" d="M${f2(X-.75)} 0V4"/><path d="M${f2(X-.45)} -.05h.45v4.1h-.45Z"/>`:`<path class="st" d="M${f2(X)} 0V4"/>`;});
    // ties
    const flat=ln.bars.flatMap(b=>b.lay);flat.forEach((o,i)=>{if(!o.n.tie||!o.n.p)return;const y=(38-dia(o.n.p))/2,s2=o.upp?1:-1,nx=flat[i+1],x1=o.X+.5,x2=nx?nx.X-.5:end+.1,yy=y+s2*.65,c=Math.min(1.1,.5+(x2-x1)*.06);
      g+=`<path d="M${f2(x1)} ${f2(yy)}Q${f2((x1+x2)/2)} ${f2(yy+s2*c*1.6)} ${f2(x2)} ${f2(yy)}Q${f2((x1+x2)/2)} ${f2(yy+s2*c*1.15)} ${f2(x1)} ${f2(yy)}Z"/>`;});
    svgs+=`<svg class="line" data-l="${li}" width="${f2(W*sp)}" height="${f2(H*sp)}" viewBox="0 ${f2(-top)} ${f2(W)} ${f2(H)}">${bg}<rect class="ph" x="-9" y="${f2(-top+.3)}" width=".22" height="${f2(H-.6)}" rx=".1"/>${g}</svg>`;
    ln.end=end;});
  return{html:svgs,pos,lines};
}
/* ---------- Alto fingerings (written pitch) ---------- */
const FING=(()=>{const F={},L='1 2 3',A=L+' 4 5 6';const low={62:A,63:A+' eb',64:L+' 4 5',65:L+' 4',66:L+' 5',67:L,68:L+' gs',69:'1 2',70:'1 2 sbb',71:'1',72:'2',73:''};
 F[58]=A+' lbb';F[59]=A+' lb';F[60]=A+' c';F[61]=A+' c lcs';
 for(const m in low){F[m]=low[m];if(+m+12<=85)F[+m+12]=('oct '+low[m]).trim();}
 F[86]='oct pd';F[87]='oct pd peb';F[88]='oct pd peb he';F[89]='oct pd peb pf he';F[90]='oct pd peb pf he hfs';
 const o={};for(const m in F)o[m]=F[m].split(' ').filter(Boolean);return o;})();
const ALT={66:['1 2 3 4 sfs','Side F♯, for F to F♯ runs'],78:['oct 1 2 3 4 sfs','Side F♯, for F to F♯ runs'],70:['1 bis','Bis key, for flat keys'],82:['oct 1 bis','Bis key, for flat keys'],72:['1 sc','Side C, for B to C trills'],84:['oct 1 sc','Side C, for B to C trills']};
const KEYPOS=[['oct','e',22,18,7,12],['1','c',60,34,12],['bis','c',60,54,5],['2','c',60,72,12],['3','c',60,100,12],['pd','e',92,20,6,11],['peb','e',106,36,6,11],['pf','e',94,50,6,11],
 ['gs','r',86,112,22,9],['lcs','r',84,124,12,10],['lb','r',98,124,12,10],['lbb','r',84,137,26,9],['he','r',14,112,10,15],['sc','r',14,131,10,15],['sbb','r',14,150,10,15],
 ['4','c',60,164,12],['5','c',60,192,12],['sfs','e',38,206,4,9],['hfs','e',38,180,4,9],['6','c',60,220,12],['eb','r',84,226,24,10],['c','r',84,239,24,10]];
const KEYNAME={oct:'Octave key',1:'Left index',2:'Left middle',3:'Left ring',bis:'Bis key',4:'Right index',5:'Right middle',6:'Right ring',gs:'G♯ key',lcs:'Low C♯',lb:'Low B',lbb:'Low B♭',eb:'E♭ key',c:'Low C',pd:'Palm D',peb:'Palm E♭',pf:'Palm F',he:'Side high E',sc:'Side C',sbb:'Side B♭',sfs:'Side F♯',hfs:'High F♯'};
function saxSVG(keys,cls=''){const on=new Set(keys||[]);return`<svg class="sax ${cls}" viewBox="4 0 112 254" role="img" aria-label="${on.size?[...on].map(k=>KEYNAME[k]).join(', '):'No keys pressed'}"><path class="rod" d="M60 20V236M34 144H76"/>${KEYPOS.map(([k,t,x,y,a,b])=>{const c=`class="k${on.has(k)?' on':''}"`;return t==='c'?`<circle ${c} cx="${x}" cy="${y}" r="${a}"/>`:t==='e'?`<ellipse ${c} cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`:`<rect ${c} x="${x}" y="${y}" width="${a}" height="${b}" rx="3"/>`;}).join('')}</svg>`;}
