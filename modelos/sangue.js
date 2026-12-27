/* sangue.js: o caminho do sangue doado em 3D. Um conjunto por etapa: o que sai sobe de baixo, o que fica para trás desce, e a embalagem se abre em camadas.
   Caixas térmicas vermelhas. Cargas e posição do gelo conforme os relatórios de qualificação térmica da Biologística; faixas de temperatura conforme a Portaria GM/MS 11.685/2026.
   Coordenadas: 1 unidade = 100 px do palco (1920x1080) no plano z=0, com a origem no centro. */
import * as THREE from 'three';
const {sin,cos,PI,min,max,abs,tan,pow,sqrt}=Math,clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const suave=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
const X=px=>(px-960)/100,Y=py=>(540-py)/100;
export async function monta(el,{medida,calmo,respira=()=>new Promise(r=>requestAnimationFrame(()=>r()))}){
const doc=el.ownerDocument,tela=doc.createElement('canvas');tela.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block';
const R=new THREE.WebGLRenderer({canvas:tela,antialias:true,alpha:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0,0);
const cena=new THREE.Scene(),FOV=20,cam=new THREE.PerspectiveCamera(FOV,1,1,120);

/* ---------- texturas ---------- */
const tex=(w,h,f)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t};
let sm=7;const alea=()=>(sm=(sm*16807)%2147483647)/2147483647;
await Promise.all([doc.fonts.load('700 40px Mona','Ã'),doc.fonts.load('400 40px Mona','Ã')]).catch(()=>0);
const txt=(g,s,x,y,tam,peso=700,cor='#20141a',al='center')=>{g.fillStyle=cor;g.textAlign=al;g.textBaseline='alphabetic';g.font=`${peso} ${tam}px Mona,Arial,sans-serif`;g.fillText(s,x,y)};
const barras=(g,x,y,w,h)=>{g.fillStyle='#1c1613';for(let p=x;p<x+w-6;){const b=2+alea()*5;g.fillRect(p,y,b,h);p+=b+3+alea()*5}};
const rotulo=(a,b,faixa,cor)=>tex(512,560,(g,w,h)=>{g.fillStyle='#fbf8f1';g.beginPath();g.roundRect(6,6,w-12,h-12,22);g.fill();g.fillStyle=cor;g.fillRect(6,28,w-12,116);
 txt(g,a,w/2,96,a.length>14?38:52,700,'#fff');if(b)txt(g,b,w/2,132,30,600,'#fff');barras(g,70,200,372,90);txt(g,'Nº 000123',w/2,338,34,500);txt(g,'A +',w/2,430,88,700);txt(g,faixa,w/2,510,42,700,cor)});
const perola=tex(256,256,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=alea()*w,y=alea()*h,r=5+alea()*7,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}});
perola.colorSpace=THREE.NoColorSpace;perola.wrapS=perola.wrapT=THREE.RepeatWrapping;
const nevoa=tex(128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const gelTex=tex(512,384,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2a8fd0');q.addColorStop(1,'#10619c');g.fillStyle=q;g.fillRect(0,0,w,h);txt(g,'❄',w/2,150,120,400,'#fff');txt(g,'GELO RECICLÁVEL',w/2,240,44,700,'#fff');txt(g,'500 ml',w/2,304,40,500,'#dff1ff')});
const sombraT=tex(256,256,(g,w,h)=>{const q=g.createRadialGradient(128,128,8,128,128,126);q.addColorStop(0,'rgba(8,0,3,.62)');q.addColorStop(1,'rgba(8,0,3,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
await respira();

/* ---------- luz ---------- */
{const s=new THREE.Scene(),cx=(w,h,x,y,z,c,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(f),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:0x34131a,side:1})));
 cx(4.5,11,-9,4,5,'#fff3e2',7);cx(1.4,12,9.5,4,2,'#ffc98d',8);cx(10,7,0,12,2,'#fff',3);cx(2,9,6,3,-9,'#ff8f73',3);cx(16,4,0,-5,9,'#6b2430',1.4);
 const g=new THREE.PMREMGenerator(R);cena.environment=g.fromScene(s,.03).texture;cena.environmentIntensity=.9;g.dispose()}
const chave=new THREE.DirectionalLight('#fff0dc',2);chave.position.set(-6,8,10);const contra=new THREE.DirectionalLight('#ffb08a',.9);contra.position.set(8,3,-6);cena.add(chave,contra);

/* ---------- materiais e peças ---------- */
const F=(o)=>new THREE.MeshPhysicalMaterial(o);
const plastico=F({color:'#eef3f8',roughness:.12,transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:.08,depthWrite:false,envMapIntensity:1.7});
const eps=F({color:'#f4f2ec',roughness:.82,bumpMap:perola,bumpScale:1.4}),manta=F({color:'#fbfaf6',roughness:.96,bumpMap:perola,bumpScale:2.4}),
 cano=F({color:'#f3ead9',roughness:.25,transparent:true,opacity:.75,clearcoat:1}),branco=F({color:'#f2f0ee',roughness:.35,clearcoat:.6}),metal=F({color:'#c9ccd2',roughness:.3,metalness:.85});
/* almofada: a forma das bolsas e dos gelos, cheia no meio e selada na borda */
function almofada(w,h,t,nx=28,ny=36){const pos=[],uv=[],ix=[];for(const s of[1,-1]){const base=pos.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/ny*2-1,z=s*t/2*sqrt(max(0,1-pow(u,4)))*sqrt(max(0,1-pow(v,4)));pos.push(u*w/2*(1-.07*pow(v,8)),v*h/2*(1-.06*pow(u,8)),z);uv.push(s>0?i/nx:1-i/nx,j/ny)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=base+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(s>0)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const M=(g,m,pai,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);pai?.add(q);return q};
const marca=(pai,x,y,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);pai.add(o);return o};
const sombra=(pai,w,h,y)=>{const q=M(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:sombraT,transparent:true,depthWrite:false}),pai,0,y,-.6);q.renderOrder=-1;return q};
const LIQ={total:'#7c0a16',ch:'#5a040e',plaq:'#e2ad4c',plasma:'#d98f1f',crio:'#efdfae'};
/* bolsa de sangue: líquido, película, borda soldada, bicos e rótulo */
function bolsa(tipo,w,h,rot,{opaco=1,cheio=.82,gelada=false,rotular=true}={}){const g=new THREE.Group(),t=w*.3;
 const lm=F({color:LIQ[tipo],roughness:gelada?.6:.22,clearcoat:gelada?.2:.9,transparent:opaco<1,opacity:opaco,emissive:LIQ[tipo],emissiveIntensity:tipo==='ch'||tipo==='total'?.18:.12,bumpMap:gelada?perola:null,bumpScale:gelada?3:0});
 M(almofada(w*.9,h*cheio,t),lm,g,0,-h*(1-cheio)/2+.02);
 M(almofada(w,h*1.02,t*1.12),plastico,g).renderOrder=2;
 const sh=new THREE.Shape(),W2=w/2+.04,H2=h/2+.06,r=.22,canto=(p,x,y,a,b)=>{p.moveTo(-x+a,-y);p.lineTo(x-a,-y);p.quadraticCurveTo(x,-y,x,-y+b);p.lineTo(x,y-b);p.quadraticCurveTo(x,y,x-a,y);p.lineTo(-x+a,y);p.quadraticCurveTo(-x,y,-x,y-b);p.lineTo(-x,-y+b);p.quadraticCurveTo(-x,-y,-x+a,-y)};
 canto(sh,W2,H2,r,r);const furo=new THREE.Path();canto(furo,W2-.1,H2-.12,r*.8,r*.8);sh.holes.push(furo);
 M(new THREE.ShapeGeometry(sh),F({color:'#f4f1ea',roughness:.3,transparent:true,opacity:.5,clearcoat:1,side:2,depthWrite:false}),g).renderOrder=3;
 for(const x of[-w*.17,0,w*.17])M(new THREE.CylinderGeometry(w*.045,w*.045,.34,12),branco,g,x,h/2+.2);
 if(rotular&&rot){const q=M(new THREE.PlaneGeometry(w*.6,w*.6*1.094),F({map:rot,roughness:.6,transparent:true}),g,0,-h*.08,t*.6+.012);q.renderOrder=4}
 return g}
