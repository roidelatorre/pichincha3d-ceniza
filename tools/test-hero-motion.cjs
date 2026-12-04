const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../hero-motion.js'),'utf8'));
// Check the actual two-bone endpoint across full walk and run cycles.
for(const run of [false,true]){
 let maxError=0;
 for(let k=0;k<400;k++){
  const state={phase:k/400,weight:1,run:run?1:0,speed:3};
  const pose=stepHeroMotion(state,{distance:0,dt:0,run,time:0});
  for(const leg of [pose.left,pose.right]){
   const z=-.246*Math.sin(leg.thigh)-.316*Math.sin(leg.thigh+leg.knee);
   const drop=.246*Math.cos(leg.thigh)+.316*Math.cos(leg.thigh+leg.knee);
   maxError=Math.max(maxError,Math.hypot(z-leg.z,drop-leg.drop));
   assert.ok(Number.isFinite(leg.ankle));assert.ok(leg.knee<=0,'Knee must bend backwards');
   if(leg.contact)assert.equal(leg.lift,0,'Contact foot must stay on the floor');
  }
 }
 assert.ok(maxError<.01,`Foot reach error: ${maxError}`);
}
// Cadence follows distance, independent of display refresh rate.
function advance(fps){const state=createHeroMotion();for(let k=0;k<fps*3;k++)stepHeroMotion(state,{distance:2/fps,dt:1/fps,run:false,time:k/fps});return state.phase;}
assert.ok(Math.abs(advance(30)-advance(120))<1e-10);
// A held direction against a wall cannot keep the feet cycling.
const state=createHeroMotion();for(let k=0;k<60;k++)stepHeroMotion(state,{distance:.04,dt:1/60,run:true,time:k/60});
const phase=state.phase;for(let k=0;k<120;k++)stepHeroMotion(state,{distance:0,dt:1/60,run:true,time:k/60});
assert.equal(state.phase,phase);assert.ok(state.weight<.001);assert.ok(state.run<.001);
console.log('Passed: walk/run joint reach, planted feet, distance-based cadence and blocked idle.');
