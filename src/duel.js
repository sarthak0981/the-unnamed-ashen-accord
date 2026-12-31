
// Wearable armour and articulated characters
function bootMesh(plate,trim){
 shell([[0,.072,.145,0,.062],[.009,.082,.159,0,.062],[.031,.083,.158,0,.062],[.039,.081,.153,0,.062],[.061,.082,.149,0,.061],[.105,.076,.132,0,.042],[.155,.068,.091,0,-.003],[.226,.069,.073,0,0]],ebony,19,24,.72);
 shell([[.035,.082,.103,0,.127],[.044,.084,.102,0,.128],[.082,.084,.094,0,.123],[.107,.069,.08,0,.109],[.118,.006,.02,0,.108]],plate,17,18,.68);
 for(let j=0;j<4;j++){
  let y=.09+j*.017,z=.124-j*.026;
  line3([[-.073,y-.031,z],[-.054,y+.018,z],[0,y+.029,z],[.054,y+.018,z],[.073,y-.031,z]],.019,j%2?gunmetal:plate,17,8);
  for(let s of sides)rivet([s*.071,y-.006,z],.007,trim)
 }
}
function legPair(p,b,k,walk,move,style,mine=false){
 const [plate,edge]=palette(style),root=(x,y,z)=>point(p,b,x*k,y*k,z*k);
 for(let s of sides){
  let gait=sin(walk)*s*move,lift=max(0,cos(walk)*s)*move;
  let hip=root(.117*s,.887-.042*move,mine?-.093:0),knee=root(s*(mine?.161:.194),.47+.098*lift,.047+.147*gait+.066*s*(1-move)),shoe=root(s*(mine?.192:.226),.108*lift,.284*gait+(mine?.1:0)+.097*s*(1-move));
  if(mine&&vale)shoe[1]=max(shoe[1]-.066,landY(shoe[0],shoe[2])+.108*lift);
  let bb=compose(b,turn(s*.095,-lift*.22,0));
  piece('boot'+style,shoe,bb,k,()=>bootMesh(plate,edge));
  const limb=(id,a,d,build)=>piece(id+style,a,rising(sub(d,a),b[2]),[k,len(sub(d,a)),k],build);
  limb('thigh',knee,hip,()=>{
   shell([[0,.074,.074],[.176,.087,.098],[.41,.105,.113],[.72,.125,.124],[1,.123,.128],[1.09,.103,.109],[1.138,.001,.001]],hide,19,18);
   for(let j=0;j<2;j++)shell([[.26+j*.31,.108,.12],[.285+j*.31,.11,.121],[.32+j*.31,.107,.118],[.56+j*.31,.119,.131]],j?gunmetal:plate,17,16,.79)
  });
  limb('shin',shoe,knee,()=>{
   shell([[.312,.061,.064],[.412,.073,.077],[.481,.069,.071],[.746,.095,.099],[.911,.084,.092],[1,.077,.079]],blued,17,18);
   for(let j=0;j<3;j++){
    let y=.412+j*.177,r=.075+j*.01;
    shell([[y,r-.005,r],[y+.025,r,r+.004],[y+.157,r+.006,r+.017],[y+.18,r+.007,r+.012]],plate,17,20,.81);
    shell([[y,r,r+.003],[y+.016,r+.001,r+.005]],edge,18,20,.81)
   }
   line3([[0,.38,.085],[0,.746,.104],[0,.948,.121]],.009,edge,18,8)
  });
  piece('knee'+style,knee,b,k,()=>{
   ellipsoid(O,.094,.105,.095,ebony,19);
   shell([[-.114,.008,.011,0,.107],[-.031,.092,.058,0,.059],[.033,.099,.061,0,.061],[.107,.071,.032,0,.068],[.13,.004,.008,0,.077]],plate,17,16,.76);
   line3([[0,-.109,.116],[0,.031,.121],[0,.126,.091]],.008,edge,18,8);
   for(let s of sides)rivet([s*.075,.035,.101],.011,edge)
  })
 }
}
function palette(style){
 return [
  [gunmetal,inlay,hot,ox],[blued,[.447,.203,.049],hot,ruby],
  [[.109,.139,.145],[.38,.29,.12],[6,.36,.12],[.19,.021,.019]],
  [[.084,.057,.083],inlay,[6,.127,.031],[.14,.018,.026]],
  [[.38,.336,.277],gold,lumen,[.23,.216,.185]],
  [[.357,.399,.446],gold,frost,[.21,.082,.047]],
  [[.286,.248,.206],[.64,.363,.104],lumen,[.4,.353,.3]],
  [gunmetal,steel,hot,hide],[blued,inlay,hot,hide]
 ][style]
}
function pinions(p,b,k,style,time,spread=0){
 const [plate,edge,lite]=palette(style),holy=style!==3&&style!==8;
 for(let s of sides){
  let a=compose(b,turn(s*(.19+.17*sin(time)-spread*.31),0,s*(.24+.136*sin(time)+spread*.54)));
  piece('pinion'+style,p,a,[s*k,k,k],()=>{
   line3([[0,0,0],[.57,.47,-.176],[1.09,.874,-.36],[1.62,.765,-.564],[2.24,.28,-.77]],[.099,.115,.079,.048,.001],edge,17,12);
   for(let j=0;j<21;j++){
    let t=j/20,v=sin(t*PI),x=.294+1.489*t,h=.151+.621*v+.238*t;
    let root=[x,h,-.121-.435*t],d=[.149+.471*t,-1.44+.634*t,-.436];
    let rows=[];
    for(let a of [0,.19,.52,.844,1]){
     let q=at(add(root,d,a),-.153*sin(a*PI),0,.09*sin(a*PI)),width=.128*(1-pow(a,4))+.0001;
     rows.push([at(q,-width,0,-.039),at(q,0,0,.019),at(q,width,.06*width,-.036)])
    }
    skinMesh(rows,mul(holy?bone:plate,.44+.41*t+.12*(j%2)),holy?20:21,false);
    line3(rows.map(z=>z[1]),.0055,j%4?edge:lite,j%4?18:3,6,.01,1)
   }
  })
 }
}
function legs(){
 const b=axes(player.yaw,0),p=add(player.p,b[2],-.19);
 piece('belt',p,b,1,()=>{
  shell([[.772,.195,.134,0,-.098],[.864,.244,.178,0,-.096],[.959,.218,.142,0,-.096],[1.02,.203,.141,0,-.1],[1.13,.189,.141,0,-.12],[1.202,.003,.004,0,-.189]],hide,19,24,.79);
  for(let j=0;j<4;j++){
   let y=.891+.049*j; shell([[y,.249-j*.009,.193-j*.007,0,-.096],[y+.011,.25-j*.009,.193-j*.007,0,-.096],[y+.052,.236-j*.009,.181-j*.007,0,-.096]],j===0?inlay:gunmetal,j===0?18:17,24,.78)
  }
  jewel([0,.964,.094],I,.044,hot);
  for(let s of sides)for(let i=1;i<5;i++)rivet([s*i*.044,.988,.091-i*.009],.009)
 });
 legPair(p,b,1,player.walk,player.moving,level>=4?8:7,true);
 if(level>=4)pinions(at(p,0,1.36),b,.75,8,clock*2);
 blobs.push([...p,4.5])
}
function breastplate(style,lord){
 const [plate,edge,light,cloth]=palette(style);
 shell([[-.53,.141,.117],[-.48,.232,.17],[-.4,.213,.15],[-.294,.178,.147],[-.123,.268,.199],[.046,.31,.182],[.123,.255,.142],[.167,.137,.118],[.211,.093,.082]],ebony,19,24);
 for(let j=0;j<5;j++){
  let y=-.461+j*.073,r=.211+.014*abs(1-j);
  shell([[y,r-.019,.139],[y+.013,r+.006,.17],[y+.029,r+.006,.178],[y+.098,r-.009,.169]],j%2?plate:blued,17,24,.81);
  shell([[y+.01,r+.007,.169],[y+.019,r+.008,.177]],edge,18,24,.81)
 }
 shell([[-.251,.039,.075,0,.123],[-.193,.201,.16,0,.046],[-.107,.297,.201,0,.025],[.006,.326,.21,0,.019],[.065,.312,.188,0,.014],[.119,.247,.156],[.186,.156,.139],[.186,.102,.102]],plate,17,32,.83);
 for(let s of sides){
  for(let j=0;j<5;j++){
   let h=.087-.052*j,x=.296-.017*j;
   line3([[0,h-.125,.241-j*.008],[s*.14,h-.06,.218-j*.006],[x*s,h,.123],[s*(x-.008),h+.03,-.084]],[.009,.015,.013,.003],j===0||j===4?edge:mul(plate,1.72),j===0||j===4?18:17,10)
  }
  for(let j=0;j<4;j++)rivet([s*(.171+j*.032),.062+j*.02,.184-j*.026],.011,edge)
 }
 let q=[0,-.036,.236];
 jewel(q,I,lord?.063:.039,light);
 if(lord){
  loop3(q,X,U,.085,.106,.007,edge,18);
  for(let i=0;i<12;i++){let a=i*T/12;
   let r=[cos(a),sin(a),0];line3([add(q,r,.061),add(q,r,.091),add(q,r,.126+.026*(i%3===0))],[.007,.013,.0002],edge,18,8)
  }
 }
 collar([0,.163,0],U,.17,.042,edge);
 for(let j=0;j<13;j++){
  let a=j*T/13,h=.32+.185*abs(cos(a))+.07*sin(j*31);
  let sheet=[];
  for(let t of [0,.33,.81,1])sheet.push([-.256,-.12,0,.14,.256].map(f=>{
   let r=.201+.116*t+.017*cos(f*14+j);return [r*sin(a+f),-.432-h*t-.062*t*cos(f*9),r*cos(a+f)]}));
  skinMesh(sheet,mul(cloth,.69+.26*(j%3)),19,false);line3(sheet.map(row=>row[0]),.006,edge,18,6,.261)
 }
}
function helm(style,lord,role){
 const [plate,edge,lit]=palette(style),holy=style>=4&&style<7;
 shell([[-.162,.049,.069],[-.117,.104,.108],[-.046,.132,.132],[.049,.151,.147],[.132,.107,.119],[.177,.052,.07],[.193,.002,.002]],plate,17,24,.86);
 ellipsoid([0,-.019,.081],.133,.149,.097,ebony,19);
 for(let s of sides){
  let q=[s*.142,-.023,.012];
  ellipsoid(q,.023,.081,.078,edge,18);
  line3([[s*.121,.012,.132],[s*.076,-.012,.17],[s*.018,-.024,.182]],[.004,.014,.009],lit,3,12);
  line3([[s*.18,.099,.031],[s*.121,.039,.13],[s*.061,.019,.174],[0,.006,.204]],[.001,.036,.026,.011],edge,18,14);
  line3([[s*.128,-.036,.11],[s*.09,-.054,.16],[s*.041,-.132,.181],[s*.017,-.194,.154]],[.028,.043,.025,.001],plate,17,14);
  for(let i=0;i<3;i++)line3([[s*(.012+.019*i),-.056,.189-.009*i],[s*(.014+.013*i),-.112,.183-.01*i],[s*(.012+.008*i),-.169,.16-.01*i]],[.008,.009,.002],edge,18,8);
  if(!holy){
   let path=style===1?[[.091,.104,0],[.237,.148,-.039],[.337,.031,.004],[.341,-.121,.151],[.255,-.117,.226],[.248,-.02,.206]]:
    [[.074,.105,.021],[.204,.154,-.037],[.259,.286,-.078],[.227,.41,-.111],[.137,.517,-.038]];
   if(style===2)path=[[.091,.086,0],[.17,.22,-.049],[.209,.367,-.036],[.167,.568,.063]];
   let h=lord?1:.683;
   path=path.map(([x,y,z])=>[s*x,.083+(y-.083)*h,z]);
   line3(path,path.map((_,i)=>.077*pow(1-i/(path.length-1),.82)+.0002),style===3?blued:vellum,22,19,1,6);
   for(let i=1;i<4;i++)collar(lerp(path[0],path[1],i*.2),sub(path[1],path[0]),.08-.003*i,.011,edge);
   if(style===2)for(let i=0;i<3;i++){let a=path[i+1];line3([a,at(a,.077*s,.058,.04),at(a,.136*s,.174,-.027)],[.023,.014,.0001],edge,18)}
  }else{
   for(let i=0;i<4;i++)line3([[.101*s,-.004,0],[.181*s,.123,-.036*i],[s*(.258+i*.034),.313-i*.041,-.047*i]],[.035,.029,.0001],edge,18,11)
  }
 }
 line3([[0,.193,-.041],[0,.158,.114],[0,.045,.179],[0,-.057,.203],[0,-.179,.19]],[.032,.036,.028,.017,.001],edge,18,14);
 jewel([0,.09,.17],I,.019,lit);
 if(lord&&style!==2){
  for(let j=-3;j<=3;j++){
   let h=(style===3||style===6?.39:.244)-abs(j)*.053;
   line3([[j*.036,.078,.127-.01*abs(j)],[j*.058,.152,.11],[j*.073,.103+h,.122]],[.026,.017,.0002],edge,18,12)
  }
 }
 if(holy){
  for(let j=0;j<(lord?2:1);j++)loop3([0,.094,-.201],X,U,.326+j*.056,.326+j*.056,j?.007:.013,j?lit:edge,j?3:18,50);
  if(lord)for(let j=0;j<24;j++){
   let a=T*j/24,x=[cos(a),sin(a),0],c=[0,.094,-.2];tube(add(c,x,.362),add(c,x,.42+(j%3?0:.159)),.014,.0004,edge,18,9,1,1)
  }
 }
}

