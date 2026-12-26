/* cilindro.js: dry shipper em 3D. Modelagem, materiais, luz e roteiro são os da página original.
   O modelo não conhece a página: recebe o elemento onde montar e obedece à cena. Coordenadas em px do palco (1920x1080). */
import {borra} from '../borra.js';
import * as THREE from 'three';
import {Reflector} from '../lib/Reflector.js';
const {sin,cos,PI,min,max,abs,hypot}=Math,rad=g=>g*PI/180,IMG=n=>new URL('../img/'+n,import.meta.url).href;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>min(b,max(a,v));
const suave=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
const V2=(x,y)=>new THREE.Vector2(x,y),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
/* medida: {s,sx,sy} do palco; calmo: movimento reduzido; respira: devolve a vez ao navegador entre as partes pesadas */
export async function monta(el,{medida,calmo,respira=()=>new Promise(r=>requestAnimationFrame(()=>r()))}){
const doc=el.ownerDocument,tela=doc.createElement('canvas');tela.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block';
const R=new THREE.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,1,90);cam.layers.enable(1);
cena.fog=new THREE.Fog(0x2a0610,19,40);

const logo=new Image();logo.src=IMG('logo_3d.png');await Promise.all([logo.decode().catch(()=>0),doc.fonts.load('700 40px Mona','Ã'),doc.fonts.load('400 40px Mona','Ã')]);
/* ---------- texturas ---------- */
const tex=(w,h,f)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
let sm=7;const alea=()=>(sm=(sm*16807)%2147483647)/2147483647;
const grao=tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=118+alea()*36;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);g.globalAlpha=.5;g.filter='blur(1.2px)';g.drawImage(g.canvas,0,0);borra(g,1)});
grao.wrapS=grao.wrapT=THREE.RepeatWrapping;grao.repeat.set(14,10);
const poro=tex(256,256,(g,w,h)=>{g.fillStyle='#c9c9c9';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const v=alea()*120|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;g.beginPath();g.arc(alea()*w,alea()*h,.6+alea()*2.4,0,7);g.fill()}});
poro.wrapS=poro.wrapT=THREE.RepeatWrapping;poro.repeat.set(3,3);
const furos=tex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#4b5157';for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.beginPath();g.arc((x+(y%2?.75:.25))*32,(y+.5)*32,6.5,0,7);g.fill()}});
furos.wrapS=furos.wrapT=THREE.RepeatWrapping;furos.repeat.set(2,5);furos.colorSpace=THREE.SRGBColorSpace;
const nevoa=tex(128,128,(g,w,h)=>{for(let i=0;i<26;i++){const x=64+(alea()-.5)*56,y=64+(alea()-.5)*56,r=14+alea()*26,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.13)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}
 g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(64,64,10,64,64,63);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
await respira();

/* ---------- luz de estúdio ---------- */
{const s=new THREE.Scene(),cx=(w,h,x,y,z,c,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(f),side:2}));m.position.set(x,y,z);m.lookAt(0,1.5,0);s.add(m)};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:0x2a0c12,side:1})));
 cx(3.6,11,-9,4,5,'#fff3e2',7.5);cx(1.1,12,9.5,4,1.5,'#ffc98d',9);cx(9,6,0,12,2,'#fff',2.6);cx(2,9,6,3,-9,'#ff8f73',3.2);cx(16,3,0,-5,8,'#5a1420',1.2);
 const g=new THREE.PMREMGenerator(R);cena.environment=g.fromScene(s,.025).texture;cena.environmentIntensity=.82;g.dispose()}
const chave=new THREE.DirectionalLight('#fff0dc',2.3);chave.position.set(-6.5,11,8);chave.target.position.set(1,2,0);chave.castShadow=true;
Object.assign(chave.shadow.camera,{left:-8,right:8,top:9,bottom:-6,near:2,far:32});chave.shadow.mapSize.set(2048,2048);chave.shadow.bias=-.0005;chave.shadow.normalBias=.03;chave.shadow.radius=7;
const contra=new THREE.DirectionalLight('#ff9a6b',1.7);contra.position.set(7,6,-8);
cena.add(chave,chave.target,contra);

/* ---------- materiais ---------- */
const F=(c,r,m=0,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
const azul=F('#0f2a80',.42,0,{clearcoat:.4,clearcoatRoughness:.36,bumpMap:grao,bumpScale:.55}),
 azulTampa=F('#12369f',.34,0,{clearcoat:.6,clearcoatRoughness:.25}),
 branco=F('#ece8de',.34,0,{clearcoat:.75,clearcoatRoughness:.22}),
 corte=F('#f7f3ea',.4,.1),aco=F('#cfd2d6',.3,.95),acoCorte=F('#dfe3e8',.26,.9),
 preto=F('#111316',.55),borracha=F('#17191c',.7),
 espuma=F('#e6d3a6',.92,0,{bumpMap:grao,bumpScale:1.1}),
 absor=F('#b9ad97',1,0,{bumpMap:poro,bumpScale:2.2,emissive:'#8fd0ff',emissiveIntensity:0}),
 tubo=F('#e9edf2',.34,.55,{map:furos,emissive:'#a9dcff',emissiveIntensity:0,side:2}),
 vidro=F('#eaf6ff',.08,0,{transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,side:2});
await respira();

/* ---------- geometria ---------- */
const raio=pts=>{const o=[];pts=pts.filter((p,i)=>!i||hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>1e-4);pts.forEach((p,i)=>{const r=p[2]||0,a=pts[i-1],b=pts[i+1];if(!r||!a||!b)return o.push(V2(p[0],p[1]));
 const la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]),d=min(r,la*.49,lb*.49),A=[p[0]+(a[0]-p[0])/la*d,p[1]+(a[1]-p[1])/la*d],B=[p[0]+(b[0]-p[0])/lb*d,p[1]+(b[1]-p[1])/lb*d];
 for(let k=0;k<=7;k++){const t=k/7,q=1-t;o.push(V2(q*q*A[0]+2*q*t*p[0]+t*t*B[0],q*q*A[1]+2*q*t*p[1]+t*t*B[1]))}});return o};