/* tubo de coleta com tampa */
const perfil=(r,y0,y1)=>[...Array.from({length:7},(_,i)=>{const a=i/6*PI/2;return new THREE.Vector2(r*sin(a),y0+r*(1-cos(a)))}),new THREE.Vector2(r,y1)];
const gVid=new THREE.LatheGeometry(perfil(.17,0,1.75),24),gSg=new THREE.LatheGeometry([...perfil(.142,.03,1.15),new THREE.Vector2(0,1.15)],24),gTp=new THREE.CylinderGeometry(.2,.19,.38,24),eti=tex(256,160,(g,w,h)=>{g.fillStyle='#fdfcf8';g.fillRect(0,0,w,h);barras(g,30,26,196,70);txt(g,'000123',128,138,34,600)});
function tubo(cor,pai,x){const g=new THREE.Group();M(gSg,F({color:'#6d0711',roughness:.2,clearcoat:1,emissive:'#3a0006',emissiveIntensity:.5}),g);M(gVid,plastico,g).renderOrder=2;M(gTp,F({color:cor,roughness:.4,clearcoat:.5}),g,0,1.9);
 M(new THREE.CylinderGeometry(.175,.175,.62,24,1,true,-PI/2,PI),F({map:eti,roughness:.6}),g,0,.82);g.position.x=x;pai.add(g);return g}
