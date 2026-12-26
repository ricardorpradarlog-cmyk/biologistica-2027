/* van.js: a Fiorino de lado. As rodas giram pelo caminho andado e a suspensão responde à aceleração.
   x,y = ponto do chão no meio do carro; w = largura em px do palco; giro em graus (subida e descida). */
const R=1903,em=n=>(n/R).toFixed(5)+'em',rad=Math.PI/180,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export class Van{
  constructor(pai,{w=150,x=0,y=1000,farol=1,facho=1,classe='',grande=w>380}={}){
    Object.assign(this,{x,y,w,giro:0,farol,facho,mira:0,vira:1,freio:0,extra:0,sombra:1,opacidade:1,px:x,py:y,v:0,ang:0,arf:0,varf:0,caminho:0});
    const e=this.el=document.createElement('div');e.className='van '+classe;
    e.innerHTML=`<i class="v-sombra"></i><i class="v-facho"></i><div class="v-chassi"><img src="img/van-corpo${grande?'':'-p'}.webp" alt=""><i class="v-lamp"></i><i class="v-freio"></i></div>`+
      [['t',201.8,246.3],['f',1427.1,1471.6]].map(([k,a,b])=>`<img class="v-pneu" src="img/van-pneu-${k}.webp" alt="" style="left:${em(a)}"><span class="v-aro" style="left:${em(b)}"><img src="img/van-aro.webp" alt=""><img src="img/van-aro-r.webp" alt=""></span>`).join('');
    pai.append(e);const q=s=>e.querySelector(s);
    this.d={chassi:q('.v-chassi'),facho:q('.v-facho'),lamp:q('.v-lamp'),freio:q('.v-freio'),sombra:q('.v-sombra'),aros:[...e.querySelectorAll('.v-aro')]};
    this.r=this.d.aros.map(a=>[...a.children]);this.pinta()}
  /* muda de lugar sem contar como movimento */
  poe(o){Object.assign(this,o);this.px=this.x;this.py=this.y;this.pinta();return this}
  /* frente do farol, em px do palco */
  get lampada(){const a=this.giro*rad,X=this.vira*(1857/R-.5)*this.w,Y=-(835-488)/R*this.w;return{x:this.x+X*Math.cos(a)-Y*Math.sin(a),y:this.y+X*Math.sin(a)+Y*Math.cos(a)}}
  get traseira(){return this.x-this.vira*this.w/2}
  quadro(dt){dt=lim(dt,.001,.05);const a=this.giro*rad,ds=((this.x-this.px)*Math.cos(a)+(this.y-this.py)*Math.sin(a))*this.vira+this.extra;this.px=this.x;this.py=this.y;this.extra=0;
    const alvo=ds/dt/this.w,v0=this.v;this.v+=(alvo-this.v)*Math.min(1,dt*16);const ac=(this.v-v0)/dt;this.caminho+=ds/this.w;
    this.ang+=ds/(2*Math.PI*130/R*this.w)*360;
    const quer=lim(-ac*.11,-1.7,1.7);this.varf+=((quer-this.arf)*150-this.varf*13)*dt;this.arf+=this.varf*dt;
    this.freio+=((ac*Math.sign(this.v||1)<-1.2&&Math.abs(this.v)>.05?1:0)-this.freio)*Math.min(1,dt*9);this.pinta()}
  pinta(){const d=this.d,s=this.el.style,w=this.w,anda=Math.min(1,Math.abs(this.v)*.7),b=(Math.sin(this.caminho*9)+.5*Math.sin(this.caminho*23))*.0013*anda,rapido=lim((Math.abs(this.v)-1.6)/2.2,0,1);
    s.fontSize=w.toFixed(2)+'px';s.transform=`translate(${(this.x-w/2).toFixed(2)}px,${(this.y-w*835/R).toFixed(2)}px) rotate(${this.giro.toFixed(3)}deg) scaleX(${this.vira})`;s.opacity=this.opacidade;
    d.chassi.style.transform=`translateY(${b.toFixed(5)}em) rotate(${this.arf.toFixed(3)}deg)`;
    this.r.forEach(([p,q])=>{p.style.transform=q.style.transform=`rotate(${(this.ang%360).toFixed(1)}deg)`;q.style.opacity=rapido});
    d.facho.style.opacity=(this.facho*this.farol).toFixed(3);d.facho.style.transform=`rotate(${(this.mira+this.arf).toFixed(2)}deg)`;d.lamp.style.opacity=this.farol;d.freio.style.opacity=(.25*this.farol+.75*this.freio).toFixed(3);d.sombra.style.opacity=this.sombra}
  solta(){this.el.remove()}
}