function warTool(style,lord,ranged){
 let [plate,edge,lit]=palette(style);
 barrel(O,U,[[-.341,.008],[-.31,.04],[-.293,.031],[.526,.03],[.561,.047],[.604,.032]],plate,17,18);
 for(let h of [-.314,-.172,-.097,.117,.154,.386,.528,.561])collar([0,h,0],U,.044,.022,edge);
 if(lord&&style===1){
  for(let s of sides){
   barrel([0,.71,0],[s,0,0],[[0,.158],[.212,.166],[.255,.212],[.294,.218],[.318,.196],[.336,.19],[.337,.001]],plate,17,16,1,.56);
   for(let x of [.133,.182,.263])collar([x*s,.71,0],X,x>.24?.224:.193,.021,x===.182?lit:edge,x===.182?3:18,16)
  }
  jewel([0,.71,.179],I,.077,lit)
 }else if(lord&&style===0){
  let points=[[0,.485,0],[.02,.821,0],[.21,.939,.018],[.393,.826,.036],[.371,.636,.06],[.274,.533,.09]];
  line3(points,[.064,.085,.087,.068,.047,.001],steel,17,20,1,6);
  line3(points.map(p=>at(p,0,0,.051)),.014,edge,18,10,.16);
  for(let j=0;j<6;j++)loop3([0,-.341-j*.101,.023*sin(j)],j%2?X:Z,U,.037,.066,.013,edge,18,20)
 }else if(ranged||style===2||style===6){
  for(let s of sides)line3([[0,.422,0],[.133*s,.63,0],[.163*s,.793,0],[.077*s,1.093,0]],[.044,.037,.026,.0001],edge,18,13);
  jewel([0,.714,0],I,.084,lit);
  loop3([0,.714,0],X,U,.219,.219,.008,edge,18,32)
 }else{
  shell([[.51,.077,.052],[.621,.096,.054],[.834,.061,.038],[1.313,.0001,.001]],plate,17,8);
  for(let s of sides){
   line3([[0,.514,0],[.137*s,.529,0],[.236*s,.691,0]],[.034,.026,.001],edge,18,10);
   line3([[.084*s,.626,0],[.061*s,.834,0],[0,1.31,0]],[.007,.004,.0001],lit,3,7,1,1)
  }
 }
}
function monster(e){
 let {k,boss,holy}=e,style=e.exile?8:boss?level:holy?4:7;
 let [plate,edge,lite,cloth]=palette(style),id=style+'-'+Number(boss);
 let t=e.phase,h=eased(e.arrive||0),die=e.dying||0,p=at(e.p,0,(holy?4.23:0)*k*h-.22*die);
 const firstPart=partBatch.length,entrySign=e.p[2]>0?-1:1;
 if(!boss&&e.rise>0)p[1]+=eased(e.rise)*(holy?5.2:-2.3);if(!holy&&h>0)p[2]-=3.41*entrySign*h;
 let attack=e.cast,info=attack||e.lastCast;
 let timeLeft=attack?attack.left:e.wind,wind=attack?eased(1-timeLeft/attack.time):e.wind>0?eased(1-e.wind/e.tell):0;
 let strike=e.slash>0?eased(e.slash/(boss?.43:.25)):timeLeft>0?eased(1-timeLeft/(boss?.207:.155)):0;
 wind*=1-strike;
 let recovery=e.recover>0?sin(PI*cl(e.recover/(e.recovery||1))):0;
 let b=axes(e.yaw,0),step=sin(t)*e.move;
 const type=info?.type,pulse=boss&&e.breakTime>0?sin(PI*cl(e.breakTime/.96)):0;
 const slam=boss&&['wave','sundering','rain'].includes(type),rush=boss&&['lance','rush'].includes(type),hook=boss&&type==='hook',cleave=boss&&type==='slash';
 let leap=slam&&attack?sin(PI*cl((1-attack.left/attack.time-.28)/.72)):0;
 let action=cl(wind+strike),crush=slam?strike:0,drive=e.travel?sin(PI*e.travel.t/e.travel.duration):0;
 if(boss){p=add(p,b[2],k*(.27*strike-(rush?.25:.115)*wind));p[1]+=k*(leap*(holy||style===3?1.26:.51)+pulse*.1-.08*drive);if(e.fury)step*=1.31}
 if(e.rise>0)step=0;
 let torso=add(p,U,(1.384+.024*sin(clock*2.5+t)+.031*abs(step)-.071*wind-.117*recovery-.196*crush-.123*drive-.19*pulse-.11*rush*wind)*k);
 let hinge=compose(b,turn(-.14*step-.471*wind+.129+.074*sin(clock*1.6+e.sub)+.52*strike,.084*wind-.173*strike+.861*e.hit-.24*recovery+1.64*die,-.222*die));
 if(!boss&&!e.exile&&e.flinch!==undefined){
  let h=e.flinch,st=e.buckle,tw=e.twist||1;
  let recoil=cl(h*3.4),sink=eased(st/.32);
  let lurch=e.charge?sin(PI*cl(e.charge.t/e.charge.duration)):0;
  torso=add(torso,b[2],k*(-.23*recoil+.18*sink+.25*lurch));torso[1]-=k*(.20*sink+.085*lurch);
  hinge=compose(hinge,turn(tw*(.38*recoil-.17*sink),.35*recoil-.54*sink-.41*lurch,tw*(-.19*recoil+.13*sink)));
  recovery=max(recovery,sink)
 }
 if(boss)hinge=compose(hinge,turn((cleave?1.17:hook?.56:.16)*(strike-wind),.57*pulse+.39*leap-.62*crush-.57*drive-.24*rush*wind,cleave?-.37*wind+.3*strike:.19*hook*wind-.21*drive));
 torso=add(torso,b[2],(.13*strike-.148*wind-.094*e.hit-.7*die)*k);
 let M=(x,y,z)=>point(torso,hinge,x*k,y*k,z*k);
 if(die<.75)legPair(p,b,k,t,e.move,style);
 let scale=style===1?[1.21*k,k,k*1.21]:style===2?[k*.816,k,k*.92]:k;
 piece('body'+id,torso,hinge,scale,()=>breastplate(style,boss));
 if(boss)regalia(style,torso,hinge,k,clock,e);
 let head=M(0,.369,.054);
 piece('head'+id,head,compose(hinge,turn(.231*wind,-.164-(e.bow||0)+.065*wind-.21*recovery+.255*h,.171*e.hit)),k,()=>helm(style,boss,e.sub));
 if(!e.exile&&(holy||style===3))pinions(M(0,.08,-.113),hinge,k*(boss?1.08:.73),style,clock*2.56+e.sub+.88*action,pulse+.68*wind+leap-.67*drive);
 let lift=info&&['fan','rain','roots','bind','cross'].includes(info.type);
 for(let s of sides){
  let main=s===1,w=main||lift?wind:wind*.36;
  let shoulder=M(s*(style===1?.395:style===2?.277:.336),.041,0);
  let el=M(s*(.448+.108*w-.073*strike),-.262+.501*w+.159*strike,-.121+step*s*.16-.111*w);
  let hand=M(s*(.472+.038*w-.347*strike),-.443+.913*w+.362*strike+.106*recovery+(main?.135:0)+.041*sin(clock*2.5+s),.226+step*s*.11+.49*strike+(lift?.189:0)*w);
  if(boss){
   let sweep=M(s*(.56-.38*strike),.13+.49*wind-.16*strike,-.25*wind+.76*strike);
   if(cleave)hand=lerp(hand,sweep,action);
   if(slam)hand=lerp(hand,M(.28*s,.89*wind-.56*strike,.22+.34*strike),action);
   if(rush)hand=lerp(hand,M(.32*s,.03-.16*wind,main?.24+.56*drive:-.62*drive),cl(action+drive));
   if(hook&&main)hand=lerp(hand,M(.45+.37*wind-.41*strike,.26*wind,.86*strike-.32*wind),action);
   if(lift)hand=lerp(hand,M(.78*s,.43*wind,.53*strike),action*.67);
   hand=lerp(hand,M(.99*s,.29,.06),pulse)
  }
  if(e.guard)hand=lerp(hand,M(s*.14,main?.11:-.12,.447),e.guard);
  // Two-link elbow solve keeps a bent arm through wind-up and release.
  let delta=sub(hand,shoulder),reach=cl(len(delta)/k,.178,.755),axis=norm(delta);
  hand=add(shoulder,axis,reach*k);
  let pole=sub(el,shoulder);pole=norm(add(pole,axis,-dot(axis,pole)));
  el=add(lerp(shoulder,hand,.5),pole,k*sqrt(max(.001,.382**2-(reach*.5)**2)));
  if(!main&&boss&&style===5&&h>.01)hand=M(0,-.07,.27);
  let joint=(id,a,d,build)=>piece(id+style,a,rising(sub(d,a),hinge[2]),[k,len(sub(a,d)),k],build);
  joint('upper',el,shoulder,()=>{
   shell([[-.146,.077,.089],[.159,.095,.097],[.53,.124,.123],[.817,.126,.135],[1,.114,.121]],hide,19,16);
   for(let j=0;j<3;j++)shell([[.14+j*.21,.097+j*.011,.111+j*.009],[.191+j*.21,.112+j*.007,.116+j*.011],[.27+j*.21,.11+j*.01,.125+j*.01]],plate,17,14)
  });
  joint('bracer',hand,el,()=>{
   shell([[.056,.061,.054],[.179,.083,.089],[.324,.078,.081],[.814,.118,.122],[1,.105,.099],[1.127,.058,.057]],plate,17,16,.78);
   for(let j of [.17,.263,.806,.941])shell([[j,.075+j*.059,.081+j*.05],[j+.054,.073+j*.059,.079+j*.05]],edge,18,16)
  });
  piece('shoulder'+id,shoulder,hinge,[k*s,k,k],()=>{
   let r=boss?.209:.163;
   ellipsoid(O,r,r*.92,r*.96,plate,17,I,18);
   for(let i=0;i<3;i++)shell([[-.091+i*.039,r+.006,r],[-.08+i*.039,r+.014,r+.012],[-.062+i*.039,r+.008,r+.004]],i===1?blued:edge,18,18);
   for(let i=0;i<(boss?4:2);i++){
    let z=.109-i*.063;
    line3([[.079,.097,z],[.135,.184,z],[.203+i*.036,.341-i*.048,z-.084]],[.061,.032,.0005],edge,18,11);
    rivet([.136,.04,z+.063],.013,edge)
   }
  });
  let weaponAxis=compose(hinge,turn(.31*s-.46*strike,-.43+.95*w-1.41*strike,-s*.19+strike*.67));
  if(e.guard)weaponAxis=compose(weaponAxis,turn(-.42*e.guard,.49*e.guard,.37*e.guard));
  if(boss)weaponAxis=compose(weaponAxis,turn(.39*cleave*strike,.67*leap-.59*drive-.95*crush,(main?1:-1)*(.68*pulse+.45*wind)));
  piece('fist'+style,hand,weaponAxis,k,()=>{
   ellipsoid(O,.087,.099,.086,ebony,19);
   for(let i=0;i<4;i++)ellipsoid([-.013,.064-i*.041,.059],.072,.026,.034,plate,17,I,10);
   line3([[-.059,.041,-.023],[-.066,.028,.039],[-.021,.016,.083]],.023,edge,18,9,.64)
  });
  if(!main&&!boss)hunterMark(e,hand,hinge,k);
  if(main)piece('tool'+id+e.ranged,hand,weaponAxis,k,()=>warTool(style,boss,e.ranged));
  if(w>.2&&boss)rivet(add(hand,weaponAxis[1],.581*k),.104*k*w,lite,3)
 }
 if(boss&&e.breakTime>0){let r=(1-e.breakTime/.96)*3.7;hoop(at(e.p,0,.08),X,Z,r,r,.044,lite,3,42)}
 if(boss&&e.fury)loop3(at(head,0,.32*k),X,Z,.349*k,.349*k,.009,lite,3,36);
 if(!holy&&h>0)for(let j=firstPart;j<partBatch.length;j++){
  partBatch[j].mat[3]=e.p[2]-entrySign*1.52;
  partBatch[j].mat[7]=entrySign
 }
 if(h<.5)blobs.push([...p,2.32/(k*k)])
}


