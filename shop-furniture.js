/* Static abandoned shop furniture. Ground objects fit in the first 0.9 m from
   ordinary façades, leaving the outer 2.6 m of the 3.5 m sidewalk clear. */
function buildAbandonedShopFurniture({T,GU,parent,awnings,tables,umbrellas,doors}){
 const group=new T.Group();group.name='Toldos y muebles abandonados';parent.add(group);
 const noise=(a,b)=>{const n=Math.sin(a*81.71+b*31.17)*43758.5453;return n-Math.floor(n);};
 function texture(paint){const c=document.createElement('canvas');c.width=c.height=256;paint(c.getContext('2d'),256);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
 const canvas=texture((c,n)=>{c.fillStyle='#c2bba5';c.fillRect(0,0,n,n);for(let k=0;k<2500;k++){c.fillStyle=k%2?'#eee2b92b':'#383e2b26';c.fillRect(noise(k,1)*n,noise(k,2)*n,1,3+noise(k,3)*12);}for(let k=0;k<42;k++){c.fillStyle='#5d5a3933';c.beginPath();c.ellipse(noise(k,4)*n,noise(k,5)*n,4+noise(k,6)*18,9+noise(k,7)*30,0,0,7);c.fill();}for(let y=0;y<n;y+=32){c.fillStyle='#e0d1aa66';c.fillRect(0,y,n,1);}});
 const woodMap=texture((c,n)=>{c.fillStyle='#84765b';c.fillRect(0,0,n,n);for(let k=0;k<1600;k++){c.fillStyle=k%2?'#d7c09839':'#242c2560';c.fillRect(noise(k,12)*n,noise(k,13)*n,5+noise(k,14)*90,1);}c.strokeStyle='#292e2455';for(let y=20;y<n;y+=53){c.beginPath();c.moveTo(0,y);c.lineTo(n*.3,y+2);c.lineTo(n*.6,y-1);c.stroke();}});
 const fabric=new T.MeshLambertMaterial({map:canvas,vertexColors:true,side:T.DoubleSide}),wood=new T.MeshLambertMaterial({map:woodMap,vertexColors:true}),iron=new T.MeshLambertMaterial({vertexColors:true});
 function add(g,mat,color,position=[0,0,0],rotation=0){const c=new T.Color(color),colors=[];for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));const m=new T.Mesh(g,mat);m.position.set(...position);m.rotation.y=rotation;m.castShadow=m.receiveShadow=true;group.add(m);return m;}
 function box(p,w,h,d,mat,color,ry){return add(new T.BoxGeometry(w,h,d),mat,color,p,ry);}
 function beam(a,b,r=.019){const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av),m=add(new T.CylinderGeometry(r,r,d.length(),5),iron,0x62614f,av.add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
 const solids=[],stats={awnings:0,tables:0,chairs:0,furledUmbrellas:0};
 for(const [i,item]of awnings.entries()){
  const l=item.lot;if(!l||l.corner||(l.cut!==undefined&&l.cut+.15<3.6))continue;
  const at=(a,o,y)=>[l.pu+l.tu*a+l.fu*o,y,-(l.pv+l.tv*a+l.fv*o)],W=item.sx,depth=1.95,nx=24,ny=10,positions=[],uv=[],indices=[];
  const tint=new T.Color(item.c||0x77795d).lerp(new T.Color(0xaaa18a),.57).multiplyScalar(.88).getHex();
  for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++){const s=k/nx,t=j/ny,ragged=(noise(k,i+16)-.5)*.13*t*t;positions.push(...at((s-.5)*W,.08+depth*t,3.52-.56*t-.10*Math.sin(s*Math.PI)*Math.sin(t*Math.PI)+ragged));uv.push(s,t);}
  for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){
   // Bounded tears have different locations per canopy; only the cloth is removed.
   const hole1=k>=5+i%5&&k<=7+i%5&&j>=4&&j<=6,hole2=k>=15+i%3&&k<=16+i%3&&j>=7,fray=j===ny-1&&noise(k,i+24)>.73;
   if(hole1||hole2||fray)continue;const a=j*(nx+1)+k,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();add(g,fabric,tint);
  for(const a of [-W*.46,0,W*.46]){beam(at(a,.06,3.49),at(a,depth,2.99));beam(at(a,.08,2.67),at(a,depth*.85,3.06),.014);}
  beam(at(-W/2,depth,2.99),at(W/2,depth,2.99),.021);
  // A few narrow remnants of the valance hang from surviving edge sections.
  for(let k=0;k<7;k++){if(noise(k,i+31)>.48)continue;const a=(k/7-.44)*W,w=W/9,p=[at(a,depth,3.00),at(a+w,depth,3.00),at(a+w*.76,depth+.025,2.80-noise(k,i)*.08),at(a+.03,depth+.02,2.84)];const v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));v.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));v.setIndex([0,1,2,0,2,3]);v.computeVertexNormals();add(v,fabric,tint);}
  stats.awnings++;
 }
 const shops=[...new Set(tables.map(t=>t.lot))].filter(l=>l&&!l.corner&&Number.isFinite(l.tu)&&Number.isFinite(l.tv));
 for(const [i,l]of shops.entries()){
  const at=(a,o,y)=>[l.pu+l.tu*a+l.fu*o,y,-(l.pv+l.tv*a+l.fv*o)],ry=Math.atan2(l.fu,-l.fv),W=l.w-.15;
  const nearDoor=(a,r)=>doors.some(d=>d.lot===l&&Math.abs(a-((d.x-l.pu)*l.tu+(-d.z-l.pv)*l.tv))<d.sx/2+r+.22);
  const positions=W>7?[-W*.30,W*.30]:[W*.29];
  for(const a of positions){if(nearDoor(a,.72))continue;
   const off=.55,ground=.15;for(const da of [-.25,.25])for(const dd of [-.18,.18])beam(at(a+da,off+dd,ground),at(a+da,off+dd,.83),.021);
   beam(at(a-.27,off,.39),at(a+.27,off,.39),.015);
   for(let k=0;k<4;k++){if(k===(i%4))continue;const plank=box(at(a,off-.21+k*.14,.855),.68,.045,.12,wood,0xb4a285,ry);if(k===3&&i%3===0)plank.rotation.z=.025;}
   const chairA=a+(a>0?-.66:.66);if(!nearDoor(chairA,.25)){
    for(const da of [-.17,.17]){beam(at(chairA+da,.12,.15),at(chairA+da,.14,1.02),.016);beam(at(chairA+da,.46,.15),at(chairA+da,.40,.57),.016);}
    for(let k=0;k<2;k++)box(at(chairA,.23+k*.13,.56),.40,.035,.105,wood,0xa99c7d,ry);
    box(at(chairA,.13,.88),.40,.13,.035,wood,0x9e9276,ry);stats.chairs++;
   }
   const p=at(a,off,.15);solids.push([p[0]-(l.fu?.28:.36),p[0]+(l.fu?.28:.36),-p[2]-(l.fu?.36:.28),-p[2]+(l.fu?.36:.28)]);stats.tables++;
  }
  if(umbrellas.some(u=>u.lot===l)){const a=-W*.40;if(!nearDoor(a,.24)){
   beam(at(a,.24,.15),at(a+.12,.26,1.97),.019);const g=new T.ConeGeometry(.17,1.22,7),p=at(a+.08,.26,1.24),m=add(g,fabric,0x92836a,p,ry);m.rotation.z=-.06;stats.furledUmbrellas++;
  }}
 }
 // Three material groups, all static; no added animation, light, or per-frame update.
 const buckets=new Map();for(const m of [...group.children]){m.updateMatrix();const key=m.material.uuid;if(!buckets.has(key))buckets.set(key,{mat:m.material,geos:[],objects:[]});const b=buckets.get(key),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);b.geos.push(g);b.objects.push(m);}
 for(const b of buckets.values()){const g=GU.mergeBufferGeometries(b.geos,false);if(!g)continue;const m=new T.Mesh(g,b.mat);m.castShadow=m.receiveShadow=true;group.add(m);b.objects.forEach(o=>group.remove(o));b.geos.forEach(g=>g.dispose());}
 return{solids,stats};
}
