/* caixa.js: caixa UN 3373 em 3D. Modelagem, materiais, luz e roteiro são os da página original (textos do laudo 092/24/B).
   O modelo não conhece a página: recebe o elemento onde montar e obedece à cena. Coordenadas em px do palco (1920x1080). */
import {borra} from '../borra.js';
import * as THREE from 'three';
import {Reflector} from '../lib/Reflector.js';
const {sin,cos,PI,min,max,abs,hypot,sign,pow}=Math,rad=g=>g*PI/180,IMG=n=>new URL('../img/'+n,import.meta.url).href;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>min(b,max(a,v));
const suave=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
const V2=(x,y)=>new THREE.Vector2(x,y),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
/* medida: {s,sx,sy} do palco; calmo: movimento reduzido; respira: devolve a vez ao navegador entre as partes pesadas */
export async function monta(el,{medida,calmo,respira=()=>new Promise(r=>requestAnimationFrame(()=>r()))}){
const doc=el.ownerDocument,tela=doc.createElement('canvas');tela.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block';
const R=new THREE.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,1,90);cam.layers.enable(1);
cena.fog=new THREE.Fog(0x2a0610,19,40);

/* ---------- texturas ---------- */
const tex=(w,h,f,cor=0)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(cor)t.colorSpace=THREE.SRGBColorSpace;return t};
const repete=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
let sm=11;const alea=()=>(sm=(sm*16807)%2147483647)/2147483647;
const kraft=tex(1024,1024,(g,w,h)=>{g.fillStyle='#b98f63';g.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=16){g.fillStyle=`rgba(90,55,25,${.016+.01*sin(i*3)})`;g.fillRect(i,0,8,h)}
 for(let i=0;i<9000;i++){const l=alea()*16+3,a=alea()*PI;g.strokeStyle=alea()>.55?`rgba(255,226,180,${alea()*.12})`:`rgba(70,38,12,${alea()*.14})`;g.lineWidth=.6+alea()*.9;g.beginPath();const x=alea()*w,y=alea()*h;g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l);g.stroke()}
 for(let i=0;i<60;i++){const x=alea()*w,y=alea()*h,r=60+alea()*160,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,alea()>.5?'rgba(255,225,180,.05)':'rgba(70,40,15,.06)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}},1);
const onda=repete(tex(64,32,(g,w,h)=>{g.fillStyle='#4a3018';g.fillRect(0,0,w,h);g.strokeStyle='#d7ad7c';g.lineWidth=5;g.beginPath();for(let x=-4;x<=w+4;x++)g[x<-3?'moveTo':'lineTo'](x,h/2+sin(x/w*PI*2)*9);g.stroke();g.fillStyle='#cfa273';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5)},1),1,1);
await respira();
const perola=repete(tex(512,512,(g,w,h)=>{const n=22,c=w/n,P=[];for(let k=0;k<n*n;k++)P.push([alea(),alea(),.82+alea()*.18]);const d=g.createImageData(w,h),o=d.data;   // pérolas do isopor: células vizinhas com sulco fino
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const cx=Math.floor(x/c),cy=Math.floor(y/c);let a=9,b=9,t=1;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const q=P[(cy+v+n)%n*n+(cx+u+n)%n],e=hypot(cx+u+.15+q[0]*.7-x/c,cy+v+.15+q[1]*.7-y/c);if(e<a){b=a;a=e;t=q[2]}else if(e<b)b=e}
  const s=clamp((b-a)/.34,0,1),z=255*t*(.32+.68*(1-(1-s)*(1-s))),k=(y*w+x)*4;o[k]=o[k+1]=o[k+2]=z;o[k+3]=255}g.putImageData(d,0,0)}),1.15,1.15);
await respira();
const colcha=repete(tex(256,256,(g,w,h)=>{g.fillStyle='#bbb';g.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const q=g.createRadialGradient(i*64+32,j*64+32,3,i*64+32,j*64+32,38);q.addColorStop(0,'#fff');q.addColorStop(1,'#666');g.fillStyle=q;g.fillRect(i*64+1,j*64+1,62,62)}}),2,1.4);
const nevoa=tex(128,128,(g,w,h)=>{for(let i=0;i<26;i++){const x=64+(alea()-.5)*56,y=64+(alea()-.5)*56,r=14+alea()*26,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.13)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}
 g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(64,64,10,64,64,63);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const logo=new Image(),impr=new Image();logo.src=IMG('logo_3d.png');impr.src=IMG('saco.webp');await Promise.all([logo.decode().catch(()=>0),impr.decode().catch(()=>0),doc.fonts.load('700 40px Mona','Ã'),doc.fonts.load('400 40px Mona','Ã')]);
await respira();

/* ---------- luz de estúdio ---------- */
{const s=new THREE.Scene(),cx=(w,h,x,y,z,c,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(f),side:2}));m.position.set(x,y,z);m.lookAt(0,1.5,0);s.add(m)};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:0x34131a,side:1})));
 cx(4.5,11,-9,4,5,'#fff3e2',7);cx(1.4,12,9.5,4,2,'#ffc98d',8);cx(10,7,0,12,2,'#fff',3);cx(2,9,6,3,-9,'#ff8f73',3);cx(16,4,0,-5,9,'#6b2430',1.4);
 const g=new THREE.PMREMGenerator(R);cena.environment=g.fromScene(s,.03).texture;cena.environmentIntensity=.86;g.dispose()}
const chave=new THREE.DirectionalLight('#fff0dc',2.5);chave.castShadow=true;
Object.assign(chave.shadow.camera,{left:-7,right:7,top:7.5,bottom:-7.5,near:2,far:36});chave.shadow.mapSize.set(2048,2048);chave.shadow.bias=-.0006;chave.shadow.normalBias=.03;chave.shadow.radius=6;
const contra=new THREE.DirectionalLight('#ffb08a',1);cena.add(chave,chave.target,contra,contra.target);

