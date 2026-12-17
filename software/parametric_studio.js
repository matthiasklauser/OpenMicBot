/* OpenMicBot Parametric Rig Studio: independent offline profile editor. */
(function(){"use strict";
const $=id=>document.getElementById(id);
const workspace=window.StudioWorkspace,{tr}=workspace;
const clone=OMBConfig.clone;
const keys=["x","y","z","a"],poseDefault={x:0,y:0,z:60,a:0};
function sceneForCurrent(){return {schema:"openmicbot.scene.v0.9",units:"mm",
 hardware_enabled:false,verified:false,rig:clone(config),
 microphone:$("mic").value,connector:$("connector").value,
 manual_capsule_offset_mm:clone(capsuleOffset)};}
let config=clone(OMBPresetProfiles.vertical_2x12),pose={...poseDefault},start=null,suggestion=null,capsuleOffset=[0,0,0];
const editHistory=new OMBEditHistoryV09.History(60);
let lastTarget="",lastProfile="";
let lastMic=$("mic").value,lastConnector=$("connector").value;
function snapshot(){return {config:clone(config),pose:clone(pose),capsuleOffset:clone(capsuleOffset),
 mic:$("mic").value,connector:$("connector").value,profile:$("profile").value,
 target:$("target").value};}
function updateHistoryButtons(){$("undo").disabled=!editHistory.canUndo();$("redo").disabled=!editHistory.canRedo();}
let studioSession;
function checkpoint(previous){
 const state=previous||snapshot();
 editHistory.record(state);
 studioSession?.remember(state);
 updateHistoryButtons();
}
function applyHistoryState(state){
 if(recordingLocked)return;
 config=clone(state.config);pose=clone(state.pose);capsuleOffset=clone(state.capsuleOffset);
 $("mic").value=state.mic;$("connector").value=state.connector;
 lastMic=state.mic;lastConnector=state.connector;
 if(state.profile)lastProfile=$("profile").value=state.profile;
 start=null;suggestion=null;$("sweep").disabled=true;$("apply").disabled=true;
 renderControls();if(state.target!==undefined)$("target").value=state.target;
 syncSpeakerTarget();
 draw();updateHistoryButtons();studioSession?.render();
}
const keysEnclosure=["width","height","depth","margin"];
const keysStructure=["profile","side_inset","top_inset","gantry_z","bridge_depth","carriage_width","carriage_height","stage_width","stage_height","stage_length","cassette_width","cassette_height","cassette_depth"];
const byName={width:"Inner width",height:"Inner height",depth:"Grille to back wall",margin:"Clearance margin",
 profile:"Extrusion profile",side_inset:"Side inset",top_inset:"Top/bottom inset",gantry_z:"Portal from grille",
 bridge_depth:"Moving bridge depth",carriage_width:"X carriage width",carriage_height:"X carriage height",
 stage_width:"Z stage width",stage_height:"Z stage height",stage_length:"Z stage length",
 cassette_width:"Pivot cassette width",cassette_height:"Pivot cassette height",cassette_depth:"Pivot cassette depth",
 x:"X horizontal",y:"Y vertical",z:"Z depth",a:"A yaw"};
function finiteValue(text){if(text.trim()==="")throw Error("Enter a number in this field.");const n=Number(text);if(!Number.isFinite(n))throw Error("Please enter a finite number.");return n}
function field(name,value,fn,step=1){const l=document.createElement("label");const caption=document.createElement("span");caption.textContent=tr(byName[name]||name,({width:"Bredd",height:"Höjd",depth:"Djup",margin:"Marginal",diameter:"Diameter",x:"X i sidled",y:"Y i höjdled"})[name]||byName[name]||name)+" ";l.append(caption);const n=document.createElement("input");n.type="number";n.step=step;n.value=value;n.setAttribute("inputmode","decimal");n.onchange=()=>{try{const next=finiteValue(n.value);checkpoint();fn(next);suggestion=null;$("apply").disabled=true;draw()}catch(err){$("result").textContent=err.message}};l.append(n);return l}
function fillSection(id,obj,names){const el=$(id);el.replaceChildren();for(const key of names)el.append(field(key,obj[key],v=>obj[key]=v))}
function renderSpeakers(){
 const el=$("speakers");el.replaceChildren();
 config.speakers.forEach((s,i)=>{const div=document.createElement("div");div.className="speaker";const heading=document.createElement("span");heading.textContent=tr("Speaker ","Högtalare ")+(i+1)+" ";const remove=document.createElement("button");remove.textContent=tr("Remove","Ta bort");remove.type="button";remove.setAttribute("aria-label","Remove speaker "+(i+1));remove.disabled=config.speakers.length<=1;remove.onclick=()=>{if(config.speakers.length<=1)return;checkpoint();config.speakers.splice(i,1);start=null;$("sweep").disabled=true;renderControls();draw()};div.append(heading,remove);const grid=document.createElement("div");grid.className="field-grid";
 for(const key of ["x","y","diameter"])grid.append(field(key,s[key],v=>{s[key]=v;renderTargets()},1));div.append(grid);el.append(div)});
}
function renderTravel(){
 const el=$("travel");el.replaceChildren();
 for(const a of keys){const row=document.createElement("div");row.className="row";const n=document.createElement("strong");n.textContent=a.toUpperCase()+" ";row.append(n);
 for(let i=0;i<2;i++)row.append(field(i?"Max":"Min",config.travel[a][i],v=>{config.travel[a][i]=v},1));el.append(row)}
}
function renderCapsuleOffset(){
 const el=$("manualOffset");el.replaceChildren();
 for(const [i,a] of ["X","Y","Z"].entries())
  el.append(field("Capsule "+a+" offset",capsuleOffset[i],value=>{
   capsuleOffset[i]=value;start=null;$("sweep").disabled=true;
  },.1));
}
let recordingLocked=false;
let closeUp=true, aimGeometry=null, drag=null;
function setFraming(close){
 closeUp=close;
 $("frame-note").hidden=!close;
 $("close-up").setAttribute("aria-pressed",String(close));
 $("whole").setAttribute("aria-pressed",String(!close));
 if(!["studio","product","aim"].includes($("view").value))$("view").value="studio";
 draw();
}
$("close-up").onclick=()=>setFraming(true);
$("whole").onclick=()=>setFraming(false);

function syncPose(){
 for(const axis of keys){
  const input=$("pose-"+axis);
  input.value=pose[axis];
  input.removeAttribute("aria-invalid");
 }
 validatePose();
}
function validatePose(){
 let valid=true;
 for(const axis of keys){
  const field=$("pose-"+axis);
  const bad=!Number.isFinite(field.valueAsNumber)||(axis==="z"&&field.valueAsNumber<0);
  field.setAttribute("aria-invalid",String(bad));
  if(bad)valid=false;
 }
 $("input-error").textContent=valid?"":tr("Enter a number. Distance cannot be negative. Escape restores the value.","Ange ett tal. Avståndet får inte vara negativt. Esc återställer värdet.");
 const outside=keys.some(axis=>{
  const [min,max]=config.travel[axis];
  const value=$("pose-"+axis).valueAsNumber;
  return value<min||value>max;
 });
 if(valid&&outside)$("input-error").textContent=tr("Outside the configured range. Adjust the position before saving.","Utanför räckvidden. Flytta mikrofonen innan du sparar.");
 $("restore-range").hidden=!outside||!valid;
 $("quick-save").disabled=$("position-save").disabled=!valid||outside;
 return valid;
}
function changePose(next,record=true){
 if(recordingLocked)return;
 if(!Object.keys(next).every(k=>Number.isFinite(next[k])))return;
 if(record && Object.keys(next).some(k=>pose[k]!==next[k]))checkpoint();
 Object.assign(pose,next);
 syncPose();
 draw();
}
$("restore-range").onclick=()=>changePose(Object.fromEntries(keys.map(k=>[k,bounded(k,pose[k])])));
function stepFor(axis){
 const step=Number($("precision").value);
 return axis==="a" && step===10?5:step;
}
const rounded=n=>Math.round(n*1000000)/1000000;
const bounded=(axis,v)=>{
 const [lo,hi]=config.travel[axis];
 return Math.max(axis==="z"?0:-Infinity,Math.min(hi,Math.max(lo,v)));
};
function nudge(axis,direction){
 let next=rounded(pose[axis]+direction*stepFor(axis));
 if(axis==="z"||axis==="a")next=bounded(axis,next);
 changePose({[axis]:next});
}
for(const button of $("arrows").children){
 const [axis,sign]=button.dataset.move;
 button.onclick=()=>nudge(axis,sign==="+"?1:-1);
}
const distance=$("slide-z");
let sliderStart=null;
distance.oninput=()=>{
 if(!sliderStart)sliderStart=snapshot();
 const unit=stepFor("z");
 changePose({z:rounded(bounded("z",Math.round(distance.valueAsNumber/unit)*unit))},false);
};
distance.onchange=()=>{
 if(sliderStart && sliderStart.pose.z!==pose.z)checkpoint(sliderStart);
 sliderStart=null;
};
distance.onkeydown=e=>{
 if(!e.key.startsWith("Arrow"))return;
 e.preventDefault();
 const sign=["ArrowRight","ArrowUp"].includes(e.key)?1:-1;
 changePose({z:rounded(bounded("z",pose.z+sign*stepFor("z")))});
};
for(const button of $("angles").children)button.onclick=()=>changePose({a:Number(button.dataset.angle)});
const silhouettes=[
 "M1 6h8v8H1z M10 6l5 2h15v4H15l-5 2z",
 "M1 5l4-3h10l10 4v8l-10 4H5l-4-3z M26 7h5v6h-5z",
 "M5 2h18v12H5z M11 15h6v5h-6z"
];
for(const option of $("mic").options){
 const button=document.createElement("button");
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 20"><path d="'+silhouettes[option.index]+'"/></svg>';
 button.append(option.value);
 button.onclick=()=>{
  if($("mic").value===option.value)return;
  $("mic").value=option.value;
  $("mic").dispatchEvent(new Event("change"));
 };
 $("mic-picks").append(button);
}
function cabinetPicker(){
 const box=$("cab-map"),{width,height}=config.enclosure;
 box.replaceChildren();
 const scale=95/Math.max(width,height,1);
 const small=config.speakers.some(s=>s.diameter*scale<39);
 document.querySelector(".gear").classList.toggle("use-list",small);
 config.speakers.forEach((s,i)=>{
  const button=document.createElement("button");
  button.textContent=i+1;
  button.setAttribute("aria-label",tr("Choose ","Välj ")+speakerName(i));
  button.style.left=48+s.x*scale+"px";
  button.style.top=48-s.y*scale+"px";
  button.style.width=button.style.height=Math.max(12,Math.min(56,s.diameter*scale))+"px";
  button.onclick=()=>{
   if($("target").value===String(i))return;
   $("target").value=String(i);
   $("target").dispatchEvent(new Event("change"));
  };
  box.append(button);
 });
}
function aimAt(dx,dy,record=true){
 const g=aimGeometry;
 if(!g||g.hit===null)return;
 changePose({x:Math.round((pose.x+dx-g.dx)*1000)/1000,
             y:Math.round((pose.y+dy-g.dy)*1000)/1000},record);
}
function shortcut(button){
 const g=aimGeometry;
 const x=rounded(pose.x+g.radius*Number(button.dataset.radius)-g.dx);
 const y=rounded(pose.y-g.dy);
 return {x,y,reachable:x===bounded("x",x)&&y===bounded("y",y)};
}
for(const button of $("aim-points").children){
 button.onclick=()=>{
  if(!aimGeometry||aimGeometry.hit===null)return;
  const {x,y,reachable}=shortcut(button);
  if(!reachable&&!confirm(tr("This point is outside the configured range. Preview the nearest reachable point instead?","Mikrofonen når inte dit. Visa närmaste möjliga punkt?")))return;
  changePose({x:bounded("x",x),y:bounded("y",y)});
 };
}
for(const [i,id] of ["cap-percent","cone-percent","edge-percent"].entries()){
 const input=$(id),button=$("aim-points").children[i+1];
 input.onchange=()=>{
  if(!input.value||!input.validity.valid){
   input.value=Math.round(Number(button.dataset.radius)*100);
   $("shortcut-status").textContent="Enter a whole number from 0 to 100. Previous value restored.";
   return;
  }
  button.dataset.radius=String(input.valueAsNumber/100);
  $("shortcut-status").textContent=button.textContent+" updated for this tab.";
  draw();
 };
}
const map=$("aim-map");
$("snap").onchange=()=>draw();
function point(e){
 const r=map.getBoundingClientRect();
 return [(workspace.mode==="top"?180:0)+(e.clientX-r.left)*(map.width/2)/r.width,(e.clientY-r.top)*180/r.height];
}
function moveMic(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=point(e);
 if(drag.front){
  let dx=(Math.min(175,Math.max(5,x))-90)/drag.scale;
  let dy=(96-Math.min(173,Math.max(23,y)))/drag.scale;
  if($("snap").checked){
   const radius=Math.hypot(dx,dy);
   const rings=Array.from($("aim-points").children,b=>drag.radius*Number(b.dataset.radius));
   const nearest=rings.sort((a,b)=>Math.abs(a-radius)-Math.abs(b-radius))[0];
   if(radius && Math.abs(nearest-radius)*drag.scale<6){
    dx*=nearest/radius;dy*=nearest/radius;
   }
  }
  aimAt(dx,dy,false);
 }else if(drag.angle){
  if(Math.hypot(x-drag.x,y-drag.y)<2 && drag.grabbed)return;
  const angle=Math.atan2(x-270,y-drag.cy)*180/Math.PI;
  const step=stepFor("a");
  changePose({a:rounded(bounded("a",Math.round(angle/step)*step))},false);
 }else{
  const step=stepFor("z");
  if(Math.abs(y-drag.y)<1)return;
  const distance=drag.before.pose.z+(y-drag.y)/drag.depthScale;
  changePose({z:rounded(bounded("z",Math.round(distance/step)*step))},false);
 }
}
map.onkeydown=e=>{
 const move={ArrowLeft:["x",-1],ArrowRight:["x",1],ArrowUp:["y",1],ArrowDown:["y",-1]}[e.key];
 if(move){e.preventDefault();nudge(...move);}
};
map.ondblclick=e=>{if(point(e)[0]>=180)changePose({a:0});};
map.onpointerdown=e=>{
 if(drag||!aimGeometry||e.button!==0)return;
 const [x,y]=point(e),front=x<180;
 if(front&&aimGeometry.hit===null)return;
 const angle=!front && Math.hypot(x-270,y-aimGeometry.cy)>21 && y>=aimGeometry.cy-4;
 const rad=pose.a*Math.PI/180;
 const grabbed=Math.hypot(x-270-53*Math.sin(rad),y-aimGeometry.cy-53*Math.cos(rad))<10;
 drag={...aimGeometry,id:e.pointerId,front,angle,grabbed,x,y,before:snapshot()};
 map.setPointerCapture(e.pointerId);
 moveMic(e);
};
map.onpointermove=moveMic;
map.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 moveMic(e);
 if(keys.some(k=>drag.before.pose[k]!==pose[k]))checkpoint(drag.before);
 drag=null;draw();
};
map.onpointercancel=map.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId){changePose(drag.before.pose,false);drag=null;}
};
// Both renderers intersect pointer coordinates with the same grille plane.
let projectGrille=null;
const pickAim=$("pick-aim");
pickAim.onclick=()=>{
 const enabled=pickAim.getAttribute("aria-pressed")!=="true";
 pickAim.setAttribute("aria-pressed",String(enabled));
 for(const canvas of [$("canvas"),$("twin-canvas")]){
  canvas.style.cursor=enabled?"crosshair":"";
  if(canvas.id==="canvas")canvas.style.touchAction=enabled?"none":"auto";
 }
};
for(const surface of [$("canvas"),$("twin-canvas")]){
 let startPose=null;
 function place(e){
  const point=surface.id==="canvas"?projectGrille(e):window.OMBGrillePoint?.(e.clientX,e.clientY);
  const sp=config.speakers[Number(lastTarget)];
  if(!sp||!point||!aimGeometry)return;
  aimAt(point[0]-sp.x,point[1]-sp.y,false);
 }
 for(const type of ["pointerdown","pointermove","pointerup","pointercancel","lostpointercapture"]){
  surface.addEventListener(type,e=>{
   if(recordingLocked||pickAim.getAttribute("aria-pressed")!=="true"){startPose=null;return;}
   e.stopImmediatePropagation();
   if(type==="pointerdown"&&e.button===0&&!startPose){
    startPose={id:e.pointerId,state:snapshot()};
    surface.setPointerCapture(e.pointerId);
   }
   if(e.pointerId!==startPose?.id)return;
   if(type==="pointerdown"||type==="pointermove"){place(e);return;}
   if(type==="pointerup"){
    place(e);
    if(keys.some(k=>startPose.state.pose[k]!==pose[k]))checkpoint(startPose.state);
   }else changePose(startPose.state.pose,false);
   startPose=null;
  },true);
 }
}
function syncControlValues(){
 validatePose();
 const [lo,hi]=config.travel.z;
 distance.min=Math.max(0,lo);distance.max=hi;distance.value=pose.z;
 distance.setAttribute("aria-valuetext",distance.value+" mm");
 for(const button of $("angles").children)button.setAttribute("aria-pressed",String(Number(button.dataset.angle)===pose.a));
 for(const button of $("mic-picks").children)button.setAttribute("aria-pressed",String(button.textContent===$("mic").value));
 for(const [i,button] of Array.from($("cab-map").children).entries())button.setAttribute("aria-pressed",String(String(i)===lastTarget));
}
function renderPose(){
 const el=$("pose");el.replaceChildren();
 const labels={x:"X · mm",y:"Y · mm",z:"Z · mm",a:tr("Angle · °","Vinkel · °")};
 for(const axis of keys){
  const row=document.createElement("label");
  row.append(labels[axis]);
  const input=document.createElement("input");
  input.type="number";input.value=pose[axis];input.step="any";
  input.id="pose-"+axis;
  input.setAttribute("aria-describedby","input-error");
  let before=null;
  input.oninput=()=>{
   if(!validatePose())return;
   if(!before)before=snapshot();
   pose[axis]=input.valueAsNumber;
   draw();
  };
  function commit(){
   if(before && before.pose[axis]!==pose[axis])checkpoint(before);
   before=null;
  }
  input.onblur=commit;
  input.onkeydown=e=>{
   if(e.key==="Escape"){
    if(before)pose[axis]=before.pose[axis];
    before=null;input.value=pose[axis];validatePose();draw();
   }
   if(e.key==="Enter"){commit();input.select();}
   if(["ArrowDown","ArrowUp"].includes(e.key)){
    e.preventDefault();commit();nudge(axis,e.key==="ArrowUp"?1:-1);
   }
  };
  row.append(input);el.append(row);
 }
 validatePose();
}
// The nominal pickup axis is local -Z rotated about +Y. Project onto z=0.
function drawAim([x,y,z]){
 const a=pose.a*Math.PI/180, sin=Math.sin(a),cos=Math.cos(a);
 const speaker=lastTarget===""?null:config.speakers[Number(lastTarget)];
 const hit=cos>1e-8 && z>=0 ? x-z*sin/cos : null;
 syncControlValues();
 aimGeometry=null;
 const depthScale=65/Math.max(1,config.travel.z[1],z);
 for(const button of $("aim-points").children)button.disabled=!speaker||hit===null;
 const two=workspace.mode==="both";
 const width=two?720:360;
 if(map.width!==width)map.width=width;
 const ctx=map.getContext("2d");
 ctx.save();
 ctx.scale(2,2);
 ctx.clearRect(0,0,360,180);
 if(workspace.mode==="top")ctx.translate(-180,0);
 ctx.font="bold 12px system-ui";ctx.textAlign="center";
 ctx.fillStyle="#e1edf2";
 ctx.fillText(recordingLocked?tr("Front","Framifrån"):tr("Drag to aim","Dra för att sikta"),90,17);ctx.fillText(recordingLocked?tr("Top","Uppifrån"):tr("Rotate the handle","Vrid handtaget"),270,17);
 const mint="#83efce",copper="#ffba80";
 function line(x1,y1,x2,y2,color,width=1){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 }
 const fmt=v=>String(Math.round(v*10)/10);
 let message="Select a speaker to see the aim point.";
 if(speaker){
  const dx=hit===null?0:hit-speaker.x,dy=y-speaker.y;
  const radius=speaker.diameter/2;
  const scale=drag?.front?drag.scale:65/Math.max(radius,Math.abs(dx),Math.abs(dy),1);
  aimGeometry={dx,dy,radius,scale,depthScale,hit};
  for(const button of $("aim-points").children){
   const limited=hit!==null&&!shortcut(button).reachable;
   button.classList.toggle("limited",limited);
   button.title=limited?"Outside range. Select for the nearest alternative.":"";
  }
  ctx.strokeStyle="#93b3c5";
  for(const r of [radius,radius*Number($("aim-points").children[1].dataset.radius)]){
   ctx.beginPath();ctx.arc(90,96,r*scale,0,2*Math.PI);ctx.stroke();
  }
  if($("snap").checked){
   ctx.save();ctx.setLineDash([3,3]);ctx.strokeStyle=mint;
   for(const button of Array.from($("aim-points").children).slice(2)){
    ctx.beginPath();ctx.arc(90,96,radius*scale*Number(button.dataset.radius),0,2*Math.PI);ctx.stroke();
   }
   ctx.restore();
  }
  line(83,96,97,96,"#93b3c5");line(90,89,90,103,"#93b3c5");
  if(hit!==null){
   const u=90+dx*scale,v=96-dy*scale;
   ctx.fillStyle=Math.hypot(dx,dy)>radius?copper:mint;
   ctx.beginPath();ctx.arc(u,v,5,0,2*Math.PI);ctx.fill();
   message=(Math.hypot(dx,dy)>radius?tr("Outside speaker","Utanför högtalaren"):tr("Aim from center","Från mitten"))+" · X "+fmt(dx)+" mm · Y "+fmt(dy)+" mm";
  }else message="No forward intersection with the grille.";
 }
 line(191,29,349,29,"#93b3c5",3);
 const cy=29+Math.max(0,z)*depthScale;
 if(aimGeometry)aimGeometry.cy=cy;
 ctx.strokeStyle="#7191a4";ctx.lineWidth=1.5;
 ctx.beginPath();ctx.arc(270,cy,53,Math.PI/6,5*Math.PI/6);ctx.stroke();
 for(let d=-60;d<=60;d+=15){
  const t=d*Math.PI/180,u=Math.sin(t),v=Math.cos(t);
  line(270+49*u,cy+49*v,270+56*u,cy+56*v,d===0?mint:"#93b3c5",2);
 }
 ctx.fillStyle="#e1edf2";ctx.fillText(fmt(z)+" mm",215,169);
 ctx.fillStyle=copper;ctx.fillText(fmt(pose.a)+"°",321,169);
 const reach=hit===null?32:Math.min(76,(cy-29)/cos);

 ctx.translate(270,cy);ctx.rotate(-a);
 line(0,50,0,4,"#afc1d0",10);
 ctx.fillStyle=copper;ctx.beginPath();ctx.arc(0,53,8,0,Math.PI*2);ctx.fill();
 line(0,7,0,0,copper,16);
 line(0,0,0,-reach,mint,2);
 if(reach>8){
  line(-5,7-reach,0,-reach,mint,2);line(5,7-reach,0,-reach,mint,2);
 }
 ctx.restore();
 $("aim-readout").textContent=message+" · "+fmt(z)+" mm · "+fmt(pose.a)+"°";
}
function syncSpeakerTarget(){
 lastTarget=$("target").value;
 const sp=lastTarget===""?null:config.speakers[Number(lastTarget)];
 $("target-center").disabled=!sp;
 $("speaker-caption").textContent=sp?speakerName(Number(lastTarget)):tr("Choose speaker","Välj högtalare");
 const hint=document.createElement("small");
 hint.textContent=tr("Tap a speaker to select it","Tryck på en högtalare för att välja");
 if(config.speakers.length>1)$("speaker-caption").append(hint);
 $("target-info").textContent=sp
  ? tr("Speaker ","Högtalare ")+(Number(lastTarget)+1)+tr(" center: X "," mittpunkt: X ")+sp.x+" mm, Y "+sp.y+tr(" mm. Preview only."," mm. Endast simulering.")
  : "Choose a speaker to center the virtual position.";
}
function renderTargets(){
 const t=$("target"),v=t.value;t.replaceChildren();
 config.speakers.forEach((s,i)=>{const op=document.createElement("option");op.value=String(i);op.textContent=speakerName(i);t.append(op)});
 if(config.speakers.length)t.value=v!==""&&Number(v)<config.speakers.length?v:"";
 syncSpeakerTarget();
}
function renderControls(){
 fillSection("enclosure",config.enclosure,keysEnclosure);
 fillSection("structure",config.structure,keysStructure);
 renderSpeakers();renderTravel();renderPose();renderTargets();renderCapsuleOffset();$("add").disabled=config.speakers.length>=16;
}
function resetProfile(key,record=true){if(record){const before=snapshot();before.profile=lastProfile;checkpoint(before);}lastProfile=$("profile").value=key;config=clone(OMBPresetProfiles[key]);capsuleOffset=[0,0,0];pose={...poseDefault};const sp=config.speakers[config.speakers.length-1];if(sp){pose.x=sp.x;pose.y=sp.y}pose.z=(config.travel.z[0]+config.travel.z[1])/2;start=null;suggestion=null;$("sweep").disabled=true;$("apply").disabled=true;renderControls();$("target").value=String(config.speakers.length-1);syncSpeakerTarget();draw()}
const camera={yaw:35,pitch:20,zoom:1,panX:0,panY:0};
function project(v,mode,scale,origin){const [x,y,z]=v;let u,w;
 if(mode==="front"){u=x;w=-y}
 else if(mode==="top"){u=x;w=z}
 else if(mode==="side"){u=z;w=-y}
 else if(mode==="orbit"){const a=camera.yaw*Math.PI/180,b=camera.pitch*Math.PI/180;u=x*Math.cos(a)+z*Math.sin(a);w=-y*Math.cos(b)+(-x*Math.sin(a)+z*Math.cos(a))*Math.sin(b);scale*=camera.zoom;origin=[origin[0]+camera.panX,origin[1]+camera.panY]}
 else{u=x+z*.55;w=-y+z*.20}
 return [origin[0]+u*scale,origin[1]+w*scale];
}
let cablePreview=null,routeCandidates=[];
$("route-suggest").onclick=()=>{
 try{
  const parse=id=>$(id).value.split(",").map(v=>v.trim()===""?NaN:Number(v));
  const cable={fixed_point:parse("route-fixed"),moving_point:parse("route-moving"),available_length:Number($("route-length").value),diameter:Number($("cable-diameter").value),min_bend_radius:Number($("cable-radius").value)};
  const origin=start&&start.profile===JSON.stringify(config)&&start.offset===JSON.stringify(capsuleOffset)&&start.mic===$("mic").value&&start.connector===$("connector").value?start.pose:pose;
  const r=OMBCableRouteV09.suggest(sceneForCurrent(),OMBGeometryContractV09,origin,pose,cable,OMBGeometryV09,OMBCableProxyV09,OMBCableAnchorV09,OMBCableDynamicV09);
  routeCandidates=r.candidates.filter(c=>c.report).map(c=>({...c,cable}));
  $("route-select").replaceChildren();
  for(const c of routeCandidates){const option=document.createElement("option");option.value=String(c.index);option.textContent="Route "+(c.index+1)+" · "+c.warning_samples+" warning samples · "+c.report.max_required_length_mm.toFixed(1)+" mm";$("route-select").append(option);}
  $("route-select").disabled=!r.best;
  if(!r.best)throw Error("No evaluable candidate");
  $("route-select").value=String(r.best.index);$("route-select").onchange();
 }catch(err){routeCandidates=[];$("route-select").disabled=true;$("route-status").textContent=err.message;}
};
$("route-select").onchange=()=>{
 const c=routeCandidates.find(c=>String(c.index)===$("route-select").value);if(!c)return;
 cablePreview={waypoints:c.waypoints,diameter:c.cable.diameter,radius:c.cable.min_bend_radius,availableLength:c.cable.available_length};
 $("route-status").textContent="Candidate "+(c.index+1)+": "+c.warning_samples+" warning samples; rerun after scene changes. Not motion approval.";
 draw();
};
$("cable-review").onclick=()=>{
 try{
 const points=$("cable-points").value.trim().split(/\r?\n/).map(line=>line.split(",").map(v=>v.trim()===""?NaN:Number(v)));
 const diameter=Number($("cable-diameter").value),radius=Number($("cable-radius").value);
 const e=config.enclosure;
 OMBCableProxyV09.evaluate(points,diameter,radius,{min:[-e.width/2+e.margin,-e.height/2+e.margin,e.margin],max:[e.width/2-e.margin,e.height/2-e.margin,e.depth-e.margin]});
 cablePreview={points,diameter,radius};draw();
 }catch(err){cablePreview=null;draw();$("cable-status").textContent="Cable review refused: "+err.message;}
};
$("cable-clear").onclick=()=>{cablePreview=null;draw();};
let lastPreviewKey="";
function draw(){
 setupSummary();
 const key=JSON.stringify([pose,lastTarget,$("mic").value,$("connector").value,config,capsuleOffset]);
 if(lastPreviewKey!==key){
  $("quick-feedback").textContent="";
  if($("position-status").dataset.recall){
   $("position-status").textContent="";
   delete $("position-status").dataset.recall;
  }
  lastPreviewKey=key;
 }
 refreshBomIfChanged();
 const canvas=$("canvas"),ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);
 const e=config.enclosure,s=config.structure,mode=$("view").value;
 const valid=OMBConfig.validate(config);const status=$("status");
 $("setup-error").textContent=valid.length?tr("Check the speaker sizes and cabinet dimensions. ","Kontrollera högtalarnas mått och lådans storlek. ")+valid[0]:"";
 $("use-equipment").disabled=!!valid.length;
 const layout=JSON.stringify([e.width,e.height,config.speakers]);
 if($("cab-map").dataset.layout!==layout){
  $("cab-map").dataset.layout=layout;
  cabinetPicker();
 }
 if(valid.length){$("position-save").disabled=$("quick-save").disabled=true;window.OMBTwinHide?.();aimGeometry=null;$("near-warning").textContent=valid[0];$("aim-map").getContext("2d").clearRect(0,0,720,270);$("aim-readout").textContent="Check cabinet settings.";status.className="error";status.textContent="Profile needs attention:\n"+valid.join("\n");$("save").disabled=true;return}$("save").disabled=false;
 const W=e.width/2,H=e.height/2,D=e.depth;
 const maxW=(mode==="side"?D:mode==="top"?e.width:mode==="front"?e.width:e.width+.55*D);
 const maxH=(mode==="top"?D:mode==="front"?e.height:mode==="side"?e.height:e.height+.2*D);
 const scale=Math.min(810/Math.max(1,maxW),550/Math.max(1,maxH));
 const origin=[450,mode==="top"?75:330];
 if(mode==="orbit"){const a=camera.yaw*Math.PI/180,b=camera.pitch*Math.PI/180;origin[0]-=D/2*Math.sin(a)*scale*camera.zoom;origin[1]-=D/2*Math.cos(a)*Math.sin(b)*scale*camera.zoom;}
 const visual=["studio","product","aim"].includes(mode);
 for(const button of document.querySelectorAll("[data-look]")){
  button.setAttribute("aria-pressed",String(button.dataset.look===(visual?mode:"orbit")));
 }
 $("frame-note").hidden=!visual||!closeUp;
 $("close-up").setAttribute("aria-pressed",String(visual&&closeUp));
 $("whole").setAttribute("aria-pressed",String(visual&&!closeUp));
 const focusSpeaker=config.speakers[Number(lastTarget)];
 const p=pt=>{
  if(visual && closeUp){
   const relative=pt.map((v,i)=>v-[focusSpeaker?.x??pose.x,focusSpeaker?.y??pose.y,0][i]);
   return project(relative,"orbit",Math.max(scale,1.42),[450,330]);
  }
  return project(pt,visual?"orbit":mode,scale,origin);
 };
 projectGrille=event=>{
  const rect=canvas.getBoundingClientRect(),[x,y]=p([0,0,0]),[u,v]=p([1,0,0]),[,w]=p([0,1,0]);
  if(Math.abs(u-x)<0.001||Math.abs(w-y)<0.001)return null;
  const dx=((event.clientX-rect.left)*canvas.width/rect.width-x)/(u-x);
  return [dx,((event.clientY-rect.top)*canvas.height/rect.height-y-dx*(v-y))/(w-y)];
 };
 pickAim.disabled=["top","side"].includes(mode);
 if(pickAim.disabled&&pickAim.getAttribute("aria-pressed")==="true")pickAim.onclick();
 function line(a,b,color="#94a9b5",width=1){ctx.beginPath();ctx.moveTo(...p(a));ctx.lineTo(...p(b));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 function polygon(points,color="#94a9b5",fill){ctx.beginPath();points.forEach((v,i)=>{const [x,y]=p(v);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke()}
 for(const z of [0,D])polygon([[-W,-H,z],[W,-H,z],[W,H,z],[-W,H,z]],"#607b8b");
 for(const x of [-W,W])for(const y of [-H,H])line([x,y,0],[x,y,D],"#526672");
 const ring=Array.from({length:48},(_,i)=>i*Math.PI/24);
 if(mode!=="side"&&mode!=="top")config.speakers.forEach((sp,i)=>{polygon(ring.map(a=>[sp.x+sp.diameter/2*Math.cos(a),sp.y+sp.diameter/2*Math.sin(a),1]),"#668e9b",String(i)===lastTarget?"#4d879333":"#485a6330")});
 const scene=sceneForCurrent();
 const report=OMBGeometryV09.sceneCheck(scene,OMBGeometryContractV09,pose);
 drawAim(report.capsule_world_mm);
 const cy=report.capsule_world_mm[1];
 const aimEnd=aimGeometry?.hit!=null?[aimGeometry.hit,cy,0]:null;
 const boxes=report.aabbs_mm;
 let stopHits=[];
 $("proxy-overlap").textContent="No fixed stop overlap review.";
 if(stopProxyPreview.length){try{const components=stopReviewComponents(boxes,pose);const r=OMBYStopProxyV09.overlaps(stopProxyPreview,components);stopHits=r.warnings; $("proxy-overlap").textContent=(stopHits.map(w=>w.stop+" / "+w.component+": "+w.overlap_mm.map(n=>n.toFixed(2)).join(" × ")+" mm overlap").join(" · ")||"No positive volume overlap at this pose.")+" Reference boxes only; no motion approval.";}catch(e){$("proxy-overlap").textContent="Stop overlap review unavailable: "+e.message;}}

 const fx=e.width/2-s.side_inset-s.profile/2,fy=e.height/2-s.top_inset-s.profile/2,fz=s.gantry_z;
 if(fx>0&&fy>0){for(const x of [-fx,fx])line([x,-fy,fz],[x,fy,fz],"#b8c5cb",6);
  line([-fx,fy,fz],[fx,fy,fz],"#879ba9",6);line([-fx,-fy,fz],[fx,-fy,fz],"#879ba9",6);
  line([-fx,pose.y,fz+s.profile],[fx,pose.y,fz+s.profile],"#67b3a5",7)}
 for(const [name,b] of Object.entries(boxes)){
  if(!["depth_stage","pivot_cassette"].includes(name))continue;
  const min=b.min,max=b.max;const face=[[min[0],min[1],min[2]],[max[0],min[1],min[2]],[max[0],max[1],min[2]],[min[0],max[1],min[2]]];
  if(mode==="orbit"){for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])line([x,y,min[2]],[x,y,max[2]]);polygon(face.map(v=>[v[0],v[1],max[2]]));}
  polygon(face,name==="pivot_cassette"?"#e1b06b":"#7bb4ab",name==="pivot_cassette"?"#e1b06b35":"#7bb4ab25");
 }
 for(const name of ["microphone","xlr","xlr_elbow"]){
   if(!boxes[name])continue;
   const b=boxes[name],min=b.min,max=b.max;
   const face=[[min[0],min[1],min[2]],[max[0],min[1],min[2]],
    [max[0],max[1],min[2]],[min[0],max[1],min[2]]];
   const rgba=name==="microphone"?"#bdd3df":"#d6a16c";
   if(mode==="orbit"){for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])line([x,y,min[2]],[x,y,max[2]],rgba);polygon(face.map(v=>[v[0],v[1],max[2]]),rgba);}
   polygon(face,rgba,name==="microphone"?"#7c9fa831":"#cd985b30");
 }
 $("cable-status").textContent="";
 if(cablePreview){
 try{
 const {diameter,radius}=cablePreview; const points=cablePreview.waypoints?OMBCableAnchorV09.resolve(cablePreview.waypoints,pose):cablePreview.points;
 const cable=OMBCableProxyV09.evaluate(points,diameter,radius,{min:[-W+e.margin,-H+e.margin,e.margin],max:[W-e.margin,H-e.margin,D-e.margin]});
 const overlap=OMBCableProxyV09.componentOverlaps(cable.segments,boxes);
 const affected=new Set(overlap.warnings.map(w=>w.segment));
 for(let i=1;i<points.length;i++)line(points[i-1],points[i],affected.has(i)?"#ef886f":cable.warnings.length?"#e1b06b":"#67b3a5",Math.max(2,Math.min(16,diameter*scale)));
 for(const name of new Set(overlap.warnings.map(w=>w.component))){
  const {min,max}=boxes[name];
  for(let axis=0;axis<3;axis++){
   const other=[0,1,2].filter(j=>j!==axis);
   for(const a of [min[other[0]],max[other[0]]])for(const b of [min[other[1]],max[other[1]]]){
    const start=min.slice(),end=min.slice();start[other[0]]=end[other[0]]=a;start[other[1]]=end[other[1]]=b;end[axis]=max[axis];line(start,end,"#ef886f",2);
   }
  }
 }
 const messages=[...cable.warnings,...overlap.warnings.map(w=>"Segment "+w.segment+": possible overlap with "+w.component)];
 $("cable-status").textContent=(messages.join(" · ")||"No static cable proxy warnings.")+" Conservative component boxes may include intended connector contacts or empty space. Reference route only; no motion approval. Not saved in scene profiles.";
 }catch(err){$("cable-status").textContent="Cable review unavailable: "+err.message;}
 }
 for(const h of stopMountGuides()){for(const y of [h.minY,h.maxY]){for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;line([h.x+h.radius*Math.cos(a),y,h.z+h.radius*Math.sin(a)],[h.x+h.radius*Math.cos(b),y,h.z+h.radius*Math.sin(b)],"#65c9d8",2);}}line([h.x,h.minY,h.z],[h.x,h.maxY,h.z],"#65c9d8",1);}
 for(const b of stopProxyPreview){for(let axis=0;axis<3;axis++){const other=[0,1,2].filter(j=>j!==axis);for(const a of [b.min[other[0]],b.max[other[0]]])for(const c of [b.min[other[1]],b.max[other[1]]]){const start=b.min.slice(),end=b.min.slice();start[other[0]]=end[other[0]]=a;start[other[1]]=end[other[1]]=c;end[axis]=b.max[axis];line(start,end,stopHits.some(w=>w.stop===b.id)?"#ef886f":"#e1b06b",2);}}}
 const [px,py]=p([pose.x,pose.y,pose.z]);ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle="#a5f2d3";ctx.fill();
 ctx.fillStyle="#dce8ee";ctx.font="12px system-ui";ctx.fillText("Nominal yaw datum",px+9,py-6);
 const warnings=report.warnings;
 const details=$("warningDetails");details.replaceChildren();
 const explained=OMBWarningDetailsV09.explain(report,scene,pose);
 for(const item of explained){
  const li=document.createElement("li"),title=document.createElement("strong"),
   desc=document.createElement("span");title.textContent=item.title+". ";
  desc.textContent=item.detail;li.append(title,desc);details.append(li);
 }
 if(!explained.length){const li=document.createElement("li");
  li.textContent="No reference warnings at this pose. Real holders, cable and internal contacts remain unverified.";
  details.append(li);}
 $("near-warning").textContent=warnings.length
  ? warnings.length+tr(" · Check clearance before using this position →"," · Kontrollera utrymmet innan du använder positionen →")
  : "";
 status.className=warnings.length?"error":"";
 status.textContent=warnings.length?"Reference warnings ("+warnings.length+"):\n"+warnings.join("\n"):
   "No reference envelope warnings at this pose. Original holders, cable and internal moving collisions remain untested. Never approve machine motion from this preview.";
 if(visual && window.OMBTwinRender){let cable=null;try{if(cablePreview)cable={points:cablePreview.waypoints?OMBCableAnchorV09.resolve(cablePreview.waypoints,pose):cablePreview.points,diameter:cablePreview.diameter};}catch(error){console.warn("Cable preview unavailable",error);}window.OMBTwinRender(config,boxes,{...camera,closeUp,aimEnd,speakerTarget:lastTarget===""?null:Number(lastTarget),studio:mode==="studio",aiming:mode==="aim",micName:scene.microphone,micProfile:OMBGeometryContractV09.mic_profiles[scene.microphone],connectorProfile:OMBGeometryContractV09.connectors,connector:scene.connector,capsule:report.capsule_world_mm,angle:pose.a,cable,plates:placedPlates(),stopProxies:stopProxyPreview,stopMountGuides:stopMountGuides(),stopMaterial:$("proxy-material").value,stopConflicts:stopHits.map(w=>{const b=stopProxyPreview.find(b=>b.id===w.stop);return {id:w.stop+' / '+w.component,overlap_mm:w.overlap_mm,center:b.min.map((n,i)=>n+(b.max[i]-n)/2),size:b.min.map((n,i)=>b.max[i]-n)};}),driveComponents:OMBBomV09.driveComponents(driveRecords,pose),rigExplosion:Math.max(0,finiteValue($("rig-explosion").value)||0),warnings:report.warnings,motion:currentMotion(),componentPairs:[...OMBDigitalTwinV09.componentPairs(boxes),...OMBBomV09.plateConflicts(assemblyRecords,pose,boxes),...OMBBomV09.driveReview(driveRecords,assemblyRecords,pose,boxes).pairs]});}
 if(!visual && window.OMBTwinHide)window.OMBTwinHide();
 if(visual){ctx.clearRect(0,0,canvas.width,canvas.height);OMBStudioSceneV09.render(ctx,config,pose,p,mode==="studio",boxes,report.capsule_world_mm,scene.microphone);}
 if(aimEnd){
  ctx.save();
  ctx.setLineDash([6,4]);
  line(report.capsule_world_mm,aimEnd,"#83efce",3);
  const [u,v]=p(aimEnd);
  ctx.beginPath();ctx.arc(u,v,6,0,2*Math.PI);ctx.fillStyle="#83efce";ctx.fill();
  ctx.restore();
 }
 ctx.fillStyle="#aabfc9";ctx.fillText("Profile dimensions "+e.width+" × "+e.height+" × "+e.depth+" mm · "+config.speakers.length+" speakers",18,640);
}
// Keep the original example unchanged for older saved scene contexts.
const demo=clone(OMBPresetProfiles.vertical_2x12);
demo.enclosure.depth=320;
demo.label="Demo · Two speakers";
OMBPresetProfiles.demo=demo;
function speakerName(i){
 const sp=config.speakers[i];
 if(!sp)return tr("Choose a speaker","Välj högtalare");
 if(config.speakers.length===1)return tr("Single speaker","En högtalare");
 if(config.speakers.length===2){
  const other=config.speakers[1-i];
  if(Math.abs(sp.y-other.y)>Math.abs(sp.x-other.x))return sp.y>other.y?tr("Upper speaker","Övre högtalaren"):tr("Lower speaker","Nedre högtalaren");
  return sp.x<other.x?tr("Left speaker","Vänster högtalare"):tr("Right speaker","Höger högtalare");
 }
 return tr("Speaker ","Högtalare ")+(i+1);
}
function setupSummary(){
 $("setup-summary").textContent=config.speakers.length+" × "+tr("speaker","högtalare")+" · "+$("mic").value+" · "+config.enclosure.width+" × "+config.enclosure.height+" mm";
 for(const button of $("layouts").children)button.setAttribute("aria-pressed",String(button.dataset.profile===$("profile").value));
 for(const button of $("setup-mics").children)button.setAttribute("aria-pressed",String(button.textContent===$("mic").value));
}
for(const [key,label,cols,rows] of [["compact_1x12","1 × 12",1,1],["demo","2 × 12 "+tr("vertical","stående"),1,2],["horizontal_2x12","2 × 12 "+tr("horizontal","liggande"),2,1],["quad_4x12","4 × 12",2,2]]){
 const button=document.createElement("button");
 button.dataset.profile=key;
 let icon='<svg viewBox="0 0 60 60" aria-hidden="true">';
 const w=cols*26,h=rows*26;
 icon+='<rect x="'+(30-w/2)+'" y="'+(30-h/2)+'" width="'+w+'" height="'+h+'" rx="4" fill="#122431"/>';
 for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){
  const cx=43-w/2+x*26,cy=43-h/2+y*26;
  icon+='<circle cx="'+cx+'" cy="'+cy+'" r="10" stroke="#90d8cc" fill="#344c5a"/><circle cx="'+cx+'" cy="'+cy+'" r="4" fill="#97e7ce"/>';
 }
 button.innerHTML=icon+"</svg>";button.append(label);
 button.onclick=()=>resetProfile(key);
 $("layouts").append(button);
}
for(const original of $("mic-picks").children){
 const button=original.cloneNode(true);
 button.onclick=()=>original.click();
 $("setup-mics").append(button);
}
$("custom").onclick=()=>{$("dimensions").open=true;$("dimensions").scrollIntoView();};
$("use-equipment").onclick=()=>workspace.go("position-title");
$("compare-toggle").onclick=()=>{
 const enabled=$("positions").classList.toggle("comparing");
 $("compare-toggle").setAttribute("aria-pressed",String(enabled));
};
const stateKey="openmicbot.last-preview.v1";
window.addEventListener("pagehide",()=>{
 try{
  if(OMBConfig.validate(config).length||!validatePose())return;
  const scene=JSON.parse(OMBSceneProfileV09.exported({...sceneForCurrent(),pose:clone(pose)},OMBConfig));
  localStorage.setItem(stateKey,JSON.stringify({scene,target:lastTarget,profile:$("profile").value}));
 }catch{}
});
function restorePreview(){
 if(!["#start","#resume"].includes(location.hash))return;
 try{
  const saved=JSON.parse(localStorage.getItem(stateKey));
  if(!saved)return;
  const {scene}=OMBSceneProfileV09.normalize(saved.scene,OMBConfig);
  if(!scene.rig.speakers[Number(saved.target)])return;
  applyHistoryState({config:scene.rig,pose:scene.pose,capsuleOffset:scene.manual_capsule_offset_mm,
   mic:scene.microphone,connector:scene.connector,profile:Object.hasOwnProperty.call(OMBPresetProfiles,saved.profile)?saved.profile:"demo",target:saved.target});
  $("quick-feedback").textContent=tr("Last preview restored.","Senaste förhandsvisningen återställd.");
 }catch{}
}

