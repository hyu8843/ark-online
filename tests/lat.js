globalThis.JIT=process.argv[4]==null?null:+process.argv[4];
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8').replace('try{R3=init3D()}catch(e){R3=null}','R3=null').replace('len:5,keys','len:1,keys');
let code=html.split("<script>")[1].split("</script>")[0];code=code.slice(0,code.lastIndexOf("}"))+";window.__t={frame,openLobby,hostStart,netLeave,passDown,passUp,shootDown,shootUp,press,held,tin,NET,get S(){return S},get CTX(){return CTX}};}";
const M='createRadialGradient createLinearGradient arc arcTo rect beginPath clearRect closePath ellipse fill fillRect fillText lineTo measureText moveTo restore rotate save scale setLineDash setTransform stroke strokeRect strokeText translate quadraticCurveTo bezierCurveTo drawImage createPattern clip'.split(' ');
const P='lineCap letterSpacing fillStyle strokeStyle lineWidth font textAlign textBaseline globalAlpha shadowBlur shadowColor shadowOffsetX shadowOffsetY globalCompositeOperation lineJoin imageSmoothingEnabled filter'.split(' ');
const mk2d=()=>new Proxy({},{get:(t,k)=>{if(M.includes(k))return (...a)=>k==='measureText'?{width:30}:k==='createRadialGradient'||k==='createLinearGradient'?{addColorStop(){}}:undefined;if(P.includes(k))return t[k];if(k==='canvas')return{};throw new Error('unknown ctx prop '+String(k))},set:(t,k,v)=>{t[k]=v;return true}});
let T=1e6;const Q=[];const RCV={};let BYTES=0,MSGS=0;
const timers=[];let tid=0;
const reg={};// id->peer
class Ev{constructor(){this.h={}}on(e,f){(this.h[e]=this.h[e]||[]).push(f)}fire(e,...a){for(const f of this.h[e]||[])f(...a)}}
class Conn extends Ev{constructor(peer,remote){super();this.peer=remote;this.open=false;this.other=null;this.owner=peer}send(m){if(!this.open)return;const s=JSON.stringify(m);BYTES+=s.length;MSGS++;const o=this.other;Q.push(()=>{if(o.open)o.fire('data',JSON.parse(s))})}close(){if(!this.open&&!this.other)return;const o=this.other;this.open=false;Q.push(()=>this.fire('close'));if(o&&o.open){o.open=false;Q.push(()=>o.fire('close'))}}}

