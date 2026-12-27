/* gente.js: as pessoas em 3D (telas do CME e do embarque aéreo). O colaborador da Biologística usa o uniforme oficial de motorista; quem é do hospital e da Central usa avental, touca, máscara e luvas; quem higieniza usa manga amarela, avental, máscara e pulverizador nas costas.
   Medidas em metros: x = 0 no meio do palco, y = 0 no chão (linha y = 1000), z positivo na direção de quem olha. A cena manda em cada pessoa por números simples (x, z, ang, mao, curva) e o corpo se resolve:
   as pernas andam pelo caminho percorrido e os braços alcançam a caixa por cálculo de alcance (dois ossos). */
import * as T from 'three';
import DADOS from './gente-dados.js';
const IMG=n=>new URL('../img/'+n,import.meta.url).href,{sin,cos,PI,min,max,abs,hypot,sqrt,exp}=Math,lim=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sua=t=>{t=lim(t,0,1);return t*t*(3-2*t)};
export const PX=91.3,CHAO=1000,Y0=716,Y1=1018;                    // px do palco por metro (Fiorino de 4,38 m com 400 px), chão e faixa da tela que é desenhada
const LONGE=13,OLHO=1.2,PASSADA=1.214;                             // distância e altura da câmera; metros por ciclo de dois passos
export const abre=()=>pacote||=le(DADOS);let pacote=null;
export function le(DADOS){const s=atob(DADOS),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const n=new DataView(u.buffer).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n))),b=8+n;
 const le=(C,[o,n])=>new C(u.buffer,b+o,n);for(const g of Object.values(J.gente)){g.pos=le(Int16Array,g.pos);g.nor=le(Int8Array,g.nor);g.uv=le(Uint16Array,g.uv);g.si=le(Uint8Array,g.si);g.sw=le(Uint8Array,g.sw);g.idx=le(Uint16Array,g.idx);g.rp=le(Float32Array,g.rp);g.rq=le(Float32Array,g.rq);g.inv=le(Float32Array,g.inv)}
 for(const m of Object.values(J.mov)){m.q=le(Int16Array,m.q);m.p=le(Int16Array,m.p)}return J}
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m1=new T.Matrix4(),CIMA=new T.Vector3(0,1,0);
const mundoQ=(o,q)=>{o.matrixWorld.decompose(v4,q,v3);return q};
/* gira um osso no espaço do mundo */
function giraMundo(o,q){const p=mundoQ(o.parent,q1);const w=mundoQ(o,q2);w.premultiply(q);o.quaternion.copy(p.invert().multiply(w))}
export class Pessoa{
 constructor(d,mov,mats){Object.assign(this,{x:0,z:0,ang:0,mao:0,curva:0,cabeca:0,olha:0,vis:1,ox:0,px:0,pz:0,fase:0,anda:0,caixa:null,puxa:.07,mov});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(d.pos,v=>v/100),3));const n=new Float32Array(d.v*3);for(let i=0;i<d.v;i++)for(let k=0;k<3;k++)n[3*i+k]=d.nor[4*i+k]/127;g.setAttribute('normal',new T.BufferAttribute(n,3));
  g.setAttribute('uv',new T.BufferAttribute(d.uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(d.si,4));g.setAttribute('skinWeight',new T.BufferAttribute(d.sw,4,true));g.setIndex(new T.BufferAttribute(d.idx,1));d.grupos.forEach(([,s,c],i)=>g.addGroup(s,c,i));
  this.b={};const B=d.ossos.map((nome,i)=>{const b=new T.Bone();b.name=nome;b.position.fromArray(d.rp,i*3);b.quaternion.fromArray(d.rq,i*4);this.b[nome.replace('Bip01_','')]=b;return b});B.forEach((b,i)=>d.pai[i]>=0&&B[d.pai[i]].add(b));
  const r=this.raiz=new T.Group();r.scale.setScalar(.01);r.add(B[0]);const m=this.malha=new T.SkinnedMesh(g,mats);m.frustumCulled=false;r.add(m);m.bind(new T.Skeleton(B,d.ossos.map((_,i)=>new T.Matrix4().fromArray(d.inv,i*16))),new T.Matrix4());
  this.ossos=B;this.iA=mov.mAnda.ossos.map(x=>d.ossos.indexOf(x));this.iP=mov.mPara.ossos.map(x=>d.ossos.indexOf(x))}
 pose(dt,t){const{mAnda:A,mPara:P}=this.mov,B=this.ossos,dx=this.x-this.px,dz=this.z-this.pz;this.px=this.x;this.pz=this.z;const v=hypot(dx,dz)/dt,fr=dx*sin(this.ang)+dz*cos(this.ang);
  if(hypot(dx,dz)<.25)this.fase=(this.fase+(fr<0?-1:1)*hypot(dx,dz)/PASSADA+2)%1;this.anda+=(sua(v/.75)-this.anda)*min(1,dt*9);
  this.iP.forEach((k,i)=>B[k].quaternion.set(P.q[4*i]/32767,P.q[4*i+1]/32767,P.q[4*i+2]/32767,P.q[4*i+3]/32767));
  const n=A.ossos.length,f=this.fase*(A.n-1),i0=f|0,i1=(i0+1)%(A.n-1),u=f-i0,w=this.anda;
  if(w>.003)this.iA.forEach((k,i)=>{const a=4*(i0*n+i),b=4*(i1*n+i);q1.set(A.q[a]/32767,A.q[a+1]/32767,A.q[a+2]/32767,A.q[a+3]/32767).slerp(q2.set(A.q[b]/32767,A.q[b+1]/32767,A.q[b+2]/32767,A.q[b+3]/32767),u);B[k].quaternion.slerp(q1,w)});
  const y=mix(A.p[3*i0+1],A.p[3*i1+1],u)/100;B[0].position.set(0,mix(P.p[1]/100,y,w)+(1-w)*.12*sin(t*1.7),0);
  const r=this.raiz;r.visible=this.vis>.01;r.position.set(this.x+this.ox,0,this.z);r.rotation.y=this.ang;r.updateMatrixWorld(true);
  const fx=sin(this.ang),fz=cos(this.ang),lado=v1.set(fz,0,-fx).clone();                 // esquerda da pessoa
  /* curva o tronco a partir do quadril: as pernas (que neste esqueleto nascem da coluna) giram de volta e ficam em pé */
  if(abs(this.curva)>.002){for(const[o,k]of[['Spine',.5],['Spine1',.28],['Spine2',.22]]){giraMundo(this.b[o],q3.setFromAxisAngle(lado,this.curva*k));if(o==='Spine')for(const s of['L_Thigh','R_Thigh']){this.b.Spine.updateMatrixWorld(true);giraMundo(this.b[s],q3.setFromAxisAngle(lado,-this.curva*k))}this.b[o].updateMatrixWorld(true)}giraMundo(this.b.Neck,q3.setFromAxisAngle(lado,-this.curva*.5));this.b.Neck.updateMatrixWorld(true)}
  if(abs(this.cabeca)>.002){giraMundo(this.b.Head,q3.setFromAxisAngle(lado,this.cabeca));this.b.Head.updateMatrixWorld(true)}
  /* olhar para o lado: um pouco de tronco, um pouco de pescoço, o resto na cabeça */
  if(abs(this.olha)>.004)for(const[o,k]of[['Spine2',.28],['Neck',.27],['Head',.45]]){giraMundo(this.b[o],q3.setFromAxisAngle(CIMA,this.olha*k));this.b[o].updateMatrixWorld(true)}
  const c=this.caixa;if(c&&this.mao>.003)for(const s of['L','R'])this.braco(s,c,fx,fz,lado,this.mao)}
 /* leva a mão até a lateral da caixa: ombro e cotovelo saem da lei dos cossenos, cotovelo aberto e para baixo */
 braco(s,c,fx,fz,lado,w){const L=s==='L'?1:-1,U=this.b[s+'_UpperArm'],F=this.b[s+'_Forearm'],H=this.b[s+'_Hand'],fr=new T.Vector3(fx,0,fz);
  const alvo=new T.Vector3(c.x,c.y+c.pega,c.z).addScaledVector(lado,L*(c.larg/2+.022)).addScaledVector(fr,-this.puxa-.085),S=U.getWorldPosition(new T.Vector3()),E0=F.getWorldPosition(new T.Vector3()),W0=H.getWorldPosition(new T.Vector3());
  alvo.lerpVectors(W0,alvo,w);const a=S.distanceTo(E0),b=E0.distanceTo(W0),d=v1.subVectors(alvo,S),D=lim(d.length(),.12,a+b-.004);d.normalize();const ca=lim((a*a+D*D-b*b)/(2*a*D),-1,1);
  const polo=v2.set(0,-1,0).addScaledVector(lado,L*.55).addScaledVector(fr,-.25);polo.addScaledVector(d,-polo.dot(d)).normalize();const E=new T.Vector3().copy(S).addScaledVector(d,a*ca).addScaledVector(polo,a*sqrt(1-ca*ca)),E1=new T.Vector3().lerpVectors(E0,E,w);
  const pul=new T.Vector3().copy(S).addScaledVector(d,D);
  giraMundo(U,q3.setFromUnitVectors(v3.subVectors(E0,S).normalize().clone(),v4.subVectors(E1,S).normalize().clone()));U.updateMatrixWorld(true);
  F.getWorldPosition(E0);H.getWorldPosition(W0);giraMundo(F,q3.setFromUnitVectors(v3.subVectors(W0,E0).normalize().clone(),v4.subVectors(pul,E0).normalize().clone()));F.updateMatrixWorld(true);
  /* palma encostada na caixa, dedos para a frente, polegar para cima */
  const X=new T.Vector3().copy(fr).addScaledVector(lado,-L*.22).addScaledVector(CIMA,-.12).normalize(),Z=new T.Vector3().copy(CIMA).multiplyScalar(-L);Z.addScaledVector(X,-Z.dot(X)).normalize();const Y=new T.Vector3().crossVectors(Z,X);
  q3.setFromRotationMatrix(m1.makeBasis(X,Y,Z));const at=mundoQ(H,q2).clone();at.slerp(q3,w);H.quaternion.copy(mundoQ(F,q1).invert().multiply(at));
  for(let i=1;i<5;i++)for(const k of['','1','2']){const o=this.b[`${s}_Finger${i}${k}`];if(o)o.rotateZ(w*(k?.34:.16))}H.updateMatrixWorld(true)}
}
/* caixa com tampa e alças: vermelha para o contaminado, creme para o esterilizado */
export function caixa(cor,tampa,alca,selo){const g=new T.Group(),L=.56,P=.42,A=.33,M=(c,r=.55)=>new T.MeshStandardMaterial({color:c,roughness:r}),corpo=M(cor),tp=M(tampa,.5),al=M(alca,.6);
 const arr=(w,h,d,r,m)=>{const s=new T.Shape(),x=w/2-r,y=d/2-r;s.absarc(x,y,r,0,PI/2);s.absarc(-x,y,r,PI/2,PI);s.absarc(-x,-y,r,PI,1.5*PI);s.absarc(x,-y,r,1.5*PI,2*PI);const e=new T.ExtrudeGeometry(s,{depth:h-.016,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:5});e.rotateX(-PI/2);e.translate(0,.008,0);return new T.Mesh(e,m)};
 const c=arr(P-.03,A-.06,L-.03,.035,corpo);g.add(c);const t=arr(P,.062,L,.04,tp);t.position.y=A-.066;g.add(t);const f=arr(P-.012,.022,L-.012,.036,tp);f.position.y=.03;g.add(f);
 for(const s of[1,-1]){const h=new T.Mesh(new T.TorusGeometry(.062,.0125,6,14,PI),al);h.scale.set(1.15,.8,1);h.position.set(0,A*.66,s*(L/2-.008));h.rotation.z=PI;g.add(h)}
 const cv=document.createElement('canvas');cv.width=256;cv.height=160;selo(cv.getContext('2d'));const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const mt=new T.MeshStandardMaterial({map:tx,roughness:.7});
 for(const[rx,x,z,w]of[[0,0,L/2-.004,.2],[PI,0,-L/2+.004,.2],[PI/2,P/2-.004,0,.26],[-PI/2,-P/2+.004,0,.26]]){const q=new T.Mesh(new T.PlaneGeometry(w,w*.5),mt);q.position.set(x,A*.29,z);q.rotation.y=rx;g.add(q)}
 return g}