const picker=$("profile");for(const [key,p] of Object.entries(OMBPresetProfiles)){const o=document.createElement("option");o.value=key;o.textContent=p.label;picker.append(o)}picker.value="vertical_2x12";picker.onchange=()=>resetProfile(picker.value);$("reset").onclick=()=>resetProfile(picker.value);
$("view").onchange=draw;
for(const button of document.querySelectorAll("[data-look]")){
 button.onclick=()=>{
  $("view").value=button.dataset.look;
  draw();
 };
}
const cameraKeys=Object.keys(camera);
function syncCameraField(key){
 const slider=$("camera-"+key),field=$("camera-number-"+key);
 slider.value=field.value=String(camera[key]);
 field.removeAttribute("aria-invalid");
 const unit=key==="zoom"?" times":key.startsWith("pan")?" canvas units":" degrees";
 slider.setAttribute("aria-valuetext",camera[key]+unit);
}
function cameraFeedback(){
 const invalid=cameraKeys.map(k=>$("camera-number-"+k)).find(el=>el.hasAttribute("aria-invalid"));
 $("camera-feedback").textContent=invalid
  ? invalid.getAttribute("aria-label")+": enter "+invalid.min+" to "+invalid.max+" in steps of "+(invalid.step||1)+"."
  : "Reference geometry only.";
}
function applyCamera(key,value){
 camera[key]=value;
 syncCameraField(key);
 cameraFeedback();
 $("view").value="orbit";
 draw();
}
for(const key of cameraKeys){
 const slider=$("camera-"+key),field=$("camera-number-"+key);
 syncCameraField(key);
 slider.oninput=()=>applyCamera(key,slider.valueAsNumber);
 function commit(){
  if(!field.validity.valid){
   field.setAttribute("aria-invalid","true");
   cameraFeedback();
   return;
  }
  applyCamera(key,field.valueAsNumber);
 }
 field.onchange=commit;
 field.onkeydown=e=>{
  if(e.key==="Enter"){e.preventDefault();commit();}
  if(e.key==="Escape"){e.preventDefault();syncCameraField(key);cameraFeedback();}
 };
}
$("camera-reset").onclick=()=>{
 Object.assign(camera,{yaw:35,pitch:20,zoom:1,panX:0,panY:0});
 cameraKeys.forEach(syncCameraField);
 cameraFeedback();
 $("view").value="orbit";
 draw();
};
$("mic").onchange=()=>{const before=snapshot();before.mic=lastMic;checkpoint(before);
 lastMic=$("mic").value;start=null;$("sweep").disabled=true;draw()};$("connector").onchange=()=>{const before=snapshot();before.connector=lastConnector;checkpoint(before);
 lastConnector=$("connector").value;start=null;$("sweep").disabled=true;draw()};function centerSpeaker(){
 const value=$("target").value;
 const sp=value===""?null:config.speakers[Number(value)];
 if(!sp)return;
 const previous=lastTarget!=="" && lastTarget!==value?config.speakers[Number(lastTarget)]:null;
 if(lastTarget!==value||pose.x!==sp.x||pose.y!==sp.y){
  const before=snapshot();
  before.target=lastTarget;
  checkpoint(before);
 }
 syncSpeakerTarget();
 pose.x=previous?rounded(sp.x+pose.x-previous.x):sp.x;
 pose.y=previous?rounded(sp.y+pose.y-previous.y):sp.y;
 renderPose();
 draw();
}
$("target").onchange=centerSpeaker;
$("target-center").onclick=centerSpeaker;
$("add").onclick=()=>{if(config.speakers.length>=16)return;checkpoint();config.speakers.push({x:0,y:0,diameter:305});start=null;$("sweep").disabled=true;renderControls();draw()};
$("suggest").onclick=()=>{try{suggestion=OMBConfig.suggestedTravel(config);$("apply").disabled=!suggestion.valid;$("result").textContent=suggestion.valid?"Suggested limits: X "+suggestion.x.join(" to ")+" mm · Y "+suggestion.y.join(" to ")+" mm · Z "+suggestion.z.join(" to ")+" mm. Apply only to this offline design.":"The enclosure leaves no valid suggested travel. Revise geometry.";}catch(err){$("result").textContent=err.message}};
$("apply").onclick=()=>{if(!suggestion||!suggestion.valid){$("result").textContent="Calculate a valid suggestion first.";return}checkpoint();for(const k of keys)config.travel[k]=clone(suggestion[k]);suggestion=null;$("apply").disabled=true;renderTravel();draw();$("result").textContent="Suggested bounds applied to THIS OFFLINE PROFILE ONLY. Not calibrated hardware limits."};
let motionReview=null,playbackToken=0;
function stopPlayback(){playbackToken++;}
function currentMotion(){return motionReview&&motionReview.stops===JSON.stringify(stopProxyPreview)&&start===motionReview.start&&motionReview.assembly===JSON.stringify(assemblyRecords)&&motionReview.drive===JSON.stringify(driveRecords)&&start.profile===JSON.stringify(config)&&start.offset===JSON.stringify(capsuleOffset)&&start.mic===$("mic").value&&start.connector===$("connector").value?motionReview.report:null;}
function inspectMotion(fraction,origin,endpoint,marked){
 stopPlayback();
 if(start!==marked||!currentMotion()){$("result").textContent="Review again after changing the scene.";return;}
 checkpoint();for(const a of ["x","y","z","a"])pose[a]=origin[a]+(endpoint[a]-origin[a])*fraction;renderPose();draw();
}
function motionShortcut(label,fraction,origin,endpoint,marked){
 const button=document.createElement("button");button.type="button";button.textContent=label;button.onclick=()=>inspectMotion(fraction,origin,endpoint,marked);$("result").append(document.createTextNode(" "),button);
}
$("mark").onclick=()=>{stopPlayback();motionReview=null;start={pose:clone(pose),profile:JSON.stringify(config),offset:JSON.stringify(capsuleOffset),mic:$("mic").value,connector:$("connector").value};$("sweep").disabled=false;$("result").textContent="Start pose marked. Keep profile unchanged."};
$("sweep").onclick=()=>{if(!start||start.profile!==JSON.stringify(config)||start.offset!==JSON.stringify(capsuleOffset)||start.mic!==$("mic").value||start.connector!==$("connector").value){$("result").textContent="Mark a starting pose with unchanged profile first.";return}try{const r=OMBGeometryV09.sweep(sceneForCurrent(),OMBGeometryContractV09,start.pose,pose);
 const warnings=r.warnings;
 const originPose=clone(start.pose),endPose=clone(pose),marked=start;
 stopPlayback();motionReview={start,stops:JSON.stringify(stopProxyPreview),assembly:JSON.stringify(assemblyRecords),drive:JSON.stringify(driveRecords),report:OMBDigitalTwinV09.motionReview(sceneForCurrent(),OMBGeometryContractV09,originPose,endPose,OMBGeometryV09,120,sampledComponentPairs,p=>({...Object.fromEntries(OMBBomV09.placedAssembly(assemblyRecords,0,p).plates.map(v=>[v.id,OMBBomV09.plateBounds(v)])),...OMBBomV09.driveBounds(driveRecords,p)}))};
 $("result").textContent=warnings.length?"Sampled warnings: "+warnings.join(" · "):"No sampled exterior warnings. No motion approval.";
 if(cablePreview&&cablePreview.waypoints){
  const c=OMBCableDynamicV09.review(sceneForCurrent(),OMBGeometryContractV09,start.pose,pose,{waypoints:cablePreview.waypoints,diameter:cablePreview.diameter,min_bend_radius:cablePreview.radius,available_length:cablePreview.availableLength},OMBGeometryV09,OMBCableProxyV09,OMBCableAnchorV09);
  $("result").textContent+=" Dynamic cable: "+c.warnings.map(w=>w.warning+" ("+w.sample_count+" samples)").join(" · ")+"; max length "+c.max_required_length_mm.toFixed(1)+" mm. No motion approval.";
  for(const w of c.warnings.slice(0,30))motionShortcut("Inspect "+w.warning+" at "+(100*w.first_fraction).toFixed(1)+"%",w.first_fraction,originPose,endPose,marked);
 }else if(cablePreview){
  const c=OMBCableMotionV09.review(sceneForCurrent(),OMBGeometryContractV09,start.pose,pose,{points:cablePreview.points,diameter:cablePreview.diameter,min_bend_radius:cablePreview.radius},OMBGeometryV09,OMBCableProxyV09);
  const hits=c.overlaps.map(w=>"Segment "+w.segment+" / "+w.component+": "+(100*w.first_fraction).toFixed(1)+"–"+(100*w.last_fraction).toFixed(1)+"% ("+w.sample_count+" sampled hits)");
  $("result").textContent+="\nFixed cable review: "+([...c.warnings,...hits].join(" · ")||"No sampled cable warnings.")+" Discrete samples only; no motion approval.";
  const endpoint=clone(pose),origin=clone(start.pose);
  for(const w of c.overlaps.slice(0,30)){
   const button=document.createElement("button");
   button.type="button";
   button.textContent="Inspect segment "+w.segment+" / "+w.component+" at "+(100*w.first_fraction).toFixed(1)+"%";
   button.onclick=()=>{
    if(!start||start.profile!==JSON.stringify(config)||start.offset!==JSON.stringify(capsuleOffset)||start.mic!==$("mic").value||start.connector!==$("connector").value){$("result").textContent="Review again after changing the scene.";return;}
    checkpoint();
    for(const a of ["x","y","z","a"])pose[a]=origin[a]+(endpoint[a]-origin[a])*w.first_fraction;
    renderPose();draw();
   };
   $("result").append(document.createTextNode(" "),button);
  }
  if(c.overlaps.length>30)$("result").append(document.createTextNode(" First 30 inspection shortcuts shown."));
 }
 for(const w of motionReview.report.warnings.slice(0,30))motionShortcut("Inspect "+w.warning+" at "+(100*w.first_fraction).toFixed(1)+"%",w.first_fraction,originPose,endPose,marked);
 const slider=document.createElement("input");slider.type="range";slider.min="0";slider.max="120";slider.value="120";slider.setAttribute("aria-label","Inspect sampled motion pose");slider.onchange=()=>inspectMotion(Number(slider.value)/120,originPose,endPose,marked);
 const play=document.createElement("button"),pause=document.createElement("button"),status=document.createElement("span");
 play.type=pause.type="button";play.textContent="Play preview";pause.textContent="Stop preview";status.setAttribute("role","status");
 pause.onclick=()=>{stopPlayback();status.textContent=" Stopped.";};
 play.onclick=()=>{
 if(!currentMotion()||start!==marked)return;
 stopPlayback();const token=playbackToken,review=motionReview;checkpoint();
 let began=null,last=-1;
 const tick=now=>{
 if(token!==playbackToken||motionReview!==review||!currentMotion()||!play.isConnected)return;
 if(began===null)began=now;
 const i=Math.min(120,Math.floor((now-began)/80));
 if(i!==last){last=i;Object.assign(pose,review.report.samples[i].pose);slider.value=String(i);renderPose();draw();status.textContent=" "+Math.round(i/120*100)+"% · "+review.report.samples[i].warnings.length+" warnings";}
 if(i<120)requestAnimationFrame(tick);else status.textContent+=" · Finished.";
 };requestAnimationFrame(tick);
 };
 const download=document.createElement("button");download.type="button";download.textContent="Export motion report (JSON)";
 download.onclick=()=>{if(!currentMotion()||start!==marked)return;const payload={schema:"openmicbot-motion-review-v09",scene:{...sceneForCurrent(),pose:endPose},start:originPose,end:endPose,review:motionReview.report,limitations:["Discrete samples and conservative AABBs only","No physical verification or motion approval"]};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="openmicbot-motion-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
 $("result").append(document.createTextNode(" Inspect motion: "),slider,play,pause,status,download);draw();
 }catch(err){$("result").textContent=err.message}};
$("save").onclick=()=>{const scene={...sceneForCurrent(),pose:clone(pose)};
 const output=OMBSceneProfileV09.exported(scene,OMBConfig);
 const url=URL.createObjectURL(new Blob([output],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download="openmicbot-scene-v09.json";a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000)};
$("import").onchange=async()=>{const file=$("import").files[0];if(!file)return;
 try{
  const payload=JSON.parse(await file.text());
  if(recordingLocked)return;
  const migrated=OMBSceneProfileV09.normalize(payload,OMBConfig),scene=migrated.scene;
  checkpoint();config=clone(scene.rig);pose=clone(scene.pose);capsuleOffset=clone(scene.manual_capsule_offset_mm);
  $("mic").value=scene.microphone;$("connector").value=scene.connector;
  suggestion=null;start=null;$("sweep").disabled=true;$("apply").disabled=true;
  renderControls();draw();
  $("result").textContent=migrated.warnings.length?
   migrated.warnings.join(" "):"Imported unverified scene for offline inspection only.";
 }catch(err){$("result").textContent="Import rejected: "+err.message}
};
function applySavedScene(scene){
 checkpoint();config=clone(scene.rig);pose=clone(scene.pose);
 capsuleOffset=clone(scene.manual_capsule_offset_mm);
 $("mic").value=scene.microphone;$("connector").value=scene.connector;
 suggestion=null;start=null;$("sweep").disabled=true;$("apply").disabled=true;
 renderControls();draw();
}
let manager=null;
const savedButtons=["saveLocal","loadLocal","duplicateLocal","renameLocal","deleteLocal"];
function storageMessage(s){$("storageStatus").textContent=s;}
function refreshSaved(){
 const picker=$("savedSelect"),previous=$("savedName").value.trim()||picker.value;picker.replaceChildren();
 if(!manager){for(const id of savedButtons)$(id).disabled=true;return;}
 const names=manager.list();
 for(const entry of names){const op=document.createElement("option");op.value=entry.name;
  op.textContent=entry.name;picker.append(op)}
 if(names.some(e=>e.name===previous))picker.value=previous;
 for(const id of ["loadLocal","duplicateLocal","renameLocal","deleteLocal"])
  $(id).disabled=!names.length;
 $("saveLocal").disabled=false;
}
function savedAction(fn){
 if(!manager)return;
 try{fn();refreshSaved()}catch(err){storageMessage("Local profile action refused: "+err.message)}
}
try{
 const storage=window.localStorage,probe="openmicbot.storage_probe";
 storage.setItem(probe,"test");storage.removeItem(probe);
 manager=new OMBSceneManagerV09.Manager(storage,OMBSceneProfileV09,OMBConfig);
 storageMessage("Local designs are stored only in this browser. Export JSON to keep a portable backup.");
}catch(err){
 storageMessage("Browser storage unavailable. Export and import JSON files instead.");
}
$("saveLocal").onclick=()=>savedAction(()=>{
 const name=$("savedName").value.trim();
 const existing=manager.list().some(e=>e.name===name);
 if(existing&&!window.confirm("Overwrite the existing local profile “"+name+"”?"))return;
 const value=manager.save(name,{...sceneForCurrent(),pose:clone(pose)},{overwrite:existing});
 $("savedSelect").value=value;
 storageMessage("Saved “"+value+"” locally; this is not physical calibration.");
});
$("loadLocal").onclick=()=>savedAction(()=>{
 const name=$("savedSelect").value;
 if(!window.confirm("Replace the current editor contents with “"+name+"”? Export unsaved changes first."))return;
 applySavedScene(manager.load(name));
 $("savedName").value=name;
 storageMessage("Loaded “"+name+"”. Motion hardware remains disabled.");
});
$("duplicateLocal").onclick=()=>savedAction(()=>{
 const name=$("savedSelect").value,other=window.prompt("New name for duplicate",name+" copy");
 if(other===null)return;
 const created=manager.duplicate(name,other);$("savedName").value=created;
 storageMessage("Duplicated “"+name+"” as “"+created+"”.");
});
$("renameLocal").onclick=()=>savedAction(()=>{
 const name=$("savedSelect").value,other=window.prompt("Rename local profile",name);
 if(other===null)return;
 const newName=manager.rename(name,other);$("savedName").value=newName;
 storageMessage("Renamed local profile to “"+newName+"”.");
});
$("deleteLocal").onclick=()=>savedAction(()=>{
 const name=$("savedSelect").value;
 if(!window.confirm("Permanently delete the browser-local design “"+name+"”?"))return;
 manager.remove(name,{confirmed:true});
 storageMessage("Deleted the local design “"+name+"”. Exported JSON files are unaffected.");
});
$("undo").onclick=()=>{const previous=editHistory.undo(snapshot());
 if(previous){applyHistoryState(previous);$("result").textContent="Undid one offline design edit.";}}
$("redo").onclick=()=>{const next=editHistory.redo(snapshot());
 if(next){applyHistoryState(next);$("result").textContent="Redid one offline design edit.";}}
document.addEventListener("keydown",event=>{
 if(recordingLocked)return;
 if(!(event.ctrlKey||event.metaKey)||!["z","y"].includes(event.key.toLowerCase()))return;
 const el=event.target;
 if(el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable))return;
 if(event.key.toLowerCase()==="z"&&!event.shiftKey&&editHistory.canUndo()){
  event.preventDefault();$("undo").click();}
 else if((event.key.toLowerCase()==="y"||(event.key.toLowerCase()==="z"&&event.shiftKey))
  &&editHistory.canRedo()){event.preventDefault();$("redo").click();}
});
const stockIds=["controller","stepper_motor","linear_rail","lead_screw","gt2_belt","extrusion","linear_bearing","endstop","power_supply","original_mic_clip"];
let bomStock=stockIds.map(id=>({id,count:null,condition:"unknown",evidence:null,model:null,lengths_mm:null}));
let bomKey="";
function currentBom(){const report=OMBBomV09.review(config,bomStock,finiteValue($("bom-kerf").value));report.items.push(...OMBBomV09.placedAssembly(assemblyRecords).items.map(r=>({...r,verified_available:null,shortfall:null})));report.items.push(...OMBBomV09.fastenerItems(assemblyRecords),...OMBBomV09.driveItems(driveRecords),...OMBYStopProxyV09.mainBom({boxes:stopProxyPreview}));return report;}
function showBom(){try{const report=currentBom();$("bom-result").textContent=report.items.map(r=>r.id+": "+r.count+" required; verified stock "+(r.verified_available===null?"unknown":r.verified_available)+(r.reference_lengths_mm?" | reference spans "+r.reference_lengths_mm.join(", ")+" mm":"")+(r.kind==="stop_review"?" | review-only block "+r.reference_size_mm.join(" × ")+" mm":"")).concat(report.cut_plan?["Reference cut plan: "+report.cut_plan.unmet.length+" unmet spans; remaining stock "+report.cut_plan.remaining_mm.toFixed(1)+" mm; kerf loss "+report.cut_plan.kerf_loss_mm.toFixed(1)+" mm",...report.cut_plan.bars.map(b=>"Bar "+(b.index+1)+": "+b.cuts.join(" + ")+" mm; remaining "+b.remaining.toFixed(1)+" mm")]:["Cut plan: measured stock lengths needed"],report.rail_candidates?report.rail_candidates.map(r=>"Rail span "+r.span_mm+" mm: "+(r.candidate_mm===null?"no candidate":r.candidate_mm+" mm candidate")):[]).join("\n");}catch(e){$("bom-result").textContent=e.message;}}
function refreshBomIfChanged(){const key=JSON.stringify([config.enclosure,config.structure,stopProxyPreview]);if(key!==bomKey){bomKey=key;showBom();}}
const inventoryPast=[],inventoryFuture=[];
let inventoryDirty=false;
function inventoryControls(){
 $("bom-undo").disabled=inventoryDirty||!inventoryPast.length;
 $("bom-redo").disabled=inventoryDirty||!inventoryFuture.length;
 $("bom-discard").disabled=!inventoryDirty;
 $("bom-stock-export").disabled=inventoryDirty;
 $("construction-report").disabled=inventoryDirty;
}
function requireCleanInventory(){
 if(inventoryDirty)throw Error("Apply or discard pending inventory edits first.");
}
function replaceInventory(next){
 OMBBomV09.validateStock(next);
 if(JSON.stringify(next)!==JSON.stringify(bomStock)){
  inventoryPast.push(bomStock);
  if(inventoryPast.length>20)inventoryPast.shift();
  inventoryFuture.length=0;
  bomStock=next;
 }
 renderBomEditor();
 showBom();
}
function moveInventory(from,to,message){
 if(inventoryDirty||!from.length)return;
 to.push(bomStock);
 bomStock=from.pop();
 renderBomEditor();
 showBom();
 $("bom-stock-status").textContent=message;
 $("blank-status").textContent="Inventory changed. Reload the blank snapshot to reflect it.";
}
$("bom-undo").onclick=()=>moveInventory(inventoryPast,inventoryFuture,"Inventory change undone.");
$("bom-redo").onclick=()=>moveInventory(inventoryFuture,inventoryPast,"Inventory change restored.");
$("bom-discard").onclick=()=>{
 renderBomEditor();
 $("bom-stock-status").textContent="Pending inventory edits discarded.";
};
$("bom-editor").addEventListener("input",()=>{
 inventoryDirty=true;
 inventoryControls();
 $("bom-stock-status").textContent="Pending inventory edits. Apply or discard before inventory export, construction export or blank transfer.";
});
function renderBomEditor(){
 inventoryDirty=false;
 inventoryControls();
 const host=$("bom-editor");host.replaceChildren();for(const item of bomStock){const group=document.createElement("fieldset");group.dataset.stockId=item.id;const legend=document.createElement("legend");legend.textContent=item.id;group.append(legend);for(const [key,label] of [["count","Count"],["model","Model"],["evidence","Inspection evidence"],["lengths_mm","Individual lengths (mm, comma separated)"],["size_mm","Blank dimensions (X, Y, Z mm)"],["material","Material label (unverified)"]]){const l=document.createElement("label"),input=document.createElement("input");l.textContent=label;input.dataset.field=key;input.value=Array.isArray(item[key])?item[key].join(", "):item[key]==null?"":item[key];if(key==="count"){input.type="number";input.min="0";input.step="1";}l.append(input);group.append(l);}const l=document.createElement("label"),select=document.createElement("select");l.textContent="Condition";select.dataset.field="condition";for(const v of ["unknown","verified","rejected"]){const o=document.createElement("option");o.value=v;o.textContent=v;select.append(o);}select.value=item.condition;l.append(select);group.append(l);host.append(group);}}
$("bom-stock-save").onclick=()=>{try{const next=Array.from($("bom-editor").querySelectorAll("fieldset")).map(group=>{const get=k=>group.querySelector('[data-field="'+k+'"]').value.trim(),old=bomStock.find(x=>x.id===group.dataset.stockId);return {...old,count:get("count")===""?null:finiteValue(get("count")),model:get("model")||null,evidence:get("evidence")||null,condition:get("condition"),size_mm:get("size_mm")===""?null:get("size_mm").split(",").map(finiteValue),material:get("material")||null,lengths_mm:get("lengths_mm")===""?null:get("lengths_mm").split(",").map(finiteValue)};});replaceInventory(next);$("bom-stock-status").textContent="Inventory applied. Export JSON to retain a copy.";}catch(e){$("bom-stock-status").textContent=e.message;}};
$("bom-refresh").onclick=showBom;
$("bom-kerf").onchange=showBom;
$("bom-stock").onchange=()=>{const file=$("bom-stock").files[0];$("bom-stock").value="";if(!file)return;const reader=new FileReader();reader.onload=()=>{if(recordingLocked)return;try{const next=JSON.parse(reader.result);OMBBomV09.validateStock(next);requireCleanInventory();replaceInventory(next.concat(stockIds.filter(id=>!next.some(x=>x.id===id)).map(id=>({id,count:null,condition:"unknown",evidence:null,model:null,lengths_mm:null}))));$("bom-stock-status").textContent="Inventory imported.";}catch(e){$("bom-stock-status").textContent="Inventory rejected: "+e.message;}};reader.readAsText(file);};
function downloadBom(data,name,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportBom(format){try{const report=currentBom();downloadBom(format==="csv"?OMBBomV09.csv(report.items):JSON.stringify(report,null,2),"openmicbot-reference-bom."+format,format==="csv"?"text/csv":"application/json");}catch(e){$("bom-result").textContent=e.message;}}
$("bom-stock-export").onclick=()=>downloadBom(JSON.stringify(bomStock,null,2),"openmicbot-inventory.json","application/json");
$("bom-json").onclick=()=>exportBom("json");
$("bom-csv").onclick=()=>exportBom("csv");
let assemblyRecords=[],driveRecords=[];
function placedPlates(){try{return OMBBomV09.placedAssembly(assemblyRecords,finiteValue($("assembly-gap").value),pose).plates;}catch(e){return OMBBomV09.placedAssembly(assemblyRecords,0,pose).plates;}}
function refreshAssembly(){const select=$("assembly-select");select.replaceChildren();for(const r of assemblyRecords){const o=document.createElement("option");o.value=r.id;o.textContent=r.id+" @ "+r.center.join(", ")+" mm";select.append(o);}showBom();draw();$("assembly-status").textContent=assemblyRecords.length+" reference plates; conservative overlap markers in 3D only.";}
function applyAssembly(next){OMBBomV09.placedAssembly(next);stopPlayback();motionReview=null;assemblyRecords=next;refreshAssembly();}
function assemblyAction(fn){try{fn();}catch(e){$("assembly-status").textContent=e.message;}}
$("assembly-add").onclick=()=>assemblyAction(()=>{const id=$("assembly-id").value.trim(),r={id,frame:$("assembly-frame").value,fastener:$("fastener-enabled").checked?{diameter:finiteValue($("fastener-diameter").value),length:finiteValue($("fastener-length").value),nut:$("fastener-nut").checked,washer:$("fastener-washer").checked}:null,input:mountInput(),center:["x","y","z"].map(k=>finiteValue($("assembly-"+k).value)),yaw:finiteValue($("assembly-yaw").value)};applyAssembly(assemblyRecords.some(x=>x.id===id)?assemblyRecords.map(x=>x.id===id?r:x):[...assemblyRecords,r]);});
$("assembly-load").onclick=()=>assemblyAction(()=>{const r=assemblyRecords.find(x=>x.id===$("assembly-select").value);if(!r)return;for(const k of mountFields)$("mount-"+k).value=r.input[k];$("assembly-id").value=r.id;$("fastener-enabled").checked=!!r.fastener;if(r.fastener){$("fastener-diameter").value=r.fastener.diameter;$("fastener-length").value=r.fastener.length;}$("fastener-nut").checked=!!r.fastener?.nut;$("fastener-washer").checked=!!r.fastener?.washer;$("assembly-frame").value=r.frame??"world";["x","y","z"].forEach((k,i)=>$("assembly-"+k).value=r.center[i]);$("assembly-yaw").value=r.yaw;renderMount();});
function reorderAssembly(delta){assemblyAction(()=>{const i=$("assembly-select").selectedIndex,j=i+delta;if(i<0||j<0||j>=assemblyRecords.length)return;const next=assemblyRecords.slice();[next[i],next[j]]=[next[j],next[i]];applyAssembly(next);$("assembly-select").selectedIndex=j;});}
$("assembly-up").onclick=()=>reorderAssembly(-1);
$("assembly-down").onclick=()=>reorderAssembly(1);
$("assembly-remove").onclick=()=>assemblyAction(()=>applyAssembly(assemblyRecords.filter(r=>r.id!==$("assembly-select").value)));
$("assembly-gap").oninput=()=>draw();$("rig-explosion").oninput=()=>draw();
$("assembly-export").onclick=()=>downloadBom(JSON.stringify({kind:"reference_assembly",verified:false,records:assemblyRecords},null,2),"openmicbot-assembly.json","application/json");
$("assembly-scad").onclick=()=>assemblyAction(()=>downloadBom(OMBBomV09.assemblyScad(assemblyRecords,pose),"openmicbot-assembly.scad","text/plain"));
$("assembly-rig-scad").onclick=()=>assemblyAction(()=>{const report=OMBGeometryV09.sceneCheck(sceneForCurrent(),OMBGeometryContractV09,pose);downloadBom(OMBBomV09.rigReferenceScad(assemblyRecords,pose,report.aabbs_mm),"openmicbot-rig-reference.scad","text/plain");});
$("assembly-instructions").onclick=()=>assemblyAction(()=>downloadBom(OMBBomV09.assemblyInstructions(assemblyRecords),"openmicbot-assembly-review.md","text/plain"));
function applyDrive(records){OMBBomV09.driveComponents(records);stopPlayback();motionReview=null;driveRecords=records;const select=$("drive-select");select.textContent="";for(const r of records)select.appendChild(new Option(r.id+" — "+r.kind,r.id));$("drive-status").textContent=records.length+" unverified component envelopes";showBom();draw();}
$("kin-calculate").onclick=()=>{try{const input={kind:$("kin-kind").value};for(const k of ["steps","microsteps","ratio","teeth","pitch","lead","travel","speed"])input[k]=finiteValue($("kin-"+k).value);const r=OMBBomV09.driveKinematics(input);$("kin-result").textContent=Object.entries(r).filter(([k,v])=>typeof v==="number").map(([k,v])=>k+": "+Number(v.toPrecision(8))).join("\n")+"\nTheoretical only; not measured accuracy or approved motion.";}catch(e){$("kin-result").textContent=e.message;}};
function referenceMotionPlan(){const input={kind:$("kin-kind").value};for(const k of ["steps","microsteps","ratio","teeth","pitch","lead","travel","speed"])input[k]=finiteValue($("kin-"+k).value);return {input,plan:OMBBomV09.driveMotionPlan(input,finiteValue($("kin-acceleration").value))};}
$("kin-plan").onclick=()=>{try{const {plan}=referenceMotionPlan(),c=$("kin-plot"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.strokeStyle="#55ddbb";ctx.lineWidth=2;ctx.beginPath();plan.samples.forEach((p,i)=>{const x=20+(c.width-40)*p.time_s/plan.duration_s,y=c.height-20-(c.height-40)*p.speed_mm_s/plan.peak_speed_mm_s;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();$("kin-result").textContent=plan.profile+" | duration "+plan.duration_s.toFixed(3)+" s | peak "+plan.peak_speed_mm_s.toFixed(3)+" mm/s | "+plan.peak_step_hz.toFixed(1)+" Hz. Offline reference only.";}catch(e){$("kin-result").textContent=e.message;}};
$("kin-export").onclick=()=>{try{downloadBom(JSON.stringify({schema:"openmicbot-offline-motion-v09",...referenceMotionPlan(),safe_motion_approved:false},null,2),"openmicbot-offline-motion.json","application/json");}catch(e){$("kin-result").textContent=e.message;}};
function synchronizedReference(){const axes=["x","y","z","a"],vectors=["target","speed","accel","steps"].map(k=>driveVector("sync-"+k));if(vectors.some(v=>v.length!==4))throw Error("Enter four values per field");const end=Object.fromEntries(axes.map((k,i)=>[k,vectors[0][i]])),limits=Object.fromEntries(axes.map((k,i)=>[k,{speed:vectors[1][i],acceleration:vectors[2][i],steps_per_unit:vectors[3][i]}])),origin=clone(pose),plan=OMBBomV09.synchronizedMotion(origin,end,limits);const geometry=OMBDigitalTwinV09.motionReview(sceneForCurrent(),OMBGeometryContractV09,origin,end,OMBGeometryV09,120,sampledComponentPairs);return {origin,end,limits,plan,geometry,safe_motion_approved:false};}
$("sync-review").onclick=()=>{try{const r=synchronizedReference();$("sync-result").textContent=r.plan.profile+" | "+r.plan.duration_s.toFixed(3)+" s | "+r.geometry.samples.filter(s=>s.warnings.length).length+" sampled poses with warnings. Offline reference only.";}catch(e){$("sync-result").textContent=e.message;}};
$("sync-export").onclick=()=>{try{downloadBom(JSON.stringify({schema:"openmicbot-synchronized-offline-v09",...synchronizedReference()},null,2),"openmicbot-synchronized-offline.json","application/json");}catch(e){$("sync-result").textContent=e.message;}};
let virtualController=null,virtualLimitsKey=null,virtualEvents=[],virtualProtocol=null,virtualLink=null,virtualRequestId=0;
function virtualCurrent(){const limits=Object.fromEntries(["x","y","z","a"].map(k=>[k,{min:config.travel[k][0],max:config.travel[k][1],home:config.travel[k][0]}])),key=JSON.stringify(limits);if(!virtualController||key!==virtualLimitsKey){virtualController=OMBVirtualMotionV09.create(limits);virtualLimitsKey=key;virtualEvents=[];const adapter=OMBVirtualProtocolV09.create(virtualController);virtualLink=OMBVirtualLinkV09.create(adapter,virtualController);virtualLink.connect();virtualProtocol={handle:raw=>virtualLink.request(raw)};}return virtualController;}
const stopFields=["guide_min_mm","guide_max_mm","carriage_below_mm","carriage_above_mm","travel_min_mm","travel_max_mm","lower_stop_mm","upper_stop_mm","reserve_mm"];
let stopProxyPreview=[];
$("proxy-material").onchange=()=>draw();
function stopMountGuides(){try{const read=id=>{const el=$(id);if(!el.value.trim()||el.validity.badInput)throw Error("Missing mounting dimension");return Number(el.value);};return OMBYStopProxyV09.mountGuides({boxes:stopProxyPreview},{spacing_x:read("proxy-hole-x"),spacing_z:read("proxy-hole-z"),diameter:read("proxy-hole-d"),edge:read("proxy-hole-edge")});}catch(e){return [];}}
function stopReviewComponents(boxes,q){return {...Object.fromEntries(Object.entries(boxes).map(([id,b])=>["scene:"+id,b])),...Object.fromEntries(Object.entries(OMBBomV09.driveBounds(driveRecords,q)).map(([id,b])=>["drive:"+id,b])),...Object.fromEntries(OMBBomV09.placedAssembly(assemblyRecords,0,q).plates.map(p=>["plate:"+p.id,OMBBomV09.plateBounds(p)]))};}
function stopAssemblyAction(kind){const out=$("proxy-assembly-status");try{if(stopProxyPreview.length!==2)throw Error("Review complete measured stop bounds first");let r;if(kind==="sweep"){if(!start||start.profile!==JSON.stringify(config)||start.offset!==JSON.stringify(capsuleOffset)||start.mic!==$("mic").value||start.connector!==$("connector").value)throw Error("Mark a start pose with unchanged profile first");const scene=sceneForCurrent();r=OMBYStopProxyV09.sweep(stopProxyPreview,start.pose,pose,q=>stopReviewComponents(OMBGeometryV09.sceneCheck(scene,OMBGeometryContractV09,q).aabbs_mm,q));}else if(kind==="bom"){r=OMBYStopProxyV09.bom({boxes:stopProxyPreview});downloadBom(JSON.stringify(r,null,2),"openmicbot-stop-stock.json","application/json");}else{const b=stopProxyPreview[0],size=b.max.map((n,i)=>n-b.min[i]);const read=id=>{const el=$(id);if(el.validity.badInput||!el.value.trim())throw Error("Missing "+id);return Number(el.value);};r=OMBYStopProxyV09.mounting(size[0],size[2],size[1],read("proxy-hole-x"),read("proxy-hole-z"),read("proxy-hole-d"),read("proxy-hole-edge"));if(kind==="mount-scad")downloadBom(OMBYStopProxyV09.mountingScad(r),"openmicbot-stop-mount.scad","text/plain");if(kind==="mount-export")downloadBom(JSON.stringify(r,null,2),"openmicbot-stop-mount.json","application/json");}out.textContent=JSON.stringify(r,null,2);}catch(e){out.textContent=e.message;}}
for(const kind of ["sweep","bom","mount","mount-export"])$("proxy-"+kind).onclick=()=>stopAssemblyAction(kind);
for(const id of ["proxy-hole-x","proxy-hole-z","proxy-hole-d","proxy-hole-edge"])$(id).oninput=()=>{$("proxy-assembly-status").textContent="Mounting dimensions changed; review again.";draw();};

const proxyFields=["center_x_mm","center_z_mm","carriage_width_mm","carriage_depth_mm","stop_width_mm","stop_depth_mm","stop_thickness_mm"];
function blankRecords(){const rows=JSON.parse($("proxy-stock").value);OMBYStopProxyV09.stockCandidates({boxes:[]},rows);return rows;}
function blankRefresh(){try{const rows=blankRecords(),el=$("blank-select"),old=el.value;el.textContent="";for(const r of rows)el.add(new Option(r.id+" — "+r.count+" × "+r.size_mm.join(" × ")+" mm",r.id));if(rows.some(r=>r.id===old))el.value=old;$("blank-status").textContent=rows.length+" measured stock records.";}catch(e){$("blank-select").textContent="";$("blank-status").textContent=e.message;}}
function blankAction(kind){try{let rows=blankRecords();if(kind==="load"){const r=rows.find(r=>r.id===$("blank-select").value);if(!r)throw Error("Select a blank");$("blank-id").value=r.id;["x","y","z"].forEach((k,i)=>$("blank-"+k).value=r.size_mm[i]);$("blank-count").value=r.count;$("blank-condition").value=r.condition;$("blank-evidence").value=r.evidence||"";$("blank-material").value=r.material||"";return;}if(kind==="remove"){const id=$("blank-select").value;if(!rows.some(r=>r.id===id))throw Error("Select a blank");rows=rows.filter(r=>r.id!==id);}else{const read=k=>{const el=$("blank-"+k);if(el.validity.badInput||!el.value.trim())throw Error("Missing "+k);return Number(el.value);};const r={id:$("blank-id").value.trim(),size_mm:["x","y","z"].map(read),count:read("count"),condition:$("blank-condition").value,material:$("blank-material").value.trim()||null,evidence:$("blank-evidence").value.trim()};rows=rows.filter(x=>x.id!==r.id).concat(r);}OMBYStopProxyV09.stockCandidates({boxes:[]},rows);$("proxy-stock").value=JSON.stringify(rows,null,2);$("proxy-stock-status").textContent="Stock inputs changed; plan again.";blankRefresh();}catch(e){$("blank-status").textContent=e.message;}}
for(const k of ["add","load","remove"])$("blank-"+k).onclick=()=>blankAction(k);$("proxy-stock").addEventListener("input",blankRefresh);
$("blank-from-inventory").onclick=()=>{try{requireCleanInventory();const rows=OMBBomV09.measuredBlanks(bomStock);$("proxy-stock").value=JSON.stringify(rows,null,2);$("proxy-stock-status").textContent="Stock inputs changed; plan again.";blankRefresh();}catch(e){$("blank-status").textContent=e.message;}};
$("blank-to-inventory").onclick=()=>{try{requireCleanInventory();replaceInventory(OMBBomV09.mergeBlanks(bomStock,blankRecords()));$("blank-status").textContent="Blanks applied to main inventory; export inventory to retain."; }catch(e){$("blank-status").textContent=e.message;}};
const blankStorageKey="openmicbot.stop_blanks.v09";
for(const k of ["save","restore","export"])$("blank-"+k).onclick=()=>{try{if(k==="restore"){const raw=localStorage.getItem(blankStorageKey);if(raw===null)throw Error("No saved blank register");const rows=JSON.parse(raw);OMBYStopProxyV09.stockCandidates({boxes:[]},rows);$("proxy-stock").value=JSON.stringify(rows,null,2);$("proxy-stock-status").textContent="Stock inputs changed; plan again.";blankRefresh();}else{const rows=blankRecords();if(k==="save"){localStorage.setItem(blankStorageKey,JSON.stringify(rows));$("blank-status").textContent="Blank register saved locally.";}else downloadBom(JSON.stringify(rows,null,2),"openmicbot-blank-register.json","application/json");}}catch(e){$("blank-status").textContent=e.message;}};
function stopCadExport(scad){try{const read=id=>{const el=$(id);if(el.validity.badInput||!el.value.trim())throw Error("Missing "+id);return Number(el.value);};const pattern={spacing_x:read("proxy-hole-x"),spacing_z:read("proxy-hole-z"),diameter:read("proxy-hole-d"),edge:read("proxy-hole-edge")},report={boxes:stopProxyPreview};const m={...OMBYStopProxyV09.assemblyManifest(report,pattern),illustrative_material:$("proxy-material").value,material_verified:false};downloadBom(scad?OMBYStopProxyV09.assemblyScad(report,pattern):JSON.stringify(m,null,2),scad?"openmicbot-stop-assembly.scad":"openmicbot-stop-cad.json",scad?"text/plain":"application/json");$("proxy-assembly-status").textContent=JSON.stringify(m,null,2);}catch(e){$("proxy-assembly-status").textContent=e.message;}}
$("proxy-assembly-scad").onclick=()=>stopCadExport(true);$("proxy-cad-manifest").onclick=()=>stopCadExport(false);
function stopStockAction(exportFile=false){const out=$("proxy-stock-status");try{if(stopProxyPreview.length!==2)throw Error("Review complete measured stop bounds first");const el=$("proxy-allowance");if(el.validity.badInput||!el.value.trim())throw Error("Enter machining allowance");const stock=JSON.parse($("proxy-stock").value);const r=OMBYStopProxyV09.planStock({boxes:stopProxyPreview},stock,Number(el.value));out.textContent=JSON.stringify(r,null,2);if(exportFile)downloadBom(JSON.stringify(r,null,2),"openmicbot-stop-stock-plan.json","application/json");}catch(e){out.textContent=e.message;}}
$("proxy-stock-review").onclick=()=>stopStockAction();$("proxy-stock-export").onclick=()=>stopStockAction(true);$("proxy-mount-scad").onclick=()=>stopAssemblyAction("mount-scad");for(const id of ["proxy-stock","proxy-allowance"])$(id).oninput=()=>{$("proxy-stock-status").textContent="Stock inputs changed; plan again.";};
function proxyAction(exportFile=false){$("proxy-stock-status").textContent="Stop bounds reviewed again; plan stock again.";$("proxy-assembly-status").textContent="Stop bounds reviewed again; recalculate assembly.";stopPlayback();$("position-review-result").textContent="Stop bounds updated. Review the preset path again.";stopProxyPreview=[];try{const inputs={};for(const [prefix,keys] of [["stop-",stopFields],["proxy-",proxyFields]])for(const key of keys){const el=$(prefix+key);if(el.validity.badInput)throw Error("Invalid "+key);inputs[key]=el.value.trim()===""?null:Number(el.value);}const r=OMBYStopProxyV09.build(inputs,OMBYStopEnvelopeV09);stopProxyPreview=r.boxes.filter(b=>b.id.startsWith("stop_"));$("proxy-status").textContent=JSON.stringify(r,null,2);if(exportFile)downloadBom(JSON.stringify(r,null,2),"openmicbot-y-stop-proxy.json","application/json");}catch(e){$("proxy-status").textContent=e.message;}finally{draw();}}
$("proxy-review").onclick=()=>proxyAction();
$("proxy-export").onclick=()=>proxyAction(true);
for(const [prefix,keys] of [["stop-",stopFields],["proxy-",proxyFields]])for(const key of keys)$(prefix+key).addEventListener("input",()=>{stopProxyPreview=[];stopPlayback();$("position-review-result").textContent="Stop measurements changed. Review the preset path again.";$("proxy-stock-status").textContent="Stop measurements changed; plan again.";$("proxy-assembly-status").textContent="Stop measurements changed; review again.";$("proxy-status").textContent="Measurements changed; recalculate. Review only.";draw();});
function stopSchematic(r){const svg=$("stop-schematic");svg.textContent="";svg.setAttribute("aria-label","No reviewed Y geometry");if(!r||!r.margins_mm)return;const v=r.inputs,rows=[["Guide",v.guide_min_mm,v.guide_max_mm],["Stops",v.lower_stop_mm,v.upper_stop_mm],["Travel",v.travel_min_mm,v.travel_max_mm],["Carriage at lower stop",v.lower_stop_mm-v.carriage_below_mm,v.lower_stop_mm+v.carriage_above_mm],["Carriage at upper stop",v.upper_stop_mm-v.carriage_below_mm,v.upper_stop_mm+v.carriage_above_mm]];const values=[].concat(...rows.map(row=>row.slice(1))),lo=Math.min(...values),hi=Math.max(...values);if(!Number.isFinite(hi-lo)||hi<=lo)return;const y=n=>270-240*(n-lo)/(hi-lo);function node(tag,attrs,label){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,val] of Object.entries(attrs))el.setAttribute(k,val);if(label)el.textContent=label;svg.appendChild(el);}rows.forEach(([label,a,b],i)=>{const x=40+i*70;node("line",{x1:x,y1:y(a),x2:x,y2:y(b),stroke:"currentColor","stroke-width":5});for(const n of [a,b])node("circle",{cx:x,cy:y(n),r:4,fill:"currentColor"});node("text",{x,y:290,"text-anchor":"middle","font-size":10,fill:"currentColor"},["Guide","Stops","Travel","Lower","Upper"][i]);});svg.setAttribute("aria-label","Y geometry: "+rows.map(([label,a,b])=>label+" "+a+" to "+b+" mm").join("; "));}
function stopEnvelopeAction(exportFile=false){stopSchematic(null);try{const inputs={};for(const key of stopFields){const el=$("stop-"+key);if(el.validity.badInput)throw Error("Invalid "+key);inputs[key]=el.value.trim()===""?null:Number(el.value);}const r=OMBYStopEnvelopeV09.review(inputs);stopSchematic(r);$("stop-status").textContent=JSON.stringify(r,null,2);if(exportFile)downloadBom(JSON.stringify(r,null,2),"openmicbot-y-stop-envelope.json","application/json");}catch(e){$("stop-status").textContent=e.message;}}
$("stop-review").onclick=()=>stopEnvelopeAction();
$("stop-export").onclick=()=>stopEnvelopeAction(true);
for(const key of stopFields)$("stop-"+key).addEventListener("input",()=>{stopSchematic(null);$("stop-status").textContent="Measurements changed; recalculate. No motion approval.";});
function retentionReview(){const read=id=>{const el=$(id);if(el.validity.badInput)throw Error("Invalid measurement");return el.value.trim()===""?null:Number(el.value);};return OMBYRetentionReviewV09.review({moving_mass_kg:read("retention-mass"),possible_drop_mm:read("retention-drop")});}
function retentionAction(exportFile=false){try{const r=retentionReview();$("retention-status").textContent=JSON.stringify(r,null,2);if(exportFile)downloadBom(JSON.stringify(r,null,2),"openmicbot-y-retention-screen.json","application/json");}catch(e){$("retention-status").textContent=e.message;}}
$("retention-review").onclick=()=>retentionAction();
$("retention-export").onclick=()=>retentionAction(true);
for(const id of ["retention-mass","retention-drop"])$(id).addEventListener("input",()=>{$("retention-status").textContent="Measurements changed; recalculate. No retention approval.";});
function linkShow(){ $("link-status").textContent=JSON.stringify(virtualLink.status());}
function linkFault(kind){try{virtualCurrent();pauseVirtual();stopPlayback();if(kind==="timeout")virtualLink.advance(virtualLink.status().timeout_ms);else virtualLink.disconnect();runnerAbort();linkShow();$("virtual-status").textContent=JSON.stringify(virtualController.snapshot(),null,2);}catch(e){$("link-status").textContent=e.message;}}
$("link-timeout").onclick=()=>linkFault("timeout");
$("link-disconnect").onclick=()=>linkFault("disconnect");
$("link-reset").onclick=()=>{try{virtualCurrent();if(virtualLink.status().mode==="fault")virtualLink.reset();virtualLink.connect();linkShow();}catch(e){$("link-status").textContent=e.message;}};
function virtualCommand(command,extra={}){virtualCurrent();const raw=JSON.stringify({version:OMBVirtualProtocolV09.version,id:"studio-"+(++virtualRequestId),command,...extra});const response=JSON.parse(virtualProtocol.handle(raw));$("virtual-request").textContent=JSON.stringify(JSON.parse(raw),null,2);$("virtual-response").textContent=JSON.stringify(response,null,2);if(!response.ok)throw Error(response.detail||response.error);return response.state;}
function virtualAction(label,fn,applyPose=false){try{const c=virtualCurrent(),r=fn(c);if(applyPose&&r.pose){stopPlayback();checkpoint();pose={...r.pose};renderPose();draw();}$("virtual-status").textContent=JSON.stringify(r,null,2);virtualEvents.push(label+": "+r.state+" ("+r.queued+" queued)");}catch(e){virtualEvents.push(label+": "+e.message);$("virtual-status").textContent=e.message;}virtualEvents=virtualEvents.slice(-20);$("virtual-log").textContent=virtualEvents.join("\n");}
$("virtual-home").onclick=()=>virtualAction("Home",()=>virtualCommand("home"),true);
$("virtual-queue").onclick=()=>virtualAction("Queue",c=>{const v=driveVector("sync-target");if(v.length!==4)throw Error("Enter four target coordinates");return virtualCommand("enqueue",{target:Object.fromEntries(["x","y","z","a"].map((k,i)=>[k,v[i]]))});});
$("virtual-tick").onclick=()=>virtualAction("Tick",()=>virtualCommand("tick"),true);
$("virtual-query").onclick=()=>virtualAction("Status",()=>virtualCommand("status"));
let virtualPlayback=0;
function pauseVirtual(){virtualPlayback++;}
$("virtual-pause").onclick=pauseVirtual;
$("virtual-play").onclick=()=>{pauseVirtual();stopPlayback();try{const c=virtualCurrent(),axes=["x","y","z","a"],v=["speed","accel","steps"].map(k=>driveVector("sync-"+k));if(v.some(a=>a.length!==4||a.some(n=>!Number.isFinite(n)||n<=0)))throw Error("Enter four positive axis limits");const limits=Object.fromEntries(axes.map((k,i)=>[k,{speed:v[0][i],acceleration:v[1][i],steps_per_unit:v[2][i]}]));if(c.snapshot().state!=="running")throw Error("Queue a virtual target first");checkpoint();const token=virtualPlayback;let last=null;function frame(now){if(token!==virtualPlayback||c!==virtualCurrent())return;try{const r=c.advance(last===null?0:Math.min(.1,(now-last)/1000),OMBBomV09.synchronizedMotion,limits);last=now;if(r.pose){pose={...r.pose};renderPose();draw();}$("virtual-status").textContent=JSON.stringify(r,null,2);if(r.state==="running")requestAnimationFrame(frame);}catch(e){pauseVirtual();$("virtual-status").textContent=e.message;}}requestAnimationFrame(frame);}catch(e){$("virtual-status").textContent=e.message;}};
$("virtual-stop").onclick=()=>{if(runnerOwnsController()){runnerAbort();return;}pauseVirtual();virtualAction("Stop",c=>{c.stop("Local virtual stop");return c.snapshot();});};
$("virtual-reset").onclick=()=>{pauseVirtual();virtualAction("Reset",()=>virtualCommand("reset"));};
const positionKey="openmicbot.position-presets.v0.9";
let positionLibrary={schema:OMBPositionPresetsV09.schema,presets:[]};
function positionAction(fn){try{fn();}catch(e){$("position-status").textContent=e.message;}}
// Favorites are local display preferences, separate from portable preset data.
const favoriteKey=positionKey+".favorites";
let favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.getItem(favoriteKey)||"[]"));}catch{}
const slots={a:null,b:null};
const takes=createTakeLibrary({tr,read:()=>positionLibrary,store:storePositions,redraw:renderCards,download:downloadBom});
function previewSaved(p){
 if(recordingLocked)return;
 const review=OMBPositionPresetsV09.review(p,positionContext(),config.travel);
 const status=$("position-status");
 let mic=$("mic").value;
 function explain(message){
  status.dataset.recall="true";
  status.textContent=$("quick-feedback").textContent=message;
 }
 if(!review.compatible){
  let saved=null;
  try{saved=JSON.parse(p.context);}catch{}
  const candidate=sceneForCurrent();
  candidate.microphone=saved?.microphone;
  const known=Array.from($("mic").options).some(o=>o.value===candidate.microphone);
  if(!known||!OMBPositionPresetsV09.review(p,JSON.stringify(candidate),config.travel).compatible){
   explain(tr("Load the original equipment in Settings before previewing this position.","Öppna den ursprungliga utrustningen i Inställningar för att visa positionen."));
   return;
  }
  if(!confirm(tr("Saved with "+candidate.microphone+". Switch from "+mic+" and preview?","Sparad med "+candidate.microphone+". Byt från "+mic+" och förhandsvisa?")))return;
  mic=candidate.microphone;
 }
 // Old libraries have no speaker id. Infer it from the closest center.
 const speakers=config.speakers;
 const distance=s=>Math.hypot(s.x-p.pose.x,s.y-p.pose.y);
 const target=p.speaker??speakers.reduce((best,s,i)=>distance(s)<distance(speakers[best])?i:best,0);
 if(!speakers[target]){explain("The saved speaker is missing. Load the original setup.");return;}
 const next=snapshot();
 next.target=String(target);next.mic=mic;next.pose=clone(p.pose);
 checkpoint();applyHistoryState(next);
 $("position-select").value=p.id;
 explain(tr("Previewing ","Visar ")+p.name);
 if(!document.querySelector(".expanded"))workspace.go("position-title");
 if($("aim-map").getBoundingClientRect().top<0)$("aim-map").scrollIntoView({block:"start"});
}
function renderCards(){
 $("comparison").hidden=!positionLibrary.presets.some(p=>Object.values(slots).includes(p.id));
 $("empty-library").hidden=!!positionLibrary.presets.length;
 $("compare-toggle").hidden=positionLibrary.presets.length<2;
 const cards=$("position-cards");
 cards.replaceChildren();
 const presets=[...positionLibrary.presets].reverse().sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id)));
 studioSession?.favorites(presets.filter(p=>favorites.has(p.id)));
 for(const key of ["a","b"]){
  const button=$("compare-"+key);
  const preset=presets.find(p=>p.id===slots[key]);
  button.disabled=!preset;
  button.textContent=tr("Show ","Visa ")+key.toUpperCase()+(preset?" · "+preset.name:"");
  button.onclick=()=>previewSaved(preset);
 }
 for(const p of takes.filter(presets)){
  const card=document.createElement("div");
  card.className="position-card";
  function button(text,label,action){
   const el=document.createElement("button");
   el.type="button";el.textContent=text;el.setAttribute("aria-label",label+" "+p.name);
   el.onclick=action;card.append(el);return el;
  }
  const {x,y,z,a}=p.pose;
  const show=button(p.name,tr("Preview","Visa"),()=>previewSaved(p));
  const subtitle=document.createElement("small");
  subtitle.textContent=z+" mm · "+a+"°";
  if(!p.name.endsWith(z+" mm"))show.append(subtitle);
  show.title="X "+x+" mm, Y "+y+" mm";
  const thumb=document.createElement("canvas");
  thumb.width=108;thumb.height=86;thumb.setAttribute("aria-hidden","true");show.prepend(thumb);
  const ctx=thumb.getContext("2d");
  let enclosure=config.enclosure,speakers=config.speakers;
  try{
   const saved=JSON.parse(p.context)?.rig;
   if(saved?.enclosure?.width>0 && saved.enclosure.height>0 && Array.isArray(saved.speakers)){
    enclosure=saved.enclosure;speakers=saved.speakers.slice(0,16);
   }
  }catch{}
  const scale=Math.min(96/enclosure.width,76/enclosure.height);
  ctx.translate(54,43);ctx.strokeStyle="#afc1d0";ctx.lineWidth=2;
  for(const sp of speakers){
   if(!(sp?.diameter>0))continue;
   ctx.beginPath();ctx.arc(sp.x*scale,-sp.y*scale,sp.diameter*scale/2,0,Math.PI*2);ctx.stroke();
  }
  ctx.translate(x*scale,-y*scale);ctx.rotate(-a*Math.PI/180);
  ctx.fillStyle="#ffba80";ctx.fillRect(-3,0,6,16);
  ctx.fillStyle="#83efce";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
  const fav=button(favorites.has(p.id)?"★":"☆","Favorite",()=>{
   if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);
   try{localStorage.setItem(favoriteKey,JSON.stringify([...favorites]));}
   catch{$("position-status").textContent="Favorites available for this session only.";}
   renderCards();
   cards.querySelector('[data-favorite="'+p.id+'"]').focus();
  });
  fav.dataset.favorite=p.id;fav.setAttribute("aria-pressed",String(favorites.has(p.id)));
  for(const key of ["a","b"]){
   const letter=key.toUpperCase();
   const assign=button(letter,"Assign "+letter+" to",()=>{
    const other=key==="a"?"b":"a";
    if(slots[other]===p.id)slots[other]=null;
    slots[key]=p.id;
    renderCards();
    if(slots.a&&slots.b){
     if(!document.querySelector(".expanded"))workspace.go("position-title");
     $("compare-"+key).focus();
    }else $("position-status").textContent=tr("Now choose ","Välj nu ")+other.toUpperCase();
   });
   assign.dataset.assign=key;assign.setAttribute("aria-pressed",String(slots[key]===p.id));
  }
  cards.append(takes.decorate(card,p));
 }
}
$("quick-save").onclick=()=>{
 if(!validatePose()||$("quick-save").disabled||OMBConfig.validate(config).length)return;
 takes.begin();
 $("save-name").value=$("mic").value+" · "+speakerName(Number(lastTarget))+" · "+pose.a+"° · "+pose.z+" mm";
 $("save-favorite").checked=false;
 $("save-error").textContent="";
 const image=$("save-image"),ctx=image.getContext("2d");
 image.width=map.width;image.height=map.height;
 ctx.drawImage(map,0,0);
 $("save-dialog").showModal();$("save-name").select();
};
$("cancel-save").onclick=()=>$("save-dialog").close();
$("save-name").onkeydown=e=>{if(e.key==="Enter")$("confirm-save").click();};
$("confirm-save").onclick=async()=>{
 const name=$("save-name").value.trim();
 if(!name){$("save-error").textContent=tr("Enter a name.","Ange ett namn.");return;}
 const editing=takes.editing;
 try{
  const id=await takes.commit({id:newPositionId(),name,pose:{...pose},...(lastTarget===""?{}:{speaker:Number(lastTarget)}),context:positionContext()});
  if(!id)return;
  $("position-select").value=id;
  if(!editing&&$("save-favorite").checked){
   favorites.add(id);
   try{localStorage.setItem(favoriteKey,JSON.stringify([...favorites]));}catch{}
   renderCards();
  }
  $("save-dialog").close();
  workspace.highlight(-1);
  $(editing?"position-status":"quick-feedback").textContent=tr("Saved on this device: ","Sparad på den här enheten: ")+name;
 }catch(error){$("save-error").textContent=error.message;}
};

