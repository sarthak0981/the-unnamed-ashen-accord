
const creditCards=[
 ['Created and Developed by','SARTHAK SHARMA'],
 ['Story by','SARTHAK SHARMA'],
 ['Code','GPT-6.3 Astra'],
 ['Music','Scott Buckley','scottbuckley.com.au','CC-BY 4.0'],
 ['','Thank you for playing']
];
let creditsTime=0,creditsIndex=-1,creditsDraw=0;
function startCredits(fromStory){
 if(mode==='credits')return;
 audioStart();unlock();resetFilm();resetBreak();resetDuel();
 mode='credits';level=2;stage=5;vale=forge=high=false;garden=raw=true;
 variantLast=2;mask=127;player={p:[0,0,0]};
 foes=[];shots=[];rings=[];drops=[];waves=[];bolts=[];particles=[];entry=null;
 hurt=fade=0;flash=[0,0,0,0];dialog=null;
 $('over').hidden=$('film').hidden=$('hud').hidden=$('last').hidden=true;
 $('loading').style.opacity=0;
 $('credits').hidden=false;
 $('leaveRoll').textContent=coarse||innerWidth<550?'Tap to skip':'Click or press any key to skip';
 syncSound();creditsTime=creditsDraw=0;creditsIndex=-1;
 makeMemory();lastT=performance.now();creditsFrame(0)
}
function leaveCredits(){
 if(mode!=='credits')return;
 $('credits').hidden=true;$('roll').replaceChildren();
 panel('menu');render();lastT=performance.now()
}
function creditsFrame(dt){
 creditsTime+=dt;
 if(creditsTime>=18){leaveCredits();return}
 const index=floor(creditsTime/3.6),phase=creditsTime-3.6*index,roll=$('roll');
 if(index!==creditsIndex){
  creditsIndex=index;
  let [job,name,web,license]=creditCards[index];
  roll.innerHTML=(job?'<small>'+job+'</small>':'<img class="official" alt="UNNAMED — The Ashen Accord">')+
   '<div>'+name+'</div>'+(web?'<span>'+web+'</span><em>'+license+'</em>':'');
  if(!job)roll.firstElementChild.src=$('brand').src;
  roll.className=index===4?'thanks':''
 }
 const progress=creditsTime/18;
 roll.style.opacity=eased(phase/.76)*(1-eased((phase-2.77)/.74));
 fade=1-eased(creditsTime/.9)*eased((18-creditsTime)/1.1);
 // The menu takes the baton when the last card closes.
 if(dt===0||creditsTime-creditsDraw>.041){
  creditsDraw=creditsTime;
  let a=progress*.36-.21;
  cam=aimed([sin(a)*5.1,.93+.18*sin(a*5.1)+.06*cos(a*12),cos(a)*5.1],[.19,.92+progress*.6,-3.5],54-6*progress);
  advect(dt);visuals();paint()
 }
}

