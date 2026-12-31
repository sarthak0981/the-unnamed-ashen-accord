
// A right-handed weapon rig. The off hand has three distinct poses.
// Model space uses +Z along the bore, +X on the trigger side and +Y up.
function armGuard(){
 const h=.38;
 barrel(O,Z,[[0,.084],[.06,.088],[.15,.076],[.285,.06],[.34,.052],[h,.046],[.388,.029]],ebony,19,22,.88);
 for(let j=0;j<6;j++){
  let z=.032+j*.045,r=.089-.006*j;
  barrel([0,0,z],Z,[[0,r-.003],[.005,r],[.024,r-.002],[.041,r-.005],[.045,r-.011]],j%2?ox:hide,19,24,.91)
 }
 // Overlapping vambrace, separate rolled edges and stitched wrist cuff.
 for(let j=0;j<3;j++){
  let z=.112+j*.063,r=.085-j*.009;
  barrel([0,0,z],Z,[[-.004,r-.008],[0,r],[.008,r+.001],[.014,r-.003],[.054,r-.008],[.076,r-.013]],j===1?blued:gunmetal,17,28,.9,.81);
  collar([0,0,z+.005],Z,r+.001,.006,inlay);
  for(let i=0;i<11;i++){
   let a=i*T/11;rivet([r*.958*cos(a),r*.886*sin(a),z+.024],.0038)
  }
 }
 barrel([0,0,.282],Z,[[0,.052],[.008,.071],[.013,.072],[.02,.068],[.059,.060],[.07,.059],[.076,.051]],blued,17,30,.96,.91);
 for(let [z,r] of [[.294,.073],[.306,.067],[.344,.062],[.352,.06]])collar([0,0,z],Z,r,.006,inlay);
 for(let j=0;j<12;j++){let a=j*T/12;rivet([cos(a)*.065,sin(a)*.064,.324],.0048)}
 for(let j=0;j<7;j++){
  let a=j*T/7;
  line3([.091,.147,.208,.269,.301].map((z,i)=>[cos(a)*(.089-i*.006),sin(a)*(.084-i*.006),z]),[.001,.003,.004,.003,.0001],steel,17,7)
 }
}
function finger(path,w,surface=hide,m=19,plate=true){
 line3(path,[w*.94,w,w*.91,w*.818,w*.439],surface,m,12);
 ellipsoid(path[4],w*.49,w*.5,w*.49,surface,m,I,11);
 for(let j=1;j<=3;j++){
  let d=norm(sub(path[j+1],path[j-1]));
  let r=w*(1.08-.066*j);
  if(plate&&j<3){
   let q=lerp(path[j],path[j-1],.24);
   barrel(q,d,[[-.012,r*.83],[-.009,r*1.04],[.003,r*1.086],[.009,r*1.042],[.012,r*.87]],gunmetal,17,14);
   collar(add(q,d,-.006),d,r*1.081,.0025,j===1?steel:inlay,18,14)
  }else collar(path[j],d,r,.0024,ebony,19,12)
 }
}
function triggerHand(trigger){
 // The web of the thumb sits behind the grip. The other fingers close around its front.
 shell([[-.057,.016,.021,.013,-.027],[-.049,.033,.047,.023,-.019],[-.025,.039,.054,.024,-.014],[.011,.04,.059,.023,-.011],[.032,.036,.056,.027,-.008],[.046,.026,.044,.027,-.013],[.051,.012,.024,.019,-.019]],hide,19,24,.74);
 ellipsoid([.021,-.009,-.058],.049,.048,.043,ebony,19);
 for(let i=0;i<4;i++){
  let y=.035-i*.0235,r=[.0134,.0131,.0123,.0114][i],f=.051-abs(1-i)*.004;
  let coords=[[.044,y*.89,-.023],[.048-i*.002,y,.026],[.02,y,f],[-.016,y-.002,f*.81],[-.028,y-.006,.014]];
  
  if(!trigger||i!==0)finger(coords,r);
  rivet(coords[1],r*1.14,blued,17);
  line3([[.053,y*.67,-.052],[.06,y,-.017],[.056,y,.018]],.0024,steel,17,7,.49)
 }
 let thumb=[[-.004,-.009,-.061],[-.028,.012,-.045],[-.044,.036,-.013],[-.042,.045,.023],[-.027,.035,.039]];
 finger(thumb,.018,ox,19);
 for(let i=0;i<3;i++)line3([[-.027+i*.009,.008,-.06],[-.032+i*.01,.028,-.04],[-.031+i*.008,.044,-.018]],.0016,ebony,19,5);
}
// Back of the left glove faces up. Thumb projects inwards to the player's right.
function offHand(spell){
 shell([[-.031,.023,.027,0,.024],[-.024,.045,.063,0,.018],[.004,.053,.069,0,.017],[.022,.047,.06,-.006,.017],[.028,.035,.043,-.005,.01]],hide,19,24,.69);
 ellipsoid([0,.001,-.029],.044,.04,.051,ebony,19);
 for(let i=0;i<4;i++){
  let x=.035-i*.023,d=[.091,.098,.089,.075][i],w=[.0124,.0127,.0118,.0106][i],s=(1.45-i)*(spell?.021:.009),a=.063-.005*abs(i-1);
  let nodes=[[x*.74,.006,.025],[x,.012,a],[x+s*.52,.019,a+d*.46],[x+s,.01-(spell?0:.016),a+d*.817],[x+s*.95,spell?.016:-.033,a+d*.94]];
  finger(nodes,w);
  line3([[x*.63,.029,-.013],[x*.91,.03,.03],[x,.024,a]],.0039,gunmetal,17,8,.53);
  rivet([x,.023,a],.0067,steel,17)
 }
 finger([[.018,-.006,-.014],[.045,-.018,.007],[.072,-.032,.044],[.076,-.039,.074],[.068,-.035,.09]],.0165,ox,19);
 ellipsoid([-.005,.026,.014],.041,.0095,.039,blued,17);
 let q=[-.005,.035,.014];loop3(q,X,Z,.027,.029,.0024,inlay,18,30);
 for(let i=0;i<8;i++){
  let a=i*T/8;
  line3([add(q,U,.0006),at(q,.022*cos(a),.001,.022*sin(a))],.0016,inlay,18,6,.4)
 }
 jewel(q,[X,Z,U],.0086,spell?lumen:hot)
}
// The support palm cups the fore-end from below. The thumb lies on the near side.
function cradle(){
 ellipsoid([-.026,-.022,.001],.059,.034,.066,hide,19);
 ellipsoid([-.065,-.015,-.026],.045,.044,.051,ebony,19);
 for(let i=0;i<4;i++){
  let z=.044-i*.025;
  finger([[-.05,-.02,z],[.006,-.031,z],[.042,-.016,z],[.056,.014,z],[.047,.044,z]],.013-i*.00045);
  rivet([-.012,-.047,z],.005,steel,17)
 }
 finger([[-.06,-.021,-.047],[-.078,.005,-.019],[-.077,.033,.019],[-.068,.051,.063],[-.058,.056,.082]],.0174);
 line3([[-.091,.002,-.04],[-.095,.019,-.013],[-.08,.041,.025]],.0028,inlay)
}
function gauntlet(a,w){
 const d=sub(w,a),b=facing(d,cam.b[1]),t=len(d)/.38;
 piece('forearm',a,b,[1,1,t],armGuard);
 if(flow&& !explore&&!challenge)wearGifts(a,b,t);
 if(level>0||powerEarned)piece('runes'+(level>4),a,b,[1,1,t],()=>{
  for(let j=-1;j<2;j++){
   let path=[];for(let i=0;i<9;i++){
    let ang=1.55+.34*j+sin(i*4+j)*.082,r=.088-.003*i;
    path.push([cos(ang)*r,sin(ang)*r,.1+i*.024])
   }
   line3(path,.0017,level>4?lumen:hot,3,5,.26,2)
  }
 })
}
function handle(length=.155){
 barrel(O,U,[[-length,.001],[-length,.021],[-length+.006,.029],[-length+.024,.029],[-length+.034,.023],[.102,.024],[.109,.026]],ebony,19,24);
 for(let j=-4;j<4;j++)collar([0,j*.019,0],U,.025,.014,ox,19,18);
 for(let t of [-length+.007,-length+.024,-.081,.066,.083])collar([0,t,0],U,.03,.009,inlay)
}
function shackle(){
 handle(.142);
 barrel(O,U,[[.066,.021],[.073,.033],[.094,.034],[.105,.025],[.112,.02],[.119,.001]],gunmetal,17,24);
 for(let v of [.078,.097])collar([0,v,0],U,.034,.005,inlay);
 loop3([0,.135,0],X,U,.032,.045,.0107,steel,17,36,12);
 jewel([0,.09,-.034],[X,U,mul(Z,-1)],.012)
}
function forgedLink(){
 loop3(O,X,Z,.024,.047,.0087,steel,17,30,12);
 for(let s of sides){collar([s*.024,0,0],Z,.0096,.013,gunmetal,17,14);collar([s*.024,0,.006],Z,.0099,.004,inlay,18,12)}
}
function scourge(){
 // The last broken shackle was filed into a recurved hook.
 barrel(O,Z,[[0,.008],[.006,.023],[.055,.023],[.066,.036],[.079,.036],[.09,.024],[.114,.019]],gunmetal,17,30);
 for(let z of [.014,.025,.066,.079])collar([0,0,z],Z,z<.06?.024:.037,.005,inlay);
 for(let j=0;j<9;j++){let a=j*T/9;rivet([.037*cos(a),.037*sin(a),.073],.0051,steel,17)}
 line3([[0,0,.08],[.01,0,.144],[.065,0,.176],[.121,0,.142],[.113,0,.089],[.08,0,.069]],[.023,.029,.022,.018,.011,.0001],steel,17,20,1,6);
 line3([[0,-.021,.09],[.012,-.027,.144],[.065,-.022,.176],[.12,-.017,.144],[.112,-.01,.093]],.0034,inlay,18,8,.4);
 line3([[.001,0,.111],[-.04,0,.135],[-.052,0,.102]],[.017,.009,.0001],inlay,18,14)
}
function fetter(a,q,sag,wide=1){
 let n=max(1,Math.ceil(len(sub(a,q))/(.074*wide))),last=a;
 for(let i=1;i<=n;i++){
  let t=i/n,next=add(lerp(a,q,t),U,-4*t*(1-t)*sag);
  let b=facing(sub(next,last),cam.b[0]);
  piece('link',lerp(last,next,.5),compose(b,turn(0,0,.37+1.571*i)),[wide,wide,cl(len(sub(last,next))/.074,.4,1.2*wide)],forgedLink);last=next
 }
}

