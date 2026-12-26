/* hospitais: o frasco é um farol e o facho é a pontualidade. A luz segue o mouse; parada, vai e volta no compasso de um pêndulo. Onde passa, as palavras acendem. */
import {cena,G,dedo,medida,lim,mix,calmo} from '../motor.js';
import {Foto} from '../foto.js';
const LX=1340,LY=513,PROF=.27;                                   // lâmpada na foto (px) e profundidade dela
const BOCA=.019,ABRE=.074;                                       // meia largura do facho na saída e quanto abre por distância (em alturas de tela)
const MEIO=.085,VAI=.30,CICLO=8;                                 // repouso: ângulo médio acima do horizonte, amplitude e segundos do vai e vem
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform vec2 L;uniform float a,t,f;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),k.x),k.y);}
float fbm(vec2 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(p);p=p*2.07+5.3;w*=.5;}return s;}
void main(){vec2 p=u*vec2(1.7778,1.)-L,d=vec2(cos(a),sin(a));float r=dot(p,d),q=dot(p,vec2(-d.y,d.x)),m=${BOCA}+${ABRE}*max(r,0.),e=abs(q)/m;
 float borda=1.-smoothstep(.5+.12*r,1.16+.2*r,e),eixo=(.76*exp(-r*1.8)+.25*exp(-r*.55))*smoothstep(-.004,.03,r);
 /* névoa parada no ar: só aparece onde a luz passa */
 float nv=fbm(p*3.1+vec2(t*.045,-t*.02)+.9*fbm(p*2.2-t*.03)),raios=.82+.36*n(vec2(q/m*4.5+3.,r*1.3-t*.12));
 float I=borda*eixo*mix(.34,1.52,smoothstep(.18,.82,nv))*raios*(1.+.35*exp(-e*e*3.));
 I*=1.-.45*smoothstep(1.02,.80,u.x*1.7778)*smoothstep(.40,.27,u.y);                       /* atrás do título a luz é mais baixa */
 vec3 c=mix(vec3(1.,.95,.83),vec3(1.,.78,.54),smoothstep(0.,1.25,r))*I;float o=dot(p,p);c+=vec3(1.,.86,.62)*(.30*exp(-o*150.)+.085*exp(-o*9.));
 /* espuma: a onda bate na pedra, sobe e some, iluminada pela lâmpada */
 vec2 w=(u-vec2(.576,.715))*vec2(1.7778,1.);if(abs(w.x)<.15&&w.y>-.16){float k=fract(t/5.6),sobe=.155*sin(min(k*2.6,1.)*1.57)-.10*k*k,alto=-w.y+.03,lado=1.-smoothstep(.03+.05*k,.075+.075*k,abs(w.x+.012));
  float j=fbm(vec2(w.x*21.-t*.1,w.y*17.+sobe*62.)),pingo=smoothstep(.74,.92,n(vec2(w.x*150.,(w.y+sobe)*130.)));c+=vec3(.84,.77,.70)*lado*(1.-smoothstep(sobe*.35,sobe+.012,alto))*smoothstep(0.,.05,k)*exp(-k*2.4)*(1.9*smoothstep(.36,.78,j)*smoothstep(.36,.78,j)+1.5*pingo*smoothstep(sobe*.1,sobe,alto));}
 /* luz com transparência própria, sem modo de mistura: no Safari o mix-blend-mode sobre o canvas apagava a foto */
 vec3 z=clamp(c*f+(h(gl_FragCoord.xy+fract(t))-.5)/255.,0.,1.);gl_FragColor=vec4(z,max(z.r,max(z.g,z.b)));}`;
/* pinta o facho numa tela pequena: é luz macia, não precisa de resolução */
function holofote(el){const g=el.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!g)return null;const s=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error('facho',g.getShaderInfoLog(o));return o},P=g.createProgram();
 g.attachShader(P,s(g.VERTEX_SHADER,VS));g.attachShader(P,s(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const i=g.getAttribLocation(P,'p');g.enableVertexAttribArray(i);g.vertexAttribPointer(i,2,g.FLOAT,false,0,0);
 const u={};for(const k of['L','a','t','f'])u[k]=g.getUniformLocation(P,k);return(x,y,a,t,f)=>{g.uniform2f(u.L,x/1080,y/1080);g.uniform1f(u.a,a);g.uniform1f(u.t,t%900);g.uniform1f(u.f,f);g.drawArrays(g.TRIANGLES,0,3)}}
const cor=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],k))).join(',')})`,passo=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const APAGADO=[211,191,193],CREME=[243,226,188],BRANCO=[255,251,238],BRASA=[242,166,74],volta=x=>Math.atan2(Math.sin(x),Math.cos(x));
cena({id:'hospitais',nome:'Hospitais',
 fundo:`<canvas class="facho" width="960" height="540" aria-hidden="true"></canvas><div class="veu"></div><div class="base"></div>`,
 html:`<h2 class="a" style="left:72px;top:96px;width:1060px;font-size:112px">O horário<br>não pode falhar.</h2>
  <p class="a ap luzes" style="left:76px;top:356px;width:790px;font-size:34px">Transporte <em>entre unidades</em>, <em>laboratório</em>, <em>farmácia</em>, <em>banco de sangue</em> e <em>CME</em> (Central de Material e Esterilização).</p>
  <p class="a ap luzes" style="left:76px;top:540px;width:780px;font-size:30px"><b>O atraso do material segura exame, cirurgia e alta.</b> Frota e equipe dedicadas à rotina do hospital.</p>
  <div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/h0.webp" alt="Logo Rede D'Or São Luiz" style="left:92px;top:30px;width:146px;height:89px">
    <img class="a" src="img/h1.webp" alt="Logo Athena Saúde" style="left:344px;top:46px;width:220px;height:59px">
    <img class="a" src="img/h2.webp" alt="Logo Santa Marcelina Saúde" style="left:676px;top:26px;width:134px;height:97px">
    <img class="a" src="img/h3.webp" alt="Logo A.C.Camargo Cancer Center" style="left:975px;top:26px;width:115px;height:99px">
    <img class="a" src="img/h4b.webp" alt="Logo Biocor Instituto" style="left:1255px;top:16px;width:131px;height:118px">
    <img class="a" src="img/h5.webp" alt="Logo DF Star, Rede D'Or" style="left:1525px;top:38px;width:172px;height:75px"></div></div>`,
 css:`.veu,.base{position:absolute;pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}em{font-style:normal}
  .facho{position:absolute;left:0;top:0;width:1920px;height:1080px}
  .veu{left:0;top:0;width:1200px;height:1080px;background:linear-gradient(90deg,rgba(46,7,17,.6),rgba(46,7,17,.42) 50%,rgba(46,7,17,0))}
  .base{left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.92) 60%)}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}`,
 monta(c){
  c.f=new Foto(c,{img:'img/medic-escuro.webp',prof:'img/medic-prof.webp',alt:'Frasco de medicamento iluminado como um farol sobre as pedras',forca:24,foco:.3,agua:[.60,.0026,60,1.1],agua2:[.505,.614,0,0],luz:[.5,.5,0,.30],luzC:[1,.80,.52]});
  c.acende=holofote(c.$('.facho'));if(!c.acende)c.f.i.src='img/medic.webp';
  /* cada palavra vira uma lâmpada; os cinco destinos esfriam devagar, como brasa */
  c.pal=[];c.$$('.luzes').forEach(p=>{const abre=(no,forte)=>{for(const x of[...no.childNodes]){if(x.nodeType===3){const f=document.createDocumentFragment();for(const w of x.data.split(/(\s+)/)){if(!w.trim()){f.append(w);continue}const s=document.createElement('span');s.textContent=w;f.append(s);c.pal.push({e:s,frio:forte?CREME:APAGADO})}x.replaceWith(f)}else if(x.tagName==='EM')c.pal.push({e:x,frio:CREME,brasa:true});else abre(x,true)}};abre(p,false)});
  c.b={};
 },
 mede(c){const q=c.b;q.k=medida.cobre;c.oy=medida.sy>1?540:70;c.fundo.style.transformOrigin=`50% ${c.oy}px`;c.pal.forEach(p=>{const r=p.e.getBoundingClientRect();p.x=(r.left+r.width/2-medida.ox)/medida.s;p.y=(r.top+r.height/2-medida.oy)/medida.s;p.luz=-1})},
 entra(c){const b=c.b;Object.assign(b,{a:Math.PI+MEIO+VAI,v:0,f:0,t0:null,tm:-9,mx:dedo.x,my:dedo.y,and:0,m:0});for(const p of c.pal){p.q=0;p.luz=-1}
  const tl=G.timeline().add(c.titulo('h2'),0).add(c.chega('.ap',{y:26,passo:.11}),.16).add(c.chega('.clientes',{y:34,dur:.85}),.34);
  if(calmo.matches){b.f=1;b.a=Math.PI+.07}else tl.to(b,{f:.55,duration:.06,ease:'none'},.24).to(b,{f:.12,duration:.08,ease:'none'},.31).to(b,{f:1,duration:.55,ease:'power2.out'},.42);
  const cheia=medida.cobre>1.1;c.dica('Guie o facho',cheia?566:1580,cheia?648:330,{espera:2.6});return tl},
 quadro(c,t,dt){const b=c.b,u=c.f.u,k=medida.cobre,l=c.f.naTela(LX,LY,PROF),X=960+(l.x-960)*k,Y=c.oy+(l.y-c.oy)*k;b.t0??=t;
  /* mouse mexeu: a luz vai atrás dele. Parou por três segundos: volta ao pêndulo */
  const an=Math.hypot(dedo.x-b.mx,dedo.y-b.my);if(dedo.dentro&&an>1.5){b.tm=t;b.mx=dedo.x;b.my=dedo.y;b.and+=Math.min(an,60);if(b.and>520&&t-b.t0>2)c.usou()}
  if(!calmo.matches||dedo.dentro&&t-b.tm<3){const vivo=dedo.dentro&&t-b.tm<3&&t-b.t0>.9,dx=dedo.x-X,dy=dedo.y-Y,longe=Math.hypot(dx,dy)>70;
   const alvo=vivo&&longe?Math.atan2(dy,dx):vivo?b.a:Math.PI+MEIO+VAI*Math.cos((t-b.t0)/CICLO*6.2832),w=vivo?8.5:mix(2.2,14,b.m);b.m=vivo?0:Math.min(1,b.m+dt/5);
   if(calmo.matches)b.a=alvo;else{const m=Math.max(1,Math.ceil(dt*120)),h=dt/m;for(let i=0;i<m;i++){b.v+=(w*w*volta(alvo-b.a)-2*.92*w*b.v)*h;b.v=lim(b.v,-7,7);b.a+=b.v*h}}}
  const cs=Math.cos(b.a),sn=Math.sin(b.a);u.luz[0]=l.x/1920+cs*.36/1.7778;u.luz[1]=l.y/1080+sn*.36;u.luz[2]=.8*b.f;
  /* palavras: acendem dentro do facho e esfriam depois */
  for(const p of c.pal){const x=(p.x-X)/k/1080,y=(p.y-Y)/k/1080,r=x*cs+y*sn,e=Math.abs(x*sn-y*cs)/(BOCA+ABRE*Math.max(r,0)),z=r>0?(1-passo(.55,1.5,e))*b.f:0;p.q=Math.max(z,p.q*Math.exp(-dt*(p.brasa?.85:4)));
   const n=Math.round(p.q*32)/32;if(n===p.luz)continue;p.luz=n;p.e.style.color=p.brasa?(n<.55?cor(p.frio,BRASA,n/.55):cor(BRASA,BRANCO,(n-.55)/.45)):cor(p.frio,BRANCO,n);if(p.brasa)p.e.style.textShadow=n>.04?`0 0 ${(6+16*n).toFixed(0)}px rgba(255,188,96,${(.75*n).toFixed(2)})`:'none'}
  if(!window.motor.pula)c.acende?.(l.x,l.y,b.a,calmo.matches?7:t,b.f)}
});
