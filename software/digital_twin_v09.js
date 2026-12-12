(function(root){
"use strict";
function build(config,boxes){
 const e=config.enclosure, w=e.width,h=e.height,d=e.depth;
 const objects=[];
 function box(id,center,size,material,group){objects.push({id,type:"box",center,size,material,group});}
 const t=Math.min(18,w/10,h/10,d/10);
 box("cabinet-left",[-w/2+t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-right",[w/2-t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-top",[0,h/2-t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-bottom",[0,-h/2+t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-back",[0,0,d-t/2],[w-2*t,h-2*t,t],"tolex","cabinet");
 config.speakers.forEach((s,i)=>{
 const r=s.diameter/2;
 objects.push({id:"speaker-"+i,type:"lathe",center:[s.x,s.y,0],profile:[[0,-r*.04],[r*.23,-r*.08],[r*.28,0],[r*.73,-r*.12],[r*.84,-r*.15],[r*.92,-r*.04],[r,0]],material:"cone",group:"speaker"});
 });
 for(const [id,b] of Object.entries(boxes||{}))box(id,b.min.map((v,i)=>(v+b.max[i])/2),b.min.map((v,i)=>b.max[i]-v),"metal","reference");
 return {units:"mm",objects,physically_verified:false,safe_motion_approved:false};
}
const api={build};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBDigitalTwinV09=api;
})(this);
