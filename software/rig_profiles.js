/* OpenMicBot v0.7: dimension-independent, browser/Node profile geometry.
 * No assumed physical measurements, no motor control, no safe-motion approval.
 */
(function(root){"use strict";
const clone=x=>JSON.parse(JSON.stringify(x));
const numeric=(v,n)=>{if(typeof v!=="number"||!Number.isFinite(v))throw Error(n+" must be finite");return v};
function validate(profile){
 const errors=[],e=profile&&profile.enclosure,s=profile&&profile.structure,t=profile&&profile.travel;
 if(!e||!s||!t||!Array.isArray(profile.speakers)){return ["Missing enclosure/structure/travel/speakers"];}
 for(const k of ["width","height","depth","margin"]){const v=e[k];
  if(typeof v!=="number"||!Number.isFinite(v)|| (k==="margin"?v<0:v<=0))errors.push("Invalid enclosure."+k);
 }
 for(const k of ["profile","side_inset","top_inset","gantry_z","bridge_depth","carriage_width","carriage_height","stage_width","stage_height","stage_length","cassette_width","cassette_height","cassette_depth"]){const v=s[k];
  if(typeof v!=="number"||!Number.isFinite(v)||v<=0)errors.push("Invalid structure."+k);
 }
 for(const k of ["x","y","z","a"]){
  const pair=t[k];if(!Array.isArray(pair)||pair.length!==2||pair.some(v=>!Number.isFinite(v))||pair[0]>=pair[1])errors.push("Invalid travel."+k);
 }
 if(!profile.speakers.length||profile.speakers.length>16)errors.push("Speaker count must be 1..16");
 profile.speakers.forEach((v,i)=>{for(const k of ["x","y","diameter"])if(typeof v[k]!=="number"||!Number.isFinite(v[k])||(k==="diameter"&&v[k]<=0))errors.push("Invalid speaker "+i+"."+k)});
 if(Number.isFinite(e.width)&&Number.isFinite(e.height)&&Number.isFinite(e.depth)&&Number.isFinite(e.margin)){
  if(2*e.margin>=Math.min(e.width,e.height,e.depth))errors.push("Clearance margin consumes enclosure");
 }
 return errors;
}
function box(cx,cy,cz,w,h,d){
 return {min:[cx-w/2,cy-h/2,cz-d/2],max:[cx+w/2,cy+h/2,cz+d/2]};
}
function boundaryWarnings(name,b,e){
 const lows=[-e.width/2+e.margin,-e.height/2+e.margin,e.margin];
 const highs=[e.width/2-e.margin,e.height/2-e.margin,e.depth-e.margin];
 const result=[];
 for(let i=0;i<3;i++){const a=["x","y","z"][i];if(b.min[i]<lows[i]-1e-8)result.push(name+":"+a+"_low");if(b.max[i]>highs[i]+1e-8)result.push(name+":"+a+"_high");}return result;
}
function analyze(profile,pose){
 const problems=validate(profile);
 if(problems.length)return {invalid:problems,warnings:[],safe_motion_approved:false};
 const {enclosure:e,structure:s,travel:t,speakers}=profile;
 const frx=e.width/2-s.side_inset-s.profile/2, fry=e.height/2-s.top_inset-s.profile/2;
 const geometry={
  "frame_left":box(-frx,0,s.gantry_z,s.profile,2*fry+s.profile,s.profile),
  "frame_right":box(frx,0,s.gantry_z,s.profile,2*fry+s.profile,s.profile),
  "frame_top":box(0,fry,s.gantry_z,2*frx+s.profile,s.profile,s.profile),
  "frame_bottom":box(0,-fry,s.gantry_z,2*frx+s.profile,s.profile,s.profile),
  "bridge":box(0,pose.y,s.gantry_z+s.profile+s.bridge_depth/2,2*frx+s.profile,s.profile,s.bridge_depth),
  "carriage":box(pose.x,pose.y,s.gantry_z+2*s.profile+s.bridge_depth+s.profile/2,s.carriage_width,s.carriage_height,s.profile),
  "depth_stage":box(pose.x,pose.y,s.gantry_z+2*s.profile+s.bridge_depth+s.stage_length/2,s.stage_width,s.stage_height,s.stage_length),
  "pivot_cassette":box(pose.x,pose.y,pose.z,s.cassette_width,s.cassette_height,s.cassette_depth)
 };
 const warnings=[];
 if(frx<=s.profile||fry<=s.profile)warnings.push("frame:insufficient_span");
 for(const [name,b] of Object.entries(geometry))warnings.push(...boundaryWarnings(name,b,e));
 for(const k of ["x","y","z","a"]){
  if(!Number.isFinite(pose[k]))warnings.push("pose:"+k+"_invalid");
  else if(pose[k]<t[k][0]-1e-8||pose[k]>t[k][1]+1e-8)warnings.push("axis_range:"+k);
 }
 speakers.forEach((sp,i)=>{
  if(Math.abs(sp.x)+sp.diameter/2>e.width/2||Math.abs(sp.y)+sp.diameter/2>e.height/2)
   warnings.push("speaker_"+(i+1)+":outside_enclosure_outline");
 });
 return {invalid:[],warnings:[...new Set(warnings)].sort(),geometry,
  frame:{half_width:frx,half_height:fry},
  speakers:clone(speakers),safe_motion_approved:false,
  limitations:["intersections between moving structural components not checked",
   "acoustic capsule, original clips, XLR and flexible cables excluded",
   "only example sizes and enclosure exterior bounds; no actual build verification"]};
}
function sweep(profile,start,end,samples=120){
 if(!Number.isInteger(samples)||samples<1||samples>10000)throw Error("Invalid samples");
 const hits=new Set();
 for(let i=0;i<=samples;i++){const f=i/samples,p={};for(const k of ["x","y","z","a"])p[k]=start[k]+f*(end[k]-start[k]);const r=analyze(profile,p);
  for(const w of [...r.invalid,...r.warnings])hits.add(w);}
 return {warnings:[...hits].sort(),sample_count:samples+1,safe_motion_approved:false};
}
function suggestedTravel(profile){
 const problems=validate(profile);if(problems.length)throw Error(problems.join("; "));
 const e=profile.enclosure,s=profile.structure;
 // SUGGESTIONS ONLY. Never automatically override user-defined travel.
 const fw=e.width/2-s.side_inset-s.profile/2,fh=e.height/2-s.top_inset-s.profile/2;
 const x=Math.max(0,fw-s.carriage_width/2-s.profile);
 const y=Math.max(0,fh-s.carriage_height/2-s.profile);
 const zmin=e.margin+s.cassette_depth/2;
 const zmax=e.depth-e.margin-s.cassette_depth/2;
 return {x:[-x,x],y:[-y,y],z:[zmin,zmax],a:clone(profile.travel.a),
  valid:x>0&&y>0&&zmax>zmin,
  method:"Conservative width/height and cassette-wall bounds; not mechanical stroke"};
}
function micCheckerConfig(profile,reference){
 const invalid=validate(profile);if(invalid.length)throw Error(invalid.join("; "));
 if(!reference||!reference.mics)throw Error("Mic checker base configuration is required");
 return {...clone(reference),width:profile.enclosure.width,height:profile.enclosure.height,
   depth:profile.enclosure.depth,margin:profile.enclosure.margin,
   speakerCenters:profile.speakers.map(s=>s.y),travel:clone(profile.travel)};
}
const api={clone,validate,box,analyze,sweep,suggestedTravel,micCheckerConfig};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBConfig=api;
})(this);
