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
 document.getElementById("view").dispatchEvent(new Event("change"));
}catch(error){canvas.hidden=true;fallback.hidden=false;console.warn("Optional Three.js preview unavailable",error);}
