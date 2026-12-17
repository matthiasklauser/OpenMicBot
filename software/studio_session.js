"use strict";
/* Studio shortcuts never enqueue a controller command. */
window.createStudioSession=function({tr,snapshot,restore,locked,recall}){

 const $=id=>document.getElementById(id);
 const key="openmicbot.recent.v1",limit=20;
 let recent=[];
 function identity(s){return JSON.stringify([s.pose,s.target,s.mic,s.connector,s.config,s.capsuleOffset]);}
 function checked(s){
  const {scene}=OMBSceneProfileV09.normalize({
   schema:"openmicbot.scene.v0.9",units:"mm",verified:false,hardware_enabled:false,
   rig:s.config,pose:s.pose,microphone:s.mic,connector:s.connector,manual_capsule_offset_mm:s.capsuleOffset
  },OMBConfig);
  if(!scene.rig.speakers[Number(s.target)]||s.target==="")throw Error("Speaker");
  return {config:scene.rig,pose:scene.pose,mic:scene.microphone,connector:scene.connector,
   target:String(s.target),profile:Object.hasOwnProperty.call(OMBPresetProfiles,s.profile)?s.profile:"demo",
   capsuleOffset:scene.manual_capsule_offset_mm};
 }
 try{
  for(const entry of JSON.parse(localStorage.getItem(key)||"[]").slice(0,limit)){
   try{recent.push({state:checked(entry.state),time:Number(entry.time)});}catch{}
  }
 }catch{}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(recent));}
  catch{$("session-message").textContent=tr("History is only available in this tab.","Historiken finns bara i den här fliken.");}
 }
 function choose(state){
  if(locked())return;
  restore(checked(state));
  render();
 }
 function render(){
  const current=identity(snapshot());
  const list=$("recent-list");
  list.replaceChildren();
  const available=recent.filter(entry=>identity(entry.state)!==current);
  $("previous-pose").disabled=!available.length;
  $("previous-pose").onclick=()=>available.length&&choose(available[0].state);
  $("clear-recent").hidden=!recent.length;
  if(!available.length)list.textContent=tr("Move the mic to start a history.","Flytta mikrofonen för att starta historiken.");
  for(const {state,time} of available){
   const el=document.createElement("button"),p=state.pose;
   el.textContent=new Date(time).toLocaleTimeString()+" · "+state.mic+" · "+tr("Speaker ","Högtalare ")+(Number(state.target)+1);
   const detail=document.createElement("small");
   detail.textContent="X "+p.x+" · Y "+p.y+" · Z "+p.z+" mm · "+p.a+"°";
   el.append(detail);el.onclick=()=>choose(state);list.append(el);
  }
 }
 function remember(before){
  if(locked())return;
  let state;
  try{state=checked(before);}catch{return;}
  const id=identity(state);
  recent=[{state,time:Date.now()},...recent.filter(e=>identity(e.state)!==id)].slice(0,limit);
  persist();
  queueMicrotask(render);
 }
 $("clear-recent").onclick=()=>{
  if(locked()||!confirm(tr("Clear recent positions? Saved positions will stay.","Rensa historiken? Sparade positioner finns kvar.")))return;
  recent=[];persist();render();
 };
 function favorites(presets){
  const group=$("pinned");
  group.replaceChildren();
  for(const preset of presets){
   const button=document.createElement("button");
   button.textContent="★ "+preset.name;
   button.onclick=()=>{if(!locked())recall(preset);};
   group.append(button);
  }
  group.hidden=!presets.length;
 }
 function studio(enabled){
  if(!enabled && document.fullscreenElement)$("fullscreen").click();
  document.body.classList.toggle("studio-mode",enabled);
  $("studio-mode").setAttribute("aria-pressed",String(enabled));
  $("studio-mode").textContent=enabled?tr("Exit studio","Lämna studio"):tr("Studio mode","Studioläge");
  $("fullscreen").hidden=!enabled||!document.fullscreenEnabled;
  if(enabled)StudioWorkspace.highlight(-1);
 }
 $("studio-mode").onclick=()=>studio(!document.body.classList.contains("studio-mode"));
 $("fullscreen").onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{$("session-message").textContent=tr("Fullscreen unavailable.","Helskärm är inte tillgängligt.");}
 };
 document.addEventListener("fullscreenchange",()=>{
  $("fullscreen").textContent=document.fullscreenElement?tr("Exit fullscreen","Lämna helskärm"):tr("Fullscreen","Helskärm");
 });
 $("recent").ontoggle=render;
 $("tour-start").addEventListener("click",()=>studio(false));
 studio(false);
 return {remember,render,favorites};
};