function estante(pai){const g=new THREE.Group();[['#7b3fb3',-.66],['#c81f30',-.22],['#e8b22c',.22],['#7b3fb3',.66]].forEach(([c,x])=>tubo(c,g,x));
 const base=F({color:'#e9eef5',roughness:.25,clearcoat:1,transparent:true,opacity:.85});M(new THREE.BoxGeometry(1.9,.16,.6),base,g,0,-.02);M(new THREE.BoxGeometry(1.9,.1,.1),base,g,0,.55,.24);M(new THREE.BoxGeometry(1.9,.1,.1),base,g,0,.55,-.24);for(const x of[-.92,.92])M(new THREE.BoxGeometry(.08,.62,.55),base,g,x,.28);pai.add(g);return g}
/* caixas térmicas vermelhas: casca rígida, isolamento branco, alça e travas */
const verm=F({color:'#c80d17',roughness:.3,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:1.15}),preto=F({color:'#241a1c',roughness:.4,clearcoat:.5});
/* bloco de cantos arredondados (vistos de cima) */
const bloco=(w,h,d,r=.16,b=.05)=>{const x=w/2-b,y=d/2-b,p=new THREE.Shape();p.moveTo(-x+r,-y);p.lineTo(x-r,-y);p.quadraticCurveTo(x,-y,x,-y+r);p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);p.lineTo(-x+r,y);p.quadraticCurveTo(-x,y,-x,y-r);p.lineTo(-x,-y+r);p.quadraticCurveTo(-x,-y,-x+r,-y);
 const g=new THREE.ExtrudeGeometry(p,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-(h-2*b)/2);g.rotateX(-PI/2);return g};
