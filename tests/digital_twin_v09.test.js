const assert=require("node:assert/strict");
const {build}=require("../software/digital_twin_v09.js");
for(const width of [400,800,1200]){
 const scene=build({enclosure:{width,height:600,depth:300},speakers:[{x:20,y:30,diameter:200}]},{microphone:{min:[0,0,10],max:[20,40,100]}});
 assert.ok(scene.objects.find(o=>o.id==="cabinet-back").center[2]<0);
 assert.ok(scene.objects.find(o=>o.id==="microphone").center[2]>0);
 assert.equal(scene.objects.find(o=>o.id==="cabinet-right").center[0],width/2-9);
 assert.deepEqual(scene.objects.find(o=>o.id==="microphone").size,[20,40,90]);
 assert.equal(scene.objects.find(o=>o.id==="speaker-0").profile.at(-1)[0],100);
 assert.equal(scene.safe_motion_approved,false);
}

for(const diameter of [100,200,305]){
 const speakers=[{x:-200,y:0,diameter},{x:200,y:0,diameter}];
 const scene=build({enclosure:{width:800,height:600,depth:300},speakers},{});
 const baffle=scene.objects.find(o=>o.id==="cabinet-baffle");
 assert.deepEqual(baffle.holes,speakers.map(s=>({x:s.x,y:s.y,r:s.diameter*.46})));
 assert.equal(scene.objects.filter(o=>o.id.startsWith("speaker-screw-")).length,16);
 assert.equal(scene.objects.filter(o=>o.id.startsWith("speaker-rim-")).length,2);
 assert.equal(scene.physically_verified,false);
}

const profile=build({enclosure:{width:800,height:600,depth:300},speakers:[{x:0,y:0,diameter:200}]},{}).objects.find(o=>o.id==="speaker-0").profile;
assert.ok(profile[2][1]>profile[0][1],"dust cap rises above recessed cone");
assert.ok(profile[4][1]<0,"surround projects forward");

for(const axis of [0,1,2]){
 const size=[20,30,40];size[axis]=150;
 const scene=build({enclosure:{width:800,height:600,depth:300},speakers:[]},{microphone:{min:[0,0,0],max:size},xlr:{min:[0,0,0],max:size}});
 for(const id of ["microphone","xlr"]){
 const v=scene.objects.find(o=>o.id===id+"-visual");
 assert.equal(v.axis,axis);
 assert.deepEqual(v.center,size.map(x=>x/2));
 assert.ok(v.profile.every(([r,z])=>r<=Math.min(...size.filter((_,i)=>i!==axis))/2&&Math.abs(z)<=75));
 assert.deepEqual(scene.objects.find(o=>o.id===id).size,size);
 }
}

const cfg={enclosure:{width:800,height:600,depth:300},speakers:[]};
const boxes={microphone:{min:[0,0,0],max:[32,32,157]}};
const v={micProfile:{address:"end",length:157,width:32,height:32,capsule_front_offset:18},capsule:[10,20,30],angle:90,cable:{points:[[0,0,0],[10,20,30]],diameter:4}};
const model=build(cfg,boxes,v);
const mic=model.objects.find(o=>o.id==="microphone-visual");
assert.ok(Math.abs(mic.center[0]-70.5)<1e-8);
assert.ok(Math.abs(mic.center[2]-30)<1e-8);
assert.equal(mic.yaw,Math.PI/2);
assert.equal(model.objects.find(o=>o.id==="cable-1").radius,2);
assert.deepEqual(model.objects.find(o=>o.id==="microphone").size,[32,32,157]);
const side=build(cfg,boxes,{...v,micProfile:{address:"side",length:134.1,width:55.1,height:34}});
assert.equal(side.objects.find(o=>o.id==="microphone-visual").type,"box");
assert.ok(side.objects.some(o=>o.id==="mic-handle"));

for(const scene of [model,side]){const holder=scene.objects.find(o=>o.id==="mic-holder");assert.equal(holder.yaw,Math.PI/2);assert.equal(holder.group,"decorative");assert.equal(scene.safe_motion_approved,false);}

const {visibleObjects}=require("../software/digital_twin_v09.js");
const cut=visibleObjects(model,true);
assert.ok(cut.every(o=>!["cabinet","speaker"].includes(o.group)));
assert.ok(cut.some(o=>o.id==="mic-holder"));
assert.ok(cut.some(o=>o.id==="cable-1"));
assert.equal(visibleObjects(model,false).length,model.objects.length);
assert.ok(model.objects.some(o=>o.group==="cabinet"));

