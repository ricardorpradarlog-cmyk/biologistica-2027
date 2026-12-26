/* hemocentros: a bolsa balança. Arraste e solte: pêndulo com massa, o líquido procura o nível e a luz de trás bate junto com o bioritmo da linha. */
import {cena,G,medida,lim,calmo} from '../motor.js';
import {Foto} from '../foto.js';
const PX=1287,PY=76,PROF=.62;                       // ponto de giro na foto (px) e profundidade da bolsa
const NX=.6701,NY=240,MEIA=186.5;                   // superfície do sangue: centro (0 a 1), altura e meia largura (px)
/* três faixas empilhadas [altura, alcance, peso]: a linha do sangue inclina reta e a solda da bolsa não entorta */
const FAIXAS=[[203.5,31.5,.449],[270.8,66.1,1.011],[167,22,-.131]];
const W0=2.7,ATR=.62,MAX=.15,SOBRA=.055;            // pêndulo: velocidade própria (rad/s), atrito, ângulo livre e folga elástica
const WL=8,AL=.2,EMP=1.15;                          // líquido: velocidade própria, amortecimento e quanto a arrancada empurra
const toque=(x,a,b)=>Math.exp(-(((x-a)/b)**2)),elastico=x=>{const m=Math.abs(x);return m<=MAX?x:Math.sign(x)*(MAX+SOBRA*(1-Math.exp(-(m-MAX)/SOBRA)))};
cena({id:'hemocentros',nome:'Hemocentros',
 fundo:`<div class="veu"></div><div class="base"></div><button class="bolsa" type="button" aria-label="Balançar a bolsa de sangue"></button>`,
 html:`<h2 class="a" style="left:72px;top:96px;width:1060px;font-size:112px">A doação<br>não se repete.</h2>
  <p class="a ap" style="left:76px;top:356px;width:790px;font-size:34px">Sangue, hemocomponentes e hemoderivados, cada um na sua faixa de temperatura.</p>
  <p class="a ap" style="left:76px;top:540px;width:780px;font-size:30px;color:var(--LU2)"><b>Condição definida por volume.</b> O que sai da faixa vira ocorrência para a Qualidade.</p>
  <div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/l1b.webp" alt="Logo Fundação Hemominas" style="left:84px;top:18px;width:162px;height:114px">
    <img class="a" src="img/l2.webp" alt="Logo Grupo Pulsa" style="left:370px;top:36px;width:169px;height:77px">
    <img class="a" src="img/l3.webp" alt="Logo Hemope" style="left:647px;top:41px;width:193px;height:68px">
    <img class="a" src="img/l4.webp" alt="Logo Hemoba" style="left:943px;top:38px;width:179px;height:73px">
    <img class="a" src="img/l5.webp" alt="Logo Grupo GSH, especialista em hemoterapia" style="left:1230px;top:40px;width:185px;height:70px">
    <img class="a" src="img/l6.webp" alt="Logo EMSERH, Empresa Maranhense de Serviços Hospitalares" style="left:1508px;top:44px;width:207px;height:63px"></div></div>`,
 css:`.veu,.base{position:absolute;pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
  .veu{left:0;top:0;width:1200px;height:1080px;background:linear-gradient(90deg,rgba(46,7,17,.82),rgba(46,7,17,0))}
  .base{left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.92) 60%)}
  .bolsa{position:absolute;left:1062px;top:60px;width:450px;height:706px;transform-origin:${PX-1062}px ${PY-60}px}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}`,
 monta(c){
  c.f=new Foto(c,{img:'img/sangue.webp',alt:'Bolsa de sangue iluminada sobre as nuvens',forca:30,foco:.35,agua:[.86,.0014,60,.6],bal:[PX/1920,PY/1080,.34,.70],liq:[...FAIXAS,[NY,52,0]].map(([y,s])=>({x:NX,y:y/1080,w:MEIA/1920,s:s/1080,tilt:0,onda:0})),luz:[NX,.425,0,.40],luzC:[1,.72,.42]});
  /* a: ângulo da bolsa; v: velocidade; e: quanto o nível foge da horizontal; on: marola; luz: força da batida; ja: tempo desde o gesto */
  c.b={};c.hit=c.$('.bolsa');c.oy=70;
  const pino=()=>{const p=c.f.naTela(PX,PY,PROF),k=medida.cobre;return{x:960+(p.x-960)*k,y:c.oy+(p.y-c.oy)*k}},ang=d=>{const p=pino();return Math.atan2(p.x-d.x,Math.max(60,d.y-p.y))};
  c.arrasta(c.hit,{eixo:'xy',inicio(d){const b=c.b;b.mao=true;b.pega=ang(d)-b.a;b.alvo=b.a},move(d){c.b.alvo=elastico(ang(d)-c.b.pega)},
   solta(d){const b=c.b,p=pino(),x=d.x-p.x,y=Math.max(60,d.y-p.y),r=Math.max(170,Math.hypot(x,y));b.mao=false;b.foi=d.andou>=6;if(!b.foi)return;
    const fim=Math.sqrt(Math.max(0,(MAX+SOBRA)**2-b.a*b.a))*W0;b.v=lim(((d.vy||0)*x-(d.vx||0)*y)/(r*r),-fim,fim);b.luz=Math.max(b.luz,lim(.35+Math.hypot(b.a,b.v/W0)*4.6,0,1));b.ja=0}});
  /* toque curto ou teclado: um empurrão para o lado oposto ao do toque */
  c.on(c.hit,'click',e=>{const b=c.b;if(b.foi){b.foi=false;return}const lado=e.detail&&e.clientX?Math.sign(e.clientX-medida.ox-pino().x*medida.s)||1:(b.a>0?-1:1);b.v=lim(b.v+lado*.42,-.5,.5);b.luz=1;b.ja=0;c.usou()});
 },
 /* em tela larga a foto cresce a partir do alto, e a bolsa não perde a alça; em tela alta cresce do centro, para cobrir tudo */
 mede(c){c.oy=medida.sy>1?540:70;c.fundo.style.transformOrigin=`50% ${c.oy}px`},
 entra(c,{dir}){Object.assign(c.b,{a:-.05*dir,v:.5*dir,e:0,ev:0,on:0,luz:.75,ja:9,mao:false,foi:false,alvo:0});if(calmo.matches)Object.assign(c.b,{a:0,v:0});
  const cheia=medida.cobre>1.1;c.dica('Arraste a bolsa',cheia?566:1592,cheia?648:392,{espera:2.2});
  return G.timeline().add(c.titulo('h2'),0).add(c.chega('.ap',{y:26,passo:.11}),.16).add(c.chega('.clientes',{y:34,dur:.85}),.34)},
 quadro(c,t,dt){const b=c.b,u=c.f.u,parado=calmo.matches,n=Math.max(1,Math.ceil(dt*180)),h=dt/n;let vAnt=b.v;
  if(b.mao){const a=b.alvo,v=(a-b.a)/dt;b.a=a;b.v+=(v-b.v)*Math.min(1,dt*30)}
  else{const vento=parado?0:.055*Math.sin(t*.83)+.04*Math.sin(t*1.71+2),at=parado?13:ATR,w2=parado?42:W0*W0;for(let i=0;i<n;i++){b.v+=(-w2*Math.sin(b.a)-at*b.v+vento)*h;b.a+=b.v*h}}
  /* o nível: fica na horizontal e só escapa quando a bolsa arranca ou freia */
  const ac=lim((b.v-vAnt)/dt,-34,34);for(let i=0;i<n;i++){b.ev+=(-WL*WL*b.e-2*AL*WL*b.ev+EMP*ac)*h;b.e+=b.ev*h}
  const quer=parado?0:lim(Math.abs(b.ev)*.011+Math.abs(b.v)*.004,0,.0075);b.on+=(quer-b.on)*(1-Math.exp(-dt*(quer>b.on?9:1.15)));
  /* a luz de trás: dois toques no mesmo compasso da linha do rodapé */
  b.ja+=dt;b.luz*=Math.exp(-dt*.3);const k=(t%2.3)/2.3,bate=parado?0:toque(k,.62,.045)+.6*toque(k,.74,.05),agora=parado?0:toque(b.ja,.12,.09)+.6*toque(b.ja,.42,.1);
  u.luz[2]=.1+(b.mao?.25:0)+bate*(.2+.95*b.luz)+agora*1.1*b.luz;
  u.balA=b.a;const T=lim(Math.tan(b.a+lim(b.e,-.12,.12)),-.225,.225)*MEIA/1080;for(let i=0;i<3;i++)u.liq[i].tilt=T*FAIXAS[i][2];u.liq[3].onda=b.on;c.hit.style.transform=`rotate(${b.a.toFixed(4)}rad)`}
});
