
let marble,trim,baseRock,garden=false,high=false,width=8.9,forge=false,memSpot,exitSpot,altarSpot,flowers=[],drifts=[];
const floorY=(z,x=0)=>vale?landY(x,z):level===4&&!forge?.155*cl(floor((13-z)/1.18),0,24):0;
function block(x,z,w,d,h,walk=false){solid.push([x,z,w,d,h,walk])}
function slab(x,y,z,w,d,c,m=1,h=.24,be=.043){
 let edge=Math.min(w,d)*rr(.035,.11),p=[[-w/2+edge,-d/2],[w/2-edge,-d/2],[w/2,-d/2+edge],[w/2,d/2-edge],[w/2-edge,d/2],[-w/2+edge,d/2],[-w/2,d/2-edge],[-w/2,-d/2+edge]],a=[],b=[],k=[];
 for(let [i,j] of p){let s=rnd()*.4+.8;a.push([x+i*(1-2*be/w*s),y,z+j*(1-2*be/d*s)]);b.push([x+i,y-be*s,z+j]);k.push([x+i,y-h,z+j])}
 for(let j=0;j<8;j++){let i=(j+1)%8;tri([x,y,z],a[i],a[j],c,m,U);quad(a[j],a[i],b[i],b[j],mul(c,.8),m);quad(b[j],b[i],k[i],k[j],mul(c,.52),0)}
}
function aisle(){
 let h=level==4&&!forge?1.18:1.16;
 for(let j=-5;j<=29;j++){
 let z=13-(j+.5)*h,y=floorY(z),start=-width;
 let step=width/Math.ceil(width/2);
 while(start<width-.02){let w=min(step*(start===-width&&j%2?.56:rr(.88,1.14)),width-start);if(width-start-w<.62)w=width-start;
 let x=start+w*.5;
 let c=mul(baseRock,rr(.7,1.27)*(abs(x)<2?.9:1));
 slab(x,y+rr(-.012,.009),z,w-.014,h-.014,c,1,.32,rr(.017,.04));start+=w}
 if(level!=4)for(let s of sides){let x=s*2.39;box([x,.013,z],.068,.022,h-.012,trim,2);box([x+s*.13,.013,z],.022,.019,h-.012,trim,2);if(j%2===0)box([x,.03,z],.132,.02,.132,trim,2,axes(PI*.25,0))}}
 box([0,-.46,0],width*2,.49,40,black);
 if(level===4)box([0,1.62,-17.6],width*2,3.59,5.9,ash);
 for(let s of sides){
 for(let i=-19;i<19;i+=2){let y=floorY(i);if(rnd()>.17)slab(width*s,y+.17,i,.52,1.98,marble,0,.39);
 if(i%4==-1){let p=[s*width,y,i];tube(p,add(p,U,1.1),.26,.2,marble,0,6);tube(add(p,U,1),add(p,U,1.8),.27,.0,trim,2,6)}
 }
 }
}
function pillar(x,z,H=6,r=1,broken=0){
 let y=floorY(z,x),p=[x,y,z];block(x,z,r*1.017,r*1.017,y+H+(broken?.455:5));
 for(let [a,b,k] of [[.24,2.14,0],[.49,1.97,0],[.62,1.87,1]])slab(x,y+a*r,z,b*r,b*r,k?trim:marble,k?2:0,.29*r);
 function drum(h,t,a,b,c,m=0,N=12){tube(add(p,U,h),add(p,U,t),a*r,b*r,c,m,N,1)}
 drum(.6*r,.92*r,.9,.77,marble);drum(.9*r,1.08*r,.79,.75,trim,2);
 for(let i=1.07*r;i<H-.02;i+=.81)drum(i,min(i+.811,H),.711,.703,mul(marble,rr(.75,1.06)));
 for(let i=0;i<10;i++){let a=i*T/10,o=at(p,r*.66*cos(a),0,r*.66*sin(a));tube(add(o,U,1.05*r),add(o,U,H-.32),.12*r,.094*r,marble,0,6,0)}
 for(let h of [1.18*r,H-.48,H-.25])drum(h,h+.085,.81,.81,trim,2);
 drum(H-.24,H+.32,.76,1.06,marble);slab(x,y+H+.45,z,2.03*r,2.03*r,marble,0,.2);
 if(broken)return;
 drum(H+.44,H+2,.83,.64,marble);drum(H+2,H+5,.78,.04,trim,2,8);
 for(let s of sides){let q=at(p,.72*s*r,H+.24,.61*r);tube(q,at(q,.22*s,2),.19,.016,trim,2,5)}
}
function arch(p,ax,r,h,d,t,c,n=24){
 let v=cross(ax,U);
 function path(i,x,y){let a=i/n*PI;return point(p,[ax,U,v],(r+x)*cos(a),h+(r+x)*sin(a)+r*.26*(1-abs(cos(a))),y)}
 for(let i=0;i<n;i++){
 let cc=mul(c,rr(.75,1.13)),a=i+.01,b=i+.99;
 for(let s of sides){quad(path(a,0,d*s),path(b,0,d*s),path(b,t,d*s),path(a,t,d*s),cc);
 rod(path(a,.06,(d+.035)*s),path(b,.06,(d+.035)*s),.062,trim,2,5)}
 quad(path(a,0,d),path(a,0,-d),path(b,0,-d),path(b,0,d),cc);quad(path(a,t,d),path(a,t,-d),path(b,t,-d),path(b,t,d),cc);
 if(i%4==0)tube(path(i,-.22,0),path(i,t+.035,0),.04,.26,marble,0,5)
 }}