/* ---------- materiais ---------- */
const F=(c,r,m=0,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
const papel=F('#fff',.92,0,{map:kraft,bumpMap:kraft,bumpScale:.35}),borda=u=>{const t=onda.clone();t.repeat.set(u,1);t.needsUpdate=true;return F('#fff',.95,0,{map:t})},
 eps=F('#f4f2ec',.8,0,{bumpMap:perola,bumpScale:.8}),
 plastico=F('#eef3f8',.16,0,{transparent:true,opacity:.15,clearcoat:1,clearcoatRoughness:.1,depthWrite:false,side:2,envMapIntensity:1.5}),
 zipM=F('#ffffff',.2,0,{transparent:true,opacity:.62,clearcoat:1,clearcoatRoughness:.08,depthWrite:false,side:2}),
 durex=F('#fff6e6',.12,0,{transparent:true,opacity:.24,clearcoat:1,clearcoatRoughness:.05,depthWrite:false}),
 algodao=F('#fbfaf6',.96,0,{bumpMap:colcha,bumpScale:3}),
 vidro=F('#f2f8ff',.07,0,{transparent:true,opacity:.24,clearcoat:1,clearcoatRoughness:.04,depthWrite:false,envMapIntensity:1.5});
await respira();

/* ---------- geometria ---------- */
plastico.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
 float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.7);gl_FragColor.a=clamp(opacity+fr*.55+max(0.,max(gl_FragColor.r,gl_FragColor.b)-.25)*.55,0.,.92);`)};
const raio=pts=>{const o=[];pts=pts.filter((p,i)=>!i||hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>1e-4);pts.forEach((p,i)=>{const r=p[2]||0,a=pts[i-1],b=pts[i+1];if(!r||!a||!b)return o.push([p[0],p[1]]);
 const la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]),d=min(r,la*.49,lb*.49),A=[p[0]+(a[0]-p[0])/la*d,p[1]+(a[1]-p[1])/la*d],B=[p[0]+(b[0]-p[0])/lb*d,p[1]+(b[1]-p[1])/lb*d];
 for(let k=0;k<=6;k++){const t=k/6,q=1-t;o.push([q*q*A[0]+2*q*t*p[0]+t*t*B[0],q*q*A[1]+2*q*t*p[1]+t*t*B[1]])}});return o};
/* varre um perfil [recuo, altura] em volta de um retângulo de cantos redondos: serve para caixa oca e tampa */
function moldura(w,d,r,perfil){const P=raio(perfil),n=7,M=(n+1)*4+1,pos=[],nor=[],uv=[],ix=[];let v=0;
 P.forEach((p,j)=>{const a=P[max(0,j-1)],b=P[min(P.length-1,j+1)],dr=-(b[0]-a[0]),dy=b[1]-a[1],l=hypot(dr,dy)||1,no=dy/l,ny=-dr/l;if(j)v+=hypot(p[0]-P[j-1][0],p[1]-P[j-1][1]);
  const X=max(0,w/2-p[0]),Z=max(0,d/2-p[0]),q=max(0,min(r-p[0],X,Z));let u=0,ux=0,uz=0;
  for(let i=0;i<M;i++){const c=Math.floor(i/(n+1))%4,e=(i%(n+1))/n,g=(c+(i===M-1?0:e))*PI/2,cx=[1,-1,-1,1][c]*(X-q),cz=[1,1,-1,-1][c]*(Z-q),x=cx+q*cos(g),z=cz+q*sin(g);if(i)u+=hypot(x-ux,z-uz);ux=x;uz=z;
   pos.push(x,p[1],z);nor.push(cos(g)*no,ny,sin(g)*no);abs(ny)>.7?uv.push(x,z):uv.push(u,v)}});
 for(let j=0;j<P.length-1;j++)for(let i=0;i<M-1;i++){const a=j*M+i,b=a+1,c=a+M,e=c+1;ix.push(a,c,b,b,c,e)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
const soma=(g,m,passo)=>{m.castShadow=m.receiveShadow=true;m.userData.passo=passo;g.add(m);return m};
const ponto=(g,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);return o};
const adesivo=(g,w,h,t,x,y,z,ry,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),F('#fff',.7,0,{map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,...o}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;m.userData.passo=1;g.add(m);return m};
const marca={},LX=4.1,LY=3.5,LZ=2.49,E=.045;                               // 410 x 350 x 249 mm

/* impressão da caixa */
const frente=tex(2050,1750,(g,w,h)=>{g.clearRect(0,0,w,h);if(logo.width){g.globalAlpha=.95;g.drawImage(logo,610,150,940,940*logo.height/logo.width);g.globalAlpha=1}
 g.fillStyle='#2a1a10';g.font='800 92px Mona,Arial';g.fillText('SUBSTÂNCIA',150,1330);g.fillText('BIOLÓGICA,',150,1430);g.fillText('CATEGORIA B',150,1530);
 g.save();g.translate(1420,1060);g.rotate(PI/4);g.fillStyle='#fdfbf5';g.fillRect(-350,-350,700,700);g.strokeStyle='#17110c';g.lineWidth=20;g.strokeRect(-318,-318,636,636);g.restore();
 g.fillStyle='#17110c';g.textAlign='center';g.font='800 156px Arial,sans-serif';g.fillText('UN 3373',1420,1114)},1);
/* a mesma frente, na versão congelada: classe 9 (UN 1845, gelo seco) ao lado do UN 3373 */
const frenteSeco=tex(2050,1750,(g,w,h)=>{g.clearRect(0,0,w,h);if(logo.width){g.globalAlpha=.95;g.drawImage(logo,610,110,830,830*logo.height/logo.width);g.globalAlpha=1}
 const losango=(x,y,f)=>{g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle='#fdfbf5';g.fillRect(-270,-270,540,540);g.strokeStyle='#17110c';g.lineWidth=14;g.strokeRect(-246,-246,492,492);g.restore();f?.()};
 losango(500,940,()=>{g.save();g.beginPath();g.moveTo(500,582);g.lineTo(858,940);g.lineTo(142,940);g.clip();g.fillStyle='#17110c';for(let i=-3;i<=3;i++)g.fillRect(500+i*86-22,560,44,372);g.restore();g.fillStyle='#17110c';g.textAlign='center';g.font='800 170px Arial,sans-serif';g.fillText('9',500,1190);g.fillRect(452,1212,96,17)});
 losango(1530,940,()=>{g.fillStyle='#17110c';g.textAlign='center';g.font='800 124px Arial,sans-serif';g.fillText('UN 3373',1530,984)});
 g.fillStyle='#fdfbf5';g.fillRect(150,1370,700,320);g.textAlign='center';g.fillStyle='#17110c';g.font='800 132px Arial,sans-serif';g.fillText('UN 1845',500,1492);g.font='800 88px Arial,sans-serif';g.fillText('GELO SECO',500,1584);g.fillText('PESO LÍQ. 8 kg',500,1668);
 g.fillStyle='#2a1a10';g.font='800 72px Mona,Arial';g.fillText('SUBSTÂNCIA BIOLÓGICA,',1500,1470);g.fillText('CATEGORIA B',1500,1560)},1);
const lado=tex(1245,1750,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=g.strokeStyle='#2a1a10';g.lineWidth=12;g.strokeRect(150,80,470,590);for(const x of[295,475]){g.fillRect(x-21,270,42,270);g.beginPath();g.moveTo(x-72,290);g.lineTo(x,135);g.lineTo(x+72,290);g.fill()}g.fillRect(195,580,380,30);
 g.fillStyle='#fbfaf7';g.fillRect(170,760,905,760);g.fillStyle='#1b1512';g.font='800 50px Mona,Arial';g.fillText('REMETENTE',220,850);g.fillText('DESTINATÁRIO',220,1100);g.fillText('TELEFONE 24 HORAS',220,1390);
 g.fillStyle='#b9b2aa';for(const[y,l]of[[890,420],[930,330],[970,380],[1140,440],[1180,300],[1220,390],[1430,360]])g.fillRect(220,y,l,17);
 g.fillStyle='#1b1512';let x=760;while(x<1020){const b=4+alea()*13;g.fillRect(x,860,b,300);x+=b+4+alea()*11}},1);
/* papelão */
const caixa=new THREE.Group();cena.add(caixa);
const abas=[];
function papelao(g,face=frente){const pl=(w,h,d,x,y,z,pai=g)=>{const a=borda(w/.1),b=borda(h/.1),c=borda(d/.1);return soma(pai,Object.assign(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),h<.1?[borda(d/.1),borda(d/.1),papel,papel,a,a]:w<.1?[papel,papel,c,c,b,b]:[b,b,a,a,papel,papel]),{}),1).position.set(x,y,z)};
 pl(LX,LY,E,0,LY/2,LZ/2-E/2);pl(LX,LY,E,0,LY/2,-LZ/2+E/2);pl(E,LY,LZ-2*E,LX/2-E/2,LY/2,0);pl(E,LY,LZ-2*E,-LX/2+E/2,LY/2,0);pl(LX-.02,E,LZ-.02,0,E/2+.004,0);
 const l=[];for(const[eixo,s]of[['x',1],['x',-1],['z',1],['z',-1]]){const b=new THREE.Group(),lg=eixo==='x';lg?b.position.set(0,LY+E*1.5,s*(LZ/2-E/2)):b.position.set(s*(LX/2-E/2),LY+E*.5,0);g.add(b);
  const w=lg?LX-.01:LZ/2-.012,d=lg?LZ/2-.012:LZ-2*E-.03,a=borda(w/.1),c=borda(d/.1),m=new THREE.Mesh(new THREE.BoxGeometry(w,E,d),[c,c,papel,papel,a,a]);lg?m.position.z=-s*d/2:m.position.x=-s*w/2;soma(b,m,1);l.push({b,lg,s})}
 adesivo(g,LX,LY,face,0,LY/2,LZ/2+.004,0);adesivo(g,LZ,LY,lado,LX/2+.004,LY/2,0,PI/2);
 const t=new THREE.Group();g.add(t);const f=(w,h,x,y,z,rx,rz)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),durex);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.renderOrder=3;t.add(m)};
 f(LX+.02,.52,0,LY+E*2+.008,0,-PI/2,0);const q=new THREE.Mesh(new THREE.PlaneGeometry(.52,.7),durex);q.position.set(LX/2+.012,LY+E*2-.34,0);q.rotation.y=PI/2;q.renderOrder=3;t.add(q);const q2=q.clone();q2.position.x*=-1;q2.rotation.y=-PI/2;t.add(q2);
 return{l,t}}
const pc=papelao(caixa);abas.push(...pc.l);const lacre=pc.t;lacre.traverse(o=>{if(o.isMesh)o.material=durex});
const duMat=durex.clone();lacre.traverse(o=>{if(o.isMesh)o.material=duMat});
marca.losango=ponto(caixa,1.52,1.38,LZ/2+.02);marca.papelao=ponto(caixa,LX/2+.01,.3,-.55);marca.queda=ponto(caixa,LX/2+.01,1.2,.3);
/* bolsa de documentos sobre a tampa: leva a declaração de conteúdo dobrada */
const bolsa=adesivo(caixa,2.05,1.42,tex(1230,852,(g,w,h)=>{g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.roundRect(6,6,w-12,h-12,26);g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=9;g.stroke();g.fillStyle='#BE1E2D';g.beginPath();g.roundRect(6,6,w-12,120,[26,26,0,0]);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='800 66px Mona,Arial';g.fillText('DOCUMENTOS',w/2,90);
 g.fillStyle='#fffdf8';g.fillRect(56,158,w-112,h-206);if(logo.width)g.drawImage(logo,96,190,300,300*logo.height/logo.width);g.fillStyle='#2a1a10';g.textAlign='left';g.font='800 72px Mona,Arial';g.fillText('Declaração',96,400);g.fillText('de conteúdo',96,480);g.fillStyle='#cdbfb0';for(let i=0;i<4;i++)g.fillRect(96,548+i*58,[860,740,900,560][i],20);for(let i=0;i<4;i++)g.fillRect(660,214+i*62,[420,360,430,280][i],20)},1),-.35,LY+E*2+.018,.12,0,{roughness:.32,clearcoat:.9});
bolsa.rotation.set(-PI/2,0,.05);bolsa.renderOrder=4;bolsa.visible=false;marca.bolsa=ponto(caixa,-.35,LY+E*2+.02,.12);
const pilha=[0,1].map(()=>{const g=new THREE.Group();papelao(g);g.visible=false;cena.add(g);return g});marca.pilha=ponto(pilha[1],LX/2+.01,1.9,.3);

await respira();
/* isopor */
const isopor=new THREE.Group(),tampa=new THREE.Group();cena.add(isopor);isopor.add(tampa);
const EX=3.98,EZ=2.37;
soma(isopor,new THREE.Mesh(moldura(EX,EZ,.13,[[EZ/2,0],[0,0,.07],[0,2.83,.045],[.17,2.83,.02],[.17,2.97,.035],[.35,2.97,.045],[.35,.35,.1],[EZ/2,.35]]),eps),2);
soma(tampa,new THREE.Mesh(moldura(EX,EZ,.13,[[EZ/2,-.1],[.38,-.1,.035],[.38,.15,.02],[.15,.15,.02],[.15,0,.02],[0,0,.045],[0,.45,.08],[EZ/2,.45]]),eps),2);tampa.position.y=2.845;
marca.isopor=ponto(isopor,EX/2,1.7,.5);marca.fundo=ponto(isopor,EX/2-.17,2.97,.45);

/* insumo refrigerante (gelo em gel), 12 unidades de 500 ml */
const gelTex=tex(768,540,(g,w,h)=>{g.fillStyle='#e8f4fa';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#2fa3d6');q.addColorStop(.5,'#1583bd');q.addColorStop(1,'#0c6aa3');g.fillStyle=q;g.beginPath();g.roundRect(34,34,w-68,h-68,40);g.fill();
 for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${alea()*.2})`;g.beginPath();g.arc(50+alea()*(w-100),50+alea()*(h-100),1+alea()*5,0,7);g.fill()}
 g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';g.save();g.translate(w/2,205);for(let k=0;k<6;k++){g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-92);g.moveTo(-24,-78);g.lineTo(0,-54);g.lineTo(24,-78);g.moveTo(-17,-46);g.lineTo(0,-30);g.lineTo(17,-46);g.stroke()}g.restore();
 g.fillStyle='#fff';g.textAlign='center';g.font='800 56px Mona,Arial';g.fillText('INSUMO',w/2,364);g.fillText('REFRIGERANTE',w/2,421);g.font='500 38px Mona,Arial';g.fillText('500 ml',w/2,471)},1);
