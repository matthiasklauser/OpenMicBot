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
const api={speaker,room};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBStudioSceneV09=api;
})(this);
