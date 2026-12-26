/* operacoes: gráfico feito de pontos que a van descarrega. À direita cada ponto é uma pessoa, à esquerda são 1.000 operações.
   O mouse espalha os pontos e a mola os devolve; o ano apontado acende nos dois gráficos. */
import {cena,G,dedo,lim,mix,num,calmo} from '../motor.js';
const BASE=818,Y0=290,ALT=730,PASSO=170;
const ANOS=['2022','2023','2024','2025','2026*'];
/* n = pontos por linha, p = distância entre pontos, d = diâmetro, por = quanto vale um ponto */
const GRAF=[{x:72,n:13,p:10.62,d:8.3,por:1000,t:'Operações realizadas por ano',l:'Cada ponto são 1.000 operações',nome:'operações',v:[291584,255639,307547,411834,442671]},
 {x:1016,n:18,p:8,d:6.1,por:1,t:'Colaboradores e prestadores',l:'Cada ponto é uma pessoa',nome:'colaboradores e prestadores',v:[491,523,556,661,794]}];
/* tamanho do valor aceso: o maior que cabe sem encostar na pilha vizinha */
const ACESO=[48,42,43,46,52,52,52,52,52,52];
const COL=GRAF.flatMap((g,k)=>g.v.map((v,i)=>({g,k,i,v,q:Math.round(v/g.por),x:g.x+i*PASSO})));
let N=0;for(const c of COL){c.a=N;N+=c.q;c.lin=Math.ceil(c.q/c.g.n);c.topo=BASE-c.lin*c.g.p}
const TONS=12,suave=t=>t*t*(3-2*t);
/* pontos prontos no tamanho exato (um copiar por ponto, sem redimensionar): do vinho em repouso ao âmbar aceso */
function sprites(d){const S=Math.ceil(d)+2,c=document.createElement('canvas');c.width=S*TONS;c.height=S;const g=c.getContext('2d'),A=[152,84,94],B=[242,166,74];for(let i=0;i<TONS;i++){const k=i/(TONS-1),m=j=>Math.round(mix(A[j],B[j],k)),x=i*S+S/2,r=g.createRadialGradient(x-d*.12,S/2-d*.15,0,x,S/2,d/2);r.addColorStop(0,`rgb(${Math.min(255,m(0)+18)},${Math.min(255,m(1)+18)},${Math.min(255,m(2)+14)})`);r.addColorStop(1,`rgb(${m(0)},${m(1)},${m(2)})`);g.fillStyle=r;g.beginPath();g.arc(x,S/2,d/2,0,7);g.fill()}return{c,S}}
cena({id:'operacoes',nome:'Operações e equipe',
 html:`<h2 class="a" style="left:72px;top:84px;width:1400px;font-size:92px">Três anos seguidos<br>de alta na operação.</h2>
 ${GRAF.map(g=>`<p class="a tit" style="left:${g.x}px;top:312px">${g.t}</p><p class="a leg" style="left:${g.x}px;top:360px"><i style="width:${g.d+3}px;height:${g.d+3}px"></i>${g.l}</p>`).join('')}
 ${COL.map((c,j)=>`<button type="button" class="a col" data-i="${c.i}" aria-label="${ANOS[c.i].replace('*','')}: ${num(c.v)} ${c.g.nome}" style="left:${c.x-13}px;top:410px;width:${PASSO}px;height:462px"></button><b class="a larga val" style="left:${c.x}px;top:0">${num(c.v)}</b><p class="a ano" style="left:${c.x}px;top:826px">${ANOS[c.i]}</p>`).join('')}
 <p class="a pe" style="left:700px;top:884px;width:1148px">* Operações de 2026: janeiro a novembro. Equipe de 2026: novembro.</p>`,
 css:`.ln-mask+.ln-mask{margin-top:-.34em}
 .tit{font-size:32px;line-height:1.36;color:var(--LU2);font-weight:600;white-space:nowrap}
 .leg{display:flex;align-items:center;gap:13px;font-size:24px;line-height:1.36;color:var(--AP);white-space:nowrap}.leg i{border-radius:50%;background:var(--AM)}
 .val{font-size:52px;line-height:1;white-space:nowrap;transform-origin:0 100%;color:var(--LU);pointer-events:none}
 .ano{font-size:28px;line-height:1.36;pointer-events:none}.ano.on{font-weight:700}
 .pe{font-size:24px;line-height:1.36;color:var(--AP);text-align:right}
 .pontos{pointer-events:none}`,
 monta(c){const a=()=>new Float32Array(N);Object.assign(c,{px:a(),py:a(),vx:a(),vy:a(),tx:a(),ty:a(),x0:a(),t0:a(),du:a(),al:a(),es:new Uint8Array(N),fl:{t:0},hl:[0,0,0,0,0],lx:0,ly:0,mvx:0,mvy:0});
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;GRAF.forEach(g=>{g.f=sprites(g.d)});
  for(const q of COL)for(let j=0;j<q.q;j++){const i=q.a+j,l=j/q.g.n|0,k=j%q.g.n;c.tx[i]=q.x+q.g.p*(k+.5);c.ty[i]=BASE-q.g.p*(l+.5);const dx=Math.abs(c.tx[i]-360);
   c.t0[i]=[0,.1,.2,.31,.45][q.i]+.36*l/45*(q.k?1:1.3)+.07*r();c.du[i]=.5+dx/3800+.1*r();c.al[i]=64+dx*.115+64*r()}
  /* pilha inteira já desenhada, apagada e acesa: coluna em repouso custa uma cópia só */
  for(const q of COL){q.ac=0;q.img=[0,TONS-1].map(w=>{const e=document.createElement('canvas'),{c:f,S}=q.g.f;e.width=q.g.n*q.g.p+4;e.height=q.lin*q.g.p+4;const g=e.getContext('2d');for(let i=q.a;i<q.a+q.q;i++)g.drawImage(f,w*S,0,S,S,c.tx[i]-q.x+2-S/2,c.ty[i]-q.topo+2-S/2,S,S);return e})}
  c.dura=0;for(let i=0;i<N;i++)c.dura=Math.max(c.dura,c.t0[i]+c.du[i]);c.dura+=.45;
  c.cv=c.tela(1920,ALT,{classe:'pontos',y:Y0,max:1});c.val=c.$$('.val');c.anos=c.$$('.ano');
  c.foca=i=>{if(c.foco===i)return;c.foco=i;c.anos.forEach((e,j)=>e.classList.toggle('on',j%5===i))};
  c.$$('.col').forEach(e=>{const i=+e.dataset.i;c.on(e,'pointerenter',v=>{if(v.pointerType!=='touch'){c.volta?.kill();c.foca(i)}});c.on(e,'pointerleave',()=>{c.volta?.kill();c.volta=c.depois(.45,()=>c.foca(c.fixo))});c.on(e,'focus',()=>{if(e.matches(':focus-visible'))c.foca(i)});c.on(e,'click',()=>{c.usou();c.fixo=i;c.foca(i)})});
  c.on(c.el,'pointermove',()=>{if(dedo.y>c.topoMin&&dedo.y<BASE)c.usou()});c.topoMin=440},
 entra(c){c.es.fill(0);c.vx.fill(0);c.vy.fill(0);c.fl.t=0;c.foco=-1;c.fixo=4;c.foca(4);c.hl=[0,0,0,0,1];c.suja=true;for(const q of COL)q.ac=0;c.cont=COL.map(()=>0);c.val.forEach(e=>{e.style.opacity=0});
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.9,passo:.08}),0).to(c.fl,{t:c.dura,duration:c.dura,ease:'none'},.12);
  c.$$('.tit').forEach((e,k)=>tl.from(e,{autoAlpha:0,y:18,duration:.55},.18+.1*k).from(c.$$('.leg')[k],{autoAlpha:0,y:12,duration:.5},.3+.1*k));
  c.anos.forEach((e,j)=>tl.from(e,{autoAlpha:0,duration:.45,ease:'power1.out'},.2+.07*(j%5)));tl.from(c.$('.pe'),{autoAlpha:0,duration:.6,ease:'power1.out'},1.2);
  c.dica('Passe o mouse nos pontos',1016,206,{icone:'clica',espera:2.8});return tl},
 quadro(c,t,dt){const{px,py,vx,vy,tx,ty,x0,t0,du,al,es,hl,cont}=c,T=c.fl.t,voando=T<c.dura,seco=calmo.matches;
  const mx=dedo.x,my=dedo.y,k=1-Math.exp(-dt*14);c.mvx=mix(c.mvx,(mx-c.lx)/dt,k);c.mvy=mix(c.mvy,(my-c.ly)/dt,k);c.lx=mx;c.ly=my;const R=78,mao=c.ativa&&dedo.dentro&&!seco&&my>c.topoMin-R&&my<BASE+R;
  let viva=false;for(let i=0;i<5;i++){const q=i===c.foco?1:0;if(Math.abs(hl[i]-q)>.003){hl[i]=seco?q:mix(hl[i],q,1-Math.exp(-dt*9));viva=true}else hl[i]=q}
  if(voando){const vo=c.van.x-24,vh=1000-c.van.w*.36;for(let i=0;i<N;i++){if(es[i]===2)continue;if(!es[i]){if(T<t0[i])continue;es[i]=1;x0[i]=vo}const p=(T-t0[i])/du[i];if(p>=1){es[i]=2;px[i]=tx[i];py[i]=ty[i]}else{px[i]=x0[i]+(tx[i]-x0[i])*p;py[i]=vh+(ty[i]-vh)*p-al[i]*4*p*(1-p)}}}
  else if(c.suja)for(let i=0;i<N;i++)if(es[i]<2){es[i]=2;px[i]=tx[i];py[i]=ty[i]}
  /* mola: só acorda quem o mouse tocou */
  let soltos=0;if(!voando)for(const q of COL){const perto=mao&&mx>q.x-R&&mx<q.x+146+R&&my>q.topo-R;if(!perto&&!q.ac)continue;let ac=0;for(let i=q.a;i<q.a+q.q;i++){let f=0;if(perto){const a=px[i]-mx,b=py[i]-my,d2=a*a+b*b;if(d2<R*R){f=1;const d=Math.sqrt(d2)+.01,q=1-d/R,w=q*q*15000*dt/d;vx[i]+=a*w+c.mvx*q*dt*9;vy[i]+=b*w+c.mvy*q*dt*9;es[i]=3}}
   if(es[i]!==3)continue;const om=11.5+(i%7)*.7;vx[i]+=((tx[i]-px[i])*om*om-vx[i]*om*1.05)*dt;vy[i]+=((ty[i]-py[i])*om*om-vy[i]*om*1.05)*dt;px[i]+=vx[i]*dt;py[i]+=vy[i]*dt;ac++;
   if(!f&&Math.abs(px[i]-tx[i])+Math.abs(py[i]-ty[i])<.25&&Math.abs(vx[i])+Math.abs(vy[i])<5){es[i]=2;px[i]=tx[i];py[i]=ty[i];vx[i]=vy[i]=0;c.suja=true}}q.ac=ac;soltos+=ac}
  if(!(voando||viva||soltos||c.suja))return;
  /* rótulos: sobem em cima da pilha e contam junto com os pontos que chegam */
  COL.forEach((q,j)=>{if(voando||c.suja){let n=0;if(voando)for(let i=q.a;i<q.a+q.q;i++)n+=es[i]>1;else n=q.q;cont[j]=n;q.n=n}const h=hl[q.i],e=c.val[j],n=cont[j],y=BASE-Math.ceil(n/q.g.n)*q.g.p-10;e.textContent=num(n>=q.q?q.v:Math.round(q.v*n/q.q));e.style.opacity=lim(n/(q.q*.12),0,1);
   e.style.transform=`translate(0,${(y-52).toFixed(1)}px) scale(${(mix(34,ACESO[j],h)/52).toFixed(4)})`;const m=(a,b)=>Math.round(mix(a,b,h));e.style.color=`rgb(${m(255,242)},${m(241,166)},${m(210,74)})`});
  if(window.motor.pula){c.suja=true;return}const{g}=c.cv;g.clearRect(0,0,1920,ALT);c.suja=false;
  for(const q of COL){const h0=hl[q.i];if(!voando&&!q.ac&&(h0===0||h0===1)){g.drawImage(q.img[h0],q.x-2,q.topo-2-Y0);continue}const{c:folha,S}=q.g.f,m=S/2,h=h0*1.55;for(let j=0;j<q.q;j++){const i=q.a+j;if(!es[i])continue;let w=suave(lim(h-.55*(j/q.q),0,1));
    if(es[i]===1)w=1;else if(voando){const f=1-(T-t0[i]-du[i])/.42;if(f>w)w=f}else if(es[i]===3){const u=(Math.abs(px[i]-tx[i])+Math.abs(py[i]-ty[i]))/34;if(u>w)w=u}
    g.drawImage(folha,(w>1?TONS-1:Math.round(w*(TONS-1)))*S,0,S,S,px[i]-m,py[i]-m-Y0,S,S)}}}
});
