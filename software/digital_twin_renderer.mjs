export function createTwin(THREE,canvas,materials){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.1;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,1,30000);
 const group=new THREE.Group();scene.add(group);
 scene.add(new THREE.HemisphereLight(0xe4efff,0x77604b,2));
 const key=new THREE.DirectionalLight(0xffeddb,2.4);key.position.set(-900,1400,-1200);scene.add(key);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-0.00025;key.shadow.normalBias=.65;
 const fill=new THREE.DirectionalLight(0xb4d8ff,1.5);fill.position.set(900,600,500);scene.add(fill);
 renderer.shadowMap.autoUpdate=false;
 const palette={};
 for(const name of Object.keys(materials.materials)){
  const data=materials.pixels(name,128);
  const texture=new THREE.DataTexture(new Uint8Array(data),128,128,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.needsUpdate=true;
  palette[name]=new THREE.MeshStandardMaterial({map:texture,roughness:name==="metal"?.4:.85,metalness:name==="metal"?.6:0,side:THREE.DoubleSide});
 }
 // Woven cloth and perforated metal. Repeated in physical units on the baffle.
 const weave=new Uint8Array(128*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const n=2*Math.PI/8,light=63+38*Math.cos(n*(x+y))+32*Math.sin(n*(x-y));
  weave.set([light,light*.99,light*.93,255],4*(128*y+x));
 }
 const cloth=new THREE.DataTexture(weave,128,128);
 cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping;
 cloth.colorSpace=THREE.SRGBColorSpace;
 cloth.magFilter=THREE.LinearFilter;cloth.generateMipmaps=true;cloth.minFilter=THREE.LinearMipmapLinearFilter;cloth.needsUpdate=true;
 function finish(color,roughness,metalness=0,extra={}){
  return new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide,...extra});
 }
 palette.mesh=finish(0xffffff,.45,.32,{map:cloth,bumpMap:cloth,bumpScale:.45});
 palette.recess=finish(0x08090a,.94);
 palette.nylon=finish(0x28292c,.59,.04);
 palette.nickel=finish(0xbdbfbe,.38,.54);
 palette.steel=finish(0x9a9c9d,.35,.64);
 palette.brass=finish(0xcba365,.36,.57);
 palette.graphite=finish(0x28292b,.58,.14);
 palette.gunmetal=finish(0x535557,.5,.38);
 palette.darkMesh=finish(0xc8cccf,.58,.22,{map:cloth,bumpMap:cloth,bumpScale:.38});
 // Alternating over/under wire highlights, shared between both e 906 screens.
 const wirePixels=new Uint8Array(256*256*4);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=(x+y)/16,v=(x-y)/16;
  const du=u-Math.round(u),dv=v-Math.round(v);
  const over=(Math.round(u)+Math.round(v))&1;
  const wire=d=>Math.sqrt(Math.max(0,1-(d/.27)**2));
  const top=wire(over?du:dv),below=wire(over?dv:du);
  const lum=Math.round(20+top*220+(1-top)*below*132);
  wirePixels.set([lum,lum,lum,255],4*(256*y+x));
 }
 const wire=new THREE.DataTexture(wirePixels,256,256);
 wire.wrapS=wire.wrapT=THREE.RepeatWrapping;wire.colorSpace=THREE.SRGBColorSpace;
 wire.generateMipmaps=true;wire.minFilter=THREE.LinearMipmapLinearFilter;wire.magFilter=THREE.LinearFilter;
 wire.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());wire.needsUpdate=true;
 palette.basket=finish(0x888d94,.43,.36,{map:wire,bumpMap:wire,bumpScale:.21});
 palette.steelMesh=finish(0x979da5,.55,.3,{map:wire,bumpMap:wire,bumpScale:.17});
 function print(id,text,vertical=false){
  const c=document.createElement("canvas");
  c.width=vertical?128:768;c.height=vertical?768:160;
  const g=c.getContext("2d");
  g.fillStyle="#191b1d";g.fillRect(0,0,c.width,c.height);
  g.translate(c.width/2,c.height/2);
  if(vertical)g.rotate(-Math.PI/2);
  g.fillStyle="#f1f0e9";g.font="bold 84px Arial";g.textAlign="center";g.textBaseline="middle";
  if(id==="ePrint"){
   g.clearRect(-384,-80,768,160);g.scale(1.7,1);g.font="bold italic 128px Arial";g.fillText(text,0,0);
  }else if(id==="frontPrint"){
   g.scale(1.55,1);g.font="bold 132px Arial";g.fillText(text,0,0);
  }else if(id==="filterPrint"){
   g.strokeStyle="#ddd";g.lineWidth=5;
   for(const k of [-1,0,1]){
    const y=k*52;
    g.beginPath();g.moveTo(-310,y);g.lineTo(-110,y);
    g.bezierCurveTo(30,y,60,y+k*24,145,y+k*24);g.lineTo(310,y+k*24);g.stroke();
   }
  }else if(id==="badgePrint"){
   g.scale(3.2,1);g.strokeStyle="#ddd";g.lineWidth=9;g.strokeRect(-95,-63,190,126);
   g.lineWidth=26;g.beginPath();g.moveTo(-90,48);g.bezierCurveTo(20,48,-20,-48,90,-48);g.stroke();
  }else g.fillText(text,0,0,690);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;
  map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(id==="smPrint"){map.repeat.x=2;map.offset.x=0;}
  palette[id]=finish(0xffffff,.64,.06,{map,alphaTest:id==="ePrint"?.35:0});
 }
 print("smPrint","SHURE   SM57");
 print("mdPrint","SENNHEISER",true);
 print("badgePrint","");
 print("filterPrint","");
 print("ePrint","e 906");
 print("frontPrint","FRONT");
 print("selector","M   •   •   •   S");
 palette.rubber=finish(0x282a2d,.72);
 palette.silver=finish(0xd0d5da,.3,.62);
 palette.grille=finish(0xffefd7,.87,0,{map:cloth,transparent:true,opacity:.65,depthWrite:false});
 palette.tolex.bumpMap=palette.tolex.map;palette.tolex.bumpScale=.65;
 palette.cone.map.repeat.set(10,4);
 palette.cone.color.set(0xd8d7d2);
 palette.wood.map.repeat.set(8,13);
 palette.wood.color.set(0x937e76);
 palette.fabric.map.repeat.set(36,18);
 palette.metal.map.repeat.set(3,2);
 const rim=new THREE.DirectionalLight(0xffce98,2.1);
 rim.position.set(1,1,-1);scene.add(rim);
 const reticle=new THREE.MeshBasicMaterial({color:0x84ffdb,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
 const warningMaterial=new THREE.MeshBasicMaterial({color:0xff5544,wireframe:true,depthTest:false,transparent:true,opacity:.85});
 const pathMaterial=new THREE.MeshBasicMaterial({color:0x55ddbb}),hitMaterial=new THREE.MeshBasicMaterial({color:0xff5544}),envelopeMaterial=new THREE.MeshBasicMaterial({color:0x55aaff,wireframe:true,transparent:true,opacity:.35});
 const dimensionMaterial=new THREE.LineBasicMaterial({color:0x55ddbb,depthTest:false});
 const cache=new Map();let generation=0;
 function cached(key,make){let entry=cache.get(key);if(!entry){entry={geometry:make(),generation};cache.set(key,entry);}entry.generation=generation;return entry.geometry;}
 const aimMaterial=new THREE.LineBasicMaterial({color:0x83efce,transparent:true,depthWrite:false,depthTest:false});
 function clear(){while(group.children.length){const m=group.children[0];group.remove(m);if(!m.userData.cached)m.geometry.dispose();}}
 function prune(){for(const [key,entry] of cache)if(entry.generation!==generation){entry.geometry.dispose();cache.delete(key);}}
 let previousKey=null;
 let lastClose,frame=0;
 const previousFocus=new THREE.Vector3();
 function renderCamera(enclosure,view){
 cancelAnimationFrame(frame);
 const from=camera.position.clone(),oldFocus=previousFocus.clone();
 const animate=lastClose!==undefined && lastClose!==view.closeUp && !matchMedia("(prefers-reduced-motion: reduce)").matches;
 lastClose=view.closeUp;
 const span=Math.max(enclosure.width,enclosure.height,enclosure.depth);
 const yaw=(view.yaw??35)*Math.PI/180,pitch=(view.pitch??20)*Math.PI/180,r=span*2.6/(view.zoom??1);
 camera.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch));
 const focus=view.focus||[0,0,0],target=new THREE.Vector3(focus[0]+(view.panX||0),focus[1]+(view.panY||0),focus[2]);camera.position.add(target);camera.lookAt(target);
 const w=canvas.clientWidth||900,h=canvas.clientHeight||660;if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const destination=camera.position.clone(),start=performance.now();
 function paint(now){
  const progress=animate?Math.min(1,Math.max(0,(now-start)/280)):1;
  const t=progress*progress*(3-2*progress);
  camera.position.lerpVectors(from,destination,t);
  previousFocus.lerpVectors(oldFocus,target,t);
  camera.lookAt(previousFocus);
  // Hide furniture on the camera side of the rig.
  for(const item of group.children)if(item.userData.room){
   const {x,z}=item.position;
   item.visible=x*camera.position.x+z*camera.position.z<=0;
  }
  renderer.render(scene,camera);
  if(progress<1&&!canvas.hidden)frame=requestAnimationFrame(paint);
 }
 paint(start);
 }
 function render(model,enclosure,view={}){
  const sceneKey=JSON.stringify([model,enclosure,view.aimEnd,view.closeUp,view.cutaway,view.studio,view.aiming,view.cable,view.connector,view.conflicts,view.motion,view.showEnvelopes,view.dimensionTarget,view.selectedConflict,view.speakerTarget,view.hideTargetRing]);
  if(sceneKey===previousKey){renderCamera(enclosure,view);return;}
  previousKey=null;generation++;clear();renderer.shadowMap.needsUpdate=true;
  function detail(id,make,material,position){
   const part=new THREE.Mesh(cached("detail:"+id,make),palette[material]);
   part.position.set(...position);part.userData.cached=true;
   part.castShadow=part.receiveShadow=true;
   group.add(part);return part;
  }
  function block(size,point,material){
   return detail("block"+size,()=>new THREE.BoxGeometry(...size),material,point);
  }
  if(!view.cutaway){
   const {width:w,height:h,depth:d}=enclosure,t=Math.min(w/12,h/12,d/6,21);
   for(const sign of [-1,1]){
    block([w,t*.38,t],[0,sign*(h/2-t*.5),t*.46],"rubber");
    block([t*.38,h,t],[sign*(w/2-t*.5),0,t*.46],"rubber");
    for(const sy of [-1,1])for(const z of [0,-d+t]){
     const x=sign*(w/2-t*.65),y=sy*(h/2-t*.65);
     block([t*1.5,t*1.5,t*1.5],[x,y,z],"metal");
     block([t*.16,t*.16,t*.1],[x,y,z+t*.75],"silver");
    }
    block([t*.6,t*1.1,t*.84],[sign*2*t,h/2+t*.46,-d/2],"metal");
   }
   block([t*4.5,t*.52,t*.88],[0,h/2+t,-d/2],"rubber");
   if(view.studio){
    const face=detail("grille"+[w,h,t],()=>{
     const g=new THREE.PlaneGeometry(w-t,h-t),uv=g.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/42,uv.getY(i)*h/42);
     return g;
    },"grille",[0,0,t*.46]);
    face.castShadow=false;
   }
  }
  for(const o of globalThis.OMBDigitalTwinV09.visibleObjects(model,view.cutaway)){
   if(view.closeUp && o.group==="reference")continue;
   if(/^speaker-\d+$/.test(o.id)){
    const r=Math.max(...o.profile.map(p=>p[0])),[x,y]=o.center;
    detail("roll"+r,()=>new THREE.TorusGeometry(.833*r,.052*r,16,96),"rubber",[x,y,1]);
    const dome=detail("cap"+r,()=>new THREE.SphereGeometry(.276*r,48,20),"cone",[x,y,-.17*r]);
    dome.scale.z=.53;
    for(const k of [.66,.695,.73])detail("rib"+[r,k],()=>new THREE.TorusGeometry(k*r,.006*r,6,80),"cone",[x,y,-r*(.025+(.73-k)*.32)]);
   }
   if(o.group==="reference" && /^(frame_|bridge)/.test(o.id)){
    const [x,y,z]=o.center,[w,h,d]=o.size;
    for(const k of [-.32,0,.32])block(w>h?[w,2,1]:[2,h,1],[x+(h>w?k*w:0),y+(w>h?k*h:0),z+d/2],"rubber");
    if(o.id==="bridge")for(const sign of [-1,1]){
     const cx=x+sign*(w/2-22);
     block([42,42,38],[cx,y,z+d/2+19],"rubber");
     block([42,42,6],[cx,y,z+d/2+38],"silver");
     block([9,9,13],[cx,y,z+d/2+46],"metal");
    }
   }
   if(o.outlet){
    const theta=o.yaw||0;
    const axis=new THREE.Vector3(...(o.axis===1?[0,-1,0]:o.axis===0?
     [Math.cos(theta),0,-Math.sin(theta)]:[Math.sin(theta),0,Math.cos(theta)]));
    const end=new THREE.Vector3(...o.center).addScaledVector(axis,o.outlet);
    if(!view.cable && (view.studio||view.aiming)){
     const floor=-enclosure.height/2+3.4;
     const pts=[end,end.clone().addScaledVector(axis,28),end.clone().addScaledVector(axis,65).add(new THREE.Vector3(0,-38,0)),
      new THREE.Vector3(end.x+14,floor+65,end.z+85),new THREE.Vector3(end.x+36,floor+5,end.z+105),
      new THREE.Vector3(end.x+125,floor,end.z+125),new THREE.Vector3(end.x+enclosure.width*1.5+155,floor,end.z+235)];
     detail("lead"+JSON.stringify(pts),()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,3.3,16,false),"rubber",[0,0,0]);
    }
   }
   if(!view.hideTargetRing && !view.studio && o.id==="speaker-"+view.speakerTarget){
    const radius=Math.max(...o.profile.map(point=>point[0]))*.89;
    const points=Array.from({length:96},(_,i)=>{
     const angle=i*Math.PI/48;
     return new THREE.Vector3(radius*Math.cos(angle),radius*Math.sin(angle),0);
    });
    const ring=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),dimensionMaterial);
    ring.position.set(...o.center);
    ring.renderOrder=11;
    ring.raycast=()=>{};
    group.add(ring);
   }
   if(model.objects.some(v=>v.id===o.id+"-visual"))continue;
   const geometryKey=JSON.stringify([o.rings,o.gap,o.contour,o.taper,o.section,o.round,o.bevel,o.labelAxis,o.material,o.type,o.size,o.profile,o.axis,o.holes,o.radius,o.type==="segment"?Math.hypot(...o.end.map((v,i)=>v-o.start[i])):null]);
   const geometry=cached(geometryKey,()=>{let geometry;
   if(o.rings){
    // Horizontal superellipse sections, with shared vertices around the seam.
    const positions=[],indices=[],steps=96;
    o.rings.forEach(([y,w,d,n],j)=>{
     for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,x=Math.sin(a),z=Math.cos(a);
      const k=(Math.abs(x)**n+Math.abs(z)**n)**(-1/n);
      positions.push(w*x*k,y,d*z*k);
      if(j){
       const p=(j-1)*steps+i,q=(j-1)*steps+(i+1)%steps;
       indices.push(p,q,p+steps,q,q+steps,p+steps);
      }
     }
    });
    geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));
    geometry.setIndex(indices);geometry.computeVertexNormals();
   }else if(o.contour){
    const outline=new THREE.Shape(o.contour.map(([z,y])=>new THREE.Vector2(z,y)));
    outline.closePath();
    geometry=new THREE.ExtrudeGeometry(outline,{depth:o.size[0]-2*o.bevel,
     bevelThickness:o.bevel,bevelSize:o.bevel,bevelSegments:4});
    geometry.translate(0,0,o.bevel-o.size[0]/2);
    geometry.rotateY(-Math.PI/2);
   }else if(o.type==="clip"){
    const [r,length,wall]=o.size;
    const profile=new THREE.Shape(),gap=o.gap??.83;
    const a=Math.PI/2+gap,b=Math.PI*2.5-gap;
    profile.absarc(0,0,r+wall,a,b,false);
    profile.absarc(0,0,r,b,a,true);
    profile.closePath();
    geometry=new THREE.ExtrudeGeometry(profile,{depth:length-1.6,bevelThickness:.8,
     bevelSize:.42,bevelSegments:4,curveSegments:36});
    geometry.translate(0,0,.8-length/2);
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
     const scale=1-o.taper*z/r;
     // Round off the high shoulders of the spring opening.
     const trim=Math.max(0,y/r)**2;
     pos.setXYZ(i,x*scale,y*scale,z*(1-.38*trim));
    }
    geometry.computeVertexNormals();
   }else if(o.round){
    const [w,h,d]=o.size,b=o.bevel,x=w/2-b,y=h/2-b,r=o.round-b;
    const shape=new THREE.Shape();
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.absarc(x-r,-y+r,r,-Math.PI/2,0);
    shape.lineTo(x,y-r);shape.absarc(x-r,y-r,r,0,Math.PI/2);
    shape.lineTo(-x+r,y);shape.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);
    shape.lineTo(-x,-y+r);shape.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);
    geometry=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSegments:b>5?12:4,bevelSize:b,bevelThickness:b,curveSegments:8});
    geometry.translate(0,0,b-d/2);
   }else if(o.type==="segment"){geometry=new THREE.CylinderGeometry(o.radius,o.radius,Math.hypot(...o.end.map((v,i)=>v-o.start[i])),12);geometry.rotateX(0);}else if(o.type==="baffle"||o.type==="plate"){const [w,h,t]=o.size;const shape=new THREE.Shape();shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w/2,h/2);shape.lineTo(-w/2,h/2);shape.closePath();for(const hole of o.holes){const p=new THREE.Path();p.absarc(hole.x,hole.y,hole.r,0,Math.PI*2,true);shape.holes.push(p);}geometry=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:48});if(o.type==="plate")geometry.translate(0,0,-t/2);}else geometry=o.type==="lathe"?new THREE.LatheGeometry(o.profile.map(p=>new THREE.Vector2(...p)),64):new THREE.BoxGeometry(...o.size);
   if(o.type==="lathe"){if(o.axis===0)geometry.rotateZ(-Math.PI/2);else if(o.axis!==1)geometry.rotateX(Math.PI/2);}
   if(o.material==="smPrint"||o.material==="selector"){
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*3-1);
   }
   if(o.section){
    const [aspect,n]=o.section,pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=o.axis===1?pos.getZ(i):pos.getY(i),r=Math.hypot(x,y);
     if(!r)continue;
     const scale=r/Math.pow(Math.abs(x)**n+Math.abs(y)**n,1/n);
     if(o.axis===1)pos.setXYZ(i,x*scale*aspect,pos.getY(i),y*scale);
     else pos.setXY(i,x*scale*aspect,y*scale);
    }
    geometry.computeVertexNormals();
   }
   if((o.material==="mesh"||o.material==="darkMesh")&&o.type==="lathe"){
    const uv=geometry.attributes.uv,pos=geometry.attributes.position;
    const circumference=2*Math.PI*Math.max(...o.profile.map(v=>v[0]));
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*circumference/28,pos.getZ(i)/28);
   }
   if(o.material==="basket"||o.material==="steelMesh"){
    const uv=geometry.attributes.uv,pos=geometry.attributes.position;
    const period=o.material==="basket"?19:18;
    for(let i=0;i<uv.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=Math.abs(pos.getZ(i));
     const wrap=Math.max(0,o.size[2]/2-z);
     uv.setXY(i,(x+wrap*x/28)/period,(y+wrap*(y/43)**7)/period);
    }
   }else if(o.type==="box"||o.type==="baffle"){
    const uv=geometry.attributes.uv,pos=geometry.attributes.position,n=geometry.attributes.normal;
    const period=o.material==="mesh"||o.material==="darkMesh"?28:58;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?pos.getZ(i):pos.getX(i))/period,(Math.abs(n.getY(i))>.5?pos.getZ(i):pos.getY(i))/period);
   }
   if(o.type==="box"&&o.material.endsWith("Print")){
    const uv=geometry.attributes.uv,pos=geometry.attributes.position;
    for(let i=0;i<uv.count;i++){
     const u=pos.getX(i)/o.size[0],v=o.labelAxis?-pos.getZ(i)/o.size[2]:pos.getY(i)/o.size[1];
     uv.setXY(i,.5+(o.material==="frontPrint"||o.material==="ePrint"||o.material==="badgePrint"?-u:u),.5+v);
    }
   }
   return geometry;});
   const mesh=new THREE.Mesh(geometry,palette[o.material]);mesh.userData.cached=true;mesh.position.set(...o.center);if(o.group==="speaker"||o.type==="baffle")mesh.scale.z=-1;if(o.type==="segment")mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...o.end.map((v,i)=>v-o.start[i])).normalize());else if(o.yaw!==undefined)mesh.rotation.y=o.yaw;if(o.direction){
    const local=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),
     new THREE.Vector3(...o.direction).normalize());
    mesh.quaternion.multiply(local);
   }
   if(o.roll)mesh.rotateZ(o.roll);if(o.pitch)mesh.rotateX(o.pitch);if(o.yawOffset)mesh.rotateY(o.yawOffset);mesh.userData.target=o.id;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  }
  const measured=model.objects.find(o=>o.id===view.dimensionTarget&&o.size);
  if(measured){const [w,h,d]=measured.size,offset=Math.max(8,Math.min(w,h,d)*.15),points=[];for(const [a,b] of [[[ -w/2,-h/2-offset,-d/2],[w/2,-h/2-offset,-d/2]],[[w/2+offset,-h/2,-d/2],[w/2+offset,h/2,-d/2]],[[w/2+offset,-h/2-offset,-d/2],[w/2+offset,-h/2-offset,d/2]]]){points.push(new THREE.Vector3(...a),new THREE.Vector3(...b));}const lines=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),dimensionMaterial);lines.position.set(...measured.center);lines.rotation.y=measured.yaw||0;lines.renderOrder=12;group.add(lines);}
  for(const c of (view.closeUp?[]:view.conflicts||[])){const marker=new THREE.Mesh(new THREE.BoxGeometry(...c.size.map(v=>v+2)),warningMaterial);marker.position.set(...c.center);marker.renderOrder=10;marker.userData.target='conflict:'+c.id;if(view.selectedConflict===c.id)marker.scale.setScalar(1.12);group.add(marker);}
  if(view.motion){
   const samples=view.motion.samples;
   for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i],delta=new THREE.Vector3(...b.point).sub(new THREE.Vector3(...a.point));
    if(delta.length()>0){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(2,2,delta.length(),8),a.warnings.length||b.warnings.length?hitMaterial:pathMaterial);mesh.position.set(...a.point.map((v,j)=>(v+b.point[j])/2));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());group.add(mesh);}
   }
   if(view.showEnvelopes)for(const [id,b] of Object.entries(view.motion.bounds)){if(!["microphone","xlr","xlr_elbow","carriage","depth_stage","pivot_cassette"].includes(id)&&!/^[MD]-[0-9]+$/.test(id))continue;const mesh=new THREE.Mesh(new THREE.BoxGeometry(...b.min.map((v,j)=>Math.max(1,b.max[j]-v))),envelopeMaterial);mesh.position.set(...b.min.map((v,j)=>(v+b.max[j])/2));group.add(mesh);}
  }
  const span=Math.max(enclosure.width,enclosure.height,enclosure.depth);
  key.position.set(-span*1.5,span*2.5,span*2);key.shadow.camera.left=-span*2;key.shadow.camera.right=span*2;key.shadow.camera.top=span*2;key.shadow.camera.bottom=-span*2;key.shadow.camera.far=span*10;key.shadow.camera.updateProjectionMatrix();
  if(view.studio){
   // A planked floor and near wall with acoustic slats.
   if(!palette.oak){
    const map=new THREE.CanvasTexture(materials.oakFloor());
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    palette.oak=finish(0xbcbab8,.74,0,{map,bumpMap:map,bumpScale:.38});
   }
   const side=span*8;
   const floor=detail("oak"+side,()=>{
    const plane=new THREE.PlaneGeometry(side,side),uv=plane.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*side/4096+.4,(uv.getY(i)-.5)*side/2048+.28);
    return plane;
   },"oak",[0,-enclosure.height/2,0]);
   floor.rotation.x=-Math.PI/2;floor.castShadow=false;
   const roomStart=group.children.length;
   const wall=new THREE.Mesh(new THREE.BoxGeometry(span*8,span*4,30),palette.fabric);wall.position.set(0,span*2-enclosure.height/2,-span*2);group.add(wall);
   function furnishing(size,position,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),palette[material]);mesh.position.set(...position);group.add(mesh);}
   for(let i=-8;i<=8;i++)furnishing([35,span*2,45],[i*span*.22,span-enclosure.height/2,-span*2+45],"wood");
   // Keep the near half of the orbit clear. The console rests against the rear wall.
   const deskX=-span*2.15,deskZ=-span*.72,base=-enclosure.height/2;
   furnishing([span*1.22,38,span*.48],[deskX,base+720,deskZ],"wood");
   for(const x of [-.5,.5])furnishing([45,720,45],[deskX+x*span,base+360,deskZ],"metal");
   furnishing([span*.56,span*.34,38],[deskX,base+750+span*.17,deskZ],"rubber");
   for(const sign of [-1,1]){
    furnishing([145,235,150],[deskX+sign*span*.45,base+858,deskZ],"tolex");
    furnishing([14,span*3,span*4],[sign*span*3,base+span*1.5,0],"fabric");
   }
   for(const item of group.children.slice(roomStart))item.userData.room=true;
  }
  if(view.aimEnd && view.capsule){
   const geometry=new THREE.BufferGeometry().setFromPoints([view.capsule,view.aimEnd].map(p=>new THREE.Vector3(...p)));
   const guide=new THREE.Line(geometry,aimMaterial);
   guide.renderOrder=20;group.add(guide);
   const target=new THREE.Mesh(new THREE.RingGeometry(7,10,48),reticle);
   target.position.set(...view.aimEnd);target.renderOrder=21;group.add(target);

  }
  scene.background=new THREE.Color(view.studio?0x343b40:0x171c22);
  prune();previousKey=sceneKey;renderCamera(enclosure,view);
 }
 function pick(x,y){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);
 return ray.intersectObjects(group.children,false).find(hit=>hit.object.userData.target)?.object.userData.target||null;
 }
 function grillePoint(x,y){
  const rect=canvas.getBoundingClientRect();
  const ray=new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);
  if(Math.abs(ray.ray.direction.z)<0.05)return null;
  const point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),0),new THREE.Vector3());
  return point && [point.x,point.y];
 }
 return {render,pick,grillePoint,dispose(){cancelAnimationFrame(frame);clear();for(const entry of cache.values())entry.geometry.dispose();cache.clear();for(const m of Object.values(palette)){m.map?.dispose();m.dispose();}reticle.dispose();aimMaterial.dispose();warningMaterial.dispose();pathMaterial.dispose();hitMaterial.dispose();envelopeMaterial.dispose();dimensionMaterial.dispose();renderer.dispose();}};
}