const alca=(pai,w,y)=>{const c=new THREE.CatmullRomCurve3([[-w,0],[-w*.86,.24],[0,.28],[w*.86,.24],[w,0]].map(([a,b])=>new THREE.Vector3(a,b,0)));M(new THREE.TubeGeometry(c,40,.065,10),preto,pai,0,y,0);for(const x of[-w,w])M(new THREE.BoxGeometry(.24,.08,.24),preto,pai,x,y+.02,0)};
const trava=(pai,x,y,z)=>{M(new THREE.BoxGeometry(.22,.34,.08),preto,pai,x,y,z);M(new THREE.BoxGeometry(.14,.07,.06),metal,pai,x,y+.06,z+.05)};
const etiqueta=(pai,pw,ph,draw,y,z)=>{const q=M(new THREE.PlaneGeometry(pw,ph),F({map:tex(768,Math.round(768*ph/pw),draw),roughness:.45,clearcoat:.6,transparent:true}),pai,0,y,z);q.renderOrder=1;return q};
/* caixa aberta, em corte: a parede da frente é baixa, para ver o que vai dentro */
function isopor(w,h,d,frente=.55,selo=''){const g=new THREE.Group(),e=.26,t=.09,b=(a,c,f,x,y,z,m=eps)=>M(new THREE.BoxGeometry(a,c,f),m,g,x,y,z);
 b(w,e,d,0,-h/2,0);b(w,h,e,0,0,-d/2+e/2);b(e,h,d-e,-w/2+e/2,0,e/2);b(e,h,d-e,w/2-e/2,0,e/2);b(w-2*e,h*frente,e,0,-h/2+h*frente/2,d/2-e/2);
 const y0=-h/2-e/2,alto=h/2+t-y0,baixo=y0+e/2+h*frente;                       // fundo da casca, altura das paredes e da frente
 b(w+2*t,t,d+2*t,0,y0-t/2,0,verm);b(w+2*t,alto,t,0,y0+alto/2,-d/2-t/2,verm);for(const s of[-1,1])b(t,alto,d+2*t,s*(w/2+t/2),y0+alto/2,0,verm);
 b(w+2*t,baixo-y0,t,0,(y0+baixo)/2,d/2+t/2,verm);
 /* a borda */
 b(w,t,e*.6,0,h/2+t/2,-d/2+e*.3,verm);for(const s of[-1,1])b(e*.6,t,d,s*(w/2-e*.3),h/2+t/2,0,verm);b(w-2*e,t,e,0,-h/2+h*frente+t/2,d/2-e/2,verm);
 const ph=(baixo-y0)*.72;etiqueta(g,w*.62,ph,(c,W,H)=>{txt(c,'Biologística',W/2,H*(selo?.52:.66),H*.42,700,'#fff');if(selo)txt(c,selo,W/2,H*.9,H*.24,700,'#fff')},(y0+baixo)/2,d/2+t+.006);
 for(const s of[-1,1])trava(g,s*(w/2-.3),baixo-.14,d/2+t+.03);return g}
const tampaIso=(w,d)=>{const g=new THREE.Group();M(bloco(w+.2,.36,d+.2),verm,g,0,.02,0);M(new THREE.BoxGeometry(w-.56,.18,d-.56),eps,g,0,-.24);alca(g,w*.2,.2);for(const s of[-1,1])trava(g,s*(w/2-.3),-.08,d/2+.13);return g};
/* caixa fechada, com o que vai na frente */
function termica(w,h,d,frente){const g=new THREE.Group(),hc=h*.76,ht=h-hc;M(bloco(w,hc,d),verm,g,0,-ht/2,0);M(bloco(w-.04,.05,d-.04),preto,g,0,h/2-ht,0);M(bloco(w+.09,ht,d+.09),verm,g,0,h/2-ht/2,0);
 alca(g,w*.22,h/2);for(const s of[-1,1])trava(g,s*(w/2-.3),h/2-ht,d/2+.08);etiqueta(g,w-.34,hc-.16,frente,-ht/2,d/2+.006);return g}
