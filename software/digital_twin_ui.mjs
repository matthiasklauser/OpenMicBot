import {createTwin} from "./digital_twin_renderer.mjs";
const canvas=document.getElementById("twin-canvas"),fallback=document.getElementById("canvas");
try{
 const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js");
 const twin=createTwin(THREE,canvas,window.OMBStudioMaterialsV09);
 window.OMBTwinHide=()=>{canvas.hidden=true;fallback.hidden=false;};
 window.OMBTwinRender=(config,boxes,view)=>{
  try{
   canvas.hidden=false;fallback.hidden=true;
   twin.render(window.OMBDigitalTwinV09.build(config,boxes),config.enclosure,view);
  }catch(error){window.OMBTwinHide();console.warn("WebGL preview unavailable",error);}
 };
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();window.OMBTwinHide();delete window.OMBTwinRender;});
 let last=null,active=null;
 const redraw=()=>{if(last)window.OMBTwinRender(...last);};
 const render=window.OMBTwinRender;
 window.OMBTwinRender=(config,boxes,view)=>{last=[config,boxes,view];render(config,boxes,view);};
 canvas.style.touchAction="none";
 canvas.addEventListener("pointerdown",e=>{active=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!active||active[0]!==e.pointerId||!last)return;const v=last[2];v.yaw=(v.yaw||0)+(e.clientX-active[1])*.4;v.pitch=Math.max(-80,Math.min(80,(v.pitch||0)+(e.clientY-active[2])*.4));active=[e.pointerId,e.clientX,e.clientY];redraw();});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{active=null;});
 canvas.addEventListener("wheel",e=>{if(!last)return;e.preventDefault();last[2].zoom=Math.max(.4,Math.min(4,(last[2].zoom||1)*Math.exp(-e.deltaY*.001)));redraw();},{passive:false});
 document.getElementById("view").dispatchEvent(new Event("change"));
}catch(error){canvas.hidden=true;fallback.hidden=false;console.warn("Optional Three.js preview unavailable",error);}
