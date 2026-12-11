/* OpenMicBot v0.9 unified parameter-driven reference geometry.
 * Rigid-box AABB warnings ONLY. No physical safety, firmware or I/O.
 * World: +X horizontal, +Y up, +Z away from grille; A yaw about +Y.
 */
(function(root){"use strict";
const axes=["x","y","z","a"],clone=o=>JSON.parse(JSON.stringify(o));
const finite=v=>typeof v==="number"&&Number.isFinite(v);
function rotate(x,z,deg){const rad=deg*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);return [x*c+z*s,-x*s+z*c];}
function box(cx,cy,cz,w,h,d){
 return {min:[cx-w/2,cy-h/2,cz-d/2],max:[cx+w/2,cy+h/2,cz+d/2]};
}
function rotateBox(center,half,pose){
 const pts=[];for(const dx of [-half[0],half[0]])
 for(const dy of [-half[1],half[1]])
 for(const dz of [-half[2],half[2]]){
  const [rx,rz]=rotate(dx,dz,pose.a);pts.push([center[0]+rx,center[1]+dy,center[2]+rz]);
 }
 return {min:[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))),
  max:[0,1,2].map(i=>Math.max(...pts.map(p=>p[i])))};
}
function sceneCheck(scene,contract,pose){
 if(!scene||scene.schema!=="openmicbot.scene.v0.9"||scene.units!=="mm"||
 scene.hardware_enabled!==false||scene.verified!==false)
  throw Error("Invalid or potentially hardware-enabled scene");
 if(!contract||contract.schema!=="openmicbot.geometry_contract.v0.9"||
    contract.units!=="mm"||contract.validated!==false)
  throw Error("Unrecognized geometry contract");
 const G=typeof module!=="undefined"&&module.exports?
   require("./rig_profiles.js"):root.OMBConfig;
 const rig=scene.rig;
 const invalid=G.validate(rig);
 if(invalid.length)throw Error("Invalid profile: "+invalid.join("; "));
 if(!pose||axes.some(a=>!finite(pose[a])))throw Error("Invalid finite XYZA pose");
 const microphone=scene.microphone,connector=scene.connector;
 const m=contract.mic_profiles[microphone];
 if(!m||!["straight","right-angle"].includes(connector))throw Error("Unsupported microphone or XLR");
 const off=scene.manual_capsule_offset_mm;
 if(!Array.isArray(off)||off.length!==3||!off.every(finite))throw Error("Invalid manual capsule offset");
 const e=rig.enclosure,s=rig.structure,travel=rig.travel;
 const frameX=e.width/2-s.side_inset-s.profile/2,frameY=e.height/2-s.top_inset-s.profile/2;
 const components={
  frame_left:box(-frameX,0,s.gantry_z,s.profile,2*frameY+s.profile,s.profile),
  frame_right:box(frameX,0,s.gantry_z,s.profile,2*frameY+s.profile,s.profile),
  frame_top:box(0,frameY,s.gantry_z,2*frameX+s.profile,s.profile,s.profile),
  frame_bottom:box(0,-frameY,s.gantry_z,2*frameX+s.profile,s.profile,s.profile),
  bridge:box(0,pose.y,s.gantry_z+s.profile+s.bridge_depth/2,2*frameX+s.profile,s.profile,s.bridge_depth),
  carriage:box(pose.x,pose.y,s.gantry_z+2*s.profile+s.bridge_depth+s.profile/2,
    s.carriage_width,s.carriage_height,s.profile),
  depth_stage:box(pose.x,pose.y,s.gantry_z+2*s.profile+s.bridge_depth+s.stage_length/2,
    s.stage_width,s.stage_height,s.stage_length),
  pivot_cassette:box(pose.x,pose.y,pose.z,s.cassette_width,s.cassette_height,s.cassette_depth)
 };
 const capsule=[pose.x,pose.y,pose.z];
 const [ox,oz]=rotate(off[0],off[2],pose.a);
 capsule[0]+=ox;capsule[1]+=off[1];capsule[2]+=oz;
 function center(dx,dy,dz){
  const [rx,rz]=rotate(dx,dz,pose.a);
  return [capsule[0]+rx,capsule[1]+dy,capsule[2]+rz];
 }
 function micBox(dx,dy,dz,hx,hy,hz){return rotateBox(center(dx,dy,dz),[hx,hy,hz],pose);}
 const extension=connector==="straight"?contract.connectors.straight_extension:
    contract.connectors.right_angle_extension;
 const p=contract.connectors,side=p.sideways_extension,front=m.capsule_front_offset;
 if(m.address==="side"){
  components.microphone=micBox(0,0,0,m.width/2,m.length/2,m.height/2);
  components.xlr=micBox(0,-m.length/2-extension/2,0,p.plug_width/2,extension/2,p.side_address_plug_z_size/2);
  if(connector==="right-angle")components.xlr_elbow=micBox(side/2,-m.length/2-20,0,side/2,11,11);
 }else{
  const rear=m.length-front;
  const offset=(rear-front)/2;
  components.microphone=micBox(0,0,offset,m.width/2,m.height/2,m.length/2);
  components.xlr=micBox(0,0,rear+extension/2,p.plug_width/2,p.plug_height/2,extension/2);
  if(connector==="right-angle")components.xlr_elbow=micBox(side/2,0,rear+15,side/2,11,11);
 }
 const warnings=[];
 for(const a of axes)if(pose[a]<travel[a][0]||pose[a]>travel[a][1])warnings.push("axis_range:"+a);
 if(Math.hypot(off[0],off[2])>1e-8)warnings.push("alignment:capsule_off_axis");
 const lo=[-e.width/2+e.margin,-e.height/2+e.margin,e.margin];
 const hi=[e.width/2-e.margin,e.height/2-e.margin,e.depth-e.margin];
 for(const [name,b] of Object.entries(components))
  for(let i=0;i<3;i++){const a=["x","y","z"][i];
   if(b.min[i]<lo[i]-1e-8)warnings.push("enclosure:"+name+":"+a+"_low");
   if(b.max[i]>hi[i]+1e-8)warnings.push("enclosure:"+name+":"+a+"_high");
  }
 rig.speakers.forEach((v,i)=>{
  if(Math.abs(v.x)+v.diameter/2>e.width/2||
     Math.abs(v.y)+v.diameter/2>e.height/2)
     warnings.push("speaker:"+(i+1)+":outside_outline");
 });
 return {schema:"openmicbot.geometry_report.v0.9",
   warnings:[...new Set(warnings)].sort(),aabbs_mm:components,capsule_world_mm:capsule,
   nominal_yaw_axis_world_mm:[pose.x,pose.y,pose.z],
   safe_motion_approved:false,physically_verified:false,
   limitations:["no inter-part collision","no original microphone clip geometry",
    "no dynamic cable envelope","no load or motion certification"]};
}
function sweep(scene,contract,start,end,samples=120){
 if(!Number.isInteger(samples)||samples<1||samples>10000)throw Error("Invalid sample count");
 const first={};for(let i=0;i<=samples;i++){
  const t=i/samples,pose={};
  for(const a of axes)pose[a]=start[a]+(end[a]-start[a])*t;
  const r=sceneCheck(scene,contract,pose);
  for(const w of r.warnings)if(!Object.prototype.hasOwnProperty.call(first,w))first[w]=t;
 }
 return {warnings:Object.keys(first).sort(),first_warning_fraction:first,
  samples:samples+1,safe_motion_approved:false};
}
const api={rotate,box,rotateBox,sceneCheck,sweep};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBGeometryV09=api;
})(this);