function firearm(maw){
 // Underframe, receiver and rear aperture. Grip origin is shared by both actions.
 handle(.104);
 line3([[0,-.004,.01],[0,-.003,.101],[0,.065,.129],[0,.084,.112]],.0065,steel,17);
 
 const breech=[0,.119,0],B=(x,y,z)=>at(breech,x,y,z);
 barrel(breech,Z,[[-.102,.001],[-.102,.041],[-.099,.052],[-.088,.058],[-.077,.058],[-.069,.05],[-.059,.053],[.095,.059],[.14,.054],[.21,.046],[.246,.045]],blued,17,32,.936,.59);
 for(let [z,r,w,c] of [[-.088,.06,.01,inlay],[-.069,.058,.006,steel],[.018,.06,.007,inlay],[.112,.061,.015,steel],[.15,.055,.012,inlay],[.195,.048,.012,inlay]]){
  barrel(breech,Z,[[z-w*.5,r-.008],[z-w*.5,r-.002],[z-w*.32,r],[z+w*.32,r],[z+w*.5,r-.002],[z+w*.5,r-.009]],c,18,28,.964,.64)
 }
 // Stepped sight and its illuminated reference dots.
 for(let s of sides){
  let x=.042*s;
  line3([B(x,.03,-.06),B(x,.067,-.06),B(.017*s,.071,-.06),B(.014*s,.082,-.06)],.007,gunmetal,17);
  rivet(B(.019*s,.073,-.067),.0035,lumen,3);
  line3([B(.043*s,-.029,-.056),B(.061*s,-.027,.028),B(.059*s,-.026,.151),B(.028*s,-.02,.29)],[.011,.014,.011,.005],inlay,18,12);
  for(let j=0;j<5;j++)rivet(B(s*.061,-.018,j*.024),.004,silver,17);
  line3([B(s*.044,.033,-.029),B(s*.063,.026,.084),B(s*.054,.022,.274),B(s*.023,.018,.45)],.009,steel,17,11,.45)
 }
 for(let j=0;j<12;j++){let a=j*T/12;
  rivet(B(.043*cos(a),.041*sin(a),-.104),.0039,inlay)
 }
 // Marrow conduit and vertebrae straddle the pressure chamber.
 let length=maw?.498:.675;
 if(maw){
  for(let s of sides){
   const q=B(.068*s,-.001,.011);
   barrel(q,Z,[[-.112,.001],[-.112,.023],[-.106,.031],[-.071,.035],[.042,.036],[.054,.041],[.232,.039],[.247,.029]],gunmetal,17,24,.94,.69);
   for(let j=0;j<4;j++)collar(at(q,0,0,-.084+j*.029),Z,.037,.012,j===1?hot:inlay,j===1?3:18);
   jewel(at(q,0,0,-.113),[X,U,mul(Z,-1)],.019,hot);
   for(let j=0;j<5;j++){
    let z=.051+j*.037;
    line3([B(.089*s,.002,z),B(.087*s,.046,z-.018),B(.061*s,.074,z-.046)],[.017,.013,.0001],j===0?inlay:gunmetal,17,11);
    collar(B(.067*s,0,z+.014),Z,.042,.009,inlay)
   }
  }
 }
 barrel(breech,Z,[[.175,.047],[.188,.049],[.31,.043],[length-.072,.031]],gunmetal,17,26);
 for(let s of sides){
  line3([B(s*.047,.011,.112),B(s*.053,.012,.228),B(s*.053,.011,.36),B(s*.037,.01,length-.083)],.006,maw?hot:lumen,3,8,.55);
  for(let j=0;j<(maw?5:8);j++){
   let z=.092+j*.0475,q=z/length,rad=(1-.48*q),w=maw?.063:.054;
   let bonePath=[B(0,.042,z),B(s*w*.61*rad,.064*rad,z-.01),B(s*w*1.15,.034*rad,z),B(s*w*1.11,.002,z+.023),B(s*w*.73,-.028,z+.058)];
   line3(bonePath,[.019,.02,.014,.009,.0009],maw?gunmetal:mul(vellum,.64+.23*(j%2)),maw?17:20,13);
   let seam=bonePath.map(p=>at(p,.001*s,.002,-.013));
   line3(seam,[.003,.0038,.0027,.001,.0001],inlay,18,8);
   if(s===1)line3([B(0,.042,z),B(0,.067*rad,z-.013),B(0,.098*rad,z-.044)],[.023,.013,.001],maw?inlay:vellum,maw?18:20,16)
  }
 }
 for(let i of maw?[-1,1]:[0]){
  let root=B(i*.04,0,0);
  barrel(root,Z,[[.26,.036],[.35,.037],[length-.09,.032],[length-.082,.039],[length-.023,.041],[length-.016,.044],[length-.005,.044],[length,.039],[length,.029],[length-.007,.026],[length-.058,.026],[length-.059,.001]],maw?gunmetal:steel,17,32);
  for(let z of [.36,length-.077,length-.03,length-.011])collar(at(root,0,0,z),Z,z===.36?.039:.044,.009,inlay);
  knurl(at(root,0,0,length-.064),I,.041,.026,16);
  for(let j=0;j<3;j++)collar(at(root,0,0,length-.12-j*.015),Z,.034,.006,maw?hot:inlay,maw?3:18);
 }
 line3([B(0,.029,length-.04),B(0,.069,length-.048)],.006,inlay,18,10,.47);
 rivet(B(0,.065,length-.048),.004,hot,3);
 // Lower guide rail.
 barrel([0,.049,0],Z,[[.118,.017],[.122,.026],[.165,.025],[.397,.023],[.416,.019],[.421,.001]],steel,17,20);
}
function actionWheel(maw){
 barrel(O,Z,[[-.016,.002],[-.016,.011],[-.014,.016],[-.012,.024],[-.007,.029],[.002,.036],[.037,.035]],gunmetal,17,26);
 loop3(O,X,U,.034,.034,.0041,inlay,18);
 for(let i=0;i<6;i++){
  let a=i*T/6;
  let v=[sin(a),cos(a),0];
  line3([add([0,0,-.016],v,.012),add([0,0,-.01],v,.025),add([0,0,-.004],v,.033)],.0025,inlay,18,7);
  rivet(add([0,0,-.009],v,.026),.003,maw?hot:steel,maw?3:17)
 }
 jewel([0,0,-.018],[X,U,mul(Z,-1)],.009,maw?hot:lumen)
}
function pump(){
 barrel(O,Z,[[-.093,.021],[-.084,.041],[-.076,.045],[.064,.044],[.088,.033],[.09,.02]],hide,19,28,.83,.72);
 for(let i=-4;i<=4;i++)collar([0,0,i*.018],Z,.045,.008,blued,17,18)
}
function splitter(){
 let p=[0,.184,.027],x=norm([.75,.06,.67]),y=norm([-.04,1,-.04]);
 loop3(p,x,y,.195,.19,.0149,inlay,18,70,14);
 loop3(p,x,y,.18,.175,.0036,lumen,3,69);
 for(let j=0;j<12;j++){
  let a=j*T/12,b=a+.31,d=a+.53,Q=(a,r)=>add(add(p,x,r*sin(a)),y,r*cos(a));
  line3([Q(a,.185),Q(b,.211),Q(d,.234)],[.013,.01,.0001],silver,17,10);
  rivet(Q(a,.197),.007,gunmetal,17)
 }
}
function sword(){
 handle(.186);
 const root=[0,.138,0];
 for(let s of sides){
  line3([root,[s*.073,.141,0],[s*.12,.176,.013],[s*.169,.221,.027],[s*.165,.274,.032]],[.028,.022,.014,.009,.0001],inlay,18,16);
  line3([root,[s*.093,.108,0],[s*.136,.144,0]],[.021,.011,.0001],steel,17,12);
  for(let i=0;i<6;i++){
   let x=.026+i*.017;
   line3([[s*x,.159+i*.007,0],[s*(x+.028),.177+i*.008,.004],[s*(x+.041),.228+i*.011,0]],[.009,.009,.0001],inlay,18,10)
  }
 }
 shell([[.14,.027,.021],[.192,.051,.018],[.233,.064,.017],[.33,.043,.014],[.968,.028,.009],[1.221,.00001,.00001]],blued,21,8,1);
 for(let s of sides){
  line3([[.05*s,.192,0],[.064*s,.233,0],[.043*s,.33,0],[.028*s,.968,0],[.0001,1.217,0]],[.003,.004,.0028,.002,.0002],silver,17,7,1,1);
  line3([[.038*s,.198,-.01],[.013*s,.278,-.014],[.006*s,.757,-.009],[0,1.196,0]],[.002,.0019,.0014,.0001],hot,3,6);
 }
 for(let j=0;j<8;j++)rivet([0,.244+j*.035,-.015],.0028,lumen,3);
 loop3(root,X,U,.049,.049,.0095,inlay,18);
 jewel(at(root,0,0,-.033),[X,U,mul(Z,-1)],.027)
}


