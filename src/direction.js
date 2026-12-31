
// Shot times belong to the scene clock. Actual combatants are frozen during
// the establishing shots, then handed back at their reserved entrance points.
const openings=[
 {duration:6.1,reveal:1.42,title:3.35},
 {duration:7.2,reveal:1.68,title:4.57},
 {duration:7.8,reveal:1.73,title:5.11},
 {duration:8.6,reveal:2.37,title:5.6},
 {duration:9.2,reveal:1.89,title:6.01},
 {duration:8.2,reveal:2.16,title:5.35},
 {duration:22.3,reveal:17.45,title:17.45}
];
const directing=()=>cinema&&(cinema.type==='lord'||cinema.type==='ascend');
const courtMemory=()=>directing()&&level===6&&cinema.type==='lord'&&cinema.t>=10.4&&cinema.t<13.53;
let exitMatte=0,filmLight=1,focusAt=0,softness=0,shotColor=[1,1,1];
function screenGate(){
 const wide=2.39,real=innerWidth/innerHeight;
 let ratio=0;
 if(cinema)ratio=(cinema.join?1:eased(cinema.t/.68))*(cinema.type==='trial'?1:eased((cinema.end-cinema.t)/.68));
 else if(mode==='ending')ratio=eased(ending/.66);
 else if(mode==='credits')ratio=eased(creditsTime/.56)*eased((18-creditsTime)/.62);
 else if(exitMatte>0&&mode==='play')ratio=eased(exitMatte/.4);
 const w=mix(1,min(1,wide/real),ratio),h=mix(1,min(1,real/wide),ratio);
 const vw=Math.round(w*W),vh=Math.round(h*H);
 let root=document.documentElement.style;
 root.setProperty('--matteX',(50-50*w)+'%');root.setProperty('--matteY',(50-50*h)+'%');
 root.setProperty('--gate',innerWidth*w/100+'px');
 root.setProperty('--gateH',innerHeight*h/100+'px');
 return {w:vw,h:vh,x:floor((W-vw)/2),y:floor((H-vh)/2),aspect:real*w/h}
}
function shot(eye,aim,fov,roll=0,blur=.55){
 cam=aimed(eye,aim,fov,roll);focusAt=len(sub(eye,aim));softness=blur
}
function stageMark(){
 const sign=(entry?.z??-1)<0?1:-1;
 if(level===4)return {o:ground(0,entry.z-sign*2.18),s:sign};
 const z=level===3?-12.5:level===6?-8.8:sign===1?-11.8:10.91;
 return {o:ground(0,z),s:level===3||level===6?1:sign}
}
function beginEntrance(type){
 let phase=type==='ascend',cfg=phase?{duration:4.67,reveal:0,title:1.69}:openings[level];
 cinema={type,t:0,end:cfg.duration,reveal:cfg.reveal,title:cfg.title};
 $('sceneTitle').className='inscription';
 $('sceneTitle').innerHTML='<small>'+ (phase?'The last god':chapters[level])+'</small><strong>'+(phase?'Unbound':lords[level])+'</strong>';
 $('framing').className='dramatic';$('sceneTitle').style.opacity=0;
 if(!phase){
  let m=entry.points[floor(entry.points.length/2)],d=towards(player.p,m);
  player.yaw=atan2(d[0],-d[2]);player.pitch=.026;dialog=null
 }
}
function directorTick(c){
 const t=c.t;
 $('sceneTitle').style.opacity=eased((t-c.title)/.62)*eased((c.end-t-.67)/.64);
 if(c.type==='lord'&&level===6){
  if(t>=10.4&&t<13.53)fade=max(fade,1-eased((t-10.4)/.27),eased((t-13.19)/.34));
  if(t>=13.53&&t<17.45)fade=max(fade,1-eased((t-13.53)/.35),eased((t-17.06)/.39))
 }
 if(t>c.end-.93)fade=eased((t-c.end+.93)/.41)*(1-eased((t-c.end+.51)/.51));
}
function directCamera(){
 let {t,end,type}=cinema;
 if(t>end-.51)return;
 let {o,s}=stageMark(),v=t/end;
 let P=(x,y,z)=>at(o,x*s,y,z*s),pan=(a,b)=>eased((t-a)/(b-a));
 function see(x,y,z,h,fov,tx=0,tz=0,roll=0,lens=.48){shot(P(x,y,z),P(tx,h,tz),fov,roll,lens)}
 let dawn=pan(0,cinema.reveal+.51);
 filmLight=.25+.76*dawn;shotColor=level>=4?[.98,1,1.095]:[1.1,.975,.905];
 if(type==='ascend'){
  let a=pan(0,3.95),b=sin(PI*pan(0,4.34));
  see(-3.3+5.3*a,.7+2*a,6.2+1.31*a,2.72+1.1*b,54-6*a,0,0,-.04*b);
  filmLight=.48+1.41*pan(.4,2.23);
 }else if(level===0){
  if(t<1.42)see(-1.63+.7*dawn,.38,3.12,.48,37,-.48,1.07,-.045,.8);
  else see(1.46-2.24*v,.74+.29*v,7.7-2.1*v,1.68,42,0,0,0,.47);
 }else if(level===1){
  if(t<1.68)see(-1.79,.4,4.1-.6*dawn,.17,32,0,.7,-.04);
  else see(2.26-3.52*v,.69+.67*v,7.39-.94*v,1.22+.65*pan(1.68,4.6),47,0,0,.015);
 }else if(level===2){
  let a=pan(1.64,5.02);
  if(t<1.73)see(.73,.27,3.4,.27,29,-.4,1.9,0,.96);
  else if(t<5.07)see(-.74+.84*a,2.13+.19*a,2.48-.48*a,2.302,39-6*a,0,.04,-.035,.96);
  else see(.81,.78,5.36+.57*v,1.35,39);
 }else if(level===3){
  let a=pan(0,5.31);see(-1.48+2.12*a,.21+2.05*a,6.4+2.71*a,.34+2.05*a,47-5*a,0,-1.19);
 }else if(level===4){
  const drift=pan(.12,8.68),move=pan(1.16,6.72),pulse=sin(PI*pan(1.76,2.53));
  const range=11.94-2.18*drift+(s<0?.84:0);
  const above=1.94-.53*move+(floorY(o[2]+s*range)-o[1])*.64;
  see(-1.56+2.67*drift,above,range,2.05-.59*move+(s<0?.26:0),38.6+4.13*move,
      -.22*move,2.96*move,0,.29);
  filmLight=.42+.46*dawn+.32*pulse;
 }else if(level===5){
  if(t<2.16)see(-.19-.18*dawn,1.61,6.11-.36*dawn,1.68,36,-.24,-.07,0,.63);
  else if(t<5.22)see(1.54-1.12*pan(2.16,5.22),2.05,3.12,2.06,33);
  else see(.11,1.4,6.82,1.52,40);
 }else{
  if(courtMemory()){
   trialCamera(27.88+(t-10.4)*1.25);filmLight=.96;shotColor=[.93,.92,.93];focusAt=1.7;softness=.81
  }else if(t>=13.53&&t<17.45){
   let a=pan(13.53,17.45);see(.51-.29*a,1.19,2.42-.13*a,1.155,35,-.076,1.51,-.08,.61);
   filmLight=.86
  }else{
   let after=t>=17.45,a=after?pan(17.45,21.7):pan(0,10.4);
   filmLight=after?.86+.51*a:.19+.27*pan(2.11,9);
   if(after)see(1.61-2.24*a,1.15,11.76+2.89*a,4.69,48,0,-1.6);
   else see(-4.85+7.24*a,.46+.71*a,16.63-2.27*a,4.62,49,-1.67+2.97*a,-.88,-.024)
  }
 }
}
function stagedLord(pos,k,s,i=0,walk=0,phase=0,hero=false){
 const yaw=s===1?PI:0;
 const e={p:pos,k,boss:!hero,exile:hero,holy:level>=4&&!hero,phase,move:walk,sub:i,ranged:false,
  yaw,hit:0,wind:0,slash:0,arrive:0,recover:0,breakTime:0,pose:true};
 if(level===4){
  e.ranged=i!==1;
  let goal=atan2(player.p[0]-pos[0],pos[2]-player.p[2]);
  e.yaw+=atan2(sin(goal-yaw),cos(goal-yaw))*eased((cinema.t-4.35)/2.25)
 }
 if(level===5&&!hero){e.guard=eased((cinema.t-2.31)/1.22)*(1-eased((cinema.t-5.28)/1.86))}
 if(level===2)e.bow=.41*(1-eased((cinema.t-2.04)/2.62));
 if(cinema.type==='ascend'){e.fury=true;e.breakTime=.96*(1-cl(cinema.t/3.16))}
 monster(e)
}
function entranceActors(){
 const {t,type,end}=cinema;
 if(t>end-.51){for(const e of foes)if(e.alive)monster(e);return}
 const {o,s}=stageMark(),P=(x,y,z)=>at(o,x*s,y,z*s),rise=(a,d)=>eased((t-a)/d);
 const light=(h,z,n,c)=>{flash=[...P(0,h,z),n];tint=c};
 const fireColor=[1,.247,.041];
 if(type==='ascend'){
  const a=rise(.48,2.18),b=sin(PI*rise(0,4.48));
  stagedLord(P(0,1.3*b,0),1.44+a*.89,s,1);
  light(3,1,6+63*b,[1,.41,.14]);
  for(let j=0;j<7;j++){let q=P(0,.16+j*.14+5*a,0),r=.54+(1.28+j*.18)*b;loop3(q,X,Z,r,r,.021,j%2?lumen:ice,3,56)}
  for(let i=0;i<48;i++){
   let f=(i/48+t*.26)%1,d=dir(i*2.4+t*.62);
   let p=add(o,d,1.24+f*2.34);p[1]+=f*6.6;rod(p,add(p,U,.21*b),.019,hot,3,5)
  }
  return
 }
 if(level===0){
  let a=rise(.51,3.64),z=-1.78*(1-a);
  for(let side of sides){
   let last=P(side*.66,1.82,z);
   for(let i=1;i<=32;i++){
    let f=i/32,p=P(side*(.66+.74*f+.09*sin(f*9+t*2)),.055+1.76*max(0,1-3.35*f)**2,z+3.73*f);
    let forward=norm(sub(p,last)),across=norm(cross(forward,X));
    loop3(lerp(p,last,.5),forward,i%2?X:across,.093,.049,.014,i%4?steel:gold,17,12,5);last=p
   }
  }
  stagedLord(P(0,0,z),1.64,s,0,sin(a*PI),a*11);
  light(3.8,.85,.4+18*rise(1.4,1.61),[1,.64,.26])
 }else if(level===1){
  const a=rise(1.64,2.92);
  for(let j=1;j<14;j++)hoop(P(0,.044+.013*sin(t*4+j),0),X,Z,.19*j,.17*j,.088,j%3?hot:lumen,3,58);
  for(let i=0;i<55;i++){let f=(i*.79+t*.4)%1,q=add(o,dir(i*2.4),1.29+.82*sin(i*34));q[1]+=.064;let tip=at(q,.16*sin(i+t*5),f*(.53+a*1.9),.09);tube(q,tip,.064*(1-f),.001,hot,3,6)}
  if(a>0)stagedLord(P(0,-3.97*(1-a),0),1.76,s);
  light(.96,1.29,2+24*a,fireColor)
 }else if(level===2){
  for(let i=0;i<74;i++){
   let a=i*2.4,r=1.11+(i%8)*.32,q=add(o,dir(a),r),h=.28+.11*sin(i*4),p=at(q,.054,h);
   rod(q,p,.012,ox,19,5);
   for(let j=0;j<6;j++){let d=dir(a+j*1.047);tube(p,add(add(p,d,.077),U,-.034),.036,.006,j%3?dress:ox,19,5)}
  }
  stagedLord(o,1.32,s);light(2.5,1.26,4.81,[1,.66,.37])
 }else if(level===3){
  stagedLord(P(0,0,-1.87),1.63,s);
  for(const side of sides)for(let i=0;i<13;i++){
   let q=P(side*(1.74+i*.12),0,-4.6+i*.56),a=rise(.98+i*.185,.63);
   if(a){
    for(let j=0;j<6;j++){
     let u=t*4+j*1.61+i*3.65,h=a*(.63+.77*(.5+.5*sin(u))+.52*(.5+.5*sin(i+t*5.2)));
     let base=at(q,.16*sin(j),.02,.14*cos(j)),belly=at(base,.068*sin(u),h*.28,.09),tip=at(base,.23*sin(u*.71),h,.19*cos(u));
     tube(base,belly,.077*a,.117*a,hot,3,7);tube(belly,tip,.117*a,.001,hot,3,7);
     if(j%2===0)tube(base,at(belly,.019,.19),.081*a,.002,lumen,3,6);
     let y=(j*.61+i*.33+t*.67)%1;
     rod(at(q,.31*sin(u+y),y*2.56*a),at(q,.31*sin(u+y),y*2.56*a+.062),.011,hot,3,5)
    }

   }
  }
  light(1.89,.34,24*rise(2.36,2.27),fireColor)
 }else if(level===4){
  thresholdPassage(t,o,s,P,rise,light);
 }else if(level===5){
  stagedLord(o,1.33,s);
  if(t<2.16)stagedLord(P(-1.16,0,4.06),1,-s,0,0,0,true);
  light(2,1.7,6,[.88,.79,.59])
 }else if(courtMemory()){
  trialActors(27.88+(t-10.4)*1.25);light(2.51,2,4,[.65,.8,1])
 }else if(t>=13.53&&t<17.45){
  const a=rise(14.22,1.83),b=turn(.02,-.31-a*.14,-.21+.14*a);
  let hand=P(0,1.12+.07*a,1.51);
  piece('sword',hand,b,1,sword);humanGrip(hand,b,a);
  light(2.06,2.28,6,[1,.59,.29])
 }else{
  for(let i=0;i<3;i++){
   let a=rise(1.34+i*2.5,2.29);if(!a)continue;
   let x=[-5.22,5.22,0][i],q=P(x,(1-a)*11+.12,i<2?-2.91:-.21);
   stagedLord(q,i===2?4.12:3.16,s,i);
   loop3(add(q,U,i===2?6.31:5.01),X,U,i===2?3.62:2.54,i===2?3.62:2.54,.035,ice,3,64)
  }
  light(5.1,2.4,16*rise(17.41,.42),[1,.71,.38])
 }
}

