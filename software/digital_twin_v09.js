(function(root){
"use strict";
// Visual shells only. Dimensions in mm, end-address profiles measured from the nose.
// The capsule transform, collision boxes and connector datum remain independent.
function microphoneShell(add,m,name){
 const L=m.length;
 if(m.address==="side"){
  // e 906: two woven faces in a rounded frame, with a central switch strip.
  const plate=(id,x,y,z,w,h,d,r,material,bevel=.35)=>
   add(id,"box",[x,y,z],[w,h,d],material,{round:r,bevel});
  plate("microphone-visual",0,25,0,m.width,84,m.height-4,9,"graphite",3);
  for(const sign of [-1,1]){
   const face=sign*(m.height/2-2);
   plate("mic-rim-"+sign,0,25,face,52,81,1.3,8,"gunmetal");
   plate("mic-weave-"+sign,0,25,face+sign*.94,49,78,1.4,7,"darkMesh");
   plate("mic-strip-"+sign,0,25,face+sign*1.72,10,78,.52,1.2,"graphite",.12);
  }
  plate("mic-front",0,50,-17,8,3,.2,.3,"frontPrint",.04);
  plate("mic-model",0,4,-17,8.5,4,.2,.3,"ePrint",.04);
  plate("mic-switch",0,44,17,5,14,.4,1,"rubber",.1);
  plate("mic-selector",0,44,17.4,4,4,.9,.5,"silver");
  plate("mic-brand",0,12,17,7,37,.25,.5,"brandPrint",.05);
  add("mic-handle","lathe",[0,-L/2,0],null,"graphite",{axis:1,profile:[
   [0,0],[10,0],[11,1],[11,4],[10.7,5],[11,34],[12,39],[17,46],[18,51],[0,51]]});
  return;
 }
 const front=-m.capsule_front_offset,md=name==="MD421";
 function shell(id,profile,material,section){
  const mid=id==="microphone-visual"?L/2:0;
  add(id,"lathe",[0,0,front+mid],null,material,{axis:2,section,
   profile:profile.map(([radius,z])=>[radius,z-mid])});
 }
 function band(id,start,end,radius,material,section){
  shell(id,[[0,start],[radius,start],[radius,end],[0,end]],material,section);
 }
 if(md){
  // MD 421-II: softened rectangular basket, molded taper and bass selector.
  const section=[m.width/m.height,3.8];
  shell("mic-grille",[[0,0],[11,.3],[17,1.6],[20,4],[22,8],[23,14],[23,59],[22.6,63],[0,63]],"darkMesh",section);
  band("mic-trim",62,64,23,"gunmetal",section);
  shell("microphone-visual",[[0,64],[22.9,64],[22.9,70],[22,82],[19.4,112],[16,151],[13.2,182],[12.5,194],[0,194]],"graphite",section);
  for(const sign of [-1,1]){
   add("mic-spine-"+sign,"box",[sign*24.1,0,front+38],[.8,2.4,48],"gunmetal");
  }
  add("mic-rail","box",[0,-19.2,front+118],[13,5,68],"rubber");
  add("mic-catch","box",[0,-22.4,front+135],[9,3,14],"gunmetal");
  add("mic-mark","box",[0,23,front+73],[24,.45,6],"mdPrint",{labelAxis:1});
  band("mic-base",193,198,13,"gunmetal");
  band("mic-selector",198,212,13.3,"selector");
  band("mic-tail",212,L,12,"graphite");
 }else{
  // SM57: shallow end screen, vented cap, identification collar and tapered body.
  shell("mic-grille",[[0,0],[11,0],[13,.6],[14,2],[14,8],[0,8]],"darkMesh");
  shell("mic-cap",[[12.6,.4],[14.5,.4],[15.4,1.5],[15.4,7],[14,8],[12.6,8]],"graphite");
  band("mic-neck",7,20,14.4,"darkMesh");
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12;
   add("mic-vent-"+i,"box",[14.85*Math.sin(a),14.85*Math.cos(a),front+13],[1.55,1.55,12],"graphite",{roll:-a});
  }
  band("mic-trim",18,20,15.7,"graphite");
  band("mic-id",20,29,16,"smPrint");
  band("mic-lip",29,31,15.6,"rubber");
  band("mic-mesh",31,41,14.45,"mesh");
  shell("microphone-visual",[[0,41],[15.1,41],[15.6,42],[15.6,47],[11.8,146],[11.8,155.8],[11.1,L],[0,L]],"gunmetal");
  band("mic-seam",41,42,15.4,"rubber");
  add("mic-screw","lathe",[11.9,0,front+145],null,"rubber",{axis:0,profile:[[0,-.2],[1.9,-.2],[1.9,.2],[0,.2]]});
 }
}
function build(config,boxes,view={}){
 const e=config.enclosure, w=e.width,h=e.height,d=e.depth;
 const objects=[];
 function box(id,center,size,material,group){objects.push({id,type:"box",center,size,material,group});}
 const t=Math.min(18,w/10,h/10,d/10);
 box("cabinet-left",[-w/2+t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-right",[w/2-t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-top",[0,h/2-t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-bottom",[0,-h/2+t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-back",[0,0,d-t/2],[w-2*t,h-2*t,t],"tolex","cabinet");
 objects.push({id:"cabinet-baffle",type:"baffle",center:[0,0,0],size:[w-2*t,h-2*t,t],holes:config.speakers.map(s=>({x:s.x,y:s.y,r:s.diameter*.46})),material:"tolex",group:"cabinet"});
 config.speakers.forEach((s,i)=>{
 const r=s.diameter/2;
 objects.push({id:"speaker-"+i,type:"lathe",center:[s.x,s.y,0],profile:[[0,r*.08],[r*.23,r*.10],[r*.28,r*.17],[r*.73,r*.025],[r*.84,-r*.025],[r*.92,-r*.04],[r,0]],material:"cone",group:"speaker"});
 objects.push({id:"speaker-rim-"+i,type:"lathe",center:[s.x,s.y,-1],profile:[[r*.92,0],[r*.92,-3],[r,-3],[r,0],[r*.92,0]],material:"metal",group:"speaker"});
 for(let j=0;j<8;j++){const a=j*Math.PI/4;objects.push({id:"speaker-screw-"+i+"-"+j,type:"lathe",center:[s.x+r*.96*Math.cos(a),s.y+r*.96*Math.sin(a),-4],profile:[[0,-1],[r*.018,-1],[r*.022,0],[0,0]],material:"metal",group:"speaker"});}
 });
 for(const [id,b] of Object.entries(boxes||{})){
 const center=b.min.map((v,i)=>(v+b.max[i])/2),size=b.min.map((v,i)=>b.max[i]-v);
 box(id,center,size,"metal","reference");
 if(id==="microphone"||id==="xlr"){
  const axis=size.indexOf(Math.max(...size)),length=size[axis],radius=Math.min(...size.filter((_,i)=>i!==axis))/2;
  if(radius>0&&length>0){
   const profile=[[0,-length/2],[radius*.8,-length/2],[radius,-length*.38],[radius*.85,length*.3],[radius*.7,length/2],[0,length/2]];
   objects.push({id:id+"-visual",type:"lathe",center,profile,axis,material:id==="microphone"?"fabric":"metal",group:"decorative"});
  }
 }
}
 if(view.micProfile&&view.capsule&&Number.isFinite(view.angle)){
 const m=view.micProfile,a=view.angle*Math.PI/180,side=m.address==="side";
 const center=(x,y,z)=>[view.capsule[0]+x*Math.cos(a)+z*Math.sin(a),view.capsule[1]+y,view.capsule[2]-x*Math.sin(a)+z*Math.cos(a)];
 for(const id of ["microphone","xlr"]){const i=objects.findIndex(o=>o.id===id+"-visual");if(i>=0)objects.splice(i,1);}
 const add=(id,type,offset,size,material,extra={})=>objects.push({id,type,center:center(...offset),size,material,group:"decorative",yaw:a,...extra});
 const L=m.length;
 microphoneShell(add,m,view.micName);
 // Decorative split-clamp reference; not a manufactured holder.
 const clampRadius=side?11:view.micName==="MD421"?17.5:13.6;
 const clampOffset=side?[0,-L*.38,0]:[0,0,L*.65-m.capsule_front_offset];
 add("mic-holder","lathe",clampOffset,null,"metal",{axis:side?1:2,section:view.micName==="MD421"?[m.width/m.height,3.8]:null,profile:[[clampRadius,-6],[clampRadius+3,-6],[clampRadius+3,6],[clampRadius,6],[clampRadius,-6]]});
 const p=view.connectorProfile;
 if(p){const extension=view.connector==="straight"?p.straight_extension:p.right_angle_extension;
 const rr=Math.min(p.plug_width,side?p.side_address_plug_z_size:p.plug_height)/2;
 add("xlr-visual","lathe",side?[0,-L/2-extension/2,0]:[0,0,L-m.capsule_front_offset+extension/2],null,"metal",{axis:side?1:2,profile:[[0,-extension/2],[rr,-extension/2],[rr,extension/2],[0,extension/2]]});}
 }
 if(view.cable&&view.cable.points)for(let i=1;i<view.cable.points.length;i++){const a=view.cable.points[i-1],b=view.cable.points[i];if(Math.hypot(...b.map((v,j)=>v-a[j]))>0)objects.push({id:"cable-"+i,type:"segment",start:a,end:b,radius:view.cable.diameter/2,center:a.map((v,j)=>(v+b[j])/2),material:"tolex",group:"decorative"});}
 for(const p of view.plates||[])objects.push({id:p.id,type:"plate",center:p.display_center,size:[p.width,p.height,p.thickness],holes:p.holes.map(h=>({x:h[0],y:h[1],r:p.hole_diameter/2})),yaw:p.yaw*Math.PI/180,material:"metal",group:"mechanical"});
 for(const p of view.plates||[]){const f=p.fastener;if(!f)continue;const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  for(const [i,[x,y]] of p.holes.entries()){const center=z=>[p.display_center[0]+x*c+z*s,p.display_center[1]+y,p.display_center[2]-x*s+z*c],id=p.id+"-H"+(i+1),add=(suffix,z,r,h)=>objects.push({id:id+suffix,type:"lathe",center:center(z),profile:[[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],yaw:a,material:"metal",group:"mechanical",assemblyGroup:p.id});
   add("-bolt",p.thickness/2-f.length/2,f.diameter/2,f.length);add("-head",p.thickness/2+f.diameter*.3,f.diameter*.85,f.diameter*.6);
   if(f.washer)add("-washer",p.thickness/2+f.diameter*.08,f.diameter,f.diameter*.16);
   if(f.nut)add("-nut",-p.thickness/2-f.diameter*.35,f.diameter*.85,f.diameter*.7);
  }
 }
 for(const b of view.stopProxies||[]){if(!["stop_lower","stop_upper"].includes(b.id))continue;box("review-y-"+b.id,b.min.map((n,i)=>n+(b.max[i]-n)/2),b.min.map((n,i)=>b.max[i]-n),({metal:"metal",polymer:"tolex",wood:"wood"})[view.stopMaterial]||"metal","mechanical");}
 for(const h of view.stopMountGuides||[]){for(const y of [h.minY,h.maxY]){for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16,rad=h.radius,start=[h.x+rad*Math.cos(a),y,h.z+rad*Math.sin(a)],end=[h.x+rad*Math.cos(b),y,h.z+rad*Math.sin(b)];objects.push({id:h.id+"-"+y+"-"+i,type:"segment",start,end,radius:Math.min(.2,rad/8),center:start.map((v,j)=>(v+end[j])/2),material:"metal",group:"mechanical"});}}}
 for(const r of view.driveComponents||[])objects.push({id:r.id,type:"box",center:r.center,size:r.size,yaw:r.yaw*Math.PI/180,material:r.kind==="belt"?"fabric":"metal",group:"mechanical"});
 const gap=view.rigExplosion||0;
 if(Number.isFinite(gap)&&gap>0){
  const groups=new Map();
  for(const o of objects){if(o.group==="cabinet"||o.group==="speaker"||o.type==="segment")continue;
   const key=o.assemblyGroup|| (o.id.startsWith("mic-")||o.id.startsWith("microphone")?"microphone":o.id.startsWith("xlr")?"xlr":o.id);
   if(!groups.has(key))groups.set(key,groups.size+1);
   o.center=[o.center[0],o.center[1],o.center[2]+gap*groups.get(key)];
  }
 }
 // The cabinet extends behind the grille. Positive Z faces the microphone.
 for(const part of objects){
  if(part.group==="cabinet" || part.group==="speaker"){
   part.center[2]=-part.center[2] || 0;
  }
 }
 return {units:"mm",objects,physically_verified:false,safe_motion_approved:false};
}
function visibleObjects(model,cutaway=false){return model.objects.filter(o=>!cutaway||!['cabinet','speaker'].includes(o.group));}
function conflicts(boxes,warnings=[]){
 const ids=new Set();
 for(const warning of warnings){const parts=warning.split(":");if(parts[0]==="enclosure"&&Object.prototype.hasOwnProperty.call(boxes,parts[1]))ids.add(parts[1]);}
 return [...ids].map(id=>({id,center:boxes[id].min.map((v,i)=>(v+boxes[id].max[i])/2),size:boxes[id].min.map((v,i)=>boxes[id].max[i]-v)}));
}
function focusTargets(model,cutaway=false){
 return visibleObjects(model,cutaway).filter(o=>!o.id.startsWith("speaker-screw-")&&!o.id.startsWith("speaker-rim-")&&!model.objects.some(v=>v.id===o.id+"-visual")).map(o=>({id:o.id,center:o.center.slice()}));
}
function conflictDescription(hit){
 const depth=hit.overlap_mm;
 if(!Array.isArray(depth)||depth.length!==3||!depth.every(n=>Number.isFinite(n)&&n>=0))
  return "Possible overlap: "+hit.id+". No axis overlap measurements available.";
 const axes=depth.map((n,i)=>"XYZ"[i]+" "+(n>0&&n<0.01?"<0.01":n.toFixed(2))+" mm");
 const kind=depth.includes(0)?"Bounding boxes touch":"Bounding boxes overlap";
 return kind+": "+hit.id+". "+axes.join(", ")+". Axis-aligned bounds at the current pose. Physical contact is unverified.";
}
function cableConflicts(boxes,cable,proxy){
 if(!cable||!proxy)return [];
 const r=cable.diameter/2;
 const segments=cable.points.slice(1).map((b,i)=>({min:b.map((v,j)=>Math.min(v,cable.points[i][j])-r),max:b.map((v,j)=>Math.max(v,cable.points[i][j])+r)}));
 return proxy.componentOverlaps(segments,boxes).warnings.map(w=>{const b=segments[w.segment-1];return {id:"cable-"+w.segment+":"+w.component,target:"cable-"+w.segment,
 overlap_mm:b.min.map((v,i)=>Math.min(b.max[i],boxes[w.component].max[i])-Math.max(v,boxes[w.component].min[i])),center:b.min.map((v,i)=>(v+b.max[i])/2),size:b.min.map((v,i)=>b.max[i]-v)};});
}
function componentPairs(boxes){
 const pairs=[];
 // Only non-mating components: adjacent mechanical joints intentionally excluded.
 for(const a of ["microphone","xlr","xlr_elbow"])for(const b of ["frame","bridge"]){
 const x=boxes[a],y=boxes[b];if(!x||!y)continue;
 const min=x.min.map((v,i)=>Math.max(v,y.min[i])),max=x.max.map((v,i)=>Math.min(v,y.max[i]));
 if(min.every((v,i)=>v<=max[i]))pairs.push({id:a+":"+b,overlap_mm:min.map((v,i)=>max[i]-v),center:min.map((v,i)=>(v+max[i])/2),size:min.map((v,i)=>Math.max(1,max[i]-v))});
 }
 return pairs;
}
function motionReview(scene,contract,start,end,geometry,steps=120,extraPairs=()=>[],extraBounds=()=>({})){
 if(!Number.isInteger(steps)||steps<1||steps>1000)throw new Error("Invalid sample count");
 const axes=["x","y","z","a"];
 if(!axes.every(k=>Number.isFinite(start[k])&&Number.isFinite(end[k])))throw new Error("Invalid pose");
 const samples=[],bounds={},warnings=new Map();
 for(let i=0;i<=steps;i++){
 const fraction=i/steps,pose=Object.fromEntries(axes.map(k=>[k,start[k]+(end[k]-start[k])*fraction]));
 const report=geometry.sceneCheck(scene,contract,pose);
 const pairs=[...componentPairs(report.aabbs_mm),...extraPairs(pose,report.aabbs_mm)],sampleWarnings=[...report.warnings,...pairs.map(p=>"component:"+p.id)];
 samples.push({fraction,pose,point:report.capsule_world_mm,warnings:sampleWarnings,pairs});
 for(const [id,b] of Object.entries({...report.aabbs_mm,...extraBounds(pose)})){
 if(!bounds[id])bounds[id]={min:b.min.slice(),max:b.max.slice()};
 else for(let j=0;j<3;j++){bounds[id].min[j]=Math.min(bounds[id].min[j],b.min[j]);bounds[id].max[j]=Math.max(bounds[id].max[j],b.max[j]);}
 }
 for(const warning of new Set(sampleWarnings)){if(!warnings.has(warning))warnings.set(warning,{warning,first_fraction:fraction,last_fraction:fraction,sample_count:0});const w=warnings.get(warning);w.last_fraction=fraction;w.sample_count++;}
 }
 return {samples,bounds,warnings:[...warnings.values()],physically_verified:false,safe_motion_approved:false};
}
const api={conflictDescription,build,visibleObjects,conflicts,focusTargets,cableConflicts,motionReview,componentPairs};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBDigitalTwinV09=api;
})(this);