// The weapon and its contact points share a single frame. Mechanical motion is
// relative to that frame. A separate projection keeps its size stable across FOVs.
let swap=null,queuedStrike=null,stroke=null,cycle=0,heavy=false,skillSpan=.5,brisk=0,brass=[];
const eased=x=>smooth(cl(x)),easeOut=x=>1-(1-cl(x))**3;
function weaponPose(){
 const p=player,t=clock,g=gun,shoot=g===1||g===2,sw=swap?(swap.changed?1-easeOut((swap.t-swap.down)/swap.up):eased(swap.t/swap.down)):0;
 const step=p.walk,st=p.moving,side=sin(step)*.011*st-.011*p.sway,breath=.0036*sin(1.95*t)+.0074*sin(2*step)*st;
 const fall=.127*eased((-p.pitch-.85)/.68),run=brisk*(1-sw);
 let age=attackTime>0?attackLen-attackTime:4,k=age/attackLen;
 let recoil=shoot?exp(-17*age)*sin(min(PI*1.24,age*41))*(g===2?1.66:1):0;
 let slide=shoot?eased(age/.027)*(1-eased((age-.035)/(g===2?.153:.067))):0;
 let rack=g===2?eased((age-.19)/.145)*(1-eased((age-.39)/.166)):0;
 let wide=heavy?1.27:1;
 let wind=eased(k/.185)*(1-eased((k-.185)/.174)),cut=eased((k-.17)/.253)*(1-eased((k-.481)/.519)),arc=sin(PI*cut);
 if(shoot)wind=cut=arc=0;
 let x=(shoot?.221:.266)+side+.082*wind-.445*cut*wide+run*.031-.033*sw;
 let y=(shoot?-.238:-.212)+breath-fall+.065*wind+.127*arc+.039*cut+.044*recoil-(g===4?2.8:g===3?1.37:1.19)*sw-.091*run-.034*p.landing;
 let z=(shoot?.476:.483)-wind*.052+.136*arc+.096*cut-.069*recoil-.093*sw-.057*run;
 let rot=turn((shoot?-.245:-.146)+wind*.44-.49*cut-run*.56+.38*sw+.012*sin(t*.91), (shoot?.047:(g===4?-.55:-.195))+.167*recoil-.43*sw-.266*run-.26*cut+.115*wind,(shoot?-.062:.123)+.027*sin(t*1.6)+.052*st*sin(step)-.68*wind+cut*.99-.48*sw+.64*run);
 if(shoot&&heavy&&age<.38){rot=compose(rot,turn(.022*sin(age*52),.058*exp(-age*9),.08*sin(age*21)*exp(-age*8)))}
 if(!g&&finishHook&&!swap){let h=finishHook.age,pull=eased((h-.11)/.14)*(1-eased((h-.316)/.294));x=mix(.047,.351,pull);y=-.164-.118*pull;z=.713-.354*pull;rot=turn(-.42*pull,.031-.54*pull,-.88*pull)}
 if(g===4&&!sw&&k<1){
  let m=bladeMotion(k);x=mix(.268+side,m.x,m.sweep);y=mix(-.257+breath-fall,m.y,m.sweep);z=.487+.144*m.sweep;rot=m.rot
 }
 if(shoot){
  const n=loadAt(),l=eased(n/.24)*(1-eased((n-.74)/.26));
  x-=.071*l;y+=.089*l;z+=.086*l;
  rot=compose(rot,turn(-.168*l,-.229*l,-.828*l))
 }
 let tuck=brace*(1-sw)*(1-wind)*(1-cut);
 rot=compose(rot,turn(-.11*tuck,-.66*tuck,-.14*tuck));z-=.127*tuck;y-=.073*tuck;
 let b=compose(cam.b,rot),pos=point(cam.eye,cam.b,x,y,z);
 let F=(x=0,y=0,z=0)=>point(pos,b,x,y,z);
 return {b,F,pos,wind,arc,cut,run,sw,rack,slide,recoil,shoot,fall,side,breath,k,age}
}
function handRig(){
 let g=gun,t=clock,p=player,base=cam.b,[right,up,front]=base;
 let {b,F,pos,wind,arc,cut,run,sw,rack,slide,recoil,shoot,fall,side,breath,k,age}=weaponPose();
 let V=(...v)=>point(cam.eye,base,...v),maw=g===2,special=sin(PI*cl(skillAnim/skillSpan));
 let elbow=V(.395+.044*wind,-.404-fall-.4*sw,.018);
 let wrist=F(.026,-.014,-.082);
 gauntlet(elbow,wrist);
 piece('hand'+shoot,pos,b,1,()=>triggerHand(shoot));
 if(shoot){
  let index=F(.044,.031,.001);
  piece('triggerFinger',index,compose(b,turn(-.19*slide,.087*slide,0)),1,()=>{
   finger([[0,-.005,-.021],[.001,.007,.03],[-.015,.016,.08],[-.033,.011,.078],[-.042,.005,.063]],.0134)
  });
  piece('triggerLever',F(0,.085,.074),compose(b,turn(0,.192*slide,0)),1,()=>{
   line3([O,[0,-.041,-.018],[0,-.066,.004]],.007,inlay,18)
  })
 }
 if(shoot){
  piece('gun'+g,pos,b,1,()=>firearm(maw));
  let n=loadAt(),release=eased((n-.19)/.21)*(1-eased((n-.51)/.18)),reach=eased((n-.04)/.17)*(1-eased((n-.72)/.25));
  const drum=F(-release*.122,.119-release*.139,-.103-.036*slide-release*.052);
  piece('wheel'+g,drum,compose(b,turn(0,0,cycle*.58+slide*.61+n*6.28)),1,()=>actionWheel(maw));
  if(release>.025)for(let i=0;i<6;i++){
   let a=i*PI/3+n*6.28+cycle*.58;let q=point(drum,b,.023*sin(a),.023*cos(a),.014);
   tube(q,add(q,b[2],.054),.007,.006,n<.45?steel:lumen,n<.45?17:3,9)
  }
  piece('pump',F(0,.049,.295-rack*.132),b,1,pump);
  let mz=F(0,.119,maw?.498:.675);
  if(age<.065){
   let a=1-age/.065;
   for(let s of maw?[-1,1]:[0]){
    let root=add(mz,b[0],s*.04);
    barrel(root,b[2],[[0,.012],[.025,.045*a],[.094,.033*a],[.211*a+.106,.0001]],mul(heavy&&!maw?ice:amber,a),3,13);
    for(let i=0;i<6;i++){let d=i*T/6+cycle;
     tube(root,point(root,b,.075*a*sin(d),.075*a*cos(d),.18*a),.012,.001,mul(heavy&&!maw?frost:glow,a),3,7)}
   }
  }
  let q=lerp(F(-.009,.021,.294-rack*.125),V(-.205,-.18,.51),eased(special/.64));
  q=lerp(q,point(drum,b,-.016,-.062,.016),reach);if(special<.54){
   piece('support',q,b,1,cradle);
   gauntlet(V(-.456,-.422-fall-.44*sw,.031),point(q,b,-.07,-.023,-.028))
  }
 }else if(g===0){
  piece('exile',pos,b,1,shackle);
  let a=F(0,.172,0),link=F(-.01+.026*sin(t*1.49)+.043*cut,.224-.055*arc,.196+.021*sin(t*2));
  let hit=lash?lerp(link,lash,eased((k-.11)/.21)*(1-eased((k-.407)/.475))):link;
  if(finishHook&&!swap){let u=finishHook.age;hit=lerp(finishHook.p,link,eased((u-.19)/.392));hit=add(hit,base[0],.48*sin(PI*cl((u-.19)/.392)));hookCurve(a,hit,u,.29*eased((u-.19)/.19))}
  else if(k<1)hookCurve(a,hit,k,.41*(.19+sin(PI*cl(k*3))+.54*sin(PI*cl((k-.42)/.56))));else fetter(a,hit,.038+.039*arc,.94);
  let d=norm(add(add(b[1],b[2],.46+1.59*arc),b[0],.12-.67*cut));
  if(finishHook&&!swap)for(let i=1;i<6;i++)loop3(lerp(hit,a,i*.086),base[0],base[1],.11-i*.011,.1-i*.01,.006,finishHook.holy?ice:hot,3,14,4);
  piece('hook',hit,compose(facing(d,base[2]),turn(0,0,PI+.156*sin(t*1.83))),1,scourge);
  fetter(F(0,-.117,0),F(-.051+.044*sin(2*t),-.399,.026),.023,.91)
 }else if(g===3){if(!rings.length||rings[0].t<0)piece('halo',pos,b,1,splitter)}
 else {piece('sword',pos,b,1,sword);bladeTrail(base,k)}
 if(!shoot||special>=.54){
  let q=V(-.248+.62*side+.103*special-.055*wind,-.221+breath-fall-.032*run+.107*special-.074*cut-.649*sw,.455+.175*special+.057*wind);
  let axis=compose(base,turn(.398-.282*special,.238+.14*special,-.55+special*2.58));
  gauntlet(V(-.39,-.43-fall-.42*sw,.033),point(q,axis,0,0,-.045));
  if(flow?.flourish)finishingChain(q,axis);
  piece('left'+(special>.1),q,axis,1,()=>offHand(special>.1));
  if(special>.1)ball(point(q,axis,0,-.064,.071),.034*special,.034*special,.034*special,level>=5?frost:lumen,3,15)
 }
}
function weaponTick(dt){
 armsTick(dt);
 if(swap){
  if(!stroke)swap.t+=dt;
  if(swap.t>=swap.down*.22&&!swap.lowered){swap.lowered=true;sample('metal',null,.66,1.24,{tag:'swap'});}
  if(!swap.changed&&swap.t>=swap.down){
   if(gun!==swap.to)previousGun=gun;gun=swap.to;drawRounds();finishHook=null;player.attack=0;swap.changed=true;attackTime=0;player.kick=0;lash=null;heavy=false;
   
  }
  if(swap.t>=swap.down+swap.up){
   let next=swap.next;swap=null;
   if(next!=null&&next!==gun)equip(next)
  }
 }
 if(stroke&&!stroke.sounded&&stroke.timer-dt<=attackLen*.148){
  stroke.sounded=true;
  if(stroke.weapon===4){sound('blade',null,stroke.alt?.91:.67)}
  else sound('chain',null,stroke.alt?1.22:.92)
 }
 if(stroke&&(stroke.timer-=dt)<=0){let job=stroke;stroke=null;landStrike(job)}
 if(queuedStrike&&!loadJob&&!swap&&(queuedStrike.ttl-=dt)<=0)queuedStrike=null;
 if(!selector&&!swap&&!loadJob&&!flow?.flourish&&queuedStrike&&player.attack<=dt){let alt=queuedStrike.alt;queuedStrike=null;player.attack=0;strike(alt)}
 brisk=mix(brisk,(1-sight)*player.moving*(attackTime<=0&&(keys.ShiftLeft||keys.ShiftRight)?1:0),1-exp(-dt*9));
 for(let s of brass){s.age+=dt;s.v[1]-=9.81*dt;s.p=add(s.p,s.v,dt)}
 brass=brass.filter(s=>s.age<.82&&s.p[1]>floorY(s.p[2],s.p[0]));
 
}
function switchTo(i){
 if(!Number.isInteger(i)||i<0||i>available||forge||stage===4)return;
 if(selector){selector.i=i;showWheel();return}
 if(swap){if(!swap.changed){swap.to=i;swap.next=null}else swap.next=i;return}
 if(flow?.flourish){flow.flourish.next=i;return}
 if(i===gun)return;
 if(queuedStrike?.loading)queuedStrike=null;loadJob=null;bladeWindow=0;
 swap={to:i,t:0,changed:false,down:gun===2?.113:.098,up:i===2?.14:.116,next:null};
}
function drawShells(){
 for(let s of brass)piece('case',s.p,turn(12*s.age,.55+s.age*8,s.age),1,()=>{
  barrel(O,Z,[[-.024,.001],[-.024,.009],[-.02,.009],[-.02,.008],[.024,.007],[.024,.005],[.014,.005],[.014,.001]],inlay,18,14)
 })
}