const soma=(g,m,passo)=>{m.castShadow=m.receiveShadow=true;m.userData.passo=passo;g.add(m);return m};
/* torneia um perfil; se for parcial, fecha as duas faces do corte */
const torno=(g,pts,mat,passo,f0=0,fl=PI*2,face)=>{const q=raio(pts);soma(g,new THREE.Mesh(new THREE.LatheGeometry(q,max(12,Math.round(112*fl/(PI*2))),f0,fl),mat),passo);
 if(fl<PI*2-.01)for(const f of[f0,f0+fl]){const s=new THREE.ShapeGeometry(new THREE.Shape(q));s.rotateY(f-PI/2);const m=(face||mat).clone();m.side=2;soma(g,new THREE.Mesh(s,m),passo)}};
const caixa=(w,h,d,r,mat)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
 const b=min(.022,d*.3),g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-d/2+b);return new THREE.Mesh(g,mat)};
const FC=rad(15),CORTE=rad(124),A0=FC+CORTE/2,AL=PI*2-CORTE;            // abertura virada para a câmera
const ponto=(g,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);return o},polar=(r,f,y)=>[r*sin(f),y,r*cos(f)];
const marca={};

/* estojo */
const estojo=new THREE.Group(),tampaE=new THREE.Group();cena.add(estojo);estojo.add(tampaE);
torno(estojo,[[0,0],[1.62,0,.14],[1.62,.55,.3],[1.45,4.08,.1],[1.66,4.16,.05],[1.66,4.38,.05],[1.3,4.38,.05],[1.25,.2,.1],[0,.2]],azul,1);
tampaE.position.y=4.39;
torno(tampaE,[[1.27,0,.02],[1.72,0,.05],[1.72,.5,.13],[1.47,.56,.12],...Array.from({length:19},(_,i)=>{const a=i/18*PI/2;return[1.4*cos(a),.6+1.02*sin(a)]}),[0,1.5],...Array.from({length:12},(_,i)=>{const a=PI/2-i/11*PI/2;return[1.29*cos(a),.55+.95*sin(a)]}),[1.27,0,.02]],azul,1);
const travas=[];
for(const f of[FC,FC+rad(120),FC+rad(240)]){const g=new THREE.Group();g.rotation.y=f;tampaE.add(g);
 const b=caixa(.4,.2,.12,.04,aco);b.position.set(0,.2,1.75);soma(g,b,1);
 const e=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.46,16),aco);e.rotation.z=PI/2;e.position.set(0,.12,1.82);soma(g,e,1);
 const l=new THREE.Group();l.position.set(0,.12,1.82);g.add(l);travas.push(l);
 const t=caixa(.21,1.06,.085,.05,borracha);t.position.set(0,-.5,-.02);soma(l,t,1);
 for(const y of[-.3,-.62]){const n=caixa(.27,.09,.12,.03,borracha);n.position.set(0,y,-.02);soma(l,n,1)}
 const c=new THREE.Mesh(new THREE.CapsuleGeometry(.062,.42,6,14),borracha);c.rotation.z=PI/2;c.position.set(0,-1.06,.02);soma(l,c,1);
 if(f===FC)marca.trava=ponto(l,.13,-.42,.05);
 const k=new THREE.Group();k.rotation.y=f;estojo.add(k);const u=caixa(.62,.86,.2,.07,azul);u.position.set(0,3.42,1.47);u.rotation.x=-.05;soma(k,u,1);
 const h=caixa(.34,.12,.12,.03,aco);h.position.set(0,3.62,1.6);soma(k,h,1)}
for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.13,.028,10,28),aco);h.position.set(1.83*s*cos(FC),.42,-1.83*s*sin(FC));h.rotation.y=FC;soma(tampaE,h,1)}

await respira();

