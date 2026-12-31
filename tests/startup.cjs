const vm=require('vm'),fs=require('fs'),assert=require('assert').strict,html=fs.readFileSync(require("node:path").resolve(__dirname, "..", "index.html"),'utf8');
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
function trial(store,check){
 const storeNodes={},noop=()=>{},localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const elems=()=>({style:{setProperty:noop},dataset:{},classList:{toggle:noop,remove:noop,add:noop},addEventListener:noop,replaceChildren(){this.children=[]},children:[],append(...nodes){this.children.push(...nodes)},appendChild(node){this.append(node)},getContext:t=>t==="2d"?null:gl,value:0,querySelector:()=>elems(),remove:noop,setAttribute:noop});
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,LINK_STATUS:1,ACTIVE_UNIFORMS:2,getExtension:()=>null,getShaderParameter:()=>true,getProgramParameter:(p,n)=>n===1?true:0,checkFramebufferStatus:()=>1},{get:(g,k)=>k in g?g[k]:String(k).toUpperCase()===k?2:k.startsWith('create')?()=>({}):noop});
 const document={documentElement:elems(),getElementById:id=>storeNodes[id]??=elems(),createElement:elems,body:elems(),querySelectorAll:()=>[],addEventListener:noop};
 let events={},timers=[]; let c={document,console,localStorage,devicePixelRatio:1,innerWidth:1100,innerHeight:630,removeEventListener:noop,cancelAnimationFrame:noop,addEventListener:(e,cb)=>{if(!events[e])events[e]=cb},matchMedia:()=>({matches:false}),navigator:{maxTouchPoints:0},requestAnimationFrame:noop,performance,atob,setTimeout:(cb,ms)=>{if(ms<=900)timers.push(cb)},clearTimeout:noop,setInterval:noop,clearInterval:noop,fetch:async()=>({ok:true,status:206,arrayBuffer:async()=>Buffer.alloc(1)})};
 c.OfflineAudioContext=class {createBuffer(ch,n,sr){const channels=Array.from({length:ch},()=>new Float32Array(n));return {length:n,sampleRate:sr,getChannelData:i=>channels[i]}} async decodeAudioData(data){assert(data.byteLength>512);return this.createBuffer(2,128000,32000)}};
 document.getElementById('overture').dataset.step='loading'; c.window=c;
 document.getElementById('engine').content={querySelectorAll:()=>scripts.slice(2,-1).map(textContent=>({textContent}))};
 vm.createContext(c);
 let n=0;document.body.appendChild=tag=>vm.runInContext(tag.textContent,c,{filename:'unit-'+(++n)});
 vm.runInContext(scripts[0],c);vm.runInContext(scripts[1],c);vm.runInContext(scripts.at(-1),c);
 console.log('Game scripts',n,'menu',storeNodes.mainnav.children.map(e=>e.textContent).join(' / '));assert.equal(n,29);
 check(c,storeNodes);
 const enter={key:"Enter",repeat:false,preventDefault:noop,stopImmediatePropagation:noop};
 const state=()=>storeNodes.overture.dataset.step;
 const drain=()=>{while(timers.length)timers.shift()()};
 assert.equal(state(),"loading");
 events.keydown(enter);events.keyup(enter);assert.equal(state(),"loading");
 vm.runInContext("overture.ready()",c);drain();assert.equal(state(),"controls");
 assert(storeNodes.over.inert);assert.equal(storeNodes.arrivalBar.value,1);
 c.audioStart=()=>{};
 events.keydown(enter);assert.equal(state(),"turn");drain();
 events.keydown({...enter,repeat:true});assert.equal(state(),"story");assert(storeNodes.over.inert);
 events.keyup(enter);events.keydown(enter);drain();assert.equal(state(),"done");assert.equal(storeNodes.over.inert,false);
 console.log('Intro, early / held Enter, menu unlock OK');

}
const a=new Map(),b=new Map();
trial(a,(c,d)=>{assert.equal(d.mainnav.children[0].textContent,'Begin descent');vm.runInContext("level=3;save()",c)});
trial(a,(c,d)=>{assert.equal(d.mainnav.children[0].textContent,'Continue')});
trial(b,(c,d)=>{assert.equal(d.mainnav.children[0].textContent,'Begin descent')});