const selo={sujo(g){g.fillStyle='#FFF6E0';g.fillRect(0,0,256,160);g.fillStyle='#BE1E2D';g.fillRect(0,0,256,54);g.fillStyle='#FFF6E0';g.font='800 34px Mona,Arial';g.textAlign='center';g.fillText('SUJO',128,40);g.save();g.translate(128,108);g.strokeStyle='#2E0711';g.lineWidth=9;for(let i=0;i<3;i++){g.save();g.rotate(i*2*PI/3);g.beginPath();g.arc(0,-20,17,.62*PI,2.38*PI);g.stroke();g.restore()}g.beginPath();g.arc(0,0,14,0,7);g.lineWidth=6;g.stroke();g.restore()},
 limpo(g){g.fillStyle='#FFFFFF';g.fillRect(0,0,256,160);g.fillStyle='#2F6FB0';g.fillRect(0,0,256,54);g.fillStyle='#FFFFFF';g.font='800 34px Mona,Arial';g.textAlign='center';g.fillText('LIMPO',128,40);g.strokeStyle='#2F6FB0';g.lineWidth=16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(92,108);g.lineTo(118,132);g.lineTo(168,82);g.stroke()}};
/* pulverizador costal: tanque azul nas costas, tampa preta, mangueira e lança; a névoa são bolinhas macias que nascem no bico */
function pulverizador(){const g=new T.Group(),M=(c,r=.5,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),az=M(0x2f9be0,.42),pr=M(0x1b1c20,.6),pt=M(0xdfe3e6,.3,.5);
 const s=new T.Shape(),w=.17,d=.095,r=.055;s.absarc(w-r,d-r,r,0,PI/2);s.absarc(-w+r,d-r,r,PI/2,PI);s.absarc(-w+r,-d+r,r,PI,1.5*PI);s.absarc(w-r,-d+r,r,1.5*PI,2*PI);const e=new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:3,curveSegments:6});e.rotateX(-PI/2);
 const mo=new T.Group(),q=new T.Mesh(e,az);q.position.y=-.24;mo.add(q);const tp=new T.Mesh(new T.CylinderGeometry(.075,.085,.055,18),pr);tp.position.y=.245;mo.add(tp);const b=new T.Mesh(new T.BoxGeometry(.36,.05,.2),pr);b.position.y=-.27;mo.add(b);for(const k of[-.09,.03,.15]){const n=new T.Mesh(new T.BoxGeometry(.30,.012,.012),M(0x1f7fc0));n.position.set(0,k-.04,-.118);mo.add(n)}
 const la=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.011,.011,.78,8),pt);c.rotation.z=-PI/2;c.position.x=.39;la.add(c);const p=new T.Mesh(new T.CylinderGeometry(.019,.019,.17,10),pr);p.rotation.z=-PI/2;p.position.x=.02;la.add(p);const bi=new T.Mesh(new T.CylinderGeometry(.020,.013,.06,10),pr);bi.rotation.z=-PI/2;bi.position.x=.79;la.add(bi);
 const N=130,pos=new Float32Array(N*3),op=new Float32Array(N),tam=new Float32Array(N),ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(pos,3));ge.setAttribute('op',new T.BufferAttribute(op,1));ge.setAttribute('tam',new T.BufferAttribute(tam,1));
 const nv=new T.Points(ge,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'attribute float op;attribute float tam;varying float o;uniform float k;void main(){o=op;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=tam*k;}',fragmentShader:'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.0,1.,d))*o;gl_FragColor=vec4(vec3(.95,.985,1.)*a,a);}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));nv.frustumCulled=false;
 const P=Array.from({length:N},()=>({v:9,d:1,x:0,y:0,z:0,a:0,b:0,s:0}));g.add(mo,la,nv);let resto=0;
 return{g,mo,la,nv,
  /* dorso: costas da pessoa; h: mãos; inc: inclinação da lança; jato: 0 a 1 */
  poe(dorso,ang,curva,h,inc,jato,vis,dt,px){g.visible=vis>.02;if(!g.visible)return;const fx=sin(ang),fz=cos(ang);mo.position.copy(dorso).addScaledVector(v1.set(fx,0,fz),-.185);mo.position.y+=.04;mo.rotation.set(0,ang+PI,0);mo.rotateX(-curva);
   la.position.set(h.x,h.y,h.z);la.rotation.set(0,-(ang-PI/2),inc);const bx=h.x+fx*.82*cos(inc),by=h.y+.82*sin(inc),bz=h.z+fz*.82*cos(inc);nv.material.uniforms.k.value=px;resto+=jato*dt*150;
   for(let i=0;i<N;i++){const q=P[i];q.v+=dt/q.d;if(q.v>=1&&resto>=1){resto--;q.v=0;q.d=.55+.5*Math.random();q.x=bx;q.y=by;q.z=bz;q.a=inc+(Math.random()-.5)*.75;q.b=(Math.random()-.5)*.6;q.s=.85+.9*Math.random()}
    const u=q.v;if(u<1){const gota=i%3===0,e=1-exp(-2.6*u),l=(gota?.86:.62)*q.s*e;pos[3*i]=q.x+fx*l*cos(q.a);pos[3*i+1]=q.y+l*sin(q.a)-(gota?.34:.08)*u*u;pos[3*i+2]=q.z+q.b*l;op[i]=(gota?.95:.50*(1-u))*min(1,u*14)*min(1,(1-u)*5)*vis;tam[i]=gota?.022:.03+.25*e}else op[i]=0}
   resto=min(resto,3);for(const n of['position','op','tam'])ge.attributes[n].needsUpdate=true}}}