/* cilindro */
const cil=new THREE.Group(),fixo=new THREE.Group(),cunha=new THREE.Group(),tampaC=new THREE.Group(),caneca=new THREE.Group(),alca=new THREE.Group();
cena.add(cil);cil.add(fixo,cunha,tampaC,caneca,alca);
const nerv=[];for(let i=0;i<=84;i++){const t=i/84;nerv.push([1.004+.02*(.5-.5*cos(t*7*PI*2)),1.62+t*1.3])}
const casco=[[0,0],[1,0,.13],[1,1.58],...nerv,[1,2.96],[1,3.62,.02],...Array.from({length:12},(_,i)=>{const a=i/11*PI/2;return[.62+.38*cos(a),3.68+.4*sin(a)]}),[.47,4.1,.05],[.47,4.36,.03],[.405,4.36,.02],[.405,4.03,.05],[.6,4.01,.05],...Array.from({length:8},(_,i)=>{const a=PI/2-i/7*PI/2;return[.6+.35*cos(a),3.66+.35*sin(a)]}),[.95,.06,.1],[0,.06]],
 miolo=[[0,.17],[.84,.17,.13],[.84,3.5,.32],[.375,3.84,.08],[.375,4.4,.015],[.345,4.4,.015],[.345,3.8,.06],[.805,3.46,.3],[.805,.21,.1],[0,.21]],
 manta=[[.352,.24,.02],[.79,.24,.07],[.79,3.4,.24],[.352,3.66,.05],[.352,.24]],
 liso=[[.33,.24],[.345,.24],[.345,3.78],[.33,3.78],[.33,.24]];
const vira=[];                                                              // materiais que somem com a tampa do corte
for(const[g,f0,fl,m]of[[fixo,A0,AL,x=>x],[cunha,FC-CORTE/2,CORTE,x=>{const c=x.clone();vira.push(c);return c}]]){
 torno(g,casco,m(branco),2,f0,fl,m(corte));torno(g,miolo,m(acoCorte),3,f0,fl,m(acoCorte));torno(g,manta,g===fixo?absor:m(absor),3,f0,fl,g===fixo?absor:m(absor));torno(g,liso,g===fixo?tubo:m(tubo),3,f0,fl)}
cunha.traverse(o=>{if(o.isMesh&&!vira.includes(o.material))vira.push(o.material)});
const facesAbs=[];fixo.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.material.emissive.getHex()===absor.emissive.getHex())facesAbs.push(o.material)});
{const t=tex(1280,2141,(g,w,h)=>{const L=1160,A=logo.width?L*logo.height/logo.width:0;if(A)g.drawImage(logo,(w-L)/2-20,12,L,A);g.fillStyle='#23262b';g.textAlign='center';g.font='700 128px Arial,sans-serif';g.fillText('DRY SHIPPER',w/2,1748);g.font='600 66px Arial,sans-serif';g.letterSpacing='6px';g.fillText('VAPOR SHIPPER',w/2,1856)});t.colorSpace=THREE.SRGBColorSpace;
 const m=F('#fff',.4,0,{map:t,transparent:true,depthWrite:false,clearcoat:.5});m.userData.tinta=1;vira.push(m);
 const e=new THREE.Mesh(new THREE.CylinderGeometry(1.005,1.005,2.7,48,1,true,FC-rad(46),rad(92)),m);e.position.y=2.16;e.renderOrder=2;cunha.add(e);
 /* tinta some nas nervuras: duas faixas lisas bastam */}
/* tampa com rolha */
torno(tampaC,[[0,0],[.66,0,.04],[.66,.3,.03],[.6,.32,.02],[0,.32]],preto,3);
torno(tampaC,[[0,.32],[.64,.32,.03],[.64,.62,.14],[.5,.72,.2],[0,.75]],azulTampa,3);
for(let i=0;i<10;i++){const d=caixa(.1,.17,.05,.02,preto);d.position.set(...polar(.66,i*PI/5,.15));d.rotation.y=i*PI/5;soma(tampaC,d,3)}
torno(tampaC,[[0,-1.12],[.29,-1.12,.04],[.31,0],[0,0]],espuma,3);
/* alça */
{const pts=[V3(-.93,0,0),V3(-.93,.9,0),V3(-.62,1.36,0),V3(.62,1.36,0),V3(.93,.9,0),V3(.93,0,0)],c=[];
 pts.forEach((p,i)=>{const a=pts[i-1],b=pts[i+1];if(!a||!b)return c.push(p);const A=p.clone().lerp(a,.16/p.distanceTo(a)),B=p.clone().lerp(b,.16/p.distanceTo(b));for(let k=0;k<=5;k++){const t=k/5;c.push(A.clone().lerp(p,t).lerp(p.clone().lerp(B,t),t))}});
 alca.position.y=3.96;soma(alca,new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c,false,'centripetal'),160,.034,12),aco),2);
 const gr=new THREE.Mesh(new THREE.LatheGeometry(Array.from({length:61},(_,i)=>V2(i%60?.068+.009*cos(i*.95):0,-.5+i/60)),24),borracha);gr.rotation.z=PI/2;gr.position.y=1.36;soma(alca,gr,2);
 for(const s of[-1,1]){const b=caixa(.17,.34,.07,.05,aco);b.rotation.y=PI/2;b.position.set(.97*s,-.04,0);soma(alca,b,2);const q=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.09,18),aco);q.rotation.z=PI/2;q.position.set(1.03*s,0,0);soma(alca,q,2);const o=caixa(.2,.3,.16,.04,branco);o.position.set(.94*s,3.86,0);soma(cil,o,2)}}