// Every strike is resolved at the contact frame. A miss is possible while the
// weapon is in flight. The retreating chain retains its original contact point.
function landStrike(job){
 const {weapon,alt,power}=job;
 if(weapon!==gun||mode!=='play'||forge)return;
 let hits=targetFoe(weapon===0?5.65:4.88,weapon===4?(bladeBeat===3?1.46:.94):alt?.71:.374,true);
 if(hits.length)lash=hits[0].q;
 if(weapon===4){
  const slam=bladeBeat===3;
  if(slam||hits.length){
   let q=hits.length?hits[0].q:traceEnd(cam.eye,point(cam.eye,cam.b,0,-1.56,2.47));
   shake=slam?.298:.174;player.kick=slam?.248:.114;
   lightAt(q,slam?13:6,slam?[1,.22,.038]:[.33,.57,1],.113);
   burst(q,slam?lumen:ice,slam?45:19,4,.28);freeze=max(freeze,slam?.095:.061)
  }
 }
 if(weapon===0&&unlocked(1)&&alt&&(!hits.length||hits[0].e.hp>hits[0].e.max*.46))pull(true);
 for(let {e,q} of hits.slice(0,alt||weapon===4?6:1)){
  if(!e.alive)continue;
  let execute=e.hp/e.max<(e.boss?.145:weapon===0?.46:.27)&&(!e.boss||e.fury);
  let mortal=execute||!e.boss&&e.hp<=(weapon?126:54)*power*(overdrive?2:1);
  if(!weapon&&mortal&&!finishHook){finishHook={p:at(e.p,0,1.63*e.k),target:e,age:0,holy:e.holy};player.inv=max(player.inv,.47);player.attack=.61;lash=finishHook.p}
  wound(e,execute?3000:(weapon?126:54)*power,q,weapon?(bladeBeat===3?13:6):alt?8:2.7,execute?'finish':weapon?(bladeBeat===3?'slam':'blade'):'hook');freeze=max(freeze,.036);
  if(execute&&!e.alive)finisherReward(e,q);
 }
}
let entry=null,fallen=[],marks=[],duelHP=0,castLock=0,warning='',phaseBanner=0;
function resetDuel(){entry=null;fallen=[];marks=[];duelHP=castLock=phaseBanner=0;warning=''}
const moveBook={
 hook:['Jailer’s hook','Sidestep the chain',1.27,1.38],
 slash:['Cleave','Dodge past the blade',.92,1.06],
 wave:['Ground rupture','Jump the wave',1.36,1.45],
 fan:['Marrow volley','Move between the bolts',1.08,1.14],
 rain:['Molten iron','Leave the circles',1.47,1.38],
 roots:['Thorn bloom','Leave the roots',1.38,1.23],
 rush:['Ember dash','Step out of the lane',1.07,1.34],
 cross:['Verdict','Move diagonally',1.46,1.55],
 bind:['Spear of light','Leave the beam',1.18,1.17],
 sundering:['Wingfall','Jump the wave',1.38,1.4],
 lance:['Dawn charge','Dodge sideways',1.16,1.4]
};
const patterns=[
 [['hook','slash','wave'],['rush','hook','wave','slash']],
 [['rain','wave','slash'],['sundering','rain','fan','wave']],
 [['roots','rush','fan'],['bind','roots','rush','rain']],
 [['sundering','rush','slash'],['cross','sundering','rush','fan']],
 [['bind','fan','lance'],['rain','lance','cross','bind']],
 [['lance','slash','bind'],['sundering','lance','fan','slash','cross']],
 [['cross','bind','fan'],['lance','rain','cross','sundering','bind']]
];
// Paired attacks keep their own aim lock and full windup. Recovery after
// the second strike is the player's opening to retaliate.
const counters=[['hook','wave'],['rain','wave'],['roots','rush'],['rush','sundering'],['bind','lance'],['lance','slash'],['cross','fan']];
function callLord(){
 // Reserve the far gate. Recheck all arrival points against the arena and
 // the player's position immediately before opening it.
 stage=1;bolts=[];waves=[];waitBoss=1.26;
 let z=player.p[2]<-5.68?12.2:-13.4;
 const multi=level===4||level===6;
 let points=multi?[ground(-2.04,z),ground(0,z+(z>0?-1.8:1.8)),ground(2.04,z)]:[ground(0,z)];
 entry={points,z,age:0,opening:true,shown:false};
 let light=at(points[multi?1:0],0,1.4);lightAt(light,16,high?[.64,.81,1]:[1,.185,.024],.52);
 shake=.104;beginFilm('lord');
}
function bossWave(){
 stage=2;duelHP=0;entry.opening=false;
 entry.points.forEach((p,i)=>{
  let multi=entry.points.length>1;
  spawn(p[0],p[2],true,multi&&i!==1,i);
  let e=foes[foes.length-1];duelHP+=e.max;
  e.arrive=1;e.delayed=multi?abs(i-1)*.57+i*.126:0;e.cool=multi?.8+i*.36:.93;
  e.yaw=e.holy?atan2(player.p[0]-p[0],p[2]-player.p[2]):p[2]>0?0:PI;
  e.enterTime=e.holy?1.66:2.14;e.round=multi?i:0;
  burst(add(e.p,U,.156),high?lumen:hot,31,2.8)
 });
 shake=.19;
}
function duelTick(dt){
 castLock=max(0,castLock-dt);phaseBanner=max(0,phaseBanner-dt);
 for(let e of fallen){e.age+=dt;e.dying=eased(e.age/(e.boss?1.04:.61))}
 fallen=fallen.filter(e=>e.dying<1);
 marks=marks.filter(m=>(m.life-=dt)>0);
 if(!entry)return;
 entry.age+=dt;
 if(stage===1){
  waitBoss-=dt;
  if(waitBoss<=0){
   if(entry.points.some(q=>dist(q,player.p)<3.65)){callLord();return}
   bossWave()
  }
 }else if(stage!==2)entry=null
}
function towards(a,b){return norm(flat(sub(b,a)))}
function bearingTo(q){
 let d=towards(player.p,q),f=axes(player.yaw,0);
 if(dot(f[2],d)>.42)return '';
 return dot(f[0],d)>0?'Turn right  ›':'‹  Turn left'
}
function castMove(e,type){
 const [, ,baseTime,rec]=moveBook[type],time=baseTime*(e.fury?.88:1)*(1.033-.031*level)*(e.lastGod?.84:1);
 const p=ground(player.p[0],player.p[2]),v=towards(e.p,p),x=cross(v,U);
 const start=[...e.p],d=dist(start,p);
 let range=type==='slash'?2.21*e.k+.42:min(21,d+(type==='hook'?3.2:1.94));
 let width=type==='hook'?.58:type==='bind'?.83:1.036;
 if(type==='lance'||type==='rush')range=min(range,11.2);
 if(type==='bind'||type==='hook'||type==='rush'||type==='lance'){
  for(let j=.38;j<range;j+=.213){
   let test=add(start,v,j);
   let b=resolve([...test],type==='rush'||type==='lance'?bodyRadius(e):.125);
   if(dist(test,b)>.03){range=j-.225;break}
  }
 }
 let end=add(start,v,range);end[1]=floorY(end[2],end[0]);
 const zones=[];
 let r=type==='rain'?1.76:1.45;
 if(type==='roots'||type==='rain'){
  zones.push(p);
  for(let s of sides)zones.push(add(add(p,x,s*(r*1.91)),v,1.12));
  if(e.fury)zones.push(add(p,v,-2.95))
 }
 e.yaw=atan2(v[0],-v[2]);
 e.cast={start,end,v,x,target:p,width,range,zones,r,type,left:time,time,rec:rec*(1.04-.046*level)*(e.lastGod?.71:1),d,holy:e.holy,count:e.fury?3:2};
 e.round++;announceCast(e);e.wind=0;e.move=0;e.vel=O;
 castLock=time+.51-level*.056;let q=add(center(e),U,.34);
 burst(q,e.holy?lumen:hot,9,1.1,.54);warnUntil=ctx?ctx.currentTime+time:0
}
function finishCast(e){
 let c=e.cast,{type,start,end,v,x,target,width,range,zones,r}=c;
 resolveCast(e,type,target);e.lastCast=c;e.cast=null;e.recovery=e.recover=c.rec;e.cool=c.rec+(e.lastGod?.134:.51-level*.043);e.slash=.43;
 let p=player.p,o=center(e),delta=flat(sub(p,start)),d=len(delta);
 let valid=clear(o,add(p,U,1.2)),lane=dot(delta,v)>=-.07&&dot(delta,v)<=range+.14&&abs(dot(delta,x))<width;
 let light=e.holy?frost:hot;
 marks.push({...c,life:.37});
 if(type==='slash'){
  sound('blade',e);if(valid&&d<range&&dot(norm(delta),v)>.392&&abs(p[1]-start[1])<1.46)hurtPlayer(23,start)
 }else if(type==='hook'||type==='bind'){
  if(valid&&lane){
   let blocked=player.inv>0;hurtPlayer(type==='bind'?23:15,start);
   if(!blocked&&type==='hook')player.vel=mul(v,-min(39,d*5))
  }
  burst(add(end,U,.88),light,24,2.7);if(type==='hook')sound('chain',e,1.14,'boss')
 }else if(type==='fan'){
  let vector=norm(sub(add(target,U,1.09),o)),count=e.fury?3:2;
  for(let i=-count;i<=count;i++){
   let aim=norm(add(vector,x,i*.225));
   bolts.push({owner:e,p:o,v:mul(aim,(e.fury?9.4:8.17)+level*.47),life:4,damage:e.lastGod?21:16})
  }
  
 }else if(type==='wave'||type==='sundering'){
  waves.push({p:start,r:.26,max:type==='sundering'?16:13,hit:false});
  shake=.128;burst(start,light,42,4)
 }else if(type==='rush'||type==='lance'){
  e.travel={...c,t:0,hit:false,duration:.29+range*.016}
 }else if(type==='rain'||type==='roots'||type==='cross'){
  if(type==='cross'){
   if(abs(p[0]-target[0])<.804||abs(p[2]-target[2])<.804)hurtPlayer(24,start)
  }else for(let q of zones){
   if(dist(q,p)<r)hurtPlayer(type==='rain'?23:17,start);
   burst(ground(q[0],q[2]),light,39,3.25,.72)
  }
  lightAt(add(target,U,.82),12,e.holy?[.79,.83,1]:[1,.227,.052],.32);
 }
}
function lordStep(e,dt){
 e.hit=max(0,e.hit-dt);e.slash=max(0,e.slash-dt);
 if(e.delayed>0){e.delayed-=dt;return}
 if(e.arrive>0){
  e.arrive=max(0,e.arrive-dt/e.enterTime);
  if(!e.holy){e.move=sin(e.arrive*PI);e.phase=3.7*PI*(1-eased(e.arrive))}
  if(!e.arrive){burst(e.p,e.holy?lumen:hot,39,4);shake=.118}
  return
 }
 e.cool-=dt;e.recover=max(0,e.recover-dt);
 let p=player.p,d=dist(e.p,p),direct=towards(e.p,p);
 if(e.travel){
  let c=e.travel;c.t+=dt;
  let old=e.p,q=lerp(c.start,c.end,eased(c.t/c.duration));q[1]=floorY(q[2]);
  e.p=walkTo(old,q,bodyRadius(e));e.p[1]=walkingFloor(e.p,bodyRadius(e));
  if(!c.hit&&dist(e.p,p)<c.width+.21&&abs(p[1]-e.p[1])<1.55){c.hit=true;hurtPlayer(22,old)}
  burst(center(e),e.holy?lumen:hot,2,1.6,.17);
  if(c.t>=c.duration)e.travel=null;return
 }
 if(e.cast){
  e.cast.left-=dt;if(e.cast.left<=0)finishCast(e);return
 }
 if(e.phaseDue&&!e.fury){
  if(stage===2&&!challenge&&!foes.some(q=>q.fury)){sortie(true,true);popup('The guard returns',1.55)}
  e.phaseDue=false;e.fury=true;bossVoice(e,'change');e.round=0;e.follow=null;e.recover=0;e.breakTime=.96;e.cool=1.32;phaseBanner=1.29;
  burst(center(e),e.holy?lumen:hot,48,3.6);
 }
 if(e.breakTime>0){e.breakTime-=dt;return}
 if(e.recover>0){e.move*=exp(-12*dt);return}
 let targetYaw=atan2(direct[0],-direct[2]),turnBy=targetYaw-e.yaw;
 e.yaw+=cl(atan2(sin(turnBy),cos(turnBy)),-dt*3.85,dt*3.85);
 const ahead=dir(e.yaw),visible=clear(center(e),add(p,U,1.2)),canSee=!bearingTo(e.p);
 if(visible&&canSee)e.noticed=true;
 let plan=e.lastGod?['lance','fan','cross','sundering','bind','rush']:patterns[level][+e.fury],type=e.follow||plan[e.round%plan.length];
 if(type==='slash'&&d>e.k*2.2)type=d>10?'fan':level===0?'hook':level===1?'rain':level===5?'lance':'rush';
 if(type==='hook'&&d<2.76)type='slash';
 if((type==='rush'||type==='lance')&&d<2.85)type='slash';
 if((type==='wave'||type==='sundering')&&d>9.7)type='fan';
 const ready=e.noticed&&visible&&dot(ahead,direct)>.95&&e.cool<=0&&castLock<=0&&d<15.4;
 if(ready){
  const next=e.follow;
  castMove(e,type);
  if(next){e.round--;e.follow=null;e.cast.rec+=.27}
  else if((e.fury||e.lastGod)&&type===counters[level][0]){
   e.follow=counters[level][1];e.cast.rec=max(.4,e.cast.rec*.46)
  }
  return
 }
 // Walk into the encounter before attacking. The three-member groups take turns.
 let prefer=e.ranged?8.5:level===1||level===2?4.7:e.k*1.7;
 let move=mul(direct,cl((d-prefer)*.71,-.64,1));
 if(d<prefer+2.26&&d>1.63)move=add(move,cross(direct,U),.39*((e.round+e.sub)%2?1:-1));
 if(e.ranged){
  const lane=e.sub===0?-1:1;
  if(abs(e.p[0])<2.77&&visible)move=add(move,X,lane*.68)
 }
 if(!visible||!passage(e.p,p,.51)&&d>prefer+.61)move=pursuit(e,p);
 for(let j of foes)if(j!==e){
  let l=dist(e.p,j.p);if(l<2.56)move=add(move,towards(j.p,e.p),1.35*(2.56-l))
 }
 let next=walkTo(e.p,add(e.p,move,dt*((e.fury?3.23:2.52)+level*.215)),bodyRadius(e));
 next[1]=walkingFloor(next,bodyRadius(e));e.move=mix(e.move,cl(dist(e.p,next)*.412/dt),cl(dt*10));
 e.phase+=e.move*dt*6.14;e.p=next
}


