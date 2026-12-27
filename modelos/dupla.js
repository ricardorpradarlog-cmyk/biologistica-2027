/* dupla.js: a carga de mão em mão, em 3D. No hemocentro a biomédica libera e o motorista da Biologística carrega a Fiorino; em cada destino ele tira a carga do carro e entrega a quem recebe.
   A linha do tempo (rota.js) só mexe em números: de cada pessoa, x (px do palco), z (m), ang, mao, curva, cabeca, vis e cx (qual caixa segura);
   de cada caixa, vis, de, para e t (de quem sai, para quem vai e quanto do caminho) e em (a caixa sobre a qual vai empilhada). Aqui eles viram as pessoas e as caixas. */
import * as T from 'three';
import {Pessoa,abre,le,caixa,PX,CHAO,Y0,Y1} from './gente.js';
import BIO from './gente-bio.js';
import LAB from './gente-lab.js';
import HEM from './gente-hem.js';
import HOS from './gente-hos.js';
const {min,max,sin,cos,PI}=Math,LONGE=13,OLHO=1.2,mix=(a,b,t)=>a+(b-a)*t,IMG=n=>new URL('../img/'+n,import.meta.url).href;
/* sigla, faixa de temperatura, cor, tamanho */
export const CARGAS=[['UN 3373','amostras','#8e0f1c',.8],...[0,1].flatMap(()=>[['CH','1 a 10 °C','#8e0f1c',.75],['CP','20 a 24 °C','#8a6212',.75],['PFC','congelado','#1f6c9c',.75]])];
/* quem recebe: arquivo, textura e se a terceira textura é recortada (cabelo) */
const GENTE={bio:[BIO,1],lab:[LAB,1],hem:[HEM,1],hos:[HOS,0]},ALTURA=.33;
const etiqueta=([sigla,faixa,cor])=>g=>{g.fillStyle='#FBF8F1';g.fillRect(0,0,256,160);g.textAlign='center';g.textBaseline='middle';g.fillStyle=cor;g.font=`800 ${sigla.length>4?54:78}px Mona,Arial`;g.fillText(sigla,128,62);g.fillStyle='#4A3A3D';g.font='700 32px Mona,Arial';g.fillText(faixa,128,124)};