{
 const {conflicts}=require("../software/digital_twin_v09.js");
 const boxes={microphone:{min:[0,2,4],max:[10,22,34]}};
 assert.deepEqual(conflicts(boxes,["enclosure:microphone:x_low","enclosure:microphone:z_high","axis_range:x","enclosure:unknown:x_low"]),[{id:"microphone",center:[5,12,19],size:[10,20,30]}]);
 assert.deepEqual(conflicts(boxes),[]);
}

{
 const {focusTargets,cableConflicts}=require("../software/digital_twin_v09.js");
 const proxy=require("../software/cable_proxy_v09.js");
 const model={objects:[{id:"cabinet-left",group:"cabinet",center:[0,0,0]},{id:"microphone",group:"reference",center:[1,2,3]},{id:"microphone-visual",group:"decorative",center:[1,2,3]}]};
 assert.deepEqual(focusTargets(model,true),[{id:"microphone-visual",center:[1,2,3]}]);
 const boxes={mic:{min:[4,-1,-1],max:[6,1,1]}};
 assert.deepEqual(cableConflicts(boxes,{points:[[0,0,0],[10,0,0]],diameter:2},proxy),[{id:"cable-1:mic",target:"cable-1",overlap_mm:[2,2,2],center:[5,0,0],size:[12,2,2]}]);
 assert.deepEqual(cableConflicts(boxes,null,proxy),[]);
}

{
 const {motionReview}=require("../software/digital_twin_v09.js");
 const geometry={sceneCheck:(s,c,p)=>({capsule_world_mm:[p.x,p.y,p.z],warnings:p.x===5?["test"]:[],aabbs_mm:{microphone:{min:[p.x-1,-1,-1],max:[p.x+1,1,1]}}})};
 const a={x:0,y:0,z:0,a:0},b={x:10,y:0,z:0,a:90};
 const r=motionReview({}, {},a,b,geometry,10);
 assert.equal(r.samples.length,11);assert.deepEqual(r.bounds.microphone,{min:[-1,-1,-1],max:[11,1,1]});assert.equal(r.samples[5].pose.a,45);assert.deepEqual(r.warnings,[{warning:"test",first_fraction:.5,last_fraction:.5,sample_count:1}]);assert.equal(r.safe_motion_approved,false);assert.throws(()=>motionReview({}, {},a,b,geometry,0));
}

{
 const {componentPairs,motionReview}=require("../software/digital_twin_v09.js");
 const box=(x)=>({min:[x,0,0],max:[x+2,2,2]});
 assert.deepEqual(componentPairs({microphone:box(0),frame:box(2),bridge:box(5),pivot_cassette:box(0)}),[{id:"microphone:frame",overlap_mm:[0,2,2],center:[2,1,1],size:[1,2,2]}]);
 assert.equal(componentPairs({microphone:box(0),frame:box(3)}).length,0);
 const a={x:0,y:0,z:0,a:0},b={...a,x:4};
 const r=motionReview({}, {},a,b,{sceneCheck:(s,c,p)=>({capsule_world_mm:[p.x,0,0],warnings:[],aabbs_mm:{microphone:box(p.x),frame:box(4)}})},4);
 assert.equal(r.warnings[0].warning,"component:microphone:frame");assert.equal(r.warnings[0].first_fraction,.5);assert.equal(r.warnings[0].sample_count,3);
}

{
 const {motionReview}=require("../software/digital_twin_v09.js");
 const a={x:0,y:0,z:0,a:0},b={...a,x:4};
 const r=motionReview({}, {},a,b,{sceneCheck:(s,c,p)=>({capsule_world_mm:[p.x,0,0],warnings:[],aabbs_mm:{}})},4,p=>p.x===2?[{id:"M-01:frame",center:[0,0,0],size:[1,1,1]}]:[]);
 assert.equal(r.warnings[0].warning,"component:M-01:frame");
 assert.equal(r.warnings[0].first_fraction,.5);
 const cfg={enclosure:{width:800,height:600,depth:300},speakers:[]},boxes={frame:{min:[0,0,0],max:[10,10,10]}};
 assert.deepEqual(build(cfg,boxes,{rigExplosion:20}).objects.find(o=>o.id==="frame").center,[5,5,25]);
}

{
 const {motionReview}=require("../software/digital_twin_v09.js"),a={x:0,y:0,z:0,a:0};
 const r=motionReview({}, {},a,{...a,x:10},{sceneCheck:(s,c,p)=>({capsule_world_mm:[p.x,0,0],warnings:[],aabbs_mm:{}})},10,()=>[],p=>({"M-01":{min:[p.x-1,0,0],max:[p.x+1,2,2]}}));
 assert.deepEqual(r.bounds["M-01"],{min:[-1,0,0],max:[11,2,2]});
}

