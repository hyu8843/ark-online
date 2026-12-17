const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8');
let code=html.split("<script>")[1].split("</script>")[0];code=code.slice(0,code.lastIndexOf("}"))+";window.__t={render,step,newGame,get S(){return S},get R3(){return R3},shootDown,shootUp,press,toggleCam};}";
const M='createRadialGradient createLinearGradient arc arcTo rect beginPath clearRect closePath ellipse fill fillRect fillText lineTo measureText moveTo restore rotate save scale setLineDash setTransform stroke strokeRect strokeText translate quadraticCurveTo bezierCurveTo drawImage createPattern clip'.split(' ');
const P='lineCap letterSpacing fillStyle strokeStyle lineWidth font textAlign textBaseline globalAlpha shadowBlur shadowColor shadowOffsetX shadowOffsetY globalCompositeOperation lineJoin imageSmoothingEnabled filter'.split(' ');
const mk2d=()=>new Proxy({},{get:(t,k)=>{if(M.includes(k))return (...a)=>{for(const v of a)if(typeof v==='number'&&!isFinite(v))throw new Error('NaN arg to '+k);return k==='measureText'?{width:30}:k==='createRadialGradient'||k==='createLinearGradient'?{addColorStop(){}}:undefined};if(P.includes(k))return t[k];if(k==='canvas')return{};throw new Error('unknown ctx prop '+String(k))},set:(t,k,v)=>{if(!P.includes(k))throw new Error('set unknown '+k);t[k]=v;return true}});
const els={};
const mk=id=>els[id]||(els[id]={id,textContent:'',innerHTML:'',value:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return true}},addEventListener(){},getContext:()=>mk2d(),getBoundingClientRect:()=>({width:1200,height:670,left:0,top:0}),setAttribute(){},querySelectorAll:()=>[]});
const ctx={Image:class{addEventListener(){}},document:{getElementById:mk,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({width:0,height:0,getContext:()=>mk2d()}),fonts:{ready:Promise.resolve()}},addEventListener(){},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame(){},devicePixelRatio:2,navigator:{maxTouchPoints:0},Math,JSON,String,Number,Object,Array,console,Promise,Float32Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,Map,Set,WeakMap,Symbol,Error,parseInt,parseFloat,isFinite};
ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('node_modules/three/build/three.min.js','utf8'),ctx);
let renders=0;
ctx.THREE.WebGLRenderer=class{constructor(){this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8}}getContext(){return{}}setPixelRatio(){}setSize(){}render(s,c){renders++;s.updateMatrixWorld();}};
vm.runInContext(code,ctx);
const t=ctx.__t;console.log('R3',!!t.R3);
t.render(.016);t.newGame();
for(let i=0;i<60*90;i++){t.step(1/60);if(i%5===0)t.render(1/12);if(i===200)t.toggleCam();if(i===300)t.shootDown();if(i===340)t.shootUp();}
const S=t.S,R=t.R3;console.log('renders',renders,'meshes',R.pg.children.length,'cam',R.cam.position.toArray().map(v=>v|0),'ball',R.ball.position.toArray().map(v=>v|0),'score',S.score);
// project check
const v=new ctx.THREE.Vector3(0,0,0).project(R.cam);console.log('center proj',v.x.toFixed(2),v.y.toFixed(2));
