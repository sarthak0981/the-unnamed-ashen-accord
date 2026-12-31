
let relics=[],awakened=0,valeHome=null;
function protectKeeper(){let p=ground(pathX(6),6);block(p[0],p[2],.32,.32,p[1]+2.07)}
const stations=[
 [0,9,'The bucket','I kept filling it just to watch you try to stop the leak.'],
 [11,26,'The seed house','You planted both rows in the dark. I found them by following your footprints.'],
 [-24,34,'The old bell','Heaven rang it three times. I thought you had come back.'],
 [0,-9,'The white seal','I was glad you came. That was the last thing they let me say.'],
 [21,-7,'The empty watch','Ilveth kept a light here every night, even when I could no longer see it.'],
 [13,-36,'The broken bridge','Your student stood here alone. He knew what you would ask of him.'],
 [-18,-31,'The last garden','I waited for the answer. All those years, I thought it would be a very small thing.']
];
function nearSite(x,z){
 return stations.some(([u,v],i)=>hypot((u||pathX(v)+(i===3?1.3:-1.42))-x,v-z)<3.65)||abs(x-streamX(z))<8&&[21,-24,-3].some(v=>abs(v-z)<2.25)
}
function makeValeTrail(){
 awakened=0;bookIndex=0;bookAge=0;turnPages=true;
 try{awakened=Number(localStorage.getItem('vale_seeds_1'))&127}catch{}
 if(awakened===127)protectKeeper();
 relics=stations.map(([x,z,name,words],i)=>{
  const p=i===3?memSpot:ground(x||pathX(z)-1.42,z);
  if(i!==3){
   for(let j=0;j<3;j++)tube(at(p,0,j*.28-.19),at(p,0,.18+j*.28),.61-j*.13,.55-j*.13,j===1?trim:marble,0,10);
   block(p[0],p[2],.5,.5,p[1]+1.94);
   let q=at(p,0,1.37);
   if(i===0){
    tube(at(q,0,-.62),at(q,0,-.16),.201,.29,hide,19,16);
    for(let h of [-.54,-.19])hoop(at(q,0,h),X,Z,h<-.5?.216:.296,h<-.5?.216:.296,.018,steel,2,20);
    hoop(at(q,0,-.19),X,U,.286,.41,.014,iron,2,28)
   }else{
    hoop(q,X,U,.54,.54,.039,inlay,2,36);
    for(let j=0;j<2+i;j++){let a=j*T/(2+i),v=[cos(a),sin(a),0];tube(add(q,v,.78),add(q,v,.39),.032,0,gold,2)}
   }
  }
  if(i>0&&i!==3){
   for(let s of sides)pillar(p[0]+2.75*s,z-1.3,3.2+i*.29,.48,1);
   if(i===2||i===5||i===6){
    const h=p[1]+4.56;arch([p[0],h,z-1.3],X,2.75,0,.36,.41,marble,19);
    if(i===2){tube(at(p,0,2.66,-1.32),at(p,0,3.65,-1.32),.61,.26,inlay,2,24);rod(at(p,0,3.63,-1.32),at(p,0,7.82,-1.32),.036,iron)}
   }
   if(i===1||i===4)for(let s of sides)pennant(at(p,s*2.72,3.53,-.81),1.09,2.72,X)
  }
  return {p,i,name,words}
 });
 for(let z of [21,-3,-24]){
  let u=streamX(z);bridges.push([u,z,5.98,1.07]);
  for(let i=-14;i<=14;i++){
   let x=u+i*.412;box([x,deckY-.078,z],.401,.156,2.13,[.192,.087,.048],14);
   for(let s of sides)box([x,deckY+.001,z+s*.78],.054,.015,.052,iron,2)
  }
  for(let s of sides){
   box([u,deckY-.24,z+s*.87],12,.23,.18,hide,14);
   for(let i=-2;i<=2;i++){
    let x=u+i*2.59;rod([x,-.72,z+s],[x,deckY+.57,z+s],.093,hide,14);block(x,z+s,.096,.096,deckY+.57);
    if(i>-2)chain([x,deckY+.493,z+s],[x-2.59,deckY+.493,z+s],.044,inlay,.148)
   }
   block(u,z+s,5.18,.045,deckY+.5)
  }
 }
}
function nearestSeed(unfinished=true){
 let a=relics.filter(r=>!unfinished||!(awakened&1<<r.i));
 return a.sort((a,b)=>dist(player.p,a.p)-dist(player.p,b.p))[0]
}
function seedCount(){return relics.filter(q=>awakened&1<<q.i).length}
function valePrompt(){
 let r=nearestSeed(false);
 return r&&len(sub(player.p,r.p))<2.69?((awakened&1<<r.i)?'Recall  ·  ':'Restore  ·  ')+r.name:''
}
function recall(){
 if(!valePrompt())return;
 let {p,i,name,words}=nearestSeed(false),fresh=!(awakened&1<<i);
 awakened|=1<<i;
 try{localStorage.setItem('vale_seeds_1',awakened)}catch{}
 quote('Nyra   /   '+name,words,7.6);
 burst(at(p,0,1.41),lumen,86,4,1.29);
 lightAt(at(p,0,1.33),12,[1,.453,.158],.7);
 if(fresh){if(awakened===127)protectKeeper();restock(2);popup(awakened===127?'The garden lives again  ·  Find Nyra beneath the first arch':seedCount()+' / 7   ·   Memories restored',3)}
}
function drawValeTrail(){
 for(let {p,i} of relics){
  let lit=!!(awakened&1<<i),q=at(p,0,1.46+.08*sin(2*clock+i));
  if(!lit){
   let v=dir(clock+i);hoop(q,v,U,.181,.226,.014,amber,3,22);
   for(let s of sides)tube(q,at(q,0,s*.219),.099,.002,lumen,3,9);
   for(let j=0;j<11;j++){
    let a=(j*.613+clock*.21)%1;ball(at(q,.19*sin(j+clock),a*3,.17*cos(j+clock)),.022,.044,.022,glow,3,4)
   }
  }else{
   for(let j=0;j<22;j++){
    let v=dir(j*2.4),root=add(p,v,.78+j%6*.257);
    root[1]=floorY(root[2],root[0]);let tip=at(root,.043*sin(clock+j),.27+.28*sin(j*7)**2);
    tube(root,tip,.011,.007,[.067,.14,.048],0,4);
    for(let k=0;k<5;k++)tube(tip,at(add(tip,dir(k*1.257+j),.073),0,.079),.039,.008,[1.67,.156,.045],3,5)
   }
   ball(q,.079,.098,.079,ice,3,8)
  }
 }
 if(awakened===127){
  let p=ground(pathX(6),6);p[1]+=.067+.04*sin(clock);
  piece('nyra',p,I,1,flowerKeeper);expression(at(p,0,1.64,.032),turn(.14*sin(clock),-.09),clock,1,0);
  for(let s of sides){let w=at(p,s*.116,1.09,.269);line3([at(p,.164*s,1.418),at(p,.29*s,1.17),w],[.087,.071,.04],dress,6,14);ball(w,.048,.05,.082,warm,20,10)}
  if(dist(player.p,p)<2.5&&!valeHome){valeHome=true;quote('Nyra','You came back. Come and help me with this bucket.',7);}
 }
}

