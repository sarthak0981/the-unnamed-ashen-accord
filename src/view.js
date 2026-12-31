
let ending=0,inGarden=false,raw=false,variantFinal=0;
function visuals(){
 bodyParts.length=viewParts.length=0;partBatch=bodyParts;
 let p=player.p,b=cam.b;
 blobs=[];let t=clock;
 if(directing()){entranceActors()}else if(judgment()){trialActors(cinema.t);showBreak()}else if(!raw){
  if(!cinema&&mode!=='ending')legs();for(let e of foes)if(!(e.delayed>0))monster(e);
  showBreak();drawField();combatArt();
  encounterVFX();drawShells()
 }
 if(mode==='ending')storyActors();else if(vale)drawValeTrail();
 function memory(q){
 let c=at(q,0,1.61+sin(t*2)*.056);
 for(let j=0;j<8;j++){let a=j*2.4+t*.6,v=[sin(a),0,cos(a)];tube(add(c,U,-.116),add(add(c,v,.135),U,.08+.09*sin(j*6.6)),.051,.002,j%2?gold:glow,j%2?2:3,6)}
 ball(c,.071,.118,.071,amber,3,8);
 }
 if(mode!=='credits'&&!cinema&&!vale&&mode!=='ending'&&(forge||!(mask&1<<level)||raw))memory(memSpot);
 if(stage===3&&!raw&&!challenge){let c=add(exitSpot,U,2.2);
 hoop(c,X,U,2.13,2.13,.036,amber,3,64);for(let i=0;i<16;i++){let a=t*.34+i*T/16;let v=[cos(a),sin(a),0];tube(add(c,v,1.98),add(c,v,1.73),.052,.0,amber,3,5)}}
 for(let e of drops){let q=at(e.p,0,.095*sin(t*3.2));ball(q,.073,.13,.073,amber,3,6);hoop(q,U,X,.19,.19,.013,gold,2,14)}
 for(let s of shots)rod(s.a,s.b,s.pierce?.027:.007,s.pierce?ice:amber,3,6);
 for(let r of rings)if(r.t>=0){
  let k=1+eased(r.t/.18)*(1-eased((r.t-.63)/.34))*.94;
  let b=compose(cam.b,turn(0,-1.46*eased(r.t/.14)*(1-eased((r.t-.81)/.18)),r.t*37.7));
  piece('halo',point(r.p,b,0,-.184*k,-.027*k),b,k,splitter)
 }
 for(let h of waves){let q=add(h.p,U,.144);hoop(q,X,Z,h.r,h.r,.056,glow,3,44);hoop(q,X,Z,h.r-.21,h.r-.21,.019,amber,3,42)}
 for(let e of foes)if(e.wind>0&&e.kind===2)hoop(add(e.p,U,.091),X,Z,1.57,1.57,.031,amber,3,32);
 for(let q of bolts)ball(q.p,.153,.153,.153,q.turned?ice:amber,3,6);
 if(!raw&&mode!=='ending'&&skillAnim>0&&lash&&gun!==0&&player.pull>2.01)fetter(point(cam.eye,b,-.16,-.13,.54),lash,.075,1.32);
 upload(actors);
 atmosphere();flareDeaths();if(mode==='ending')visionDust();
 if(!cinema&&entry&&level<4&&stage<=2&&entry.age<5.14){
  let q=entry.points[0],w=eased(entry.age/.87)*(1-eased((entry.age-4.03)/1.11));
  let c=at(q,0,1.98,q[2]>0?1.57:-1.57);
  sprite(c,3.21*w,3.14*w,mul(hot,.7*w),8);
  for(let j=0;j<22;j++){
   let t=j*T/22+clock*.571;
   sprite(at(c,2.15*w*sin(t),2.15*w*cos(t)),.51,.51,mul(hot,.38*w),8,j*.72)
  }
 }
 for(let e of foes)if(e.cast?.zones.length){
  let c=e.cast,progress=cl(1-c.left/c.time);
  for(let q of c.zones)for(let i=0;i<19;i++){
   let d=add(q,dir(i*T/19),c.r*(.94+.063*sin(i+clock*3)));
   let p=at(ground(d[0],d[2]),0,.38+.15*sin(i+clock*9));
   sprite(p,.25,.87+.7*progress,mul(hot,.143+.23*progress),8,i*.54);
   let n=(i*.617+clock*.82)%1;
   sprite(add(p,U,1.62*n),.051,.139,mul(lumen,1.21*sin(PI*n)),5,i)
  }
 }
 for(let q of bolts)sprite(q.p,.97,.97,glow,8);
 for(let d of drops)sprite(d.p,.5,.5,glow,8);
 if(stage===3&&!raw&&!challenge)sprite(at(exitSpot,0,2.2),2.62,2.62,[1.85,.37,.07],8);
 if(!judgment()&&!vale&&!forge&&!(mask&1<<level))sprite(at(memSpot,0,1.64),.78,.78,[2,.42,.055],8);
 for(let e of foes){if(e.cast){let c=add(center(e),U,.19);sprite(c,.57,.57,e.holy?frost:hot,8)}if(e.wind>0){let k=1-e.wind/e.tell;sprite(at(center(e),0,.16),.27+k,.3+k,mul(e.holy?amber:glow,k*.76),8)}}
 upload(sparks);
 partBatch=viewParts;
 if(!bookOpen&&!cinema&&!raw&&mode!=='ending'&&!forge&&(!explore||opts.hud))handRig();upload(hands);
}
function camera(){filmLight=1;focusAt=softness=0;shotColor=[1,1,1];
 let p=player,w=p.walk,m=p.moving,t=clock,v=opts.motion*.01;
 if(raw){cam={eye:[-.85+.126*sin(t*.13),1.61+.032*cos(t*.25),14.85+.14*cos(t*.16)],b:axes(-.346+.012*sin(t*.11),.092+.006*sin(t*.2)),fov:70};return}
 let body=axes(p.yaw,0),j=shake*v;
 let eye=point(p.p,body,.042*sin(w)*m*v,1.654+(.032*m*sin(w*2)+.009*sin(t*1.8)-.071*sin(PI*p.landing/.175))*v,.086+.178*eased((-p.pitch-.83)/.69));
 let roll=(.016*m*sin(w)+p.sway*.017+sin(t*66)*shake*.044)*v;
 cam={eye,b:axes(p.yaw+v*.005*m*sin(w)+j*.045*sin(t*98),p.pitch+p.kick*.159+v*.003*cos(t*2)+j*.076*sin(t*76),roll),fov:opts.fov+v*(p.dash*22+m*(keys.ShiftLeft?5:1.5))};
 if(!cinema&&mode==='play')cam.fov=mix(cam.fov,opts.fov*.88,sight);
 if(cinema)filmCamera();
 if(mode==='ending')storyCamera();
 if(!cinema&&mode==='play'&&flow){
  let j=v*flow.kick/ .165,punch=v*sin(PI*cl(flow.thrust/.36)),slip=v*sin(PI*cl(flow.slip/.35));
  if(j>0||punch>0||slip>0){
   cam.b=compose(cam.b,turn(.009*j*flow.lean,.012*j-.023*punch,.016*j*flow.lean+.013*slip));
   cam.fov+=4*slip-4.5*punch-1.15*j
  }
  if(finishHook&&gun===0&&!swap)cam.fov-=6*v*sin(PI*cl(finishHook.age/.61))
 }
}
function render(){camera();visuals();paint()}