/* caneca e palhetas */
torno(caneca,[[0,0],[.25,0,.03],[.25,2.3],[.236,2.3],[.236,.03,.02],[0,.03]],vidro,4);
{const a=new THREE.Mesh(new THREE.TorusGeometry(.245,.014,10,48),aco);a.rotation.x=PI/2;a.position.y=2.3;soma(caneca,a,4);const f=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.05,40),aco);f.position.y=.03;soma(caneca,f,4);
 const h=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,3.1,10),aco);h.position.set(-.225,1.55,-.03);soma(caneca,h,4);
 const pos=[];for(let r=0;r<4;r++)for(let i=0;i<(r?r*6:1);i++){const f=i/(r*6||1)*PI*2+r*.4;pos.push([r*.057*sin(f),r*.057*cos(f)])}
 const cor=['#F2A64A','#BE1E2D','#4FA3D9','#F3E2BC','#3FA37A','#E9E4F2','#E07B39'],o=new THREE.Object3D(),
  a1=new THREE.InstancedMesh(new THREE.CylinderGeometry(.022,.022,1.78,12),F('#fff',.25,0,{clearcoat:1}),pos.length),a2=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0235,.0235,.34,12),F('#fff',.35,0,{clearcoat:.6}),pos.length);
 pos.forEach(([x,z],i)=>{const y=(alea()-.5)*.16;o.position.set(x,.98+y,z);o.updateMatrix();a1.setMatrixAt(i,o.matrix);a1.setColorAt(i,new THREE.Color(cor[i%7]).lerp(new THREE.Color('#fffaf0'),.72));o.position.y=1.93+y;o.updateMatrix();a2.setMatrixAt(i,o.matrix);a2.setColorAt(i,new THREE.Color(cor[(i*3)%7]))});
 soma(caneca,a1,4);soma(caneca,a2,4)}
/* datalogger: fica em cima da tampa, dentro do estojo; o fio entra pela boca e o sensor desce pela rolha */
const dl=new THREE.Group(),visor=doc.createElement('canvas');visor.width=560;visor.height=816;tampaC.add(dl);
const plast=F('#e8ebec',.36,0,{clearcoat:.5,clearcoatRoughness:.3}),visorT=new THREE.CanvasTexture(visor);visorT.colorSpace=THREE.SRGBColorSpace;visorT.anisotropy=8;let lido='';
function escreve(v,vivo=1){const s=(v<0?'−':'')+abs(v).toFixed(1).replace('.',',');if(s+vivo===lido)return;lido=s+vivo;const g=visor.getContext('2d'),w=560,h=816;g.fillStyle='#f6f7f6';g.fillRect(0,0,w,h);g.fillStyle='#BE1E2D';g.textAlign='center';g.font='800 60px Mona,Arial';g.fillText('DATALOGGER',w/2,96);
 g.fillStyle='#0d1417';g.beginPath();g.roundRect(44,146,w-88,376,26);g.fill();g.fillStyle='#d9f2ff';g.font='700 134px Mona,Arial';g.fillText(s,w/2-6,356);g.font='600 62px Mona,Arial';g.fillText('°C',w/2,456);
 g.fillStyle=vivo?'#ff5a4c':'#5d6b70';g.beginPath();g.arc(92,192,15,0,7);g.fill();g.fillStyle='#8fa9b3';g.font='600 38px Mona,Arial';g.textAlign='left';g.fillText('gravando',120,206);
 for(const x of[168,392]){g.fillStyle='#d5dbdd';g.beginPath();g.roundRect(x-94,590,188,112,56);g.fill()}g.fillStyle='#3a474c';g.beginPath();g.moveTo(150,620);g.lineTo(196,646);g.lineTo(150,672);g.fill();g.fillRect(370,624,44,44);visorT.needsUpdate=true}
escreve(-178);
{const b=caixa(.64,.94,.18,.09,plast);soma(dl,b,6);const f=new THREE.Mesh(new THREE.PlaneGeometry(.55,.8),F('#fff',.3,0,{map:visorT,clearcoat:.8,clearcoatRoughness:.12}));f.position.z=.0925;soma(dl,f,6);f.castShadow=false;
 const e=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.12,18),preto);e.rotation.z=PI/2;e.position.set(.37,-.26,0);soma(dl,e,6);marca.logger=ponto(dl,.3,.2,.1)}
