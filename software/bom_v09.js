(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBBomV09=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
function requirements(rig){
 const e=rig.enclosure,s=rig.structure;
 const w=e.width-2*s.side_inset,h=e.height-2*s.top_inset;
 if(![w,h,s.stage_length].every(n=>Number.isFinite(n)&&n>0))throw Error("Invalid reference spans");
 return [{id:"extrusion",count:5,reference_lengths_mm:[h,h,w,w,w]},{id:"linear_rail",count:3,reference_lengths_mm:[w,h,s.stage_length]},{id:"stepper_motor",count:4},{id:"controller",count:1},{id:"original_mic_clip",count:1}];
}
function reconcile(req,stock){
 const map=new Map();
 for(const x of stock){if(map.has(x.id)||typeof x.id!=="string"||(x.count!==null&&(!Number.isInteger(x.count)||x.count<0)))throw Error("Invalid stock record");map.set(x.id,x);}
 return req.map(r=>{const x=map.get(r.id),n=x&&x.condition==="verified"&&x.evidence?x.count:null;return {...r,verified_available:n,shortfall:n===null?null:Math.max(0,r.count-n)};});
}
function csv(rows){const quote=x=>'"'+String(x==null?"":x).replace(/"/g,'""')+'"';return ["id,required,verified_available,shortfall,reference_lengths_mm",...rows.map(r=>[r.id,r.count,r.verified_available,r.shortfall,(r.reference_lengths_mm||[]).join(";")].map(quote).join(","))].join("\r\n");}
function validateStock(stock){
 if(!Array.isArray(stock))throw Error("Inventory must be an array");
 reconcile([],stock);
 for(const x of stock){
  if(!x.id.trim()||!["unknown","verified","rejected"].includes(x.condition))throw Error("Invalid inventory condition or ID");
  if(x.size_mm!=null&&(!Array.isArray(x.size_mm)||x.size_mm.length!==3||!x.size_mm.every(n=>Number.isFinite(n)&&n>0)))throw Error("Blank dimensions must be three positive numbers");
  if(x.material!=null&&(typeof x.material!=="string"||!x.material.trim()))throw Error("Invalid material label");
  if(x.lengths_mm!=null&&(!Array.isArray(x.lengths_mm)||x.lengths_mm.length!==x.count||!x.lengths_mm.every(n=>Number.isFinite(n)&&n>0)))throw Error("Lengths must match count and be positive");
 }
 return stock;
}
function planCuts(spans,lengths,kerf=0){
 if(!Array.isArray(spans)||!Array.isArray(lengths)||![...spans,...lengths].every(n=>Number.isFinite(n)&&n>0)||!Number.isFinite(kerf)||kerf<0)throw Error("Invalid cutting inputs");
 const bars=lengths.map((length,index)=>({index,length,remaining:length,cuts:[]}));
 const unmet=[];
 for(const span of spans.slice().sort((a,b)=>b-a)){
  const bar=bars.filter(b=>b.remaining>=span+kerf).sort((a,b)=>a.remaining-b.remaining||a.index-b.index)[0];
  if(!bar){unmet.push(span);continue;}
  bar.cuts.push(span);bar.remaining-=span+kerf;
 }
 return {bars,unmet,kerf_mm:kerf,kerf_loss_mm:bars.reduce((s,b)=>s+b.cuts.length*kerf,0),remaining_mm:bars.reduce((s,b)=>s+b.remaining,0),verified:false};
}
function matchRails(spans,lengths){
 const remaining=lengths.slice().sort((a,b)=>a-b);
 return spans.slice().sort((a,b)=>b-a).map(span=>{const i=remaining.findIndex(n=>n>=span);return {span_mm:span,candidate_mm:i<0?null:remaining.splice(i,1)[0]};});
}
function review(rig,stock,kerf=0){
 validateStock(stock);
 const rows=reconcile(requirements(rig),stock);
 const measured=id=>{const x=stock.find(x=>x.id===id);return x&&x.condition==="verified"&&x.evidence&&Array.isArray(x.lengths_mm)?x.lengths_mm:null;};
 const extrusion=measured("extrusion"),rails=measured("linear_rail");
 return {kind:"reference_bom",verified:false,items:rows,cut_plan:extrusion?planCuts(rows[0].reference_lengths_mm,extrusion,kerf):null,rail_candidates:rails?matchRails(rows[1].reference_lengths_mm,rails):null};
}
function mountingReference(input){
 const {width,height,hole_spacing_x,hole_spacing_y,hole_diameter,edge_margin}=input;
 if(![width,height,hole_spacing_x,hole_spacing_y,hole_diameter,edge_margin].every(n=>Number.isFinite(n)&&n>0))throw Error("Positive measured interface inputs required");
 const radius=hole_diameter/2;
 if(hole_spacing_x<hole_diameter+edge_margin||hole_spacing_y<hole_diameter+edge_margin||width<hole_spacing_x+2*(radius+edge_margin)||height<hole_spacing_y+2*(radius+edge_margin))throw Error("Reference holes violate requested spacing or edge margin");
 return {width,height,hole_diameter,holes:[-1,1].flatMap(x=>[-1,1].map(y=>[x*hole_spacing_x/2,y*hole_spacing_y/2])),verified:false,limitations:["2D interface only; no thickness, fastener or load approval"]};
}
function plateReference(input){
 const base=mountingReference(input),thickness=input.thickness;
 if(!Number.isFinite(thickness)||thickness<=0)throw Error("Positive plate thickness required");
 return {...base,id:"M-01",thickness,units:"mm",verified:false,safe_motion_approved:false,limitations:["Concept plate only; no material, fastener, load or fit approval"]};
}
function plateScad(input){
 const p=plateReference(input);
 return "// M-01 concept only; not manufacturing approved\\n$fn=64;\\ndifference(){\\n  cube(["+[p.width,p.height,p.thickness].join(",")+"],center=true);\\n"+p.holes.map(h=>"  translate(["+h.join(",")+",0]) cylinder(h="+(p.thickness+2)+",d="+p.hole_diameter+",center=true);").join("\\n")+"\\n}\\n";
}
function assemblyReference(input,gap=0){
 const p=plateReference(input);
 if(!Number.isFinite(gap)||gap<0)throw Error("Nonnegative explosion gap required");
 return {plate:p,axes:p.holes.map((h,i)=>({id:"M-01-H"+(i+1),center:[...h,p.thickness/2+gap],diameter:p.hole_diameter})),gap_mm:gap,verified:false};
}
function placedAssembly(records,gap=0,pose={x:0,y:0,z:0,a:0}){
 if(!Array.isArray(records)||records.length>100||!Number.isFinite(gap)||gap<0)throw Error("Invalid assembly");
 const ids=new Set();
 const plates=records.map((r,i)=>{
  if(!/^M-[0-9]{1,6}$/.test(r.id)||ids.has(r.id)||!Array.isArray(r.center)||r.center.length!==3||!r.center.every(Number.isFinite)||!Number.isFinite(r.yaw))throw Error("Invalid plate placement");
  ids.add(r.id);const p=plateReference(r.input),frame=r.frame??"world",fastener=r.fastener??null;
  if(fastener&&(!Number.isFinite(fastener.diameter)||fastener.diameter<=0||fastener.diameter>p.hole_diameter||!Number.isFinite(fastener.length)||fastener.length<=p.thickness||typeof fastener.nut!=="boolean"||typeof fastener.washer!=="boolean"))throw Error("Invalid reference fastener dimensions");
  if(!["world","x","xy","xyz","yaw"].includes(frame)||!["x","y","z","a"].every(k=>Number.isFinite(pose[k])))throw Error("Invalid attachment frame or pose");
  const [x,y,z]=r.center,a=frame==="yaw"?pose.a*Math.PI/180:0;
  const center=frame==="world"?r.center.slice():[x*Math.cos(a)+z*Math.sin(a)+pose.x,y+(frame==="x"?0:pose.y),-x*Math.sin(a)+z*Math.cos(a)+(["xyz","yaw"].includes(frame)?pose.z:0)];
  return {...p,id:r.id,frame,fastener,center,display_center:[center[0],center[1],center[2]+gap*(i+1)],yaw:r.yaw+(frame==="yaw"?pose.a:0)};
 });
 return {plates,items:plates.map(p=>({id:p.id,count:1,reference_size_mm:[p.width,p.height,p.thickness]})),verified:false,safe_motion_approved:false};
}
function assemblyScad(records,pose){
 const a=placedAssembly(records,0,pose);
 return "// Unverified reference assembly; assembled positions only\\n"+a.plates.map((p,i)=>"// "+p.id+"\\ntranslate(["+p.center.join(",")+"]) rotate([0,"+p.yaw+",0]) {\\n"+plateScad(records[i].input)+"}").join("\\n");
}
function plateBounds(p){
 const a=p.yaw*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),half=[(p.width*c+p.thickness*s)/2,p.height/2,(p.width*s+p.thickness*c)/2];
 return {min:p.center.map((v,i)=>v-half[i]),max:p.center.map((v,i)=>v+half[i])};
}
function plateClearances(records,pose,boxes){
 const plates=placedAssembly(records,0,pose).plates,rows=[];
 const measure=(id,a,b)=>{const gaps=a.min.map((v,i)=>Math.max(0,v-b.max[i],b.min[i]-a.max[i]));rows.push({id,distance_mm:Math.hypot(...gaps),verified:false});};
 for(let i=0;i<plates.length;i++){const p=plates[i],a=plateBounds(p);for(const [id,b] of Object.entries(boxes))measure(p.id+":"+id,a,b);for(let j=i+1;j<plates.length;j++)measure(p.id+":"+plates[j].id,a,plateBounds(plates[j]));}
 return rows.sort((a,b)=>a.distance_mm-b.distance_mm||a.id.localeCompare(b.id));
}
function plateConflicts(records,pose,boxes){
 const plates=placedAssembly(records,0,pose).plates,results=[];
 const overlap=(id,a,b)=>{const min=a.min.map((v,i)=>Math.max(v,b.min[i])),max=a.max.map((v,i)=>Math.min(v,b.max[i]));if(min.every((v,i)=>v<=max[i]))results.push({id,center:min.map((v,i)=>(v+max[i])/2),size:min.map((v,i)=>Math.max(1,max[i]-v))});};
 for(let i=0;i<plates.length;i++){const p=plates[i],a=plateBounds(p);for(const [id,b] of Object.entries(boxes))overlap(p.id+":"+id,a,b);for(let j=i+1;j<plates.length;j++)overlap(p.id+":"+plates[j].id,a,plateBounds(plates[j]));}
 return results;
}
function rigReferenceScad(records,pose,boxes){
 const proxies=Object.entries(boxes).map(([id,b])=>{if(!/^[a-zA-Z0-9_-]+$/.test(id)||![...b.min,...b.max].every(Number.isFinite)||b.min.length!==3||b.max.length!==3||b.min.some((v,i)=>v>=b.max[i]))throw Error("Invalid rig proxy");return "// "+id+"\\n%translate(["+b.min.join(",")+"]) cube(["+b.max.map((v,i)=>v-b.min[i]).join(",")+"]);";});
 return "// Reference rig envelopes only; not fabrication geometry\\n"+proxies.join("\\n")+"\\n"+assemblyScad(records,pose);
}
const driveKinds=["motor","motor_mount","linear_rail","linear_bearing","lead_screw","pulley","belt"];
function driveComponents(records,pose={x:0,y:0,z:0,a:0}){
 if(!Array.isArray(records)||records.length>100||!["x","y","z","a"].every(k=>Number.isFinite(pose[k])))throw Error("Invalid drive records or pose");
 const ids=new Set();
 return records.map(r=>{
 if(!/^D-[0-9]{1,6}$/.test(r.id)||ids.has(r.id)||!driveKinds.includes(r.kind)||!["world","x","xy","xyz","yaw"].includes(r.frame)||!Array.isArray(r.size)||r.size.length!==3||!r.size.every(v=>Number.isFinite(v)&&v>0)||!Array.isArray(r.center)||r.center.length!==3||!r.center.every(Number.isFinite)||!Number.isFinite(r.yaw))throw Error("Invalid drive component");
 ids.add(r.id);const [x,y,z]=r.center,a=r.frame==="yaw"?pose.a*Math.PI/180:0;
 const center=r.frame==="world"?r.center.slice():[x*Math.cos(a)+z*Math.sin(a)+pose.x,y+(r.frame==="x"?0:pose.y),-x*Math.sin(a)+z*Math.cos(a)+(["xyz","yaw"].includes(r.frame)?pose.z:0)];
 return {...r,center,yaw:r.yaw+(r.frame==="yaw"?pose.a:0),verified:false};
 });
}
function driveBounds(records,pose){
 return Object.fromEntries(driveComponents(records,pose).map(r=>[r.id,plateBounds({...r,width:r.size[0],height:r.size[1],thickness:r.size[2]})]));
}
function driveReview(records,plates,pose,boxes,enclosure){
 const own=driveBounds(records,pose),others={...boxes,...Object.fromEntries(placedAssembly(plates,0,pose).plates.map(p=>[p.id,plateBounds(p)]))},pairs=[],clearances=[];
 const compare=(id,a,b)=>{const min=a.min.map((v,i)=>Math.max(v,b.min[i])),max=a.max.map((v,i)=>Math.min(v,b.max[i])),distance=Math.hypot(...min.map((v,i)=>Math.max(0,v-max[i])));clearances.push({id,distance_mm:distance,verified:false});if(distance===0)pairs.push({id,center:min.map((v,i)=>(v+max[i])/2),size:min.map((v,i)=>Math.max(1,max[i]-v))});};
 const entries=Object.entries(own);
 for(let i=0;i<entries.length;i++){const [id,a]=entries[i];for(const [other,b] of Object.entries(others))compare(id+":"+other,a,b);for(const [other,b] of entries.slice(i+1))compare(id+":"+other,a,b);}
 return {bounds:own,pairs,clearances:clearances.sort((a,b)=>a.distance_mm-b.distance_mm||a.id.localeCompare(b.id)),verified:false};
}
function driveKinematics(input){
 const {kind,steps,microsteps,ratio,travel,speed}=input;
 if(!["belt","screw"].includes(kind)||![steps,microsteps,ratio,travel,speed].every(v=>Number.isFinite(v)&&v>0)||!Number.isInteger(steps)||!Number.isInteger(microsteps))throw Error("Invalid drive parameters");
 let advance;
 if(kind==="belt"){if(!Number.isInteger(input.teeth)||input.teeth<=0||!Number.isFinite(input.pitch)||input.pitch<=0)throw Error("Invalid pulley");advance=input.teeth*input.pitch;}
 else {if(!Number.isFinite(input.lead)||input.lead<=0)throw Error("Invalid screw lead");advance=input.lead;}
 const mmPerRev=advance/ratio,stepsPerMm=steps*microsteps/mmPerRev;
 const result={mm_per_motor_rev:mmPerRev,steps_per_mm:stepsPerMm,mm_per_microstep:1/stepsPerMm,travel_steps:Math.round(travel*stepsPerMm),motor_rpm:speed/mmPerRev*60,step_hz:speed*stepsPerMm,verified:false,safe_motion_approved:false};
 if(Object.values(result).some(v=>typeof v==="number"&&(!Number.isFinite(v)||v<=0)))throw Error("Drive calculation outside supported range");
 return result;
}
function driveMotionPlan(input,acceleration,samples=120){
 const k=driveKinematics(input),d=input.travel;
 if(!Number.isFinite(acceleration)||acceleration<=0||!Number.isInteger(samples)||samples<2||samples>1000)throw Error("Invalid motion profile parameters");
 const peak=Math.min(input.speed,Math.sqrt(d*acceleration)),ramp=peak/acceleration,rampDistance=peak*ramp/2,cruise=Math.max(0,(d-2*rampDistance)/peak),duration=2*ramp+cruise;
 if(!Number.isFinite(duration)||duration<=0)throw Error("Invalid motion duration");
 const points=Array.from({length:samples+1},(_,i)=>{const t=duration*i/samples;let x,v;if(t<ramp){x=acceleration*t*t/2;v=acceleration*t;}else if(t<ramp+cruise){x=rampDistance+peak*(t-ramp);v=peak;}else{const remaining=duration-t;x=d-acceleration*remaining*remaining/2;v=acceleration*remaining;}return {time_s:t,position_mm:x,speed_mm_s:v,step_position:Math.round(x*k.steps_per_mm)};});
 return {profile:cruise>1e-10?"trapezoidal":"triangular",duration_s:duration,peak_speed_mm_s:peak,peak_step_hz:peak*k.steps_per_mm,acceleration_mm_s2:acceleration,samples:points,verified:false,safe_motion_approved:false};
}
function synchronizedMotion(start,end,limits,samples=120){
 const axes=["x","y","z","a"];
 if(!Number.isInteger(samples)||samples<2||samples>1000)throw Error("Invalid sample count");
 const delta={};let speed=Infinity,acceleration=Infinity;
 for(const k of axes){const l=limits[k];if(![start[k],end[k]].every(Number.isFinite)||!l||![l.speed,l.acceleration,l.steps_per_unit].every(v=>Number.isFinite(v)&&v>0))throw Error("Invalid axis parameters: "+k);delta[k]=end[k]-start[k];if(delta[k]!==0){speed=Math.min(speed,l.speed/Math.abs(delta[k]));acceleration=Math.min(acceleration,l.acceleration/Math.abs(delta[k]));}}
 if(!Number.isFinite(speed)||!Number.isFinite(acceleration)||speed<=0||acceleration<=0)throw Error("No movement or unsupported limits");
 const peak=Math.min(speed,Math.sqrt(acceleration)),ramp=peak/acceleration,rd=peak*ramp/2,cruise=Math.max(0,(1-2*rd)/peak),duration=2*ramp+cruise;
 if(!Number.isFinite(duration)||duration<=0)throw Error("Invalid duration");
 const points=Array.from({length:samples+1},(_,i)=>{const t=duration*i/samples,remaining=duration-t;const fraction=i===samples?1:t<ramp?acceleration*t*t/2:t<ramp+cruise?rd+peak*(t-ramp):1-acceleration*remaining*remaining/2;const rate=i===samples?0:t<ramp?acceleration*t:t<ramp+cruise?peak:acceleration*remaining;return {time_s:t,fraction,pose:Object.fromEntries(axes.map(k=>[k,start[k]+delta[k]*fraction])),velocity:Object.fromEntries(axes.map(k=>[k,delta[k]*rate])),relative_steps:Object.fromEntries(axes.map(k=>[k,Math.round(delta[k]*fraction*limits[k].steps_per_unit)]))};});
 return {duration_s:duration,profile:cruise>1e-10?"trapezoidal":"triangular",samples:points,verified:false,safe_motion_approved:false};
}
function driveItems(records){return driveComponents(records).map(r=>({id:r.id,kind:r.kind,count:1,reference_size_mm:r.size,verified_available:null,shortfall:null}));}
function fastenerItems(records){
 const rows=new Map();
 for(const p of placedAssembly(records).plates){const f=p.fastener;if(!f)continue;for(const [id,count] of [["bolt-"+f.diameter+"x"+f.length,4],...(f.nut?[["nut-"+f.diameter,4]]:[]),...(f.washer?[["washer-"+f.diameter,4]]:[])])rows.set(id,(rows.get(id)||0)+count);}
 return [...rows].map(([id,count])=>({id,count,verified_available:null,shortfall:null}));
}
function mountingReview(records,pose,boxes){
 return placedAssembly(records,0,pose).plates.map(p=>{
 const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const holes=p.holes.map(([x,y],i)=>{const center=[p.center[0]+x*c,p.center[1]+y,p.center[2]-x*s];return {id:p.id+"-H"+(i+1),center,possible_mates:Object.entries(boxes).filter(([id,b])=>center.every((v,j)=>v>=b.min[j]&&v<=b.max[j])).map(([id])=>id)};});
 return {id:p.id,frame:p.frame,holes,verified:false};
 });
}
function assemblyInstructions(records){
 return ["# Reference assembly review","Not approved for fabrication or motion.",...placedAssembly(records).plates.flatMap(p=>["## "+p.id,"Attachment frame: "+p.frame,"Plate: "+[p.width,p.height,p.thickness].join(" x ")+" mm","Check four hole centers: "+p.holes.map(h=>h.join(", ")).join("; ")+" mm","Verify mating parts, fastener engagement and clearance before installation."])].join("\\n");
}
function measuredBlanks(stock){validateStock(stock);return stock.filter(x=>x.size_mm&&Number.isInteger(x.count)).map(x=>({...x,size_mm:x.size_mm.slice()}));}
function mergeBlanks(stock,blanks){validateStock(stock);validateStock(blanks);if(blanks.some(x=>!x.size_mm||!Number.isInteger(x.count)))throw Error("Measured blank dimensions and count required");const next=stock.map(x=>({...x}));for(const b of blanks){const i=next.findIndex(x=>x.id===b.id);if(i>=0){if(!next[i].size_mm)throw Error("ID belongs to a non-blank inventory record: "+b.id);next[i]={...next[i],...b};}else next.push({...b});}return validateStock(next);}
return {measuredBlanks,mergeBlanks,requirements,reconcile,csv,validateStock,planCuts,matchRails,review,mountingReference,plateReference,plateScad,assemblyReference,placedAssembly,assemblyScad,plateBounds,plateConflicts,plateClearances,rigReferenceScad,assemblyInstructions,mountingReview,fastenerItems,driveComponents,driveItems,driveKinds,driveBounds,driveReview,driveKinematics,driveMotionPlan,synchronizedMotion};
});
