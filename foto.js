/* foto.js: foto que ganha profundidade. Um mapa de cinza diz o que está perto; o mouse move a câmera.
   Também mexe água, líquidos, balanço e luz, tudo na mesma passada. Sem WebGL, fica a foto parada. */
import {dedo,medida,lim,mix,calmo,toque} from './motor.js';
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform sampler2D I,P;
uniform vec2 par,cen;uniform float foco,zoom,zper,t,temp,escuro,vida;uniform vec4 agua,agua2,bal;uniform float balA;
uniform vec4 liq[6];uniform vec2 liqM[6];uniform vec4 luz;uniform vec3 luzC;uniform vec4 fog;uniform vec4 foco2;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
const float A=1.7778;
void main(){
 vec2 q=u,o=u;
 for(int i=0;i<7;i++){float d=texture2D(P,q).r;q=cen+(u-cen)/(1.+zoom+zper*d)-par*(d-foco);}
 float dp=texture2D(P,q).r;
 /* balanço em torno de um ponto: px,py, meia largura, y final */
 if(abs(balA)>.0001){vec2 r=(q-bal.xy)*vec2(A,1.);float w=smoothstep(bal.z*2.3,bal.z,abs(r.x))*smoothstep(-.02,.03,q.y-bal.y+.03)*smoothstep(bal.w+.2,bal.w-.03,q.y);float a=balA*w,c=cos(a),s=sin(a);r=mat2(c,-s,s,c)*r;q=bal.xy+r/vec2(A,1.);}
 /* superfície dos líquidos: cx,cy, meia largura, alcance; inclinação e onda */
 for(int i=0;i<6;i++){vec4 l=liq[i];if(l.z>0.){float x=(q.x-l.x)/l.z,e=(q.y-l.y)/l.w,k=smoothstep(1.06,.94,abs(x))*exp(-e*e);q.y+=k*(liqM[i].x*x+liqM[i].y*sin(x*4.4+t*7.));}}
 /* água: y do horizonte, força, tamanho, velocidade */
 if(agua.y>0.){float k=smoothstep(agua.x,agua.x+.16,q.y)*step(agua2.x,q.x)*step(q.x,agua2.y);float f=1./(.03+max(q.y-agua.x,0.));q.x+=k*agua.y*(sin(q.y*agua.z*f*.06+t*agua.w)+.6*sin(q.y*agua.z*f*.11-t*agua.w*1.4+q.x*9.));q.y+=k*agua.y*.5*sin(q.x*40.+t*agua.w*.8);}
 q=1.-abs(1.-abs(q));
 vec3 c=texture2D(I,q).rgb;
 /* luz do mouse */
 vec2 m=(u-luz.xy)*vec2(A,1.);float g=exp(-dot(m,m)/(luz.w*luz.w));c+=c*luzC*luz.z*g*(.45+.9*dp)+luzC*.035*luz.z*g;
 /* recorte de luz: x,y,raio,força */
 if(foco2.w>0.){vec2 z=(u-foco2.xy)*vec2(A,1.);c*=mix(1.,.16+1.05*smoothstep(foco2.z,foco2.z*.35,length(z)),foco2.w);}
 /* névoa que anda: y, força, escala, abertura em volta do mouse */
 if(fog.y>0.){float y=smoothstep(fog.x-.28,fog.x+.1,u.y);float f=fbm(vec2(u.x*A*fog.z+t*.05,u.y*fog.z*2.4-t*.018)+fbm(u*3.+t*.03));f=smoothstep(.3,.92,f)*y*fog.y*(1.-.55*dp);f*=1.-fog.w*exp(-dot(m,m)*14.);c=mix(c,vec3(.80,.77,.80),f);}
 /* temperatura: -1 frio, +1 quente */
 float lu=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(lu),c,.55)*vec3(.66,.92,1.28),max(-temp,0.));c=mix(c,c*vec3(1.22,.86,.62)+vec3(.05,.0,.0),max(temp,0.));
 c=mix(vec3(lu)*vec3(1.05,.95,.98),c,vida);
 c*=1.-escuro;c+=(h(gl_FragCoord.xy+t)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
const NOMES=['I','P','par','cen','foco','zoom','zper','t','temp','escuro','vida','agua','agua2','bal','balA','liq','liqM','luz','luzC','fog','foco2'];
const piscina=[];
function cria(){const el=document.createElement('canvas');el.className='foto3d';const g=el.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)return null;
  const s=(t,c)=>{const x=g.createShader(t);g.shaderSource(x,c);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error('foto.js',g.getShaderInfoLog(x));return x},p=g.createProgram();
  g.attachShader(p,s(g.VERTEX_SHADER,VS));g.attachShader(p,s(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const o={el,g,l:{},uso:null,tex:[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return t})};
  for(const n of NOMES)o.l[n]=g.getUniformLocation(p,n);g.uniform1i(o.l.I,0);g.uniform1i(o.l.P,1);return o}
const toma=d=>{let o=piscina.find(p=>!p.uso);if(!o&&piscina.length<(toque?2:3)){o=cria();if(o)piscina.push(o)}if(o)o.uso=d;return o||null};
export class Foto{
  /* c: cena; img e prof: caminhos; forca: quanto a câmera anda (px); u: ajustes iniciais (ver BASE) */
  constructor(c,{img,prof=img.replace(/\.webp$/,'-prof.webp'),alt='',forca=20,foco=.45,...u}){
    this.forca=forca;this.u={...BASE,foco,...u};this.mx=this.my=0;this.c=c;
    this.i=new Image();this.i.src=img;this.i.alt=alt;this.i.className='foto3d';c.fundo.prepend(this.i);this.p=new Image();this.p.src=prof;
    c.motores.add(this);c.foto??=this}
  async liga(){this.on=true;this.pronta=false;try{await Promise.all([this.i.decode(),this.p.decode()])}catch(e){return}if(!this.on||this.gl)return;
    const o=this.gl=toma(this);if(!o)return;const{g,tex}=o;[this.i,this.p].forEach((im,k)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,tex[k]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im)});
    this.i.after(o.el);this.mede();this.pronta=true;this.quadro(performance.now()/1000,.016)}
  solta(){this.desliga();this.i.removeAttribute('src');this.p.removeAttribute('src')}
  desliga(){this.on=this.pronta=false;const o=this.gl;if(o){o.el.remove();if(toque){const g=o.g,v=new Uint8Array(3);for(const k of[0,1]){g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,o.tex[k]);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,v);g.pixelStorei(g.UNPACK_ALIGNMENT,4)}o.el.width=o.el.height=1}o.uso=null;this.gl=null}}
  mede(){const{el,g}=this.gl,w=Math.round(Math.min(1920,1920*medida.s*medida.cobre*Math.min(2,devicePixelRatio)));if(el.width!==w){el.width=w;el.height=Math.round(w*.5625)}g.viewport(0,0,el.width,el.height)}
  /* onde aparece agora um ponto da foto (x,y em px de 1920x1080; d = profundidade dele, 0 longe, 1 perto). Use para prender algo à foto. */
  naTela(x,y,d=.5){const u=this.u,k=1+u.zoom+u.zper*d,a=this.mx*this.forca/1920+u.dx,b=this.my*this.forca*.6/1080+u.dy;return{x:1920*(u.cx+(x/1920+a*(d-u.foco)-u.cx)*k),y:1080*(u.cy+(y/1080+b*(d-u.foco)-u.cy)*k)}}
  quadro(t,dt){if(!this.pronta)return;const u=this.u,{g,l}=this.gl,k=1-Math.exp(-dt*4.5),v=calmo.matches?0:1;
    this.mx=mix(this.mx,(dedo.dentro?dedo.nx:Math.sin(t*.31)*.45)*v,k);this.my=mix(this.my,(dedo.dentro?dedo.ny:Math.sin(t*.23)*.35)*v,k);if(window.motor.pula)return;
    if(Math.abs(this.gl.el.width-Math.min(1920,1920*medida.s*medida.cobre*Math.min(2,devicePixelRatio)))>2)this.mede();
    g.uniform2f(l.par,this.mx*this.forca/1920+u.dx,this.my*this.forca*.6/1080+u.dy);g.uniform2f(l.cen,u.cx,u.cy);for(const n of['foco','zoom','zper','temp','escuro','vida','balA'])g.uniform1f(l[n],u[n]);g.uniform1f(l.t,v?t%1000:0);
    for(const n of['agua','agua2','bal','luz','fog','foco2'])g.uniform4fv(l[n],u[n]);g.uniform3fv(l.luzC,u.luzC);
    const a=new Float32Array(24),b=new Float32Array(12);u.liq.forEach((q,i)=>{a.set([q.x,q.y,q.w,q.s],i*4);b.set([q.tilt||0,q.onda||0],i*2)});g.uniform4fv(l.liq,a);g.uniform2fv(l.liqM,b);g.drawArrays(g.TRIANGLES,0,3)}
}
/* coordenadas de 0 a 1 na foto (x para a direita, y para baixo) */
const BASE={dx:0,dy:0,cx:.5,cy:.5,zoom:.035,zper:0,temp:0,escuro:0,vida:1,agua:[0,0,0,0],agua2:[0,1,0,0],bal:[.5,.1,.1,.7],balA:0,liq:[],luz:[.5,.5,0,.3],luzC:[1,.78,.46],fog:[0,0,3,0],foco2:[.5,.5,.4,0]};
