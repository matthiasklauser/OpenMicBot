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
 const key=new THREE.DirectionalLight(0xffe4c4,3);key.position.set(-900,1400,-1200);scene.add(key);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-0.0002;
 const fill=new THREE.DirectionalLight(0xb4d8ff,1.5);fill.position.set(900,600,500);scene.add(fill);
 const palette={};
 for(const name of Object.keys(materials.materials)){
  const data=materials.pixels(name,128);
  const texture=new THREE.DataTexture(new Uint8Array(data),128,128,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.needsUpdate=true;
  palette[name]=new THREE.MeshStandardMaterial({map:texture,roughness:name==="metal"?.4:.85,metalness:name==="metal"?.6:0,side:THREE.DoubleSide});
 }
 const warningMaterial=new THREE.MeshBasicMaterial({color:0xff5544,wireframe:true,depthTest:false,transparent:true,opacity:.85});
 const pathMaterial=new THREE.MeshBasicMaterial({color:0x55ddbb}),hitMaterial=new THREE.MeshBasicMaterial({color:0xff5544}),envelopeMaterial=new THREE.MeshBasicMaterial({color:0x55aaff,wireframe:true,transparent:true,opacity:.35});
 const dimensionMaterial=new THREE.LineBasicMaterial({color:0x55ddbb,depthTest:false});
 const cache=new Map();let generation=0;
 function cached(key,make){let entry=cache.get(key);if(!entry){entry={geometry:make(),generation};cache.set(key,entry);}entry.generation=generation;return entry.geometry;}
 const aimMaterial=new THREE.LineBasicMaterial({color:0x83efce,depthTest:false});
 function clear(){while(group.children.length){const m=group.children[0];group.remove(m);if(!m.userData.cached)m.geometry.dispose();}}
 function prune(){for(const [key,entry] of cache)if(entry.generation!==generation){entry.geometry.dispose();cache.delete(key);}}
 let previousKey=null;
 function renderCamera(enclosure,view){
 const span=Math.max(enclosure.width,enclosure.height,enclosure.depth);
 const yaw=(view.yaw??35)*Math.PI/180,pitch=(view.pitch??20)*Math.PI/180,r=span*2.6/(view.zoom??1);
 camera.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch));
 const focus=view.focus||[0,0,0],target=new THREE.Vector3(focus[0]+(view.panX||0),focus[1]+(view.panY||0),focus[2]);camera.position.add(target);camera.lookAt(target);
 const w=canvas.clientWidth||900,h=canvas.clientHeight||660;if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 function render(model,enclosure,view={}){
  const sceneKey=JSON.stringify([model,enclosure,view.aimEnd,view.closeUp,view.cutaway,view.studio,view.conflicts,view.motion,view.showEnvelopes,view.dimensionTarget,view.selectedConflict,view.speakerTarget,view.hideTargetRing]);
  if(sceneKey===previousKey){renderCamera(enclosure,view);return;}
  previousKey=null;generation++;clear();
  for(const o of globalThis.OMBDigitalTwinV09.visibleObjects(model,view.cutaway)){
   if(view.closeUp && o.group==="reference")continue;
   if(!view.hideTargetRing && o.id==="speaker-"+view.speakerTarget){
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
   const geometryKey=JSON.stringify([o.type,o.size,o.profile,o.axis,o.holes,o.radius,o.type==="segment"?Math.hypot(...o.end.map((v,i)=>v-o.start[i])):null]);
   const geometry=cached(geometryKey,()=>{let geometry;
   if(o.type==="segment"){geometry=new THREE.CylinderGeometry(o.radius,o.radius,Math.hypot(...o.end.map((v,i)=>v-o.start[i])),12);geometry.rotateX(0);}else if(o.type==="baffle"||o.type==="plate"){const [w,h,t]=o.size;const shape=new THREE.Shape();shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w/2,h/2);shape.lineTo(-w/2,h/2);shape.closePath();for(const hole of o.holes){const p=new THREE.Path();p.absarc(hole.x,hole.y,hole.r,0,Math.PI*2,true);shape.holes.push(p);}geometry=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:48});if(o.type==="plate")geometry.translate(0,0,-t/2);}else geometry=o.type==="lathe"?new THREE.LatheGeometry(o.profile.map(p=>new THREE.Vector2(...p)),64):new THREE.BoxGeometry(...o.size);
   if(o.type==="lathe"){if(o.axis===0)geometry.rotateZ(-Math.PI/2);else if(o.axis!==1)geometry.rotateX(Math.PI/2);}
   return geometry;});
   const mesh=new THREE.Mesh(geometry,palette[o.material]);mesh.userData.cached=true;mesh.position.set(...o.center);if(o.group==="speaker"||o.type==="baffle")mesh.scale.z=-1;if(o.type==="segment")mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...o.end.map((v,i)=>v-o.start[i])).normalize());else if(o.yaw!==undefined)mesh.rotation.y=o.yaw;mesh.userData.target=o.id;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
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
   const floor=new THREE.Mesh(new THREE.BoxGeometry(span*8,20,span*8),palette.wood);floor.position.set(0,-enclosure.height/2-10,0);floor.receiveShadow=true;group.add(floor);
   const wall=new THREE.Mesh(new THREE.BoxGeometry(span*8,span*4,30),palette.fabric);wall.position.set(0,span*2-enclosure.height/2,-span*2);group.add(wall);
   function furnishing(size,position,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),palette[material]);mesh.position.set(...position);group.add(mesh);}
   for(let i=-8;i<=8;i++)furnishing([35,span*2,45],[i*span*.22,span-enclosure.height/2,-span*2+45],"wood");
   furnishing([span*1.5,45,span*.65],[span*1.7,-enclosure.height/2+720,span],"wood");
   for(const x of [1.1,2.3])furnishing([45,720,45],[span*x,-enclosure.height/2+360,span],"metal");
   furnishing([span*.65,span*.4,65],[span*1.7,-enclosure.height/2+900,span],"metal");

  }
  if(view.aimEnd && view.capsule){
   const geometry=new THREE.BufferGeometry().setFromPoints([view.capsule,view.aimEnd].map(p=>new THREE.Vector3(...p)));
   const guide=new THREE.Line(geometry,aimMaterial);
   guide.renderOrder=20;group.add(guide);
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
 return {render,pick,grillePoint,dispose(){clear();for(const entry of cache.values())entry.geometry.dispose();cache.clear();for(const m of Object.values(palette)){m.map.dispose();m.dispose();}aimMaterial.dispose();warningMaterial.dispose();pathMaterial.dispose();hitMaterial.dispose();envelopeMaterial.dispose();dimensionMaterial.dispose();renderer.dispose();}};
}
