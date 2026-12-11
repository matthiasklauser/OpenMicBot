/* OpenMicBot v0.9 advisory warning explanations.
 * Translates canonical geometry warnings into human-readable reference
 * distances; not certified real-world clearance or mechanical collision.
 */
(function(root){"use strict";
const axes={x:"horizontal X",y:"vertical Y",z:"depth Z",a:"yaw A"};
const partNames={microphone:"Microphone proxy",xlr:"XLR connector proxy",
 xlr_elbow:"XLR elbow proxy",pivot_cassette:"Yaw cassette proxy",
 depth_stage:"Distance stage proxy",carriage:"X carriage proxy",
 bridge:"Gantry bridge proxy",frame_left:"Left frame proxy",
 frame_right:"Right frame proxy",frame_top:"Top frame proxy",
 frame_bottom:"Bottom frame proxy"};
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const mm=v=>finite(v)?(Math.round(v*10)/10).toFixed(1)+" mm":"unknown";
function describe(code,scene,report,pose){
 const en=scene.rig.enclosure;
 const enclosure=code.match(/^enclosure:([a-z_]+):([xyz])_(low|high)$/);
 if(enclosure){
  const [,part,axis,side]=enclosure;
  const b=report.aabbs_mm[part],i=["x","y","z"].indexOf(axis);
  if(!b)return {code,title:"Unknown reference envelope",detail:code,category:"unknown",approximate:true};
  const e=side==="low"?
    (axis==="z"?en.margin:-en[axis==="x"?"width":"height"]/2+en.margin):
    (axis==="z"?en.depth-en.margin:en[axis==="x"?"width":"height"]/2-en.margin);
  const pos=side==="low"?b.min[i]:b.max[i];
  const overflow=Math.max(0,side==="low"?e-pos:pos-e);
  return {code,category:"enclosure",title:(partNames[part]||part)+" exceeds "+axes[axis]+" reference limit",
   detail:"Approximate "+mm(overflow)+" past the "+(side==="low"?"lower":"upper")+
     " enclosure clearance boundary. Check the "+(partNames[part]||part)+
     " envelope and any assumed cabinet margins.",approximate:true,axis:axis,overflow_mm:overflow};
 }
 const range=code.match(/^axis_range:([xyza])$/);
 if(range){
  const a=range[1],bounds=scene.rig.travel[a];
  const exceed=Math.max(0,bounds[0]-pose[a],pose[a]-bounds[1]);
  return {code,category:"travel",title:axes[a]+" is outside proposed travel",
   detail:"Current "+(finite(pose[a])?pose[a]:"?")+(a==="a"?"°":" mm")+
      ", candidate range "+bounds[0]+" to "+bounds[1]+(a==="a"?"°":" mm")+
      "; exceeds by approximately "+(a==="a"?(Math.round(exceed*10)/10).toFixed(1)+"°":mm(exceed))+
      ". These are proposed limits, not calibrated motor travel.",
   approximate:true,axis:a,overflow_mm:a==="a"?null:exceed};
 }
 const sp=code.match(/^speaker:([0-9]+):outside_outline$/);
 if(sp){
  const speaker=scene.rig.speakers[Number(sp[1])-1];
  return {code,category:"speaker",title:"Speaker "+sp[1]+" extends outside cabinet outline",
   detail:speaker?"Center ("+speaker.x+", "+speaker.y+") mm, diameter "+speaker.diameter+
    " mm. Verify cabinet inner dimensions and speaker position.":"Speaker reference is missing.",
   approximate:true};
 }
 if(code==="alignment:capsule_off_axis"){
  const off=scene.manual_capsule_offset_mm;
  const radius=Math.hypot(off[0],off[2]);
  return {code,category:"alignment",title:"Microphone capsule is off the yaw shaft axis",
   detail:"Nominal radial offset "+mm(radius)+
    ". Rotating the shaft moves the capsule around an arc. Original clip and acoustic capsule coordinates are not measured.",
   approximate:true,overflow_mm:radius};
 }
 return {code,category:"unknown",title:"Unrecognized reference warning",
   detail:"Raw code: "+code+". Review the geometry contract.",approximate:true};
}
function explain(report,scene,pose){
 if(!report||!Array.isArray(report.warnings))throw Error("Missing geometry report");
 return report.warnings.map(code=>describe(code,scene,report,pose));
}
const api={describe,explain};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBWarningDetailsV09=api;
})(this);
