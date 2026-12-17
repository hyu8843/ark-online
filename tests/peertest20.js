const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8').replace('try{R3=init3D()}catch(e){R3=null}','R3=null').replace('len:5,keys','len:1,keys');
let code=html.split("<script>")[1].split("</script>")[0];code=code.slice(0,code.lastIndexOf("}"))+";window.__t={frame,openLobby,hostStart,netLeave,passDown,passUp,shootDown,shootUp,press,held,tin,NET,get S(){return S},get CTX(){return CTX}};}";
const M='quadraticCurveTo bezierCurveTo drawImage createPattern clip createRadialGradient createLinearGradient arc arcTo rect beginPath clearRect closePath ellipse fill fillRect fillText lineTo measureText moveTo restore rotate save scale setLineDash setTransform stroke strokeRect strokeText translate'.split(' ');
const P='shadowBlur shadowColor shadowOffsetX shadowOffsetY globalCompositeOperation imageSmoothingEnabled filter lineJoin lineCap letterSpacing fillStyle strokeStyle lineWidth font textAlign textBaseline globalAlpha'.split(' ');
const mk2d=()=>new Proxy({},{get:(t,k)=>{if(M.includes(k))return (...a)=>k==='measureText'?{width:30}:k==='createRadialGradient'||k==='createLinearGradient'?{addColorStop(){}}:undefined;if(P.includes(k))return t[k];if(k==='canvas')return{};throw new Error('unknown ctx prop '+String(k))},set:(t,k,v)=>{t[k]=v;return true}});
let T=1e6;const Q=[];let BYTES=0,MSGS=0;
const timers=[];let tid=0;
const reg={};// id->peer
class Ev{constructor(){this.h={}}on(e,f){(this.h[e]=this.h[e]||[]).push(f)}fire(e,...a){for(const f of this.h[e]||[])f(...a)}}
class Conn extends Ev{constructor(peer,remote){super();this.peer=remote;this.open=false;this.other=null;this.owner=peer}send(m){if(!this.open)return;const s=JSON.stringify(m);BYTES+=s.length;MSGS++;const o=this.other;Q.push(()=>{if(o.open)o.fire('data',JSON.parse(s))})}close(){if(!this.open&&!this.other)return;const o=this.other;this.open=false;Q.push(()=>this.fire('close'));if(o&&o.open){o.open=false;Q.push(()=>o.fire('close'))}}}

const subs=[];// {cl}
function match(f,t){const a=f.split('/'),b=t.split('/');if(a.length!==b.length)return false;return a.every((x,i)=>x==='+'||x===b[i])}
class FCl extends Ev{constructor(url,o){super();this.o=o;this.subs=[];this.connected=false;subs.push(this);Q.push(()=>{this.connected=true;this.fire('connect')})}
 subscribe(ts,o,cb){this.subs.push(...[].concat(ts));Q.push(()=>cb&&cb(null))}
 unsubscribe(ts){for(const t of [].concat(ts)){const i=this.subs.indexOf(t);if(i>=0)this.subs.splice(i,1)}}
 publish(t,p){if(!this.connected)return;BYTES+=p.length;MSGS++;for(const c of subs)if(c.connected&&c.subs.some(f=>match(f,t)))Q.push(()=>{if(c.connected)c.fire('message',t,p)})}
 end(){this.connected=false;const i=subs.indexOf(this);if(i>=0)subs.splice(i,1);Q.push(()=>this.fire('close'))}
 crash(){const w=this.o.will;this.end();if(w)for(const c of subs)if(c.connected&&c.subs.some(f=>match(f,w.topic)))Q.push(()=>c.fire('message',w.topic,w.payload))}}
const fmqtt={connect:(u,o)=>new FCl(u,o)};
let anon=0;
class FPeer extends Ev{constructor(id,opts){super();if(typeof id==='object'){id=null}this.conns=[];this.destroyed=false;this.disconnected=false;
 const want=id||('anon'+(++anon));this.id=want;
 Q.push(()=>{if(reg[want]&&!reg[want].destroyed){this.fire('error',{type:'unavailable-id'});return}reg[want]=this;this.fire('open',want)})}
 connect(id,o){const c=new Conn(this,id);this.conns.push(c);Q.push(()=>{const t=reg[id];if(!t||t.destroyed){this.fire('error',{type:'peer-unavailable'});return}const r=new Conn(t,this.id);c.other=r;r.other=c;t.conns.push(r);c.open=r.open=true;t.fire('connection',r);r.fire('open');c.fire('open')});return c}
 destroy(){this.destroyed=true;if(reg[this.id]===this)delete reg[this.id];for(const c of this.conns)c.close()}
 reconnect(){}}

