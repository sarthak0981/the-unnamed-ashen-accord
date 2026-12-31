
// First, two people. Then a court large enough to make them very small.
const verses=[
 [0,'The Ashen Accord','When the war had nearly burned both realms to ash, Heaven kept the light and Hell kept the fire.'],
 [5.7,'The price of peace','“No soul of one realm may love a soul of the other.”'],
 [10.1,'Nyra   ·   Keeper of the ember gardens','“What do you do when nobody is commanding you?”'],
 [14.38,'Seraveth   ·   The Dawnblade','I came back the next evening. And the next. I thought we had time.'],
 [19.12,'The Court of White Silence','The gods took us to the one place where even a scream needs permission.'],
 [24.1,'Nyra','“Yes. He came of his own will. I was glad he came.”'],
 [28.96,'',''],
 [32.35,'Seraveth','I kept saying her name. She couldn’t hear me.'],
 [36.22,'The sentence','They blamed me for the broken Accord. They took my wings first.'],
 [41.13,'The Unnamed','Then my light. My face. My name from every hymn.'],
 [45.39,'','One spark of her fell with me.']
];
const judgment=()=>cinema?.type==='trial';
function trialPlace(grove){
 let restore=level;level=grove?2:6;garden=grove;high=!grove;
 if(grove)makeMemory();else place();
 level=restore;variantLast=grove?2:6;lastT=performance.now()
}
function beginTrial(){
 cinema={t:0,type:'trial',end:49.7,verse:-1};
 $('sceneTitle').className='trial';$('sceneTitle').innerHTML='';
 trialPlace(true);fade=1;flash=[0,0,0,0];tint=[1,.54,.187]
}
function leaveTrial(fall){
 $('sceneTitle').className='';particles=[];resetBreak();flash=[0,0,0,0];level=0;place();variantLast=0;lastT=performance.now();
 if(fall){beginFilm('fall');fade=.75}
}
function trialAdvance(c,dt){
 let t=c.t,index=verses.findLastIndex(v=>t>=v[0]);
 if(index!==c.verse){
  let [,who,words]=verses[index];c.verse=index;
  $('sceneTitle').innerHTML=(who?'<small>'+who+'</small>':'')+words
 }
 $('sceneTitle').style.opacity=eased((t-verses[index][0])/.57)*eased(((verses[index+1]?.[0]||c.end)-t)/.48);
 fade=max(1-eased(t/1.4),1-eased(abs(t-19.12)/.92),eased((t-48.62)/1.06));
 if(t>=19.12&&!c.white){c.white=true;trialPlace(false);}
 function cue(time,fn){if(t-dt<time&&t>=time)fn()}
 
 cue(29.1,()=>{syncSound();spatter([.046,1.29,.154],false,1,42);bloodPool([0,0,.32],.36)});
 cue(30.23,()=>{spatter([0,1.24,.09],false,1,32)});
 cue(31.67,()=>{bloodPool([-.57,0,.28],.67)});
 cue(32.35,()=>syncSound());
 
 for(let s of sides)cue(s===-1?38.12:39.37,()=>{
  let p=[s*.27,1.33,3.29];burst(p,ice,68,3,1.56);spatter(p,false,.7,33);
  bloodPool([s*.57,0,3.62],.52)
 });
 
 if(t>=c.end)leaveTrial(true)
}
function trialCamera(t){
 let k=(a,b)=>eased((t-a)/(b-a)),goal,eye,fov;
 function shot(a,b,c,d,e,f){eye=lerp(a,b,c);goal=d;fov=mix(e,f,c)}
 if(t<5.7)shot([4.72,2.52,4.91],[3.72,1.45,3.91],k(0,5.7),[0,1.18,-.52],53,42);
 else if(t<10.1)shot([1.72,1.44,-1.58],[1.14,1.54,-1.39],k(5.7,10.1),[0,1.52,.29],43,36);
 else if(t<14.38)shot([.48,1.64,-.14],[.27,1.67,-.36],k(10.1,14.38),[0,1.727,-1.28],52,47);
 else if(t<19.12)shot([1.68,.83,-.62],[1.18,1.27,-.76],k(14.38,19.12),[0,1.33,-.51],47,52);
 else if(t<24.1)shot([5.18,4.86,8.56],[3.98,2.61,6.11],k(19,24.1),[0,1.35,1.15],59,48);
 else if(t<28.92)shot([.74,1.32,1.68],[.25,1.6,1.41],k(24,28.92),[0,1.655,.075],45,42);
 else if(t<32.35){
  let fall=k(30.48,31.68);shot([1.094,1.43,1.82],[1.31,.41,2.48],k(28.92,32.35),[-.54*fall,1.285-1.06*fall,.024],39,48);
  eye[1]+=.042*sin(t*91)*exp(-abs(t-29.12)*7)
 }else if(t<36.22)shot([-.81,.49,1.15],[-.43,1.44,1.65],k(32.35,36.22),[0,1.597,3.25],51,44);
 else if(t<41.13)shot([1.16,2.23,8.11],[-.21,1.15,7.74],k(36.22,41.13),[0,1.24,3.26],58,54);
 else if(t<45.39)shot([-.66,1.48,1.73],[-.34,.873,1.86],k(41.13,45.39),[0,1.276-.257*k(41.13,42.65),3.18],50,43);
 else shot([2.43,.53,.81],[.73,.84,2.31],k(45.39,49.81),[0,.418+.496*k(45.39,48),.74+2.21*k(45.39,48)],49,44);
 cam=aimed(eye,goal,fov)
}
function lover(p,yaw,t,judge=false){
 const bound=t>19,grief=eased((t-29.14)/.65),fall=eased((t-40.21)/2.36);
 let b=axes(yaw,0),q=point(p,b,0,1.37-(judge?0:.476*fall),judge?0:.22*fall),a=compose(b,turn(0,judge?0:-.204*grief-.33*fall));
 let id=judge?6:5;
 if(judge||!fall)legPair(p,b,1,0,0,id);
 else for(let s of sides){
  let knee=point(p,b,.157*s,.47-.341*fall,.41*fall),hip=point(p,b,.12*s,.87-.43*fall,0),foot=point(p,b,.172*s,.076,-.31*fall);
  tube(knee,hip,.121,.123,steel,17);tube(knee,foot,.123,.079,steel,17);
  piece('trialBoot',foot,b,1,()=>bootMesh(steel,gold))
 }
 piece('witness'+id,q,a,1,()=>breastplate(id,true));
 let head=point(q,a,0,.364,.036);
 piece('visage'+id,head,compose(a,turn(.11*sin(t*.92),-.14+(judge?0:.528*grief-.793*fall),.051*sin(t*1.32))),1,()=>helm(id,true,0));
 if(judge)pinions(at(q,0,.04,-.16),a,1.11,6,t*.52,-.42);
 else{
  const root=point(q,a,0,.045,-.15),start=bodyParts.length;
  pinions(root,a,1.065,5,t*.94,.19+.54*grief);
  for(let i=start;i<bodyParts.length;i++){
   let s=i===start?-1:1,m=bodyParts[i].mat,u=eased((t-(s<0?38.12:39.37))/1.56);
   if(!u)continue;
   const twist=turn(-s*u*.53,-.27*u,-s*.74*u);
   for(let j=0;j<3;j++)m.set(mul(local(twist,m.slice(j*4,j*4+3)),1-.17*u),j*4);
   m.set([s*1.56*u,1.37-u*1.26,root[2]+u*.49],12)
  }
 }
 for(let s of sides){
  const h=eased((t-14.3)/2.21),reach=s===1?h:0,thrust=eased((t-28.81)/.301)*(1-eased((t-30.13)/.386));
  let wr=point(q,b,s*(.35-.22*reach),-.42+.27*reach,.27+.434*reach);
  if(bound)wr=point(q,b,s*.338,-.23+.17*grief,.452+.21*grief);
  if(judge&&s===1&&p[2]>-2){
   wr=[.052,1.26+.23*(1-thrust),-1.121+.483*thrust];
   piece('sword',wr,rising([0,-.14+.162*thrust,1],U),.924,sword)
  }
  let elbow=point(q,b,.452*s,-.27,.126),shoulder=point(q,a,s*.32,.024,0);
  tube(shoulder,elbow,.132,.096,steel,17,16);tube(elbow,wr,.114,.076,gunmetal,17,18);
  ellipsoid(shoulder,.167,.171,.19,inlay,18);
  collar(wr,norm(sub(wr,elbow)),.084,.094,gold);
  piece('plea',wr,compose(b,turn(-s*.217,judge?.05:.197,s*1.46)),[-s,1,1],()=>offHand(true));
  if(bound&&!judge)chain(wr,at(p,1.83*s,0,.56),.051,iron,.13)
 }
 blobs.push([...p,1.41])
}
function condemned(t){
 const bound=t>19,hit=eased((t-29.11)/.37),fall=eased((t-30.5)/1.23);
 let p=bound?[0,.026+.196*fall,.14*fall]:[0,.024,-1.29];
 let b=turn(.064*cos(.89*t),-.07*hit-.066*fall,fall*1.528);
 let M=(...v)=>point(p,b,...v);
 piece('nyra',p,b,1,flowerKeeper);
 expression(M(0,1.64,.032),compose(b,turn((bound?.033:.099)+.035*sin(t*.72),.021*sin(t*1.5)+.36*hit-.66*fall,bound?-.034:-.101)),t,1-eased((t-29.29)/1.49),+(t>10.37&&t<14||t>24.31&&t<28.5));
 for(let s of sides){
  let reach=bound?0:eased((t-13.79)/2.59),el=M(s*.248,1.13,.12+.14*reach),w=M(s*(.204-.105*reach),.9+.31*reach,.22+.576*reach);
  if(bound)w=M(s*(.098-.054*hit),1.03+.223*hit,.181);
  line3([M(.178*s,1.41,0),el,w],[.081,.072,.042],dress,6,20);collar(w,sub(w,el),.046,.037,inlay);
  ball(w,.043,.033,.062,warm,20,10);
  for(let j=-2;j<=2;j++)tube(at(w,j*.014,.008,.014),at(w,j*.017,.03,.123-.014*abs(j)),.009,.004,warm,20,9)
 }
 if(bound&&t>29.1){
  let k=eased((t-29.1)/1.22);
  for(let i=0;i<12;i++){
   let a=M(.042+.059*cos(i*2.39),1.29,.147),d=M(.044+.053*sin(i),1.29-k*(.53+.166*cos(i)),.225);
   tube(a,d,.017*k,.002,[.39,.002,.004],23,7)
  }
 }
 blobs.push([...p,1.7])
}
function trialActors(t){
 let court=t>=19.12;
 lover([0,0,court?3.25:.288],0,t);condemned(t);
 if(court){
  lover([-.29,0,-1.21],PI,t,true);
  for(let s of sides)lover([s*3.97,0,-4.77],PI+s*.37,t,true);
  let r=eased((t-45.39)/2.81);
  if(t>=31.4){
   let spark=[-1.18*(1-r),.34+.612*r+.092*sin(clock*2),.39+2.512*r];
   ball(spark,.027,.051,.027,amber,3,12);flash=[...spark,.81+1.83*r];tint=[1,.26,.09]
  }
  for(let s of sides){
   let age=t-(s===-1?38.12:39.37);if(age<0)continue;
   for(let i=0;i<41;i++){
    let v=age*(.43+(i%9)*.072),a=i*2.39;
    let p=[s*(.32+min(1,v)*2.25)+.97*sin(a)*v,max(.057,1.56+sin(a)*v*2-1.96*v*v),3.42+cos(a)*v*1.8];
    let d=dir(a+min(2,v)*2.38,p[1]>.06?sin(i+age*4):0);
    tube(p,add(p,d,.25),.038,0,bone,20,7)
   }
  }
 }else {flash=[.55,1.58,-.57,1.36];tint=[1,.56,.32]}
}

