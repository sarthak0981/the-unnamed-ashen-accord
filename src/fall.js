
// World-space wrists, with fixed-length phalanges and two-link elbows.
// Pose changes come from joint angles. Finger lengths never scale with reach.
const flesh=[.282,.145,.103];
function segment(a,b,r,R,c=flesh,m=24){
 tube(a,b,r,R,c,m,14,1,1);ellipsoid(b,R,R,R,c,m,I,12)
}
function humanGrip(p,b,a){
 let P=(x,y,z)=>point(p,b,x,y,z);
 let wrist=P(-.126,-.012,.012),el=P(-.391,-.21,.057);
 let sleeve=P(-.727,-.527,.154);
 segment(sleeve,el,.162,.102,ebony,19);
 ellipsoid(el,.117,.113,.112,blued,17,b,24);
 piece('armGrasp',el,facing(sub(wrist,el)),[1,1,len(sub(wrist,el))/.38],armGuard);
 ellipsoid(P(-.066,0,-.008),.063,.061,.033,flesh,24,b,24);
 ellipsoid(P(-.071,.002,.018),.055,.06,.016,gunmetal,17,b,24);
 for(let i=0;i<4;i++){
  let y=.043-.027*i,w=1-.08*max(0,i-1),q=P(-.047,y,.029);
  ellipsoid(q,.017,.014,.014,blued,17,b,16);
  for(let j=0;j<3;j++){
   let angle=[.02,.33,.74][j]+[.12,.97,1.54][j]*a;
   let v=add(mul(b[0],cos(angle)),b[2],-sin(angle)),tip=add(q,v,[.039,.028,.021][j]*w);
   segment(q,tip,.013-.001*j,.012-.001*j);q=tip
  }
 }
 let thumb=P(-.076,.03,-.023),q=P(-.036,.067,-.032);
 segment(thumb,q,.022,.017);segment(q,P(.005,.062-.018*a,-.023),.017,.014)
}
function openPalm(w,b,bend){
 const P=(...d)=>point(w,b,...d);
 ellipsoid(P(0,0,.055),.05,.025,.068,flesh,24,b,22);
 ellipsoid(P(0,.016,.05),.047,.014,.052,blued,17,b,20);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.024,len=[.079,.088,.082,.063][i],r=[.011,.012,.011,.009][i];
  let root=P(x,0,.093-.004*(i-1)**2),q=root;
  ellipsoid(q,r*1.17,r*1.21,r*1.21,gunmetal,17,b,14);
  for(let j=0;j<3;j++){
   let angle=bend*[.25,.58,.82][j],z=norm(local(b,[(i-1.5)*.11,-sin(angle),cos(angle)]));
   let next=add(q,z,len*[.47,.31,.22][j]);segment(q,next,r*(1-.09*j),r*(.93-.096*j));q=next
  }
 }
 let q=P(-.054,.002,.068);
 segment(P(-.029,0,.029),q,.019,.015);segment(q,P(-.075,-.002,.102),.015,.012)
}
function fallRig(t){
 // Side view on the clear centre floor of the court after the blast.
 const f=(start,sec)=>eased((t-start)/sec),step=f(4.13,1.09),knees=f(5.03,.99),catching=f(5.98,1.08),collapse=f(7.25,1.72);
 const weight=exp(-((t-6.03)**2)/.013)*.059+exp(-((t-7.11)**2)/.014)*.034;
 const base=[-.68+step*.51+knees*.18,0,1.86],b=turn(PI/2),B=(x,y,z)=>point(base,b,x,y,z);
 let h=.884-.348*knees-.105*catching-.19*collapse-weight;
 const hip=B(0,h,0),lean=.071+.134*sin(PI*step)+.145*knees+.848*catching+.417*collapse;
 const a=compose(b,turn(.045*sin(t*4),-lean,.044*sin(t*2)));
 const torso=point(hip,a,0,.47,0);
 piece('knight',torso,a,1,()=>breastplate(8,true));
 let grip;
 let head=point(torso,a,0,.336,.033);
 piece('exileFace',head,compose(a,turn(.09,-.249-.12*catching,.084)),1,()=>helm(8,true,0));
 for(let s of sides){
  let bend=f(s<0?5.01:5.16,.92),boot=B(s*.174,.015+.11*bend+.091*sin(PI*step)*(s===1),s*.126*(1-bend)-.17*bend);
  piece('boot8',boot,compose(b,turn(.06*s,-1.12*bend)),.94,()=>bootMesh(blued,inlay));
  let thigh=add(hip,b[0],s*.115),knee=B(s*.165,.494-.36*bend,.09+.211*bend+.091*s*sin(step*PI)),ankle=add(boot,U,.081);
  segment(thigh,knee,.12,.093,ebony,19);segment(knee,ankle,.093,.068,blued,17);
  ellipsoid(knee,.112,.122,.127,gunmetal,17,b,20);
  for(let j=1;j<4;j++)collar(lerp(ankle,knee,j*.21),norm(sub(knee,ankle)),.081+.005*j,.014,inlay);
  let shoulder=point(torso,a,.304*s,0,0),landing=f(s<0?5.8:5.96,1.17);
  let hand=lerp(B(.402*s,h-.14-.1*knees,.168+.27*knees+.119*s*sin(PI*step)),[.695+.093*s,.034,base[2]-.369*s],landing);
  let line=sub(hand,shoulder),dir=norm(line),d=cl(len(line),.12,.718);
  let pole=norm(add(local(b,[s*.71,.07,-1]),dir,-dot(local(b,[s*.71,.07,-1]),dir)));
  let elbow=add(add(shoulder,dir,d*.5),pole,sqrt(.362**2-(d*.5)**2));
  hand=add(shoulder,dir,d);if(s<0)grip=add(hand,b[2],.08);
  segment(shoulder,elbow,.109,.081,ebony,19);
  ellipsoid(shoulder,.172,.168,.178,blued,17,a,24);
  for(let j=0;j<3;j++)collar(add(shoulder,a[1],-.035+.038*j),a[1],.174-.005*j,.013,inlay);
  piece('armGrasp',elbow,facing(sub(hand,elbow)),[1,1,len(sub(hand,elbow))/.38],armGuard);
  let palm=compose(b,turn(s*.23,-.92*(1-landing),s*.12*(1-landing)));
  openPalm(hand,[mul(palm[0],-s),palm[1],palm[2]],.77*(1-landing))
 }
 const dropped=f(4.76,.87);
 piece('sword',lerp(grip,[.443,.074,2.49],dropped*dropped),turn(.16,-.31*(1-dropped),-1.57+.62*(1-dropped)),.91,sword);
 blobs.push([...base,1.45],[.64,0,base[2],2.71]);
 flash=[.33,1.26,.24,1.24+3.9*collapse];tint=[1,.376,.157];
 for(let j=0;j<8;j++){
  let d=dir(.31+j*.79),q=add([.1,0,1.86],d,3.8+.24*(j%3));
  tube(q,add(q,U,.66+1.56*abs(sin(j*3.4))),.14,.008,ebony,17,14)
 }
}
function witnessFall(t){
 const f=eased((t-4.12)/6.49),low=eased((t-5.64)/2.78);
 let eye=[-.52+1.63*f,1.1-.59*low,6.68-.79*f];
 shot(eye,[.21+.24*f,1.097-.628*low,1.85],37.2-2.4*f,.024*(1-low),.63);
 shotColor=[1.18,.968,.841];filmLight=.82
}

