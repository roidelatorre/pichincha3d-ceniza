/* Weathered storefront planters, rooted in their original shop locations.
   All replacements remain inside the first 0.9 m beside the façade. */
function buildAbandonedShopPlanters({T,GU,parent,anchors,doors,furnitureSolids=[]}){
 const group=new T.Group();group.name='Canteros abandonados de los locales';parent.add(group);
 const hash=(a,b)=>{const n=Math.sin(a*97.13+b*43.77)*43758.5453;return n-Math.floor(n);};
 function texture(paint){const c=document.createElement('canvas');c.width=c.height=256;paint(c.getContext('2d'),256);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
 const concreteMap=texture((c,n)=>{c.fillStyle='#afa894';c.fillRect(0,0,n,n);for(let k=0;k<4000;k++){c.fillStyle=k%2?'#e7dbc22b':'#42463835';c.fillRect(hash(k,1)*n,hash(k,2)*n,1+hash(k,3)*2,1+hash(k,4)*3);}for(let k=0;k<70;k++){c.fillStyle=['#404d3245','#71604745','#8f754b35'][k%3];c.beginPath();c.ellipse(hash(k,5)*n,hash(k,6)*n,3+hash(k,7)*11,9+hash(k,8)*33,0,0,7);c.fill();}c.strokeStyle='#4b4c3b99';c.lineWidth=1;for(let k=0;k<6;k++){let x=hash(k,11)*n,y=hash(k,12)*n;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=(hash(k,j+13)-.5)*18;y+=9+hash(k,j+14)*15;c.lineTo(x,y);}c.stroke();}});
 const soilMap=texture((c,n)=>{c.fillStyle='#443c2c';c.fillRect(0,0,n,n);for(let k=0;k<2000;k++){c.fillStyle=['#8b79575f','#1b2b1e77','#aaa08439'][k%3];c.fillRect(hash(k,21)*n,hash(k,22)*n,1+hash(k,23)*3,1+hash(k,24)*3);}});
 const concrete=new T.MeshLambertMaterial({map:concreteMap,vertexColors:true}),soil=new T.MeshLambertMaterial({map:soilMap,vertexColors:true}),plants=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function add(g,mat,color,p,ry=0){const c=new T.Color(color),colors=[];for(let k=0;k<g.attributes.position.count;k++)colors.push(c.r,c.g,c.b);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));const m=new T.Mesh(g,mat);m.position.set(...p);m.rotation.y=ry;m.castShadow=mat!==plants;m.receiveShadow=true;group.add(m);return m;}
 function box(p,w,h,d,mat,color,ry=0){return add(new T.BoxGeometry(w,h,d),mat,color,p,ry);}
 function branch(a,b,r,color){const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av),m=add(new T.CylinderGeometry(r*.40,r,d.length(),5),plants,color,av.add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
 function leaf(p,length,angle,ry,color){const w=length*.31,u=Math.cos(angle),v=Math.sin(angle),points=[[0,0,0],[u*length*.45-v*w,v*length*.45+u*w,.016],[u*length*.50,v*length*.50,.048],[u*length,v*length,0],[u*length*.45+v*w,v*length*.45-u*w,.016]],ids=[0,1,2,1,3,2,3,4,2,4,0,2],pos=[],uv=[];for(const k of ids){pos.push(...points[k]);uv.push(k===3?1:0,k===2?1:0);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,plants,color,p,ry);}
 function wall(length,height,seed){const s=new T.Shape();s.moveTo(-length/2,0);s.lineTo(length/2,0);s.lineTo(length/2,height-.015);for(let k=6;k>=0;k--){const x=-length/2+k*length/6,notch=k===2+seed%3?.07:.012+hash(k,seed)*.018;s.lineTo(x,height-notch);}s.lineTo(-length/2,0);const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,steps:1});g.translate(0,0,-.03);return g;}
 const intersects=(a,b)=>a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2],solids=[];let placed=0,leaves=0;
 for(const [i,anchor]of anchors.entries()){
  const l=anchor.lot;if(!l||l.corner||!Number.isFinite(l.tu)||!Number.isFinite(l.tv))continue;
  const along=Math.max(-l.w/2+.40,Math.min(l.w/2-.40,(anchor.x-l.pu)*l.tu+(-anchor.z-l.pv)*l.tv)),off=.48,ry=Math.atan2(l.fu,-l.fv),ground=.15,height=.44+hash(i,33)*.20;
  const at=(a,o,y)=>[l.pu+l.tu*a+l.fu*o,y,-(l.pv+l.tv*a+l.fv*o)],centre=at(along,off,ground),rect=[centre[0]-(l.fu?.30:.36),centre[0]+(l.fu?.30:.36),-centre[2]-(l.fu?.36:.30),-centre[2]+(l.fu?.36:.30)];
  if(doors.some(d=>d.lot===l&&Math.abs(along-((d.x-l.pu)*l.tu+(-d.z-l.pv)*l.tv))<d.sx/2+.57))continue;
  if(furnitureSolids.some(r=>intersects(rect,[r[0]-.08,r[1]+.08,r[2]-.08,r[3]+.08])))continue;
  const tint=[0xb6b09e,0xa9a38f,0xc0b59f][i%3];
  box(at(along,off,ground+.035),.68,.07,.54,concrete,tint,ry);
  for(const sign of [-1,1]){add(wall(.68,height,i+(sign>0?1:0)),concrete,tint,at(along,off+sign*.26,ground+.04),ry);add(wall(.52,height,i+3),concrete,tint,at(along+sign*.32,off,ground+.04),ry+Math.PI/2);}
  const soilY=ground+height-.065;box(at(along,off,soilY),.56,.07,.42,soil,0xb3ac8f,ry);
  // Minerals and dead leaves stay in the soil, not scattered into the pedestrian lane.
  for(let k=0;k<5;k++)box(at(along+(hash(k,i+40)-.5)*.43,off+(hash(k,i+42)-.5)*.29,soilY+.045),.025+hash(k,44)*.035,.024,.035,concrete,0x9a927c,ry+k);
  const dry=i%5===1,fullness=3+i%3,plantHeight=dry?.43:.62+hash(i,50)*.30;
  for(let b=0;b<fullness;b++){
   const a=b/fullness*Math.PI*2+hash(i,b)*.7,baseA=along+(hash(b,i+52)-.5)*.24,baseO=off+(hash(b,i+54)-.5)*.17;
   const tipA=Math.max(along-.33,Math.min(along+.33,baseA+Math.cos(a)*(.18+hash(b,i+56)*.20))),tipO=Math.max(.13,Math.min(.69,baseO+Math.sin(a)*.18)),h=plantHeight*(.64+hash(b,i+58)*.36);
   const root=at(baseA,baseO,soilY+.04),elbow=at(baseA+(tipA-baseA)*.5,baseO+(tipO-baseO)*.5,soilY+h*.57),tip=at(tipA,tipO,soilY+h);branch(root,elbow,.016,0x6b6047);branch(elbow,tip,.010,0x685c41);
   for(let q=0;q<3;q++){
    const t=.45+q*.23,stemA=baseA+(tipA-baseA)*t,stemO=baseO+(tipO-baseO)*t,y=soilY+h*t;
    for(const sign of [-1,1]){const twigA=Math.max(along-.33,Math.min(along+.33,stemA+sign*.13)),twigO=Math.max(.12,Math.min(.69,stemO+.055*Math.sin(q+b)));branch(at(stemA,stemO,y),at(twigA,twigO,y+.08),.004,0x7d7150);
     if(dry&&q!==1)continue;for(let k=0;k<2;k++){const p=at(twigA+(hash(k+b,q+i)-.5)*.07,twigO, y+.05+k*.07),length=.11+hash(k+b,i+62)*.07;leaf(p,length,sign>0?.5:2.7,ry+a*.6,[0x6e794c,0x8b8b59,0x9a8d62,0x586c43][(b+q+k+i)%4]);leaves++;}
    }
   }
  }
  // Sparse trailing growth curls down the face of a few cracked planters.
  if(i%3===0){let p=at(along+.20,.79,soilY+.02);for(let k=1;k<5;k++){const q=at(along+.20+Math.sin(k)*.04,.79,soilY+.02-k*.09);branch(p,q,.004,0x72764b);leaf(q,.09,k%2?.6:2.4,ry,0x7b8050);p=q;leaves++;}}
  solids.push(rect);placed++;
 }
 // Pot, soil and vegetation are each merged into a single static mesh.
 const buckets=new Map();for(const m of [...group.children]){m.updateMatrix();const key=m.material.uuid;if(!buckets.has(key))buckets.set(key,{mat:m.material,geos:[],objects:[],shadow:m.castShadow});const b=buckets.get(key),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);b.geos.push(g);b.objects.push(m);}
 for(const b of buckets.values()){const g=GU.mergeBufferGeometries(b.geos,false);if(!g)continue;const m=new T.Mesh(g,b.mat);m.castShadow=b.shadow;m.receiveShadow=true;group.add(m);b.objects.forEach(o=>group.remove(o));b.geos.forEach(g=>g.dispose());}
 return{solids,stats:{planters:placed,leaves,materialGroups:3}};
}