// fake WebRTC: offer/answer carry a token, channels deliver through the same queue
let DCB=0,DCM=0;const PCS={};let pcn=0;
class FDC{constructor(l){this.label=l;this.readyState='connecting';this.other=null;this.bufferedAmount=0}send(s){if(this.readyState!=='open')return;DCB+=s.length;DCM++;const o=this.other;this.bufferedAmount+=s.length;const go=()=>{this.bufferedAmount-=s.length;if(o.readyState==='open'&&o.onmessage)o.onmessage({data:s})};const R=+process.env.SLOW||0;if(R&&s.length>300){this.done=Math.max(this.done||0,T)+s.length/R*1000;timers.push({id:++tid,at:this.done,f:go,rep:0})}else Q.push(go)}close(){if(this.readyState==='closed')return;this.readyState='closed';const o=this.other;Q.push(()=>{this.onclose&&this.onclose();if(o&&o.readyState!=='closed'){o.readyState='closed';o.onclose&&o.onclose()}})}}
class FPC{constructor(){this.id='pc'+(++pcn);PCS[this.id]=this;this.connectionState='new';this.dc=null}
 createDataChannel(l){this.dc=new FDC(l);return this.dc}
 async createOffer(){return {type:'offer',sdp:this.id}} async createAnswer(){return {type:'answer',sdp:this.id}}
 async setLocalDescription(d){this.localDescription=d}
 async setRemoteDescription(d){this.remote=PCS[d.sdp];if(d.type==='answer'){const a=this.remote,r=new FDC(this.dc.label);r.other=this.dc;this.dc.other=r;Q.push(()=>{a.ondatachannel&&a.ondatachannel({channel:r});r.readyState='open';this.dc.readyState='open';r.onopen&&r.onopen();this.dc.onopen&&this.dc.onopen()})}}
 async addIceCandidate(){} close(){this.connectionState='closed'}}