function almofada(w,h,t,nx=30,ny=22){const pos=[],uv=[],ix=[];const f=(a,b)=>{const u=min(1,abs(a)/.93),v=min(1,abs(b)/.9);return t/2*pow(max(0,1-pow(u,4)),.55)*pow(max(0,1-pow(v,4)),.55)*(1+.07*sin(a*6+b*3)*cos(b*5-a*2))+.006};
 for(const s of[1,-1]){const o=pos.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=i/nx*2-1,b=j/ny*2-1;pos.push(a*w/2,b*h/2,s*f(a,b));uv.push(s>0?i/nx:1-i/nx,j/ny)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;s>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const gG=almofada(1.56,1.14,.27),gM=F('#fff',.2,0,{map:gelTex,clearcoat:1,clearcoatRoughness:.12}),gelos=[];
const gelo=(x,y,z,rx,ry,tp)=>{const m=soma(isopor,new THREE.Mesh(gG,gM),3);m.position.set(x,y,z);m.rotation.set(rx,ry,0);gelos.push({m,x,y,z,rx,ry,tp})};
for(const s of[1,-1])for(const x of[-.8,.8])for(const l of[0,1])gelo(x,.97+l*1.17,s*.675,0,s>0?0:PI,l?2:1);   // paredes
for(const x of[-.8,.8]){gelo(x,.5,0,-PI/2,0,0);gelo(x,2.72,0,-PI/2,0,3)}                                       // fundo e topo
marca.gelo=ponto(gelos.find(g=>g.tp===2&&g.x>0&&g.z>0).m,.62,.36,.08);

/* specimen bag: formato, zip e impressão copiados da foto do saco usado na operação */
const BN=96,BL=48,CORPO=.42,LARG=2.4;
const amassa=(x,y,z)=>{const u=x+.33*sin(1.9*y+2.2*z+.7),v=y+.28*sin(2.3*x-1.1*z+1.9);return .021*sin(4.7*u+2.9*v+.6)+.012*sin(8.3*v-5.1*u+2.1+1.4*sin(2.1*u))+.014*(.6-abs(sin(3.7*u-2.6*v+1.1*sin(2.9*v+z*3))))+.005*sin(17*u+9*v)};
/* meia volta do contorno com passo igual, para a impressão não esticar quando o saco muda de forma */
const curvas=new Map(),contorno=(a,b,e,h)=>{const ch=a.toFixed(4)+b.toFixed(4)+e.toFixed(4);let P=curvas.get(ch);if(!P){P=[];let l=0;for(let k=0;k<=56;k++){const g=k/56*PI/2,p=[k===56?0:a*pow(cos(g),e),b*pow(sin(g),e)];if(k)l+=hypot(p[0]-P[k-1][0],p[1]-P[k-1][1]);P.push([...p,l])}curvas.set(ch,P)}
 const m=h>.5,q=(m?1-h:h)*2*P[56][2];let k=1;while(k<56&&P[k][2]<q)k++;const A=P[k-1],B=P[k],u=clamp((q-A[2])/((B[2]-A[2])||1),0,1);return[(m?-1:1)*lerp(A[0],B[0],u),lerp(A[1],B[1],u)]};
/* ponto do filme na altura t (0 fundo, 1 boca) e na coluna i; modo 0 dobrado na caixa, 1 zip fechado, 2 boca aberta */
function filme(t,i,modo,fora=0){const q=max(0,(t-CORPO)/(1-CORPO));let y,a=.79,b=.535,e=.36;
 if(t<=CORPO){y=t/CORPO*.93;const r=suave((.12-y)/.12);a-=.05*r;b-=.05*r}
 else if(!modo){const w=suave(q*1.5);y=.93+q*.62;a-=.03*w;b=lerp(b,.02,w);e=lerp(e,.9,w)}
 else if(modo===1){const w=min(1,q/.84);y=.93+q*1.42;b=lerp(b,.014,w)-.05*sin(w*PI);a=1.2-b*.77;e=lerp(e,.95,suave(w*1.25))}
 else{y=.93+q*1.34;b=lerp(b,.56,q)-.09*sin(q*PI);a=lerp(a,.92,q)-.03*sin(q*PI);e=lerp(e,.8,q)}
 const vira=i>BN/2?-1:1,K=contorno(a,b,e,(i%(BN/2))/(BN/2)||(i===BN/2?1:0));let x=vira*K[0],z=vira*K[1];const c=x/a,s=z/b,m=(modo===1?1-q*.8:1-q*.45),w=m*amassa(x,y,z),v=modo?q*(1-q)*4*(.055*(.62-abs(sin(1.9*x*(1+.5*q)+1.3*y+(s>0?.4:2))))+.022*sin(5.3*x-3.1*y+(s>0?0:1))):0;
 z+=v*(modo===2?s:1)+(modo===1?.045*sin(2.6*x+.4)*suave(q):0);
 return[x+(w+fora)*c,y+.006*sin(17*x)*q,z+w*s+fora*(modo===2||q<.2?s:sign(s||1)*min(1,abs(s)*5))]}
function morfa(linhas,cols,ix,uv,fora=()=>0,fundo=false){const P=[0,1,2].map(m=>{const p=[];linhas.forEach((t,j)=>cols.forEach(i=>p.push(...filme(t,i,m,fora(j)))));if(fundo)p.push(0,.004,0);return new THREE.Float32BufferAttribute(p,3)}),
 N=P.map(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',p);g.setIndex(ix);g.computeVertexNormals();return g.getAttribute('normal')}),g=new THREE.BufferGeometry();
 g.setAttribute('position',P[0]);g.setAttribute('normal',N[0]);g.setIndex(ix);if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.morphAttributes.position=[P[1],P[2]];g.morphAttributes.normal=[N[1],N[2]];return g}
const serie=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i)),malha=(L,C,volta)=>{const o=[];for(let j=0;j<L-1;j++)for(let i=0;i<(volta?C:C-1);i++){const a=j*C+i,b=j*C+(i+1)%C;o.push(a,a+C,b,b,a+C,b+C)}return o};
await respira();
const gSaco=(()=>{const ix=malha(BL+1,BN,true),f=(BL+1)*BN;for(let i=0;i<BN;i++)ix.push(f,i,(i+1)%BN);return morfa(serie(BL+1,j=>j/BL),serie(BN),ix,null,()=>0,true)})();
await respira();
/* a impressão usa os mesmos vértices da frente do filme, um fio para fora */
const gImpr=(()=>{const C=BN/2+1,uv=[],T=serie(BL+1,j=>j/BL);let tot=0;const pc=T.map((t,j)=>{const a=filme(t,BN/4,1),b=filme(j?T[j-1]:0,BN/4,1);return tot+=hypot(a[1]-b[1],a[2]-b[2])});
 T.forEach((t,j)=>{const L=[0];let p=filme(t,0,1);for(let i=1;i<C;i++){const q=filme(t,i,1);L.push(L[i-1]+hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]));p=q}for(let i=0;i<C;i++)uv.push(.5+(L[C-1]/2-L[i])/LARG,pc[j]/tot)});return morfa(T,serie(C),malha(BL+1,C),uv,()=>.007)})();