const losango=(g,x,y,r,t)=>{g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle='#fdfbf6';g.fillRect(-r,-r,r*2,r*2);g.lineWidth=9;g.strokeStyle='#14100e';g.strokeRect(-r+10,-r+10,r*2-20,r*2-20);g.restore();txt(g,t,x,y+18,r*.38,700)};
/* camada de gelo seco: pastilhas brancas */
function geloSeco(w,d,n){const gs=F({color:'#f3f9ff',roughness:.6,emissive:'#9fc4dc',emissiveIntensity:.16,clearcoat:.3}),m=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.1,.22,4,10),gs,n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){o.position.set((alea()-.5)*w,(alea()-.5)*.34,(alea()-.5)*d);o.rotation.set(alea()*6.3,alea()*6.3,alea()*6.3);o.scale.setScalar(.8+alea()*.45);o.updateMatrix();m.setMatrixAt(i,o.matrix)}return m}
function vapor(pai,n,w,y){const L=Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:nevoa,transparent:true,depthWrite:false,opacity:0}));s.renderOrder=8;pai.add(s);return{s,f:alea(),x:(alea()-.5)*w,v:.1+alea()*.08,r:.9+alea()*1.1}});
 return t=>{for(const q of L){const k=(q.f+t*q.v)%1;q.s.position.set(q.x*(1+k*.5),y+.3-k*1.3,1.1+k*.3);q.s.scale.setScalar(q.r*(.6+k));q.s.material.opacity=.42*sin(k*PI)}}}
await respira();

/* ---------- um conjunto por etapa ---------- */
const E=[],marcas={},novo=()=>{const g=new THREE.Group();g.visible=false;cena.add(g);const e={g,a:0,ex:0,t:0,giro:[],anima:null};E.push(e);return e};
const incl=(o,x=.34,y=-.42)=>{o.rotation.set(x,y,0);o.userData.y=y;return o};
E.push(null);   // etapa 0: a capa é a foto
/* 1. doação: a bolsa de sangue total com o tubo de coleta, e as amostras do mesmo doador */
{const e=novo(),b=bolsa('total',2.9,4,rotulo('SANGUE TOTAL','','22 °C ou 1 a 10 °C','#8e0f1c'));b.position.set(X(1050),Y(500),0);e.g.add(b);
 const curva=new THREE.CatmullRomCurve3([[0,2.3,0],[.5,3.05,.1],[1.5,2.8,.2],[2,1.6,.3],[1.75,.2,.35],[2.3,-.7,.4],[2.05,-1.7,.4]].map(p=>new THREE.Vector3(...p)));M(new THREE.TubeGeometry(curva,90,.055,8),cano,b);M(new THREE.CylinderGeometry(.03,.09,.6,10),metal,b,2.02,-1.98,.4);
 const r=estante(e.g);r.position.set(X(1335),Y(760),.4);incl(r,.2,-.3);sombra(e.g,5.4,1.1,Y(790)).position.x=X(1180);
 marcas.d1=marca(b,.9,.5,.5);marcas.d2=marca(r,.75,1.5,.3);e.giro=[b,r];e.anima=t=>{b.rotation.z=.035*sin(t*.9);b.rotation.y=(b.userData.gy||0)+.12*sin(t*.5)}}
await respira();
/* 2. sorologia: as amostras seguem em embalagem tripla, UN 3373 */
{const e=novo(),r=estante(e.g);r.position.set(X(940),Y(640),0);r.scale.setScalar(1.05);incl(r,.2,-.3);
 const c=termica(2.4,1.95,1.8,(g,w,h)=>{txt(g,'Biologística',w/2,h*.17,66,700,'#fff');losango(g,w/2,h*.55,h*.23,'UN 3373');txt(g,'SUBSTÂNCIA BIOLÓGICA, CATEGORIA B',w/2,h*.97,34,700,'#fff')});c.position.set(X(1210),Y(580),0);incl(c);e.g.add(c);
 sombra(e.g,5.6,1.1,Y(720)).position.x=X(1080);marcas.s1=marca(r,0,0,0);marcas.s2=marca(c,0,0,0);e.giro=[r,c]}
