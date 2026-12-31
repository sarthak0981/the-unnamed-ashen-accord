
// The camera stays on the player's head through the impact and the kneel.
// Time in the garden uses a separate origin so that the cut matches the reach.
let godFall=null,turnTo=0,pitchTo=0,shockAt=0,endLight=null;
const memoryClock=()=>ending-6.7;
function ruinStart(){
 if(!godFall)godFall=point(origin,axes(originalYaw,0),0,1.82,9.38);
 let d=sub(godFall,origin),a=atan2(d[0],-d[2])-originalYaw;
 turnTo=originalYaw+atan2(sin(a),cos(a));pitchTo=atan2(d[1]-1.63,max(.7,hypot(d[0],d[2])));
 shockAt=.72+dist(origin,godFall)/14;
 endLight=[sun,sky,mist,haze,fire].map(v=>v.slice());
 sight=0;loadJob=null;selector=null;finishHook=null;rupture=0
}
function ruinAdvance(t,dt){
 let r=eased((t-.88)/4.96),v=t-shockAt;
 function cue(time,fn){if(t-dt<time&&t>=time)fn()}
 cue(.68,()=>{burst(godFall,frost,174,8,.83)});
 cue(shockAt,()=>{syncSound();});
 
 [sun,sky,mist,haze,fire]=[[1.34,.189,.041],[.071,.017,.022],[.199,.032,.012],[.97,.081,.022],[1,.113,.018]].map((a,i)=>lerp(endLight[i],a,r));
 flash=[...godFall,(2.13+exp(-abs(t-.72)*5)*135)*(1-r)];tint=[.53,.81,1];
 if(t>2.34&&t<9.9){
  for(let i=0;i<4;i++){
   let q=add(origin,dir(turnTo+rr(-1.4,1.4)),rr(.7,13));
   burst(q,hot,1,1.74,1.34)
  }
 }
 if(v>0&&v<.5)flash=[...at(origin,0,1.73),8*exp(-9*v)]
}
function ruinCamera(t){
 if(t>=4.12){witnessFall(t);return}
 const impact=t-shockAt,drop=eased((t-5.9)/.93),bow=eased((t-5.77)/1.79),lift=eased((t-8.71)/2.22);
 const kick=impact>0?sin(impact*18)*exp(-impact*3.31)*opts.motion*.01:0;
 let a=mix(originalYaw,turnTo,eased(t/.78));
 let witness=eased((t-2.28)/1.57)-eased((t-4.04)/1.91);
 a+=.71*witness-.109*bow+.148*lift+.067*kick;
 let pitch=mix(originalPitch,pitchTo,eased(t/.81));
 pitch=mix(pitch,.267,eased((t-2.1)/1.94));
 pitch=mix(pitch,-1.033,eased((t-4.11)/3.19))+.916*lift-.159*kick;
 let h=mix(1.654,.901,drop)-.129*bow-.095*exp(-((t-6.78)**2)/.012)+.21*lift;
 let eye=point(origin,axes(turnTo,0),.044*sin(t*2)+.077*kick,h+.127*kick,.072+.175*drop);
 cam={eye,b:axes(a,pitch,.031*sin(t*2.16)*bow+.128*kick-.044*witness),fov:mix(opts.fov,63,eased(t/6.73))+8*kick}
}
function wreckage(){
 if(ending>=4.12){fallRig(ending);return}
 let t=ending,q=godFall,r=(t-.68)*14;
 if(t<1.91){
  let k=1-eased((t-.72)/1.18);
  ball(q,.29*k,.33*k,.29*k,ice,3,20);
  for(let i=0;i<31;i++){
   let v=dir(i*2.4,sin(i*1.85)*1.43);
   tube(q,add(q,v,(.14+2.21*eased(t/.74)+(i%5)*.61)*k),.048*k,0,frost,3,8)
  }
 }
 if(r>0&&r<48){
  for(let j=0;j<4;j++)hoop([q[0],.088+.296*j,q[2]],X,Z,r*.999-j*.19,r*.999-j*.19,.086/(1+j),j>0?ice:lumen,3,86);
  for(let i=0;i<32;i++){
   let p=add([q[0],.04,q[2]],dir(i*2.4),r);
   tube(p,at(p,0,.53+(i%6)*.266),.071,0,ice,3,5)
  }
 }
 if(t>1.98)for(let i=0;i<68;i++){
  let v=dir(i*2.4),k=eased((t-2.06-(i%9)*.33)/2.17);
  if(!k)continue;
  let p=add(origin,v,3.62+i%14);
  if(abs(p[0])>width||abs(p[2])>17.84)continue;
  const tip=at(p,v[0]*k*.84,k*(.66+.58*(i%6)),v[2]*k*.66);
  tube(p,tip,.226*k,.004,ebony,21,7);
  tube(p,lerp(tip,p,.634),.25*k,.001,hot,3,6)
 }
}