export async function monta(tela,{medida,teto=2}){
 const J=abre(),R=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:true});R.setClearColor(0,0);R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.SRGBColorSpace;
 const cena=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,40);cam.position.set(0,OLHO,LONGE);
 const sol=new T.DirectionalLight(0xfff1de,2.1),tras=new T.DirectionalLight(0xffc98c,1.5);sol.position.set(-2.4,4.2,6);tras.position.set(-3,2.6,-4);cena.add(new T.HemisphereLight(0xfff0dc,0x6a3a3c,1.55),sol,tras);
 const carrega=async(n,mais)=>{const i=new Image();i.src=IMG(n+'.webp');await i.decode().catch(()=>0);const x=new T.Texture(i);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;x.needsUpdate=true;return new T.MeshStandardMaterial({map:x,roughness:.82,metalness:0,...mais})};
 const gente={mot:new Pessoa(J.gente.log,J.mov,await Promise.all([carrega('g-log1'),carrega('g-log2')]))};
 await Promise.all(Object.entries(GENTE).map(async([n,[arq,recorte]])=>{const m=await Promise.all([carrega(`g-${n}1`),carrega(`g-${n}2`),carrega(`g-${n}3`,recorte?{alphaTest:.4,side:T.DoubleSide}:{side:T.DoubleSide})]),p=gente[n]=new Pessoa(le(arq).gente[n],J.mov,m);p.recorte=recorte?m[2]:null}));
 const caixas=CARGAS.map(k=>{const m=caixa(0xc40f1a,0xf6f3ee,0xd9d4cc,etiqueta(k)),e=k[3];m.scale.setScalar(e);m.visible=false;cena.add(m);return{x:0,y:1,z:0,larg:.56*e,pega:.17*e,alto:ALTURA*e,m}});
 const sc=document.createElement('canvas');sc.width=sc.height=64;const sg=sc.getContext('2d'),gr=sg.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(12,1,5,.75)');gr.addColorStop(.5,'rgba(12,1,5,.38)');gr.addColorStop(1,'rgba(12,1,5,0)');sg.fillStyle=gr;sg.fillRect(0,0,64,64);const st=new T.CanvasTexture(sc);
 for(const p of Object.values(gente)){const s=p.sombra=new T.Mesh(new T.PlaneGeometry(1,.62),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}));s.rotation.x=-PI/2;s.position.y=.004;s.renderOrder=-1;cena.add(s,p.raiz)}
 let esc=1,alt=1,relogio=0;
 /* a tela cobre o palco de ponta a ponta, só na faixa das pessoas; chao = linha dos pés em px do palco; s = tamanho (1 = 91,3 px por metro) */
 function mede(chao,s,zoom=1){esc=s;const W=1920*s,H=(Y1-Y0)*s;alt=chao-(CHAO-Y0)*s;Object.assign(tela.style,{left:(960-W/2)+'px',top:alt+'px',width:W+'px',height:H+'px'});
  R.setPixelRatio(min(min(devicePixelRatio||1,teto)*medida.s*s*zoom,3));R.setSize(1920,Y1-Y0,false);
  const k=1/LONGE/PX,l=-960*k,r=960*k,t=((CHAO-Y0)/PX-OLHO)/LONGE,b=((CHAO-Y1)/PX-OLHO)/LONGE;cam.projectionMatrix.makePerspective(l,r,t,b,1,40);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
 const metro=x=>(x-960)/(PX*esc);
 /* onde a caixa fica: nas mãos de alguém (um palmo à frente), dentro do baú ou no chão ao lado da porta ('c<x>|<andar>') */
 function lugar(onde,E,k){if(onde==='van')return{x:metro(E.bau),y:.66,z:-.12,ry:0};if(onde[0]==='c'){const[x,n]=onde.slice(1).split('|').map(Number);return{x:metro(x),y:n*caixas[k].alto,z:.04,ry:0}}const p=E[onde],a=p.ang;return{x:metro(p.x)+sin(a)*.31,y:.93-p.curva*.34,z:p.z+cos(a)*.31,ry:a-PI/2}}
 return{mede,
  quadro(E,dt){relogio+=dt;dt=max(dt,.001);
   caixas.forEach((c,i)=>{const k=E.caixas[i],ve=k.vis>.01;c.m.visible=ve;
    /* empilhada em outra: vai junto */
    const g=k.em>=0?E.caixas[k.em]:k,a=lugar(g.de,E,i),b=lugar(g.para,E,i),t=g.t;c.x=mix(a.x,b.x,t);c.y=mix(a.y,b.y,t)+(k.em>=0?caixas[k.em].alto:0);c.z=mix(a.z,b.z,t);c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=mix(a.ry,b.ry,t);
    if(ve)c.m.traverse(o=>{if(!o.material)return;const f=k.vis<.995;if(o.material.transparent!==f){o.material.transparent=f;o.material.needsUpdate=true}o.material.opacity=min(1,k.vis)})});
   for(const n in gente){const p=gente[n],q=E[n],ve=q.vis>.01;p.raiz.visible=p.sombra.visible=ve;if(!ve){p.vis=0;p.px=metro(q.x);p.pz=q.z;p.anda=0;continue}
    Object.assign(p,{x:metro(q.x),z:q.z,ang:q.ang,mao:q.mao,curva:q.curva,cabeca:q.cabeca,vis:q.vis,caixa:caixas[q.cx]||null});p.pose(dt,relogio);p.sombra.position.set(p.x,.004,p.z);
    const f=q.vis<.995;for(const m of p.malha.material){if(m.transparent!==f){m.transparent=f;m.needsUpdate=true}m.opacity=min(1,q.vis)}if(p.recorte)p.recorte.alphaTest=.4*min(1,q.vis);p.sombra.material.opacity=min(1,q.vis)}
   R.render(cena,cam)},
  descarta(){cena.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){m.map?.dispose();m.dispose()}});R.dispose();R.forceContextLoss()}}}
