/* temperatura: um dia inteiro na estrada. A van sai às 8h da manhã a 4,7 °C, o sol cruza o céu, a cidade acende e ela chega às 8h da noite a 5,2 °C.
   A paisagem é desenhada em WebGL a partir de mapas de tom (gera/pano.c); a posição da van é o relógio de tudo. */
import {cena,G,Van,dedo,medida,lim,mix,calmo,bioritmo} from '../motor.js';
/* SOBE levanta a paisagem para os botões caberem embaixo da estrada; a faixa de 2 a 8 graus fica onde está */
const SOBE=62,X0=300,X1=1600,CHAO=1042-SOBE,L=400,Y8=590,Y2=740,GC=(Y2-Y8)/6;
const suave=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const graus=k=>{const w=4*k*(1-k);return 4.7+.5*k+w*(.24*Math.sin(11*k+.4)+.10*Math.sin(27*k+1.3))},escreve=v=>v.toFixed(1).replace('.',',')+' °C';
/* hora do dia em cada ponto: 1 dia, .4 manhã, 0 pôr do sol, -1 noite. A noite entra pela direita (xf = onde o sol está se pondo) */
const luz=(x,y,xf,ed)=>{const d=x-xf+(880-Math.min(y,880))*.16,f=Math.max(-1,d<0?-d/560:-Math.pow(d/600,.9));return lim(-Math.log(Math.exp(-7*f)+Math.exp(-7*ed))/7,-1,1)};

/* cores por hora do dia, misturadas em OKLab. Colunas: noite, fim do crepúsculo, crepúsculo, pôr do sol, dourado, dia */
const HORAS=[-1,-.62,-.3,0,.3,1],ALT=[0,.15,.45,1];
const CEU=[['#431019','#862A26','#E46A2F','#FFB347','#FFE3A8','#FFFBF1'],['#2C0912','#5B151E','#B5382B','#F58B3E','#FDD08A','#FFF6E4'],['#1B040A','#340A14','#701B22','#DC6038','#F8BE78','#FDEDD0'],['#120206','#1D040A','#3E0D16','#A8382F','#EFA564','#FAE0B6']];
const TOM=[['#150308','#1D050C','#2E0B14','#47151C','#5E2529','#6A3234'],['#6E2C38','#7E3138','#A2423A','#E58A4E','#FFD699','#FFF4DE'],['#43131C','#762824','#CB5A30','#FFB054','#FFE0A4','#FFF9EC'],['#1C060C','#3A0E18','#6E1D26','#B84A3C','#E7A97A','#F3D5AA'],['#3E1A23','#8E2F2C','#E8613A','#FFB066','#FFF0CF','#FFFDF6'],['#FF8A3C','#FF8A3C','#FF8E3A','#FF9C3E','#FFD48E','#FFF8E4']];
function paleta(){const li=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,ga=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,
  lab=h=>{const[r,g,b]=[1,3,5].map(i=>li(parseInt(h.slice(i,i+2),16)/255)),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]},
  rgb=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.round(255*ga(lim(v,0,1))))},
  entre=(ps,vs,x)=>{let i=0;while(i<ps.length-2&&x>ps[i+1])i++;const t=lim((x-ps[i])/(ps[i+1]-ps[i]),0,1),u=t*t*(3-2*t)*.5+t*.5;return vs[i].map((v,j)=>mix(v,vs[i+1][j],u))};
  const C=CEU.map(l=>l.map(lab)),T=TOM.map(l=>l.map(lab)),o=new Uint8Array(256*64*4);
  for(let x=0;x<256;x++){const e=x/255*2-1,cs=C.map(l=>entre(HORAS,l,e));for(let y=0;y<64;y++){let v=[0,0,0];if(y<48)v=entre(ALT,cs,Math.pow(y/47,1/.6));else if(y>=56&&y<62)v=entre(HORAS,T[y-56],e);const q=rgb(v),p=(y*256+x)*4;o[p]=q[0];o[p+1]=q[1];o[p+2]=q[2];o[p+3]=255}}
  return o}