/* fio: refeito só quando o aparelho se mexe */
const fioG=new THREE.BufferGeometry(),fio=new THREE.Mesh(fioG,F('#f4f5f3',.45)),FN=56,FR=7,fioP=new Float32Array((FN+1)*FR*3),fioM=new Float32Array((FN+1)*FR*3);{const ix=[];for(let i=0;i<FN;i++)for(let j=0;j<FR;j++){const a=i*FR+j,b=i*FR+(j+1)%FR,c=a+FR,d=b+FR;ix.push(a,c,b,b,c,d)}fioG.setIndex(ix);fioG.setAttribute('position',new THREE.BufferAttribute(fioP,3));fioG.setAttribute('normal',new THREE.BufferAttribute(fioM,3));fio.frustumCulled=false;soma(tampaC,fio,6)}
const fa=V3(0,0,0),fb=V3(0,0,0),fc=V3(0,0,0),fd=V3(0,0,0),fe=V3(0,0,0),curvaF=new THREE.CatmullRomCurve3([fa,fb,fc,fd,fe],false,'centripetal');let fioK='';
function puxaFio(solto){const chave=dl.position.toArray().concat(dl.rotation.x,dl.rotation.y,dl.rotation.z,solto).map(v=>v.toFixed(3)).join();if(chave===fioK)return;fioK=chave;dl.updateMatrix();fa.set(.42,-.26,0).applyMatrix4(dl.matrix);fb.set(.74,-.3-.1*solto,.02).applyMatrix4(dl.matrix);
 fc.set(lerp(.86,1.02,solto),lerp(.42,.7,solto),lerp(.42,.5,solto));fd.set(.74,.06,.4);fe.set(.5,.03,.27);
 const q=V3(0,0,0),tg=V3(0,0,0),n1=V3(0,0,0),n2=V3(0,0,0),up=V3(.2,.3,1).normalize();for(let i=0;i<=FN;i++){curvaF.getPoint(i/FN,q);curvaF.getTangent(i/FN,tg);n1.crossVectors(up,tg).normalize();n2.crossVectors(tg,n1);for(let j=0;j<FR;j++){const a=j/FR*PI*2,c=cos(a),d=sin(a),k=(i*FR+j)*3;fioM[k]=n1.x*c+n2.x*d;fioM[k+1]=n1.y*c+n2.y*d;fioM[k+2]=n1.z*c+n2.z*d;fioP[k]=q.x+fioM[k]*.024;fioP[k+1]=q.y+fioM[k+1]*.024;fioP[k+2]=q.z+fioM[k+2]*.024}}
 fioG.attributes.position.needsUpdate=fioG.attributes.normal.needsUpdate=true}
{const h=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.52,10),F('#f4f5f3',.45));h.position.set(.12,-1.36,.06);soma(tampaC,h,6);const b=new THREE.Mesh(new THREE.CapsuleGeometry(.027,.12,5,12),aco);b.position.set(.12,-1.66,.06);soma(tampaC,b,6);marca.sensor=ponto(tampaC,.14,-1.6,.09);marca.fio=ponto(tampaC,.86,.42,.46)}
const frio=new THREE.PointLight('#c4e8ff',0,5,1.6);frio.position.set(...polar(.75,FC,2.5));cil.add(frio);
const frio2=new THREE.PointLight('#d8f1ff',0,4,1.6);frio2.position.set(0,4.5,.25);cil.add(frio2);
Object.assign(marca,{placa:ponto(estojo,...polar(1.6,FC+rad(38),1.5)),tampa:ponto(tampaC,.62,.5,.1),rolha:ponto(tampaC,.3,-.62,.05),casco:ponto(cil,...polar(1,FC+rad(50),1.2)),
 vacuo:ponto(cil,...polar(.895,A0,2.72)),absorvente:ponto(cil,...polar(.6,A0,1.45)),palhetas:ponto(caneca,.16,2.02,.1),boca:ponto(cil,.72,4.42,.3)});
await respira();

/* chão: reflexo, sombra */
const chao=new Reflector(new THREE.PlaneGeometry(40,40),{textureWidth:1024,textureHeight:1024,multisample:2,clipBias:.003,shader:{name:'chao',
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},f:{value:.26}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float f;varying vec4 u;varying vec3 w;
 void main(){vec2 p=u.xy/u.w;vec4 s=vec4(0.);float n=0.;
 for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j));float g=exp(-dot(o,o)*.14);s+=texture2D(tDiffuse,p+o*vec2(.0017,.0036))*g;n+=g;}
 s/=n;gl_FragColor=vec4(s.rgb/max(s.a,.001),s.a*f*smoothstep(8.5,.8,length(w.xz)));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}});
