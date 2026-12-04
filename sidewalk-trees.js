/* Shared low-detail tree meshes: natural branching without one mesh per leaf.
   Tree locations remain anchored to the existing sidewalk pits. */
function weatheredTreeLimb(T,points,base,tip,color,seed,radial=5,steps=5){
 const curve=new T.CatmullRomCurve3(points),g=new T.TubeGeometry(curve,steps,1,radial,false),p=g.attributes.position,uv=g.attributes.uv,c=new T.Color(color),colors=[];
 for(let i=0;i<=steps;i++){const t=i/steps,centre=curve.getPointAt(t),radius=base+(tip-base)*Math.pow(t,.86);
  for(let j=0;j<=radial;j++){const k=i*(radial+1)+j,a=j/radial*Math.PI*2,r=radius*(1+.065*Math.sin(a*3+seed+t*4));p.setXYZ(k,centre.x+(p.getX(k)-centre.x)*r,centre.y+(p.getY(k)-centre.y)*r,centre.z+(p.getZ(k)-centre.z)*r);uv.setXY(k,j/radial,t*2.3);const shade=.87+.14*Math.sin(a+seed)+.04*Math.sin(t*19);colors.push(c.r*shade,c.g*shade,c.b*shade);}
 }g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
function buildSidewalkTrees({T,GU,parent,trees,lots,streets,origin}){
 const group=new T.Group();group.name='Árboles secos de las veredas';parent.add(group);
 const hash=(a,b)=>{const n=Math.sin(a*81.97+b*43.12)*43758.5453;return n-Math.floor(n);};
 const barkCanvas=document.createElement('canvas');barkCanvas.width=128;barkCanvas.height=512;const c=barkCanvas.getContext('2d');c.fillStyle='#a89e83';c.fillRect(0,0,128,512);
 for(let k=0;k<2100;k++){c.fillStyle=k%3?'#423e2b59':'#e7d6ae50';c.fillRect(hash(k,1)*128,hash(k,2)*512,.5+hash(k,3)*2,3+hash(k,4)*30);}for(let k=0;k<40;k++){c.fillStyle='#cfc1a139';c.beginPath();c.ellipse(hash(k,5)*128,hash(k,6)*512,3+hash(k,7)*6,5+hash(k,8)*15,0,0,7);c.fill();}
 const barkMap=new T.CanvasTexture(barkCanvas);barkMap.anisotropy=4;
 const barkMat=new T.MeshLambertMaterial({map:barkMap,vertexColors:true}),leafMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const templates=[];
 for(let variant=0;variant<4;variant++){
  const wood=[],pos=[],colors=[],H=3.7+variant*.19,bark=[0x9b9276,0x8b816b,0x827863,0xa49b81][variant];
  const limb=(points,r1,r2,seed,steps=4,radial=4)=>wood.push(weatheredTreeLimb(T,points.map(p=>new T.Vector3(...p)),r1,r2,bark,seed,radial,steps).toNonIndexed());
  limb([[0,.18,0],[.035,1.35,.02],[-.08+variant*.035,2.65,-.05],[.10,H,.06]],.26,.085,variant,10,7);
  for(let k=0;k<4;k++){const a=k*1.57+.25;limb([[Math.cos(a)*.40,.20,Math.sin(a)*.40],[Math.cos(a)*.19,.28,Math.sin(a)*.19],[0,.65,0]],.025,.09,k,2,4);}
  function leaf(p,size,angle,color){const col=new T.Color(color),u=Math.cos(angle),v=Math.sin(angle),w=size*.29,pts=[[0,0,0],[u*size*.46-v*w,.025,v*size*.46+u*w],[u*size*.5,.065,v*size*.5],[u*size,.07+hash(angle,variant)*.10,v*size],[u*size*.46+v*w,.025,v*size*.46-u*w]],ids=[0,1,2,1,3,2,3,4,2,4,0,2];for(const k of ids){pos.push(p[0]+pts[k][0],p[1]+pts[k][1],p[2]+pts[k][2]);const f=k===2?1.08:.94;colors.push(col.r*f,col.g*f,col.b*f);}}
  for(let b=0;b<4+variant%2;b++){
   const a=b/(4+variant%2)*6.28+variant*.59+hash(b,variant)*.44,L=1.65+hash(b,variant+12)*.65,start=[.05,H-.70+hash(b,variant+17)*.65,.03],end=[Math.max(-1.30,.50+Math.cos(a)*L),H+1.0+hash(b,variant+20)*1.20,Math.sin(a)*L];
   const elbow=[start[0]+(end[0]-start[0])*.53+.10*Math.sin(b+variant),H+.38+hash(b,variant+48)*.20,end[2]*.58],shoulder=[start[0]+(end[0]-start[0])*.24,H-.02,end[2]*.18-.09*Math.cos(b)];limb([start,shoulder,elbow,end],.105,.022,b+variant*8,6,4);
   for(let q=0;q<2;q++){
    const ang=a+(q?-.65:.55),tip=[Math.max(-1.42,end[0]+Math.cos(ang)*.57),end[1]+(q?-.12:.22)+hash(b,q+variant)*.45,end[2]+Math.sin(ang)*.55];limb([end,[(end[0]+tip[0])/2+.10*Math.sin(ang),end[1]+.13,(end[2]+tip[2])/2-.10*Math.cos(ang)],tip],.023,.004,b*3+q,3,3);
    // Sparse attached leaves; bare twigs remain visible between the clusters.
    const count=variant===1?5:10+variant%2;
    for(let n=0;n<count;n++){const t=hash(n+b*13,q+variant+29),p=[end[0]+(tip[0]-end[0])*t+(hash(n,b+40)-.5)*.35,end[1]+(tip[1]-end[1])*t+(hash(n,b+41)-.5)*.28,end[2]+(tip[2]-end[2])*t+(hash(n,b+42)-.5)*.35];leaf(p,.12+hash(n,b+45)*.10,hash(n,b+46)*6.28,[0x95885c,0xa09264,0x797d50,0x6d744b][(n+b+variant)%4]);}
   }
  }
  const barkGeo=GU.mergeBufferGeometries(wood,false);wood.forEach(g=>g.dispose());const leaves=new T.BufferGeometry();leaves.setAttribute('position',new T.Float32BufferAttribute(pos,3));leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3));leaves.computeVertexNormals();templates.push({bark:barkGeo,leaves});
 }
 const items=trees.filter(t=>t.pit&&!isCampVegetationTree(t,origin)),sets=[[],[],[],[]];
 for(const t of items){
  // Face the wider part of the crown toward the road, away from the nearest façade.
  let best=null,score=Infinity;for(const l of lots){if(!Number.isFinite(l.fu)||!Number.isFinite(l.tu))continue;const a=(t.x-l.pu)*l.tu+(-t.z-l.pv)*l.tv,o=(t.x-l.pu)*l.fu+(-t.z-l.pv)*l.fv;if(o>.2&&o<4.5&&Math.abs(a)<l.w/2+.4&&o<score){score=o;best={x:l.fu,z:-l.fv};}}
  if(!best){let d=Infinity;for(const s of streets){const n=s.u===undefined?Math.abs(-t.z-s.v):Math.abs(t.x-s.u);if(n<d){d=n;best=s.u===undefined?{x:0,z:Math.sign(-s.v-t.z)}:{x:Math.sign(s.u-t.x),z:0};}}}
  const rotation=best?Math.atan2(-best.z,best.x):0,variant=Math.floor(hash(t.x,t.z)*4),scale=Math.min(1.10,Math.max(.88,t.sx/2.9));sets[variant].push({tree:t,rotation,scale});
 }
 const matrix=new T.Object3D();for(let variant=0;variant<4;variant++){
  const list=sets[variant];if(!list.length)continue;
  for(const [geo,mat,shadow]of [[templates[variant].bark,barkMat,true],[templates[variant].leaves,leafMat,false]]){const im=new T.InstancedMesh(geo,mat,list.length);list.forEach((o,k)=>{matrix.position.set(o.tree.x,0,o.tree.z);matrix.rotation.set(0,o.rotation,0);matrix.scale.set(o.scale,o.scale,o.scale);matrix.updateMatrix();im.setMatrixAt(k,matrix.matrix);});im.frustumCulled=false;im.castShadow=shadow;im.receiveShadow=true;group.add(im);}
 }
 return{stats:{trees:items.length,templateVariants:4,drawGroups:group.children.length}};
}
