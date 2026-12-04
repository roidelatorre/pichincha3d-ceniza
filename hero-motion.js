/* Distance-driven gait. Pure maths, no allocations of Three.js objects per frame. */
function createHeroMotion(){return{phase:0,weight:0,run:0,speed:0};}
function heroLegIK(z,drop,upper=.246,lower=.316){
 const reach=Math.min(upper+lower-.002,Math.max(Math.abs(upper-lower)+.002,Math.hypot(z,drop)));
 const clamp=n=>Math.max(-1,Math.min(1,n));
 const thigh=Math.atan2(-z,drop)+Math.acos(clamp((upper*upper+reach*reach-lower*lower)/(2*upper*reach)));
 const knee=-(Math.PI-Math.acos(clamp((upper*upper+lower*lower-reach*reach)/(2*upper*lower))));
 return{thigh,knee};
}
function stepHeroMotion(state,{distance,dt,run,time}){
 const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),damp=1-Math.exp(-dt*12);
 const actual=distance/Math.max(.001,dt);state.speed=mix(state.speed,actual,damp);
 state.run=mix(state.run,run&&actual>.1?1:0,1-Math.exp(-dt*8));
 state.weight=mix(state.weight,Math.min(1,actual/.7),damp);
 const r=state.run,w=state.weight,cycleLength=mix(1.10,2.05,r),duty=mix(.54,.32,r);
 if(distance>0)state.phase=(state.phase+distance/cycleLength)%1;
 const p=state.phase,angle=p*Math.PI*2;
 // Lower the pelvis slightly to leave room for bent knees; running has a short flight phase.
 const bob=(1-Math.cos(angle*2))*.5,bodyY=w*(mix(-.095,-.155,r)+bob*mix(.020,.055,r))+(1-w)*Math.sin(time*1.9)*.004;
 function leg(offset){const q=(p+offset)%1,contact=q<duty,progress=contact?q/duty:(q-duty)/(1-duty),travel=cycleLength*duty;
  let z,lift,pitch;
  if(contact){z=mix(-travel/2,travel/2,progress);lift=0;pitch=progress<.18?mix(.14,0,smooth(progress/.18)):progress>.76?mix(0,-.28,smooth((progress-.76)/.24)):0;}
  else{const swing=smooth(progress);z=mix(travel/2,-travel/2,swing);lift=Math.pow(Math.sin(Math.PI*progress),1.5)*mix(.105,.20,r);pitch=mix(-.28,.14,swing);}
  const drop=.56+bodyY-lift,ik=heroLegIK(z,drop);
  const thigh=mix(0,ik.thigh,w),knee=mix(-.035,ik.knee,w);
  return{thigh,knee,ankle:mix(0,-ik.thigh-ik.knee+pitch,w),contact,z,drop,lift};
 }
 const left=leg(0),right=leg(.5),swing=Math.cos(angle),arm=mix(.30,.61,r)*w;
 return{left,right,bodyY,bodyX:Math.sin(angle)*.012*w,pelvisYaw:swing*.045*w,pelvisRoll:Math.sin(angle)*.018*w,chestYaw:-swing*.065*w,chestLean:-mix(.025,.14,r)*w,
  armL:-swing*arm+.04,armR:swing*arm+.04,elbowL:.22+r*.72+Math.max(0,swing)*.13*w,elbowR:.22+r*.72+Math.max(0,-swing)*.13*w,armSpread:.065+r*.04,headYaw:(1-w)*Math.sin(time*.45)*.10,headPitch:mix(.01,.065,r)*w};
}
