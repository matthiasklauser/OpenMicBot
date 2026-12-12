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
 return {units:"mm",objects,physically_verified:false,safe_motion_approved:false};
}
const api={build};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBDigitalTwinV09=api;
})(this);