chao.rotation.x=-PI/2;chao.material.transparent=true;chao.material.depthWrite=false;chao.renderOrder=-5;cena.add(chao);
const sombra=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({color:'#0c0104',opacity:.55,depthWrite:false}));sombra.rotation.x=-PI/2;sombra.position.y=.004;sombra.receiveShadow=true;sombra.renderOrder=-4;sombra.layers.set(1);cena.add(sombra);
/* fundo */
const fundo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{c:{value:V2(.62,.56)},a:{value:1.78},g:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 u;uniform vec2 c;uniform float a,g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 p=(u-c)*vec2(a*.62,1.);float d=length(p);vec3 k=mix(vec3(.50,.105,.145),vec3(.18,.027,.067),smoothstep(0.,.74,d));k=mix(k,vec3(.085,.010,.028),smoothstep(.55,1.35,d));
 k*=mix(1.,.62,smoothstep(.34,.0,u.y));k+=vec3(.05,.09,.12)*g*exp(-d*d*9.);k+=(h(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(k,1.);}`}));
fundo.frustumCulled=false;fundo.renderOrder=-10;fundo.layers.set(1);cena.add(fundo);
/* vapor frio que escorre pela boca */
const pts=(n,frag,vert,u)=>{const g=new THREE.BufferGeometry(),s=new Float32Array(n*4);for(let i=0;i<s.length;i++)s[i]=alea();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new THREE.BufferAttribute(s,4));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:900},m:{value:nevoa},...u},vertexShader:vert,fragmentShader:frag}));m.frustumCulled=false;m.layers.set(1);cena.add(m);return m};
const vapor=pts(300,`uniform sampler2D m;varying float a;varying float r;void main(){vec2 p=gl_PointCoord-.5;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p+.5;float k=texture2D(m,p).a*a;gl_FragColor=vec4(.90,.96,1.,k);}`,
 `attribute vec4 s;uniform float t,px,q;uniform vec3 o;varying float a;varying float r;void main(){float l=fract(s.x+t*(.045+.04*s.y));float f=s.z*6.283;float rd=mix(.12,2.1,pow(l,1.15))*(.65+.7*s.w);
 float y=.42*sin(min(l*3.2,1.)*1.57)*(.6+.8*s.y)-5.2*pow(max(l-.14,0.),1.55);vec3 p=o+vec3(sin(f)*rd,y,cos(f)*rd);float ch=smoothstep(.0,1.1,p.y);p.y=max(p.y,.25);r=f+t*.12*(s.w-.5);
 a=q*ch*smoothstep(0.,.1,l)*(1.-smoothstep(.45,1.,l));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.9+3.2*l)*(.7+.6*s.y)/-v.z;}`,{q:{value:0},o:{value:V3(0,4.4,0)}});
vapor.renderOrder=6;
const po=pts(46,`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.55,.42,a*smoothstep(.5,.36,d));}`,
 `attribute vec4 s;uniform float t,px;varying float a;void main(){vec3 p=vec3((s.x-.5)*20.,1.+s.y*8.+sin(t*.13+s.z*6.)*.5,-6.+s.w*9.);p.x+=sin(t*.09+s.y*9.)*.6;a=.05+.13*s.z*s.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.03+.13*s.w*s.w)/-v.z*1.4;}`,{});
po.renderOrder=-3;

/* ---------- placa do estojo (precisa do logo e da fonte) ---------- */
{const t=tex(1400,1040,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#cfcac2');q.addColorStop(.35,'#f1ece3');q.addColorStop(.6,'#bdb7ae');q.addColorStop(1,'#e6e0d6');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${alea()>.5?255:60},${alea()>.5?250:55},240,.045)`;g.fillRect(0,alea()*h,w,1+alea()*2)}
  g.fillStyle='#fdfaf3';g.beginPath();g.roundRect(110,80,w-220,h-160,22);g.fill();
  if(logo.width)g.drawImage(logo,180,120,600,600*logo.height/logo.width);
  g.fillStyle='#1d1115';g.textAlign='left';g.font='800 92px Mona,Arial';g.fillText('MATERIAL BIOLÓGICO',180,480);g.fillText('HUMANO',180,580);
  for(const x of[1050,1160]){g.fillRect(x-13,190,26,120);g.beginPath();g.moveTo(x-46,200);g.lineTo(x,120);g.lineTo(x+46,200);g.fill()}g.fillRect(985,330,240,14);
  g.fillStyle='#BE1E2D';g.fillRect(110,650,w-220,h-160-570);g.beginPath();g.roundRect(110,700,w-220,h-160-620,22);g.fill();g.fillStyle='#fff';g.font='800 88px Mona,Arial';g.fillText('NÃO SUBMETER A',180,780);g.fillText('RADIAÇÃO (RAIOS X)',180,886)});t.colorSpace=THREE.SRGBColorSpace;
 const r=y=>1.62-.17*(y-.55)/3.53,y0=.62,y1=2.72,g=new THREE.CylinderGeometry(r(y1)+.028,r(y0)+.028,y1-y0,64,1,true,FC-rad(52),rad(104));
 const b=new THREE.Mesh(new THREE.CylinderGeometry(r(y1)+.02,r(y0)+.02,y1-y0+.05,64,1,true,FC-rad(53),rad(106)),aco);b.position.y=(y0+y1)/2;soma(estojo,b,1);
 const m=new THREE.Mesh(g,F('#fff',.36,.12,{map:t,clearcoat:.4,clearcoatRoughness:.3}));m.position.y=(y0+y1)/2;soma(estojo,m,1);
 for(const f of[-49,49])for(const y of[y0+.09,y1-.09]){const p=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),aco);p.position.set(...polar(r(y)+.03,FC+rad(f),y));soma(estojo,p,1)}}
await respira();

