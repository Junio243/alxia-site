const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),button=document.querySelector('button');
const {sin,cos,PI}=Math;
const points=[];
function knot(t){
 return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.22*sin(3*t)]
}
for(let i=0;i<680;i++){
 const t=i*2*PI/680,[x,y,z]=knot(t),next=knot(t+.001);
 let a=next[0]-x,b=next[1]-y,c=next[2]-z;
 const l=Math.hypot(a,b),m=Math.hypot(l,c);
 for(let j=0;j<92;j++){
  const u=j*2*PI/92+t*2,r=.82+.14*cos(5*u-4*t)+.04*sin(j*42);
  const v=r*cos(u),w=r*sin(u);
  points.push([x-v*b/l-w*a*c/l/m,y+v*a/l-w*b*c/l/m,z+w*l/m,j%8===0?1.6:1])
 }
}
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0;
function draw(){
 ctx.clearRect(0,0,1200,1200);
 ctx.globalCompositeOperation='lighter';
 const angle=.53+time*.09,k=.42+.32*sin(time*.33);
 const ca=cos(angle),sa=sin(angle),ck=cos(k),sk=sin(k);
 ctx.fillStyle='#49ffd0';
 for(const [x,y,z,f] of points){
  const h=y*ck-z*sk,d=y*sk+z*ck,s=128*(1+d*.045),size=(1.95+d*.38)*f;
  ctx.globalAlpha=Math.min(1,(.46+d*.135)*f);
  ctx.fillRect(600+s*(x*ca-h*sa),600+s*(x*sa+h*ca),size,size)
 }
}
function frame(now){
 if(!running)return;
 if(now-last>=40){
  if(canvas.getBoundingClientRect().bottom>0){time+=Math.min(now-last,80)/1000;draw()}
  last=now
 }
 requestAnimationFrame(frame)
}
function update(){
 button.textContent=running?'Ⅱ':'▶';
 button.setAttribute('aria-label',running?'Pausar animação':'Iniciar animação');
 if(running)requestAnimationFrame(frame)
}
button.onclick=()=>{running=!running;update()};
draw();update();
