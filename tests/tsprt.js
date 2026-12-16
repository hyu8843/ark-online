const fs=require('fs');const F=process.argv[2];
const src=fs.readFileSync('r3test.js','utf8');
const setup=src.split("const t=ctx.__t;")[0].replace(";window.__t={render,step,newGame,",";window.__t={held,tin,take,render,step,newGame,");
eval(setup+`
const t=ctx.__t;t.newGame();const S=t.S;for(let i=0;i<200;i++)t.step(1/60);S.phase='play';S.rs=null;const p=S.ctrl;
function joyFull(){t.tin.dx=1;t.tin.dy=0;t.tin.spr=Math.hypot(t.tin.dx,t.tin.dy)>.9&&${process.argv[3]==='old'?'true':'false'}}
function run(btn,sec){p.x=100;p.y=250;p.vx=p.vy=0;S.b.own=null;S.b.x=900;S.b.y=40;let mx=0,sum=0,n=0;
 for(let i=0;i<sec*60;i++){for(const q of S.ps)if(q!==p){q.x=-3000;q.y=-3000}joyFull();t.held.spr=btn;t.step(1/60);if(p.x>800)p.x=100;const v=Math.hypot(p.vx,p.vy);mx=Math.max(mx,v);sum+=v;n++}
 t.held.spr=false;t.tin.dx=0;t.tin.spr=false;return 'top '+mx.toFixed(0)+' avg '+(sum/n).toFixed(0)+' stamina '+p.st.toFixed(2)}
p.st=1;console.log('joystick only 3s ',run(false,3));
p.st=1;console.log('joystick+button 3s',run(true,3));
p.st=1;console.log('joystick only 40s',run(false,40));
console.log('then button 3s   ',run(true,3));
`);