const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 res,marg,lamp;uniform float esc,k,t,xf,ed,es,xv,farol,cam;uniform vec3 sol,lua;uniform sampler2D Lu,Ci,Se,Nu,Fr;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 par(float e,float i){return texture2D(Lu,vec2(.498*e+.5,(56.5+i)/64.)).rgb;}
vec3 ceu(float e,float h){return texture2D(Lu,vec2(.498*e+.5,(.5+47.*pow(h,.6))/64.)).rgb;}
float E(vec2 P){float d=P.x-xf+(880.-min(P.y,880.))*.16+(vn(vec2(P.x*.0032+k*1.5,P.y*.0052))-.5)*130.*step(P.y,900.),f=max(-1.,d<0.?-d/560.:-pow(d/600.,.9));return clamp(-log(exp(-7.*f)+exp(-7.*ed))/7.,-1.,1.);}
float graus(float k){float w=4.*k*(1.-k);return 4.7+.5*k+w*(.24*sin(11.*k+.4)+.10*sin(27.*k+1.3));}
float volta(float x){return 1.-abs(1.-mod(x,2.));}
vec3 tela(vec3 a,vec3 b){return 1.-(1.-a)*(1.-min(b,1.));}
void main(){
 vec2 P=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/esc-marg;float px=1./esc,Y=P.y;P.y+=${SOBE}.;
 float e=E(P),h=clamp((880.-P.y)/880.,0.,1.),dia=smoothstep(-.32,.22,e),noi=smoothstep(0.,-.5,e);
 vec3 c=ceu(e,h),gs=par(es,5.);
 vec2 q=P-sol.xy;float d=length(q),forte=mix(.26,1.,smoothstep(-.9,.1,e)),brilho=.60*exp(-d/80.)+.30*exp(-d/280.)+.13*exp(-d/850.);
 /* estrelas */
 if(e<-.3&&P.y<840.){vec2 s=vec2(P.x+30.*k+cam*2.,P.y)/40.,i=floor(s);float r=h1(i),b=pow(h1(i+11.3),8.)*1.15+.07,w=length((fract(s)-vec2(h1(i+7.1),h1(i+3.7))*.7-.15)*40.);c+=vec3(1.,.90,.78)*b*(.75+.25*sin(t*(1.+3.*r)+r*40.))*smoothstep(1.2*px+.5,.2,w)*smoothstep(-.3,-.8,e)*smoothstep(840.,600.,P.y);}
 /* lua */
 vec2 m=P-lua.xy;float dm=length(m);
 if(lua.z>0.&&dm<300.){const float R=46.;c+=vec3(1.,.80,.56)*.17*lua.z*exp(-max(dm-R,0.)/60.);if(dm<R+2.){vec2 n=m/R;vec3 N=vec3(n,sqrt(max(0.,1.-dot(n,n))));float li=smoothstep(-.06,.42,dot(N,normalize(vec3(-.80,.30,.40)))),ma=vn(n*2.1+4.)*.6+vn(n*5.3+9.)*.3+vn(n*13.)*.1;c=mix(c,mix(c*1.10+.012,mix(vec3(.82,.68,.54),vec3(1.,.95,.84),smoothstep(.34,.60,ma)),li),smoothstep(R+px,R-px,dm)*lua.z);}}
 /* sol e nuvens */
 float disco=smoothstep(sol.z+px*1.5,sol.z-px*1.5,d),na=0.;
 vec2 nu=vec2(volta((P.x+330.+70.*k+t*2.4+cam*4.)/2600.),(P.y+60.)/940.);
 if(nu.y<1.){vec2 v=vec2(nu.x,clamp(nu.y,.002,.997)/3.);na=texture2D(Nu,v).r;float s=pow(texture2D(Nu,v+vec2(0.,.33333)).r,1.25),am=texture2D(Nu,v+vec2(0.,.66667)).r;
  na*=mix(.34,.90,smoothstep(260.,760.,P.y));vec3 a=par(e,3.),cn=mix(a*(.55+.45*am),par(e,4.),clamp(s*1.3*(1.+1.4*exp(-d/240.)*forte),0.,1.15));c=mix(c,cn,na);}
 {float baixo=1.-smoothstep(.12,.75,es),v=exp(-d/250.)*baixo*forte;c=mix(c,c*vec3(1.,.77,.44)+vec3(.05,.02,0.),v*.86);c=tela(c,gs*brilho*forte*(1.-.30*na)*mix(.66,.80,baixo));
  c=mix(c,mix(mix(mix(gs,vec3(1.,.96,.80),.72),vec3(1.,.995,.965),smoothstep(.15,.55,es)),vec3(1.,.998,.97),smoothstep(sol.z,sol.z*.35,d)),disco*(1.-.30*na*(1.-baixo)));}
 /* serra */
 if(P.y>698.){vec2 w=vec2(volta((P.x+240.+260.*k+cam*7.)/2800.),clamp((P.y-700.)/200.,.005,.995)/3.);float M=texture2D(Se,w+vec2(0.,.66667)).r*step(700.,P.y);
  if(M>.01){float l=pow(texture2D(Se,w).r,1.25),f=texture2D(Se,w+vec2(0.,.33333)).r+.55*smoothstep(800.,884.,P.y);vec3 nv=mix(tela(par(e,2.),gs*.45*exp(-d/240.)*forte),vec3(1.,.74,.40),exp(-d/230.)*.55*(1.-smoothstep(.12,.75,es))*forte),cm=mix(par(e,0.),par(e,1.),l*.95);c=mix(c,mix(cm,nv,clamp(f*.86+.14,0.,1.)),M);}}
 /* cidade: as luzes acendem aos poucos, cada quarteirão na sua hora */
 if(P.y>698.){float X=P.x+340.+440.*k+cam*12.;vec2 w=vec2(volta(X/3000.),clamp((P.y-700.)/264.,.004,.996)/5.);float M=texture2D(Ci,w+vec2(0.,.8)).r*step(700.,P.y);float hz=texture2D(Ci,w+vec2(0.,.6)).r;hz=pow(hz,1.43);
  c+=vec3(1.,.55,.25)*hz*noi*.16*(1.-M);
  if(M>.01){float l=pow(texture2D(Ci,w).r,1.25),f=texture2D(Ci,w+vec2(0.,.2)).r,W=pow(max(texture2D(Ci,w+vec2(0.,.4)).r-.05,0.)*1.05,1.67)*1.39;vec2 q6=floor(vec2(X,P.y)/vec2(9.,7.));float a=h1(q6),b=h1(q6+31.7),on=smoothstep(a*.86,a*.86+.12,noi)*(1.-.85*step(h1(q6+17.*floor(t*.09+a*13.)),.06));
   vec3 nv=tela(par(e,2.),gs*.60*exp(-d/220.)*forte),cm=mix(par(e,0.),par(e,1.),l*mix(1.,.9,noi));cm=mix(cm,nv,clamp(f*mix(.95,.62,noi)+.05,0.,1.));
   cm+=vec3(1.,.58,.26)*hz*noi*.62;cm+=mix(vec3(1.,.66,.30),vec3(1.,.90,.70),b)*W*on*1.35;c=mix(c,cm,M);}}
 /* a faixa de 2 a 8 graus atravessa o dia; a van desenha a temperatura dentro dela */
 {float a=smoothstep(${Y8}.-px*.7,${Y8}.+px*.7,Y)*smoothstep(${Y2}.+px*.7,${Y2}.-px*.7,Y);c=mix(c,mix(vec3(1.,.93,.80),vec3(1.,.985,.95),dia),a*mix(.085,.42,dia)*(1.-.72*exp(-max(d-sol.z*.7,0.)/46.)));
  float li=max(smoothstep(px+.9,.4,abs(Y-${Y8}.)),smoothstep(px+.9,.4,abs(Y-${Y2}.)));c=mix(c,mix(vec3(1.,.945,.82),vec3(.36,.10,.14),dia),li*mix(.50,.42,dia));
  if(P.x>${X0}.-8.&&P.x<xv+2.&&abs(Y-665.)<90.){float kx=clamp((P.x-${X0}.)/${X1-X0}.,0.,1.),y=${Y2}.-(graus(kx)-2.)*${GC.toFixed(1)},inc=(graus(min(1.,kx+.004))-graus(kx))/.004*${GC.toFixed(1)}/${X1-X0}.,ds=abs(Y-y)/sqrt(1.+inc*inc);
   vec3 cc=mix(vec3(.957,.655,.29),vec3(.745,.118,.176),dia);c=tela(c,cc*exp(-ds/9.)*.55*(1.-dia));c=mix(c,cc,smoothstep(3.+px*.8,3.-px*.8,ds)*smoothstep(${X0}.-3.,${X0}.,P.x));}}
 /* primeiro plano: passa depressa */
 if(P.y>905.){float yc=P.y<1160.?P.y:1070.+abs(mod(P.y-1160.,180.)-90.);vec2 w=vec2((P.x+2600.*k)/2048.,clamp((yc-908.)/256.,.004,.994)*.5);float M=texture2D(Fr,w+vec2(0.,.5)).r*step(908.,P.y);
  if(M>.01){float l=pow(texture2D(Fr,w).r,1.1);vec3 cf=mix(par(e,0.)*.9,par(e,1.),l*mix(.96,.80,noi));cf=mix(cf,par(e,2.),.10*dia)*(1.-.30*smoothstep(1090.,1300.,P.y));
   vec2 r=P-lamp;float fe=smoothstep(-10.,90.,r.x)*farol*noi,chao=exp(-r.x/430.)*exp(-pow((P.y-1040.)/30.,2.)),tr=exp(-r.x/330.)*exp(-pow((P.y-962.)/26.,2.));cf+=vec3(1.,.80,.50)*l*(1.7*max(chao,0.)+1.3*tr)*fe;
   c=mix(c,cf,M);}}
 c+=(h1(gl_FragCoord.xy+fract(t))-.5)/170.;gl_FragColor=vec4(c,1.);}`;
const UNI=['res','marg','lamp','esc','k','t','xf','ed','es','xv','farol','cam','sol','lua','Lu','Ci','Se','Nu','Fr'];
const folga=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:300}):setTimeout(r,30));
class Dia{
  constructor(c){this.u={k:0,xf:3055,ed:.46,es:.1,xv:X0,farol:0,sol:[1240,766,70],lua:[1990,640,0],lamp:[0,0]};this.cam=0;this.on=false;this.el=c.$('.dia');c.motores.add(this);this.feito=this.prepara().catch(()=>false)}
  /* roda quando a tela anterior ainda está no ar: compila e sobe as imagens aos poucos, sem esperar resposta da placa de vídeo */
  async prepara(){const ims=['cidade','serra','nuvem','frente'].map(n=>{const i=new Image();i.src=`img/dn-${n}.webp`;return i}),g=this.el.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g||g.getParameter(g.MAX_TEXTURE_SIZE)<3000)return false;
    const s=(t,c)=>{const x=g.createShader(t);g.shaderSource(x,c);g.compileShader(x);return x},p=this.p=g.createProgram();this.sh=[s(g.VERTEX_SHADER,VS),s(g.FRAGMENT_SHADER,FS)];for(const x of this.sh)g.attachShader(p,x);g.bindAttribLocation(p,0,'p');g.linkProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
    const tx=(i,f,rep)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());f();for(const[a,b]of[[g.TEXTURE_WRAP_S,rep?g.REPEAT:g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b)};
    tx(0,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,64,0,g.RGBA,g.UNSIGNED_BYTE,paleta()));
    for(let i=0;i<4;i++){await ims[i].decode();if(!this.on)await folga();tx(i+1,()=>g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,g.LUMINANCE,g.UNSIGNED_BYTE,ims[i]),i===3)}
    this.g=g;return true}
  /* só aqui pergunta se compilou */
  confere(){const{g,p}=this;if(!g.getProgramParameter(p,g.LINK_STATUS)){console.error('temperatura',g.getShaderInfoLog(this.sh[1])||g.getProgramInfoLog(p));return false}g.useProgram(p);this.l={};for(const n of UNI)this.l[n]=g.getUniformLocation(p,n);['Lu','Ci','Se','Nu','Fr'].forEach((n,i)=>g.uniform1i(this.l[n],i));return true}
  async liga(){this.on=true;if(!await this.feito||!this.on||!this.l&&!this.confere())return;this.mede();this.pronta=true;this.pinta(calmo.matches?0:performance.now()/1000)}
  desliga(){this.on=this.pronta=false}
  mede(){const e=medida.s*Math.min(2,devicePixelRatio||1),w=(1920+2*medida.sx)*e,f=Math.min(1,2200/w);this.esc=e*f;this.el.width=Math.round(w*f);this.el.height=Math.round((1080+2*medida.sy)*e*f);this.g.viewport(0,0,this.el.width,this.el.height);this.ms=medida.s;this.mx=medida.sx}
  quadro(t,dt){if(!this.pronta)return;this.cam=mix(this.cam,calmo.matches||!dedo.dentro?0:-dedo.nx,1-Math.exp(-dt*3.5));if(window.motor.pula)return;if(this.ms!==medida.s||this.mx!==medida.sx)this.mede();this.pinta(calmo.matches?0:t)}
  pinta(t){const{g,l,u}=this;g.uniform2f(l.res,this.el.width,this.el.height);g.uniform2f(l.marg,medida.sx,medida.sy);g.uniform2fv(l.lamp,u.lamp);g.uniform1f(l.esc,this.esc);g.uniform1f(l.t,t%600);g.uniform1f(l.cam,this.cam);for(const n of['k','xf','ed','es','xv','farol'])g.uniform1f(l[n],u[n]);g.uniform3fv(l.sol,u.sol);g.uniform3fv(l.lua,u.lua);g.drawArrays(g.TRIANGLES,0,3)}
}

cena({id:'temperatura',nome:'Temperatura',rodape:'setas',vanLivre:true,
 html:`<canvas class="dia" role="img" aria-label="Paisagem que vai da manhã, na serra, até a noite, na cidade"></canvas>
  <svg class="via" aria-hidden="true"><path class="fio"/><path class="feito"/></svg>
  <div class="manha">
   <h2 class="a" style="left:72px;top:58px;width:860px;font-size:112px">Saiu fria.</h2>
   <p class="a larga g1" style="left:62px;top:178px;width:800px;font-size:236px;color:var(--VM)">4,7 °C</p>
   <p class="a n1" style="left:76px;top:418px;width:800px;font-size:42px;font-weight:600">na coleta, às 8h da manhã</p>
   <p class="a n1" style="left:76px;top:480px;width:760px;font-size:28px">Exemplo ilustrativo, volume de 2 a 8 °C.<br>A temperatura é registrada com foto.</p>
   <p class="a n1 lim8" style="left:76px;top:${Y8+7}px;width:160px;font-size:26px;font-weight:600">8 °C</p>
   <p class="a n1" style="left:76px;top:${Y2-43}px;width:160px;font-size:26px;font-weight:600">2 °C</p></div>
  <div class="noite"><div class="dentro">
   <h2 class="a" style="left:1032px;top:58px;width:680px;font-size:112px">Chegou fria.</h2>
   <p class="a larga g2" style="left:1022px;top:178px;width:830px;font-size:236px;color:var(--AM)">5,2 °C</p>
   <p class="a" style="left:1036px;top:418px;width:800px;font-size:42px;font-weight:600">na entrega, às 8h da noite</p>
   <p class="a" style="left:1036px;top:480px;width:790px;font-size:28px;color:var(--LU2)">No mesmo comprovante: horário,<br>quem liberou e quem recebeu.</p></div></div>
  <div class="lei" aria-hidden="true"><i></i><b>4,7 °C</b></div>
  <div class="hora" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20"/><path class="ph" d="M24 24V14"/><path class="pm" d="M24 24V9"/></svg><b>8h</b></div>`,
 css:`&{--cor:#F3B676}
  .dia{position:absolute;left:calc(-1*var(--sx));top:calc(-1*var(--sy));width:calc(1920px + 2*var(--sx));height:calc(1080px + 2*var(--sy));background:linear-gradient(90deg,#FBD59B 0,#F8BE78 100%);pointer-events:none}
  .manha,.noite,.dentro{position:absolute;inset:0;pointer-events:none!important}.manha{color:var(--NO)}.noite{color:var(--LU)}
  .via{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:visible;pointer-events:none}.via path{fill:none;stroke-linejoin:round}.fio{stroke:var(--LU);stroke-opacity:.34;stroke-width:2}.feito{stroke:var(--AM);stroke-width:5}
  .lei,.hora{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none!important;color:var(--LU);font-size:32px;line-height:1}
  .lei b,.hora{white-space:nowrap}.lei b{position:absolute;left:-74px;top:-66px;width:148px;padding:9px 0 10px;text-align:center;border-radius:8px;background:rgba(46,7,17,.90);font-weight:640}
  .lei i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--LU);border:5px solid var(--VM)}
  .lei::before{content:"";position:absolute;left:-1px;top:10px;width:2px;height:var(--fio,150px);background:var(--NO);opacity:.55}
  .hora b{position:absolute;left:-84px;top:0;width:168px;padding:10px 0 11px 44px;text-align:center;border-radius:8px;background:rgba(46,7,17,.90);font-weight:640}
  .hora svg{position:absolute;left:-70px;top:8px;width:36px;height:36px;z-index:1}.hora svg *{fill:none;stroke:var(--AM);stroke-width:4;stroke-linecap:round}
  .van{z-index:2}`,
 monta(c){c.dia=new Dia(c);c.g=new Van(c.corpo,{w:L,x:-400,y:CHAO});c.s={x:X1,nasce:1};c.nt=c.$('.noite');c.fe=c.$('.feito');c.fi=c.$('.fio');c.le=c.$('.lei');c.lb=c.$('.lei b');c.ho=c.$('.hora');c.hb=c.$('.hora b');c.ph=c.$('.ph');c.pm=c.$('.pm');c.g2=c.$('.g2');c.ku=0;
  const passa=x=>x<X0?X0-130*(1-Math.exp((x-X0)/240)):x>X1?X1+110*(1-Math.exp((X1-x)/200)):x;
  c.viaja=()=>{G.killTweensOf(c.s);G.to(c.s,{x:X1,duration:mix(.6,6.2,lim((X1-c.s.x)/(X1-X0),0,1)),ease:'sine.inOut'})};
  c.arrasta(c.g.el,{eixo:'x',inicio(){c.tl?.progress(1);G.killTweensOf(c.s);G.killTweensOf(c.g);c.s.nasce=1;c.x0=c.s.x},move(d){c.s.x=passa(c.x0+d.dx)},
   solta(d){if(d.andou<6){if(c.s.x>X1-40)G.to(c.s,{x:X0,duration:1.5,ease:'passa',onComplete:()=>c.faz(c.viaja)});else c.viaja();return}
    /* fica onde a pessoa soltou, com o embalo; perto de uma ponta, encosta nela */
    const v=lim(d.vx,-2400,2400);let a=lim(c.s.x+v*.22,X0,X1);if(a>X1-120)a=X1;if(a<X0+120)a=X0;const q=Math.abs(a-c.s.x);if(q>1||c.s.x!==a)G.to(c.s,{x:a,duration:lim(.35+q/700,.35,1.4),ease:'freia'})}})},
 mede(c){c.fi.setAttribute('d',`M${-medida.sx-20} ${CHAO}H${1940+medida.sx}`);c.u=NaN},
 entra(c,{dir}){const tl=G.timeline(),s=c.s;c.u=NaN;c.ku=dir<0||calmo.matches?1:0;G.killTweensOf(s);c.g.poe({opacidade:1,extra:0});tl.add(c.titulo('.manha h2',{dur:.95}),0).from('.g1',{autoAlpha:0,y:60,duration:.9},.08).from('.n1',{autoAlpha:0,y:24,duration:.7,stagger:.05},.28);
  if(dir<0||calmo.matches){s.x=X1;s.nasce=1;c.g.poe({x:X1});tl.from(c.g,{opacidade:0,duration:.5},.1)}
  else{s.x=-330-medida.sx;s.nasce=0;c.g.poe({x:s.x});tl.fromTo(s,{nasce:0},{nasce:1,duration:1.5,ease:'power2.out'},0).fromTo(s,{x:-330-medida.sx},{x:X0,duration:1.25,ease:'freia'},.15).fromTo(['.lei','.hora'],{autoAlpha:0},{autoAlpha:1,duration:.35},1.05).to(s,{x:X1,duration:6.2,ease:'sine.inOut'},1.75)}
  c.dica('Arraste o carro',1090,958-SOBE,{espera:dir<0?1.4:8.3});return tl},
 quadro(c,t,dt){const s=c.s,x=s.x,g=c.g,d=c.dia,u=d.u,k=lim((x-X0)/(X1-X0),0,1),meio=Math.sin(Math.PI*k);
  g.x=x;if(!calmo.matches&&Math.abs(g.v)<.03)g.y=CHAO+Math.sin(t*31)*.22;g.extra+=(k-c.ku)*2600;c.ku=k;
  const chave=x+s.nasce*7;if(chave!==c.u){c.u=chave;
   u.k=k;u.xv=x;u.xf=905+2150*(1-k);u.ed=mix(-.14,.46+.54*meio,s.nasce);
   u.es=.05+.95*meio;u.sol[0]=mix(1240,790,k);u.sol[1]=mix(900,mix(756,724,k)-520*Math.pow(meio,.85),s.nasce);u.sol[2]=mix(74,50,meio);
   const lu=lim((k-.70)/.30,0,1),le=1-(1-lu)*(1-lu);u.lua[0]=mix(1990,1772,le);u.lua[1]=mix(660,150,le);u.lua[2]=suave(0,.35,lu);
   const lo=luz(x,900,u.xf,u.ed),f=suave(.12,-.2,lo);u.farol=g.farol=g.facho=f;g.sombra=mix(.7,1,f);const br=mix(.80,1.04,suave(-.55,.2,lo)).toFixed(2);if(br!==c.br){c.br=br;g.el.style.filter=`brightness(${br})`}
   /* a noite descobre o texto da chegada, da direita para a esquerda */
   const m=c.nt.style;if(k>=.999){m.maskImage=m.webkitMaskImage='none';m.visibility=''}else if(u.xf>1780)m.visibility='hidden';else{m.visibility='';m.maskImage=m.webkitMaskImage=`linear-gradient(90deg,transparent ${(u.xf-20).toFixed(0)}px,#000 ${(u.xf+115).toFixed(0)}px)`}
   const T=graus(k),y=Y2-(T-2)*GC,tx=escreve(T);if(tx!==c.tx){c.tx=tx;c.lb.textContent=c.g2.textContent=tx}
   const mi=k*720,q=Math.floor((mi+.5)/10)*10,ho=`${8+(q/60|0)}h${q%60?String(q%60).padStart(2,'0'):''}`;if(ho!==c.hx){c.hx=ho;c.hb.textContent=ho}
   c.ph.setAttribute('transform',`rotate(${(240+mi*.5).toFixed(1)} 24 24)`);c.pm.setAttribute('transform',`rotate(${(mi*6%360).toFixed(1)} 24 24)`);
   c.le.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;c.le.style.setProperty('--fio',(796-SOBE-y).toFixed(0)+'px');c.ho.style.transform=`translate(${x.toFixed(1)}px,${806-SOBE}px)`}
  g.quadro(dt);const la=g.lampada;u.lamp[0]=la.x;u.lamp[1]=la.y+SOBE;if(window.motor.pula)return;
  const b=(t%2.3)/2.3,z=calmo.matches?0:Math.exp(-(((b-.62)/.035)**2))+.6*Math.exp(-(((b-.74)/.04)**2)),f=x-.3235*L,i=f-126;c.fe.setAttribute('d',`M${-medida.sx-20} ${CHAO}L${i.toFixed(1)} ${CHAO}${bioritmo(i,CHAO,.98,.68*(1+.13*z))}L${f.toFixed(1)} ${CHAO}`)},
 /* saída: a van segue viagem */
 sai(c,{tl,dir}){c.tl?.progress(1);G.killTweensOf(c.s);if(dir>0&&!calmo.matches)tl.to(c.s,{x:'+=760',duration:.6,ease:'power2.in'},0)},
 fim(c){c.tx=c.hx=null}
});