// Three heralds advance through one gate. Keep the original arena reservation,
// reveal cue, title timing, encounter hand-off and skip path.
function thresholdPassage(t,o,s,P,rise,light){
 const open=rise(.33,1.69)*(1-rise(6.24,1.77)),h=1.81;
 const r=3.32*open,center=P(0,h,0),shine=[6.4,3.4,.93];
 const polar=(a,d,z)=>P(d*cos(a),h+d*sin(a),z);
 if(r>.015){
  quad(P(-r,h-r,0),P(r,h-r,0),P(r,h+r,0),P(-r,h+r,0),[center[1],r,t],31);
  loop3(center,X,U,r,r,.034*open,shine,3,116,6);
  loop3(center,X,U,r*1.088,r*1.088,.012*open,lumen,3,116,5);
  loop3(center,X,U,r*1.102,r*1.102,.009*open,shine,3,116,5);
  for(let i=0;i<96;i++){
   const a=T*i/96+t*.094,major=i%8===0;
   const edge=(offset,d)=>polar(a+offset,d*r,.039);
   rod(edge(0,1.025),edge(0,i%2?1.044:1.067),.011*open,shine,3,5);
   if(!major)continue;
   for(const side of sides){
    const b=edge(.031*side,1.087);
    rod(edge(0,1.012),b,.014*open,lumen,3,5);
    rod(b,edge(0,1.19),.009*open,shine,3,5)
   }
  }
  for(let j=0;j<7;j++){
   let f=j*2.399-t*(.41+.045*j),q;
   for(let i=0;i<=31;i++){
    let a=f+i*.029,d=r*(.945+.051*sin(6*a+t*2+j)+.017*sin(a*31-j*3+t*4));
    let next=polar(a,d,.045+.053*sin(t+j+a));
    if(i)rod(q,next,.015*open*sin(i*PI/32),j%2?ice:shine,3,4);
    q=next
   }
  }
  for(let i=0;i<160;i++){
   const a=2.39996*i+t*.25,f=(i*.618+t*(.4+.11*sin(i)))%1;
   let p=polar(a+f*.21,r*(.98+f*(.18+.16*cos(i*7))),f*f*1.73);
   let tail=at(p,.065*sin(a),-.056*cos(a),-.19*s*f);
   rod(p,tail,open*.014*sin(f*PI),i%4?shine:ice,3,4)
  }
 }
 light(h+.34,1.02,open*(11.2+14.1*sin(PI*rise(1.55,.97))),[.52,.76,1]);
 for(let i=0;i<3;i++){
  const side=i-1,launch=[2.26,1.58,2.64][i],a=rise(launch,i===1?4.1:3.78);
  if(!a)continue;
  const goal=entry.points[i],forward=(goal[2]-o[2])*s,z=mix(-1.62,forward,a);
  const x=mix(side*1.37,goal[0],a),p=P(s*x,0,z);
  // Smooth the knees over the actual stair risers.
  p[1]=0;
  for(let j=-4;j<=4;j++)p[1]+=floorY(p[2]+.096*j,x)/9;
  p[1]=mix(p[1],goal[1],rise(launch+3.38,.72));
  const walk=sin(PI*a),phase= i*1.57+(a-1)*(forward+1.62)*4.38;
  stagedLord(p,1.2,s,i,walk,phase)
 }
}