const gZip=morfa(serie(15,j=>.945+.040*j/14),serie(BN),malha(15,BN,true),null,j=>.006+.017*pow(abs(sin(j/14*PI*2)),.7));
const imprT=tex(1536,1568,(g,w,h)=>{if(impr.width)g.drawImage(impr,0,0,w,h)},1),imprM=F('#fff',.75,0,{envMapIntensity:.55,map:imprT,transparent:true,depthWrite:false,side:0});
const TX=10,TZ=7,PX=.141,PZ=.139,RT=.0615;
const torno=(p,s=20)=>new THREE.LatheGeometry(raio(p).map(q=>V2(q[0],q[1])),s);
const cupula=(r,y0,y1)=>[...Array.from({length:7},(_,i)=>{const a=i/6*PI/2;return[r*sin(a),y0+r*(1-cos(a))]}),[r,y1]];
const gVid=torno([...cupula(RT,0,.74)]),gLiq=torno([...cupula(.052,.012,.44),[0,.44]]),gTam=torno([[0,.69],[.071,.69,.012],[.074,.79,.01],[.066,.86,.018],[0,.86]],18),gEti=new THREE.CylinderGeometry(RT+.0012,RT+.0012,.27,20,1,true);
const barras=tex(256,64,(g,w,h)=>{g.fillStyle='#fdfcf8';g.fillRect(0,0,w,h);g.fillStyle='#1c1613';for(let x=18;x<96;){const b=1+alea()*4;g.fillRect(x,9,b,40);x+=b+1.5+alea()*3}for(let x=150;x<230;){const b=1+alea()*4;g.fillRect(x,9,b,40);x+=b+1.5+alea()*3}},1);
const CORES=['#5a2ba6','#c81f30','#e8b22c','#69b8e2','#2f9e6e'];
function saco(tubos=true,tinta=imprM){const g=new THREE.Group(),n=TX*TZ,t=[new THREE.InstancedMesh(gLiq,F('#fff',.22,0,{clearcoat:.8}),n),new THREE.InstancedMesh(gTam,F('#fff',.42,0,{clearcoat:.35}),n),new THREE.InstancedMesh(gEti,F('#fff',.6,0,{map:barras}),n),new THREE.InstancedMesh(gVid,vidro,n)];
 const m=new THREE.Mesh(gSaco,plastico),im=new THREE.Mesh(gImpr,tinta),zp=new THREE.Mesh(gZip,zipM);for(const q of[m,im,zp]){q.userData.passo=4;q.frustumCulled=false;g.add(q)}
 const a=soma(g,new THREE.Mesh(moldura(1.46,.98,.12,[[.49,0],[0,0,.02],[0,.055,.02],[.49,.055]]),algodao),4);a.position.y=.03;
 const c=soma(g,new THREE.Mesh(new THREE.PlaneGeometry(1.44,.86,24,14),algodao),4);{const p=c.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*sin(p.getX(i)*8)+.010*cos(p.getY(i)*9));c.geometry.computeVertexNormals()}c.material=algodao.clone();c.material.side=2;c.position.set(0,.5,-.5);
 const cl=new THREE.Color();for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){const k=j*TX+i,q=CORES[(i*2+j*3+(alea()*1.35|0))%5];t[1].setColorAt(k,cl.set(q));t[0].setColorAt(k,cl.set(q==='#e8b22c'?'#d39a35':q==='#69b8e2'?'#8c1420':alea()>.18?'#7b0d17':'#c98f3a'))}
 t.forEach((q,i)=>{q.castShadow=i<2;q.receiveShadow=true;q.userData.passo=5;q.frustumCulled=false;if(tubos)g.add(q)});cena.add(g);
 const o=new THREE.Object3D();let ult=-1;
 return{g,t,saco:m,
  forma(est,abre){for(const q of[m,im,zp]){q.morphTargetInfluences[0]=est*(1-abre);q.morphTargetInfluences[1]=est*abre}},ordem(o){t[3].renderOrder=o;m.renderOrder=o+1;im.renderOrder=o+2;zp.renderOrder=o+3},
  poe(s){if(!tubos||abs(s-ult)<1e-4)return;ult=s;const e=lerp(1,1.3,s);for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){const k=j*TX+i,at=clamp(s*1.5-(j/TZ)*.5,0,1),w=suave(at);o.position.set((i-(TX-1)/2)*PX*lerp(1,1.42,w),.095+w*(2.36+(TZ-1-j)*.235),(j-(TZ-1)/2)*PZ*lerp(1,1.5,w));o.rotation.y=(k*1.7)%6.28;o.updateMatrix();for(const q of t)if(q!==t[2])q.setMatrixAt(k,o.matrix);
    o.position.y+=.33;o.updateMatrix();t[2].setMatrixAt(k,o.matrix)}for(const q of t)q.instanceMatrix.needsUpdate=true}}}
await respira();
const SA=saco(),SB=saco();SA.poe(0);SB.poe(0);
marca.zip=ponto(SA.g,1.06,2.24,.03);marca.manta=ponto(SA.g,.7,.1,.3);marca.saco=ponto(SA.g,.76,.75,.2);marca.tubo=ponto(cena,0,0,0);
await respira();