/* ---------- roteiro: tudo sai de um número só. As etapas da tela param em POS ---------- */
const POS=[0,1,1.3,2,3,4,5,6],ETAPA=[0,1,3,4,5,0,2];
let W=1920,H=1080,p=0,de=0,alvo=0,t0=-1,dur=1,agora=0,dy=0,dx=0,vy=0,vx=0,deita=0,deitaAlvo=0,vit=0,vitA=0,pega=false,nivel=0,nasce=-1,ligado=false;
const k=(a,b)=>suave((p-a)/(b-a));
const CAM=[[0,8.4,3.3,13,9],[1,10.7,4.15,24,14],[1.3,4.9,4.78,17,37],[1.62,12.2,4.9,28,12],[2,7.1,2.72,16,8],[3,9.2,3.62,19,10],[4,8.3,3.42,24,11],[5,7.6,2.9,8,8],[6,5.1,4.72,14,12]];  // p, altura visível, alvo y, giro, elevação
const curva=i=>{let j=0;while(j<CAM.length-2&&p>CAM[j+1][0])j++;const a=CAM[j],b=CAM[j+1],t=clamp((p-a[0])/(b[0]-a[0]),0,1),z=CAM[j-1]||a,y=CAM[j+2]||b,h=b[0]-a[0],m0=(b[i]-z[i])/((b[0]-z[0])||1)*h,m1=(y[i]-a[i])/((y[0]-a[0])||1)*h,t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*a[i]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[i]+(t3-t2)*m1};
function posa(){
 const fora=k(1.02,1.28),sobe=k(.2,.95);
 travas.forEach((g,i)=>g.rotation.x=-rad(58)*k(.0,.28)*(i?.9:1));
 tampaE.position.set(1.4*fora,4.39+2.35*sobe+6.4*fora,-1.6*fora);tampaE.rotation.set(-.16*sobe-.3*fora,0,-.1*sobe-.2*fora);
 const vai=k(1.52,1.98);estojo.position.set(13*vai,0,-3*vai);estojo.rotation.y=-.6*vai;estojo.visible=vai<.999;
 const cy=.22*(1-k(1.64,2))+4.5*(k(1.32,1.62)-k(1.64,2));
 /* datalogger: deitado na tampa; na última etapa sobe, vira para quem vê e mostra a leitura */
 const mo=k(5.1,6)*(1-deita),v=suave(vit)*k(3.1,3.9)*(1-k(4.2,4.7));dl.position.set(lerp(-.1*v,-.5,mo),lerp(lerp(.86,1.22,v),1.72,mo),lerp(lerp(.02,.2,v),.78,mo));dl.rotation.set(lerp(lerp(-PI/2,-.2,v),-.17,mo),lerp(.3*v,.2,mo),-.3*v);dl.scale.setScalar(lerp(lerp(1,1.12,v),1.42,mo));puxaFio(max(mo,.45*v));
 const a=rad(90)*deita;cil.rotation.z=-a;cil.position.set((1-cos(a))-2.5*deita,cy+sin(a)*1.02,0);
 alca.rotation.x=-rad(104)*(k(2,2.35)-k(4.62,4.96))-rad(63)*(k(1.04,1.3)-k(1.32,1.6))-rad(100)*k(5.05,5.8);
 const abre=k(2.12,2.75)-k(4.45,4.95);cunha.position.set(1.5*abre*sin(FC),0,1.5*abre*cos(FC));const op=1-suave(abre*1.5);cunha.visible=op>.004;
 for(const m of vira){const cheio=op>.996;m.opacity=op;if(!m.userData.tinta&&m.transparent===cheio){m.transparent=!cheio;m.needsUpdate=true}}
 const fecha=1-k(4.3,4.78);{const l=k(3.02,3.6)*fecha;tampaC.position.set(-1.75*l,4.1+(1.75*k(2.2,2.85)-(.35+.52*suave(vit))*k(3.02,3.6))*fecha,-.3*l);tampaC.rotation.z=.34*l}caneca.position.y=.3+2.75*k(3.2,3.95)*fecha;
 const g=(k(2.35,3))*(1-k(4.25,4.7));frio.intensity=2.6*g;frio2.intensity=2.4*k(2.6,3.4)*fecha;for(const m of facesAbs)m.emissiveIntensity=.035*g;tubo.emissiveIntensity=.1*g;fundo.material.uniforms.g.value=g;
 vapor.material.uniforms.q.value=.27*max(g,k(2.3,3)*fecha)+.2*deita;vapor.visible=vapor.material.uniforms.q.value>.01}

/* ---------- câmera ----------
   Presa ao palco: em qualquer tela o cilindro aparece no mesmo lugar e no mesmo tamanho. AFASTA abre espaço para as etapas no alto. */
const olho=V3(0,0,0),centro=V3(0,0,0),AFASTA=1.05,EIXO=240;
function mira(t){const vai=calmo.matches?0:sin((t-nasce)*.32)*4.5,g=rad(curva(3)+vai)+dy,e=clamp(rad(curva(4))+dx,rad(-3),rad(62)),h=curva(1)*(1-.06*deita)*AFASTA*H/1080;
 centro.set(.2*deita,curva(2)-.35*deita,0);
 const d=h/(2*Math.tan(rad(14)));olho.set(sin(g)*cos(e),sin(e),cos(g)*cos(e)).multiplyScalar(d).add(centro);cam.position.copy(olho);cam.lookAt(centro);
 cam.near=max(1,d-14);cam.far=d+30;cena.fog.near=d+1.5;cena.fog.far=d+17;
 cam.setViewOffset(W,H,-EIXO-232*k(5.02,5.95)+58*(k(1.04,1.3)-k(1.34,1.62)),0,W,H);cam.updateMatrixWorld()}