const subs=[];// {cl}
function match(f,t){const a=f.split('/'),b=t.split('/');if(a.length!==b.length)return false;return a.every((x,i)=>x==='+'||x===b[i])}
class FCl extends Ev{constructor(url,o){super();this.o=o;this.subs=[];this.connected=false;subs.push(this);Q.push(()=>{this.connected=true;this.fire('connect')})}
 subscribe(ts,o,cb){this.subs.push(...[].concat(ts));Q.push(()=>cb&&cb(null))}
 unsubscribe(ts){for(const t of [].concat(ts)){const i=this.subs.indexOf(t);if(i>=0)this.subs.splice(i,1)}}
 publish(t,p){if(!this.connected)return;BYTES+=p.length;MSGS++;const D=globalThis.LAT||0;for(const c of subs)if(c.connected&&c.subs.some(f=>match(f,t))){RCV[subs.indexOf(c)]=(RCV[subs.indexOf(c)]||0)+1;const go=()=>{if(c.connected)c.fire("message",t,p)};if(D)timers.push({id:++tid,at:T+D+Math.random()*(globalThis.JIT==null?D*.3:globalThis.JIT),f:go,rep:0});else Q.push(go)}}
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
 T+=50;B.t.openLobby();await flush();await tick(10);T+=50;C.t.openLobby();await flush();await tick(600);
 btn(A,0,10).click();await tick(5);btn(B,1,10).click();await tick(5);btn(C,0,9).click();await tick(20);
 A.els['lb-go'].click();await tick(20);
 globalThis.LAT=+process.argv[3]||120;
 const run=async n=>{for(let i=0;i<n;i++){T+=1000/60;A.t.frame(T);B.t.frame(T);C.t.frame(T);await tick(0)}};
 await run(60*4);for(let k=0;k<600&&A.t.S.phase!=='play';k++)await run(1);await run(30);
 for(const k in RCV)RCV[k]=0;const t0=T;
 const bp=()=>B.t.S.ctrl,hp=()=>A.t.S.ps[B.t.S.ps.indexOf(B.t.S.ctrl)];
 console.log('phase',A.t.S.phase,B.t.S.phase,'B ctrl',bp().team,bp().i);
 // B: zigzag input, measure reaction
 const seq=[[1,0],[0,0],[-1,0],[0,1],[0,0],[0,-1],[1,1],[0,0]];let resp=[],jit=[],errs=[];
 for(const [dx,dy] of seq){
  B.t.tin.dx=dx;B.t.tin.dy=dy;let firstB=-1,firstH=-1;const pb0={x:bp().vx,y:bp().vy},ph0={x:hp().vx,y:hp().vy};let lastX=bp().x,lastY=bp().y,lastV=null;
  for(let f=0;f<60;f++){await run(1);
   const vb=bp(),vh=hp();const want=(v,o)=>dx||dy?(v.vx*dx+v.vy*dy)>40:Math.hypot(v.vx,v.vy)<40;
   if(firstB<0&&want(vb))firstB=f;if(firstH<0&&want(vh))firstH=f;
   const sp=Math.hypot(vb.x-lastX,vb.y-lastY)*60;if(lastV!=null&&f>20)jit.push(Math.abs(sp-lastV));lastV=sp;lastX=vb.x;lastY=vb.y;
  }
  errs.push(Math.hypot(bp().x-hp().x,bp().y-hp().y)|0);
  resp.push(`${dx},${dy}: me ${firstB}f host ${firstH}f`);
 }
 B.t.tin.dx=0;B.t.tin.dy=0;await run(90);
 {// smoothness of other players on B's screen
  const sb=B.t.S,sa=A.t.S,mi=sb.ps.indexOf(sb.ctrl);let prev=null,prev2=null,acc=[],err=[];
  for(let f=0;f<60*10;f++){await run(1);const cur=sb.ps.map(p=>[p.x,p.y]);
   if(prev&&prev2)for(let i=0;i<22;i++){if(i===mi)continue;const ax=cur[i][0]-2*prev[i][0]+prev2[i][0],ay=cur[i][1]-2*prev[i][1]+prev2[i][1];const v=Math.hypot(ax,ay)*3600;if(v<5e4)acc.push(v)}
   for(let i=0;i<22;i++)if(i!==mi)err.push(Math.hypot(sb.ps[i].x-sa.ps[i].x,sb.ps[i].y-sa.ps[i].y));
   prev2=prev;prev=cur}
  acc.sort((a,b)=>a-b);err.sort((a,b)=>a-b);
  console.log('others: accel p50',acc[acc.length>>1]|0,'p95',acc[Math.floor(acc.length*.95)]|0,'p99',acc[Math.floor(acc.length*.99)]|0,'| pos err vs host p50',err[err.length>>1]|0,'p95',err[Math.floor(err.length*.95)]|0,'D',B.t.NET.D|0)}
 jit.sort((a,b)=>a-b);
 console.log('LAT',globalThis.LAT,'ms one-way');console.log(resp.join(' | '));
 console.log('end-of-segment err (moving pred vs host)',errs.join(','),'settled err',Math.hypot(bp().x-hp().x,bp().y-hp().y).toFixed(1),'rtt est',B.t.NET.rtt|0);
 console.log('speed jitter p50',jit[jit.length>>1]|0,'p95',jit[Math.floor(jit.length*.95)]|0);
 const secs=(T-t0)/1000;console.log('msgs/s received: host',(RCV[0]/secs)|0,'B',(RCV[1]/secs)|0,'C',(RCV[2]/secs)|0);
 process.exit(0);
})();
