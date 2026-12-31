
// Gold filigree sits on the wrist cuffs. Each unlocked gift lights a new setting.
function wearGifts(a,b,t){
 if(!gifts&&!flow.guard&&!petals)return;
 const col=flow.guard?ice:lumen;
 let atCuff=(ang,r,z)=>point(a,b,cos(ang)*r,sin(ang)*r*.954,t*z);
 for(let i=0;i<7;i++){
  let angle=PI*.5+(i-3)*.325;
  if(hasGift(i)){
   let j=atCuff(angle,.076,.322),side=add(mul(b[0],-sin(angle)),b[1],cos(angle));
   for(let x of sides){
    let u=add(j,side,.007*x);
    for(let y of sides)rod(u,add(j,b[2],y*.013*t),.0017,inlay,18,5)
   }
   ball(j,.0038,.0038,.0038,col,3,6);
  }
  if(petals&(1<<i))ball(atCuff(angle,.079,.294),.003,.003,.003,[7,.87,.23],3,6)
 }
 if(flow.guard)for(let z of [.297,.351])hoop(point(a,b,0,0,z*t),b[0],b[1],.078,.074,.0017,mul(ice,.56),3,22)
}
function finishingChain(p,b){
 let h=flow.flourish;
 const reach=eased((h.t-.041)/.121)*(1-eased((h.t-.234)/.236));
 if(reach<.04)return;
 let origin=point(p,b,0,.024,.109),tip=lerp(origin,h.end,reach);
 let col=h.enemy.holy?ice:amber;
 hookCurve(origin,tip,h.t*3,(1-reach)*.32);
 for(let j=0;j<3;j++){
  let a=dir(h.t*7+j*T/3),v=add(tip,a,.16*reach);
  tube(at(v,0,.19*reach),tip,.018,.004,col,3,6)
 }
}
function lily(){
 let v=flowerSpot;
 const bloom=add(v,U,1.14+sin(clock*1.66)*.042),warm=[3.4,.14,.038],heart=[6.4,1.54,.21];
 for(let i=0;i<3;i++){
  let p=add(v,U,.024+i*.07);
  tube(p,add(p,U,.069),.57-.073*i,.552-.073*i,blued,17,16);
  hoop(p,X,Z,.57-.073*i,.57-.073*i,.012,inlay,18,32)
 }
 let root=add(v,U,.21);
 for(let i=0;i<7;i++){
  let u=i/7,a=lerp(root,bloom,u),q=lerp(root,bloom,u+1/7);
  a[0]+=.067*sin(T*u);q[0]+=.067*sin(T*(u+1/7));
  tube(a,q,.021-i*.001,.02-i*.001,inlay,18,9)
 }
 for(let i=0;i<15;i++){
  let axis=dir(i*2.4+clock*.15),side=cross(axis,U);
  let outer=i<6,leaf=i>=11,base=leaf?add(root,U,.09*(i-10)):bloom;
  let w=leaf?.145:.095,span=leaf?.42:outer?.385:.216;
  function shoot(t,x){
   let y=leaf?.436*t-.184*t*t:(outer?.16:.315)*t+.113*sin(t*PI);
   return add(at(add(base,axis,t*span),0,y+.031*(1-abs(x))*sin(t*PI)),side,x*w*pow(max(0,sin(PI*t)),.81))
  }
  for(let j=0;j<6;j++){
   let u=j/6,f=(j+1)/6,col=leaf?gold:mul(outer?warm:heart,.32+u*.47);
   for(let s of sides){
    if(j===0)tri(shoot(u,0),shoot(f,0),shoot(f,s),col,leaf?2:3);
    else if(j===5)tri(shoot(u,0),shoot(f,0),shoot(u,s),col,leaf?2:3);
    else quad(shoot(u,0),shoot(f,0),shoot(f,s),shoot(u,s),col,leaf?2:3)
   }
   rod(shoot(u,0),shoot(f,0),.004,leaf?inlay:heart,leaf?18:3,4)
  }
 }
 for(let j=0;j<6;j++){
  let st=add(add(bloom,dir(j*T/6),.085),U,.32+.038*sin(j*4));
  rod(bloom,st,.007,gold,2,5);ball(st,.022,.038,.022,amber,3,7)
 }
 for(let i=0;i<14;i++){
  let t=(clock*.28+i*.379)%1,pt=add(add(bloom,dir(clock+i*3),.21+t*.3),U,t*1.14),r=max(.0001,.015*sin(PI*t));
  ball(pt,r,r*1.64,r,heart,3,5)
 }
}
function combatArt(){
 if(!flow||cinema||mode==='ending'||forge||explore)return;
 if(flowerSpot&&dist(player.p,flowerSpot)<22)lily();
 for(let f of flow.bursts){
  let t=f.t/.49;
  if(t>.957)continue;
  groundArc(f.p,.18+f.r*(1-(1-t)**2),0,T,mul(f.c,1-t),.028*(1-t))
 }
 if(!opts.hud||selector||stage>2)return;
 for(let e of foes)if(canFinish(e)&&!flow.flourish&&dist(e.p,player.p)<8.8&&clear(cam.eye,center(e))){
  let z=add(e.p,U,e.k*2.33+.051*sin(clock*6)),col=[8,3.85,.66];
  let right=cam.b[0],w=dist(e.p,player.p)<4.2?.118:.076;
  for(let s of sides){
   let q=add(z,right,w*s);
   rod(q,add(z,U,w*1.41),.014,col,3,5);rod(q,add(z,U,-w*1.41),.014,col,3,5)
  }
  if(dist(e.p,player.p)<4.2)ball(z,.036,.056,.036,lumen,3,7)
 }
}
function laurelUI(visible){
 const a=flow,box=$('laurel'),badge=$('combo');
 let r=a.award,open=visible&&r&&stage!==4;
 box.hidden=!open;badge.hidden=!visible||!!open||stage>=3||!a.score&&!overdrive;
 if(open){
  by('laurel','<small>'+r.label+'</small><strong><i></i>'+r.name+'<i></i></strong><span>'+r.detail+'</span>');
  let k=eased((r.max-r.life)/.29);box.style.opacity=k*eased(r.life/.39);
  box.style.transform='translate(-50%,'+((1-k)*8).toFixed(1)+'px)'
 }
 if(badge.hidden)return;
 let styleNo=a.count?a.style:a.peak;
 let text='<div class="count"><span>'+a.score.toLocaleString('en-US')+' <em>PTS</em></span><b>'+ranks[styleNo]+'</b></div>';
 if(a.count)text+='<div class="link"><i></i></div><div class="tagline"><span>×'+a.count+'</span> '+a.last+'</div>';
 if(overdrive)text+='<div class="wrath">Wrath  '+Math.ceil(overdrive)+'s</div>';
 by('combo',text);
 badge.style.opacity=a.age||overdrive?'1':'.68';
 badge.style.setProperty('--life',cl(a.age/4.15).toFixed(2));
 badge.style.setProperty('--heat',(1+.11*(a.shine/.26)**2).toFixed(2))
}