function renderPositions(){renderCards();for(const id of ["daw-a","daw-b"]){const el=$(id),old=el.value;el.replaceChildren(...positionLibrary.presets.map(p=>new Option(p.name,p.id)));if(positionLibrary.presets.some(p=>p.id===old))el.value=old;}const select=$("position-select"),old=select.value;select.replaceChildren(...positionLibrary.presets.map(p=>new Option(p.name,p.id)));if(positionLibrary.presets.some(p=>p.id===old))select.value=old;for(const id of ["position-target","position-queue","position-remove","position-review","position-review-export"])$(id).disabled=!positionLibrary.presets.length;}
const positionPast=[],positionFuture=[];
function positionSnapshot(){
 return {library:positionLibrary,selection:["position-select","daw-a","daw-b"].map(id=>$(id).value)};
}
let storedPositionVersion;
function readStoredPositions(){
 const raw=localStorage.getItem(positionKey);
 const library=raw===null?{schema:OMBPositionPresetsV09.schema,presets:[]}
  :OMBPositionPresetsV09.validate(JSON.parse(raw));
 positionLibrary=library;
 storedPositionVersion=raw;
}
function persistPositions(data){
 const next=OMBPositionPresetsV09.validate(data);
 const serialized=JSON.stringify(next);
 if(localStorage.getItem(positionKey)!==storedPositionVersion)
  throw Error("Saved presets changed or could not be loaded. Export your current list before reloading saved presets.");
 localStorage.setItem(positionKey,serialized);
 storedPositionVersion=serialized;
 positionLibrary=next;
}
function syncPresetHistoryButtons(){
 $("position-undo").disabled=!positionPast.length;
 $("position-redo").disabled=!positionFuture.length;
}
// Firefox can restore button state independently of the in-memory history.
window.addEventListener("pageshow",syncPresetHistoryButtons);
function refreshPositionHistory(message){
 renderPositions();
 syncPresetHistoryButtons();
 $("position-status").textContent=message+tr(positionLibrary.presets.length+" local presets; not physically verified.",positionLibrary.presets.length===1?"En sparad position":positionLibrary.presets.length+" sparade positioner");
}
function storePositions(data){
 const previous=positionSnapshot();
 persistPositions(data);
 positionPast.push(previous);
 if(positionPast.length>20)positionPast.shift();
 positionFuture.length=0;
 refreshPositionHistory("");
}
function restorePositions(from,to,message){
 if(!from.length)return;
 const previous=positionSnapshot(),target=from[from.length-1];
 persistPositions(target.library);
 from.pop();
 to.push(previous);
 refreshPositionHistory(message);
 ["position-select","daw-a","daw-b"].forEach((id,i)=>{$(id).value=target.selection[i];});
}
$("position-undo").onclick=()=>positionAction(()=>restorePositions(positionPast,positionFuture,"Preset change undone. "));
$("position-redo").onclick=()=>positionAction(()=>restorePositions(positionFuture,positionPast,"Preset change restored. "));
function positionContext(){const scene=sceneForCurrent();const {pose:ignored,...context}=scene;return JSON.stringify(context);}
function selectedPosition(){const p=positionLibrary.presets.find(p=>p.id===$("position-select").value);if(!p)throw Error("Select a preset");return p;}
function newPositionId(){
 if(typeof window.crypto.randomUUID==="function")return "p-"+window.crypto.randomUUID();
 const bytes=window.crypto.getRandomValues(new Uint8Array(16));
 return "p-"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
$("position-save").onclick=()=>positionAction(()=>{const name=$("position-name").value.trim();const id=newPositionId();storePositions(OMBPositionPresetsV09.upsert(positionLibrary,{id,name,pose:{...pose},...(lastTarget===""?{}:{speaker:Number(lastTarget)}),context:positionContext()}));$("position-select").value=id;});
$("position-target").onclick=()=>positionAction(()=>{const p=selectedPosition(),review=OMBPositionPresetsV09.review(p,positionContext(),config.travel);$("sync-target").value=["x","y","z","a"].map(k=>p.pose[k]).join(", ");$("position-status").textContent="Target loaded; no movement requested. "+(review.warnings.join("; ")||"Scene context and travel match; not safety verified.");});
function sampledComponentPairs(q,boxes){
 const pairs=[
  ...OMBBomV09.plateConflicts(assemblyRecords,q,boxes),
  ...OMBBomV09.driveReview(driveRecords,assemblyRecords,q,boxes).pairs
 ];
 if(stopProxyPreview.length){
  const components=stopReviewComponents(boxes,q);
  for(const hit of OMBYStopProxyV09.overlaps(stopProxyPreview,components).warnings){
   pairs.push({...hit,id:hit.stop+":"+hit.component});
  }
 }
 return pairs;
}
function presetPath(origin,p){const compatibility=OMBPositionPresetsV09.review(p,positionContext(),config.travel);if(!compatibility.compatible)throw Error(compatibility.warnings.join("; "));const geometry=OMBDigitalTwinV09.motionReview(sceneForCurrent(),OMBGeometryContractV09,origin,p.pose,OMBGeometryV09,120,sampledComponentPairs);const cable=cablePreview?.waypoints?OMBCableDynamicV09.review(sceneForCurrent(),OMBGeometryContractV09,origin,p.pose,{waypoints:cablePreview.waypoints,diameter:cablePreview.diameter,min_bend_radius:cablePreview.radius,available_length:cablePreview.availableLength},OMBGeometryV09,OMBCableProxyV09,OMBCableAnchorV09):null;return {schema:"openmicbot-preset-path-v09",preset:p,origin:{...origin},stop_bounds:stopProxyPreview,geometry,cable,physically_verified:false,safe_motion_approved:false};}
function showPresetPath(r){$("position-review-result").textContent=JSON.stringify({origin:r.origin,target:r.preset.pose,samples:r.geometry.samples.length,stop_bounds:r.stop_bounds.length?r.stop_bounds:"No fixed stops reviewed",warnings:r.geometry.warnings,cable:r.cable??"No dynamic cable route reviewed",safe_motion_approved:false},null,2);}
$("position-review").onclick=()=>positionAction(()=>{const r=presetPath(pose,selectedPosition());showPresetPath(r);stopPlayback();start={pose:clone(pose),profile:JSON.stringify(config),offset:JSON.stringify(capsuleOffset),mic:$("mic").value,connector:$("connector").value};motionReview={start,stops:JSON.stringify(stopProxyPreview),assembly:JSON.stringify(assemblyRecords),drive:JSON.stringify(driveRecords),report:r.geometry};draw();});
$("position-review-export").onclick=()=>positionAction(()=>{const r=presetPath(pose,selectedPosition());showPresetPath(r);downloadBom(JSON.stringify(r,null,2),"openmicbot-preset-path.json","application/json");});
$("position-queue").onclick=()=>positionAction(()=>{const p=selectedPosition(),review=OMBPositionPresetsV09.review(p,positionContext(),config.travel);if(!review.compatible)throw Error(review.warnings.join("; "));const c=virtualCurrent().snapshot();if(c.state!=="idle"||c.queued!==0||!c.pose)throw Error("Home virtual controller and finish its queue before preset review");const r=presetPath(c.pose,p);showPresetPath(r);if(r.geometry.warnings.length)throw Error("Sampled geometry warnings; preset not queued");if(r.cable?.warnings.length)throw Error("Sampled dynamic cable warnings; preset not queued");virtualAction("Preset "+p.name,()=>virtualCommand("enqueue",{target:p.pose}));});
$("position-remove").onclick=()=>positionAction(()=>{const p=selectedPosition();if(window.confirm("Delete preset "+p.name+"?"))storePositions(OMBPositionPresetsV09.remove(positionLibrary,p.id));});
$("position-export").onclick=()=>positionAction(()=>downloadBom(JSON.stringify(positionLibrary,null,2),"openmicbot-positions.json","application/json"));
$("position-import").onchange=()=>{const input=$("position-import"),file=input.files[0];if(!file)return;input.value="";if(file.size>16777216){$("position-status").textContent="Preset file too large.";input.value="";return;}const reader=new FileReader();reader.onload=()=>!recordingLocked&&positionAction(()=>{const next=OMBPositionPresetsV09.validate(JSON.parse(reader.result));if(window.confirm("Replace local preset library?"))storePositions(next);});reader.onerror=()=>{$("position-status").textContent="Could not read preset file.";input.value="";};reader.readAsText(file);};
positionAction(readStoredPositions);
renderPositions();
$("position-reload").onclick=()=>positionAction(()=>{
 if(!window.confirm("Reload saved presets and clear preset undo and redo history?"))return;
 readStoredPositions();
 positionPast.length=positionFuture.length=0;
 refreshPositionHistory("Saved presets reloaded. ");
});
let dawSession=null,dawController=null,dawRunner=null,dawRunToken=0;
function runnerSceneKey(){return JSON.stringify([positionContext(),assemblyRecords,driveRecords,cablePreview]);}
let runnerScene=null;
function runnerOwnsController(){return dawRunner&&["running","paused"].includes(dawRunner.status().mode);}
function runnerShow(r){$("daw-progress").max=Math.max(1,r.total);$("daw-progress").value=r.index;$("daw-run-status").textContent=r.mode+" / "+r.phase+" — "+r.index+"/"+r.total+"; "+Math.ceil(r.remaining_ms)+" ms"+(r.error?" — "+r.error:"");for(const id of ["virtual-home","virtual-queue","virtual-tick","virtual-play","virtual-reset","position-queue","daw-next","daw-capture","daw-clear"])$(id).disabled=!!runnerOwnsController();}
function runnerAbort(){dawRunToken++;if(runnerOwnsController()){runnerShow(dawRunner.abort());$("virtual-status").textContent=JSON.stringify(dawController.snapshot(),null,2);}}
function dawAction(fn){try{fn();}catch(e){$("daw-status").textContent=e.message;}}
function dawCurrent(){if(!dawSession||dawController!==virtualCurrent())throw Error("Prepare a session for the current controller");return dawSession;}
function dawShow(s){$("daw-status").textContent=JSON.stringify(s,null,2);mockSync(s);}
$("daw-load").onclick=()=>dawAction(()=>{if(dawSession)throw Error("Discard the existing session first");const a=$("daw-a").value,b=$("daw-b").value;if(!a||!b||a===b)throw Error("Select two distinct presets");const c=virtualCurrent(),session=OMBVirtualDawV09.create(positionLibrary,OMBPositionPresetsV09,virtualProtocol,(origin,p)=>{const r=presetPath(origin,p);showPresetPath(r);if(r.geometry.warnings.length||r.cable?.warnings.length)throw Error("Sampled path warnings; session move not queued");});const state=session.load({schema:OMBVirtualDawV09.schema,name:"A/B/A",sequence:[a,b,a]});dawSession=session;dawController=c;dawShow(state);});
$("daw-next").onclick=()=>dawAction(()=>dawShow(dawCurrent().next()));
$("daw-capture").onclick=()=>dawAction(()=>dawShow(dawCurrent().simulateCapture()));
$("daw-export").onclick=()=>dawAction(()=>downloadBom(JSON.stringify(dawCurrent().status(),null,2),"openmicbot-virtual-session.json","application/json"));
$("daw-checkpoint").onclick=()=>dawAction(()=>downloadBom(JSON.stringify(dawCurrent().checkpoint(OMBSessionCheckpointV09),null,2),"openmicbot-session-checkpoint.json","application/json"));
$("daw-import").onchange=async()=>{const input=$("daw-import"),file=input.files[0];try{if(!file)return;if(dawSession)throw Error("Discard the existing session first");if(file.size>5000000)throw Error("Checkpoint too large");const data=OMBSessionCheckpointV09.validate(JSON.parse(await file.text()),OMBPositionPresetsV09);if(dawSession)throw Error("Discard the existing session first");const c=virtualCurrent(),state=c.snapshot();if(state.state!=="idle"||state.queued!==0)throw Error("Home the virtual controller and finish its queue before restoring");const session=OMBVirtualDawV09.create(data.library,OMBPositionPresetsV09,virtualProtocol,(origin,p)=>{const r=presetPath(origin,p);showPresetPath(r);if(r.geometry.warnings.length||r.cable?.warnings.length)throw Error("Sampled path warnings; session move not queued");});const restored=session.restore(data,OMBSessionCheckpointV09);dawSession=session;dawController=c;dawShow(restored);}catch(e){$("daw-status").textContent=e.message;}finally{input.value="";}};
$("daw-clear").onclick=()=>dawAction(()=>{if(runnerOwnsController())throw Error("Abort automatic session first");dawRunner=null;dawRunToken++;dawSession=null;dawController=null;mockSync({results:[]});$("daw-status").textContent="Session discarded; controller queue unchanged.";});
$("daw-run").onclick=()=>dawAction(()=>{const session=dawCurrent(),c=dawController;if(!dawRunner){const state=c.snapshot();if(state.state!=="idle"||state.queued!==0||session.status().pending)throw Error("Require idle controller and no pending capture");const settle=finiteValue($("daw-settle").value);const axes=["x","y","z","a"],v=["speed","accel","steps"].map(k=>driveVector("sync-"+k));if(v.some(a=>a.length!==4||a.some(n=>!Number.isFinite(n)||n<=0)))throw Error("Enter four positive axis limits");const limits=Object.fromEntries(axes.map((k,i)=>[k,{speed:v[0][i],acceleration:v[1][i],steps_per_unit:v[2][i]}]));dawRunner=OMBSessionRunnerV09.create(session,c,settle,{planner:OMBBomV09.synchronizedMotion,limits});checkpoint();runnerScene=runnerSceneKey();}if(runnerScene!==runnerSceneKey()){runnerAbort();throw Error("Scene changed; prepare a new session");}pauseVirtual();stopPlayback();runnerShow(dawRunner.start());const token=++dawRunToken;let last=null;function frame(now){if(token!==dawRunToken)return;try{if(c!==virtualCurrent()||runnerScene!==runnerSceneKey())throw Error("Scene or controller configuration changed");const r=dawRunner.step(last===null?0:Math.min(100,now-last));last=now;const state=c.snapshot();if(state.pose){pose={...state.pose};renderPose();draw();}$("virtual-status").textContent=JSON.stringify(state,null,2);dawShow(session.status());runnerShow(r);if(r.mode==="running")requestAnimationFrame(frame);}catch(e){runnerAbort();$("daw-run-status").textContent=e.message;}}requestAnimationFrame(frame);});
$("daw-pause").onclick=()=>{if(dawRunner){dawRunToken++;runnerShow(dawRunner.pause());}};
$("daw-abort").onclick=runnerAbort;
let mockTransport=OMBMockDawTransportV09.create(),mockSession=null;
function mockRender(message=""){const s=mockTransport.status();$("mock-status").textContent=(s.connected?"Connected (mock)":"Disconnected")+" — "+s.markers.length+" simulated markers; no audio."+ (message?" "+message:"");}
function mockSync(s){try{if(mockSession!==dawSession){const connected=mockTransport.status().connected;mockTransport=OMBMockDawTransportV09.create();mockSession=dawSession;if(connected)mockTransport.connect();}if(mockTransport.status().connected){for(const [index,r] of s.results.entries())mockTransport.publish({id:"capture-"+index,index,preset:r.preset});}mockRender();}catch(e){mockRender(e.message);}}
$("mock-connect").onclick=()=>{mockTransport.connect();if(dawSession)mockSync(dawSession.status());else mockRender();};
$("mock-disconnect").onclick=()=>{mockTransport.disconnect();mockRender();};
$("mock-reset").onclick=()=>{
 const connected=mockTransport.status().connected;
 mockTransport=OMBMockDawTransportV09.create();
 if(connected)mockTransport.connect();
 mockRender("Markers cleared. Sync or the next session update can replay captures.");
};
$("mock-sync").onclick=()=>{if(dawSession)mockSync(dawSession.status());else mockRender("Prepare a session first.");};
let dawExchange=null;
function exchangeAction(fn){try{fn();}catch(e){$("exchange-status").textContent=e.message;}}
// Sidecar publication is independent of automatic live-session replay.
let sidecarPublication=null;
$("mock-publish").onclick=()=>{
 const output=$("mock-publication");
 try{
  if(!mockTransport.status().connected)throw Error("Connect mock first.");
  const data=exchangeCurrent();
  if(!data.takes.length)throw Error("No capture markers in this sidecar.");
  if(data.takes.length>1024)throw Error("Mock marker limit reached.");
  const source=JSON.stringify(data.checkpoint);
  if(sidecarPublication&&sidecarPublication.source!==source)
   throw Error("Different checkpoint. Clear sidecar markers first.");
  if(!sidecarPublication){
   const transport=OMBMockDawTransportV09.create();
   transport.connect();
   for(const t of data.takes)transport.publish({id:"capture-"+t.index,index:t.index,preset:t.preset});
   sidecarPublication={source,markers:transport.disconnect().markers};
  }
  output.textContent="Simulated sidecar markers: "+sidecarPublication.markers.length+". No audio.\n"+
   sidecarPublication.markers.map(m=>(m.index+1)+". "+m.preset).join("\n");
 }catch(e){output.textContent=e.message+(sidecarPublication?" Previous publication retained.":"");}
};
$("mock-clear-publication").onclick=()=>{
 sidecarPublication=null;
 $("mock-publication").textContent="Sidecar markers cleared.";
};
function exchangeCurrent(){if(!dawExchange)throw Error("Create or import a sidecar first");return dawExchange;}
function exchangeSelect(){const t=dawExchange?.takes[Number($("exchange-take").value)];$("exchange-track").value=t?.track??"";$("exchange-label").value=t?.take??"";}
function exchangeRender(){const d=exchangeCurrent(),el=$("exchange-take"),old=el.value;el.replaceChildren(...d.takes.map(t=>new Option((t.index+1)+": "+t.preset+" — "+t.take,String(t.index))));if(d.takes.some(t=>String(t.index)===old))el.value=old;$("exchange-project").value=d.project;exchangeSelect();$("exchange-status").textContent=d.project+" — "+d.takes.length+" virtual capture markers; no audio.";}
$("exchange-create").onclick=()=>exchangeAction(()=>{if(runnerOwnsController())throw Error("Finish or abort automatic session first");dawExchange=OMBDawExchangeV09.create($("exchange-project").value,dawCurrent().checkpoint(OMBSessionCheckpointV09),OMBPositionPresetsV09,OMBSessionCheckpointV09);exchangeRender();});
$("exchange-take").onchange=exchangeSelect;
$("exchange-rename").onclick=()=>exchangeAction(()=>{const d=exchangeCurrent();if(!$("exchange-take").value)throw Error("Select a capture marker");dawExchange=OMBDawExchangeV09.rename({...d,project:$("exchange-project").value},Number($("exchange-take").value),$("exchange-track").value,$("exchange-label").value,OMBPositionPresetsV09,OMBSessionCheckpointV09);exchangeRender();});
$("exchange-export").onclick=()=>exchangeAction(()=>{const d=OMBDawExchangeV09.validate({...exchangeCurrent(),project:$("exchange-project").value},OMBPositionPresetsV09,OMBSessionCheckpointV09);downloadBom(JSON.stringify(d,null,2),"openmicbot-daw-sidecar.json","application/json");});
$("exchange-import").onchange=async()=>{const el=$("exchange-import"),file=el.files[0];try{if(!file)return;if(file.size>5000000)throw Error("Sidecar too large");dawExchange=OMBDawExchangeV09.validate(JSON.parse(await file.text()),OMBPositionPresetsV09,OMBSessionCheckpointV09);exchangeRender();}catch(e){$("exchange-status").textContent=e.message;}finally{el.value="";}};
function driveAction(fn){try{fn();}catch(e){$("drive-status").textContent=e.message;}}
function driveVector(id){return $(id).value.split(",").map(v=>v.trim()===""?NaN:Number(v));}
$("drive-save").onclick=()=>driveAction(()=>{const r={id:$("drive-id").value.trim(),kind:$("drive-kind").value,frame:$("drive-frame").value,size:driveVector("drive-size"),center:driveVector("drive-center"),yaw:finiteValue($("drive-yaw").value)};applyDrive([...driveRecords.filter(x=>x.id!==r.id),r]);});
$("drive-load").onclick=()=>driveAction(()=>{const r=driveRecords.find(x=>x.id===$("drive-select").value);if(!r)return;for(const k of ["id","kind","frame","yaw"])$("drive-"+k).value=r[k];$("drive-size").value=r.size.join(", ");$("drive-center").value=r.center.join(", ");});
$("drive-remove").onclick=()=>driveAction(()=>applyDrive(driveRecords.filter(r=>r.id!==$("drive-select").value)));
$("construction-import").onchange=()=>{const file=$("construction-import").files[0];$("construction-import").value="";if(!file)return;const reader=new FileReader();reader.onload=()=>assemblyAction(()=>{const data=JSON.parse(reader.result);if(data.schema!=="openmicbot-construction-review-v09")throw Error("Invalid construction file");const scene=OMBSceneProfileV09.normalize(data.scene,OMBConfig).scene;OMBBomV09.placedAssembly(data.assembly);OMBBomV09.validateStock(data.inventory);OMBBomV09.driveComponents(data.drive_components??[]);requireCleanInventory();applySavedScene(scene);inventoryPast.length=inventoryFuture.length=0;bomStock=data.inventory;renderBomEditor();applyAssembly(data.assembly);applyDrive(data.drive_components??[]);});reader.readAsText(file);};
function assemblyStep(delta){assemblyAction(()=>{const select=$("assembly-select");if(!assemblyRecords.length){$("assembly-step-status").textContent="Add a reference plate first.";return;}select.selectedIndex=Math.max(0,Math.min(assemblyRecords.length-1,select.selectedIndex+delta));$("assembly-load").click();const r=assemblyRecords[select.selectedIndex];$("assembly-step-status").textContent="Review "+(select.selectedIndex+1)+" of "+assemblyRecords.length+": "+r.id+" — verify mating surface, hole pattern, fastener engagement and clearance.";const focus=document.querySelector("[data-twin-focus]");if(focus&&Array.from(focus.options).some(o=>o.value===r.id)){focus.value=r.id;focus.dispatchEvent(new Event("change"));}});}
$("assembly-step-prev").onclick=()=>assemblyStep(-1);
$("assembly-step-next").onclick=()=>assemblyStep(1);
$("assembly-datums").onclick=()=>assemblyAction(()=>{const report=OMBGeometryV09.sceneCheck(sceneForCurrent(),OMBGeometryContractV09,pose);const rows=OMBBomV09.mountingReview(assemblyRecords,pose,report.aabbs_mm);$("assembly-datum-result").textContent=rows.flatMap(p=>p.holes.map(h=>h.id+": "+h.center.map(v=>v.toFixed(2)).join(", ")+" mm; envelope candidates: "+(h.possible_mates.join(", ")||"none"))).join("\n")||"No plates to review.";});
$("assembly-clearance").onclick=()=>assemblyAction(()=>{const report=OMBGeometryV09.sceneCheck(sceneForCurrent(),OMBGeometryContractV09,pose);const rows=OMBBomV09.plateClearances(assemblyRecords,pose,report.aabbs_mm);$("assembly-clearance-result").textContent=rows.length?rows.slice(0,20).map(r=>r.id+": "+r.distance_mm.toFixed(2)+" mm (AABB estimate)").join("\n"):"No plate pairs to review.";});
$("construction-report").onclick=()=>assemblyAction(()=>{const scene=sceneForCurrent(),report=OMBGeometryV09.sceneCheck(scene,OMBGeometryContractV09,pose);const data={schema:"openmicbot-construction-review-v09",scene:{...scene,pose:clone(pose)},assembly:assemblyRecords,drive_components:driveRecords,inventory:bomStock,bom:currentBom(),drive_review:OMBBomV09.driveReview(driveRecords,assemblyRecords,pose,report.aabbs_mm),mounting_review:OMBBomV09.mountingReview(assemblyRecords,pose,report.aabbs_mm),plate_clearances:OMBBomV09.plateClearances(assemblyRecords,pose,report.aabbs_mm),plate_conflicts:OMBBomV09.plateConflicts(assemblyRecords,pose,report.aabbs_mm),geometry:report,motion:currentMotion(),physically_verified:false,safe_motion_approved:false};downloadBom(JSON.stringify(data,null,2),"openmicbot-construction-review.json","application/json");});
$("assembly-import").onchange=()=>{const file=$("assembly-import").files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>assemblyAction(()=>{const data=JSON.parse(reader.result);if(data.kind!=="reference_assembly")throw Error("Invalid assembly file");applyAssembly(data.records);});reader.readAsText(file);};
const mountFields=["width","height","thickness","hole_spacing_x","hole_spacing_y","hole_diameter","edge_margin"];
function mountInput(){return Object.fromEntries(mountFields.map(k=>[k,finiteValue($("mount-"+k).value)]));}
function renderMount(){
 const c=$("mount-preview"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);
 $("mount-scad").disabled=$("mount-json").disabled=true;
 try{
  const input=mountInput(),a=OMBBomV09.assemblyReference(input,finiteValue($("mount-gap").value)),p=a.plate;
  const scale=Math.min(480/(p.width+p.height*.5),300/(p.height*.7+p.width*.3+p.thickness+a.gap_mm));
  const project=(x,y,z)=>[320+scale*(x*.866-y*.5),230+scale*(x*.3+y*.52-z)];
  function poly(points,fill){ctx.beginPath();points.forEach((v,i)=>{const q=project(...v);if(i)ctx.lineTo(...q);else ctx.moveTo(...q);});ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle="#72838a";ctx.stroke();}
  const w=p.width/2,h=p.height/2,t=p.thickness/2;
  poly([[-w,h,-t],[w,h,-t],[w,h,t],[-w,h,t]],"#53636a");
  poly([[w,-h,-t],[w,h,-t],[w,h,t],[w,-h,t]],"#39484e");
  poly([[-w,-h,t],[w,-h,t],[w,h,t],[-w,h,t]],"#aab8bc");
  for(const axis of a.axes){const [x,y,z]=axis.center,r=axis.diameter/2;
   poly(Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24),t]),"#263238");
   const q=project(x,y,z),b=project(x,y,t);ctx.beginPath();ctx.moveTo(...b);ctx.lineTo(...q);ctx.strokeStyle="#087e79";ctx.stroke();ctx.fillStyle="#087e79";ctx.beginPath();ctx.arc(...q,3,0,Math.PI*2);ctx.fill();
  }
  $("mount-status").textContent="M-01: "+p.width+" × "+p.height+" × "+p.thickness+" mm; 4 hole datums. Concept only.";
  $("mount-scad").disabled=$("mount-json").disabled=false;
 }catch(e){$("mount-status").textContent=e.message;}
}
for(const k of [...mountFields,"gap"])$("mount-"+k).oninput=renderMount;
$("mount-scad").onclick=()=>{try{downloadBom(OMBBomV09.plateScad(mountInput()),"M-01-reference.scad","text/plain");}catch(e){$("mount-status").textContent=e.message;}};
$("mount-json").onclick=()=>{try{downloadBom(JSON.stringify(OMBBomV09.assemblyReference(mountInput(),finiteValue($("mount-gap").value)),null,2),"M-01-reference.json","application/json");}catch(e){$("mount-status").textContent=e.message;}};
// The recording lock protects the local preview. It never commands hardware.
const lockKey="openmicbot.record-lock.v1";
function setRecordingLock(locked){
 const mode=workspace.mode;
 if(locked){
  stopPlayback();
  pauseVirtual();
  if(dawRunner?.status().mode==="running")$("daw-pause").click();
  drag=null;
  sliderStart=null;
  if(pickAim.getAttribute("aria-pressed")==="true")pickAim.onclick();
  syncPose();
  $("quick-feedback").textContent="";
  workspace.highlight(-1);
 }
 recordingLocked=locked;
 document.body.classList.toggle("record-locked",locked);
 $("record-lock").setAttribute("aria-pressed",String(locked));
 $("lock-label").textContent=locked?tr("Unlock","Lås upp"):tr("Lock position","Lås position");
 $("lock-banner").hidden=!locked;
 $("lock-note").textContent=[speakerName(Number(lastTarget)),$("mic").value,
  tr("Distance ","Avstånd ")+pose.z+" mm",pose.a+"°"].join(" · ");
 $("record-lock").title=locked?tr("Unlock to edit","Lås upp för att ändra"):tr("Prevent accidental edits while recording","Förhindra ändringar under inspelning");
 document.querySelector(".control-header>a").inert=locked;
 for(const el of document.querySelectorAll("aside,#positions,#aim-map,#fine-adjustments,#comparison,.gear,#mic-picks,.distance,#angles,#aim-points")){
  el.inert=locked;
 }
 try{
  if(locked){
   const scene=JSON.parse(OMBSceneProfileV09.exported({...sceneForCurrent(),pose:clone(pose)},OMBConfig));
   sessionStorage.setItem(lockKey,JSON.stringify({scene,profile:$("profile").value,target:lastTarget}));
  }else sessionStorage.removeItem(lockKey);
 }catch{
  if(locked)$("lock-note").textContent+=tr(" · Lock lasts until reload"," · Låset gäller tills sidan laddas om");
 }
 history.replaceState(null,"","#position-title");
 workspace.route();
 if(mode!=="both")workspace.selectMode(mode);
 $("record-lock").focus({preventScroll:true});
}
function restoreRecordingLock(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(lockKey));
  if(!saved)return;
  const {scene}=OMBSceneProfileV09.normalize(saved.scene,OMBConfig);
  if(!scene.rig.speakers[Number(saved.target)])return;
  applyHistoryState({config:scene.rig,pose:scene.pose,capsuleOffset:scene.manual_capsule_offset_mm,
   mic:scene.microphone,connector:scene.connector,target:saved.target,
   profile:Object.hasOwnProperty.call(OMBPresetProfiles,saved.profile)?saved.profile:"demo"});
  setRecordingLock(true);
 }catch{
  $("quick-feedback").textContent=tr("Lock could not be restored. Check the position.","Låset kunde inte återställas. Kontrollera positionen.");
 }
}
$("record-lock").onclick=()=>{
 if(!recordingLocked){setRecordingLock(true);return;}
 $("unlock-dialog").showModal();
 $("keep-locked").focus();
};
$("keep-locked").onclick=()=>$("unlock-dialog").close();
$("confirm-unlock").onclick=()=>{
 $("unlock-dialog").close();
 setRecordingLock(false);
};
// Block controls even when a keyboard shortcut, a deep link or a captured
// pointer would otherwise bypass the hidden editing panels.
for(const type of ["click","pointerdown","pointermove","pointerup","input","change","keydown","dblclick"]){
 document.addEventListener(type,event=>{
  if(!recordingLocked||!(event.target instanceof Element))return;
  if(event.target.closest("#record-lock,#unlock-dialog,#view-tabs,#quick-save,#save-dialog,#near-warning,#warningPanel,#review-title,#looks,#close-up,#whole,#view,#twin-canvas,#canvas,[data-twin-camera-reset],.status-section>summary"))return;
  if(type==="keydown"&&["Tab","Escape"].includes(event.key))return;
  event.preventDefault();
  event.stopImmediatePropagation();
 },true);
}
renderBomEditor();
refreshSaved();
resetProfile("demo",false);
restorePreview();
restoreRecordingLock();
studioSession=createStudioSession({tr,snapshot,locked:()=>recordingLocked,recall:previewSaved,
 restore:state=>{checkpoint();applyHistoryState(state);}
});
studioSession.render();renderCards();
showBom();
updateHistoryButtons();
})();