/* segunda caixa da etapa Insumo refrigerante: a versão congelada, com gelo seco. Entra pela direita e fica ao lado da primeira */
const seco=new THREE.Group(),secoIso=new THREE.Group(),secoTampa=new THREE.Group(),blocos=[];seco.visible=false;cena.add(seco);
const abasSeco=[];
{const q=papelao(seco,frenteSeco);q.t.visible=false;abasSeco.push(...q.l);
 seco.add(secoIso);secoIso.position.y=4.16;for(const o of isopor.children)if(o.isMesh&&o.userData.passo===2)soma(secoIso,new THREE.Mesh(o.geometry,eps),2);for(const o of tampa.children)if(o.isMesh)soma(secoTampa,new THREE.Mesh(o.geometry,eps),2);secoIso.add(secoTampa);
 const geada=repete(tex(256,256,(g,w,h)=>{g.fillStyle='#999';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${alea()>.5?'255,255,255':'60,60,60'},${alea()*.3})`;g.beginPath();g.arc(alea()*w,alea()*h,.6+alea()*3.2,0,7);g.fill()}}),1.6,1.6),
  gs=F('#f3f9ff',.62,0,{bumpMap:geada,bumpScale:1.6,emissive:'#9fc4dc',emissiveIntensity:.13,clearcoat:.25,clearcoatRoughness:.6}),n=430,pd=soma(secoIso,new THREE.InstancedMesh(new THREE.CapsuleGeometry(.092,.2,5,12),gs,n),3),o=new THREE.Object3D(),cl=new THREE.Color();
 for(let i=0;i<n;i++){const x=(alea()*2-1)*1.5,z=(alea()*2-1)*.72,m=(1-(x/1.62)**2)*(1-(z/.86)**2);o.position.set(x,2.5+alea()*.24+m*.52*(.55+.45*alea()),z);o.rotation.set(alea()*6.3,alea()*6.3,alea()*6.3);o.scale.setScalar(.82+alea()*.42);o.updateMatrix();pd.setMatrixAt(i,o.matrix);pd.setColorAt(i,cl.setScalar(.86+alea()*.14))}
 soma(secoIso,new THREE.Mesh(new THREE.BoxGeometry(3.2,.3,1.6),gs),3).position.y=2.42;
 const gB=moldura(1.34,.86,.07,[[.43,0],[0,0,.05],[0,.36,.05],[.43,.36]]);for(const l of[-1,1])blocos.push({l,m:soma(secoIso,new THREE.Mesh(gB,gs),3)})}
marca.reciclavel=ponto(isopor,0,0,0);marca.seco=ponto(secoIso,0,0,0);
await respira();
/* rack para 50 criotubos (141 x 92 x 56 mm, 5 x 10), que em alguns casos vai dentro do specimen bag */
const pp=F('#e4f1fb',.14,0,{transparent:true,opacity:.62,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.5,emissive:'#8fb6d4',emissiveIntensity:.12}),ppT=F('#eef7ff',.08,0,{transparent:true,opacity:.26,clearcoat:1,depthWrite:false,side:2,envMapIntensity:1.6}),ppB=F('#ffffff',.3,0,{clearcoat:.6});
const RW=1.41,RD=.92,RX=10,RZ=5,QX=.134,QZ=.168;
function rack(){const g=new THREE.Group(),tb=new THREE.Group(),lid=new THREE.Group(),cx=(w,h,d,x,y,z,m=pp,pai=g)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=m===ppB;q.userData.passo=4;pai.add(q);return q};
 cx(RW,.05,RD,0,.025,0,ppB);for(const s of[1,-1]){cx(RW,.2,.03,0,.15,s*(RD/2-.015));cx(.03,.2,RD-.06,s*(RW/2-.015),.15,0);cx(RW,.014,.022,0,.255,s*(RD/2-.015),ppB);cx(.022,.014,RD-.044,s*(RW/2-.015),.255,0,ppB)}
 for(let i=1;i<RX;i++)cx(.008,.15,RD-.06,(i-RX/2)*QX,.125,0);for(let j=1;j<RZ;j++)cx(RW-.06,.15,.008,0,.125,(j-RZ/2)*QZ);
 lid.position.set(0,.262,-RD/2);g.add(lid);for(const s of[1,-1]){cx(.022,.3,RD,s*(RW/2-.011),.15,RD/2,ppT,lid);cx(RW,.3,.022,0,.15,RD/2+s*(RD/2-.011),ppT,lid)}cx(RW,.018,RD,0,.3,RD/2,ppT,lid);for(const x of[-.42,.42])cx(.2,.05,.05,x,0,.01,ppB,lid);
 const n=RX*RZ,t=[new THREE.InstancedMesh(gLiq,F('#fff',.22,0,{clearcoat:.8}),n),new THREE.InstancedMesh(gTam,F('#fff',.42,0,{clearcoat:.35}),n),new THREE.InstancedMesh(gVid,vidro,n)],cl=new THREE.Color();
 for(let k=0;k<n;k++){const q=CORES[(k%RX+Math.floor(k/RX)*2)%5];t[1].setColorAt(k,cl.set(q));t[0].setColorAt(k,cl.set(alea()>.5?'#c98f3a':'#d9a441'))}
 t.forEach((q,i)=>{q.frustumCulled=false;q.userData.passo=5;q.castShadow=i<2;tb.add(q)});g.add(tb);const o=new THREE.Object3D();let ult=-1;
 return{g,lid,poe(s){if(abs(s-ult)<1e-4)return;ult=s;for(let j=0;j<RZ;j++)for(let i=0;i<RX;i++){const at=suave(s*1.7-((RZ-1-j)/RZ)*.45-(i/RX)*.25);o.position.set((i-(RX-1)/2)*QX,.06+at*(.34+(RZ-1-j)*.075),(j-(RZ-1)/2)*QZ);o.scale.set(.85,.6,.85);o.updateMatrix();for(const q of t)q.setMatrixAt(i+j*RX,o.matrix)}for(const q of t)q.instanceMatrix.needsUpdate=true}}}
/* nos sacos do gelo seco a impressão é mais clara, para o rack aparecer por dentro */
const tintaLeve=imprM.clone();tintaLeve.opacity=.3;const SC=saco(false,tintaLeve),SD=saco(false,tintaLeve),RA=rack(),RB=rack();SC.g.add(RA.g);SD.g.add(RB.g);RA.poe(0);RB.poe(0);RA.g.position.set(0,.34,0);RB.g.position.set(0,.34,0);RA.g.rotation.x=RB.g.rotation.x=.3;SC.g.visible=SD.g.visible=false;
await respira();

/* ---------- chão, fundo, névoa ---------- */
const chao=new Reflector(new THREE.PlaneGeometry(44,44),{textureWidth:1024,textureHeight:1024,multisample:2,clipBias:.003,shader:{name:'chao',
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},f:{value:.24}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float f;varying vec4 u;varying vec3 w;
 void main(){vec2 p=u.xy/u.w;vec4 s=vec4(0.);float n=0.;
 for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j));float g=exp(-dot(o,o)*.14);s+=texture2D(tDiffuse,p+o*vec2(.0017,.0036))*g;n+=g;}
 s/=n;gl_FragColor=vec4(s.rgb/max(s.a,.001),s.a*f*smoothstep(9.5,1.2,length(w.xz)));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}});
chao.rotation.x=-PI/2;chao.material.transparent=true;chao.material.depthWrite=false;chao.renderOrder=-5;cena.add(chao);
const sombra=new THREE.Mesh(new THREE.PlaneGeometry(44,44),new THREE.ShadowMaterial({color:'#0c0104',opacity:.55,depthWrite:false}));sombra.rotation.x=-PI/2;sombra.position.y=.004;sombra.receiveShadow=true;sombra.renderOrder=-4;sombra.layers.set(1);cena.add(sombra);
sombra.material.opacity=.5;sombra.material.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('void main() {','varying vec2 vw;void main() {vw=(modelMatrix*vec4(position,1.)).xz;');q.fragmentShader=q.fragmentShader.replace('void main() {','varying vec2 vw;void main() {').replace('#include <tonemapping_fragment>','gl_FragColor.a*=1.-smoothstep(1.4,5.2,length(max(abs(vw)-vec2(1.6,.9),0.)));\n#include <tonemapping_fragment>')};
const contato=new THREE.Mesh(new THREE.PlaneGeometry(7.2,5.6),new THREE.MeshBasicMaterial({color:'#0a0103',transparent:true,depthWrite:false,alphaMap:tex(256,200,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.filter='blur(13px)';g.fillStyle='#fff';g.fillRect(56,56,w-112,h-112);borra(g,13)})}));contato.rotation.x=-PI/2;contato.position.y=.008;contato.renderOrder=-3;contato.layers.set(1);cena.add(contato);
const fundo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{c:{value:V2(.605,.56)},a:{value:1.78},g:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 u;uniform vec2 c;uniform float a,g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 p=(u-c)*vec2(a*.62,1.);float d=length(p);vec3 k=mix(vec3(.50,.105,.145),vec3(.18,.027,.067),smoothstep(0.,.74,d));k=mix(k,vec3(.085,.010,.028),smoothstep(.55,1.35,d));
 k*=mix(1.,.62,smoothstep(.34,.0,u.y));k+=vec3(.05,.09,.12)*g*exp(-d*d*9.);k+=(h(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(k,1.);}`}));