{
 const {componentPairs,conflictDescription}=require("../software/digital_twin_v09.js");
 const microphone={min:[0,0,0],max:[10,8,6]};
 const hit=x=>componentPairs({microphone,frame:{min:[x,2,3],max:[20,12,10]}})[0];
 assert.match(conflictDescription(hit(10)),/touch: microphone:frame.*X 0.00 mm/);
 assert.deepEqual(hit(9.75).overlap_mm,[0.25,6,3]);
 assert.equal(hit(9.75).size[0],1);
 assert.match(conflictDescription(hit(9.75)),/overlap: microphone:frame.*X 0.25 mm, Y 6.00 mm, Z 3.00 mm/);
 assert.match(conflictDescription(hit(9.999)),/X <0.01 mm/);
 assert.match(conflictDescription({id:"frame",size:[4,4,4]}),/No axis overlap/);
 assert.match(conflictDescription({id:"bad",overlap_mm:[NaN,1,2]}),/No axis overlap/);
}

// Decorative models must rotate about the same capsule without changing reference bounds.
for(const [micName,length,width,height] of [["SM57",157,32,32],["MD421",215,49,46],["e906",134.1,55.1,34]]){
 const side=micName==="e906";
 const micProfile={length,width,height,address:side?"side":"end",capsule_front_offset:side?0:18};
 for(const angle of [-55,0,90]){
  const capsule=[12,13,87],a=angle*Math.PI/180;
  const reference={microphone:{min:[0,0,0],max:[width,height,length]}};
  const scene=build({enclosure:{width:500,height:640,depth:300},speakers:[]},reference,{angle,capsule,micName,micProfile});
  const get=id=>scene.objects.find(o=>o.id===id);
  assert.deepEqual(get("microphone").size,[width,height,length]);
  const mount=get("mic-holder");
  assert.equal(mount.mount,side?"MZQ 100":micName==="MD421"?"MZA 421":"A25D");
  assert.equal(mount.type,micName==="MD421"?"box":"clip");
  for(const part of scene.objects.filter(o=>o.mount)){
   assert.equal(part.group,"decorative");
   assert.equal(part.yaw,a);
   assert.ok(part.center.every(Number.isFinite));
  }
  if(micName==="MD421"){
   assert.ok(mount.contour.length>=8);
   const arm=get("mic-holder-arm");
   assert.deepEqual(arm.center,mount.center);
   assert.ok(arm.contour.length>=12);
   assert.ok(arm.size[0]<mount.size[0]);
   assert.equal(scene.objects.filter(o=>o.id.startsWith("mic-holder-tab")).length,8);
   assert.ok(get("mic-holder-release").size[0]>mount.size[0]);
   assert.equal(get("mic-holder-fork1"),undefined);
   const hinge=get("mic-holder-hinge"),socket=get("mic-holder-socket");
   assert.ok(Math.abs(socket.pitch+40*Math.PI/180)<1e-8);
   const sweep=[0,2].reduce((d,i)=>d+(hinge.center[i]-mount.center[i])*(i===0?Math.sin(a):Math.cos(a)),0);
   assert.ok(sweep>50 && sweep<70);
   // Positive local Z points away from the capsule for every yaw.
   assert.ok(arm.contour.some(([z])=>z>=sweep));
   const socketTip=Math.min(...socket.profile.map(([,h])=>h))*Math.sin(socket.pitch);
   assert.ok(socketTip>0);
   assert.ok(mount.center[1]-hinge.center[1]>20);
   for(const sign of [-1,1]){
    const ear=get("mic-holder-ear"+sign);
    assert.equal(ear.pitch,socket.pitch);
    assert.equal(ear.center[1],hinge.center[1]);
    assert.ok(Math.abs(Math.hypot(...ear.center.map((v,i)=>v-hinge.center[i]))-7.1)<1e-7);
   }
   for(const part of scene.objects.filter(o=>/^mic-holder-(socket|insert|thread)/.test(o.id))){
    assert.deepEqual(part.center,hinge.center);
    assert.equal(part.pitch,socket.pitch);
    assert.equal(part.yaw,hinge.yaw);
   }
   assert.equal(mount.pitch,undefined);
  }
  const pivot=get("mic-holder-hinge");
  const dz=side?38:micName==="MD421"?167:86;
  assert.ok(Math.abs(pivot.center[0]-capsule[0]-dz*Math.sin(a))<1e-8);
  assert.ok(Math.abs(pivot.center[2]-capsule[2]-dz*Math.cos(a))<1e-8);
  assert.equal(get("mic-holder-socket").axis,1);
  for(const connector of ["straight","right-angle"]){
   const connectorProfile={plug_width:22,plug_height:22,side_address_plug_z_size:24,
    straight_extension:80,right_angle_extension:28,sideways_extension:75};
   const rig=build({enclosure:{width:500,height:640,depth:300},speakers:[]},reference,
    {angle,capsule,micName,micProfile,connectorProfile,connector});
   const outlets=rig.objects.filter(o=>o.outlet);
   assert.equal(outlets.length,1);
   const exit=outlets[0];
   assert.equal(exit.axis,connector==="right-angle"?0:side?1:2);
   assert.equal(exit.yaw,a);
   assert.equal(exit.group,"decorative");
   const parts=rig.objects.filter(o=>o.id.startsWith("xlr"));
   assert.ok(parts.every(o=>o.group==="decorative"&&o.center.every(Number.isFinite)));
   assert.equal(parts.filter(o=>o.direction).length,12);
   assert.ok(parts.some(o=>o.id==="xlr-latch"));
   assert.equal(parts.some(o=>o.id==="xlr-cover"),connector==="right-angle");
   const point=exit.center.slice();
   point[exit.axis]+=exit.outlet*(exit.axis===1?-1:Math.cos(a));
   if(exit.axis!==1)point[exit.axis===0?2:0]+=exit.outlet*(exit.axis===0?-1:1)*Math.sin(a);
   const dx=point[0]-capsule[0],dz=point[2]-capsule[2];
   const localX=dx*Math.cos(a)-dz*Math.sin(a);
   const localZ=dx*Math.sin(a)+dz*Math.cos(a);
   const axial=side?capsule[1]-point[1]-length/2:localZ-length+18;
   assert.ok(Math.abs(localX-(connector==="straight"?0:54.3))<1e-6);
   assert.ok(Math.abs(axial-(connector==="straight"?60.3:side?20:15))<1e-6);
  }
  const shell=get("microphone-visual");
  assert.equal(shell.group,"decorative");
  assert.equal(shell.yaw,a);
  if(side){
   assert.equal(shell.center[1]+shell.size[1]/2,capsule[1]+length/2);
   assert.equal(get("mic-handle").center[1],capsule[1]-length/2);
   assert.deepEqual(shell.size,[55.1,66.1,8]);
   const depth=o=>(o.center[0]-capsule[0])*Math.sin(a)+(o.center[2]-capsule[2])*Math.cos(a);
   for(const [id,sign] of [["mic-front-screen",-1],["mic-rear-screen",1]]){
    const panel=get(id);
    assert.ok(Math.abs(depth(panel)*sign+panel.size[2]/2-17)<1e-8);
    assert.ok(panel.size[0]>shell.size[0]*.9);
    assert.ok(Math.abs(panel.center[1]-shell.center[1]+1.2)<1e-8);
   }
   assert.ok(depth(get("mic-front"))<0 && depth(get("mic-brand"))>0);
   assert.ok(get("mic-front").center[1]<shell.center[1]-34);
   assert.ok(get("mic-selector").center[1]<get("mic-collar").center[1]-6);
   assert.ok(depth(get("mic-selector"))>0);
   assert.equal(scene.objects.filter(o=>o.id.startsWith("mic-pin")).length,3);
  }else{
   const nose=get("mic-grille");
   assert.ok(Math.abs(nose.center[0]-capsule[0]+18*Math.sin(a))<1e-8);
   assert.ok(Math.abs(nose.center[2]-capsule[2]+18*Math.cos(a))<1e-8);
   if(micName==="MD421"){
    assert.equal(get("mic-tail").profile[2][1],215);
    for(const id of ["mic-spine-1","mic-spine--1","mic-mark","mic-nameplate","mic-catch"]){
     const {center,size}=get(id);
     const x=(center[0]-capsule[0])*Math.cos(a)-(center[2]-capsule[2])*Math.sin(a);
     assert.ok(Math.abs(x)+size[0]/2<=width/2+1e-8);
     assert.ok(Math.abs(center[1]-capsule[1])+size[1]/2<=height/2+1e-8);
    }
   }else assert.equal(shell.profile.at(-2)[0]*2,23);
   if(micName==="SM57")assert.equal(scene.objects.filter(o=>o.id.startsWith("mic-vent-")).length,24);
  }
  assert.equal(scene.safe_motion_approved,false);
 }
}
