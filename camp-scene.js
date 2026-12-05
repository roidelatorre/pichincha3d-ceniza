/* Static, hand-built Oroño camp. All dimensions are metres. */
function buildCenizaCamp({T,GU,parent,origin,blocks,fires}){
 const group=new T.Group();group.name='Campamento de Oroño';parent.add(group);
 const ground=.3,U=d=>origin+d,Z=v=>-v;
 let seed=13791;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors=new Map();const mat=(color)=>{if(!colors.has(color))colors.set(color,new T.MeshLambertMaterial({color}));return colors.get(color);};
 const mesh=(geo,material,x=0,y=0,z=0,ry=0)=>{const m=new T.Mesh(geo,material.isMaterial?material:mat(material));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;group.add(m);return m;};
 const box=(w,h,d,c,x,y,z,ry=0)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,ry);
 const cylinder=(a,b,h,c,x,y,z)=>mesh(new T.CylinderGeometry(a,b,h,12),c,x,y,z);
 const beam=(a,b,r,c)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),delta=bv.clone().sub(av);const m=mesh(new T.CylinderGeometry(r,r,delta.length(),8),c,...av.clone().add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;};
 const texture=(draw,w=256,h=256)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 const fabricTexture=texture((c,w,h)=>{
  c.fillStyle='#b5ae92';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=2){c.fillStyle=y%4?'#a69e8445':'#e3dbc02b';c.fillRect(0,y,w,1);}
  for(let x=0;x<w;x+=3){c.fillStyle='#484a3720';c.fillRect(x,0,1,h);}
  for(let k=0;k<1800;k++){c.fillStyle=k%2?'#4d4a3633':'#e5ddba33';c.fillRect(random()*w,random()*h,1+random()*2,1);}
  c.fillStyle='#494a3330';c.fillRect(8,120,62,42);c.strokeStyle='#d6c8a1';c.lineWidth=1;c.setLineDash([3,3]);c.strokeRect(10,122,58,38);
  c.strokeStyle='#564f38';c.setLineDash([]);c.beginPath();c.moveTo(0,8);c.lineTo(w,8);c.stroke();
 });
 const fabricCache=new Map();const fabric=color=>{if(!fabricCache.has(color))fabricCache.set(color,new T.MeshLambertMaterial({map:fabricTexture,color,side:T.DoubleSide}));return fabricCache.get(color);};
 const rustTexture=texture((c,w,h)=>{
  c.fillStyle='#a8a898';c.fillRect(0,0,w,h);
  for(let k=0;k<140;k++){const x=random()*w,y=random()*h,r=2+random()*18;c.fillStyle=['#6e412c99','#ad6a3e88','#3f41334d'][k%3];c.beginPath();c.ellipse(x,y,r,r*(.3+random()),0,0,7);c.fill();}
  for(let k=0;k<1200;k++){c.fillStyle=k%2?'#292e2545':'#c6c2a45c';c.fillRect(random()*w,random()*h,.8,2+random()*9);}
  c.fillStyle='#5e3e2980';c.fillRect(0,h-14,w,14);
 });
 const metalCache=new Map();const metal=color=>{if(!metalCache.has(color))metalCache.set(color,new T.MeshLambertMaterial({map:rustTexture,color,side:T.DoubleSide}));return metalCache.get(color);};
 const bark=texture((c,w,h)=>{c.fillStyle='#65513b';c.fillRect(0,0,w,h);for(let i=0;i<1200;i++){c.fillStyle=i%2?'#2d302572':'#b29a6647';c.fillRect(random()*w,random()*h,1+random()*2,5+random()*44);}});
 const wood=new T.MeshLambertMaterial({map:bark,color:0xa49a7a});
 // One baked surface keeps the refuge readable on mobile without thousands of ground objects.
 const groundMap=texture((c,w,h)=>{
  const X=du=>(du+8)/16*w,Y=v=>(118-v)/86*h;
  c.fillStyle='#57573b';c.fillRect(0,0,w,h);
  for(let k=0;k<1900;k++){const x=random()*w,y=random()*h;c.fillStyle=['#333e2c20','#9a8b5630','#7b785227','#282f222b'][k%4];c.beginPath();c.ellipse(x,y,2+random()*24,4+random()*48,random()*3,0,7);c.fill();}
  // The former cycle lane is still legible below dust, repairs and weathering.
  c.fillStyle='#736b5c';c.fillRect(X(-1.3),0,w*2.6/16,h);
  for(let k=0;k<350;k++){c.fillStyle=k%2?'#3d41352b':'#b1a18522';c.fillRect(X(-1.3)+random()*w*2.6/16,random()*h,2+random()*8,3+random()*20);}
  c.strokeStyle='#a59d793c';c.lineWidth=2;c.setLineDash([17,32]);for(const du of [-1.17,1.17]){c.beginPath();c.moveTo(X(du),0);c.lineTo(X(du),h);c.stroke();}c.setLineDash([]);
  // Trampled routes connect the camp's actual entrances, keeping their natural irregular edges.
  const routes=[[[0,37],[0,106],.62],[[0,66.5],[4.3,66.5],.7],[[0,64],[-4.2,64],.7],[[0,79],[-3,82],.6],[[0,95],[3,97],.6],[[0,96],[-2.8,98],.6],[[0,69],[-8,69],.72]];
  for(const [a,b,width]of routes)for(let j=9;j>=0;j--){c.strokeStyle=j>5?'rgba(91,77,52,.045)':'rgba(108,94,67,.12)';c.lineWidth=(width+j*.06)*w/16;c.lineCap='round';c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.quadraticCurveTo(X((a[0]+b[0])/2+.12),Y((a[1]+b[1])/2),X(b[0]),Y(b[1]));c.stroke();}
  for(let k=0;k<42000;k++){const du=random()*16-8,v=32+random()*86,x=X(du),y=Y(v);if(Math.abs(du)<1.35)continue;c.strokeStyle=['#89925d88','#a89b6866','#313d2c88','#777d4666'][k%4];c.lineWidth=.5+random()*.7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+random()*2,y-1,x+random()*4-2,y-2-random()*5);c.stroke();}
  // Pale ash, small twigs and leaf litter collect at shelters rather than covering every surface.
  for(const [du,v]of [[4.3,63],[-4.2,61.5],[-4.1,46],[4.2,97],[-4.3,98],[-5.1,82]])for(let k=0;k<160;k++){const x=X(du+(random()-.5)*5),y=Y(v+(random()-.5)*7);c.fillStyle=k%4?'#aca08355':'#252c2244';c.fillRect(x,y,.5+random()*1.4,1+random()*3);}
  for(let v=39;v<106;v+=1.2)for(const side of [-1,1]){c.fillStyle='#34392e55';c.beginPath();c.ellipse(X(side*.19),Y(v+side*.2),1.4,3,side*.12,0,7);c.fill();}
 },768,2048);
 const terrain=mesh(new T.PlaneGeometry(16,86),new T.MeshLambertMaterial({map:groundMap}),U(0),.324,Z(75));terrain.rotation.x=-Math.PI/2;terrain.castShadow=false;
 // Curved surfaces with UVs: cloth follows gravity; corrugation has actual depth.
 function surface(nu,nv,point,material){const positions=[],uv=[],indices=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){positions.push(...point(i/nu,j/nv));uv.push(i/nu,j/nv);}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;indices.push(a,b,a+1,a+1,b,b+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return mesh(geo,material);}
 const rope=(points)=>{const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(curve,10,.012,4,false),mat(0x9b916c));};
 const peg=(x,v)=>beam([x,ground,Z(v)],[x+.05,ground+.19,Z(v-.07)],.025,0x554132);
 function tent(du,v,w,length,eave,peak,color){const x=U(du),front=v+length/2,back=v-length/2;
  // Roof panels and lower sidewalls are separate fabric sheets, not a solid prism.
  for(const sign of [-1,1]){
   surface(12,20,(s,t)=>[x+sign*(w/2+.1)*s,ground+peak-(peak-eave)*s-.12*Math.sin(Math.PI*s)*Math.sin(Math.PI*t)+.018*Math.sin(t*40)*s,Z(back+length*t)],fabric(color));
   if(eave>.1){
    const wall=(s,t)=>[x+sign*(w/2+.07*Math.sin(s*24)*Math.sin(Math.PI*t)),ground+.035+(eave-.035)*t,Z(back+length*s)];
    for(const [s0,s1,t0,t1]of [[0,.34,0,1],[.66,1,0,1],[.34,.66,0,.34],[.34,.66,.81,1]])surface(10,6,(s,t)=>wall(s0+(s1-s0)*s,t0+(t1-t0)*t),fabric(color));
    // Real recessed ventilation opening with a rolled flap, not a painted window.
    const insetX=x+sign*(w/2-.065),low=ground+.035+(eave-.035)*.34,high=ground+.035+(eave-.035)*.81;
    surface(6,4,(s,t)=>[insetX,low+(high-low)*t,Z(back+length*(.34+.32*s))],fabric(0x252d23));
    for(let q=1;q<9;q++)beam([insetX,low,Z(back+length*(.34+.032*q))],[insetX,high,Z(back+length*(.34+.032*q))],.006,0x5c6652);
    const flap=mesh(new T.CylinderGeometry(.065,.065,length*.35,10),fabric(0xa29a77),x+sign*(w/2+.07),high+.04,Z(v));flap.rotation.x=Math.PI/2;
    for(const f of [.37,.63])rope([[x+sign*(w/2+.08),high+.11,Z(back+length*f)],[x+sign*(w/2+.15),high-.11,Z(back+length*f)]]);
   }
   // Front curtains leave a real open doorway. The rolled edges stand away from the jamb.
   surface(6,10,(s,t)=>[x+sign*(.45+(w/2-.45)*s),ground+.025+(peak-(peak-eave)*(.45+(w/2-.45)*s)/(w/2)-.025)*t,Z(front)+.06*Math.sin(t*9+s*7)],fabric(color));
   beam([x+sign*.46,ground+.04,Z(front)],[x+sign*.46,ground+peak-.38,Z(front)],.055,fabric(color));
   for(const f of [.13,.87]){const z=back+length*f;rope([[x+sign*w/2,ground+eave,Z(z)],[x+sign*(w/2+.6),ground+eave*.4,Z(z+.08)],[x+sign*(w/2+1.15),ground+.04,Z(z+.15)]]);peg(x+sign*(w/2+1.15),z+.15);}
  }
  surface(10,10,(s,t)=>{const px=(s-.5)*w;return [x+px,ground+(peak-(peak-eave)*Math.abs(px)/(w/2))*t,Z(back)];},fabric(color));
  box(w-.15,.05,length-.1,0x292e24,x,ground+.04,Z(v));
  for(const z of [front,back])beam([x,ground,Z(z)],[x,ground+peak+.06,Z(z)],.035,wood);
  beam([x,ground+peak,Z(front+.07)],[x,ground+peak,Z(back-.07)],.035,wood);
  // Bedrolls and boots remain inside the collision footprint.
  const bed=mesh(new T.SphereGeometry(1,12,8),fabric(0x8d8669),x+w*.23,ground+.17,Z(v));bed.scale.set(w*.2,.13,length*.36);
  const pillow=mesh(new T.SphereGeometry(1,10,6),fabric(0xc4b9a0),x+w*.23,ground+.29,Z(back+.6));pillow.scale.set(.3,.10,.2);
  for(const s of [-1,1]){const boot=mesh(new T.SphereGeometry(1,8,6),0x342d26,x+s*.15,ground+.1,Z(front-.25));boot.scale.set(.1,.12,.2);}
  // Sewn roof panels and tension seams follow the same sag as the canvas.
  for(const sign of [-1,1])for(const t of [.07,.32,.64,.93]){
   const pts=[];for(let j=0;j<=8;j++){const s=j/8;pts.push([x+sign*(w/2+.1)*s,ground+peak-(peak-eave)*s-.12*Math.sin(Math.PI*s)*Math.sin(Math.PI*t)+.014,Z(back+length*t)]);}
   rope(pts);
  }
  // Folded entrance ties and a repaired cloth patch sit off the canvas surface.
  for(const sign of [-1,1]){
   const tie=mesh(new T.TorusGeometry(.055,.014,4,10),0x5b5943,x+sign*(w/2-.08),ground+eave+.05,Z(front));
   rope([[x+sign*(w/2-.08),ground+eave,Z(front)],[x+sign*(w/2+.2),ground+eave-.19,Z(front+.12)],[x+sign*(w/2+.35),ground+eave-.1,Z(front+.17)]]);
  }
  if(w>3)surface(6,8,(s,t)=>{const a=.45+s*.25,b=.32+t*.18;return[x+(w/2+.1)*a,ground+peak-(peak-eave)*a-.12*Math.sin(Math.PI*a)*Math.sin(Math.PI*b)+.025,Z(back+length*b)];},fabric(0x9a9270));
  blocks.push([x-w/2-.1,x+w/2+.1,back-.1,front+.1]);
 }
 tent(4.3,63,3.4,5.4,1.25,2.65,0x777b4e);
 tent(-4.2,61.5,2.4,3.4,.08,1.6,0xb66a3f);
 // Lean-to: a hanging tarp stretched between four attachment points.
 {const x0=U(-2.6),x1=U(-6.6),v=82,L=5;
  surface(20,24,(s,t)=>[x0+(x1-x0)*s,ground+2.45*(1-s)+.2*s-.32*Math.sin(Math.PI*s)*Math.sin(Math.PI*t)+.045*Math.sin(t*42)*Math.sin(Math.PI*s),Z(v-L/2+L*t)],fabric(0x4b6872));
  for(const end of [-1,1]){const vv=v+end*L/2;beam([x0,ground,Z(vv)],[x0,ground+2.5,Z(vv)],.045,wood);rope([[x0,ground+2.45,Z(vv)],[x0+.18,ground+1,Z(vv+end*.7)],[x0+.3,ground+.05,Z(vv+end*1.25)]]);peg(x0+.3,vv+end*1.25);}
  for(const vv of [v-1.15,v+1.15]){const bed=mesh(new T.SphereGeometry(1,12,8),fabric(0x9a927b),U(-5.1),ground+.14,Z(vv));bed.scale.set(.7,.13,.96);}
  blocks.push([U(-6.8),U(-5.4),v-L/2,v+L/2]);
 }
 function sheet(w,h,color,x,y,z,ry=0,roof=false){const m=surface(Math.ceil(w*24),6,(s,t)=>[(s-.5)*w,(t-.5)*h,.026*Math.sin(s*w*36)+.008*Math.sin(t*19)],metal(color));m.position.set(x,y,z);m.rotation.y=ry;if(roof)m.rotation.x=-Math.PI/2;return m;}
 function shack(du,v,w,d,h,doorSide){const x=U(du);
  for(const sign of [-1,1])for(let k=0;k<3;k++)sheet(w/3+.07,h, k===1?0x9d9b83:0x777b70,x-w/2+(k+.5)*w/3,ground+h/2,Z(v+sign*d/2));
  for(let k=0;k<3;k++)sheet(d/3+.07,h,0x999084,x-doorSide*w/2,ground+h/2,Z(v-d/2+(k+.5)*d/3),Math.PI/2);
  for(const sign of [-1,1])sheet((d-.95)/2,h,0x8e9180,x+doorSide*w/2,ground+h/2,Z(v+sign*(d+.95)/4),Math.PI/2);
  // Timber corner uprights and lintel give the open entrance a real thickness.
  for(const a of [-1,1])for(const b of [-1,1])beam([x+a*w/2,ground,Z(v+b*d/2)],[x+a*w/2,ground+h+.1,Z(v+b*d/2)],.055,wood);
  beam([x+doorSide*w/2,ground+h,Z(v-.55)],[x+doorSide*w/2,ground+h,Z(v+.55)],.055,wood);
  const door=sheet(.9,h-.15,0x6c6556,x+doorSide*(w/2+.24),ground+(h-.15)/2,Z(v+.7),Math.PI/2+doorSide*.65);
  for(let k=0;k<3;k++){const roof=sheet((w+.6)/3+.1,d+.55,k%2?0x9b8b75:0x8a8d7b,x-(w+.6)/2+(k+.5)*(w+.6)/3,ground+h+.12+.07*(k-1),Z(v),0,true);roof.rotation.z=-.07;}
  box(w-.1,.08,d-.1,wood,x,ground+.06,Z(v));
  for(const a of [-.25,.3]){const stone=mesh(new T.DodecahedronGeometry(.18,0),0x807b69,x+a*w,ground+h+.35,Z(v+d*.25));stone.scale.y=.6;}
  blocks.push([x-w/2-.1,x+w/2+.1,v-d/2-.1,v+d/2+.1]);
 }
 shack(-4.1,46,3.2,3.4,2.3,1);shack(4.2,97,3.4,3.6,2.4,-1);shack(-4.3,98,2.8,3,2.1,1);
 // Trampled dirt stays around the hearth and shelter edges, with a ragged alpha edge.
 const dirt=texture((c,w,h)=>{c.clearRect(0,0,w,h);const gradient=c.createRadialGradient(w/2,h/2,18,w/2,h/2,w*.49);gradient.addColorStop(0,'#3b3026f5');gradient.addColorStop(.65,'#514535e0');gradient.addColorStop(.86,'#65533d88');gradient.addColorStop(1,'#65533d00');c.fillStyle=gradient;c.fillRect(0,0,w,h);for(let k=0;k<220;k++){const x=random()*w,y=random()*h;if(Math.hypot(x-w/2,y-h/2)>w*.43)continue;c.fillStyle=k%2?'#91816c20':'#1c201620';c.beginPath();c.ellipse(x,y,1+random()*5,.5+random()*2,random()*3,0,7);c.fill();}});
 const dirtMat=new T.MeshLambertMaterial({map:dirt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const patch=(du,v,w,d)=>{const m=mesh(new T.PlaneGeometry(w,d),dirtMat,U(du),ground+.05,Z(v));m.rotation.x=-Math.PI/2;m.castShadow=false;};
 patch(0,72,8.8,8);patch(4.3,66.5,4,3);patch(-4.2,64,3,2.4);patch(-4.5,82,4,6);
 // Hearth with irregular stones, actual charred logs, embers, and an open cooking pot.
 const rock=new T.DodecahedronGeometry(1,1);
 for(let i=0;i<15;i++){const a=i/15*Math.PI*2,m=mesh(rock,0x7a7466,U(Math.cos(a)*1.03),ground+.13,Z(72+Math.sin(a)*1.03),a);m.scale.set(.24+random()*.08,.14,.21);}
 cylinder(.84,.87,.035,0x25211b,U(0),ground+.035,Z(72));
 for(const a of [-.65,.55,1.4])beam([U(-.6*Math.cos(a)),ground+.13,Z(72-.6*Math.sin(a))],[U(.6*Math.cos(a)),ground+.19,Z(72+.6*Math.sin(a))],.085,0x30271e);
 const ember=new T.MeshBasicMaterial({color:0xd66223});for(let i=0;i<19;i++){const a=random()*6.28,r=random()*.62;const m=mesh(rock,ember,U(Math.cos(a)*r),ground+.09,Z(72+Math.sin(a)*r));m.scale.set(.04,.022,.025);}
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;beam([U(Math.cos(a)*.72),ground,Z(72+Math.sin(a)*.72)],[U(0),ground+2.05,Z(72)],.026,0x393a32);}
 beam([U(0),ground+2.04,Z(72)],[U(0),ground+1.34,Z(72)],.012,0x34332b);
 const pot=new T.MeshLambertMaterial({color:0x464b45,side:T.DoubleSide});
 cylinder(.28,.23,.32,pot,U(0),ground+1.12,Z(72));
 const soup=mesh(new T.CircleGeometry(.255,20),0x242a17,U(0),ground+1.285,Z(72));soup.rotation.x=-Math.PI/2;
 const handle=mesh(new T.TorusGeometry(.29,.014,5,18,Math.PI),0x292d28,U(0),ground+1.27,Z(72));
 for(const [a,L] of [[.4,2.2],[2.2,1.8],[3.9,2.1]]){const cx=U(Math.cos(a)*2.5),cz=Z(72+Math.sin(a)*2.5),dx=Math.cos(a+Math.PI/2)*L/2,dz=Math.sin(a+Math.PI/2)*L/2;beam([cx-dx,ground+.21,cz-dz],[cx+dx,ground+.21,cz+dz],.21,wood);}
 // Supplies are grouped at the shelters, away from the open walking corridor.
 function crate(du,v,y=0){y+=.18;const x=U(du);for(const s of [-1,1])for(let k=0;k<4;k++){box(.68,.105,.035,wood,x,ground+y+.10+k*.12,Z(v+s*.3));box(.035,.105,.6,wood,x+s*.34,ground+y+.10+k*.12,Z(v));}for(const s of [-1,1])box(.06,.54,.64,wood,x+s*.24,ground+y+.28,Z(v));box(.65,.04,.58,0x393629,x,ground+y+.05,Z(v));}
 for(const [du,v,n] of [[6.3,52,3],[-6.5,90,2],[2.4,99,2],[6.4,74,2]])for(let k=0;k<n;k++)crate(du+(k%2)*.08,v,k*.54);
 for(const [du,v,color] of [[-1.7,44,0x54717a],[-1.9,45.2,0x53696a],[6.6,92,0x8a6142]]){const x=U(du);cylinder(.31,.32,.9,metal(color),x,ground+.45,Z(v));for(const h of [.16,.72])cylinder(.325,.325,.035,0x4f5146,x,ground+h,Z(v));}
 const kitchenX=U(4.6),kitchenV=75;for(let i=0;i<5;i++)box(.35,.065,.9,wood,kitchenX-.72+i*.36,ground+.85,Z(kitchenV));for(const a of [-.78,.78])for(const b of [-.35,.35])beam([kitchenX+a,ground,Z(kitchenV+b)],[kitchenX+a,ground+.85,Z(kitchenV+b)],.035,wood);
 blocks.push([kitchenX-.95,kitchenX+.95,kitchenV-.5,kitchenV+.5]);
 cylinder(.14,.14,.23,0x8e9386,kitchenX-.45,ground+1,Z(kitchenV));cylinder(.07,.07,.28,0x546349,kitchenX+.25,ground+1,Z(kitchenV-.2));
 const mug=mesh(new T.TorusGeometry(.09,.015,6,12),0x83877c,kitchenX-.61,ground+1.03,Z(kitchenV));
 // Laundry has folds and curved hems, rather than flat cards.
 for(const v of [79,90])beam([U(3.2),ground,Z(v)],[U(3.2),ground+2.2,Z(v)],.045,wood);
 rope([[U(3.2),ground+2.1,Z(79)],[U(3.2),ground+1.85,Z(84.5)],[U(3.2),ground+2.1,Z(90)]]);
 for(let k=0;k<6;k++){const v=80+k*1.55,top=ground+1.89+Math.abs(v-84.5)*.035;surface(8,8,(s,t)=>[U(3.2)+Math.sin(s*18)*.04*t,top-.85*t+.025*Math.sin(s*12)*t,Z(v+(s-.5)*.75)],fabric([0xb4ab93,0x687369,0x7c6256][k%3]));}
 // The courier's bicycle leans against the main tent, outside the walking lane.
 {const first=group.children.length;
  for(const x of [-.55,.55]){const tire=mesh(new T.TorusGeometry(.33,.033,6,20),0x292b24,x,.35,0);mesh(new T.TorusGeometry(.29,.011,4,20),0x8c8d79,x,.35,0);for(let k=0;k<10;k++){const a=k*Math.PI/5;beam([x,.35,0],[x+.29*Math.cos(a),.35+.29*Math.sin(a),0],.004,0x858875);}}
  for(const [a,b] of [[[-.55,.35,0],[-.05,.37,0]],[[-.05,.37,0],[.45,.79,0]],[[-.05,.37,0],[-.15,.83,0]],[[-.15,.83,0],[.4,.81,0]],[[.55,.35,0],[.45,.81,0]],[[-.55,.35,0],[-.15,.83,0]],[[.45,.81,0],[.42,1,0]]])beam(a,b,.023,0x854c37);
  beam([.42,.99,-.22],[.42,.99,.22],.018,0x3e4237);box(.25,.06,.14,0x353b31,-.15,.87,0);box(.40,.34,.36,wood,-.48,.86,0);
  const frame=new T.Object3D();frame.position.set(U(2.2),ground,Z(67.6));frame.rotation.set(0,Math.PI/2+.15,-.16);frame.updateMatrix();for(const m of group.children.slice(first))m.applyMatrix4(frame.matrix);
 }
 // Rounded, compressed sandbags form two barriers, preserving the central lane.
 const bagGeo=new T.SphereGeometry(1,10,6),bagMat=fabric(0x9b9071);
 for(const v of [38,107])for(const s of [-1,1]){
  for(let row=0;row<3;row++)for(let k=0;k<9-row;k++){const du=s*(2+k*.66+row*.33);if(Math.abs(du)>7.6)continue;const m=mesh(bagGeo,bagMat,U(du),ground+.14+row*.24,Z(v+(row%2)*.1),.06*Math.sin(k*13));m.scale.set(.40,.16,.25);}
  blocks.push([U(s*1.7),U(s*7.8),v-.6,v+.5]);
 }
 // A weathered wooden camp sign stands above the walking gap.
 const signT=texture((c,w,h)=>{c.fillStyle='#514b38';c.fillRect(0,0,w,h);for(let i=0;i<180;i++){c.fillStyle='#292d2244';c.fillRect(random()*w,random()*h,random()*38,1);}c.fillStyle='#e1d2a9';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('REFUGIO OROÑO',w/2,40);c.font='16px sans-serif';c.fillText('AGUA · FUEGO · DESCANSO',w/2,70);},512,96);
 box(2.7,.58,.07,new T.MeshLambertMaterial({map:signT}),U(0),ground+2.7,Z(37.7));for(const s of [-1,1])beam([U(s*1.25),ground,Z(37.8)],[U(s*1.25),ground+2.95,Z(37.8)],.045,wood);
 // A bench repaired with mismatched boards; a broken end stays inside its footprint.
 {const x=U(5.9),v=87.5;for(const z of [-.62,.62]){box(.48,.06,.09,0x45483d,x,ground+.10,Z(v+z));for(const dx of [-.18,.18])box(.045,.44,.055,0x45483d,x+dx,ground+.25,Z(v+z));}
  for(let k=0;k<4;k++){const length=k===0?.96:1.7;box(.095,.055,length,wood,x-.19+k*.12,ground+.49,Z(v+(k===0?.25:0)));}
  for(const z of [-.65,.65]){const post=box(.055,.6,.055,0x45483d,x+.25,ground+.64,Z(v+z));post.rotation.z=-.10;}
  for(let k=0;k<2;k++){const m=box(.055,.12,1.7,wood,x+.29,ground+.69+k*.19,Z(v));m.rotation.z=-.10;}
  const broken=box(.095,.04,.68,wood,x-.12,ground+.03,Z(v-.58),.35);broken.rotation.x=.04;
  blocks.push([x-.34,x+.38,v-.95,v+.95]);
 }
 // Storage sits on real slatted pallets, with stacked supplies rather than scattered flat props.
 function pallet(du,v,w=1.65,d=1.25){
  const x=U(du);for(const z of [-d*.36,d*.36])box(w,.12,.12,wood,x,ground+.08,Z(v+z));
  for(let k=0;k<7;k++)box(w/7-.025,.055,d,wood,x-w/2+(k+.5)*w/7,ground+.17,Z(v));
 }
 for(const [du,v] of [[6.25,52],[-6.4,90],[6.3,74]])pallet(du,v);
 // A supported repair bench, tool tray, vice and loose salvaged parts form one work area.
 {const du=-5.65,v=75.3,x=U(du);pallet(du,v,2.4,1.8);
  for(const a of [-.86,.86])for(const b of [-.35,.35])box(.095,.88,.095,wood,x+a,ground+.64,Z(v+b));
  for(let k=0;k<5;k++)box(1.95,.07,.17,wood,x,ground+1.13,Z(v-.36+k*.18));
  for(const side of [-1,1])beam([x+side*.84,ground+.3,Z(v-.35)],[x-side*.84,ground+.97,Z(v-.35)],.025,0x555345);
  box(.31,.08,.27,metal(0x626c68),x+.61,ground+1.21,Z(v+.18));
  box(.08,.18,.23,metal(0x555b53),x+.67,ground+1.28,Z(v+.18));
  beam([x-.62,ground+1.18,Z(v-.2)],[x-.06,ground+1.19,Z(v+.05)],.024,0xa79770);
  box(.14,.08,.085,metal(0x65685d),x-.61,ground+1.20,Z(v-.2),.4);
  for(let k=0;k<3;k++){const m=mesh(new T.TorusGeometry(.10+k*.013,.022,5,12),metal(0x76786a),x-.25+k*.25,ground+1.19,Z(v+.18));m.rotation.x=Math.PI/2;}
  // Lower shelf and open canvas tool bag with straps.
  box(1.6,.06,.55,wood,x,ground+.46,Z(v));
  const bag=mesh(new T.SphereGeometry(1,10,7),fabric(0x807759),x-.25,ground+.65,Z(v));bag.scale.set(.48,.19,.29);
  for(const dx of [-.48,-.1])box(.045,.31,.52,fabric(0x484f3b),x+dx,ground+.64,Z(v));
  blocks.push([x-1.25,x+1.25,v-1,v+1]);
 }
 // Cut firewood has bark, pale ends and a stack with gravity and supports.
 {const du=-5.9,v=72,x=U(du);pallet(du,v,1.8,1.25);
  for(let row=0;row<3;row++)for(let k=0;k<5-row;k++){
   const xx=x-.66+k*.32+row*.15,yy=ground+.34+row*.25;
   beam([xx,yy,Z(v-.49)],[xx+.025,yy+.015,Z(v+.49)],.15,wood);
   for(const sign of [-1,1]){const end=mesh(new T.CircleGeometry(.123,10),0xa8946e,xx,yy,Z(v+sign*.495));if(sign===1)end.rotation.y=Math.PI;}
  }
  blocks.push([x-.95,x+.95,v-.7,v+.7]);
 }
 // Water collected beside the kitchen: open barrel, rim, recessed water and a bucket.
 {const x=U(6.4),v=77;
  const barrel=mesh(new T.CylinderGeometry(.34,.31,.88,16,1,true),metal(0x56716c),x,ground+.46,Z(v));
  for(const y of [.10,.70,.91]){const ring=mesh(new T.TorusGeometry(.335,.024,5,16),0x4b534b,x,ground+y,Z(v));ring.rotation.x=Math.PI/2;}
  const water=mesh(new T.CircleGeometry(.318,18),0x394a3e,x,ground+.79,Z(v));water.rotation.x=-Math.PI/2;
  const bucket=mesh(new T.CylinderGeometry(.15,.11,.25,12,1,true),metal(0x91958a),x-.57,ground+.14,Z(v+.12));
  const handle=mesh(new T.TorusGeometry(.15,.012,4,12,Math.PI),0x555c51,x-.57,ground+.29,Z(v+.12));
  blocks.push([x-.85,x+.45,v-.45,v+.5]);
 }
 // Sleeping equipment has rolled volume, straps and visible depth at the tent entrance.
 for(const [du,v]of [[5.15,65.1],[-3.7,62.1]]){
  const x=U(du),roll=mesh(new T.CylinderGeometry(.16,.16,.72,12),fabric(0x8d876b),x,ground+.20,Z(v));roll.rotation.z=Math.PI/2;
  for(const a of [-.24,.24]){const strap=mesh(new T.TorusGeometry(.167,.018,4,12),fabric(0x4a503d),x+a,ground+.2,Z(v));strap.rotation.y=Math.PI/2;}
 }
 fires.push([origin,ground+.35,-72,.55]);
 // Merge static meshes sharing a material. Detail does not imply one draw call per plank.
 group.updateMatrixWorld(true);const buckets=new Map();for(const m of [...group.children]){if(!m.isMesh)continue;m.updateMatrix();const key=m.material.uuid+':'+m.castShadow;if(!buckets.has(key))buckets.set(key,{material:m.material,shadow:m.castShadow,parts:[],objects:[]});const entry=buckets.get(key);const geo=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone());geo.applyMatrix4(m.matrix);entry.parts.push(geo);entry.objects.push(m);}
 for(const e of buckets.values()){const geo=GU.mergeBufferGeometries(e.parts,false);if(!geo)continue;const m=new T.Mesh(geo,e.material);m.castShadow=e.shadow;m.receiveShadow=true;group.add(m);for(const old of e.objects)group.remove(old);for(const part of e.parts)part.dispose();}
 return group;
}
