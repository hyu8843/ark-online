const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8').replace('try{R3=init3D()}catch(e){R3=null}','R3=null').replace('len:5,keys','len:1,keys');
let code=html.split("<script>")[1].split("</script>")[0];code=code.slice(0,code.lastIndexOf("}"))+";window.__t={frame,openLobby,hostStart,netLeave,passDown,passUp,shootDown,shootUp,press,held,tin,NET,get S(){return S},get CTX(){return CTX}};}";
const M='createRadialGradient createLinearGradient arc arcTo rect beginPath clearRect closePath ellipse fill fillRect fillText lineTo measureText moveTo restore rotate save scale setLineDash setTransform stroke strokeRect strokeText translate quadraticCurveTo bezierCurveTo drawImage createPattern clip'.split(' ');
const P='lineCap letterSpacing fillStyle strokeStyle lineWidth font textAlign textBaseline globalAlpha shadowBlur shadowColor shadowOffsetX shadowOffsetY globalCompositeOperation lineJoin imageSmoothingEnabled filter'.split(' ');
const mk2d=()=>new Proxy({},{get:(t,k)=>{if(M.includes(k))return (...a)=>{for(const v of a)if(typeof v==='number'&&!isFinite(v))throw new Error('NaN arg to '+k);return k==='measureText'?{width:30}:k==='createRadialGradient'||k==='createLinearGradient'?{addColorStop(){}}:undefined};if(P.includes(k))return t[k];if(k==='canvas')return{};throw new Error('unknown ctx prop '+String(k))},set:(t,k,v)=>{if(!P.includes(k))throw new Error('set unknown '+k);t[k]=v;return true}});
// shared room
const bus={peers:{},subs:[]};
function notify(){const list=Object.values(bus.peers);for(const s of bus.subs){s.cb({peers:list.map(p=>({peer:p.peer,kind:'viewer',sameTab:p.peer===s.me,presence:JSON.parse(JSON.stringify(p.presence))}))})}}
let queue=[];
function mkWorld(name){
 const els={};
 const mkEl=id=>({id,textContent:'',innerHTML:'',value:'',style:{},dataset:{},disabled:false,children:[],cls:new Set(),get classList(){const s=this.cls;return{add:c=>s.add(c),remove:c=>s.delete(c),toggle:(c,v)=>{if(v===undefined?!s.has(c):v)s.add(c);else s.delete(c)},contains:c=>s.has(c)}},handlers:{},addEventListener(e,f){(this.handlers[e]=this.handlers[e]||[]).push(f)},click(){if(this.onclick)this.onclick({});for(const f of this.handlers.click||[])f({preventDefault(){}})},append(...a){this.children.push(...a)},appendChild(a){this.children.push(a)},getContext:()=>mk2d(),getBoundingClientRect:()=>({width:1200,height:670,left:0,top:0}),setAttribute(k,v){this[k]=v},querySelectorAll:()=>[]});
 const mk=id=>els[id]||(els[id]=mkEl(id));
 const me='p_'+name;
 const room={presence(patch){const p=bus.peers[me]||(bus.peers[me]={peer:me,presence:{}});queue.push(()=>{Object.assign(p.presence,JSON.parse(JSON.stringify(patch)));MAXP=Math.max(MAXP,JSON.stringify(p.presence).length);if(JSON.stringify(p.presence).length>4096)throw new Error('presence too big '+JSON.stringify(p.presence).length)});return Promise.resolve()},
  onPeers(cb){bus.subs.push({me,cb})},onConnection(cb){cb(true)},peers(){return []}};
 const ctx={Image:class{addEventListener(){}},document:{getElementById:mk,querySelectorAll:()=>[],createElement:t=>t==='canvas'?{width:0,height:0,getContext:()=>mk2d()}:mkEl(t),fonts:{ready:Promise.resolve()}},addEventListener(){},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame(){},setTimeout(){},performance:{now:()=>T},devicePixelRatio:2,navigator:{maxTouchPoints:0},Math,JSON,String,Number,Object,Array,console,Promise,Float32Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,Map,Set,WeakMap,Symbol,Error,parseInt,parseFloat,isFinite,Date,
  claude:{use:async k=>k==='room'?room:null}};
 ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
 mk('o-name').value=name;mk('o-num').value='7';
 return {ctx,t:ctx.__t,els,me};
}
let T=0,MAXP=0;
const A=mkWorld('Ahost'),B=mkWorld('Bcli');
(async()=>{
 A.t.openLobby();B.t.openLobby();await new Promise(r=>setImmediate(r));
 const flush=()=>{const q=queue;queue=[];for(const f of q)f();if(q.length)notify()};
 flush();
 console.log('A me',A.t.NET.me,'B me',B.t.NET.me,'st',A.els['lb-st'].textContent,'|',B.els['lb-host'].textContent);
 // pick seats: A team0 slot10, B team1 slot 10
 const btn=(W,t,i)=>W.els['lb-'+t].children[i];
 btn(A,0,10).click();T+=1;btn(B,1,10).click();flush();
 console.log('A seat note:',A.els['lb-note'].textContent,'| B:',B.els['lb-note'].textContent,'| go:',A.els['lb-go'].textContent,A.els['lb-go'].disabled);
 // B tries A's seat
 console.log('B seat0-10 disabled',btn(B,0,10).disabled,btn(B,0,10).children[1].textContent);
 A.els['lb-go'].click();flush();
 console.log('A role',A.t.NET.role,'B role',B.t.NET.role,'B st',B.t.NET.st);
 const SA=()=>A.t.S,SB=()=>B.t.S;
 console.log('ctrl A',SA().ctrl.name,SA().ctrl.team,SA().ctrl.i,'B',SB()&&SB().ctrl.name,SB()&&SB().ctrl.team,'CTX',A.t.CTX.length);
 let errsArr=[],maxErr=0,errs=0,frames=0,bPasses=0,ownB=0,ballDiff=0;
 const dt=1/60;
 for(let f=0;f<60*60*3&&SA()&&SA().phase!=='end';f++){
  T+=dt*1000;
  // client AI-ish input: run toward ball, pass when owning
  const s=SB();if(s&&s.ctrl){const p=s.ctrl,b=s.b;const dx=b.x-p.x,dy=b.y-p.y,l=Math.hypot(dx,dy)||1;
   if(b.own===p){B.t.tin.dx=-1;B.t.tin.dy=0;ownB++;if(ownB%90===1){B.t.passDown('pass')}if(ownB%90===10){B.t.passUp('pass');bPasses++}}else{B.t.tin.dx=dx/l;B.t.tin.dy=dy/l}}
  try{A.t.frame(T);B.t.frame(T)}catch(e){errs++;if(errs<4)console.log('ERR',e.stack.split('\n').slice(0,4).join(' | '))}
  if(f%2===0)flush();
  frames++;
  if(s&&SA()&&f>30){for(let i=0;i<22;i++){const e=Math.hypot(SA().ps[i].x-s.ps[i].x,SA().ps[i].y-s.ps[i].y);errsArr.push(e);if(e>maxErr)maxErr=e}ballDiff=Math.max(ballDiff,Math.hypot(SA().b.x-s.b.x,SA().b.y-s.b.y))}
  if(f===60*20){const bp=SA().ps.find(p=>p.hum===B.me);console.log('host sees B player at',bp.x|0,bp.y|0,'ctl',!!bp.ctl,'client sees',s.ctrl.x|0,s.ctrl.y|0,'ball',SA().b.x|0,SA().b.y|0,'score',SA().score,SB().score)}
 }
 for(let f=0;f<120;f++){T+=16;A.t.frame(T);B.t.frame(T);if(f%2===0)flush()}
 errsArr.sort((a,b)=>a-b);console.log('posErr p50',errsArr[errsArr.length>>1]|0,'p95',errsArr[Math.floor(errsArr.length*.95)]|0,'p99',errsArr[Math.floor(errsArr.length*.99)]|0);
 const pb=SA().ps.find(p=>p.hum===B.me);
 console.log('frames',frames,'errs',errs,'phase',SA().phase,SB()&&SB().phase,'score',SA().score,SB()&&SB().score,'maxPosErr',maxErr|0,'maxBallErr',ballDiff|0,'B owned frames',ownB,'B passes',bPasses,'B seq on host',pb.ctl&&pb.ctl.seq);
 console.log('B end visible',B.els.end&&!B.els.end.cls.has('hide'),'endp has',/경기 종료/.test(B.els.endp.innerHTML),'again',B.els.again&&B.els.again.textContent);
 console.log('presence sizes',Object.values(bus.peers).map(p=>JSON.stringify(p.presence).length));
 console.log('max presence',MAXP);
 // round 2: both back to lobby, start again, then B leaves mid game
 A.els.again.click();B.els.again.click();flush();
 console.log('after lobby: A st',A.t.NET.st,'B st',B.t.NET.st,'A go',A.els['lb-go'].disabled,A.els['lb-note'].textContent);
 A.els['lb-go'].click();flush();for(let f=0;f<30;f++){T+=16;A.t.frame(T);B.t.frame(T);flush()}
 console.log('round2 B in game',B.t.NET.st,B.t.NET.role,!!SB());
 B.els['lb-out']&&0; B.t.netLeave();flush();
 for(let f=0;f<300;f++){T+=16;A.t.frame(T);flush()}
 const pb2=SA().ps.find(p=>p.name==='Bcli');console.log('B left: host ctl',pb2&&!!pb2.ctl,'CTX',A.t.CTX.length,'banner',A.els['bt']&&A.els['bt'].textContent);
 // B rejoins lobby, host quits -> fine; then test host vanishing during client game
 B.t.openLobby();await new Promise(r=>setImmediate(r));flush();
 console.log('B lobby note while game runs:',B.els['lb-note'].textContent);
 A.t.netLeave();flush();
 console.log('A left; B host label',B.els['lb-host'].textContent,'go hidden',B.els['lb-go'].cls.has('hide'));
 A.els.again && 0;
 // host vanishes mid game
 A.t.openLobby();await new Promise(r=>setImmediate(r));flush();
 const ba=B.els['lb-0'].children[3],bb=B.els['lb-1'].children[0];bb.click();A.els['lb-0'].children[10].click();flush();
 console.log('host now',B.t.NET.me<A.t.NET.me?'B':'A', 'A go hidden',A.els['lb-go'].cls.has('hide'),'B go hidden',B.els['lb-go'].cls.has('hide'));
 const H=A.els['lb-go'].cls.has('hide')?B:A,Cl=H===A?B:A;H.els['lb-go'].click();flush();for(let f=0;f<30;f++){T+=16;A.t.frame(T);B.t.frame(T);flush()}
 console.log('game2 roles',H.t.NET.role,Cl.t.NET.role,'client ctrl',Cl.t.S&&Cl.t.S.ctrl.i,Cl.t.S&&Cl.t.S.ctrl.team);
 delete bus.peers[H.me];notify();
 console.log('client after host gone: st',Cl.t.NET.st,'note',Cl.els['lb-note'].textContent);
})();