fundo.frustumCulled=false;fundo.renderOrder=-10;fundo.layers.set(1);cena.add(fundo);
const pts=(n,frag,vert,u)=>{const g=new THREE.BufferGeometry(),s=new Float32Array(n*4);for(let i=0;i<s.length;i++)s[i]=alea();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new THREE.BufferAttribute(s,4));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:900},m:{value:nevoa},...u},vertexShader:vert,fragmentShader:frag}));m.frustumCulled=false;m.layers.set(1);cena.add(m);return m};
const puf=c=>`uniform sampler2D m;varying float a;varying float r;void main(){vec2 p=gl_PointCoord-.5;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p+.5;float k=texture2D(m,p).a*a;gl_FragColor=vec4(${c},k);}`;
const bafo=()=>{const v=pts(260,puf('.90,.96,1.'),`attribute vec4 s;uniform float t,px,q;uniform vec3 o;varying float a;varying float r;void main(){float l=fract(s.x+t*(.05+.04*s.y));
 vec2 b=vec2((s.z-.5)*3.2,(s.w-.5)*1.6);vec2 d=normalize(b/vec2(1.6,.8)+vec2(.001));vec2 k=b+d*pow(l,1.2)*vec2(1.5,1.7);float y=.38*sin(min(l*3.,1.)*1.57)*(.5+.8*s.y)-3.6*pow(max(l-.3,0.),1.5);vec3 p=o+vec3(k.x,y,k.y);r=s.z*6.28+t*.1*(s.w-.5);
 a=q*smoothstep(0.,.14,l)*(1.-smoothstep(.45,1.,l));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(1.1+2.6*l)*(.7+.6*s.y)/-v.z;}`,{q:{value:0},o:{value:V3(0,3,0)}});v.renderOrder=12;return v},vapor=bafo(),fumo=bafo();
const poeira=pts(90,puf('.93,.74,.62'),`attribute vec4 s;uniform float px,e;varying float a;varying float r;void main(){float l=clamp(e/(.7+.5*s.x),0.,1.);float g=s.y*6.283;vec2 d=vec2(cos(g),sin(g));vec2 b=d*vec2(2.05,1.25)/max(abs(d.x),abs(d.y));vec3 p=vec3(b.x+d.x*(1.-pow(1.-l,3.))*(1.+1.6*s.z),.12+.45*s.w*l,b.y+d.y*(1.-pow(1.-l,3.))*(1.+1.6*s.z));r=g;
 a=.34*smoothstep(0.,.05,l)*(1.-l);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.6+1.7*l)/-v.z;}`,{e:{value:9}});poeira.renderOrder=12;
const po=pts(46,`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.55,.42,a*smoothstep(.5,.36,d));}`,
 `attribute vec4 s;uniform float t,px,oy;varying float a;void main(){vec3 p=vec3((s.x-.5)*20.,oy+(s.y-.45)*11.+sin(t*.13+s.z*6.)*.5,-6.+s.w*9.);p.x+=sin(t*.09+s.y*9.)*.6;a=.05+.13*s.z*s.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.03+.13*s.w*s.w)/-v.z*1.4;}`,{oy:{value:2}});po.renderOrder=-3;
const frio=new THREE.PointLight('#c4e8ff',0,6,1.6);isopor.add(frio);frio.position.set(0,2.1,0);

/* ---------- roteiro ---------- */
let W=1920,H=1080,p=0,de=0,alvo=0,t0=-1,dur=1,agora=0,dy=0,dx=0,vy=0,vx=0,pega=false,nivel=0,nasce=-1,ligado=false,ens=-1,ativo=false,treme=0,mist=0,
 /* visão geral (a abertura do slide): cap é o alvo, kq mistura a câmera, kc a altura da tampa */
 cap=0,kq=0,kq0=0,kc=0,kc0=0,semTopo=false,cAnt={h:8.3,cy:3.05,g:33,e:14,p:0,x:0},cAg={...cAnt},
 /* etapa escolhida (a declaração e o pronto para envio usam a mesma caixa fechada); fo aproxima a câmera da tampa, bo põe a bolsa */
 passo=0,duo=0,fo=0,fo0=0,bo=0,bo0=0;
