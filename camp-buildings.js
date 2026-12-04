/* Architectural detail for the four Oroño frontages facing the camp.
   Original parcel footprints and collision volumes are retained. */
function buildCampBuildings({T,GU,scene,lots,doors,signs=[],origin}){
 const selected=lots.filter(l=>l.pu>origin-59&&l.pv>15&&l.pv<130);
 const root=new T.Group();root.name='Frentes del campamento';scene.add(root);
 const modern=new T.Group(),ruins=new T.Group();root.add(modern,ruins);
 const loader=new T.TextureLoader(),maps={};
 for(const [name,file] of [['stone','limestone'],['brick','exposed-brick'],['plaster','lime']]){const t=loader.load('fuentes/rosario-facades-v1/'+file+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;maps[name]=t;}
 const colors=new Map(),material=(color,map,doubleSide=false)=>{const key=color+':'+(map||'')+':'+doubleSide;if(!colors.has(key))colors.set(key,new T.MeshLambertMaterial({color,map:map?maps[map]:null,side:doubleSide?T.DoubleSide:T.FrontSide}));return colors.get(key);};
 const noise=(a,b)=>{const n=Math.sin(a*113.1+b*47.7)*43758.5453;return n-Math.floor(n);};
 function canvasMap(draw,size=512){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
 const terrace=canvasMap((c,n)=>{c.fillStyle='#a09a86';c.fillRect(0,0,n,n);for(let k=0;k<6500;k++){c.fillStyle=k%2?'#ddd1b429':'#403e3233';c.fillRect(noise(k,2)*n,noise(k,5)*n,1,1);}c.strokeStyle='#585e514f';c.lineWidth=2;for(let k=0;k<=n;k+=64){c.beginPath();c.moveTo(k,0);c.lineTo(k,n);c.moveTo(0,k);c.lineTo(n,k);c.stroke();}c.lineWidth=1;c.strokeStyle='#504d3d90';for(let k=0;k<13;k++){let x=noise(k,8)*n,y=noise(k,9)*n;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=(noise(k,j+20)-.5)*30;y+=noise(k,j+31)*18;c.lineTo(x,y);}c.stroke();}});
 const tar=canvasMap((c,n)=>{c.fillStyle='#555e58';c.fillRect(0,0,n,n);for(let k=0;k<4500;k++){c.fillStyle=k%2?'#a6ab9130':'#1f302c30';c.fillRect(noise(k,7)*n,noise(k,6)*n,2,1);}for(let x=0;x<n;x+=82){c.fillStyle='#2c3c35';c.fillRect(x,0,3,n);c.fillStyle='#8b948447';c.fillRect(x+4,0,2,n);}});
 const timber=canvasMap((c,n)=>{c.fillStyle='#75624a';c.fillRect(0,0,n,n);for(let k=0;k<1900;k++){c.fillStyle=k%2?'#d0b68730':'#272b2350';c.fillRect(noise(k,3)*n,noise(k,2)*n,noise(k,8)*68+3,1);}c.fillStyle='#34392e';for(let x=0;x<n;x+=86)c.fillRect(x,0,3,n);});
 const damp=canvasMap((c,n)=>{c.clearRect(0,0,n,n);for(let k=0;k<170;k++){const x=noise(k,91)*n,y=noise(k,92)*n;c.fillStyle=k%3?'rgba(39,47,35,.045)':'rgba(117,101,66,.04)';c.beginPath();c.ellipse(x,y,3+noise(k,93)*19,10+noise(k,94)*70,0,0,7);c.fill();}},256);
 const dampMaterial=new T.MeshLambertMaterial({map:damp,transparent:true,depthWrite:false,color:0xaca58d});
 maps.window=canvasMap((c,n)=>{c.fillStyle='#28362f';c.fillRect(0,0,n,n);const shade=c.createLinearGradient(0,0,n,n);shade.addColorStop(0,'#86907955');shade.addColorStop(.5,'#60786616');shade.addColorStop(1,'#0f1c1b75');c.fillStyle=shade;c.fillRect(0,0,n,n);
  for(let k=0;k<650;k++){c.fillStyle=k%3?'#c9c8a008':'#0c191710';c.fillRect(noise(k,51)*n,noise(k,52)*n,1,4+noise(k,53)*25);}
  c.fillStyle='#c3b99618';c.fillRect(0,n*.83,n,n*.17);c.strokeStyle='#a5b09a24';c.lineWidth=1;c.beginPath();c.moveTo(n*.76,0);c.lineTo(n*.69,n*.33);c.lineTo(n*.82,n*.54);c.stroke();
 },256);
 const concrete=new T.MeshLambertMaterial({map:terrace,color:0xc9c4af}),membrane=new T.MeshLambertMaterial({map:tar,color:0xbbc4b4}),wood=new T.MeshLambertMaterial({map:timber,color:0xb9ad91});
 const iron=material(0x434a43),glass=material(0xa2afa0,'window'),frameMat=material(0xb1afa0),masonry=material(0xc4b69e,'stone');
 function add(group,geo,mat,p,ry=0,shadow=true){const m=new T.Mesh(geo,mat);m.position.set(...p);m.rotation.y=ry;m.castShadow=shadow;m.receiveShadow=true;group.add(m);return m;}
 const baseBox=new T.BoxGeometry(1,1,1);
 function box(group,p,w,h,d,mat,ry=0,shadow=true){const g=baseBox.clone();g.scale(w,h,d);return add(group,g,mat,p,ry,shadow);}
 function bar(group,a,b,r,mat=iron){const av=new T.Vector3(...a),bv=new T.Vector3(...b),delta=bv.clone().sub(av);const m=add(group,new T.CylinderGeometry(r,r,delta.length(),6),mat,av.add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;}
 const boardedLots=new Set();let boardedWindows=0;
 function boardWindow(group,l,a,bottom,height,width,seed){
  boardedLots.add(l);boardedWindows++;
  const rotation=Math.atan2(l.fu,-l.fv),axis=Math.cos(rotation)*l.tu+Math.sin(rotation)*l.tv,count=noise(seed,14)>.78?3:2;
  const at=(u,o,y)=>[l.pu+l.tu*u+l.fu*o,y,-(l.pv+l.tv*u+l.fv*o)];
  for(let k=0;k<count;k++){const cy=bottom+height*(count===3?.19+k*.30:.28+k*.40),length=width*(.88+noise(seed+k,24)*.16),thickness=.12+noise(seed,k+19)*.07,angle=(noise(seed+k,21)-.5)*.24;
   const m=box(group,at(a,.175+k*.005,cy),length,thickness,.07,wood,rotation);m.rotateZ(angle*axis);
   // Small nail heads sit at the actual ends of each angled board.
   for(const sign of [-1,1])box(group,at(a+sign*length*.41*Math.cos(angle),.218+k*.005,cy+sign*length*.41*Math.sin(angle)),.025,.025,.014,iron,rotation,false);
  }
 }
 const foliageMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const vineMaterial=material(0x596044),interior=material(0x111c17),shardMaterial=material(0x75867c);
 function leaf(group,p,size,angle,color,rotation=0){const c=new T.Color(color),u=Math.cos(angle),v=Math.sin(angle),w=size*.32;
  const pts=[[0,0,0],[u*size*.46-v*w,v*size*.46+u*w,.025],[u*size*.5,v*size*.5,.065],[u*size,v*size,0],[u*size*.46+v*w,v*size*.46-u*w,.025]],ids=[0,1,2,1,3,2,3,4,2,4,0,2],positions=[],colors=[];
  for(const i of ids){positions.push(...pts[i]);colors.push(c.r,c.g,c.b);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();add(group,g,foliageMaterial,p,rotation,false);
 }
 // One shared atlas bakes roof weathering; four roofs do not require four extra materials.
 const roofSites=l=>[[-l.w*.36,1.0],[l.w*.35,1.5],[-l.w*.40,l.d*.55],[l.w*.40,l.d*.62],[l.w*.04,l.d*.50]];
 const roofWeather=canvasMap((c,n)=>{c.clearRect(0,0,n,n);const tile=n/2;
  selected.forEach((l,index)=>{const ox=(index%2)*tile,oy=Math.floor(index/2)*tile,W=l.w-.15,D=l.d,X=a=>ox+(a/W+.5)*tile,Y=b=>oy+b/D*tile;
   c.save();c.beginPath();c.rect(ox+2,oy+2,tile-4,tile-4);c.clip();
   // Sediment accumulates at the parapet; the open deck stays lighter.
   for(let k=0;k<190;k++){const edge=k%4,u=noise(k,index+30),a=edge<2?(edge===0?-1:1)*(W/2-.4-noise(k,5)*.8):(u-.5)*(W-.8),b=edge<2?.4+u*(D-.8):(edge===2?.4:D-.4);c.fillStyle=['#41452c14','#80804a20','#242e2421'][k%3];c.beginPath();c.ellipse(X(a),Y(b),(edge<2?.25:.4)*tile/W,(edge<2?.6:.23)*tile/D,0,0,7);c.fill();}
   for(const [j,[a,b]]of roofSites(l).entries()){
    const stain=c.createRadialGradient(X(a),Y(b),1,X(a),Y(b),tile*.14);stain.addColorStop(0,j%2?'#414a2aa0':'#66543f9c');stain.addColorStop(.65,'#80765a48');stain.addColorStop(1,'#62644700');c.fillStyle=stain;c.fillRect(X(a)-tile*.145,Y(b)-tile*.145,tile*.29,tile*.29);
    let px=a,py=b;const sign=a>0?-1:1,pts=[[a,b]];for(let k=1;k<7;k++){px+=sign*(.24+noise(k,j+index)*.20);py+=.13+(noise(k+21,j)-.5)*.5;pts.push([px,py]);}
    for(const [color,width]of [['#c3b89a88',.10],['#2a3326d9',.045]]){c.strokeStyle=color;c.lineWidth=width*tile/W;c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();}
    c.strokeStyle='#323d2a99';c.lineWidth=.018*tile/W;c.beginPath();c.moveTo(X(pts[3][0]),Y(pts[3][1]));c.lineTo(X(pts[3][0]+.30),Y(pts[3][1]-.38));c.lineTo(X(pts[3][0]+.42),Y(pts[3][1]-.69));c.stroke();
   }
   // Sparse grit, softened repair edges and mineral deposits retain the underlying roof material.
   for(let k=0;k<4200;k++){const a=(noise(k,index+45)-.5)*(W-.6),b=.3+noise(k,index+71)*(D-.6);c.fillStyle=k%3?'#d5c9a331':'#26342639';c.fillRect(X(a),Y(b),.6+noise(k,23),.6+noise(k,24));}
   c.restore();
  });
 },1024);
 const roofWeatherMaterial=new T.MeshLambertMaterial({map:roofWeather,transparent:true,depthWrite:false,alphaTest:.015});
 maps.shutterRust=canvasMap((c,n)=>{c.fillStyle='#9b9b88';c.fillRect(0,0,n,n);for(let k=0;k<180;k++){const x=noise(k,71)*n,y=noise(k,72)*n;c.fillStyle=['#6f3e28b0','#a4673778','#42473866'][k%3];c.beginPath();c.ellipse(x,y,3+noise(k,73)*19,8+noise(k,74)*45,noise(k,75),0,7);c.fill();}
  for(let y=0;y<n;y+=12){c.fillStyle='#232e2966';c.fillRect(0,y,n,2);c.fillStyle='#e0d1ac55';c.fillRect(0,y+3,n,1);}for(let k=0;k<450;k++){c.fillStyle=k%2?'#383d3140':'#d8c9a52b';c.fillRect(noise(k,81)*n,noise(k,82)*n,1,3+noise(k,83)*30);}
 },256);
 const shutterMaterials=[material(0x8f9788,'shutterRust'),material(0xb0a08b,'shutterRust')];
 const shopSigns=signs.filter(s=>s.lot&&lots.includes(s.lot)&&s.lot.shop).slice(0,64);
 const signWeather=canvasMap((c,n)=>{c.clearRect(0,0,n,n);shopSigns.forEach((s,index)=>{const x=index%4*256,y=Math.floor(index/4)*64,name=s.lot.biz?s.lot.biz.n:'CERRADO';c.save();c.beginPath();c.rect(x,y,256,64);c.clip();c.fillStyle=['#494c40','#5c4939','#3c4946'][index%3];c.fillRect(x,y,256,64);
  for(let k=0;k<40;k++){c.fillStyle=k%2?'#9d744d3c':'#171e1b42';c.fillRect(x+noise(k,index+40)*256,y+noise(k,index+41)*64,2+noise(k,42)*13,1+noise(k,43)*14);}
  c.fillStyle='#d1c6a3';c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.min(27,380/Math.max(12,name.length))+'px sans-serif';c.fillText(name.toUpperCase(),x+128,y+31,232);
  for(let k=0;k<32;k++){c.fillStyle=['#afa286bb','#333e32cc','#8a68447a'][k%3];c.fillRect(x+noise(k+7,index)*256,y+noise(k+19,index)*64,2+noise(k,52)*10,1+noise(k,53)*3);}
  c.fillStyle='#b1a58a';c.fillRect(x,y,256,2);c.fillStyle='#252e2499';c.fillRect(x,y+60,256,4);c.restore();});
 },1024);
 const signWeatherMaterial=new T.MeshLambertMaterial({map:signWeather});
 let shopShutters=0,boardedShopDoors=0;
 const validation=[];
 function build(group,damaged){
  for(const [index,l] of selected.entries()){
   const height=damaged?l.cut:l.h,cut=height<l.h-.5,top=.15+height+(cut?.04:.27),W=l.w-.15,D=l.d,rotation=Math.atan2(l.fu,-l.fv);
   const at=(a,o,y)=>[l.pu+l.tu*a+l.fu*o,y,-(l.pv+l.tv*a+l.fv*o)];
   const front=(a,o,y,w,h,d,m,shadow=true)=>box(group,at(a,o,y),w,h,d,m,rotation,shadow);
   const roof=(a,b,y,w,h,d,m)=>front(a,-b,y,w,h,d,m);
   // All damage is attached to the existing surfaces; parcel and roof geometry are retained.
   const outline=[[-.48,-.38],[-.28,-.52],[.02,-.42],[.23,-.49],[.46,-.24],[.36,-.03],[.49,.23],[.21,.47],[-.03,.39],[-.29,.49],[-.46,.16],[-.34,-.04]];
   function patch(a,y,w,h){
    for(const [scale,off,mat]of [[1,.041,material(0x9f9986)],[.95,.045,material(0xc8a383,'brick')]]){const points=outline.map(([u,v],k)=>{const rough=.72+noise(k+a*7,y*11)*.42;return at(a+u*w*scale*rough,off,y+v*h*scale*rough);}),g=new T.BufferGeometry(),tri=[];for(let k=1;k<points.length-1;k++)tri.push(0,k,k+1);g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(outline.flatMap(([u,v])=>[(u+.5)*w/1.8,(v+.5)*h/1.8]),2));g.setIndex(tri);g.computeVertexNormals();add(group,g,mat,[0,0,0],0,false);}
   }
   function creeper(a,y,length,off=.26){let previous=at(a,off,y);
    for(let k=1;k<=8;k++){const t=k/8,p=at(a+Math.sin(t*5+index)*.11,off+.018*Math.sin(t*4),y-length*t);bar(group,previous,p,.009,vineMaterial);previous=p;
     for(const sign of [-1,1]){const lp=at(a+Math.sin(t*5+index)*.11+sign*.07,off+.04,y-length*t+.02);leaf(group,lp,.13+noise(k,index)*.12,sign>0?.45:2.6,[0x647146,0x7d8350,0x8e8957][k%3],rotation);}
    }
   }
   const tint=new T.Color(l.c).lerp(new T.Color(0xcac3ae),.55).getHex();const trim=material(tint,'stone');
   validation.push({front:[l.pu,l.pv],damaged,roofHeight:top,bodyHeight:height,footprint:[W,D]});
   // A closed deck, bounded by this parcel, replaces the blank default box top.
   roof(0,D/2,top,W-.12,.07,D-.12,index%2?membrane:concrete);
   const parapet=.56;
   for(const side of [-1,1]){
    roof(side*(W/2-.14),D/2,top+parapet/2,.22,parapet,D-.12,trim);
    roof(side*(W/2-.14),D/2,top+parapet+.045,.29,.09,D-.08,masonry);
   }
   for(const depth of [.15,D-.15]){
    const segments=5,span=(W-.30)/segments;
    for(let s=0;s<segments;s++){if(cut&&s===1&&depth<1)continue;const a=-W/2+.15+(s+.5)*span;roof(a,depth,top+parapet/2,span-.02,parapet,.22,trim);roof(a,depth,top+parapet+.045,span+.02,.09,.29,masonry);}
   }
   // Layered cornice and terminal piers give the outline thickness and shadow.
   front(0,.11,.15+height-.28,W,.30,.34,trim);front(0,.20,.15+height-.10,W+.12,.12,.48,masonry);
   for(const side of [-1,1]){front(side*(W/2-.22),.075,.15+height/2,.25,height-.08,.19,trim);if(l.type==='house')for(let y=.45;y<height-.5;y+=.36)front(side*(W/2-.22),.18,y,.38,.18,.22,masonry);}
   // Blind party walls remain blind, with plaster, floor traces and exposed brick.
   // No invented windows are placed on a boundary shared with another parcel.
   if(l.type!=='house')for(const sign of [-1,1]){
    const sidePoint=(b,y,out=.025)=>at(sign*(W/2+out),-b,y);
    const geo=new T.BufferGeometry(),p=[sidePoint(.03,.16),sidePoint(D-.03,.16),sidePoint(D-.03,height+.14),sidePoint(.03,height+.14)];
    geo.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,D/4,0,D/4,height/4,0,height/4],2));geo.setIndex(sign>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);geo.computeVertexNormals();
    const wall=material(damaged?0x998e78:0xc0b9a6,'plaster',true);add(group,geo,wall,[0,0,0]);
    for(let y=.15+l.fh;y<height-.25;y+=l.fh)box(group,sidePoint(D/2,y,.05),D-.05,.09,.11,trim,rotation+Math.PI/2);
    for(const b of [.32,D-.32])box(group,sidePoint(b,.15+height/2,.06),.18,height,.14,trim,rotation+Math.PI/2);
    if(damaged)for(const [b,y,pw,ph] of [[D*.27,Math.min(height*.30,8),Math.min(D*.24,4),2.2],[D*.70,height*.73,Math.min(D*.20,3.5),Math.min(height*.17,4.2)]]){
     const edge=[[-.50,-.42],[-.29,-.51],[.03,-.39],[.22,-.5],[.49,-.25],[.36,.02],[.48,.30],[.21,.43],[-.02,.35],[-.29,.48],[-.47,.17],[-.35,-.12]];
     const points=edge.map(([u,v])=>sidePoint(b+u*pw,y+v*ph,.035)),g=new T.BufferGeometry(),tri=[];
     for(let i=1;i<edge.length-1;i++)tri.push(0,i,i+1);
     g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(edge.flatMap(([u,v])=>[(u+.5)*pw/2,(v+.5)*ph/2]),2));g.setIndex(tri);g.computeVertexNormals();
     const brick=material(0xc8a383,'brick',true);add(group,g,brick,[0,0,0]);
    }
   }
   if(damaged){
    // Exposed render sits on corner piers and below slab edges, clear of openings and doors.
    for(const side of [-1,1])for(let f=0;f*l.fh<height-1.5;f+=2){const y=.15+f*l.fh+1.1;if(y+.8<height&&noise(f+side*8,index+29)>.52)patch(side*(W/2-.55),y+noise(f,index)*.25,.38+noise(f,4)*.17,.65+noise(f,index)*1.05);}
    if(height>7)patch(-W*.27,.15+l.fh-.42,1.35,.38);
   }
   // Windows follow the same grid used by the original facade shader.
   if(l.frente===undefined){
    const house=l.fh>3.8,n=Math.max(1,Math.floor(W/(house?3.4:3))),cell=W/n,ww=cell*(house?.4:.68);
    for(let f=0;f<l.fl;f++){
     const floor=.15+f*l.fh,bottom=floor+l.fh*(house?.16:.30),upper=floor+l.fh*(house?.86:.84);
     if(upper>height-.45)continue;
     if(f===0&&l.shop)continue;
     for(let col=0;col<n;col++){
      const a=-W/2+(col+.5)*cell,h=upper-bottom;
      // Recessed dark glazing sits behind projecting jambs, mullions and sills.
      front(a,.017,(upper+bottom)/2,ww,h,.036,glass,false);
      for(const sign of [-1,1])front(a+sign*(ww/2+.055),.10,(upper+bottom)/2,.11,h+.14,.23,frameMat);
      front(a,.15,bottom-.06,ww+.30,.13,.40,trim);front(a,.09,upper+.06,ww+.20,.12,.22,trim);
      front(a,.075,(upper+bottom)/2,.045,h,.08,iron,false);front(a,.078,bottom+h*.69,ww,.045,.08,iron,false);
      if(damaged&&col>0&&(noise(col,index+f*7)>.84||(f===0&&col===2))){const pier=a-cell/2,doorHere=doors.some(e=>e.lot===l&&Math.abs(pier-((e.x-l.pu)*l.tu+(-e.z-l.pv)*l.tv))<e.sx/2+.5&&bottom<e.y+e.sy/2);if(!doorHere)patch(pier,bottom+h*(.36+noise(col,f+61)*.3),Math.min(.35+noise(col,f+82)*.28,cell-ww-.22),h*(.3+noise(col,f+57)*.36));}
      if(damaged&&noise(col+index*23,f+71)>.69){
       // An irregular missing pane masks the glazing; shards stay inside its existing frame.
       const sign=noise(col,f+43)>.5?1:-1,center=a+sign*ww*.24,bw=ww*.39,bh=h*.67,cy=bottom+h*.50;
       const edge=[[-.45,-.50],[-.50,-.12],[-.31,.04],[-.47,.49],[-.09,.37],[.03,.50],[.24,.31],[.48,.44],[.36,.06],[.49,-.21],[.23,-.46],[-.08,-.38]],pts=edge.map(([u,v])=>at(center+u*bw,.046,cy+v*bh)),g=new T.BufferGeometry(),tri=[];
       for(let k=1;k<pts.length-1;k++)tri.push(0,k+1,k);g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(tri);g.computeVertexNormals();add(group,g,interior,[0,0,0],0,false);
       for(const k of [1,4,7,10]){const n=(k+1)%pts.length,p0=at(center+edge[k][0]*bw,.050,cy+edge[k][1]*bh),p1=at(center+edge[n][0]*bw,.050,cy+edge[n][1]*bh);bar(group,p0,p1,.007,shardMaterial);
        if(k===1||k===7){const tip=at(center+edge[k][0]*bw*.64,.052,cy+edge[k][1]*bh*.66),shard=new T.BufferGeometry();shard.setAttribute('position',new T.Float32BufferAttribute([...p0,...tip,...p1],3));shard.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0],2));shard.computeVertexNormals();add(group,shard,shardMaterial,[0,0,0],0,false);}}

      }
      // Deep sill returns and a sheltered reveal give the opening a visible thickness.
      for(const side of [-1,1])front(a+side*(ww/2-.025),.045,(upper+bottom)/2,.05,h,.09,iron,false);
      if(damaged&&noise(col+index*7,f+51)>.35){add(group,new T.PlaneGeometry(ww+.18,.40+noise(col,f)*.35),dampMaterial,at(a,.032,bottom-.34),rotation,false);}
      if(house){
       const pts=[];for(let k=0;k<=14;k++){const theta=Math.PI*k/14;pts.push(new T.Vector3(...at(a-Math.cos(theta)*(ww+.20)/2,.13,upper+.07+Math.sin(theta)*.34)));}
       add(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.055,5,false),trim,[0,0,0]);
       front(a,.18,upper+.42,.22,.18,.25,masonry);
      }else if(damaged&&noise(col+index*13,f+31)>.86){
       const shutter=front(a-ww*.28,.19,(upper+bottom)/2,ww*.43,h*.94,.055,wood);shutter.rotation.y+=.24;
       for(let k=0;k<4;k++)front(a+ww*.30,.11,bottom+h*(.12+k*.21),ww*.36,.028,.075,iron,false);
      }
      // A few broken shutters and boarded bays share the existing window opening.
      if(damaged&&noise(col+index*11,f*2)>.64)boardWindow(group,l,a,bottom,h,ww,col+index*53+f*17);
     }
    }
   }
   // Actual metal railings occupy the footprint of the existing balconies.
   if(l.balc||l.balcR){const span=W*(l.balc?.72:.85),off=l.balc?1.38:1.27;
    for(let floor=1;floor<l.fl;floor++){const y=.15+floor*l.fh;if(y+1.14>height-.15)continue;
     front(0,off,y+1.09,span,.055,.065,iron);front(0,off,y+.15,span,.05,.06,iron);
     for(let a=-span/2;a<=span/2;a+=.46)front(a,off,y+.62,.035,.92,.05,iron,false);
     for(const side of [-1,1])front(side*span/2,off-.52,y+.62,.05,1.0,1.06,iron);
     front(0,.62,y-.12,span,.14,1.24,trim);
     front(0,1.20,y-.21,span,.10,.13,iron,false);
     if(damaged&&(floor===1||floor%3===index%3)){creeper(floor===1?span*.12:-span*.31,y-.05,.65+noise(floor,index)*1.05,1.29);if(floor===1)creeper(-span*.22,y-.05,.90,1.29);}

     for(const a of [-span*.34,span*.34]){front(a,.38,y-.36,.18,.40,.55,trim);front(a,.59,y-.27,.26,.14,.62,masonry);}
     if(damaged&&floor%3===index%3){const a=span*.28;front(a,.88,y+.26,.52,.32,.34,material(0x737359));front(a,.88,y+.43,.62,.05,.42,trim);}

    }
   }
   // Follow the existing door locations instead of painting a second entrance.
   for(const entry of doors.filter(d=>d.lot===l)){
    const a=(entry.x-l.pu)*l.tu+(-entry.z-l.pv)*l.tv,y=entry.y,w=entry.sx,h=entry.sy;
    front(a,.13,y,w-.07,h-.04,.08,wood);
    for(const side of [-1,1])front(a+side*(w/2+.10),.24,y,.18,h+.18,.38,trim);
    front(a,.24,y+h/2+.09,w+.38,.20,.38,trim);
    for(let k=0;k<3;k++)front(a,.19,y-h*.32+k*h*.31,w-.22,.045,.03,iron,false);
    front(a+w*.27,.22,y-.08,.04,.18,.05,material(0xa79b72),false);
    // A threshold is shallow enough to remain within the existing doorstep.
    front(a,.31,.20,w+.25,.09,.65,masonry);
   }
   // A few wall-mounted condensers occupy service bays, rather than repeating on every floor.
   if(l.type!=='house')for(let f=1;f<l.fl;f+=3){const y=.15+f*l.fh+.60;if(y+.6>height-.7)continue;const a=(index%2?-1:1)*W*.38;
    front(a,.38,y,.78,.48,.52,frameMat);front(a,.67,y,.69,.39,.045,iron,false);
    const g=new T.TorusGeometry(.135,.018,4,12);add(group,g,iron,at(a-.12,.71,y),rotation,false);
    for(const sign of [-1,1])front(a+sign*.29,.34,y-.32,.045,.18,.52,iron,false);
    bar(group,at(a+.30,.20,y-.18),at(a+.30,.20,y-1.05),.019,iron);
   }
   // Drain pipes attach to the wall and terminate at grade.
   const pipeA=W/2-.54;bar(group,at(pipeA,.25,.32),at(pipeA,.25,height-.30),.044,iron);for(let y=1;y<height;y+=3)front(pipeA,.25,y,.15,.04,.11,iron,false);
   // Roof servicing follows the parcel axes; surface repairs never alter the building outline.
   for(const sign of [-1,1])roof(sign*(W/2-.47),D/2,top+.045,.13,.025,D-.70,iron);
   for(let b=2.1;b<D-1;b+=3.5){
    if(index%2)roof(0,b,top+.047,W-.85,.016,.055,iron);
    else if(damaged&&noise(b,index)>.45){const width=Math.min(W*.24,3.2),depth=1.15+noise(b,2);roof(W*.16,b,top+.044,width,.018,depth,membrane);roof(W*.16,b-depth/2,top+.058,width,.015,.035,iron);}
   }
   // Small chimney stacks with dark open flues and a cap supported above the opening.
   if(l.type==='house'||index===3){const a=W*.27,b=D*.71;roof(a,b,top+.43,.56,.80,.62,material(0xa88c70,'brick'));roof(a,b,top+.85,.39,.025,.43,iron);for(const sign of [-1,1])roof(a+sign*.25,b,top+.94,.05,.18,.49,masonry);roof(a,b,top+1.06,.72,.10,.78,masonry);}
   if(damaged){
    // Cornice damp and rooted ivy form small groups instead of a repeated green fringe.
    for(const a of [-W*.36,W*.28])creeper(a,top+.18,.8+noise(a,index)*1.5,.28);
    for(const sign of [-1,1]){
     const a=sign*W*.34,b=.65+index*.34,p=at(a,-b,top+.08);
     for(let k=0;k<7;k++){const angle=k*.9,h=.15+noise(k,index)*.20,tip=at(a+Math.cos(angle)*.13,-(b+Math.sin(angle)*.13),top+.08+h);bar(group,p,tip,.006,vineMaterial);leaf(group,tip,.13,angle,[0x647146,0x7d8350,0x8e8957][k%3],rotation+k*.73);}
     // Small mineral fragments remain on the deck beside the weathered pretil.
     for(let k=0;k<7;k++)roof(a+(noise(k,2)-.5)*.65,b+(noise(k,3)-.5)*.45,top+.085,.10+noise(k,4)*.13,.08,.08+noise(k,5)*.12,masonry);
    }
   }
   if(damaged){
    // A thin weathering layer follows the same rectangular roof; no holes or displaced vertices.
    const inset=.34,corners=[[-W/2+inset,inset],[W/2-inset,inset],[W/2-inset,D-inset],[-W/2+inset,D-inset]],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap(([a,b])=>at(a,-b,top+.043)),3));g.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([a,b])=>[(index%2+(a/W+.5))/2,1-(Math.floor(index/2)+b/D)/2]),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(group,g,roofWeatherMaterial,[0,0,0],0,false);
    for(const [j,[a,b]]of roofSites(l).entries()){
     // Fragments sit beside parapets and failed joints, rather than being scattered uniformly.
     if(j<4)for(let k=0;k<13;k++){const da=(noise(k+j*11,index+60)-.5)*1.25,db=(noise(k+j*7,index+61)-.5)*.72,h=.045+noise(k,j+33)*.10;
      const piece=roof(a+da,b+db,top+.037+h/2,.12+noise(k,j+8)*.27,h,.08+noise(k,j+9)*.18,k%3?masonry:material(0xc8a383,'brick'));piece.rotateY(noise(k,index)*2.6);
     }
     // Plants share the crack origins in the atlas, with short stems and varied folded leaves.
     for(let k=0;k<7;k++){const da=(noise(k+j,index+92)-.5)*.30,db=(noise(k+j,index+94)-.5)*.26,root=at(a+da,-(b+db),top+.049),height=.14+noise(k,j+42)*.28,tip=at(a+da+.07*Math.sin(k),-(b+db+.06*Math.cos(k)),top+.049+height);bar(group,root,tip,.006,vineMaterial);
      for(const sign of [-1,1]){const lp=[tip[0],tip[1]-.07,tip[2]];leaf(group,lp,.10+noise(k,j+51)*.12,sign>.0?.8:2.4,[0x647146,0x7d8350,0x8e8957][(k+j)%3],rotation+k*.9);}
     }
    }
    // A few fallen strips of flashing remain flat beside the parapet.
    for(const sign of [-1,1]){const strip=roof(sign*W*.37,D*.25,top+.053,.065,.035,1.1+index*.16,iron);strip.rotateY(sign*.23);}
   }
   // Rooftop equipment sits on the deck, never at the original uncut height.
   const roomW=Math.min(3.2,W*.35),roomD=Math.min(3.4,D*.23),roomB=D-roomD/2-.8,roomA=-W*.20;
   roof(roomA,roomB,top+.78,roomW,1.5,roomD,material(0xb4aa92,'plaster'));
   roof(roomA,roomB,top+1.59,roomW+.18,.12,roomD+.18,membrane);
   // Access door, coping and vent slats keep the rooftop room from reading as a blank cube.
   roof(roomA,roomB-roomD/2-.04,top+.64,.65,1.12,.045,wood);
   for(let k=0;k<4;k++)roof(roomA+roomW*.28,roomB-roomD/2-.07,top+1.02+k*.10,.36,.035,.06,iron);
   roof(roomA,roomB-roomD/2-.10,top+1.53,roomW+.25,.09,.23,masonry);

   const ventA=W*.29,ventB=D*.43;
   roof(ventA,ventB,top+.28,1.15,.50,.78,frameMat);roof(ventA,ventB,top+.59,1.28,.12,.90,iron);
   for(let k=0;k<5;k++)roof(ventA,ventB-.30+k*.14,top+.35,1.17,.04,.035,iron);
   // A low rooftop water tank with supporting legs and an attached supply pipe.
   const tankA=-W*.24,tankB=D*.34;
   roof(tankA,tankB,top+.10,1.40,.15,1.40,trim);
   for(const a of [-.45,.45])for(const b of [-.45,.45])roof(tankA+a,tankB+b,top+.37,.07,.55,.07,iron);
   const tankP=at(tankA,-tankB,top+1.03);add(group,new T.CylinderGeometry(.57,.59,.90,16),material(0x5d655b),tankP);
   for(const dy of [-.30,.30])add(group,new T.TorusGeometry(.586,.019,5,20),iron,[tankP[0],tankP[1]+dy,tankP[2]]).rotation.x=Math.PI/2;
   add(group,new T.CylinderGeometry(.35,.35,.06,12),iron,[tankP[0],top+1.52,tankP[2]]);
   bar(group,at(tankA+.64,-tankB,top+.12),at(tankA+.64,-tankB,top+1.1),.025,iron);
   // The low house has a separate corrugated laundry shelter at the back.
   if(l.type==='house'){
    const a0=-W*.28,a1=W*.26,b0=D*.68,b1=D-.55;
    const point=(a,b)=>at(a,-b,top+.85+(b-b0)/(b1-b0)*.42);
    const positions=[],uv=[],indices=[],nu=36,nv=6;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=point(a0+(a1-a0)*u,b0+(b1-b0)*v);p[1]+=.022*Math.sin(i*Math.PI*1.6);positions.push(...p);uv.push(u,v);}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;indices.push(a,b,a+1,a+1,b,b+1);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const m=new T.MeshLambertMaterial({map:tar,color:0xb3b4a1,side:T.DoubleSide});add(group,geo,m,[0,0,0]);
    for(const a of [a0,a1])for(const b of [b0,b1])bar(group,at(a,-b,top),point(a,b),.035,iron);
   }
   // Exposed slab edge and reinforcement belong only to a cut roof.
   if(cut){for(let k=0;k<5;k++){const a=-W*.33+k*W*.13;bar(group,at(a,-.3,top),at(a+.06,-.32,top+.45+noise(k,index)*.3),.016,iron);}front(0,.02,top-.09,W,.18,.14,material(0x857966,'brick'));}
  }
  if(damaged){
   // Extend the same real wooden boards to additional ordinary frontages across the neighbourhood.
   // Atlas-painted and special façades are excluded: their openings do not share this window grid.
   for(const l of lots){if(selected.includes(l)||l.type==='parking'||l.special||l.frente!==undefined||noise(l.pu,l.pv)<.40)continue;
    const W=l.w-.15,house=l.fh>3.8,n=Math.max(1,Math.floor(W/(house?3.4:3))),cell=W/n,ww=cell*(house?.4:.68),height=l.cut===undefined?l.h:l.cut;
    let boarded=0;const maximum=2+Math.floor(noise(l.pu+4,l.pv)*4);
    for(let f=0;f<Math.min(l.fl,5)&&boarded<maximum;f++){
     if(f===0&&l.shop)continue;const bottom=.15+f*l.fh+l.fh*(house?.16:.30),upper=.15+f*l.fh+l.fh*(house?.86:.84);if(upper>height-.45)continue;
     for(let col=0;col<n&&boarded<maximum;col++){
      if(noise(l.pu+col*13,l.pv+f*17)<.64)continue;const a=-W/2+(col+.5)*cell;
      const entry=doors.some(d=>d.lot===l&&bottom<d.y+d.sy/2&&Math.abs(a-((d.x-l.pu)*l.tu+(-d.z-l.pv)*l.tv))<(ww+d.sx)/2+.15);if(entry)continue;
      boardWindow(group,l,a,bottom,upper-bottom,ww,l.pu*.37+l.pv+f*17+col);boarded++;
     }
    }
   }
  }
  if(damaged){
   // Closed roller shutters follow the same ground-floor opening grid as the original façade.
   for(const l of lots){if(!l.shop||l.special||l.frente!==undefined||l.w<3)continue;
    const W=l.w-.15,n=Math.max(1,Math.floor(W/(l.fh>3.8?3.4:3))),cell=W/n,rotation=Math.atan2(l.fu,-l.fv),limit=1+Math.floor(noise(l.pu,l.pv)*3);let count=0,closedEntry=false;
    const at=(a,o,y)=>[l.pu+l.tu*a+l.fu*o,y,-(l.pv+l.tv*a+l.fv*o)];
    for(let col=0;col<n&&count<limit;col++){
     if(noise(l.pu+col*11,l.pv+8)<.35)continue;const a=-W/2+(col+.5)*cell,width=cell*.84,bottom=.15+l.fh*.05,upper=.15+l.fh*.84;
     const entry=doors.some(d=>d.lot===l&&Math.abs(a-((d.x-l.pu)*l.tu+(-d.z-l.pv)*l.tv))<(width+d.sx)/2+.12);if(entry&&noise(l.pu,l.pv+77)<.54)continue;if(entry)closedEntry=true;
     const positions=[],uv=[],indices=[],rows=42;
     for(let j=0;j<=rows;j++)for(let k=0;k<2;k++){positions.push(...at(a+(k-.5)*width,.19+.012*Math.cos(j*Math.PI),bottom+(upper-bottom)*j/rows));uv.push(k,j/rows);}
     for(let j=0;j<rows;j++){const a=j*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
     // Both sides are inexpensive for these thin sheets and avoid orientation differences between streets.
     const shutter=shutterMaterials[col%2];shutter.side=T.DoubleSide;add(group,geo,shutter,[0,0,0],0,false);
     for(const sign of [-1,1])box(group,at(a+sign*(width/2+.04),.22,(upper+bottom)/2),.065,upper-bottom+.06,.13,iron,rotation,false);
     box(group,at(a,.23,bottom+.055),width,.085,.09,iron,rotation,false);count++;shopShutters++;
    }
    if(!closedEntry&&noise(l.pu+91,l.pv)>.60){const entry=doors.find(d=>d.lot===l);if(entry){const a=(entry.x-l.pu)*l.tu+(-entry.z-l.pv)*l.tv;boardWindow(group,l,a,entry.y-entry.sy/2+.10,entry.sy-.20,entry.sx*.96,l.pu+l.pv*2);boardedShopDoors++;}}
   }
   // One sign atlas keeps lettering, scratches and faded paint in a single draw group.
   shopSigns.forEach((s,index)=>{const l=s.lot,rotation=Math.atan2(l.fu,-l.fv),offset=.078,p=[s.x+l.fu*offset,s.y,s.z-l.fv*offset],g=new T.PlaneGeometry(s.sx*.98,s.sy*.96),uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(index%4+uv.getX(k))/4,1-(Math.floor(index/4)+1-uv.getY(k))/16);
    add(group,g,signWeatherMaterial,p,rotation,false);
   });
  }
  // Merge all static parts by material, retaining actual geometry and UVs.
  const buckets=new Map();for(const m of [...group.children]){m.updateMatrix();const key=m.material.uuid+':'+m.castShadow;if(!buckets.has(key))buckets.set(key,{m:m.material,shadow:m.castShadow,parts:[],objects:[]});const b=buckets.get(key),geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrix);b.parts.push(geo);b.objects.push(m);}
  for(const b of buckets.values()){const geo=GU.mergeBufferGeometries(b.parts,false);if(!geo)continue;const m=new T.Mesh(geo,b.m);m.castShadow=b.shadow;m.receiveShadow=true;group.add(m);b.objects.forEach(o=>group.remove(o));b.parts.forEach(p=>p.dispose());}
 }
 build(modern,false);build(ruins,true);
 const stats={boardedBuildings:boardedLots.size,boardedWindows,shopShutters,boardedShopDoors,weatheredSigns:shopSigns.length,drawCalls:ruins.children.length,triangles:ruins.children.reduce((sum,m)=>sum+(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3,0)};
 return{stats,setEra(apoc){modern.visible=!apoc;ruins.visible=apoc;},validation};
}
