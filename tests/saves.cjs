const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),s=fs.readFileSync(require("node:path").resolve(__dirname, "..", "index.html"),'utf8');
const slice=(a,b)=>{let p=s.indexOf(a);let q=s.indexOf(b,p+1);assert(p>0&&q>p);return s.slice(p,q)};
const bank=JSON.parse(s.match(/const recordings=(.+);/)[1]);assert.deepEqual(Object.keys(bank.loops),['wind','flame','trees','works','cave']);
let starts=[],node=()=>({connect(n){return n},disconnect(){},gain:{},pan:{},playbackRate:{},start(...data){starts.push(data)}});
let c={ctx:{currentTime:1,createGain:node,createStereoPanner:node,createBufferSource:node},recordings:bank,held:false,shortBank:true,opts:{sfx:60,sound:80},silenced:false,mode:'play',vale:true,explore:true,cinema:null,player:{walk:1},effectsBus:node(),roomBus:node(),voices:[],floor:Math.floor,PI:Math.PI,onPlanks:()=>false,vents:[],high:false,forge:false,level:2};
vm.createContext(c);vm.runInContext(slice('const familyLast','function spatial')+slice('function sample(key','function sound(')+slice('function footContact(','function enemyPain')+slice('function contactType(p)','</script>')+slice('const spaces={',"let activeRoom=")+";this.roomList=spaces",c);
for(let [k,v] of Object.entries(c.roomList))for(let x of Object.keys(v[4]))assert(x in bank.loops);
c.footContact([0,0,1],false);assert.deepEqual(c.voices.map(x=>x.key),['water']);assert.equal(starts.length,1);assert(starts[0][2]<2);
for(let mode of ['credits','menu','play','ending','pause','dead'])for(let vale of [false,true])for(let explore of [false,true])for(let cinema of [null,{}]){
 Object.assign(c,{mode,vale,explore,cinema});c.ctx.currentTime++;if(mode==='play'&&vale&&explore&&!cinema)continue;
 assert(!c.sample('water'));
}
assert.equal(starts.length,1);console.log('Validated '+Object.keys(c.roomList).length+' room mixes and water footstep gating');
function instance(store){
 let o={localStorage:{getItem(k){return store.get(k)||null},setItem(k,v){store.set(k,v)}},explore:false,challenge:false,level:3,gifts:0,petals:0,archive:0,essence:92,armor:1,forge:false,gun:1,seen:3,journey:4,mask:1,available:3};
 vm.createContext(o);vm.runInContext(slice('function save(){','function quote('),o);return o;
}
const A=new Map(),B=new Map();let a=instance(A);assert.equal(a.readSave(),null);a.save();assert.equal(instance(A).readSave().essence,92);let b=instance(B);assert.equal(b.readSave(),null);b.level=5;b.save();assert.equal(instance(A).readSave().level,3);assert.equal(instance(B).readSave().level,5);
a.explore=true;a.level=1;a.save();assert.equal(instance(A).readSave().level,3);
console.log('Reload and isolated storage OK. Free roam does not overwrite the campaign.');
