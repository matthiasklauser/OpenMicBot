import {createTwin} from "./digital_twin_renderer.mjs";
const canvas=document.getElementById("twin-canvas"),fallback=document.getElementById("canvas");
try{
 const THREE=await import("./vendor/three.module.min.js");
 const twin=createTwin(THREE,canvas,window.OMBStudioMaterialsV09);
 window.OMBTwinHide=()=>{canvas.hidden=true;fallback.hidden=false;document.querySelector("[data-twin-envelopes]")?.setAttribute("hidden","");document.querySelector("[data-twin-focus]")?.setAttribute("hidden","");document.querySelector("[data-twin-cutaway]")?.setAttribute("hidden","");};
 window.OMBTwinRender=(config,boxes,view)=>{
  try{
   canvas.hidden=false;fallback.hidden=true;
   twin.render(window.OMBDigitalTwinV09.build(config,boxes,view),config.enclosure,view);
  }catch(error){window.OMBTwinHide();console.warn("WebGL preview unavailable",error);}
 };
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();window.OMBTwinHide();delete window.OMBTwinRender;});
 let last=null,active=null;
 const focus=document.createElement("select");focus.setAttribute("aria-label","Camera focus");focus.hidden=true;focus.dataset.twinFocus="";canvas.before(focus);const cutaway=document.createElement("label");cutaway.hidden=true;cutaway.dataset.twinCutaway="";const toggle=document.createElement("input");toggle.type="checkbox";cutaway.append(toggle,document.createTextNode(" Cutaway – expose internal mechanism"));canvas.before(cutaway);toggle.addEventListener("change",()=>redraw());const envelopes=document.createElement("label");envelopes.hidden=true;envelopes.dataset.twinEnvelopes="";const envelopeToggle=document.createElement("input");envelopeToggle.type="checkbox";envelopes.append(envelopeToggle,document.createTextNode(" Show sampled motion envelopes"));canvas.before(envelopes);envelopeToggle.onchange=()=>redraw();
 focus.addEventListener("change",()=>{if(last)redraw();});
 const inspector=document.createElement("p");inspector.hidden=true;inspector.setAttribute("role","status");canvas.before(inspector);
 const dimensionLabel=document.createElement("label"),dimensionToggle=document.createElement("input");dimensionToggle.type="checkbox";dimensionLabel.hidden=true;dimensionLabel.append(dimensionToggle,document.createTextNode(" Show selected component dimension guides"));canvas.before(dimensionLabel);dimensionToggle.onchange=()=>redraw();
 const redraw=()=>{if(last&&window.OMBTwinRender)window.OMBTwinRender(...last);};
 const render=window.OMBTwinRender;
 window.OMBTwinRender=(config,boxes,view)=>{
 const selected=focus.value,api=window.OMBDigitalTwinV09;
 view.cutaway=toggle.checked;view.showEnvelopes=envelopeToggle.checked;envelopes.hidden=!view.motion;
 const model=api.build(config,boxes,view),targets=api.focusTargets(model,view.cutaway);
 let cableWarnings=[];try{cableWarnings=api.cableConflicts(boxes,view.cable,window.OMBCableProxyV09);}catch(error){console.warn("Cable conflict preview unavailable",error);}
 const conflicts=[...api.conflicts(boxes,view.warnings),...cableWarnings,...(view.componentPairs||[]),...(view.stopConflicts||[])];view.conflicts=conflicts;
 const choices=[...targets.map(t=>({id:t.id,label:t.id,center:t.center})),...conflicts.map(c=>({id:"conflict:"+c.id,label:"Possible conflict: "+c.id,center:c.center}))];
 const options=[new Option("Whole cabinet",""),...choices.map(c=>new Option(c.label,c.id))];if(focus.replaceChildren)focus.replaceChildren(...options);else{focus.textContent="";for(const option of options)focus.appendChild(option);}
 focus.value=selected;if(focus.selectedIndex<0)focus.value="";
 view.focus=choices.find(c=>c.id===focus.value)?.center||[0,0,0];
 const item=model.objects.find(o=>o.id===focus.value),conflict=conflicts.find(c=>"conflict:"+c.id===focus.value);
 inspector.textContent=item?item.id+" | "+item.type+" | center "+item.center.map(n=>n.toFixed(1)).join(", ")+" mm"+(item.size?" | dimensions "+item.size.map(n=>n.toFixed(1)).join(" × ")+" mm":"")+(item.holes?" | "+item.holes.length+" holes":""):conflict?"Possible overlap: "+conflict.id:"Select a component to inspect its reference dimensions.";
 view.dimensionTarget=dimensionToggle.checked&&item?.size?item.id:null;view.selectedConflict=conflict?.id||null;dimensionLabel.hidden=false;
 inspector.hidden=false;focus.hidden=false;cutaway.hidden=false;last=[config,boxes,view];render(config,boxes,view);
 };
 const reset=document.createElement("button");reset.type="button";reset.textContent="Reset 3D camera";reset.dataset.twinCameraReset="";canvas.before(reset);reset.hidden=true;
 const originalRender=window.OMBTwinRender,originalHide=window.OMBTwinHide;
 window.OMBTwinRender=(...args)=>{originalRender(...args);reset.hidden=canvas.hidden;};
 window.OMBTwinHide=()=>{originalHide();reset.hidden=true;inspector.hidden=true;dimensionLabel.hidden=true;};
 reset.onclick=()=>{if(!last)return;Object.assign(last[2],{yaw:35,pitch:20,zoom:1,panX:0,panY:0});focus.value="";redraw();};
 canvas.tabIndex=0;canvas.setAttribute("aria-label","3D preview. Arrow keys rotate, plus and minus zoom, Home resets.");
 canvas.addEventListener("keydown",e=>{if(!last)return;const v=last[2];switch(e.key){case "ArrowLeft":v.yaw-=5;break;case "ArrowRight":v.yaw+=5;break;case "ArrowUp":v.pitch=Math.min(80,v.pitch+5);break;case "ArrowDown":v.pitch=Math.max(-80,v.pitch-5);break;case "+":case "=":v.zoom=Math.min(4,v.zoom*1.1);break;case "-":v.zoom=Math.max(.4,v.zoom/1.1);break;case "Home":reset.click();e.preventDefault();return;default:return;}e.preventDefault();redraw();});
 canvas.style.touchAction="none";
 canvas.addEventListener("pointerdown",e=>{active=[e.pointerId,e.clientX,e.clientY,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!active||active[0]!==e.pointerId||!last)return;if(Math.hypot(e.clientX-active[3],e.clientY-active[4])<5)return;const v=last[2];v.yaw=(v.yaw||0)+(e.clientX-active[1])*.4;v.pitch=Math.max(-80,Math.min(80,(v.pitch||0)+(e.clientY-active[2])*.4));active=[e.pointerId,e.clientX,e.clientY,active[3],active[4]];redraw();});
 canvas.addEventListener("pointerup",e=>{if(active&&Math.hypot(e.clientX-active[3],e.clientY-active[4])<5){let id=twin.pick(e.clientX,e.clientY);if(id?.startsWith('speaker-rim-'))id=id.replace('speaker-rim-','speaker-');if(id?.startsWith('speaker-screw-'))id='speaker-'+id.split('-')[2];if(id&&Array.from(focus.options).some(o=>o.value===id)){focus.value=id;redraw();}}});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{active=null;});
 canvas.addEventListener("wheel",e=>{if(!last)return;e.preventDefault();last[2].zoom=Math.max(.4,Math.min(4,(last[2].zoom||1)*Math.exp(-e.deltaY*.001)));redraw();},{passive:false});
 document.getElementById("view").dispatchEvent(new Event("change"));
}catch(error){canvas.hidden=true;fallback.hidden=false;console.warn("Optional Three.js preview unavailable",error);}
