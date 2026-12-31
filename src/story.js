
let cinema=null,previewing=false,origin,originalYaw,originalPitch;
function resetFilm(){exitMatte=0;$('sceneTitle').className='';cinema=null;$('film').hidden=true;$('last').hidden=true;inGarden=false;ending=0}
function beginFilm(type){
 closeWheel(false);mouse={};queuedStrike=null;
 $('framing').className='';$('sceneTitle').style.opacity=0;if(type==='trial'){beginTrial();$('hud').hidden=true;$('film').hidden=false;return}
 $('hud').hidden=true;$('film').hidden=false;
 if(type==='lord'||type==='ascend'){beginEntrance(type);return}
 cinema={type,t:0,end:3.78,join:true};
 $('sceneTitle').className='inscription';$('sceneTitle').innerHTML='<small>Chapter I</small><strong>The Pit of Arrival</strong>';
}
function aimed(eye,goal,fov,roll=0){
 let d=sub(goal,eye);focusAt=len(d);softness=.42;return {eye,b:axes(atan2(d[0],-d[2]),atan2(d[1],hypot(d[0],d[2])),roll),fov}
}
function filmCamera(){
 const {t,end,type}=cinema,p=player.p,normal=cam;
 let f=eased((t-end+1.04)/1.04),c;
 if(type==='trial'){trialCamera(t);softness=.69;return}
 if(directing()){directCamera();return}
 if(type==='fall'){
  let y=1.16+9.2*pow(1-eased(t/2.58),1.4),eye=at(p,-.71*(1-f),y,-1.4*(1-f));
  c=aimed(eye,at(p,0,.74+eased((t-2.08)/1.2)*3,-7),64+6*f,.083*(1-eased(t/3.1)))

 }
 if(f<1){
  const eye=lerp(c.eye,normal.eye,f),v=norm(lerp(c.b[2],normal.b[2],f));
  cam=aimed(eye,add(eye,v),mix(c.fov,normal.fov,f),type==='fall'?.09*(1-eased(t/2.5)):0)
 }
}
function advanceFilm(dt){
 let c=cinema;c.t+=dt;fade=max(0,fade-dt*2.2);shake*=exp(-9*dt);fxStep(dt);breakTick(dt);
 if((flashTime-=dt)<=0)flash=[0,0,0,0];
 if(c.type==='trial'){trialAdvance(c,dt);cueFilm(c,c.t-dt);return}
 if(directing()&&c.t>=c.reveal&&c.t-dt<c.reveal)syncSound();
 cueFilm(c,c.t-dt);
 if(directing()){
  directorTick(c);
  if(c.type==='lord'&&stage===1&&c.t>=c.end-.54){bossWave();for(let e of foes){e.arrive=e.delayed=0;e.noticed=true}}
  if(c.t>=c.end)skipFilm();return
 } else if(c.t>=2.32&&!c.landed){c.landed=true;burst(at(player.p,0,.08,-1),hot,26)}
 $('sceneTitle').style.opacity=cl(c.t*2.6)*cl((c.end-c.t-.42)*2.24);
 if(c.t>=c.end)skipFilm()
}
function skipFilm(){
 if(!cinema)return;
 if(ctx){
  for(let v of voices.slice())retire(v);
  if(cinema.quiet&&!silenced)fadeGain(sceneBus.gain,1,.15)
 }
 if(explore&&(judgment()||cinema.type==='fall')){
  unlock();panel('menu');render();return
 }
 if(judgment())leaveTrial(false);
 if(cinema.type==='lord'){
  if(stage===1)bossWave();
  for(let e of foes)if(e.boss){e.arrive=e.delayed=0;e.noticed=true;e.move=0}
  if(entry)entry.age=5.31;
  quote(lords[level],challenges[level],level===6?7.2:4.6)
 }
 exitMatte=cinema.t<cinema.end-.67?.4:0;flash=[0,0,0,0];$('framing').className='';cinema=null;fade=0;keys={};mouse={};$('film').hidden=true;$('hud').hidden=false;camera();updateHud()
}
function previewEnd(){
 $('loading').style.opacity=0;godFall=null;previewing=true;mode='loading';audioStart();raw=false;$('over').hidden=true;challenge=false;explore=false;
 level=6;forge=vale=false;stage=4;mask=127;resetDuel();resetFilm();resetBreak();place();variantLast=6;
 player={p:ground(0,5),walk:0,moving:0,sway:0,kick:0,landing:0,pitch:.07,yaw:0,dash:0};lastT=performance.now();startEnd()
}
function startEnd(){
 mode='ending';$('film').hidden=false;$('sceneTitle').innerHTML='';$('framing').className='';unlock();brass=[];swap=stroke=queuedStrike=null;cinema=null;ending=0;inGarden=false;dialog=null;particles=[];foes=[];shots=[];drops=[];rings=[];bolts=[];waves=[];marks=[];entry=null;
 origin=[...player.p];originalYaw=player.yaw;originalPitch=player.pitch;ruinStart();
 raw=false;stage=4;
 attackTime=skillAnim=shock=shake=hurt=0;lash=null;flash=[0,0,0,0];fade=0;$('hud').hidden=true;$('last').hidden=false;$('last').innerHTML='';
}
function finishStory(){
 $('last').hidden=true;
 if(!challenge&&!previewing){try{localStorage.removeItem('ash_run_5');localStorage.removeItem('ash_run_4')}catch{}}
 previewing=false;startCredits(true)
}
function endFrame(dt){
 const prev=ending;ending+=dt;cueRuin(prev);let t=memoryClock();
 if(t>=23.7){finishStory();return}
 if(!inGarden)ruinAdvance(ending,dt);
 if(t>=4.09999&&!inGarden){
  inGarden=true;level=2;garden=true;high=false;variantLast=2;mask=127;resetBreak();player.p=ground(0,0);player.yaw=0;
  particles=[];makeMemory();lastT=performance.now()
 }
 let words='',who='',life=0;
 if(ending>3.3&&ending<8.35){
  who='The Unnamed';words='“Nyra… what have I done?”';life=eased((ending-3.3)/.77)*eased((6.71-ending)/.81)
 }else if(t>7.88&&t<14.07){
  who='Nyra';words='“Is this what you did when nobody was commanding you?”';life=eased((t-7.88)/.73)*eased((14.07-t)/.73)
 }else if(t>16.54&&t<19.81){
  who='Seraveth';words='“I came back for you.”';life=eased((t-16.54)/.43)*eased((19.81-t)/.73)
 }
 $('last').style.opacity=life;
 if($('last').dataset?.line!==words){
  if($('last').dataset)$('last').dataset.line=words;
  $('last').innerHTML=words?'<small>'+who+'</small>'+words:''
 }
 
 
 fade=max(eased((t-19.8)/1.55),ending<10.8?max(1-eased(abs(ending-4.12)/.31),eased((ending-9.76)/1.03)):1-eased((ending-10.8)/.64));
 if(t>21.38){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return}
 fxStep(dt);breakTick(dt);render()
}
function storyCamera(){
 const t=memoryClock();
 if(!inGarden){ruinCamera(ending);return}
 else{
  let reach=eased((t-4.1)/4.28),pull=eased((t-14.11)/6.69);
  let eye=lerp([2.28,1.304,.739],[.45,1.525,-.76],reach);
  eye=lerp(eye,[2.83,1.39,-.42],eased((t-9.71)/4.46));eye=lerp(eye,[8.42,5.43,7.2],pull);
  let goal=lerp([0,.99,-.94],[.01,1.594,-1.76],reach);goal=lerp(goal,[0,.97,-.91],eased((t-10)/5.76));
  cam=aimed(eye,goal,58+3*reach+14*pull)
 }
}
function makeMemory(){
 seed=716;solid=[];burn=[];lights=[];drifts=[];flowers=[];used=0;width=19;sun=[1.49,1.12,.66];sky=[.18,.22,.26];mist=[.181,.095,.096];haze=[.89,.36,.117];fire=[1,.244,.057];marble=[.15,.098,.077];trim=gold;
 box([0,-.22,0],47,.41,49,[.113,.107,.062],1);
 for(let i=0;i<13;i++){
  let a=i*T/13,x=sin(a)*9.7,z=cos(a)*9.7;
  if(x<2||z< -3)tree([x,0,z],.61,4)
 }
 for(let i=-2;i<=2;i++)pillar(i*5,-13,5.7,.76);
 for(let i=-2;i<2;i++)arch([i*5+2.5,0,-13],X,2.5,5.7,.46,.4,marble);
 for(let i=0;i<2230;i++){
  let x=rr(-11,11),z=rr(-11,9);if(hypot(x,z+.84)<1.27)continue;
  let h=rr(.11,.54),p=[x,h,z],r=rr(.022,.078);
  let root=[x,0,z];rod(root,p,.008,[.09,.13,.028],0,4);
  for(let s of sides){let u=at(root,s*r*.93,h*.44,s*r*.56);tri(root,at(u,0,.065),at(u,.03,.112,s*.055),[.17,.187,.051],6);tri(at(root,0,.09),at(u,-.067,.044),at(u,.076,.157,.07),[.22,.135,.033],6)}
  for(let j=0;j<5;j++){
   let a=T*j/5;
   tri(p,at(p,r*sin(a),r,r*cos(a)),at(p,r*sin(a+1.6),r*.81,r*cos(a+1.6)),j%2?[.63,.041,.019]:[1.56,.173,.041],3)
  }
 }
 lights.push([.7,1.3,-.82,3.4],[-.71,1.7,-2.44,5.7],[1,2,1,4]);
 upload(world,gl.STATIC_DRAW);landscape();bake();resetWeather()
}
// The memory starts at eye height. Open the wings as the camera moves around the outstretched hand.
function kneel(o,yaw){
 let t=memoryClock(),b=axes(yaw,0),F=(...q)=>point(o,b,...q),fall=eased((t-.72)/1.01),bow=eased((t-.91)/1.34)*(.66+.34*cos(t*.7)),reach=eased((t-6.5)/6.94)*(1-eased((t-16.34)/2.4));
 let torso=F(0,1.37-fall*.47,.19*fall+.08*bow),a=compose(b,turn(.025,-.22*bow-.12*fall,.031));
 for(let s of sides){
  let shoulder=point(torso,a,s*.304,0,0),hip=F(.12*s,.87-.43*fall,.03*fall),knee=F(.19*s,.46-.34*fall,.37*fall),shoe=F(.18*s,.034+.081*fall,-.19*fall);
  piece('boot8',shoe,compose(b,turn(0,-1.17*fall)),1,()=>bootMesh(blued,inlay));
  for(let [u,v] of [[shoe,knee],[knee,hip]]){
   tube(u,v,.106,.128,blued,17,18,1,1);
   for(let j of [.11,.63,.74])collar(lerp(u,v,j),norm(sub(v,u)),.116+.026*j,.031,inlay)
  }
  ellipsoid(knee,.115,.14,.136,gunmetal,17);
  let stretch=s===1?reach:0;
  let wrist=F(s*(.35-.256*stretch),.83-.45*fall+.822*stretch,.54+.496*stretch);
  let el=F(s*(.43-.114*stretch),1.05-.39*fall+.287*stretch,.206+.433*stretch);
  tube(shoulder,el,.142,.094,ebony,19,24,1,1);tube(el,wrist,.119,.078,blued,17,24,1,1);
  piece('oathGuard',shoulder,b,[s,1,1],()=>{
   ellipsoid(O,.182,.187,.192,gunmetal,17,I,24);
   for(let j=0;j<3;j++){
    let r=.207-.017*j,y=-.079+.073*j;
    shell([[y,r*.91,r*.91],[y+.018,r,r],[y+.104,r-.018,r-.018],[y+.137,r*.67,r*.67]],blued,17,24,.86);
    shell([[y,r*.918,r*.918],[y+.011,r,r],[y+.021,r,r]],inlay,18,24,.86);
    line3([[.111,y+.042,.107],[.218,y+.093,.123],[.281,y+.137,.138]],[.045,.03,.001],gold,18,10)
   }
   loop3([.201,-.01,0],Z,U,.064,.072,.009,inlay);jewel([.202,-.01,0],[Z,U,X],.033,hot)
  });
  let hand=compose(b,turn(-s*(.08+reach*.42),-.72+.91*reach,s*1.29));
  let palm=point(wrist,hand,0,0,.069);
  openPalm(wrist,[mul(hand[0],-s),hand[1],hand[2]],.58-.39*stretch);
  collar(wrist,sub(wrist,el),.084,.053,steel);
  for(let i=0;i<4;i++)collar(lerp(wrist,el,.19+i*.19),norm(sub(el,wrist)),.092+i*.011,.014,inlay);
 }
 if(t>=.58){
  piece('knight',torso,a,1,()=>breastplate(8,true));
  piece('exileFace',point(torso,a,0,.36,.06),compose(a,turn(0,-.57*bow+.12*reach)),1,()=>helm(8,true,0));
  let spread=eased((t-10.69)/3.55);
  if(spread>.005)pinions(point(torso,a,0,.03,-.109),a,1.065*spread,5,t*.88,-.93+1.52*spread)
 }
 let drop=eased((t-.76)/.9);
 piece('sword',F(.49,.88-.824*drop,.26),compose(b,turn(.24,2.06-.502*drop,.12)),1,sword);
 blobs.push([...o,1.4])
}
const dress=[.193,.009,.022],hair=[.048,.011,.009],warm=[.54,.271,.18];
function flowerKeeper(){
 shell([[.004,.72,.57],[.061,.61,.48],[.36,.421,.33],[.76,.232,.21],[.94,.228,.167],[1.097,.149,.112],[1.24,.167,.118],[1.36,.201,.15],[1.457,.189,.119],[1.48,.108,.077]],dress,6,48);
 for(let i=0;i<26;i++){
  let a=T*i/26,v=[sin(a),0,cos(a)];
  line3([[0,1.09,0],[0,.877,0],[0,.47,0],[0,.15,0],[0,.016,0]].map((p,j)=>add(p,v,[.146,.193,.321,.51,.67][j])),[.01,.029,.039,.062,.082],i%5?dress:[.269,.042,.018],6,10)
 }
 for(let j=0;j<5;j++)loop3([0,1.04+.036*j,0],X,Z,.175-.005*j,.125,.008,inlay,18);
 tube([0,1.395,0],[0,1.61,0],.07,.062,warm,20,24);
 for(let s of sides){
  line3([[0,1.141,.129],[.109*s,1.315,.125],[.15*s,1.452,.082],[.05*s,1.49,.06]],[.009,.017,.019,.006],gold,18,12);
  for(let i=0;i<7;i++)line3([[s*.094,1.445,.063],[s*.19,1.467-i*.015,0],[s*(.246+.014*i),1.486-i*.013,-.081]],[.03,.034,.001],i%2?ox:inlay,18,9)
 }
 jewel([0,1.318,.149],I,.046,lumen)
}
// Facial landmarks in metres. The lids, brows and lips follow the same skin surface.
const portrait=[[-.145,.008,.026,.05],[-.136,.037,.049,.048],[-.111,.064,.069,.04],[-.08,.083,.084,.03],[-.048,.098,.094,.023],[-.02,.103,.097,.018],[.01,.105,.101,.014],[.056,.108,.102,.008],[.093,.099,.098,0],[.13,.073,.075,-.002],[.153,.008,.019,0]];
function faceRing(y){
 let i=0;while(i<portrait.length-2&&y>portrait[i+1][0])i++;
 const a=portrait[max(0,i-1)],b=portrait[i],c=portrait[i+1],d=portrait[min(portrait.length-1,i+2)],u=cl((y-b[0])/(c[0]-b[0])),v=u*u,w=u*v;
 return [1,2,3].map(j=>mix(b[j],c[j],3*v-2*w)+.5*((c[j]-a[j])*(u-2*v+w)+(d[j]-b[j])*(w-v)))
}
function facialRelief(x,y){
 let a=abs(x),G=(u,v)=>exp(-u*u-v*v);
 return .004*G((a-.053)/.031,(y+.044)/.028)-.003*G((a-.044)/.025,(y+.016)/.014)
 +.011*G(x/.011,(y+.033)/.032)+.014*G(x/.012,(y+.052)/.01)+.006*G((a-.012)/.007,(y+.057)/.006)+.003*G(x/.026,(y+.085)/.016)
}
function skinZ(x,y){
 let [w,h,z]=faceRing(y);
 return z+h*sqrt(max(0,1-x*x/(w*w)))+facialRelief(x,y)
}
function nyraHead(){
 let rows=Array.from({length:76},(_,j)=>{
  let y=mix(-.145,.153,j/75),[w,h,z]=faceRing(y);
  return Array.from({length:124},(_,i)=>{
   let angle=T*i/124,x=w*sin(angle);
   return [x,y,z+h*cos(angle)+(cos(angle)>0?facialRelief(x,y):0)]
  })
 });
 skinMesh(rows,(j,i,[x,y,z])=>{
  let a=abs(x),blush=exp(-(((a-.058)/.032)**2+((y+.044)/.021)**2)),lid=exp(-(((a-.043)/.034)**2+((y+.009)/.014)**2));
  const side=exp(-(((a-.010)/.008)**2+((y+.036)/.024)**2)),hollow=exp(-((x/.019)**2+((y+.060)/.0049)**2));
  const temple=cl((a-.052)*19),chin=cl((-y-.077)*14),glow=exp(-((x/.0052)**2+((y+.039)/.026)**2));
  return mul(lerp(warm,[.59,.166,.105],.62*blush),1-.34*lid-.18*side-.35*hollow-.225*temple-.17*chin+.128*glow)
 },24);
 ellipsoid([0,.062,-.036],.122,.134,.130,hair,19,I,38);
 for(let s of sides){
  let P=(x,y,d=.001)=>[s*x,y,skinZ(x,y)+d];
  for(let i=0;i<20;i++){
   const k=i/19,t=.003*k;
   const path=[[.001*s,.105+.05*k,.094-.037*k],P(.034,.097+.043*k,.004+t),P(.068,.074+.035*k,.004+t),P(.084,.042+.025*k,.004+t),[s*(.094+.019*k),-.008+.031*k,.066-.011*k],[s*(.104+.016*k),-.091,.065-.02*k],[s*(.088+.013*k),-.192-.027*k,.104-.024*k]];
   line3(path,[.003,.006,.0065,.006,.005,.0037,.00008],i%4?hair:[.089,.018,.006],19,8)
  }
  line3([P(.007,-.0585),P(.01,-.059),P(.013,-.058)],[.0002,.00094,.0002],[.215,.081,.053],19,8);
  line3([P(.018,.009),P(.028,.011),P(.048,.013),P(.061,.012),P(.077,.006)],[.0014,.0034,.0031,.0021,.0001],[.105,.031,.022],19,9);
  line3([[.082*s,.118,-.026],[.168*s,.218,-.041],[.203*s,.358,-.093],[.149*s,.456,-.11],[.134*s,.523,-.043]],[.053,.046,.026,.012,.0001],ebony,17,18);
  for(let i=0;i<5;i++)collar([(.13+.012*i)*s,.169+.021*i,-.045],[.49*s,1,-.18],.054-.003*i,.006,gold);
  for(let i=0;i<16;i++){
   let v=i/15;
   line3([[.008*s,.169,.078-v*.143],[.101*s,.102,.094-.18*v],[s*(.125+.029*v),-.063,.061-.201*v],[s*(.086+.071*v),-.23,.095-.31*v],[s*(.11+.07*v),-.365-.17*v,.105-.31*v],[s*.061,-.49-.2*v,.169-.39*v]],[.019,.031,.027,.021,.011,.001],i%4?hair:[.16,.035,.014],19,9)
  }
 }
 for(let i=0;i<7;i++)rivet([0,.103-.013*i,.098+.003*i],.006,i===6?lumen:gold,18)
}
// Local lid height follows the performance. Both eyes share the same blink
// and track Seraveth, including while the face breaks into sparks.
function expression(p,b,t,awake,speaking){
 piece('crown',p,b,1,nyraHead);
 const blink=pow(max(0,cos(t*1.49+.29)),119),live=cl(awake),open=live*(1-blink);
 const gentle=judgment()&&t>19?.20:.88+.12*sin(t*1.61),look=mode==='ending'?-.0012:.00065,breath=sin(t*1.57);
 const P=(x,y,d)=>point(p,b,x,y,skinZ(x,y)+d);
 function strip(n,m,place,color,mat=20){
  let rows=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>place(i/n*2-1,j/m)));
  skinMesh(rows,(j,i)=>color(i/n*2-1,j/m),mat,false)
 }
 for(let s of sides){
  const xc=.042*s,mid=-.016+.0004*breath;
  const ix=xc-s*.0014+.00068*sin(t*.73)+(mode==='ending'?-.00076:judgment()?.0009:0),iy=mid+look;
  function lid(u,v){
   let h=max(0,1-u*u),bottom=mid+.0029*u-.0046*h+.0007*gentle*h;
   return bottom+open*v*.0116*h**.82*(1-.09*u)
  }
  if(open>.04){
   strip(38,12,(u,v)=>P(xc+s*u*.0215,lid(u,v),.0013+.002*(1-u*u)*sin(v*PI)),(u,v)=>{
    let x=xc+s*u*.0215,y=lid(u,v),r=hypot(x-ix,y-iy);
    let iris=lerp([.018,.005,.003],[.178,.054,.012],cl((iy-y)*138+.48)*cl((.0087-r)*710));
    iris=lerp([.008,.003,.001],iris,cl((r-.0042)*1100));
    return mul(lerp(iris,[.53,.39,.289],cl((r-.0083)*1060)),.66+.30*sin(PI*v))
   },19);
   if(open>.72){
    let glint=P(ix-.0023,iy+.001,.00377);
    ball(glint,.00137,.00137,.001,[2.17,1.71,1.23],3,9)
   }
  }
  strip(22,5,(u,v)=>P(xc+s*u*.0215,lid(u,1)+(.003+.006*v)*(1-u*u),.0014+.0017*(1-v)*(1-u*u)),(u,v)=>lerp([.318,.103,.078],warm,v),24);
  strip(30,3,(u,v)=>P(xc+s*u*.0215,lid(u,1)+(.0031-.0015*u*u)*v-.0009,.00197+v*.0004),(u,v)=>lerp([.038,.011,.01],[.116,.037,.022],v),19);
  strip(24,2,(u,v)=>P(xc+s*u*.0215,lid(u,0)-.0013*v,.00155),()=>[.26,.103,.072]);
  line3([P(s*.060,lid(.84,1)+.0003,.0024),P(s*.064,lid(1,1)+.00087,.002),P(s*.069,lid(1,1)+.0032,.001)],[.0012,.00096,.00004],hair,19,6);
 }
 const talk=live*speaking*(.34+.22*sin(t*16)+.20*sin(t*8.6));
 const curve=u=>-.085+(.0018+.0035*gentle)*u*u;
 strip(32,3,(u,v)=>P(.027*u,curve(u)-(.0009+talk*.006)*v*(1-u*u),.0035*(1-u*u)+.001),()=>[.078,.013,.014],19);
 for(let sign of sides)strip(32,5,(u,v)=>{
  let d=1-u*u,h=sign>0?.0047-.0017*exp(-u*u*35):.0055;
  return P(.027*u,curve(u)+sign*d*(h*v+(sign<0?.00085+talk*.006:0)),.00091+d*(.0032+.0013*sin(v*PI)-.0018*v))
 },(u,v)=>lerp(sign<0?[.38,.078,.06]:[.243,.045,.043],warm,v*v*.64));

}
function memoryFigure(){
 let t=memoryClock(),appear=eased((t-4.1)/1.18),gone=eased((t-13.91)/2.44);
 if(gone>=1){flash=[0,0,0,0];return}
 let p=[0,.03+.022*sin(t*1.31),-1.78],b=turn(.09*sin(.91*t),0,.012*sin(t));
 let start=bodyParts.length;
 piece('nyra',p,b,1,flowerKeeper);
 expression(point(p,b,0,1.64,.032),compose(b,turn(.09+.038*sin(t*.73),-.189+.043*sin(t*.81),.116)),t,eased((t-5.91)/1.51)*(1-eased((t-13.44)/.7)),eased((t-7.9)/.52)*(1-eased((t-13.59)/.23)));
 let from=used;
 for(let s of sides){
  let h=eased((t-5.46)/6.6),el=at(p,s*.29,1.13,.061+.126*h),w=at(p,s*(.225-.173*h),.855+.388*h,.219+.354*h);
  line3([at(p,.168*s,1.417,0),el,w],[.087,.072,.041],dress,6,20);
  collar(w,sub(w,el),.05,.041,inlay);
  ellipsoid(w,.043,.034,.067,warm,20);
  for(let i=0;i<5;i++)line3([at(w,s*(i-2)*.014,.006,.03),at(w,s*(i-2)*.017,.017,.074),at(w,s*(i-2)*.017,.046,.101-.005*i)],[.009,.008,.004],warm,20)
 }
 let missing=max(1-appear,gone);
 if(missing>0){
  for(let i=from+9;i<used;i+=10)vertices[i]+=32;
  for(let i=start;i<bodyParts.length;i++)bodyParts[i].mat[11]=missing
 }
 let a=at(p,0,1.36,.5);if(missing<.69) {ball(a,.024,.037,.024,amber,3,12);for(let i=0;i<6;i++){let v=dir(i*PI/3+t);tube(at(a,0,-.038),at(add(a,v,.056),0,.024),.019,.002,hot,3,12)}}
 flash=[...a,(1.06+.21*sin(3*clock))*(1-missing)];tint=[1,.37,.125];blobs.push([...p,1.41/max(.01,1-missing)])
}
function storyActors(){
 if(!inGarden)wreckage();else kneel(O,0);
 if(inGarden)memoryFigure()
}
function visionDust(){
 let t=memoryClock();
 if(!inGarden)return;
 let w=1-eased((t-14.6)/2.92);
 if(t>13.91&&t<17.71)for(let i=0;i<181;i++){
  let age=cl((t-13.91-(i%21)*.086)/2),a=i*2.4;
  if(age<=0||age>=1)continue;
  let q=[sin(a)*.22+age*age*1.11,1.89*((i*37)%181)/181+age*.95,-1.8+cos(a)*.26-.34*age];
  sprite(q,.021,.043,mul(lumen,sin(age*PI)*.53),5,i)
 }
 sprite([0,1.39,-1.28],.31,.35,mul(lumen,w*.53),8);
 for(let i=0;i<260;i++){
  let a=2.4*i+.54*t,r=i%3?.38+.23*sin(i):1.49+(i%79)*.108;
  let y=(i*.375+.29*t)%2.93,g=eased((t-13.62)/3.9);
  let q=[r*sin(a)+g*(i%47)*.093,y+g*((i%31)*.145),-1.8+r*cos(a)];
  sprite(q,.023,.039,mul(i%4?lumen:hot,(.5+.49*cos(i+t*2.81))*cl(1.25-g)),5,i)
 }
}

