const fs=require('fs');
const src=fs.readFileSync(process.argv[2]||'index.html','utf8');
const code=src.match(/<script>\n([\s\S]*?)<\/script>/g).pop().replace(/<\/?script>/g,'');
function P(name){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return ()=>1;if(k==='then')return undefined;if(k==='length')return name.includes('Vector3')?()=>1:0;if(k===Symbol.iterator)return function*(){};if(k==='count')return 100;if(k==='array')return new Float32Array(3000);return P(name+'.'+String(k))},set(){return true},apply(){return P(name+'()')},construct(){return P('new '+name)}})}
global.THREE=P('THREE');
let errs=[];
global.document={addEventListener(){},getElementById:()=>P('el'),createElement:()=>P('el'),querySelector:()=>P('el')};
global.matchMedia=()=>({matches:false});global.ResizeObserver=function(){return{observe(){}}};
let n=0;global.requestAnimationFrame=f=>{if(n++<3)setTimeout(()=>f(performance.now()+16*n),0)};
global.fetch=()=>({then:()=>({then:()=>({catch(){}})})});global.devicePixelRatio=1;global.window={addEventListener(){}};
try{require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'camp-scene.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'camp-buildings.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'camp-streets.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'camp-vegetation.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'hero-motion.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'shop-furniture.js'),'utf8'));require('vm').runInThisContext(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]||'index.html'),'shop-planters.js'),'utf8'));new Function(code)();console.log('ran ok')}catch(e){console.log('ERR',e.stack.split('\n').slice(0,4).join('\n'))}
process.on('uncaughtException',e=>console.log('async ERR',e.stack.split('\n').slice(0,4).join('\n')));