const POSI=[0,1,2,3,4,5,5],DECL=5,FIM=6,DOC={h:10.6,cy:3.02,g:27,e:27,get x(){return window.__cel?.pe?0:-116}};
const k=(a,b)=>suave((p-a)/(b-a));
/* p, altura visível, alvo y, giro, elevação */
const CAM=[[0,8.3,3.05,33,14],[1,10,4.0,36,17],[2,9.7,6.75,34,19],[3,7.2,8.8,21,9],[4,8.2,10.1,23,11],[4.5,10.5,5.8,30,14],[5,9.3,3.65,33,11]];
const curva=i=>{let j=0;while(j<CAM.length-2&&p>CAM[j+1][0])j++;const a=CAM[j],b=CAM[j+1],t=clamp((p-a[0])/(b[0]-a[0]),0,1),z=CAM[j-1]||a,y=CAM[j+2]||b,h=b[0]-a[0],m0=(b[i]-z[i])/((b[0]-z[0])||1)*h,m1=(y[i]-a[i])/((y[0]-a[0])||1)*h,t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*a[i]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[i]+(t3-t2)*m1};
/* queda: sobe, cai, quica; depois empilha duas caixas */
const G=42,ALT=2.3,T1=.95,TQ=Math.sqrt(2*ALT/G),T2=T1+TQ,Q1=Math.sqrt(2*.3/G)*2,Q2=Math.sqrt(2*.06/G)*2;
function queda(s){if(s<0)return 0;if(s<T1)return ALT*suave(s/(T1-.12));if(s<T2)return ALT-G*(s-T1)**2/2;s-=T2;if(s<Q1)return .3-G*(s-Q1/2)**2/2;s-=Q1;if(s<Q2)return .06-G*(s-Q2/2)**2/2;return 0}
let emp=0,pq=[0,0];
/* a(x,y) abre a peça entre as etapas x e y; r0,r1 é quando ela volta, na ordem certa de fechar a caixa */
const a=(x,y,r0=4.05,r1=4.85)=>k(x,y)*(1-k(r0,r1)),segue=(v,t,q)=>t>v?t:max(t,v-q);
function posa(dt){
 const longa=a(.1,.52,4.7,4.97),curta=a(.3,.72,4.62,4.9);
 /* dd: quanto a segunda caixa já entrou. Anda junto com p, sem relógio próprio, para nada dar salto */
 const rel=(alvo>=2&&alvo<=4)||(de>1.9&&de<4.1),vem=calmo.matches?+(passo>=2&&passo<=4&&!cap):rel?k(1.02,1.98)*(1-k(4.05,4.62))*(1-kq):0;duo=calmo.matches?vem:segue(duo,vem,dt/.8);const dd=duo;
 /* lado a lado, a aba da frente abre menos, para não cobrir as etiquetas */
 const abre=l=>{for(const f of l){const v=f.lg?longa*(f.s>0?rad(lerp(222,146,dd)):rad(150)):curta*(f.s>0?rad(205):rad(168));f.lg?f.b.rotation.x=f.s*v:f.b.rotation.z=-f.s*v}};abre(abas);abre(abasSeco);
 duMat.opacity=.24*(1-a(0,.12,4.94,5));lacre.visible=duMat.opacity>.004;
 isopor.position.y=.06+2.35*a(.42,1,4.34,4.74)+1.75*a(1,1.55,4.34,4.74);
 const tp=a(1.15,1.85,4.24,4.56),somG=a(2,2.7,4.08,4.4),some=somG*(1-kc);const sobe=lerp(2.5,1.55,dd),tz=lerp(1,.4,dd);tampa.position.set(-1.25*tp*tz,2.845+(sobe+1.4*kc)*tp+7*some,-1.5*tp*tz);tampa.rotation.set(-.24*tp*tz,0,.22*tp*tz);
 const q3=a(1.45,2,4.2,4.5),q2=a(1.5,2,4.16,4.44);
 for(const g of gelos){if(g.tp===3){const l=sign(g.x),q=q3;g.m.position.set(g.x+l*.12*q,g.y+(l>0?1.3:1.62)*q+7*somG,g.z+.3*q);g.m.rotation.set(lerp(-PI/2,-.3,q),l*-.12*q,l*-.07*q);g.m.visible=!semTopo&&somG<.99}
  else if(g.tp===2){const s=sign(g.z)||0;g.m.position.set(g.x,g.y+.86*q2,g.z+s*.10*q2);g.m.rotation.x=g.rx+s*.10*q2}}
 const b=a(2.05,2.8,4.1,4.42),c=a(3.05,3.6,4.05,4.3),by=isopor.position.y+.72;
 /* com as duas caixas, os sacos de cada lado ficam mais juntos */
 const ax=lerp(lerp(.8,.86,b)-.78*c,lerp(.5,.38,b)-.1*c,dd),bx=lerp(lerp(-.8,-1.06,b)-1.47*c,lerp(-.5,-.55,b)-.45*c,dd),az=.35*b,bz=lerp(-.25*b-1.1*c,-.75*b-.6*c,dd),ay=by+3.0*b,cy2=by+3.0*b-.35*c;
 SA.g.position.set(ax,ay,az);SB.g.position.set(bx,cy2,bz);
 SA.g.rotation.y=-.10*b*(1-c);SB.g.rotation.y=.16*b;SA.poe(a(3.15,3.95,4,4.24));SA.forma(b,a(3.02,3.4,4.14,4.3));SB.forma(b,0);
 const g=a(1.35,2,4.1,4.45);
 frio.intensity=5*g;fundo.material.uniforms.g.value=.75*g*(1-.5*c);vapor.material.uniforms.q.value=.19*g*(1-.6*a(2.6,3.2,4.05,4.3));vapor.visible=vapor.material.uniforms.q.value>.008;vapor.material.uniforms.o.value.set(0,isopor.position.y+2.95,0);
 /* gelo seco: as mesmas animações, na caixa ao lado. Tampa, blocos, specimen bags e, no fim, o rack que sai do saco e se abre */
 seco.visible=dd>.002&&!ativo;SC.g.visible=SD.g.visible=seco.visible;
 secoIso.position.y=isopor.position.y;secoTampa.position.set(tampa.position.x,tampa.position.y,tampa.position.z);secoTampa.rotation.copy(tampa.rotation);
 {const q=a(1.45,2,4.2,4.5);for(const{l,m}of blocos){m.position.set(l*.8+l*(.06*q+.5*somG),2.62+(l>0?1.02:1.36)*q+7*somG,.25*q);m.rotation.set(rad(58)*q,l*-.16*q,l*-.12*q);m.visible=!semTopo&&somG<.99}}
 const r=a(3.15,3.95,4,4.24);SC.forma(b,a(3.02,3.4,4.14,4.3));SD.forma(b,0);SC.g.rotation.y=SA.g.rotation.y;SD.g.rotation.y=SB.g.rotation.y;
 {const v=suave(r*1.5),w=suave((r-.3)/.55);RA.g.position.set(0,.34+v*2.47,v*.34);RA.g.rotation.x=.3+v*.12;RA.g.scale.setScalar(1+v*.3);RA.lid.rotation.x=-rad(104)*w;RA.poe(clamp((r-.55)/.45,0,1))}
 fumo.visible=seco.visible&&dd>.3;fumo.material.uniforms.q.value=.34*suave((dd-.3)/.6)*(1-.65*a(2.4,3,4.05,4.3));
 /* ensaio: sobe, cai, quica e recebe duas caixas em cima; ao sair, a pilha sobe e some do quadro */
 const s=ativo?ens:-1,qy=queda(s);emp=segue(emp,s<0?0:clamp((s-T2-.75)/1.15,0,1),dt/.9);pq=pq.map((v,i)=>segue(v,s<0?0:clamp((s-T2-.55-i*.55)/.85,0,1),dt/.5));
 treme=s>T2&&s<T2+.5?Math.exp(-(s-T2)*9)*sin((s-T2)*70)*.07:0;
 caixa.position.y=qy;contato.material.opacity=.8*(1-clamp(qy/2.2,0,.85));caixa.rotation.z=s>0&&s<T2?.045*suave(s/T1):s>=T2&&s<T2+Q1?.045*(1-(s-T2)/Q1):0;
 SA.g.visible=SB.g.visible=isopor.visible=!ativo;
 poeira.material.uniforms.e.value=s>T2?s-T2:9;poeira.visible=s>T2&&s<T2+1.4;
 bolsa.visible=bo>.01&&p>4.97;bolsa.scale.setScalar(max(.01,bo));
 pilha.forEach((g,i)=>{const q=pq[i];g.visible=q>0;g.position.set([.05,-.04][i],(LY+E*2+.02)*(i+1)+(1-suave(q))*(s>0?5:11),[-.03,.03][i]);g.rotation.y=[.02,-.025][i]})}

/* ---------- câmera ----------
   Presa ao palco: em qualquer tela a caixa aparece no mesmo lugar e no mesmo tamanho.
   AJ reenquadra cada etapa para deixar livre a fileira de botões no alto e a linha no rodapé: [escala, deslocamento em px]. */
const centro=V3(0,0,0),EIXO=207,aj=([h,cy],[f,A])=>{const K=1080/(h*.97);return[h/f,cy+(A-540*(1-f)-36.7*f)/(K*f)]};
const AJ=[[.92,56],[.92,36],[.92,81],[1,0],[1,7],[.95,30],[.92,56]];CAM.forEach((c,i)=>{[c[1],c[2]]=aj([c[1],c[2]],AJ[i])});
const PILHA=aj([14.4,5.6],[.958,44]),GERAL=aj([14.7,5.85],[.895,103]),DUO={x:123,p:[[2,13.5,4.35,5.2],[3,9.5,8.25,4.45],[4,9.3,9.45,4.5]]};      // as duas caixas, por etapa: altura visível, altura do alvo e distância entre elas
const duoCam=i=>{const l=DUO.p;if(p<=l[0][0])return l[0][i];for(let j=1;j<l.length;j++)if(p<=l[j][0])return lerp(l[j-1][i],l[j][i],suave(p-l[j-1][0]));return l[l.length-1][i]};
function mira(t,dt){const vai=calmo.matches?0:sin((t-nasce)*.32)*3.5,z=suave(emp);mist=max(0,mist-dt/1.1);const w=suave(mist);cAg={h:lerp(lerp(lerp(curva(1),PILHA[0],z),DOC.h,fo),cAnt.h,w),cy:lerp(lerp(lerp(curva(2),PILHA[1],z),DOC.cy,fo),cAnt.cy,w),g:lerp(lerp(curva(3),DOC.g,fo),cAnt.g,w),e:lerp(lerp(curva(4),DOC.e,fo),cAnt.e,w),p:lerp(p,cAnt.p,w),x:lerp(lerp(W*.022*suave((p-4.3)/.7),DOC.x,fo),cAnt.x,w)};
 const g=rad(cAg.g+vai)+dy,e=clamp(rad(cAg.e)+dx,rad(-2),rad(70)),dq=duo,h=lerp(lerp(cAg.h,GERAL[0],kq),duoCam(1),dq)*.97*H/1080,cy=lerp(lerp(cAg.cy,GERAL[1],kq),duoCam(2),dq);
 centro.set(0,cy+treme,0);
 const lx=cos(g),lz=-sin(g),dist=duoCam(3),ld=dist+7*(1-dq),sx=lx*ld,sz=lz*ld;seco.position.set(sx,0,sz);fumo.material.uniforms.o.value.set(sx,secoIso.position.y+2.95,sz);centro.x=lx*dist/2*dq;centro.z=lz*dist/2*dq;      // sempre ao lado, seja qual for o giro
 SC.g.position.set(sx+SA.g.position.x,SA.g.position.y,sz+SA.g.position.z);SD.g.position.set(sx+SB.g.position.x,SB.g.position.y,sz+SB.g.position.z);
 const d=h/(2*Math.tan(rad(14)));cam.position.set(sin(g)*cos(e),sin(e),cos(g)*cos(e)).multiplyScalar(d).add(centro);cam.lookAt(centro);
 cam.near=max(1,d-14);cam.far=d+30;cena.fog.near=d+2.5;cena.fog.far=d+18;
 chave.position.set(centro.x-6.5,cy+9,centro.z+8);chave.target.position.set(centro.x+.4,cy-.6,centro.z);contra.position.set(centro.x+7,cy+4,centro.z-8);contra.target.position.copy(chave.target.position);po.material.uniforms.oy.value=cy;chao.visible=nivel<2&&cy<6.9;chao.material.uniforms.f.value=.24*clamp(6.9-cy,0,1);
 cam.setViewOffset(W,H,-EIXO-lerp(cAg.x,DUO.x,dq),0,W,H);cam.updateMatrixWorld()}      // na etapa Pronto para envio a caixa fica um pouco à direita, longe da frase

