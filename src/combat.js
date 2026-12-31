
// Each action owns both its loaded rounds and its loose ammunition.
// No transfer occurs before a fresh cylinder locks into the receiver.
let stores,loadJob=null,sight=0,bladeBeat=0,bladeWindow=0,brace=0;
const firearmHeld=()=>gun===1||gun===2;
function resetArms(){
 stores=[null,{size:24,clip:24,cap:96,spare:96,time:1.21},{size:6,clip:6,cap:24,spare:24,time:1.62}];
 loadJob=null;sight=bladeBeat=bladeWindow=brace=0
}
function restock(n=100){
 for(let i of [1,2]){let a=stores[i];a.spare=min(a.cap,a.spare+n*(i===1?8:2))}
}
function countText(i){
 let a=stores[i];return a.clip+' / '+a.spare+(i===1?'   Spines':'   Shells')
}
function reload(manual=true){
 if(!firearmHeld()||loadJob||swap||selector||cinema||forge||stage===4||mode!=='play')return;
 let a=stores[gun];if(a.clip===a.size)return;
 if(!a.spare){if(manual)popup('No reserve ammunition',1.05);return}
 if(player.attack>.12&&!manual)return;
 loadJob={gun,t:0,delay:max(0,player.attack-.045),length:a.time,latched:false};
 queuedStrike=null
}
const loadAt=()=>loadJob?cl(loadJob.t/loadJob.length):0;
function armsTick(dt){
 bladeWindow=max(0,bladeWindow-dt);
 if(firearmHeld()&&!stores[gun].clip&&!loadJob)reload(false);
 if(loadJob){
  const job=loadJob;
  if(job.delay>0)job.delay-=dt;
  else {
   const prev=loadAt();job.t+=dt;let t=loadAt();
   
   if(t>=.69&&!job.latched){
    let a=stores[job.gun],n=min(a.size-a.clip,a.spare);
    a.clip+=n;a.spare-=n;job.latched=true;sample('chain',null,.59,1.39,{tag:'reload',take:2});
   }
   
   if(t===1)loadJob=null
  }
 }
 let aim=(mouse.right||keys.KeyB)&&!loadJob&&!swap&&!selector&&!forge&&!cinema&&!bookOpen;
 sight=mix(sight,aim?1:0,1-exp(-dt*19));if(sight<.002)sight=0;
 let eye=at(player.p,0,1.49),to=dir(player.yaw,player.pitch);
 let close=!clear(eye,add(eye,to,1.09));
 brace=mix(brace,close?1:0,1-exp(-dt*13))
}
function reticle(visible){
 let show=visible&&!forge&&!bookOpen&&!cinema&&mode==='play';
 $('cross').hidden=!show;
 let bar=$('loadBar');bar.hidden=!show||!loadJob;
 if(!bar.hidden)bar.style.setProperty('--loaded',100*loadAt()+'%')
}
function bladeMotion(k){
 const reverse=bladeBeat===2?-1:1,slam=bladeBeat===3||heavy;
 let wind=eased(k/.215),drive=eased((k-.19)/.29),back=eased((k-.51)/.49);
 const sweep=wind*(1-back),u=drive*2-1;
 let x=slam?.088:reverse*(-.31*u+.041);
 let y=slam?mix(.192,-.36,drive):-.116-.112*u+.064*sin(PI*drive);
 return {sweep,x,y,rot:turn(-.119-reverse*.51*u*sweep,-.55-(slam?1.56:.57)*drive*sweep+.34*(1-drive)*sweep, .12+(slam?.17:reverse*(1.49*u+.36))*sweep)}
}
function bladeTrail(base,k){
 if(k<.212||k>.68||swap)return;
 const slam=bladeBeat===3||heavy,sign=bladeBeat===2?-1:1;
 const c=slam?[8,2.37,.28]:[.84,1.7,3.4];
 let last;
 for(let i=0;i<15;i++){
  const v=i/14,t=cl((k-.21-.169*v)/.3),s=sin(PI*t),dx=sign*(1-2*t);
  let p=point(cam.eye,base,slam?.086-.163*t:dx*1.07,slam?.95-1.72*t:.38*dx-.1,1.07+.46*s);
  let b=point(cam.eye,base,slam?-.07:-.25*sign,-.272,.62),q=lerp(p,b,(1-v)*.105*s);
  if(last&&s>0)quad(last.p,p,q,last.q,mul(c,(1-v)*s),3);
  last={p,q}
 }
}

// Terrain detection is still used for visual ripples in the Vale.
function contactType(p){
 let [x,y,z]=p;
 if(vale){
  if(onPlanks(x,z)&&y>=deckY-.01)return 'timber';
  if(y<.02)return 'water';
  if(y<.53||abs(x-pathX(z))<.96)return 'gravel';
  return y>8.9?'scree':'grass'
 }
 if(forge&&abs(x)<2&&abs(z-4)<1.3||level===1&&abs(abs(x)-width+2.17)<.84)return 'grate';
 if(!forge&&level===2&&abs(x)>2.74)return 'grass';
 if(!forge&&level===3&&abs(x)<1.58&&z<12)return 'cloth';
 if(vents.some(v=>dist(v.p,p)<1.36))return 'grate';
 return high?'marble':'stone'
}