export const caixas=()=>({sujo:caixa(0xc32231,0xdb3b4c,0xfff1d2,selo.sujo),limpo:caixa(0xf1f3f3,0x3d7fc4,0x2a5f9c,selo.limpo)});
export async function monta(tela,{medida,teto=2}){
 const J=abre(),R=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearColor(0,0);R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.SRGBColorSpace;
 const cena=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,40);cam.position.set(0,OLHO,LONGE);cam.matrixAutoUpdate=true;
 const hemi=new T.HemisphereLight(0xfff0dc,0x6a3a3c,1.55),sol=new T.DirectionalLight(0xfff1de,2.1),tras=new T.DirectionalLight(0xffc98c,1.5),bau=new T.PointLight(0xfff0d2,0,3.2,1.6);sol.position.set(-2.4,4.2,6);tras.position.set(-3,2.6,-4);cena.add(hemi,sol,tras,bau);
 const carrega=async(n,t=1)=>{const i=new Image();i.src=IMG(n+'.webp');await i.decode().catch(()=>0);const x=new T.Texture(i);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;x.needsUpdate=true;return new T.MeshStandardMaterial({map:x,roughness:.82,metalness:0})};
 const M=await Promise.all(['g-log1','g-log2','g-h1','g-h2','g-h3','g-c1','g-c2','g-c3','g-l1','g-l2','g-l3'].map(n=>carrega(n)));
 const gente={log:new Pessoa(J.gente.log,J.mov,M.slice(0,2)),hosp:new Pessoa(J.gente.hosp,J.mov,M.slice(2,5)),cme:new Pessoa(J.gente.hosp,J.mov,M.slice(5,8)),hig:new Pessoa(J.gente.hosp,J.mov,M.slice(8,11))},pu=pulverizador(),dorso=new T.Vector3();cena.add(pu.g);
 const cs=caixas(),cx={};for(const n in cs)cx[n]={x:0,y:1,z:0,ry:0,vis:0,larg:.56,pega:.17,m:cs[n]};
 /* sombra macia no chão */
 const sc=document.createElement('canvas');sc.width=sc.height=64;const sg=sc.getContext('2d'),gr=sg.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(12,1,5,.75)');gr.addColorStop(.5,'rgba(12,1,5,.38)');gr.addColorStop(1,'rgba(12,1,5,0)');sg.fillStyle=gr;sg.fillRect(0,0,64,64);const st=new T.CanvasTexture(sc);
 for(const p of Object.values(gente)){const s=p.sombra=new T.Mesh(new T.PlaneGeometry(1,.62),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}));s.rotation.x=-PI/2;s.position.y=.004;s.renderOrder=-1;cena.add(s,p.raiz)}for(const c of Object.values(cx))cena.add(c.m);
 /* janela: só o pedaço da rua que aparece (no celular em pé a tela mostra uma parte do palco) */
 let jx=0,jw=1920,dens=PX;function mede(x0=jx,w=jw){jx=x0;jw=w;const W=w,H=Y1-Y0;R.setPixelRatio(min(devicePixelRatio||1,teto)*medida.s);R.setSize(W,H,false);dens=min(devicePixelRatio||1,teto)*medida.s*PX;const n=1,k=n/LONGE/PX,l=(x0-960)*k,r=(x0+w-960)*k,t=((CHAO-Y0)/PX-OLHO)*n/LONGE,b=((CHAO-Y1)/PX-OLHO)*n/LONGE;cam.projectionMatrix.makePerspective(l,r,t,b,n,40);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
 mede();
 return{gente,cx,mede,
  /* pulverizador: mãos (metros), inclinação da lança e força do jato */
  borrifa(h,inc,jato,dt){const p=gente.hig;p.b.Spine2.getWorldPosition(dorso);pu.poe(dorso,p.ang,p.curva,h,inc,jato,p.vis,dt,dens)},luzBau(v,x){bau.intensity=v*5.5;bau.position.set(x+.1,1.35,0)},
  quadro(t,dt){this.anda(t,dt);this.desenha()},desenha(){R.render(cena,cam)},
  anda(t,dt){for(const p of Object.values(gente)){const ve=p.vis>.01;p.raiz.visible=p.sombra.visible=ve;if(ve){p.pose(max(dt,.001),t);p.sombra.position.x=p.x+p.ox;p.sombra.position.z=p.z;const f=p.vis<.995;for(const x of p.malha.material)if(x.transparent!==f){x.transparent=f;x.needsUpdate=true}for(const x of p.malha.material)x.opacity=min(1,p.vis);p.sombra.material.opacity=min(1,p.vis)}}for(const c of Object.values(cx)){c.m.visible=c.vis>.01;c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.ry}},
  descarta(){cena.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){m.map?.dispose();m.dispose()}});R.dispose();R.forceContextLoss()}}}
