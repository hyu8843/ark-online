const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8').replace('try{R3=init3D()}catch(e){R3=null}','R3=null').replace('len:5,keys','len:1,keys');
let code=html.split("<script>")[1].split("</script>")[0];code=code.slice(0,code.lastIndexOf("}"))+";window.__t={frame,openLobby,hostStart,netLeave,passDown,passUp,shootDown,shootUp,press,held,tin,NET,get S(){return S},get CTX(){return CTX}};}";
const M='createRadialGradient createLinearGradient arc arcTo rect beginPath clearRect closePath ellipse fill fillRect fillText lineTo measureText moveTo restore rotate save scale setLineDash setTransform stroke strokeRect strokeText translate quadraticCurveTo bezierCurveTo drawImage createPattern clip'.split(' ');
const P='lineCap letterSpacing fillStyle strokeStyle lineWidth font textAlign textBaseline globalAlpha shadowBlur shadowColor shadowOffsetX shadowOffsetY globalCompositeOperation lineJoin imageSmoothingEnabled filter'.split(' ');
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
function mkWorld(name){
 const els={};
 const mkEl=id=>({id,textContent:'',innerHTML:'',value:'',style:{},dataset:{},disabled:false,children:[],cls:new Set(),get classList(){const s=this.cls;return{add:c=>s.add(c),remove:c=>s.delete(c),toggle:(c,v)=>{if(v===undefined?!s.has(c):v)s.add(c);else s.delete(c)},contains:c=>s.has(c)}},handlers:{},addEventListener(e,f){(this.handlers[e]=this.handlers[e]||[]).push(f)},click(){if(this.onclick)this.onclick({});for(const f of this.handlers.click||[])f({preventDefault(){}})},append(...a){this.children.push(...a)},appendChild(a){this.children.push(a)},getContext:()=>mk2d(),getBoundingClientRect:()=>({width:1200,height:670,left:0,top:0}),setAttribute(k,v){this[k]=v},querySelectorAll:()=>[]});
 const mk=id=>els[id]||(els[id]=mkEl(id));
 const st=(f,ms,rep)=>{const id=++tid;timers.push({id,at:T+(ms||0),f,rep:rep?ms:0});return id};
 const FD=function(){return new Date(T)};FD.now=()=>T;
 const ctx={Image:class{addEventListener(){}},document:{getElementById:mk,querySelectorAll:()=>[],createElement:t=>t==='canvas'?{width:0,height:0,getContext:()=>mk2d()}:mkEl(t),fonts:{ready:Promise.resolve()},head:{appendChild(){}}},addEventListener(e,f){ctx.__h=ctx.__h||{};(ctx.__h[e]=ctx.__h[e]||[]).push(f)},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame(){},setTimeout:st,setInterval:(f,ms)=>st(f,ms,1),clearTimeout:id=>{const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1)},performance:{now:()=>T},devicePixelRatio:2,navigator:{maxTouchPoints:0},location:{host:'ark.example.app',pathname:'/',hash:''},Math,JSON,String,Number,Object,Array,console,Promise,Float32Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,Map,Set,WeakMap,Symbol,Error,parseInt,parseFloat,isFinite,Date:FD,decodeURIComponent,mqtt:fmqtt};
 ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
 mk('o-name').value=name;mk('o-num').value='7';
 return {ctx,t:ctx.__t,els,name};
}
const W={};
async function flush(){for(let k=0;k<50;k++){await new Promise(r=>setImmediate(r));if(!Q.length)break;while(Q.length)Q.shift()()}}
async function tick(ms){T+=ms;for(;;){timers.sort((a,b)=>a.at-b.at);const t=timers[0];if(!t||t.at>T)break;if(t.rep)t.at+=t.rep;else timers.shift();t.f()}await flush()}
const btn=(X,t,i)=>X.els['lb-'+t].children[i];
(async()=>{
 const A=mkWorld('A'),B=mkWorld('B'),C=mkWorld('C');
 A.t.openLobby();await flush();await tick(10);
 console.log('A alone:',A.els['lb-st'].textContent,'|',A.els['lb-host'].textContent);
 T+=50;B.t.openLobby();await flush();await tick(10);T+=50;C.t.openLobby();await flush();await tick(600);
 for(const X of [A,B,C])console.log(X.name,'st:',X.els['lb-st'].textContent,'| host:',X.els['lb-host'].textContent.slice(0,40),'| go hidden',X.els['lb-go'].cls.has('hide'));
 btn(A,0,10).click();await tick(5);btn(B,1,10).click();await tick(5);btn(C,0,9).click();await tick(5);btn(C,0,10).click&&0;await tick(20);
 console.log('notes',A.els['lb-note'].textContent,'|',B.els['lb-note'].textContent,'|',C.els['lb-note'].textContent,'| B sees A seat',btn(B,0,10).children[1].textContent,btn(B,0,10).disabled);
 A.els['lb-go'].click();await tick(20);
 console.log('roles',A.t.NET.role,B.t.NET.role,C.t.NET.role,'ctrl',B.t.S&&B.t.S.ctrl.team+'-'+B.t.S.ctrl.i,C.t.S&&C.t.S.ctrl.team+'-'+C.t.S.ctrl.i);
 let errs=0,maxE=0,es=[];const KD={};BYTES=0;MSGS=0;const b0=T;
 for(let f=0;f<60*60;f++){
  for(const X of [B,C]){const s=X.t.S;if(s&&s.ctrl){const p=s.ctrl,b=s.b,dx=b.x-p.x,dy=b.y-p.y,l=Math.hypot(dx,dy)||1;X.t.tin.dx=dx/l;X.t.tin.dy=dy/l;
   const key=(t,c)=>{for(const h of X.ctx.__h[t]||[])h({code:c,target:{tagName:'BODY'},preventDefault(){},repeat:false})};
   if(b.own===p&&!X.kd){X.kd=f;KD[X.name]=(KD[X.name]||0)+1;key('keydown',X.name==='B'?'KeyS':'KeyD')}
   if(X.kd&&f-X.kd===10){key('keyup',X.name==='B'?'KeyS':'KeyD');X.kd=0}}}
  {const hs=A.t.S,hp=hs.ps.find(p=>p.hum===B.t.NET.me);if(hs.b.own===hp)KD.bOwnHost=(KD.bOwnHost||0)+1;if(KD._prev===hp&&hs.b.own!==hp&&hs.b.tgt)KD.bPassHost=(KD.bPassHost||0)+1;KD._prev=hs.b.own}
  T+=1000/60;try{A.t.frame(T);B.t.frame(T);C.t.frame(T)}catch(e){errs++;if(errs<4)console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '))}
  await tick(0);
  const sa=A.t.S,sb=B.t.S;if(sa&&sb&&f>60)for(let i=0;i<22;i++){const e=Math.hypot(sa.ps[i].x-sb.ps[i].x,sa.ps[i].y-sb.ps[i].y);es.push(e);maxE=Math.max(maxE,e)}
 }
 es.sort((a,b)=>a-b);
 console.log('ctx seq',A.t.CTX.map(c=>c.seq),'C es',C.t.NET.es,'C ev',JSON.stringify(C.t.NET.ev.slice(-3)),'C lastIn',C.t.NET.lastIn.slice(0,200));console.log('keys pressed',JSON.stringify({...KD,_prev:0}),'shots',A.t.S.st.sh,'host log',A.t.S.log.length,'B kicks', A.t.S.ps.filter(p=>p.hum===B.t.NET.me).map(p=>p.name));console.log('1 min: errs',errs,'p50',es[es.length>>1]|0,'p95',es[Math.floor(es.length*.95)]|0,'score',A.t.S.score,B.t.S.score,'KB/s',(BYTES/((T-b0)/1000)/1024).toFixed(1),'msgs/s',(MSGS/((T-b0)/1000))|0);
 const hb=A.t.S.ps.find(p=>p.name==='B');console.log('host sees B human ctl',!!hb.ctl);
 // C drops connection silently -> host replaces with AI
 // hub A leaves (closes tab)
 A.ctx.__room=null;
 const pr=A.t.NET.room;pr.leave();await tick(10);
 for(let k=0;k<60;k++){T+=100;B.t.frame(T);C.t.frame(T);await tick(0)}
 for(let k=0;k<40;k++)await tick(200);
 for(const X of [B,C])console.log(X.name,'after hub left: st',X.t.NET.st,'|',X.els['lb-st'].textContent,'|',X.els['lb-host'].textContent.slice(0,30),'| note',X.els['lb-note'].textContent);
 const H=!B.els['lb-go'].cls.has('hide')?B:C,O=H===B?C:B;
 console.log('new host',H.name,'other go hidden',O.els['lb-go'].cls.has('hide'));
 btn(H,1,3).click();await tick(20);
 H.els['lb-go'].click();await tick(30);
 for(let f=0;f<300;f++){T+=1000/60;H.t.frame(T);O.t.frame(T);await tick(0)}
 console.log('game2 roles',H.t.NET.role,O.t.NET.role,'O phase',O.t.S&&O.t.S.phase,'O ctrl',O.t.S&&O.t.S.ctrl.team+'-'+O.t.S.ctrl.i);
 // A comes back
 const A2=mkWorld('A2');A2.t.openLobby();await flush();for(let k=0;k<10;k++){T+=100;H.t.frame(T);O.t.frame(T);await tick(0)}
 console.log('A2 joins mid game:',A2.els['lb-st'].textContent,'|',A2.els['lb-note'].textContent,'| host',A2.els['lb-host'].textContent.slice(0,25));
 {const hw=[H,O,A2].find(X=>X.t.NET.st==='game'&&X.t.NET.role==='host');console.log('game host',hw&&hw.name);
  const cl=subs.find(c=>c.o.will.topic.endsWith(hw.t.NET.me));cl.crash();
  for(let k=0;k<60;k++){T+=100;for(const X of [O,A2])X.t.frame(T);await tick(0)}
  for(const X of [O,A2])console.log(X.name,'after host crash:',X.els['lb-st'].textContent,'|',X.els['lb-host'].textContent.slice(0,22),'| st',X.t.NET.st,'| note',X.els['lb-note'].textContent);
 }
 process.exit(0);
})();
