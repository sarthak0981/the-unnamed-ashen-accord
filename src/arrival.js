
// The opening is independent of the shorter in-game loading screen.
const overture=(()=>{
 const by=id=>document.getElementById(id),root=by('overture'),bar=by('arrivalBar'),next=by('advance'),over=by('over');
 const sky=by('thresholdSky'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let step='loading',paintId=0,release=false;
 over.inert=true;
 const setStep=s=>{root.dataset.step=step=s};
 const delay=(fn,ms)=>setTimeout(fn,reduced?0:ms);
 // One cached sky per viewport. Only the small embers move.
 function draw(){
  if(!root.isConnected)return;
  const w=innerWidth,h=innerHeight,px=Math.min(devicePixelRatio||1,1.6,2300/w,1520/h);
  sky.width=Math.round(w*px);sky.height=Math.round(h*px);
  const g=sky.getContext('2d',{alpha:false});if(!g)return;
  g.scale(px,px);
  let seed=953,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mid=w/2,cy=h*.34,r=Math.min(w*.285,h*.45),tau=Math.PI*2;
  const wash=g.createLinearGradient(0,0,0,h);
  for(const [at,col] of [[0,'#050507'],[.39,'#100e12'],[.62,'#291919'],[.73,'#65311d'],[.81,'#170d0e'],[1,'#060506']])wash.addColorStop(at,col);
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  function mist(x,y,rx,ry,c){
   g.save();g.translate(x,y);g.scale(rx,ry);
   const grd=g.createRadialGradient(0,0,0,0,0,1);grd.addColorStop(0,c);grd.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=grd;g.fillRect(-1,-1,2,2);g.restore()
  }
  mist(mid,h*.7,w*.66,h*.3,'#dc653751');
  for(let i=0;i<360;i++){
   let x=w*random(),y=h*(.19+.62*random()),size=h*(.055+.26*random());
   mist(x,y,size*1.84,size*.64,i%7?'#03030819':'#c06f3921')
  }
  for(let i=0;i<Math.min(1800,w);i++){
   let x=w*random(),y=h*.69*random();
   g.fillStyle='rgba(244,208,160,'+(.04+random()**3*.54)+')';g.fillRect(x,y,random()*1.4+.26,random()+.3)
  }
  g.save();g.translate(mid,cy);
  const arc=(size,color,thick)=>{g.beginPath();g.arc(0,0,size,0,tau);g.lineWidth=thick;g.strokeStyle=color;g.stroke()};
  mist(0,0,r*1.16,r*1.16,'#060609');
  arc(r*.95,'#cf814522',.78);arc(r*.964,'#f4b56931',.65);arc(r*1.045,'#df9d5523',.6);
  g.strokeStyle='#edb87749';g.lineWidth=.76;g.beginPath();
  for(let i=0;i<240;i++){
   const a=i*tau/240,x=Math.cos(a),y=Math.sin(a),t=r*.974,length=i%20===0?.049:i%5===0?.026:.009;
   g.moveTo(x*t,y*t);g.lineTo(x*(t+r*length),y*(t+r*length))
  }g.stroke();
  for(let i=0;i<12;i++){
   g.rotate(tau/12);g.fillStyle='#e4ac6977';g.beginPath();g.moveTo(0,r*1.03);g.lineTo(2,r*1.055);g.lineTo(0,r*1.09);g.lineTo(-2,r*1.055);g.fill()
  }
  g.restore();
  mist(mid,h*.744,w*.57,h*.15,"#f779353d");
  // Layered, backlit ridges with a narrow opening at the centre.
  for(let j=0;j<6;j++){
   const points=[random(),random()];
   for(let k=0;k<11;k++){
    for(let i=points.length-1;i>0;i--)points.splice(i,0,(points[i]+points[i-1])*.5+(random()-.5)*Math.pow(.637,k))
   }
   g.beginPath();g.moveTo(0,h);
   points.forEach((p,i)=>{
    const u=i/(points.length-1),edge=Math.pow(Math.abs(2*u-1),2.3);
    const y=h*(.728+j*.032+(.092+.11*edge)*(p-.42)-edge*(.27-j*.017));
    g.lineTo(u*w,y)
   });
   g.lineTo(w,h);g.closePath();g.fillStyle=['#230f106e','#1a1011a1','#190f11','#100c0f','#0c0a0c','#070609'][j];g.fill()
  }
  mist(mid,h*.62,w*.4,h*.47,'#090609b5');
  const shade=g.createRadialGradient(mid,h*.41,h*.08,mid,h*.41,Math.hypot(mid,.6*h));
  shade.addColorStop(0,'#05040822');shade.addColorStop(.58,'#06050955');shade.addColorStop(1,'#030306eb');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
 }
 const redraw=()=>{cancelAnimationFrame(paintId);paintId=requestAnimationFrame(draw)};
 draw();addEventListener('resize',redraw);
 const particles=root.querySelector('.cinders');
 if(!reduced)for(let n=0;n<52;n++){
  const p=document.createElement('i'),f=(n*.6180339)%1;
  p.style.cssText='--x:'+100*f+'%;--life:'+(10+n%13)+'s;--start:-'+(n*1.471%21)+'s;--drift:'+Math.round(90*Math.cos(n*2.7))+'px';
  particles.append(p)
 }
 function progress(value){
  if(step!=='loading')return;
  bar.value=Math.max(bar.value,Math.min(1,value));
  by('arrivalPercent').textContent=Math.round(bar.value*100)+'%'
 }
 function reveal(){
  next.disabled=false;next.hidden=false
 }
 function ready(){
  if(step!=='loading')return;
  progress(1);setStep('filled');
  delay(()=>{by('arrivalPercent').hidden=true;setStep('controls');reveal()},170)
 }
 function clear(){
  removeEventListener('resize',redraw);cancelAnimationFrame(paintId);
  removeEventListener('keydown',keydown,true);removeEventListener('keyup',keyup,true);
  removeEventListener('blur',keyReset);root.remove();over.inert=false
 }
 function advance(){
  if(step!=='controls'&&step!=='story')return;
  if(typeof audioStart==='function')audioStart();
  next.disabled=true;
  if(step==='controls'){
   setStep('turn');next.hidden=true;
   delay(()=>{
    by('primer').hidden=true;by('measureLine').setAttribute('aria-hidden','true');by('openingWords').hidden=false;
    setStep('story');reveal()
   },500)
  }else{
   setStep('leaving');
   delay(()=>{setStep('done');clear()},900)
  }
 }
 function keydown(e){
  if(e.key!=='Enter'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat||release)return;
  release=true;advance()
 }
 function keyup(e){if(e.key==='Enter')release=false}
 function keyReset(){release=false}addEventListener('blur',keyReset);
 addEventListener('keydown',keydown,true);addEventListener('keyup',keyup,true);
 next.addEventListener('click',advance);
 return {ready,progress,get covered(){return step!=='leaving'&&step!=='done'},abort(){setStep('done');clear()}}
})();
