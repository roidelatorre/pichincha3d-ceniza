/* Authored street wear around the Oroño refuge, in world metres.
   Traversable corridors are shared by decoration placement and route checks. */
function campStreetLayout(origin){return{
 zone:[origin-25,origin+25,32,118],
 protected:[
  [origin-24.05,origin-22.65,32,118],
  [origin-17,origin-10,32,118],
  [origin+10,origin+18,32,118],
  [origin+22.7,origin+24.45,32,118],
  [origin-1.8,origin+1.8,32,118],
  [origin-24.05,origin+1.8,67.4,70.6]
 ],
 routes:[
  {name:'Vereda oeste',a:[origin-23.25,34],b:[origin-23.25,116]},
  {name:'Calzada oeste',a:[origin-14,34],b:[origin-14,116]},
  {name:'Cruce al refugio',a:[origin-23.25,69],b:[origin-.6,69]},
  {name:'Vereda este',a:[origin+23.6,34],b:[origin+23.6,116]}
 ]
};}
function campStreetIntersects(a,b){return a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2];}
function keepCampStreetRubble(object,origin){
 if(object.y>2)return true; // Preserve debris on damaged roofs.
 const {zone}=campStreetLayout(origin),v=-object.z;
 const r=Math.max(object.sx||.3,object.sz||.3)*.72,rect=[object.x-r,object.x+r,v-r,v+r];
 return !campStreetIntersects(rect,zone); // Local ground rubble is replaced by the authored gutter pockets below.
}
function buildCampStreets({T,GU,parent,origin,trees,doors}){
 const group=new T.Group();group.name='Calles y veredas del refugio';parent.add(group);
 const layout=campStreetLayout(origin),solids=[],O=origin;
 const hash=(a,b)=>{const x=Math.sin(a*61.73+b*117.39)*43758.5453;return x-Math.floor(x);};
 let seed=95137;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const palette=new Map();function material(color){if(!palette.has(color))palette.set(color,new T.MeshLambertMaterial({color}));return palette.get(color);}
 function add(geo,mat,x,y,v,ry=0,shadow=false){const m=new T.Mesh(geo,mat);m.position.set(x,y,-v);m.rotation.y=ry;m.castShadow=shadow;m.receiveShadow=true;group.add(m);return m;}
 function box(w,h,d,color,x,y,v,ry=0){return add(new T.BoxGeometry(w,h,d),color.isMaterial?color:material(color),x,y,v,ry);}
 const pits=trees.filter(t=>t.pit&&t.x>O-25&&t.x<O+25&&-t.z>32&&-t.z<118);
 const safe=(u,v,r=.2)=>!layout.protected.some(p=>campStreetIntersects([u-r,u+r,v-r,v+r],p));
 const doorway=(u,v)=>doors.some(d=>d.lot&&Math.abs(d.x-u)<2&&Math.abs(-d.z-v)<d.sx/2+.75);
 function canvasGround(rect,width,height,paint,y){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');
  const [u1,u2,v1,v2]=rect,sx=width/(u2-u1),sy=height/(v2-v1),X=u=>(u-u1)*sx,Y=v=>(v2-v)*sy;
  paint(ctx,{width,height,sx,sy,X,Y,rect});
  const texture=new T.CanvasTexture(canvas);texture.anisotropy=4;texture.generateMipmaps=true;
  const m=new T.MeshLambertMaterial({map:texture});
  const mesh=add(new T.PlaneGeometry(u2-u1,v2-v1),m,(u1+u2)/2,y,(v1+v2)/2);mesh.rotation.x=-Math.PI/2;return mesh;
 }
 function stroke(ctx,points,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
 function polygon(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 const cracks=[];
 for(const [side,rect] of [[-1,[O-20.95,O-8.08,32,118]],[1,[O+8.08,O+20.95,32,118]]]){
  canvasGround(rect,768,3072,(c,{width,height,sx,sy,X,Y})=>{
   c.fillStyle='#53534c';c.fillRect(0,0,width,height);
   // Fine aggregate and broad, low-contrast wheel wear; no repeated crater stamp.
   const image=c.getImageData(0,0,width,height),data=image.data;
   for(let i=0;i<data.length;i+=4){const k=i/4,n=(hash(k,3)-.5)*25;data[i]=79+n;data[i+1]=80+n;data[i+2]=73+n;data[i+3]=255;}c.putImageData(image,0,0);
   for(let k=0;k<170;k++){const x=random()*width,y=random()*height;c.fillStyle=k%2?'#bbb29b12':'#171f1812';c.beginPath();c.ellipse(x,y,10+random()*110,20+random()*200,random(),0,7);c.fill();}
   // Old cast-iron covers sit flush with the asphalt, with their own wear and setting ring.
   for(const v of [57.5,96.2]){const u=O+side*16.9,r=.39;
    c.fillStyle='#777568';c.beginPath();c.ellipse(X(u),Y(v),r*sx,r*sy,0,0,7);c.fill();
    c.fillStyle='#363f38';c.beginPath();c.ellipse(X(u),Y(v),(r-.055)*sx,(r-.055)*sy,0,0,7);c.fill();
    c.save();c.beginPath();c.ellipse(X(u),Y(v),.30*sx,.30*sy,0,0,7);c.clip();
    for(let k=-5;k<=5;k++){stroke(c,[[X(u-.35),Y(v+k*.07)],[X(u+.35),Y(v+k*.07)]],'#717265',.012*sx);stroke(c,[[X(u+k*.07),Y(v-.35)],[X(u+k*.07),Y(v+.35)]],'#697160',.009*sx);}c.restore();
    stroke(c,[[X(u-r),Y(v-.16)],[X(u-r-.14),Y(v-.23)],[X(u-r-.30),Y(v-.18)]],'#303a30',.015*sx);
   }
   // Service repair follows the curb; its longitudinal seam is narrower than a lane.
   const trenchU=side<0?O-19.6:O+19.6;
   const repair=[[trenchU-.33,42],[trenchU+.4,42.2],[trenchU+.37,61.2],[trenchU-.35,61]];
   const q=repair.map(([u,v])=>[X(u),Y(v)]);polygon(c,q,'#3e443d');stroke(c,[...q,q[0]],'#242d25',1.4);
   for(let k=0;k<23;k++)stroke(c,[[X(trenchU-.30),Y(42+k*.8)],[X(trenchU+.32),Y(42.06+k*.8)]],'#83847233',.7);
   // Shrinkage fractures and branching cracks, concentrated at gutter failure points.
   for(const [j,v0] of [39,49,60,74,79,91,108].entries()){
    const edge=side<0?O-20.1:O+20.1,direction=-side,points=[];
    for(let k=0;k<7;k++)points.push([edge+direction*(k*.24+hash(k,j)*.12),v0+k*.22+(hash(j,k)-.5)*.36]);
    const pixels=points.map(([u,v])=>[X(u),Y(v)]);
    stroke(c,pixels,'#908c7655',Math.max(2,.065*sx));stroke(c,pixels,'#1f2922',Math.max(1,.028*sx));
    const p=points[3],branch=[[p[0],p[1]],[p[0]+direction*.23,p[1]-.35],[p[0]+direction*.48,p[1]-.61]];stroke(c,branch.map(([u,v])=>[X(u),Y(v)]),'#253027',1);
    cracks.push(points[1]);
   }
   // A few shallow spalls near drainage lines, with mineral edges rather than black holes.
   for(const [j,v] of [45.5,76.7,103.5].entries()){
    const u=side<0?O-19.1:O+19.1,points=Array.from({length:13},(_,k)=>{const a=k*Math.PI*2/13,r=.30+hash(k,j+6)*.17;return [X(u+Math.cos(a)*r),Y(v+Math.sin(a)*r*.68)];});
    polygon(c,points,'#a29a7a');const small=points.map(p=>[X(u)+(p[0]-X(u))*.85,Y(v)+(p[1]-Y(v))*.85]);polygon(c,small,'#383f32');
    for(let k=0;k<28;k++){c.fillStyle=k%2?'#9a94785c':'#1e2c2459';c.fillRect(X(u)+(hash(k,8)-.5)*.6*sx,Y(v)+(hash(k,3)-.5)*.4*sy,1.5,1.5);}
   }
   // Gutter sediment stays out of the centre of the lane.
   for(let k=0;k<1200;k++){const u=side<0?O-20.8+random()*.55:O+20.8-random()*.55,v=32+random()*86;c.fillStyle=['#b3a17c75','#8a7d5a80','#2b3c2b60'][k%3];c.fillRect(X(u),Y(v),.018*sx,.025*sy);}
  },.018); // Lane markings at y=.025 and crossings at .035 remain visible above the wear.
 }
 // Forty-centimetre paving modules are aligned in world space on both pavements.
 for(const [side,rect] of [[-1,[O-24.43,O-21.18,32,118]],[1,[O+21.18,O+24.43,32,118]]]){
  canvasGround(rect,384,3072,(c,{width,height,sx,sy,X,Y})=>{
   c.fillStyle='#797b69';c.fillRect(0,0,width,height);
   const [u1,u2,v1,v2]=rect,unit=.4;
   for(let iu=Math.floor(u1/unit);iu<=Math.ceil(u2/unit);iu++)for(let iv=Math.floor(v1/unit);iv<=Math.ceil(v2/unit);iv++){
    const u=iu*unit,v=iv*unit,n=hash(iu,iv)*22-11,x=X(u+.009),y=Y(v+unit-.009),w=(unit-.018)*sx,h=(unit-.018)*sy;
    c.fillStyle=`rgb(${169+n},${163+n},${143+n})`;c.fillRect(x,y,w,h);
    c.fillStyle='#ece1c04a';c.fillRect(x,y,w,.012*sy);c.fillStyle='#464d3a44';c.fillRect(x,y+h-.012*sy,w,.012*sy);
    for(let k=0;k<3;k++){c.fillStyle=k%2?'#343e2d16':'#d9ceb21c';c.beginPath();c.ellipse(x+hash(iu+k,iv)*w,y+hash(iu,iv+k+9)*h,w*(.10+hash(iu+k,iv+3)*.20),h*.10,k,0,7);c.fill();}
    if(hash(iu+7,iv)>.87){const chip=.025+hash(iu,iv+9)*.045;polygon(c,[[x,y],[x+chip*sx,y],[x,y+chip*sy]],'#777b65');}
    if(hash(iu+3,iv+17)>.94)stroke(c,[[x+w*.08,y+h*.24],[x+w*.47,y+h*.43],[x+w*.66,y+h*.8],[x+w*.91,y+h*.94]],'#5b62506b',.008*sx);
   }
   for(let k=0;k<15000;k++){c.fillStyle=k%2?'#f2e7c116':'#323d2d22';c.fillRect(hash(k,1)*width,hash(k,4)*height,1,1);}
   // Cracks radiate from existing tree pits; roots never appear in arbitrary pavement centres.
   for(const pit of pits.filter(p=>Math.abs(p.x-(side<0?O-22:O+22))<.5)){
    const v=-pit.z,sg=side<0?-1:1;
    const points=[[pit.x+sg*.5,v+.3],[pit.x+sg*.79,v+.44],[pit.x+sg*1.03,v+.7],[pit.x+sg*1.08,v+1.1]];
    stroke(c,points.map(([u,v])=>[X(u),Y(v)]),'#e4d6b45c',Math.max(1,.04*sx));stroke(c,points.map(([u,v])=>[X(u),Y(v)]),'#49513c',Math.max(1,.012*sx));
    for(let k=0;k<50;k++){const a=hash(k,v)*6.28,r=.55+hash(k+1,v)*.3;c.fillStyle=['#635b3d99','#87804d80','#3e4e2f66'][k%3];c.fillRect(X(pit.x+Math.cos(a)*r),Y(v+Math.sin(a)*r),.025*sx,.035*sy);}
   }
   // Loss of paving stays at the curb edge, not across the clear inner sidewalk.
   for(const [i,v] of [43.5,78.2,104.5].entries()){
    const u=side<0?O-21.48:O+21.48,shape=[[-.18,-.35],[.12,-.40],[.28,-.20],[.22,.12],[.32,.31],[-.12,.42],[-.22,.19]];
    polygon(c,shape.map(([du,dv])=>[X(u+du),Y(v+dv)]),'#69715a');
    for(let k=0;k<36;k++){const du=(hash(k,i)-.5)*.36,dv=(hash(i,k+9)-.5)*.64;c.fillStyle=k%2?'#969077':'#4b5944';c.fillRect(X(u+du),Y(v+dv),.018*sx,.024*sy);}
    cracks.push([u,v,.157]);
   }
   // Subtle repair strips and moss in joints near the drainage points; tile scale stays fixed.
   for(const v of [44.2,81.2,105.8]){const edge=side<0?rect[1]:rect[0];
    for(let k=0;k<85;k++){const u=edge+side*(.04+random()*.27),vv=v+(random()-.5)*1.5;c.fillStyle=k%3?'#6f74542e':'#354a3226';c.beginPath();c.ellipse(X(u),Y(vv),.025*sx,.06*sy,0,0,7);c.fill();}
   }
   // Wall-base damp and curb grime have soft, irregular transitions.
   for(let k=0;k<240;k++){const u=side<0?rect[0]+random()*.24:rect[1]-random()*.24,v=32+random()*86;c.fillStyle='#38482d18';c.beginPath();c.ellipse(X(u),Y(v),.10*sx,(.15+random()*.4)*sy,0,0,7);c.fill();}
  },.155);
 }
 // Recessed gutter grates: low profile and placed beside the curb, outside walking routes.
 for(const side of [-1,1])for(const v of [44.2,81.2,105.8]){const u=O+side*20.62;
  box(.45,.014,.72,0x343c34,u,.026,v);for(const dx of [-.24,.24])box(.035,.025,.78,0x686b5b,u+dx,.036,v);
  for(let k=0;k<9;k++)box(.46,.025,.026,k%3?0x646959:0x7d7157,u,.039,v-.32+k*.08);
 }
 // Individual granite curb caps with joints, including shallow broken corners.
 for(const side of [-1,1])for(let v=32.5;v<118;v+=1.02){if(Math.abs(v-69)<1.7)continue;
  const color=[0xa8a58e,0x979d89,0xb5ad95][Math.floor(hash(v,side)*3)];box(.22,.025,.98,color,O+side*20.98,.188,v);
  if(hash(v,5)>.83)box(.08,.018,.14,0x6e7763,O+side*21.02,.207,v+.31,.15);
 }
 // Local masonry fall: larger pieces remain in gutter pockets, never on the clear route.
 for(const [side,v,count] of [[-1,47,18],[-1,60,22],[-1,77,16],[-1,110,12],[1,51,10],[1,98,12]]){
  const u=O+side*20.35,r=.58;
  if(!safe(u,v,r)||doorway(u,v))continue;
  solids.push([u-r,u+r,v-.85,v+.85]);
  for(let k=0;k<count;k++){
   const x=u+(random()-.5)*.90,z=v+(random()-.5)*1.3,h=.065+random()*.11;
   const m=box(.17+random()*.15,h,.11+random()*.13,[0x91674b,0xa17d5b,0x7d7966,0xb19c7b][k%4],x,h/2+.02,z,random()*3);m.rotation.x=(random()-.5)*.35;m.rotation.z=(random()-.5)*.35;m.castShadow=true;
  }
  for(let k=0;k<3;k++){const m=add(new T.DodecahedronGeometry(1,0),material(0x98927a),u+(random()-.5)*.6,.12,v+(random()-.5),random()*3,true);m.scale.set(.18,.13,.20);}
 }
 // Mineral fragments and glass concentrate against the curb, below ankle height.
 for(let k=0;k<150;k++){
  const side=k%2?-1:1,u=O+side*(20.3+hash(k,5)*.5),v=33+hash(k,2)*84;if(!safe(u,v,.12))continue;
  const m=add(new T.TetrahedronGeometry(.035+hash(k,3)*.045,0),material(k%3?0x8a8e77:0x657b6b),u,.04,v,hash(k,8)*6);m.scale.y=.28;
 }
 // Natural curved grass blades, rooted in pits, gutter seams and fractured joints.
 const positions=[],colors=[],green=[new T.Color(0x82935b),new T.Color(0x9a9c68),new T.Color(0xaaa575),new T.Color(0x627c45)];
 function grass(u,v,y,n){if(!safe(u,v,.20))return;
  for(let k=0;k<n;k++){
   const a=random()*6.28,h=.20+random()*.32,w=.009+random()*.013,lean=.05+random()*.12,x=u+(random()-.5)*.16,z=-v+(random()-.5)*.16,c=green[Math.floor(random()*green.length)],side=[Math.cos(a)*w,Math.sin(a)*w];
   const row=[];for(let j=0;j<4;j++){const t=j/3,bend=t*t*lean;row.push([[x+Math.sin(a)*bend-side[0]*(1-t),y+h*t,z+Math.cos(a)*bend-side[1]*(1-t)],[x+Math.sin(a)*bend+side[0]*(1-t),y+h*t,z+Math.cos(a)*bend+side[1]*(1-t)]]);}
   for(let j=0;j<3;j++)for(const p of [row[j][0],row[j+1][0],row[j][1],row[j][1],row[j+1][0],row[j+1][1]]){positions.push(...p);colors.push(c.r,c.g,c.b);}
  }
 }
 for(const pit of pits){const v=-pit.z;for(let k=0;k<7;k++){const a=k/7*6.28;grass(pit.x+Math.cos(a)*.46,v+Math.sin(a)*.46,.18,7);}}
 for(const [u,v,y=.023] of cracks)grass(u,v,y,8);
 for(const side of [-1,1])for(let v=34;v<117;v+=2.9){grass(O+side*7.83,v,.30,9);grass(O+side*20.82,v,.025,5);}
 if(positions.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});add(g,m,0,0,0);}
 // Dry leaves under the real trees; these sit on the pavement instead of floating.
 for(const pit of pits)for(let k=0;k<16;k++){
  const a=random()*6.28,r=.5+random()*.55,u=pit.x+Math.cos(a)*r,v=-pit.z+Math.sin(a)*r;if(!safe(u,v,.06))continue;
  const leaf=add(new T.CircleGeometry(.025+random()*.035,5),material([0x817343,0x675c37,0x99905a][k%3]),u,.162,v,random()*6);leaf.rotation.x=-Math.PI/2;leaf.scale.y=.45;
 }
 // Static detail is merged by material, with only four ground textures remaining separate.
 const buckets=new Map();for(const m of [...group.children]){if(m.material.map||m.geometry.attributes.color)continue;m.updateMatrix();const key=m.material.uuid+':'+m.castShadow;if(!buckets.has(key))buckets.set(key,{material:m.material,shadow:m.castShadow,parts:[],objects:[]});const b=buckets.get(key),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);b.parts.push(g);b.objects.push(m);}
 for(const b of buckets.values()){const geo=GU.mergeBufferGeometries(b.parts,false);if(!geo)continue;const m=new T.Mesh(geo,b.material);m.castShadow=b.shadow;m.receiveShadow=true;group.add(m);b.objects.forEach(o=>group.remove(o));b.parts.forEach(g=>g.dispose());}
 return{solids,routes:layout.routes,protected:layout.protected};
}
