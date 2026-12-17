(function(root){
"use strict";
function ring(x,y,z,r,n=48){return Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z]);}
function speaker(sp){
 const r=sp.diameter/2,faces=[];
 const levels=[[1,2,"metal"],[.92,4,"metal"],[.84,8,"fabric"],[.73,2,"cone"],[.28,-.10*r,"cone"],[.23,-.07*r,"cone"],[0,.01*r,"cone"]];
 for(let j=0;j<levels.length-1;j++){
  const a=ring(sp.x,sp.y,levels[j][1],r*levels[j][0]),b=ring(sp.x,sp.y,levels[j+1][1],r*levels[j+1][0]);
  for(let i=0;i<a.length;i++){const k=(i+1)%a.length;faces.push({points:[a[i],a[k],b[k],b[i]],material:levels[j][2],shade:.8+.2*Math.cos(i*2*Math.PI/a.length)});}
 }
 const screws=Array.from({length:8},(_,i)=>[sp.x+.96*r*Math.cos(i*Math.PI/4),sp.y+.96*r*Math.sin(i*Math.PI/4),5]);
 return {faces,screws};
}
function room(e){
 const w=Math.max(1800,e.width*2),d=Math.max(1800,e.depth*3),h=Math.max(2200,e.height+800),floor=-e.height/2;
 const surfaces=[{points:[[-w,floor,-d],[w,floor,-d],[w,floor,d],[-w,floor,d]],material:"wood"},{points:[[-w,floor,-d],[w,floor,-d],[w,floor+h,-d],[-w,floor+h,-d]],material:"fabric"}];
 for(let x=-w+150;x<w-100;x+=180)surfaces.push({points:[[x,floor+400,-d+8],[x+65,floor+400,-d+8],[x+65,floor+h-150,-d+8],[x,floor+h-150,-d+8]],material:"wood"});
 return surfaces;
}
function furniture(e){
 const w=e.width/2,h=-e.height/2,d=e.depth,offset=Math.max(500,w+350);
 const faces=[];
 function box(x,y,z,a,b,c,material){
  const X=x+a,Y=y+b,Z=z+c;
  faces.push({points:[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],material,shade:.85},{points:[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],material,shade:.65},{points:[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],material,shade:1.15});
 }
 box(-offset-650,h+720,-500,600,45,450,"wood");
 for(const x of [-offset-630,-offset-100])box(x,h,-450,40,720,40,"metal");
 box(-offset-470,h+765,-450,240,320,180,"tolex");
 box(offset,h,-300,380,550,350,"fabric");
 box(offset,h+550,-300,380,70,350,"fabric");
 return faces;
}
function cabinet(e){
 const w=e.width/2,h=e.height/2,d=e.depth;
 return [
 {points:[[-w,-h,0],[w,-h,0],[w,h,0],[-w,h,0]],material:"tolex",shade:1},
 {points:[[w,-h,0],[w,-h,d],[w,h,d],[w,h,0]],material:"tolex",shade:.65},
 {points:[[-w,h,0],[w,h,0],[w,h,d],[-w,h,d]],material:"tolex",shade:1.2}
 ];
}
function render(ctx,config,pose,project,studio,boxes={},capsule,micName){
 const patterns={};for(const k of Object.keys(OMBStudioMaterialsV09.materials))patterns[k]=OMBStudioMaterialsV09.pattern(ctx,k);
 function face(f){ctx.beginPath();f.points.forEach((v,i)=>{const p=project(v);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);});ctx.closePath();ctx.fillStyle=patterns[f.material];ctx.fill();const shade=f.shade??1;if(shade!==1){ctx.fillStyle=shade<1?"rgba(0,0,0,"+(1-shade)+")":"rgba(255,255,255,"+Math.min(.2,shade-1)+")";ctx.fill();}}
 const e=config.enclosure;
 if(studio){
  const g=ctx.createLinearGradient(0,0,0,ctx.canvas.height);g.addColorStop(0,"#242b32");g.addColorStop(1,"#68513c");ctx.fillStyle=g;ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  const surfaces=room(e);for(const f of surfaces.slice(1))face(f);const oak=ctx.createPattern(OMBStudioMaterialsV09.oakFloor(),"repeat");
  const [a,b,,d]=surfaces[0].points.map(project);
  const width=surfaces[0].points[1][0]-surfaces[0].points[0][0];
  const depth=surfaces[0].points[3][2]-surfaces[0].points[0][2];
  oak.setTransform(new DOMMatrix([2*(b[0]-a[0])/width,2*(b[1]-a[1])/width,
   2*(d[0]-a[0])/depth,2*(d[1]-a[1])/depth,a[0],a[1]]));
  patterns.oak=oak;face({...surfaces[0],material:"oak"});
  for(const f of furniture(e))face(f);
  const p=project([0,-e.height/2,0]);ctx.save();ctx.translate(...p);ctx.scale(1,.24);const shadow=ctx.createRadialGradient(0,0,0,0,0,ctx.canvas.width*.3);shadow.addColorStop(0,"#0009");shadow.addColorStop(1,"#0000");ctx.fillStyle=shadow;ctx.fillRect(-ctx.canvas.width,-ctx.canvas.width,2*ctx.canvas.width,2*ctx.canvas.width);ctx.restore();
 }
 const surfaces=cabinet(e);face(surfaces[1]);face(surfaces[2]);face(surfaces[0]);
 for(const sp of config.speakers){const mesh=speaker(sp);for(const f of mesh.faces)face(f);for(const v of mesh.screws){const p=project(v);ctx.beginPath();ctx.arc(...p,2.5,0,Math.PI*2);ctx.fillStyle="#a5a9aa";ctx.fill();ctx.strokeStyle="#303030";ctx.stroke();}}
 if(studio){
  ctx.save();ctx.globalAlpha=.55;face({...surfaces[0],material:"fabric"});ctx.restore();
 }
 const mic=root.OMBGeometryContractV09?.mic_profiles?.[micName];
 if(capsule&&mic){
  const a=pose.a*Math.PI/180,side=mic.address==="side";
  const along=t=>project([capsule[0]+(side?0:Math.sin(a)*t),capsule[1]-(side?t:0),capsule[2]+(side?0:Math.cos(a)*t)]);
  const start=side?-mic.length/2:-mic.capsule_front_offset,end=start+mic.length;
  const diameter=Math.max(5,Math.min(80,Math.hypot(...project([0,mic.width,0]).map((v,i)=>v-project([0,0,0])[i]))));
  function stroke(u,v,width,color){
   ctx.beginPath();ctx.moveTo(...along(u));ctx.lineTo(...along(v));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.save();ctx.lineCap="round";
  stroke(start,end,diameter*.68,"#161a1f");
  stroke(start,end,diameter*.45,"#414549");
  const head=start+mic.length*(side?.66:micName==="MD421"?.37:.2);
  stroke(start,head,diameter,"#999c99");
  stroke(start,head,diameter*.88,patterns.fabric);
  stroke(end,end+40,diameter*.42,"#707477");
  ctx.restore();
 }else for(const name of ["microphone","xlr","xlr_elbow"]){
  const b=boxes[name];if(!b)continue;
  const a=project([(b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,b.min[2]]),z=project([(b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,b.max[2]]);
  const edge=project([b.max[0],b.max[1],b.min[2]]),width=Math.max(4,Math.min(35,Math.hypot(edge[0]-a[0],edge[1]-a[1])*1.5));
  ctx.lineCap="round";ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...z);ctx.strokeStyle="#121719";ctx.lineWidth=width+2;ctx.stroke();
  ctx.strokeStyle=name==="microphone"?"#555e63":"#303638";ctx.lineWidth=width;ctx.stroke();
  if(name==="microphone"){ctx.beginPath();ctx.arc(...a,width*.48,0,Math.PI*2);ctx.fillStyle=patterns.fabric;ctx.fill();ctx.strokeStyle="#969b9d";ctx.lineWidth=1;ctx.stroke();}
  ctx.lineCap="butt";
 }
 const p=project([pose.x,pose.y,pose.z]);ctx.beginPath();ctx.arc(...p,4,0,Math.PI*2);ctx.fillStyle="#a5f2d3";ctx.fill();
}
const api={speaker,room,cabinet,furniture,render};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBStudioSceneV09=api;
})(this);