function brazier(x,z,k=1,stand=true){
 let p=[x,floorY(z,x),z],h=stand?1.18*k:.36*k;
 if(stand){block(x,z,.48*k,.48*k,p[1]+h+.2);slab(x,p[1]+.14,z,k,k,marble,0,.22);
 tube(add(p,U,.15),add(p,U,h-.24),.37*k,.22*k,ash,0,8);for(let i of [.2,.38,.78])tube(add(p,U,h*i),add(p,U,h*i+.06),.36*k,.365*k,trim,2,8)}
 let q=add(p,U,h);tube(add(q,U,-.32*k),q,.21*k,.48*k,iron,2,12);tube(q,add(q,U,.05*k),.51*k,.51*k,trim,2,14);tube(add(q,U,.05*k),add(q,U,.09*k),.425*k,.39*k,mul(glow,.6),3,12);
 for(let i=0;i<10;i++){let a=i*T/10,v=[cos(a),0,sin(a)];tube(add(add(q,v,.43*k),U,-.09*k),add(add(q,v,.57*k),U,.33*k),.074*k,.0,iron,2,5)}
 for(let j=0;j<14;j++){let a=j*2.4,r=rr(.05,.38)*k;ball(at(q,r*cos(a),.09*k,r*sin(a)),.107*k,rr(.04,.123)*k,.1*k,rnd()>.5?coal:mul(glow,.33),rnd()>.5?3:2,4,undefined,.26)}
 lights.push([...add(q,U,.47*k),11.7*k*k]);burn.push([q,k])
}
function pennant(p,w,h,ax){
 let b=cross(U,ax),col=high?[.7,.56,.37]:[.23,.008,.005];
 for(let i=0;i<12;i++){
 let low=-h*1;
 function pt(x,t){return point(p,[ax,U,b],(x/12-.5)*w,low*t*(1.-(t>0.8?abs(x-6)*.039+sin(x*36.)*.064:0)),.06*sin(x*1.62)+.16*sin(t*6+x*.5)+t*t*.46)}
 for(let j=0;j<5;j++){let t=j/5,s=(j+1)/5;quad(pt(i,t),pt(i+1,t),pt(i+1,s),pt(i,s),i==1||i===10?trim:col,i==1||i==10?2:6)}}
 let q=add(add(p,U,-h*.32),b,.3);hoop(q,ax,U,.26*w,.26*w,.02,trim,2,18);rod(add(q,U,-.63*w),add(q,U,.56*w),.027,trim)
}
function seal(p,r,c,lit=true){
 for(let w of [1,.92,.76])hoop(p,X,U,w*r,w*r,w===1?.06*r:.015*r,w===.92&&lit?c:trim,w===.92&&lit?3:2,48,5);
 for(let j=0;j<24;j++){let t=T*j/24,v=[sin(t),cos(t),0];tube(add(p,v,r*.78),add(p,v,r*(j%3?.875:1.13)),.039*r,.002,trim,2,4,0)}
 for(let s of sides){cable([at(p,0,.69*r),at(p,.39*s*r,-.03*r),at(p,0,-.58*r)],.042*r,trim,2,5)}
 rod(at(p,0,-.76*r),at(p,0,.86*r),r*.022,c,lit?3:2);
}
function entrance(){
 let z=19.55;
 block(0,z,12,.52,13);
 for(let i=0;i<19;i++)for(let x=-10;x<10;x+=2){let x1=x+(i%2);
 box([x1,i*.706+.34,z+rr(-.044,.04)],1.977,.681,.92,mul(marble,rr(.58,1)))}
 let q=[0,0,18.87];
 box(add(q,U,3.08),5.9,6.3,.46,coal);for(let i=-9;i<=9;i++){let x=i*.302,h=5.8+sqrt(9-x*x)*.78;box([x,h/2,18.59],.291,h,.18,mul(iron,rr(.37,.7)),2)}
 for(let s of sides){pillar(3.34*s,18.63,5.6,.87);pennant([6*s,8.3,18.49],1.68,6,X);for(let j=1;j<6;j+=1.34){box([s*1.42,j,18.418],2.83,.13,.13,trim,2);for(let x=.14;x<2.82;x+=.43)ball([s*x,j,18.315],.065,.063,.049,trim,2,5)}
 if(!high)chain([s*2.9,5.9,18.2],[-s*2.89,.73,18.2],.112,iron,.38)}
 arch([0,5.65,18.56],X,3,0,.56,.59,marble);
 seal([0,3.33,18.07],1.58,high?ice:glow);box([0,3,18.37],.04,6,.04,glow,3);
 lights.push([0,3.5,17.85,5]);
}
function skyline(){
 for(let j=0;j<(garden?13:52);j++){
 let t=rr(0,T),r=rr(34,74),x=r*sin(t),z=r*cos(t),w=rr(.7,3.6),h=rr(4,18)+12*abs(sin(t));
 if(z<0&&abs(x)<13)h*=.23;if(garden)h*=.35;
 let p=[x,h-5,z];
 tube([x,-12,z],p,w*1.4,w*.56,mul(marble,.55),0,7);
 tube(p,add(p,U,w*2.5),w*.69,0,trim,2,7);
 if(j%3==0)for(let i=-1;i<2;i++){let a=at(p,w*.44*i,-3-i*i,w*.51);tube(add(a,U,-5),a,.3,.23,ash,0,6);tube(a,add(a,U,5),.31,.02,marble,0,5);box(at(a,0,-1,w*.061),.11,1.5,.11,high?amber:glow,3)}
 }
 for(let s of sides)for(let j=0;j<4;j++){
 let p=[s*(13+j*5),rr(15,22),-21-j*3];
 if(high)hoop(p,X,U,6,6,.11,trim,2,48);else chain(p,[-p[0]*.4,p[1]+13,p[2]+13],.22,ash,rr(3,7))}
}
function tree(p,r,steps,n=U){
 let k=add(p,n,r*6.8);tube(p,k,r,steps?r*.73:.002,[.087,.054,.042],0,6,0);
 if(steps>0)for(let j=0;j<(steps>2?3:2);j++){let a=j*2.095+rr(-1.3,1.3);tree(k,r*rr(.60,.79),steps-1,norm(add(n,[cos(a),rr(-.56,.42),sin(a)],rr(.44,1.34))))}
 else {for(let i=0;i<3;i++){let a=rr(0,T);let q=add(k,[cos(a)*.56,rr(-.5,.82),sin(a)*.56],.84);tube(lerp(p,k,.65),q,r*.21,0,hide,0,4,0)}if(rnd()<.49)flowers.push(k)}
}
function engine(x,z){
 block(x,z,2.42,2.47,12);
 block(x-Math.sign(x)*2.79,z,.42,1.8,7);
 let p=[x,0,z];
 for(let i=0;i<9;i++)tube(add(p,U,i*1.3),add(p,U,i*1.3+1.23),2.28,2.36,iron,2,16);
 for(let i of [1,3,6,9]){tube(add(p,U,i),add(p,U,i+.21),2.52,2.51,trim,2,16)}
 let a=at(p,-Math.sign(x)*2.48,3);hoop(a,Z,U,1.75,1.75,.23,iron,2,24);for(let i=0;i<12;i++){let b=at(a,0,1.58*cos(i*T/12),1.58*sin(i*T/12));rod(a,b,.14,trim);box(at(a,.3,1.9*cos(i*T/12),1.9*sin(i*T/12)),.68,.44,.44,iron,2)}
 let b=at(p,-Math.sign(x)*2.9,8);rod(add(p,U,8),b,.33,iron);tube([b[0],-2,z],b,.42,.27,glow,9,9)
}
function throne(p,k){
 block(p[0],p[2],1.36*k,1.36*k,p[1]+6.8*k);
 for(let i=0;i<6;i++)block(p[0],p[2],(3.5-.225*i)*k,(2.5-.175*i)*k,p[1]+(.17+i*.17)*k,true);
 function pt(x,y,z){return at(p,x*k,y*k,z*k)}
 for(let i=0;i<6;i++)slab(p[0],p[1]+(.17+i*.17)*k,p[2],k*(7-.45*i),k*(5-.35*i),marble,0,.22*k);
 box(pt(0,1.55,0),2.4*k,k,1.5*k,iron,2);
 for(let i=-8;i<=8;i++){let h=7-abs(i)*.42+(i%2===0?.72:0);tube(pt(.2*i,1,-.64),pt(i*.26,h,-1.48),.31*k,.012,trim,2,5)}
 for(let s of sides){box(pt(s*1.11,2,.1),.31*k,1.56*k,2.4*k,iron,2);ball(pt(s*1.11,2.8,1.26),.28*k,.29*k,.29*k,trim,2)}
 seal(pt(0,5,-.58),1.75*k,amber)
}
function place(){
 seed=74139+level*683;high=level>=5&&!forge;garden=level==2&&!forge;
 let variant=forge?7:level;
 let palettes=[
 [[1.24,1.45,1.67],[.12,.166,.204],[.071,.089,.106],[.60,.135,.037],[1,.175,.018]],
 [[.63,.46,.41],[.135,.15,.18],[.12,.058,.033],[.73,.172,.035],[1,.197,.012]],
 [[.82,1.14,1.28],[.156,.22,.229],[.061,.125,.147],[.36,.54,.58],[1,.141,.055]],
 [[.91,.94,1.13],[.125,.127,.21],[.12,.038,.069],[.51,.095,.081],[1,.126,.027]],
 [[1.52,1.59,1.62],[.205,.231,.29],[.19,.226,.28],[.79,.46,.24],[1,.29,.048]],
 [[2.09,1.9,1.51],[.27,.308,.397],[.36,.41,.51],[1.01,.857,.62],[1,.55,.18]],
 [[1.79,1.98,2.1],[.311,.347,.4],[.36,.46,.54],[.65,.85,1.2],[.49,.79,1]],
 [[1.3,1.29,1.21],[.12,.18,.21],[.078,.085,.092],[.23,.19,.16],[1,.21,.03]]
 ];
 [sun,sky,mist,haze,fire]=palettes[variant];marble=high?[.71,.63,.53]:garden?[.167,.196,.162]:rock;trim=high?gold:[.27,.144,.069];baseRock=high?[.52,.5,.46]:garden?[.188,.178,.151]:[.156,.146,.138];width=[18.8,17.5,20,18,15,19.7,19.8,7][variant];
 geo=[];solid=[];bridges=[];lights=[];burn=[];flowers=[];drifts=[];
 if(vale){buildVale();return}
 aisle();skyline();
 let rows=[11,3,-5,-13],rad=[5.18,5.8,7.5,7,4.72,6.42,8,5.5][variant];
 if(forge)rows=[11,3,-5];
 for(let s of sides){
 for(let i=0;i<rows.length;i++){
 let z=rows[i],x=s*rad,H=high?9:6.3,y=floorY(z);
 if(variant===4){if(i%2==0){pillar(x,z,3,.57,1);seal([x,y+4.6,z],.92,amber)}else pillar(x,z,6,.62);continue}
 if(garden){tree([x,0,z],.54,4);block(x,z,.56,.56,5);continue}
 pillar(x,z,H,variant===6?1.26:1);
 if(variant===1)engine(s*(width+.86),z-2);
 if(i>0&&!forge&&i!==2)arch([x,0,z+4],Z,4,H,.44,.73,marble,16);
 if(i<3&&!high){chain([x,6.35,z],[x,6.35,z-8],.127,iron,rr(1.46,3.1));if(i%2===0)pennant([x-s*.22,5.75,z-3.1],1.57,4.8,Z)}
 if(i%2==0||high)pennant([x-s*.48,H+.03,z+.84],1.18,4.64,X);
 }
 if(variant!==4)for(let i=0;i<6;i++){let z=14-i*5.6,x=s*(width+1.58);if(garden)tree([x,0,z],.42,4);
 else{pillar(x,z,rr(7,11),1.1,1);if(!high&&i%2===0)chain([x,12,z],[s*(rad-.2),6,z-3],.155,iron,2)}}
 for(let z of (forge?[9,2,-4]:[10,1,-8,-15,17.33])){if(level==4&&!forge&&z==17.33)continue;
 let x=s*(z===17.33?2.63:(z===10?3.63:(variant==4?3.9:z===-15?3.22:rad+2.16)));
 brazier(x,z+(s===1&&z==10?.34:0),z===10?1.12:z===17.33?.71:.89)}
 }
 if([0,3,5].includes(variant))for(let i=0;i<rows.length;i++){let z=rows[i];if(i==1||i==2&&variant!=5)continue;
 arch([0,0,z],X,rad,high?8.91:6.15,.63,.82,marble);
 if(!high){for(let s of sides){let q=[s*(rad-1.22),8.55,z];chain(q,at(q,0,-rr(2,4.3)),.104,iron);if(i===0||i===2)chain([s*rad,6.74,z],[s*2.09,12.8,z+.35],.129,ash,2.22)}}
 }
 if(variant===3||variant===6)throne([0,0,-19.3],1.22);
 if(variant===6){for(let s of sides){throne([s*6,0,-13],.77);for(let j=0;j<3;j++)hoop([0,11+j*1.1,-6],X,Z,6+j,6+j,.12,trim,2,50)}}
 if(variant==5)for(let z of [5,-7,-18])hoop([0,9,z],X,U,6.1,6.1,.14,gold,2,48);
 if(garden){for(let i=0;i<11;i++)tree([rr(-15,15),-.23,-20],.47,4);for(let i=0;i<380;i++){let x=pick(sides)*rr(3.5,width),z=rr(-18,16);let p=[x,rr(.07,.38),z];rod([x,0,z],p,.012,ash,0,3);flowers.push(p)}}
 for(let a of flowers)ball(a,.047,.066,.044,mul(glow,rr(.3,1.27)),3,4);
 if(!forge)buildCourt();entrance();if(variant===1||forge)furnaceRoom(forge);if(garden)grove();if(variant===3)regalHall();
 box([0,-2.28,0],143,.19,140,high?bone:mul(glow,.74),9);
 for(let j=0;j<690;j++){let x=pick(sides)*rr(1.8,width),z=rr(-17.4,18),r=rr(.016,.115)*(abs(x)>width-.75?2:1);
 if(abs(x)<3.6&&rnd()>.29)continue;
 ball([x,floorY(z)+r*-.042,z],r,r*rr(.36,.96),r*rr(.47,1.55),mul(marble,rr(.28,.99)),0,4,undefined,.42)}
 for(let i=0;i<11;i++){let z=rr(-16,16),x=pick(sides)*rr(2.8,width-.5);if(variant!=4)chain([x,.06,z],at([x,.06,z],rr(-2,2),0,rr(-1,2)),.071,iron,0)}
 memSpot=[-min(3.83,width-1.77),floorY(5),5];exitSpot=[0,floorY(-16.8),-16.8];altarSpot=[0,0,4];
 if(forge){memSpot=altarSpot;exitSpot=[0,0,-4.3];let p=altarSpot;slab(0,.38,4,2.4,1.8,marble,0,.48);tube(add(p,U,.34),add(p,U,1.1),.74,.38,iron,2,6);box(add(p,U,1.16),2,.43,.9,iron,2);tube(at(p,-.9,1.24),at(p,-1.85,1.35),.28,.018,iron,2);rod(at(p,-.85,1.42),at(p,.86,1.42),.047,glow,3);block(0,4,1.2,.9,1.45);block(-1.36,4,.48,.28,1.53);lights.push([0,1.71,4,8])}
 else{
 let p=memSpot;for(let [j,r] of [[.12,.58],[.25,.44],[.92,.26],[1.04,.43]])tube(add(p,U,j===.92?.25:j-.114),add(p,U,j),r,r,marble,0,8);block(p[0],5,.546,.546,p[1]+2.15);
 hoop(add(p,U,1.62),X,U,.52,.52,.04,trim,2,22);lights.push([p[0],p[1]+1.68,5,2.3])}
 if(level!==6||forge){for(let s of sides){let p=at(exitSpot,2.14*s);tube(p,add(p,U,4.54),.42,.037,trim,2,7);block(p[0],p[2],.34,.34,5)}
 hoop(add(exitSpot,U,2.2),X,U,2.17,2.17,.125,iron,2,44);hoop(add(exitSpot,U,2.2),X,U,2.32,2.32,.047,trim,2,44)}
 for(let i=0;i<580;i++)drifts.push([rr(-width,width),rr(0,10),rr(-19,19),rnd(),rnd()]);
 upload(world,gl.STATIC_DRAW);landscape();bake();resetWeather()
}

