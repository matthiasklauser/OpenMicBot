/* OpenMicBot v0.9 — XYZA Studio using the shared v0.9 geometry kernel.
 * No browser API for motor control; all motion is a reference-only preview.
 */
(function(){"use strict";
const $=id=>document.getElementById(id);
const clone=o=>JSON.parse(JSON.stringify(o));
const axes=["x","y","z","a"],variants=["SM57","MD421","e906"];
const sceneSchema="openmicbot.scene.v0.9";
let rig=clone(OMBPresetProfiles.vertical_2x12),pose={x:0,y:175,z:50,a:0},start=null;
let offset=[0,0,0],profileKey="vertical_2x12";
const contract=OMBGeometryContractV09;
function currentScene(){return {schema:sceneSchema,units:"mm",verified:false,hardware_enabled:false,
 rig:clone(rig),microphone:$("mic").value,connector:$("plug").value,
 manual_capsule_offset_mm:clone(offset),pose:clone(pose)};}
function finite(v){return typeof v==="number"&&Number.isFinite(v);}
function makeField(id,text,value,change){
 const label=document.createElement("label");
 label.htmlFor=id;label.textContent=text;
 const node=document.createElement("input");node.id=id;node.type="number";node.step="any";node.value=value;
 node.onchange=()=>{const v=node.value.trim()===""?NaN:Number(node.value);
   if(!finite(v)){message("Enter a finite number for "+text+".");return;}
   change(v);start=null;$("check").disabled=true;draw();};
 label.append(node);return label;
}
function updateSpeakers(){
 const select=$("speaker");select.replaceChildren();
 rig.speakers.forEach((s,i)=>{const o=document.createElement("option");o.value=String(i);
 o.textContent="Speaker "+(i+1)+" ("+s.x+", "+s.y+" mm)";select.append(o);});
}
function controls(){
 const target=$("sliders");target.replaceChildren();
 for(const a of axes){
  const [lo,hi]=rig.travel[a];
  const wrap=document.createElement("label");wrap.className="axis-control";
  const text=document.createElement("span");text.textContent=a.toUpperCase()+" · "+({x:"Horizontal",y:"Vertical",z:"Depth",a:"Yaw"}[a]);
  const out=document.createElement("output");out.id=a+"out";
  const range=document.createElement("input");range.type="range";range.id=a;
  range.min=lo;range.max=hi;range.step=a==="a"?1:1;range.value=Math.max(lo,Math.min(hi,pose[a]));
  pose[a]=Number(range.value);
  range.setAttribute("aria-label",a.toUpperCase()+" reference position");
  range.oninput=()=>{pose[a]=Number(range.value);draw();};
  wrap.append(text,out,range);target.append(wrap);
 }
 const enc=$("enclosure");enc.replaceChildren();
 for(const [id,title] of [["width","Inner width (mm)"],["height","Inner height (mm)"],
                            ["depth","Grille-to-rear depth (mm)"],["margin","Clearance margin (mm)"]]){
  enc.append(makeField("enclosure-"+id,title,rig.enclosure[id],v=>{rig.enclosure[id]=v;}));
 }
 const adjustment=$("offset-controls");adjustment.replaceChildren();
 for(const [i,name] of ["X lateral offset (mm)","Y vertical offset (mm)",
                         "Z longitudinal offset (mm)"].entries()){
  adjustment.append(makeField("offset-"+i,name,offset[i],v=>{offset[i]=v;}));
 }
 updateSpeakers();
}
function reset(key){
 profileKey=key;rig=clone(OMBPresetProfiles[key]);const target=rig.speakers[rig.speakers.length-1];
 pose={x:target.x,y:target.y,z:(rig.travel.z[0]+rig.travel.z[1])/2,a:0};
 offset=[0,0,0];start=null;$("check").disabled=true;controls();draw();message("Loaded an illustrative "+rig.label+". No real measurements are implied.");
}
function setProfileFromFile(raw){
 const parsed=OMBSceneProfileV09.normalize(raw);
 const sc=parsed.scene;
 rig=clone(sc.rig);pose=clone(sc.pose);offset=clone(sc.manual_capsule_offset_mm);
 $("mic").value=sc.microphone;$("plug").value=sc.connector;
 profileKey="custom";$("profile").value="custom";
 start=null;$("check").disabled=true;controls();draw();
 message(parsed.warnings.length?parsed.warnings.join(" "):"Imported offline scene. Geometry remains unverified.");
}
function message(txt){$("move").textContent=txt;}
const canvas=$("scene"),ctx=canvas.getContext("2d");
function worldToScreen(p){const [x,y,z]=p,v=$("view").value,
 w=rig.enclosure.width,h=rig.enclosure.height,d=rig.enclosure.depth;
 const width=v==="side"?d:v==="iso"?w+d*.58:w;
 const height=v==="top"?d:v==="iso"?h+d*.23:h;
 const scale=Math.min(750/Math.max(1,width),530/Math.max(1,height));
 let X,Y;
 if(v==="front"){X=x;Y=-y;}
 else if(v==="top"){X=x;Y=z-d/2;}
 else if(v==="side"){X=z-d/2;Y=-y;}
 else{X=x+.58*(z-d/2);Y=-y+.23*(z-d/2);}
 return [450+X*scale,320+Y*scale];
}
function poly(vertices,color,fill){
 ctx.beginPath();vertices.forEach((v,i)=>{const [x,y]=worldToScreen(v);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
 ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
}
function aabbVertices(b){const [x0,y0,z0]=b.min,[x1,y1,z1]=b.max;
 return [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]];}
function gridOutline(){
 const {width:w,height:h,depth:d}=rig.enclosure;
 for(const z of [0,d])poly([[-w/2,-h/2,z],[w/2,-h/2,z],[w/2,h/2,z],[-w/2,h/2,z]],"#647987");
 for(const y of [-h/2,h/2])for(const x of [-w/2,w/2]){
  const a=worldToScreen([x,y,0]),b=worldToScreen([x,y,d]);
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle="#506b79";ctx.stroke();
 }
}
function draw(){
 const err=OMBConfig.validate(rig),status=$("status");
 ctx.clearRect(0,0,canvas.width,canvas.height);
 axes.forEach(a=>{const out=$(a+"out");if(out)out.textContent=pose[a]+(a==="a"?"°":" mm");});
 if(err.length){status.className="warnings";status.textContent="Invalid profile: "+err.join("; ");
  $("save").disabled=true;return;}
 let report;
 try{report=OMBGeometryV09.sceneCheck(currentScene(),contract,pose);}
 catch(e){status.className="warnings";status.textContent="Reference model invalid: "+e.message;$("save").disabled=true;return;}
 $("save").disabled=false;
 gridOutline();
 if($("view").value!=="top"&&$("view").value!=="side")
  for(const s of rig.speakers){
   const pts=Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return [
      s.x+s.diameter/2*Math.cos(a),s.y+s.diameter/2*Math.sin(a),1];});
   poly(pts,"#7196a5","#30435375");
  }
 for(const [name,b] of Object.entries(report.aabbs_mm)){
   if(!$("portal").checked&&!["microphone","xlr","xlr_elbow"].includes(name))continue;
   if(!$("connectors").checked&&name.startsWith("xlr"))continue;
   const color=name==="microphone"?"#EEF6FA":name.startsWith("xlr")?"#F2B35D":"#69D5B9";
   poly(aabbVertices(b),color,name==="microphone"?"#a8b7c03b":name.startsWith("xlr")?"#F2B35D3b":"#69D5B917");
 }
 const xy=worldToScreen(report.nominal_yaw_axis_world_mm);
 ctx.beginPath();ctx.arc(xy[0],xy[1],5,0,Math.PI*2);ctx.fillStyle="#69D5B9";ctx.fill();
 ctx.fillStyle="#EEF6FA";ctx.font="12px system-ui";ctx.fillText("Nominal yaw axis",xy[0]+8,xy[1]-10);
 const hits=report.warnings;
 status.className=hits.length?"warnings":"";
 status.textContent=hits.length?
  "Reference warnings ("+hits.length+"):\n"+hits.join("\n")+"\nNo motion safety approval.":
  "No external reference warnings at this pose. Real holders, cable and internal mechanical clashes are not checked. NOT approved for physical motion.";
 $("scene-note").textContent=rig.label+" · "+rig.speakers.length+" speakers · "+rig.enclosure.width+" × "+rig.enclosure.height+" × "+rig.enclosure.depth+" mm · reference-only.";
}
const profiles=$("profile");for(const [id,p] of Object.entries(OMBPresetProfiles)){
 const op=document.createElement("option");op.value=id;op.textContent=p.label;profiles.append(op);}
const custom=document.createElement("option");custom.value="custom";custom.textContent="Imported custom scene";custom.disabled=true;profiles.append(custom);
profiles.value=profileKey;
profiles.onchange=()=>reset(profiles.value);
$("view").onchange=draw;
for(const id of ["portal","connectors"])$(id).onchange=draw;
for(const id of ["mic","plug"])$(id).onchange=()=>{start=null;$("check").disabled=true;draw();};
$("speaker").onchange=()=>{const s=rig.speakers[Number($("speaker").value)];if(s){
 pose.x=s.x;pose.y=s.y;controls();draw();}};
$("mark").onclick=()=>{start={pose:clone(pose),scene:JSON.stringify(currentScene())};
 $("check").disabled=false;message("Marked a starting pose. Change only the XYZA axes, then review the sampled move.");};
$("check").onclick=()=>{if(!start||start.scene!==JSON.stringify(currentScene())){
 // The snapshot includes pose. Ignore only the pose difference.
 if(!start){message("Mark a starting pose first.");return;}
 const old=JSON.parse(start.scene),now=currentScene();delete old.pose;delete now.pose;
 if(JSON.stringify(old)!==JSON.stringify(now)){message("Mic, connector or profile changed. Mark a new starting pose.");$("check").disabled=true;return;}
 }
 try{const r=OMBGeometryV09.sweep(currentScene(),contract,start.pose,pose);
 message(r.warnings.length?"Sampled warnings: "+r.warnings.join(" · ")+". Not a continuous proof.":
 "No warnings in "+r.samples+" sampled reference poses. Internal collisions and cable dynamics remain unverified.");}
 catch(e){message("Sampled reference move rejected: "+e.message);}
};
$("save").onclick=()=>{try{const data=OMBSceneProfileV09.exported(currentScene());const u=URL.createObjectURL(new Blob([data],{type:"application/json"}));
 const a=document.createElement("a");a.href=u;a.download="openmicbot-xyza-scene-v09.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
 catch(e){message("Export failed: "+e.message);}};
$("import").onchange=async()=>{const file=$("import").files[0];if(!file)return;
 try{setProfileFromFile(JSON.parse(await file.text()));}
 catch(e){message("Import rejected: "+e.message);}};
reset("vertical_2x12");
})();