/* 3. fracionamento: a centrífuga gira e a bolsa vira três */
{const e=novo(),cf=new THREE.Group();cf.position.set(X(1330),Y(330),-.6);incl(cf,.78,0);e.g.add(cf);
 M(new THREE.CylinderGeometry(1.75,1.55,1.05,48,1,true),F({color:'#e9e7e4',roughness:.3,clearcoat:.8,side:2}),cf,0,-.2);M(new THREE.CircleGeometry(1.55,48),F({color:'#5b5f68',roughness:.45,metalness:.6}),cf,0,-.7).rotation.x=-PI/2;M(new THREE.TorusGeometry(1.75,.11,14,60),branco,cf,0,.34).rotation.x=PI/2;
 const rot=new THREE.Group();cf.add(rot);M(new THREE.CylinderGeometry(.28,.34,.5,24),metal,rot,0,-.35);
 for(let i=0;i<4;i++){const a=i*PI/2,b=new THREE.Group();b.rotation.y=a;rot.add(b);M(new THREE.BoxGeometry(1.1,.12,.16),metal,b,.65,-.35);const s=bolsa('total',.55,.75,null,{rotular:false});s.position.set(1.12,-.18,0);s.rotation.set(0,PI/2,-.5);b.add(s)}
 const tres=[['ch','HEMÁCIAS','CH','1 a 10 °C','#8e0f1c',1],['plaq','PLAQUETAS','CP','20 a 24 °C','#a9781a',.95],['plasma','PLASMA','PFC','congelado','#1f6c9c',.9]].map(([tp,a,b,f,c,o],i)=>{const s=bolsa(tp,1.9,2.6,rotulo(a,b,f,c),{opaco:o});e.g.add(s);marcas['f'+(i+1)]=marca(s,0,0,0);return s});
 e.giro=[...tres];e.anima=(t,dt,ex)=>{rot.rotation.y+=dt*(calmo.matches?0:2+9*(1-ex));tres.forEach((s,i)=>{const k=suave(ex*1.5-i*.25);s.position.set(lerp(X(1330),X(1000+i*330),k),lerp(Y(330),Y(650),k),lerp(-.6,.2,k));s.scale.setScalar(lerp(.25,1,k));s.rotation.y=(s.userData.gy||0)+.1*sin(t*.6+i*2)})}}
await respira();
/* as caixas em camadas: cada peça sobe até o seu lugar */
function pilha(e,itens){const L=itens.map(([o,x,y0,y1,z=0,inc=true])=>{if(inc)incl(o,.3,-.4);e.g.add(o);return{o,x,y0,y1,z}});e.giro=L.map(q=>q.o);
 return ex=>L.forEach((q,i)=>{const k=suave(ex*1.6-i*.6/max(1,L.length-1));q.o.position.set(X(q.x),lerp(Y(q.y0),Y(q.y1),k),q.z)})}
const trio=(fab,dx,dz=0)=>{const g=new THREE.Group();for(let i=0;i<3;i++){const q=fab(i);q.position.set((i-1)*dx,0,dz);g.add(q)}return g};
const gGel=almofada(1.02,.78,.3),gM=F({map:gelTex,roughness:.2,clearcoat:1}),deitado=()=>{const q=M(gGel,gM);q.rotation.x=-PI/2;return q};
const panos=()=>{const g=new THREE.Group();M(new THREE.BoxGeometry(3.1,.07,1.5),manta,g);M(new THREE.BoxGeometry(3,.06,1.45),manta,g,.05,.09,0);return g};
const saco=(tp,rot,opc)=>{const g=new THREE.Group();M(almofada(3.2,2.1,.95,20,20),plastico,g).renderOrder=6;for(let i=0;i<4;i++){const s=bolsa(tp,1.25,1.65,i===3?rot:null,{...opc,rotular:i===3});s.position.set(-.9+i*.6,0,-.3+i*.2);s.rotation.z=(i-1.5)*-.05;g.add(s)}return g};
/* 4. hemácias: gelo reciclável em cima e embaixo, separado por mantas */
{const e=novo(),cx=new THREE.Group();cx.add(isopor(3.9,1.9,2.2));const bx=trio(deitado,1.1);bx.position.y=-.62;cx.add(bx);
 const cim=trio(deitado,1.1),m1=panos(),m2=panos(),s=saco('ch',rotulo('HEMÁCIAS','CH','1 a 10 °C','#8e0f1c')),tp=tampaIso(3.9,2.2);
 const sobe=pilha(e,[[cx,1120,800,800],[m1,1120,780,655,.1],[s,1120,780,530,.1],[m2,1120,780,400,.1],[cim,1120,780,315,.1],[tp,1120,790,215]]);
 marcas.h1=marca(cim,1.6,0,.2);marcas.h2=marca(m2,1.55,0,.4);marcas.h3=marca(s,1.4,0,.4);marcas.h4=marca(cx,1.95,-.3,1);sombra(e.g,6.4,1.2,Y(925)).position.x=X(1120);e.anima=(t,dt,ex)=>sobe(ex)}
