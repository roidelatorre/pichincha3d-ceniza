/* Local, static vegetation: existing tree pits remain the only tree roots.
   Crowns clear façades; all low growth respects the shared walking corridors. */
function isCampVegetationTree(t,O){return t.x>O-25&&t.x<O+25&&-t.z>32&&-t.z<118;}
function buildCampVegetation({T,GU,parent,origin,trees,blocks=[]}){
 const group=new T.Group();group.name='Vegetación natural del campamento';parent.add(group);
 let seed=62791;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},range=(a,b)=>a+(b-a)*random();
 const wood=[],leafP=[],leafC=[],O=origin,layout=campStreetLayout(O);
 const local=trees.filter(t=>t.pit&&isCampVegetationTree(t,O));
 const safe=(u,v,r=.12)=>!layout.protected.some(p=>campStreetIntersects([u-r,u+r,v-r,v+r],p))&&!blocks.some(p=>campStreetIntersects([u-r-.18,u+r+.18,v-r-.18,v+r+.18],[Math.min(p[0],p[1]),Math.max(p[0],p[1]),p[2],p[3]]));
 function segment(a,b,r1,r2,color){const d=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(r2,r1,d.length(),10,5);const pos=g.attributes.position,L=d.length(),bend=L*.06,phase=random()*6.28;
 for(let i=0;i<pos.count;i++){const f=(pos.getY(i)+L/2)/L,curve=Math.sin(f*Math.PI)*bend;pos.setX(i,pos.getX(i)+Math.cos(phase)*curve);pos.setZ(i,pos.getZ(i)+Math.sin(phase)*curve);}g.computeVertexNormals();g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);const c=new T.Color(color),aC=[];for(let i=0;i<g.attributes.position.count;i++){const f=.83+random()*.28;aC.push(c.r*f,c.g*f,c.b*f);}g.setAttribute('color',new T.Float32BufferAttribute(aC,3));wood.push(g.toNonIndexed());}
 function leaf(x,y,z,size,angle,tilt,color){
  // A folded, tapered leaf with a visible central ridge, rather than a canopy polyhedron.
  const c=new T.Color(color),len=size,w=size*.36,ux=Math.cos(angle),uz=Math.sin(angle),vx=-uz,vz=ux;
  const p=[[x,y,z],[x+ux*len*.5+vx*w,y+tilt*.5,z+uz*len*.5+vz*w],[x+ux*len*.52,y+tilt*.5+.035,z+uz*len*.52],[x+ux*len,y+tilt,z+uz*len],[x+ux*len*.5-vx*w,y+tilt*.5,z+uz*len*.5-vz*w]];
  for(const ids of [[0,1,2],[1,3,2],[3,4,2],[4,0,2]])for(const i of ids){leafP.push(...p[i]);const f=i===2?1.08:.90;leafC.push(c.r*f,c.g*f,c.b*f);}
 }
 const barkColors=[0x716b57,0x89816b,0x5c5a49],greens=[0x69704b,0x7c8156,0x949060,0x555e40,0xa39765];
 for(let ti=0;ti<local.length;ti++){
  const t=local[ti],height=range(4.0,5.1),base=new T.Vector3(t.x,.18,t.z),bend=range(-.22,.22),points=[base,new T.Vector3(t.x+bend,1.6,t.z+.08),new T.Vector3(t.x-bend*.5,3.1,t.z-.12),new T.Vector3(t.x+.08,height,t.z+.14)];
  const bark=barkColors[ti%3];wood.push(weatheredTreeLimb(T,points,.27,.085,bark,ti,8,12).toNonIndexed());
  // Short buttress roots stay inside the existing soil pit.
  for(let k=0;k<5;k++){const a=k*1.256+random()*.2;segment(new T.Vector3(t.x,.48,t.z),new T.Vector3(t.x+Math.cos(a)*.43,.20,t.z+Math.sin(a)*.43),.10,.025,bark);}
  const clampX=x=>Math.max(O-24.15,Math.min(O+24.15,x));
  const branches=5+ti%4,crownRotation=range(0,6.28);
  for(let b=0;b<branches;b++){
   const a=crownRotation+b*6.28/branches+range(-.38,.38),len=range(1.35,2.55),start=points[3].clone();start.y-=range(0,1.0);
   const elbow=new T.Vector3(clampX(start.x+Math.cos(a)*len*.65),height+range(.2,1.1),start.z+Math.sin(a)*len*.65),end=new T.Vector3(clampX(start.x+Math.cos(a)*len),height+range(1.1,2.1),start.z+Math.sin(a)*len);
   segment(start,elbow,.105,.062,bark);segment(elbow,end,.062,.026,bark);
   for(let q=0;q<4;q++){
    const ang=a+range(-1.2,1.2),twig=new T.Vector3(clampX(end.x+Math.cos(ang)*range(.5,1)),end.y+range(-.15,.65),end.z+Math.sin(ang)*range(.5,1));segment(end,twig,.026,.007,bark);
    // Partial dieback: exposed twigs, sparse olive leaves and a few dry leaves.
    if((b+ti)%4===0&&q<2)continue;
    for(let n=0;n<24+(ti%4)*7;n++){const f=random(),x=end.x+(twig.x-end.x)*f+range(-.48,.48),y=end.y+(twig.y-end.y)*f+range(-.46,.38),z=end.z+(twig.z-end.z)*f+range(-.48,.48);leaf(clampX(x),y,z,range(.14,.27),range(0,6.28),range(-.15,.10),greens[(ti+b+n)%greens.length]);}
   }
  }
  // Nettles, fern-like weeds and thin dry seed stems rooted within each real tree pit.
  for(let q=0;q<9;q++){
   const a=random()*6.28,u=t.x+Math.cos(a)*range(.26,.48),v=-t.z+Math.sin(a)*range(.26,.48);if(!safe(u,v))continue;
   const h=range(.25,.55);segment(new T.Vector3(u,.19,-v),new T.Vector3(u+.06,.19+h,-v+.03),.008,.003,0x777551);
   for(let k=0;k<5;k++)for(const side of [-1,1])leaf(u+.06*k/5,.23+h*k/5,-v+.03*k/5,range(.08,.15),a+side*1.25,-.025,greens[k%5]);
  }
 }
 // Understory grows against the median's grass edge; no new trees inside the refuge.
 for(const side of [-1,1])for(let v=34;v<117;v+=range(1.7,3.4)){const u=O+side*range(6.7,7.65);if(!safe(u,v,.3))continue;
  for(let k=0;k<6;k++){const a=k*1.05+random()*.3,h=range(.22,.48),x=u+range(-.15,.15),z=-v+range(-.15,.15);segment(new T.Vector3(x,.30,z),new T.Vector3(x+Math.cos(a)*.16,.30+h,z+Math.sin(a)*.16),.007,.002,0x85815a);for(let j=0;j<4;j++)leaf(x+Math.cos(a)*j*.04,.34+h*j/4,z+Math.sin(a)*j*.04,range(.10,.18),a+(j%2?1:-1),-.03,greens[j]);}
 }
 // Dense, irregular islands of bent grass: actual silhouettes at walking-camera height.
 // One merged mesh, opaque folded blades, no animation or per-blade shadows.
 let grassClumps=0;
 function blade(x,z,y,h,a,w,bend,color){
  const c=new T.Color(color),rows=[];
  for(let j=0;j<5;j++){const t=j/4,px=x+Math.cos(a)*bend*t*t,pz=z+Math.sin(a)*bend*t*t,ww=w*(1-t)*(.65+Math.sin(t*Math.PI)*.5);
   rows.push([[px-Math.sin(a)*ww,y+h*t-h*.16*t*t*t,pz+Math.cos(a)*ww],[px+Math.sin(a)*ww,y+h*t-h*.16*t*t*t,pz-Math.cos(a)*ww]]);}
  for(let j=0;j<4;j++)for(const [idx,side] of [[j,0],[j+1,0],[j,1],[j,1],[j+1,0],[j+1,1]]){
   leafP.push(...rows[idx][side]);const f=.65+.35*idx/4;leafC.push(c.r*f,c.g*f,c.b*f);
  }
 }
 const grassColors=[0x737448,0x91915b,0xa39563,0x626c42,0xb3a477,0x4d603c];
 function tussock(u,v,y,r=.28){
  if(!safe(u,v,r+.12))return;grassClumps++;
  for(let k=0;k<20;k++){const a=range(0,6.28),d=range(0,r),h=range(.23,.69);
   blade(u+Math.cos(a)*d,-v+Math.sin(a)*d,y,h,a,range(.018,.036),range(.12,.32),grassColors[k%6]);}
  // Low rosettes break up the uniform grass silhouette.
  if(grassClumps%3===0)for(let k=0;k<8;k++)leaf(u,y+.07,-v,range(.24,.43),k*.785+range(-.2,.2),range(.06,.17),greens[k%5]);
 }
 // Plant in connected irregular islands; leave the existing centre trail and camp entrances open.
 for(const side of [-1,1])for(let v=34;v<117;v+=.85){
  for(let band=0;band<5;band++){const u=O+side*(2.35+band*1.04+range(-.35,.35));
   const island=Math.sin(v*.39+band*1.7)+Math.cos(v*.17-band);
   if(island<-.55||random()<.12)continue;tussock(u,v+range(-.3,.3),.329,range(.19,.36));}
 }
 // Grounded weeds at tree pits and building feet, never across the walking strip.
 for(const t of local)for(let k=0;k<11;k++){const a=k*6.28/11;tussock(t.x+Math.cos(a)*.34,-t.z+Math.sin(a)*.34,.195,.10);}
 for(const side of [-1,1])for(let v=34;v<117;v+=1.2){
  if(Math.sin(v*.43)<-.35)continue;tussock(O+side*24.82,v,.19,.13);
  tussock(O+side*7.48,v+range(-.3,.3),.329,.22);
 }
 // Fallen folded leaves and bleached stems collect among the clumps and at the grass edge.
 for(let k=0;k<1300;k++){const u=O+(k%2?-1:1)*range(2.3,7.7),v=range(33,117);if(!safe(u,v,.12))continue;
  leaf(u,.336,-v,range(.08,.17),range(0,6.28),range(.008,.027),[0x9c8050,0x7a6846,0xb09c6b][k%3]);}
 const barkCanvas=document.createElement('canvas');barkCanvas.width=128;barkCanvas.height=512;const bc=barkCanvas.getContext('2d');bc.fillStyle='#d0c5ac';bc.fillRect(0,0,128,512);
 for(let k=0;k<1250;k++){bc.fillStyle=k%3?'rgba(50,43,31,.13)':'rgba(241,225,184,.19)';bc.fillRect(random()*128,random()*512,range(.4,2.2),range(3,38));}
 const barkTexture=new T.CanvasTexture(barkCanvas);barkTexture.anisotropy=4;
 if(wood.length){const geo=GU.mergeBufferGeometries(wood,false);geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map:barkTexture}));m.castShadow=true;m.receiveShadow=true;group.add(m);wood.forEach(g=>g.dispose());}
 if(leafP.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(leafP,3));geo.setAttribute('color',new T.Float32BufferAttribute(leafC,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;group.add(m);}
 return{treeCount:local.length,grassClumps};
}