// All targeting graphics use the stored, committed attack geometry. Markings
// follow individual stair treads rather than cutting through the bridge.
function trail(a,b,color,r=.018,y=.103){
 let n=level===4?Math.ceil(dist(a,b)*3.6)+1:1;
 const floorMark=t=>{let p=lerp(a,b,t);p[1]=floorY(p[2],p[0])+y;return p};
 let last=floorMark(0);
 for(let i=1;i<=n;i++){let next=floorMark(i/n);rod(last,next,r,color,3,5);last=next}
}
function groundArc(p,r,a,extent,c,w=.019){
 let last=null,n=Math.ceil(44*extent/T);
 for(let j=0;j<=n;j++){
  let q=add(p,dir(a+extent*j/n),r);
  if(last)trail(last,q,c,w);last=q
 }
}
function showWindup(c,spent=false){
 let {start,end,type,v,x,width,target,range,r,zones}=c;
 let progress=spent?1:cl(1-c.left/c.time),fade=spent?c.life/.37:1;
 let col=mul(c.holy?frost:hot,fade*(.47+progress*.88+.09*sin(clock*14))),dim=mul(col,.32);
 let y=atan2(v[0],-v[2]);
 if(type==='rain'||type==='roots'){
  for(let q of zones){
   groundArc(q,r,0,T,col,.024);groundArc(q,max(.06,r*progress),0,T,dim);
   for(let i=0;i<9;i++){
    let d=add(q,dir(i*T/9),r*.74);
    let top=ground(d[0],d[2]);
    if(spent){
     let peak=at(top,.21*sin(i),.19+(1.69+.55*sin(i))*fade,.11*cos(i));
     tube(top,peak,.136,.004,type==='roots'?ox:col,type==='roots'?19:3,9,1,1);
     rod(top,at(peak,.044),.022,col,3,6)
    }else {
     let h=.88+progress*.62+.11*sin(i*3.45+clock*4.87);
     if(type==='roots'){
      line3([top,at(top,.142*sin(i),h*.43,.113),at(top,-.053,h*.84,.066),at(top,.085,h,0)],[.045,.024,.01,.001],dim,3,6,1,2)
     }else{
      for(let j=0;j<5;j++){
       let t=(clock*.883+j*.2+i*.322)%1,q=at(top,.117*sin(4*t+i),t*h*1.14,.082*cos(t*7+i));
       tube(q,add(q,U,t*.135),.011*(1.-t*.78),.001,col,3,5)
      }
     }
    }
   }
  }
 }else if(type==='cross'){
  for(let a of [X,Z])for(let s of sides){
   let q=add(target,a===X?Z:X,s*.804);
   trail(add(q,a,-26),add(q,a,26),col,spent?.194:.028,spent?.59:.123)
  }
 }else if(type==='fan'){
  for(let n=-c.count;n<=c.count;n++){
   let v1=norm(add(v,x,n*.225));trail(add(start,v1,1.16),add(start,v1,min(c.d+1.7,12)),dim,.016)
  }
 }else if(type==='wave'||type==='sundering'){
  if(!spent)for(let radius of [1.42,2,2.55])groundArc(start,radius*(1.22-progress*.62),0,T,col,.028)
 }else if(type==='slash'){
  groundArc(start,range,y-1.168,2.336,col,.027);
  for(let s of sides)trail(start,add(start,dir(y+s*1.168),range),dim);
  if(spent)wireArc(add(start,U,1.15),v,x,range*.89,-1.12,1.12,.038,col,3)
 }else{
  for(let s of sides)trail(add(start,x,s*width),add(end,x,s*width),col,.027);
  trail(start,lerp(start,end,progress),dim,.048);
  if(!spent){
   for(let i=1;i<range;i+=1.17){
    let p=add(start,v,i);
    for(let s of sides){
     let q=add(p,x,s*width);
     trail(q,add(add(q,v,.236),x,-.16*s),col,.018);
     trail(q,add(add(q,v,-.236),x,-.16*s),dim,.011)
    }
   }
  }
  if(spent){
   if(type==='hook')fetter(add(start,U,1.69),add(lerp(start,end,min(1,fade*1.92)),U,1.05),.14,1.7);
   else if(type==='bind')rod(add(start,U,1.45),add(end,U,.91),.114*fade,col,3,12)
  }
 }
}
function encounterVFX(){
 hunterSigns();
 if(entry&&stage<=2&&entry.age<5.14){
  let w=eased(entry.age/.88)*(1-eased((entry.age-4.03)/1.11)),divine=level>=4,bright=divine?frost:hot;
  for(let p of entry.points){
   let q=at(p,0,.11,divine?0:p[2]>0?1.52:-1.52),r=(divine?1.43:2.19)*w;
   for(let i=0;i<2;i++)loop3(q,X,Z,r-i*r*.159,r-i*r*.159,.026,bright,3,47,6);
   for(let j=0;j<18;j++){
    let a=T*j/18+entry.age*.49,c=add(q,dir(a),r);
    rod(c,add(c,U,w*(.46+.37*sin(clock*3+j*1.53))),.019,bright,3);
    let k=add(q,dir(a),r*.652);rod(k,c,.011,bright,3)
   }
   if(divine){let n=at(q,0,5.7*w);loop3(n,X,Z,r,r,.037,lumen,3,40)}
   else if(w>.1){
    let mid=at(q,0,1.92*w);
    for(let side of sides){
     wireArc(mid,X,U,r,entry.age+side*1.57,entry.age+side*1.57+2.62,.035,bright,3);
     wireArc(mid,X,U,r*1.056,-entry.age+side*1.57,-entry.age+side*1.57+2.81,.015,lumen,3)
    }
    for(let i=0;i<32;i++){
     let a=i*T/32+entry.age*.367,u=[cos(a),sin(a),0];
     rod(add(mid,u,r*.973),add(mid,u,r*(i%4?.933:.856)),.017,lumen,3,6)
    }
   }
  }
 }
 for(let e of foes)if(e.cast)showWindup(e.cast);
 for(let m of marks)showWindup(m,true)
}
function duelLabel(){
 if(stage===1&&entry)return bearingTo(entry.points[0])||'The seal opens';
 if(stage!==2)return '';
 let cast=foes.find(e=>e.cast),open=foes.find(e=>e.boss&&e.recover>.16&&!e.travel);
 if(cast){
  let [title,hint]=moveBook[cast.cast.type];
  let facing=bearingTo(cast.p);return title+'  ·  '+hint+(facing?'  '+facing:'')
 }
 if(phaseBanner>0)return 'Second phase';
 if(foes.every(e=>e.arrive>0))return bearingTo(foes[0].p)||'Approaching';
 if(open)return 'Exposed  ·  Strike now';
 let q=foes[0];return q?bearingTo(q.p):''
}