await respira();
/* 5. plaquetas: sem gelo; a caixa só isola, e as bolsas balançam */
{const e=novo(),cx=new THREE.Group();cx.add(isopor(3.9,2.1,2.2));const s=saco('plaq',rotulo('PLAQUETAS','CP','20 a 24 °C','#a9781a'),{opaco:.95}),tp=tampaIso(3.9,2.2);
 const sobe=pilha(e,[[cx,1120,760,760],[s,1120,740,480,.1],[tp,1120,750,250]]);
 marcas.p1=marca(s,1.45,0,.4);marcas.p2=marca(cx,1.95,-.2,1);marcas.p3=marca(tp,1.95,0,1);sombra(e.g,6.4,1.2,Y(900)).position.x=X(1120);e.anima=(t,dt,ex)=>{sobe(ex);if(!calmo.matches)s.rotation.z=.07*sin(t*2.1)*ex}}
/* 6. plasma e crio: congelados, com gelo seco embaixo e em cima */
{const e=novo(),cx=new THREE.Group();cx.add(isopor(4.1,2,2.3,.55,'UN 1845'));const fundo=geloSeco(3.3,1.5,110);fundo.position.y=-.6;cx.add(fundo);
 const m1=panos(),m2=panos(),s=saco('plasma',rotulo('PLASMA','PFC','-20 °C ou menos','#1f6c9c'),{gelada:true,opaco:.96}),cim=new THREE.Group(),tp=tampaIso(4.1,2.3);cim.add(geloSeco(3.3,1.5,110));
 const sobe=pilha(e,[[cx,1120,800,800],[m1,1120,780,655,.1],[s,1120,780,530,.1],[m2,1120,780,400,.1],[cim,1120,780,310,.1],[tp,1120,790,205]]);
 marcas.c1=marca(cim,1.65,0,.3);marcas.c2=marca(s,1.4,0,.4);marcas.c3=marca(cx,2.05,-.3,1);sombra(e.g,6.6,1.2,Y(930)).position.x=X(1120);
 const nv=new THREE.Group();e.g.add(nv);const va=vapor(nv,16,3.4,0);nv.position.set(X(1120),Y(760),0);
 e.anima=(t,dt,ex)=>{sobe(ex);va(calmo.matches?7:t)}}
await respira();
/* 7. entrega: cada faixa em sua caixa, para hemonúcleos e hospitais */
{const e=novo(),cx=(a,b,cor,px,py,z)=>{const c=termica(2.25,1.7,1.7,(g,w,h)=>{txt(g,'Biologística',w/2,h*.19,66,700,'#fff');g.fillStyle='#fbf8f1';g.beginPath();g.roundRect(70,h*.27,w-140,h*.71,18);g.fill();g.fillStyle=cor;g.fillRect(70,h*.34,w-140,h*.25);txt(g,a,w/2,h*.52,a.length>10?58:68,700,'#fff');txt(g,b,w/2,h*.85,b.length>12?60:80,700,cor)});c.position.set(X(px),Y(py),z);incl(c,.3,-.4);e.g.add(c);return c};
 const L=[cx('HEMÁCIAS','1 a 10 °C','#8e0f1c',945,725,0),cx('PLAQUETAS','20 a 24 °C','#a9781a',1215,725,.2),cx('PLASMA','congelado','#1f6c9c',1080,478,0)];
 sombra(e.g,6.4,1.2,Y(830)).position.x=X(1080);e.giro=L;const base=L.map(c=>c.position.y);e.anima=(t,dt,ex)=>L.forEach((c,i)=>{c.position.y=base[i]+(1-suave(ex*1.6-i*.3))*7})}