/* ---------- comandos ---------- */
const CUSTO=[1.5,1.7,2.3,1.6,1.6,1.9,1.5],TETO=[2,1.5,1.2,1];
function ir(i,ja,ritmo=1,vitrine=0){vitA=vitrine;if(ja||calmo.matches)vit=vitA;alvo=POS[clamp(i,0,7)];de=p;let c=0;for(let j=0;j<7;j++)c+=CUSTO[j]*max(0,min(max(de,alvo),POS[j+1])-max(min(de,alvo),POS[j]))/(POS[j+1]-POS[j]);dur=ja||calmo.matches?.001:clamp(c*ritmo,.6,4.6);t0=agora;vy=vx=0;if(alvo!==5||ja)deitaAlvo=0;if(ja){p=alvo;deita=0;dy=dx=0}}
const sonda=new THREE.Raycaster(),alvoRaio=V2(9,9),tmp=V3(0,0,0);
function toca(x,y){alvoRaio.set((x+medida.sx)/W*2-1,1-(y+medida.sy)/H*2);sonda.setFromCamera(alvoRaio,cam);const q=sonda.intersectObjects([estojo,cil],true).find(o=>o.object.userData.passo&&o.object.visible&&o.object!==fio&&(o.object.parent!==cunha||cunha.visible)&&(o.object.parent!==estojo||estojo.visible));return q?ETAPA[q.object.userData.passo]:0}
function mede(){W=1920+2*medida.sx;H=1080+2*medida.sy;R.setPixelRatio(min(devicePixelRatio||1,TETO[nivel])*medida.s);R.setSize(W,H,false);cam.aspect=W/H;fundo.material.uniforms.a.value=W/1080;fundo.material.uniforms.c.value.set((1200+medida.sx)/W,.55);
 const px=H*R.getPixelRatio();vapor.material.uniforms.px.value=px*1.05;po.material.uniforms.px.value=px*2}
let soma2=0,cont=0;
function quadro(t,dt,pula){agora=t;if(!ligado)return;if(nasce<0)nasce=t;
 /* aparelho lento: baixa a resolução interna em degraus e, no terceiro, tira o reflexo */
 soma2+=dt;if(++cont===50){if(soma2/50>.024&&nivel<3){nivel++;if(nivel===2){chao.visible=false;chave.shadow.mapSize.set(1024,1024);chave.shadow.map?.dispose();chave.shadow.map=null}mede()}soma2=cont=0}
 const u=clamp((t-t0)/dur,0,1),k60=dt*60;p=lerp(de,alvo,u<.5?2*u*u:1-(2-2*u)**2/2);deita=calmo.matches?deitaAlvo:lerp(deita,deitaAlvo,1-Math.exp(-dt*3.6));if(abs(deita-deitaAlvo)<.0005)deita=deitaAlvo;vit+=clamp(vitA-vit,-dt*.9,dt*.55);
 if(!pega){dy+=vy*k60;dx+=vx*k60;vy*=.94**k60;vx*=.9**k60;const s=u<1?1-Math.exp(-dt*3.2):0;dy=lerp(dy,Math.round(dy/(PI*2))*PI*2,s);dx=lerp(dx,0,s)}
 posa();mira(t);cil.updateMatrixWorld(true);vapor.material.uniforms.t.value=po.material.uniforms.t.value=calmo.matches?7:t%600+20;vapor.material.uniforms.o.value.set(0,4.42,0).applyMatrix4(cil.matrixWorld);
 if(!pula)R.render(cena,cam)}
/* compila antes de aparecer, com o corte aberto e fechado: nada engasga no meio da animação */
mede();for(const q of[2.45,4,0]){p=q;posa();mira(0);await R.compileAsync(cena,cam);await respira()}
el.append(tela);
return{ir,geral(ja){ir(5,ja,1,1)},quadro,mede,toca,liga(){ligado=true;nasce=-1;soma2=cont=0;mede()},desliga(){ligado=false;pega=false;vy=vx=0},descarta(){ligado=false;const joga=v=>{if(v?.isTexture){v.dispose();const i=v.image;if(i?.getContext)i.width=i.height=0}};cena.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){for(const k in m)joga(m[k]);for(const k in m.uniforms||{})joga(m.uniforms[k].value);m.dispose()}o.dispose?.()});cena.environment?.dispose();chave.shadow.map?.dispose();R.dispose();R.forceContextLoss();tela.width=tela.height=0;tela.remove()},
 pega(){pega=true;vy=vx=0},gira(mx,my){vy=-mx*.0062;vx=my*.0042;dy+=vy;dx+=vx},solta(){pega=false},
 deitar(v){deitaAlvo=v?1:0},leitura(v,vivo){escreve(v,vivo)},pecas:{cena,cil,estojo,tampaC,dl,fio,THREE},get chegou(){return abs(p-alvo)<.03},get defrente(){return cos(dy)>.45},get p(){return p},
 ancora(n){marca[n].getWorldPosition(tmp).project(cam);return{x:(tmp.x+1)/2*W-medida.sx,y:(1-tmp.y)/2*H-medida.sy}},tela}
}