// Silhouette pieces belong to the torso space so they follow the attack pose.
function regalia(style,p,b,k,t,e){
 let [plate,edge,accent,cloth]=palette(style);
 for(let sign of sides){
  let q=point(p,b,.198*sign*k,.112*k,-.082*k);
  let a=compose(b,turn(0,.081*sin(2*t+sign),-.061*sign*sin(t*2.44+sign)));
  if(style===0){
   piece('chains',q,a,[sign*k,k,k],()=>{
    for(let j=0;j<13;j++){
     let t=j/12,v=sin(t*PI);
     loop3([.281*v,-.816*t,.088+.067*v],j%2?X:Z,U,.035,.051,.0126,j%3===0?edge:steel,17,19,8)
    }
    loop3([0,-.959,.073],X,U,.081,.115,.022,gunmetal,17);
    jewel([0,-.831,.125],I,.025,hot)
   })
  }else if(style===1){
   piece('kiln',q,b,[sign*k,k,k],()=>{
    for(let j=0;j<3;j++){
     let h=.548-.114*j,p=[.119+.126*j,-.31,-.103];
     barrel(p,U,[[0,.083],[h-.1,.086],[h,.104],[h+.016,.104],[h+.033,.084],[h+.023,.001]],gunmetal,17,16);
     for(let i=0;i<3;i++)collar(at(p,0,h-.043*i,0),U,.104,.016,i===0?inlay:hot,i===0?18:3);
     for(let i=0;i<3;i++)collar(at(p,0,.055*i,0),U,.086,.026,edge)
    }
   })
  }else if(style===2){
   piece('arbour',q,a,[sign*k,k,k],()=>{
    for(let j=0;j<3;j++){
     let arc=[[0,-.477,-.171],[.271,-.049,-.119],[.362+.124*j,.211,-.201],[.297+.233*j,.53-j*.106,-.158],[.441+j*.218,.886-j*.096,-.049]];
     line3(arc,[.063,.048,.034,.021,.001],edge,22,10);
     for(let i=1;i<4;i++){
      let p=arc[i],v=(j+i)%2?1:-1,q=at(p,.194*v,.133,.059);
      line3([p,at(p,.117*v,.016,.064),q],[.027,.016,.0001],ox,22,8);
      for(let l=0;l<5;l++){let t=l*T/5;ellipsoid(at(q,.039*sin(t),.044*cos(t),0),.024,.04,.019,ruby,19,turn(0,0,-t),9)}
      rivet(at(q,0,0,.024),.019,hot,3)
     }
    }
   })
  }else if(style===6){
   piece('seal'+e.sub,q,compose(b,turn(.04,0,t*sign*.52)),k,()=>{
    let radius=.415+.128*e.sub;
    wireArc([0,.121,-.296],X,U,radius,.41,2.73,.019,edge);
    for(let j=0;j<7;j++){
     let a=.46+.358*j;
     rivet([cos(a)*radius,.121+sin(a)*radius,-.296],.028,j%2===0?lumen:edge,j%2===0?3:18)
    }
   })
  }
  // Split mantle weighted at the hem.
  if(style!==0&&(e.holy||e.arrive<.385)){
   let panel=[];
   for(let i=0;i<=9;i++){
    let h=i/9,fold=h*h;
    let row=[];for(let j=0;j<=7;j++){
     let u=j/7,dy=style===2?1.454:1.251;
     let x=.099+u*(.211+.226*h)+.122*fold+.053*fold*sin(t*2.4+h*5+u);
     let y=.091-dy*h+.141*fold*sin(u*2.7+1)+.028*sin(j*5)*fold;
     let z=-.161-.39*fold+.036*sin(j*2.6)+.056*fold*sin(4*h-t*3+sign);
     row.push(point(p,b,x*sign*k,y*k,z*k))
    }
    panel.push(row)
   }
   skinMesh(panel,cloth,19,false);line3(panel.map(row=>row[7]),.011*k,edge,18,6,.47,1)
  }
 }
}


