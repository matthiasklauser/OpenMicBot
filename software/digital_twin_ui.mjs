import {createTwin} from "./digital_twin_renderer.mjs";
const canvas=document.getElementById("twin-canvas"),fallback=document.getElementById("canvas");
const inspectorPanel=document.getElementById("inspector")||canvas.parentElement;
try{
 const THREE=await import("./vendor/three.module.min.js");
 const twin=createTwin(THREE,canvas,window.OMBStudioMaterialsV09);
 window.OMBGrillePoint=twin.grillePoint;
 window.OMBTwinHide=()=>{cameraPanel.hidden=reset.hidden=inspector.hidden=dimensionLabel.hidden=true;canvas.hidden=true;fallback.hidden=false;document.querySelector("[data-twin-envelopes]")?.setAttribute("hidden","");document.querySelector("[data-twin-focus]")?.setAttribute("hidden","");document.querySelector("[data-twin-cutaway]")?.setAttribute("hidden","");};
 window.OMBTwinRender=(config,boxes,view)=>{
  try{
   canvas.hidden=false;fallback.hidden=true;
   twin.render(window.OMBDigitalTwinV09.build(config,boxes,view),config.enclosure,view);
  }catch(error){window.OMBTwinHide();console.warn("WebGL preview unavailable",error);}
 };
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();window.OMBTwinHide();delete window.OMBTwinRender;});
 let last=null,active=null,requestedClose=false;
 const focus=document.createElement("select");focus.setAttribute("aria-label","Camera focus");focus.hidden=true;focus.dataset.twinFocus="";inspectorPanel.append(focus);const cutaway=document.createElement("label");cutaway.hidden=true;cutaway.dataset.twinCutaway="";const toggle=document.createElement("input");toggle.type="checkbox";cutaway.append(toggle,document.createTextNode(" Cutaway – expose internal mechanism"));inspectorPanel.append(cutaway);toggle.addEventListener("change",()=>redraw());const envelopes=document.createElement("label");envelopes.hidden=true;envelopes.dataset.twinEnvelopes="";const envelopeToggle=document.createElement("input");envelopeToggle.type="checkbox";envelopes.append(envelopeToggle,document.createTextNode(" Show sampled motion envelopes"));inspectorPanel.append(envelopes);envelopeToggle.onchange=()=>redraw();
 document.getElementById("close-up")?.addEventListener("click",()=>{focus.value="";redraw();});
 document.getElementById("whole")?.addEventListener("click",()=>reset.click());
 focus.addEventListener("change",()=>{if(last)redraw();});
 const inspector=document.createElement("p");inspector.hidden=true;inspector.setAttribute("role","status");inspectorPanel.append(inspector);
 const dimensionLabel=document.createElement("label"),dimensionToggle=document.createElement("input");dimensionToggle.type="checkbox";dimensionLabel.hidden=true;dimensionLabel.append(dimensionToggle,document.createTextNode(" Show selected component dimension guides"));inspectorPanel.append(dimensionLabel);dimensionToggle.onchange=()=>redraw();
 const redraw=()=>{if(last&&window.OMBTwinRender&&!canvas.hidden)window.OMBTwinRender(last[0],last[1],{...last[2],closeUp:requestedClose});};
 const defaults={yaw:43,pitch:16,zoom:1,panX:0,panY:0};
 const camera={...defaults},fields=new Map();
 const cameraPanel=document.createElement("details");
 cameraPanel.hidden=true;
 const summary=document.createElement("summary");
 summary.textContent=document.documentElement.lang==="sv"?"Kamera i studiovyn":"Studio and product camera";
 const grid=document.createElement("div");
 grid.className="field-grid";
 const feedback=document.createElement("p");
 feedback.setAttribute("role","status");
 const ringLabel=document.createElement("label"),ringToggle=document.createElement("input");
 ringToggle.type="checkbox";
 ringToggle.checked=true;
 ringToggle.onchange=()=>redraw();
 ringLabel.append(ringToggle,document.createTextNode(" Show selected speaker ring"));
 cameraPanel.append(summary,grid,feedback,ringLabel);
 canvas.after(cameraPanel);
 function syncCamera(){
  for(const [key,input] of fields){
   if(document.activeElement!==input)input.value=String(camera[key]);
  }
 }
 for(const [key,label,min,max] of [
  ["yaw","Yaw (degrees)",-180,180],["pitch","Pitch (degrees)",-80,80],
  ["zoom","Zoom factor",0.4,4],["panX","Horizontal offset (mm)",-450,450],
  ["panY","Vertical offset (mm)",-330,330]
 ]){
  const wrapper=document.createElement("label"),input=document.createElement("input");
  wrapper.textContent=label;
  Object.assign(input,{id:"twin-camera-"+key,autocomplete:"off",type:"number",required:true,min:String(min),max:String(max),step:"any"});
  wrapper.append(input);
  grid.append(wrapper);
  fields.set(key,input);
  function commit(){
   if(!input.validity.valid){
    feedback.textContent=label+": enter a value from "+min+" to "+max+". Previous value restored.";
    input.value=String(camera[key]);
    return;
   }
   feedback.textContent="";
   camera[key]=input.valueAsNumber;
   redraw();
  }
  input.onchange=commit;
  input.onkeydown=e=>{
   if(e.key==="Enter"){e.preventDefault();commit();}
   if(e.key==="Escape"){e.preventDefault();input.value=String(camera[key]);feedback.textContent="";}
  };
 }
 const storageKey="openmicbot.twin-camera.v1";
 const storageNote=document.createElement("p");
 storageNote.className="helper";
 storageNote.textContent="Camera angles, zoom and offsets are saved in this browser. Reset 3D camera clears them.";
 cameraPanel.append(storageNote);
 const normalNote=storageNote.textContent;
 try{
  const raw=localStorage.getItem(storageKey);
  if(raw!==null){
   const saved=JSON.parse(raw);
   const valid=saved && [...fields].every(([key,input])=>
    Number.isFinite(saved[key]) && saved[key]>=Number(input.min) && saved[key]<=Number(input.max));
   if(!valid)throw new Error("Invalid saved camera");
   for(const key of fields.keys())camera[key]=saved[key];
  }
 }catch{
  storageNote.textContent="Saved camera unavailable. Using defaults.";
 }
 let previous=JSON.stringify(camera),pending=false,timer;
 function flushCamera(){
  clearTimeout(timer);
  if(!pending)return;
  pending=false;
  try{
   if(previous===JSON.stringify(defaults))localStorage.removeItem(storageKey);
   else localStorage.setItem(storageKey,previous);
   storageNote.textContent=normalNote;
  }catch{
   storageNote.textContent="Camera changes could not be saved in this browser.";
  }
 }
 function scheduleCameraSave(){
  const current=JSON.stringify(camera);
  if(current===previous)return;
  previous=current;
  pending=true;
  clearTimeout(timer);
  timer=setTimeout(flushCamera,200);
 }
 window.addEventListener("pagehide",flushCamera);
 const render=window.OMBTwinRender;
 window.OMBTwinRender=(config,boxes,view)=>{
 if(Math.abs(camera.yaw)>180)camera.yaw=((camera.yaw+180)%360+360)%360-180;
 for(const key of Object.keys(camera))camera[key]=Number(camera[key].toFixed(6));
 scheduleCameraSave();
 Object.assign(view,camera);
 cameraPanel.hidden=reset.hidden=false;
 syncCamera();
 const selected=focus.value,api=window.OMBDigitalTwinV09;
 view.cutaway=toggle.checked;view.showEnvelopes=envelopeToggle.checked;envelopes.hidden=!view.motion;
 const model=api.build(config,boxes,view),targets=api.focusTargets(model,view.cutaway);
 let cableWarnings=[];try{cableWarnings=api.cableConflicts(boxes,view.cable,window.OMBCableProxyV09);}catch(error){console.warn("Cable conflict preview unavailable",error);}
 const conflicts=[...api.conflicts(boxes,view.warnings),...cableWarnings,...(view.componentPairs||[]),...(view.stopConflicts||[])];view.conflicts=conflicts;
 view.hideTargetRing=!ringToggle.checked;
 const speaker=targets.find(t=>t.id==="speaker-"+view.speakerTarget);
 const follow=speaker?[{id:"follow-speaker",label:"Follow selected speaker",center:speaker.center}]:[];
 const choices=[...follow,...targets.map(t=>({id:t.id,label:t.id==="xlr-visual"?(document.documentElement.lang==="sv"?"XLR-kontakt":"XLR connector"):t.id==="mic-holder"?(document.documentElement.lang==="sv"?"Mikrofonhållare":"Microphone clip"):t.id==="microphone-visual"?(document.documentElement.lang==="sv"?"Mikrofon":"Microphone"):/^speaker-\d+$/.test(t.id)?"Speaker "+(Number(t.id.slice(8))+1):t.id,center:t.center})),...conflicts.map(c=>({id:"conflict:"+c.id,label:"Possible conflict: "+c.id,center:c.center}))];
 const options=[new Option("Whole cabinet",""),...choices.map(c=>new Option(c.label,c.id))];if(focus.replaceChildren)focus.replaceChildren(...options);else{focus.textContent="";for(const option of options)focus.appendChild(option);}
 focus.value=selected;if(focus.selectedIndex<0)focus.value="";
 view.focus=choices.find(c=>c.id===focus.value)?.center||[0,0,0];
 requestedClose=!!view.closeUp;
 const inspectPart=["mic-holder","xlr-visual"].includes(focus.value);
 const inspectMic=["microphone-visual","mic-holder","xlr-visual"].includes(focus.value) && !view.cutaway;
 view.closeUp=inspectMic || (!!view.closeUp && !focus.value && !view.cutaway);
 if(view.closeUp){
  // In a focused rear orbit the cabinet would obscure the marked face.
  if(inspectMic&&view.micProfile?.address==="side"&&Math.cos(view.yaw*Math.PI/180)<0){
   view.cutaway=true;
   view.aimEnd=null;
  }
  if(!inspectMic)view.focus=speaker?.center||view.capsule;
  else if(focus.value==="microphone-visual"){
   // Frame the body and its joint without moving the model or the aim plane.
   view.focus=view.focus.slice();
   view.focus[1]-=view.micProfile?.address==="side"?40:14;
  }
  if(inspectPart){
   view.focus=view.focus.slice();
   if(focus.value==="mic-holder"){
    const hinge=model.objects.find(o=>o.id==="mic-holder-hinge"&&o.mount==="MZA 421");
    if(hinge)view.focus=view.focus.map((n,i)=>n*.45+hinge.center[i]*.55);
    view.focus[1]-=hinge?7:18;
   }
   else{
    const end=model.objects.find(o=>o.outlet);
    if(end)view.focus=view.focus.map((n,i)=>n*.55+end.center[i]*.45);
   }
  }
  const span=Math.max(config.enclosure.width,config.enclosure.height,config.enclosure.depth);
  view.zoom=inspectPart?Math.min(span/44,camera.zoom*span/72):inspectMic?Math.min(span/82,camera.zoom*span/128):Math.min(8,camera.zoom*Math.max(1.6,span/240));
 }
 const item=model.objects.find(o=>o.id===(focus.value==="follow-speaker"?speaker?.id:focus.value)),conflict=conflicts.find(c=>"conflict:"+c.id===focus.value);
 const itemLabel=item&&/^speaker-\d+$/.test(item.id)?"Speaker "+(Number(item.id.slice(8))+1):item?.id;
 inspector.textContent=item?itemLabel+" | "+item.type+" | center "+item.center.map(n=>n.toFixed(1)).join(", ")+" mm"+(item.size?" | dimensions "+item.size.map(n=>n.toFixed(1)).join(" × ")+" mm":"")+(item.holes?" | "+item.holes.length+" holes":""):conflict?api.conflictDescription(conflict):"Select a component to inspect its reference dimensions.";
 view.dimensionTarget=dimensionToggle.checked&&item?.size?item.id:null;view.selectedConflict=conflict?.id||null;dimensionLabel.hidden=false;
 inspector.hidden=false;focus.hidden=false;cutaway.hidden=false;last=[config,boxes,view];render(config,boxes,view);
 };
 const reset=document.createElement("button");reset.type="button";reset.textContent=document.documentElement.lang==="sv"?"Återställ 3D-kameran":"Reset 3D camera";reset.dataset.twinCameraReset="";canvas.after(reset);reset.hidden=true;
 const originalRender=window.OMBTwinRender,originalHide=window.OMBTwinHide;
 window.OMBTwinRender=(...args)=>{originalRender(...args);reset.hidden=canvas.hidden;};
 window.OMBTwinHide=()=>{originalHide();reset.hidden=true;inspector.hidden=true;dimensionLabel.hidden=true;};
 reset.onclick=()=>{if(!last)return;Object.assign(camera,defaults);previous=JSON.stringify(camera);pending=true;flushCamera();feedback.textContent="";focus.value="";redraw();};
 canvas.tabIndex=0;canvas.setAttribute("aria-label","3D preview. Arrow keys rotate, plus and minus zoom, Home resets.");
 canvas.addEventListener("keydown",e=>{if(!last)return;const v=camera;switch(e.key){case "ArrowLeft":v.yaw-=5;break;case "ArrowRight":v.yaw+=5;break;case "ArrowUp":v.pitch=Math.min(80,v.pitch+5);break;case "ArrowDown":v.pitch=Math.max(-80,v.pitch-5);break;case "+":case "=":v.zoom=Math.min(4,v.zoom*1.1);break;case "-":v.zoom=Math.max(.4,v.zoom/1.1);break;case "Home":reset.click();e.preventDefault();return;default:return;}e.preventDefault();redraw();});
 canvas.style.touchAction="none";
 let queued=false;
 function requestCamera(){
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{queued=false;redraw();});
 }
 canvas.addEventListener("pointerdown",e=>{active=[e.pointerId,e.clientX,e.clientY,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!active||active[0]!==e.pointerId||!last)return;if(Math.hypot(e.clientX-active[3],e.clientY-active[4])<5)return;const v=camera;v.yaw=(v.yaw||0)+(e.clientX-active[1])*.4;v.pitch=Math.max(-80,Math.min(80,(v.pitch||0)+(e.clientY-active[2])*.4));active=[e.pointerId,e.clientX,e.clientY,active[3],active[4]];requestCamera();});
 canvas.addEventListener("pointerup",e=>{if(active&&Math.hypot(e.clientX-active[3],e.clientY-active[4])<5){let id=twin.pick(e.clientX,e.clientY);if(id?.startsWith("xlr-")||id==="xlr_elbow-visual")id="xlr-visual";if(id?.startsWith('mic-'))id=id.startsWith('mic-holder')?'mic-holder':'microphone-visual';if(id?.startsWith('speaker-rim-'))id=id.replace('speaker-rim-','speaker-');if(id?.startsWith('speaker-screw-'))id='speaker-'+id.split('-')[2];if(id&&Array.from(focus.options).some(o=>o.value===id)){focus.value=id;redraw();}}});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{active=null;});
 canvas.addEventListener("wheel",e=>{if(!last)return;e.preventDefault();camera.zoom=Math.max(.4,Math.min(4,(camera.zoom||1)*Math.exp(-e.deltaY*.001)));requestCamera();},{passive:false});
 document.getElementById("view").dispatchEvent(new Event("change"));
}catch(error){canvas.hidden=true;fallback.hidden=false;console.warn("Optional Three.js preview unavailable",error);}