await respira();

/* ---------- comandos ---------- */
let n=0,ligado=false,pega=false,dy=0,vy=0,W=1920,H=1080,nasce=-1,sono=false;
const sonda=new THREE.Raycaster(),alvo=new THREE.Vector2(),v=new THREE.Vector3();
function mede(){if(sono)return;W=1920+2*medida.sx;H=1080+2*medida.sy;R.setPixelRatio(min(devicePixelRatio||1,1.6)*medida.s);R.setSize(W,H,false);cam.aspect=W/H;cam.position.set(0,0,H/200/tan(FOV*PI/360));cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
function posa(t,dt){for(let i=1;i<E.length;i++){const e=E[i],on=i===n;
 e.a=clamp(e.a+(on?dt/.8:-dt/.45),0,1);if(on&&e.a>.55)e.ex=clamp(e.ex+dt/1.5,0,1);if(!on&&!e.a)e.ex=0;e.g.visible=e.a>0;if(!e.a)continue;
 const s=suave(e.a);e.g.position.y=(s-1)*(on?11:13);
 for(const o of e.giro){o.userData.gy=on?dy:o.userData.gy;if(o.userData.y!==undefined)o.rotation.y=o.userData.y+(o.userData.gy||0);else o.rotation.y=o.userData.gy||0}
 e.anima?.(t,dt,e.ex)}}
function quadro(t,dt,pula){if(!ligado)return;if(!pega){dy+=vy*dt*60;vy*=pow(.93,dt*60);dy=lerp(dy,0,1-Math.exp(-dt*1.6))}
 posa(t,calmo.matches?9:pula?dt*4:dt);if(!pula)R.render(cena,cam)}
function ir(i,ja){if(i!==n){dy=0;vy=0}n=i;if(ja)for(let k=1;k<E.length;k++){const e=E[k];e.a=+(k===n);e.ex=+(k===n)}}
function toca(x,y){if(!n)return 0;alvo.set((x+medida.sx)/W*2-1,1-(y+medida.sy)/H*2);sonda.setFromCamera(alvo,cam);return sonda.intersectObject(E[n].g,true).some(o=>o.object.isMesh&&o.object.material.map!==sombraT)?min(E.length-1,n+1):0}
mede();for(let k=1;k<E.length;k++){E[k].g.visible=true;E[k].anima?.(0,.016,1);await R.compileAsync(cena,cam);E[k].g.visible=false;await respira()}
el.append(tela);
return{ir,quadro,mede,toca,liga(){ligado=true;sono=false;mede()},desliga(){ligado=false;pega=false;vy=0},
 dorme(on){if(on===sono)return;sono=on;if(!on)mede();else{R.setPixelRatio(1);R.setSize(8,8,false)}},
 descarta(){ligado=false;const joga=o=>{if(o?.isTexture){o.dispose();const i=o.image;if(i?.getContext)i.width=i.height=0}};cena.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){for(const k in m)joga(m[k]);m.dispose()}});cena.environment?.dispose();R.dispose();R.forceContextLoss();tela.width=tela.height=0;tela.remove()},
 pega(){pega=true;vy=0},gira(mx){vy=mx*.0055;dy=clamp(dy+vy,-1.1,1.1)},solta(){pega=false},
 get chegou(){return n>0&&E[n].a>.98&&E[n].ex>.93},get defrente(){return abs(dy)<.7},get empilhou(){return false},
 ancora(k){const o=marcas[k];if(!o)return{x:0,y:0};o.getWorldPosition(v);v.project(cam);return{x:(v.x+1)/2*W-medida.sx,y:(1-v.y)/2*H-medida.sy}},tela}
}