/* ---------- comandos ---------- */
const CUSTO=[2,2.5,2.3,2.4,2.6],TETO=[2,1.5,1.2,1];
function parte(i,ja,ritmo){de=p;alvo=i;kq0=kq;kc0=kc;fo0=fo;bo0=bo;ens=-1;ativo=false;let c=0;for(let j=0;j<5;j++)c+=CUSTO[j]*max(0,min(max(de,i),j+1)-max(min(de,i),j));return ja||calmo.matches?.001:clamp(c*ritmo,.6,5)}
function refaz(){if(ativo&&ens>1)ens=-.6}
function ir(i,ja,ritmo=1){passo=clamp(i,0,FIM);i=POSI[passo];const doFim=ativo,igual=!ja&&!cap&&(alvo===5&&i===0&&p>4.97||alvo===0&&i===5&&p<.03);cap=0;semTopo=false;
 if(igual){cAnt={...cAg};mist=1;p=i}dur=parte(i,ja,ritmo);if(igual)dur=.001;if(alvo===5&&de===5&&!ja)dur=.95;                       // fechada e ensaiada são a mesma caixa: vai direto, só a câmera caminha
 t0=agora+(doFim&&!igual&&!calmo.matches&&!ja?.38:0);vy=vx=0;if(ja){p=i;duo=+(passo>=2&&passo<=4);de=alvo=i;kq=kq0=kc=kc0=0;fo=fo0=passo===DECL?1:0;bo=bo0=passo>=DECL?1:0;dy=dx=0;mist=0}}
function geral(ja,ritmo=1){passo=0;semTopo=p<1.4;cap=1;dur=parte(3,ja,ritmo);t0=agora;vy=vx=0;if(ja){p=3;kq=kq0=kc=kc0=1;dy=dx=0}}
const sonda=new THREE.Raycaster(),alvoRaio=V2(9,9),tmp=V3(0,0,0),mt=new THREE.Matrix4();sonda.layers.enableAll();
function toca(x,y){alvoRaio.set((x+medida.sx)/W*2-1,1-(y+medida.sy)/H*2);sonda.setFromCamera(alvoRaio,cam);const q=sonda.intersectObjects([caixa,isopor,SA.saco,SB.saco,...(duo>.5?[seco,SC.saco,SD.saco]:[])],true).find(o=>o.object.userData.passo&&o.object.visible&&(isopor.visible||o.object.parent===caixa||o.object.parent.parent===caixa));return q?q.object.userData.passo:0}
let sono=false;function mede(){if(sono)return;W=1920+2*medida.sx;H=1080+2*medida.sy;R.setPixelRatio(min(devicePixelRatio||1,TETO[nivel])*medida.s);R.setSize(W,H,false);cam.aspect=W/H;fundo.material.uniforms.a.value=W/1080;fundo.material.uniforms.c.value.set((1171+medida.sx)/W,.55);
 const px=H*R.getPixelRatio();vapor.material.uniforms.px.value=fumo.material.uniforms.px.value=poeira.material.uniforms.px.value=px*1.05;po.material.uniforms.px.value=px*2}
let soma2=0,cont=0;
function quadro(t,dt,pula){agora=t;if(!ligado)return;if(nasce<0)nasce=t;
 /* aparelho lento: baixa a resolução interna em degraus e, no terceiro, tira o reflexo */
 soma2+=dt;if(++cont===50){if(soma2/50>.024&&nivel<3){nivel++;if(nivel===2){chave.shadow.mapSize.set(1024,1024);chave.shadow.map?.dispose();chave.shadow.map=null}mede()}soma2=cont=0}
 const u=clamp((t-t0)/dur,0,1),k60=dt*60,e=(1-cos(PI*u))/2;p=lerp(de,alvo,e);kq=lerp(kq0,cap,e);{const v=suave(clamp((u-.72)/.28,0,1)),s=suave(clamp(u/.35,0,1));fo=passo===DECL?lerp(fo0,1,de===5?e:v):lerp(fo0,0,s);bo=passo>=DECL?lerp(bo0,1,de===5?e:v):lerp(bo0,0,s)}
 kc=cap?max(kc0,suave(u*1.8)):alvo<=2?min(kc0,clamp((p-2)/.3,0,1)):kc0*(1-suave(u*1.4));
 if(passo===FIM&&u>=1){if(!ativo){ativo=true;ens=calmo.matches?9:0}else ens+=dt}
 if(!pega){dy+=vy*k60;dx+=vx*k60;vy*=.94**k60;vx*=.9**k60;const s=u<1?1-Math.exp(-dt*3.2):0;dy=lerp(dy,Math.round(dy/(PI*2))*PI*2,s);dx=lerp(dx,0,s)}
 posa(dt);mira(t,dt);vapor.material.uniforms.t.value=fumo.material.uniforms.t.value=po.material.uniforms.t.value=calmo.matches?7:t%600+20;
 {const d=o=>o.g.getWorldPosition(tmp).distanceToSquared(cam.position),v=d(SA)<d(SB);SA.ordem(v?8:4);SB.ordem(v?4:8);SC.ordem(v?8:4);SD.ordem(v?4:8)}
 if(!pula)R.render(cena,cam)}
/* escondida atrás do filme do embarque, a caixa devolve a memória de vídeo (tela, reflexos e sombra): desenha uma vez em 8x8, com tudo à vista, para encolher também o que o three guarda por dentro. Ao voltar, retoma o tamanho antes de aparecer */
function dorme(on){if(on===sono)return;if(!on){sono=false;mede();return}sono=true;R.setPixelRatio(1);R.setSize(8,8,false);const fora=[];cena.traverse(o=>{if(!o.visible){fora.push(o);o.visible=true}});R.render(cena,cam);fora.forEach(o=>o.visible=false);chave.shadow.map?.dispose();chave.shadow.map=null}
/* compila antes de aparecer: nada engasga no meio da animação */
mede();for(const q of[3,0]){p=q;posa(.016);mira(0,.016);await R.compileAsync(cena,cam);await respira()}
el.append(tela);
return{ir,geral,repete:refaz,quadro,mede,dorme,toca,pecas:{caixa},liga(){ligado=true;nasce=-1;soma2=cont=0;mede()},desliga(){ligado=false;pega=false;vy=vx=0},descarta(){ligado=false;const joga=v=>{if(v?.isTexture){v.dispose();const i=v.image;if(i?.getContext)i.width=i.height=0}};cena.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){for(const k in m)joga(m[k]);for(const k in m.uniforms||{})joga(m.uniforms[k].value);m.dispose()}o.dispose?.()});cena.environment?.dispose();chave.shadow.map?.dispose();R.dispose();R.forceContextLoss();tela.width=tela.height=0;tela.remove()},
 pega(){pega=true;vy=vx=0},gira(mx,my){vy=-mx*.0062;vx=my*.0042;dy+=vy;dx+=vx},solta(){pega=false},
 get chegou(){return abs(duo-(passo>=2&&passo<=4&&!cap?1:0))<.03&&abs(p-alvo)<.03&&abs(kq-cap)<.03&&(passo!==FIM||emp>.9)},get defrente(){return cos(dy)>.45},get empilhou(){return passo===FIM&&emp>=1},get lendo(){return passo===DECL&&fo>.9},get p(){return p},
 ancora(n){if(n==='tubo'){SA.t[1].getMatrixAt((TZ-1)*TX+TX-1,mt);tmp.setFromMatrixPosition(mt);tmp.y+=.55;tmp.x+=.06;SA.g.updateWorldMatrix(true,false);SA.g.localToWorld(tmp)}else marca[n].getWorldPosition(tmp);tmp.project(cam);return{x:(tmp.x+1)/2*W-medida.sx,y:(1-tmp.y)/2*H-medida.sy}},tela}
}