function furnaceRoom(safe){
 let height=safe?7.35:10.55,span=safe?7.6:width+1.23,z=safe?-8.5:-19.6;
 // Smoke-stained roof trusses with open seams for the key light.
 for(let j=z;j<19;j+=3.35){
 let mid=j+1.6;
 box([0,height,mid],span*2,.49,2.92,ash);
 box([0,height-.36,j],span*2,.44,.21,iron,2);
 for(let s of sides){
 let a=[s*span,height-3.46,j],b=[s*(span-4.32),height-.38,j];
 rod(a,b,.139,iron,2,6);
 rod(at(a,0,1.35),at(b,s*1.2),.072,trim,2);
 box([s*span,height*.5,mid],.84,height,3.45,ash);
 for(let i=0;i<3;i++)rod([s*(span-.34-i*.28),height-.86-i*.23,j],[s*(span-.34-i*.28),height-.86-i*.23,j+3.39],.17,iron,2,8);
 if(!safe){let x=s*(width-2.17);slab(x,.15,mid,1.53,3.34,ash,0,.36);
 box([x,.184,mid],1.18,.11,3.31,mul(glow,1.39),9);
 for(let i=0;i<13;i++)box([x,.268,j+i*.26],1.51,.092,.081,iron,2)}
 }}
 for(let s of sides){
 let x=s*(safe?3.4:4.92),q=[x,1.55,z+1.22];block(x,q[2],1.49,1.03,7);
 box([s*6,height*.5,z],8.2,height+1,1.38,marble);
 box(at(q,0,.14,.1),2.89,3.47,1.06,coal);box(at(q,0,-.05,.66),2.52,2.79,.15,glow,9);
 for(let i=-4;i<=4;i++)rod(at(q,.29*i,-1.48,.86),at(q,.29*i,1.68,.86),.066,iron);
 for(let i=0;i<2;i++)box(at(q,0,.94-i*1.95,.94),3.12,.113,.12,iron,2);
 arch(at(q,0,1.37,.66),X,1.39,0,.375,.52,marble,14);
 for(let j=0;j<6;j++)tube(at(q,0,2.2+j*.79),at(q,0,2.96+j*.79),1.31,1.29,j%2?iron:ash,j%2?2:0,12);
 burn.push([at(q,0,-1.42,.83),1.75]);lights.push([...at(q,0,.1,1.51),27]);
 if(!safe){
 for(let j of [-7,2,11]){let p=[s*5.52,4.1,j];rod(at(p,0,0,-1.43),at(p,0,0,1.43),.405,iron,2,10);
 for(let off of [-1,1]){let k=at(p,0,0,off*1.25);
 hoop(k,X,U,1.47,1.47,.208,iron,2,27,6);hoop(k,X,U,1.27,1.27,.063,trim,2,27);
 for(let i=0;i<16;i++){let v=[cos(i*T/16),sin(i*T/16),0];if(i%2===0)rod(k,add(k,v,1.43),.113,iron);tube(add(k,v,1.58),add(k,v,1.9),.182,.151,iron,2,5)}}}
 }}
 box([0,height*.5+2.5,z],5.1,height-3,.8,coal);
 if(safe){box([0,2.06,z],6,4.1,.75,ash);seal([0,4.6,z+.65],1.73,glow);
 for(let s of sides)for(let i=0;i<7;i++){let p=[s*(2.91+i*.46),.066,4+rr(-.8,1)];tube(p,add(p,U,.79),.026,.026,steel,2,5);rod(add(p,U,.65),at(p,.22,.67),.024,trim)}}
}
function grove(){
 for(let s of sides){
 for(let i=0;i<27;i++){let x=s*rr(6.6,width),z=rr(-17,17),p=[x,-.024,z];let w=rr(.46,1.54),h=rr(.096,.45),d=rr(.46,1.4);ball(p,w,h,d,[.129,.13,.105],0,7,undefined,.35);if(h>.17)block(x,z,w*.7,d*.7,h*.81,true);
 for(let j=0;j<9;j++){let a=rr(0,T);let q=at(p,.35*sin(a),.13,.55*cos(a));
 cable([q,at(q,.35*sin(a),rr(.08,.42),.35*cos(a)),at(q,1.14*sin(a),.24,1.18*cos(a)),at(q,1.84*sin(a),-.11,1.84*cos(a))],.064,hide,0,4,.006)}}
 for(let j=0;j<920;j++){
 let x=s*rr(2.7,width),z=rr(-18,18),p=[x,.006,z],h=rr(.1,.52),b=at(p,rr(-.18,.18),h,rr(-.15,.15));
 for(let i=0;i<4;i++){let a=i*1.57;tri(p,at(p,.048*cos(a),0,.048*sin(a)),at(b,.1*sin(a),0,.1*cos(a)),pick([ruby,ash,hide,iron]),6)}
 if(rnd()<.16)for(let i=0;i<5;i++){let a=i*T/5;tri(b,at(b,.104*cos(a),.096,.104*sin(a)),at(b,.079*cos(a+1),.084,.079*sin(a+1)),i%2?mul(glow,.6):ruby,i%2?3:6)}
 }}
}
function regalHall(){
 for(let s of sides){
 for(let j=-18;j<19;j+=4){
 let q=[s*(width+1.5),0,j];box(at(q,0,6),1,12,3.89,ash);box(at(q,-.73*s,5),.39,9,.39,iron,2);
 for(let i=-3;i<=3;i++){let p=at(q,-.9*s,1.4,i*.39);tube(p,at(p,-.6*s,rr(4,13)),.164,.0,trim,2,6)}
 if(j%8===-2)pennant(at(q,-s,10),2.16,8.1,Z)
 }
 for(let i=0;i<22;i++){let x=s*(1.07+i*.611),h=18/(1+i*.085)+rr(-1.9,1.9);tube([x,0,-21],[x*1.35,h,-23],.92,.012,ash,0,6)}
 }
 for(let j=0;j<7;j++)hoop([0,6.6,-22],X,U,6.4+j*.31,6.4+j*.31,.109,j===2?glow:trim,j===2?3:2,55);
 for(let i=0;i<28;i++){let z=-15+i,x=1.69+.15*sin(i*.63);
 quad([-x,.039,z],[x,.039,z],[x,.039,z+1],[-x,.039,z+1],[.139,.006,.012],6);for(let s of sides)rod([s*(x-.1),.042,z],[s*(x-.1),.042,z+1],.014,trim)}
}