function mkWorld(name){
 const els={};
 const mkEl=id=>({id,textContent:'',innerHTML:'',value:'',style:{},dataset:{},disabled:false,children:[],cls:new Set(),get classList(){const s=this.cls;return{add:c=>s.add(c),remove:c=>s.delete(c),toggle:(c,v)=>{if(v===undefined?!s.has(c):v)s.add(c);else s.delete(c)},contains:c=>s.has(c)}},handlers:{},addEventListener(e,f){(this.handlers[e]=this.handlers[e]||[]).push(f)},click(){if(this.onclick)this.onclick({});for(const f of this.handlers.click||[])f({preventDefault(){}})},append(...a){this.children.push(...a)},appendChild(a){this.children.push(a)},getContext:()=>mk2d(),getBoundingClientRect:()=>({width:1200,height:670,left:0,top:0}),setAttribute(k,v){this[k]=v},querySelectorAll:()=>[]});
 const mk=id=>els[id]||(els[id]=mkEl(id));
 const st=(f,ms,rep)=>{const id=++tid;timers.push({id,at:T+(ms||0),f,rep:rep?ms:0});return id};
 const FD=function(){return new Date(T)};FD.now=()=>T;
 const ctx={document:{getElementById:mk,querySelectorAll:()=>[],createElement:t=>t==='canvas'?{width:0,height:0,getContext:()=>mk2d()}:mkEl(t),fonts:{ready:Promise.resolve()},head:{appendChild(){}}},addEventListener(){},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame(){},setTimeout:st,setInterval:(f,ms)=>st(f,ms,1),clearTimeout:id=>{const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1)},performance:{now:()=>T},devicePixelRatio:2,navigator:{maxTouchPoints:0},location:{host:'ark.example.app',pathname:'/',hash:''},Math,JSON,String,Number,Object,Array,console,Promise,Float32Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,Map,Set,WeakMap,Symbol,Error,parseInt,parseFloat,isFinite,Date:FD,decodeURIComponent,mqtt:fmqtt,RTCPeerConnection:process.env.NORTC?undefined:FPC};
 ctx.Image=ctx.Image||class{constructor(){this.complete=false;this.width=0;this.height=0}addEventListener(){}removeEventListener(){}};ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
 mk('o-name').value=name;mk('o-num').value='7';
 ctx.__mk=0;const ce=ctx.document.createElement;ctx.document.createElement=t=>{if(t==="button")ctx.__mk++;return ce(t)};
 return {ctx,t:ctx.__t,els,name};
}
const W={};
async function flush(){for(let k=0;k<50;k++){await new Promise(r=>setImmediate(r));if(!Q.length)break;while(Q.length)Q.shift()()}}
async function tick(ms){T+=ms;for(;;){timers.sort((a,b)=>a.at-b.at);const t=timers[0];if(!t||t.at>T)break;if(t.rep)t.at+=t.rep;else timers.shift();t.f()}await flush()}
const btn=(X,t,i)=>X.els['lb-'+t].children[i];
// 20 people (10 a side) on the relay: lobby, start, 30 s of play
const NP=+(process.argv[3]||20);
let RX={};const pub0=FCl.prototype.publish;FCl.prototype.publish=function(t,p){for(const c of subs)if(c.connected&&c.subs.some(f=>match(f,t)))RX[c.o.clientId]=(RX[c.o.clientId]||0)+1;return pub0.call(this,t,p)};
(async()=>{
 const X=[];for(let k=0;k<NP;k++){const w=mkWorld('P'+k);X.push(w);w.t.openLobby();await flush();await tick(30)}
 await tick(3000);
 console.log('lobby counts', [...new Set(X.map(w=>w.els['lb-st'].textContent.split('·')[0].trim()))].join(' / '));
 const mk0=X.map(w=>w.ctx.__mk);await tick(10000);
 console.log('lobby button rebuilds per person per s (idle, 10s):',(X.reduce((s,w,k)=>s+w.ctx.__mk-mk0[k],0)/NP/10/22).toFixed(1));
 // everyone picks a seat; slot 0 is GK, use 1..10
 for(let k=0;k<NP;k++){btn(X[k],k%2,1+(k>>1)).click();await tick(15)}
 await tick(1500);
 const H=X[0];console.log('host go:',H.els['lb-go'].textContent,'| note P5:',X[5].els['lb-note'].textContent);
 H.els['lb-go'].click();await tick(50);for(let k=0;k<20;k++){T+=50;for(const w of X)w.t.frame(T);await tick(0)}
 console.log('roles', X.map(w=>w.t.NET.role?w.t.NET.role[0]:'-').join(''));
 let errs=0;const es=[];const lagS=[];const ft={h:[],c:[]};RX={};BYTES=0;MSGS=0;DCB=0;DCM=0;const b0=T;
 for(let f=0;f<60*30;f++){
  for(const w of X.slice(1)){const s=w.t.S;if(s&&s.ctrl){const p=s.ctrl,b=s.b,dx=b.x-p.x+((f>>4)%3-1)*80,dy=b.y-p.y,l=Math.hypot(dx,dy)||1;w.t.tin.dx=dx/l;w.t.tin.dy=dy/l;if(b.own===p&&f%60===0)w.t.passDown('pass');if(f%60===8)w.t.passUp('pass')}}
  T+=1000/60;
  for(let k=0;k<X.length;k++){const t0=process.hrtime.bigint();try{X[k].t.frame(T)}catch(e){errs++;if(errs<4)console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '))}const d=Number(process.hrtime.bigint()-t0)/1e6;(k?ft.c:ft.h).push(d)}
  const t1=process.hrtime.bigint();await tick(0);ft.net=(ft.net||0)+Number(process.hrtime.bigint()-t1)/1e6;
  {const g=X[7].t.NET.gm,hs=H.t.NET.sq;if(g&&f>120)lagS.push(hs-g.sq)}const sa=H.t.S,sb=X[7].t.S;if(sa&&sb&&f>60)for(let i=0;i<22;i++)es.push(Math.hypot(sa.ps[i].x-sb.ps[i].x,sa.ps[i].y-sb.ps[i].y));
 }
 const q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*p)].toFixed(2)};es.sort((a,b)=>a-b);const sec=(T-b0)/1000;
 const hid=subs.find(c=>c.o.will.topic.endsWith(H.t.NET.me)).o.clientId,cid=subs.find(c=>c.o.will.topic.endsWith(X[7].t.NET.me)).o.clientId;
 console.log('30s: errs',errs,'humans on host',H.t.CTX.length,'| pos err p50',es[es.length>>1]|0,'p95',es[Math.floor(es.length*.95)]|0);
 lagS.sort((a,b)=>a-b);console.log('guest state age (host states behind) p50',lagS[lagS.length>>1],'p95',lagS[Math.floor(lagS.length*.95)],'max',lagS[lagS.length-1]);console.log('host frame ms p50',q(ft.h,.5),'p95',q(ft.h,.95),'| client frame ms p50',q(ft.c,.5),'p95',q(ft.c,.95));
 console.log('direct links open on host',[...X.slice(1)].filter(w=>w.t.NET.room.dcOpen(H.t.NET.me)).length,'| direct msgs/s',(DCM/sec)|0,'KB/s',(DCB/sec/1024).toFixed(1));console.log('relay msgs/s received: host',(RX[hid]/sec)|0,'client',(RX[cid]/sec)|0,'| total published KB/s',(BYTES/sec/1024).toFixed(1),'msgs/s',(MSGS/sec)|0);
 process.exit(0);
})();
