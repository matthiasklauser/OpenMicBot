/* OpenMicBot Pivot Lab – offline design review, NOT hardware controls. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("scene"),ctx=canvas.getContext("2d");
const micData={SM57:{length:157,width:32,thickness:32,side:false},
  MD421:{length:215,width:49,thickness:46,side:false},
  e906:{length:134.1,width:55.1,thickness:34,side:true}};
const inputs=["mic","xlr","yaw","slide","lift","enclosureDepth"];
function state(){const s={};for(const id of inputs)s[id]=["yaw","slide","lift","enclosureDepth"].includes(id)?Number($(id).value):$(id).value;return s}
function line(a,b,color,width=2,dash=[]){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore()}
function rect(x,y,w,h,fill,stroke="#7a8591"){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=stroke;ctx.strokeRect(x,y,w,h)}
function text(str,x,y,size=12,color="#cad6df"){ctx.fillStyle=color;ctx.font=size+"px system-ui";ctx.fillText(str,x,y)}
function draw(){
 const s=state(),m=micData[s.mic],scale=1.15;
 canvas.width=760;canvas.height=420;ctx.clearRect(0,0,760,420);
 const left=[205,200],right=[535,190],a=s.yaw*Math.PI/180;
 text("TOP VIEW – microphone yaw",25,25,15);
 text("SIDE VIEW – vertical XLR clearance",405,25,15);
 rect(40,60,8,325,"#949da6");text("Speaker grille",22,402,11);
 // Top: depth axis is positive to right; left view rotated to match mic.
 rect(48,80,s.enclosureDepth*scale,2,"#5b6672"); 
 const pivot=[left[0],left[1]];
 const rearDepth=m.side?m.thickness:m.length;
 const wide=m.width;
 const xWidth=wide*scale;
 const depth=(m.side?m.thickness:m.length)*scale;
 ctx.save();ctx.translate(...pivot);ctx.rotate(a);
 rect(-xWidth/2,-12,xWidth,depth,m.side?"#9a697f":"#596775");
 rect(-23,-80,46,160,"#71839355");
 rect(-23,-20,46,95,"#43897d77");
 rect(-20,-20,40,40,"#4c9386");
 const rear=depth-12;
 if(m.side){rect(-14,-16,28,30,"#e4ad65")}else{
   rect(-12,rear,24,s.xlr==="Straight"?80:28,"#b0b9bf");
   if(s.xlr==="Right-angle")rect(0,rear+8,78,20,"#b0b9bf");
 }
 ctx.restore();
 ctx.beginPath();ctx.arc(...pivot,5,0,Math.PI*2);ctx.fillStyle="#77d8b8";ctx.fill();
 text("Yaw pivot",left[0]+12,left[1]-10,11);
 text("Speaker-facing direction ↑",45,65,11);
 // Side view: geometry in local height coordinates, stage fixed from bottom.
 const bx=535,base=330,zy=1.35;
 rect(bx-52,base-60*zy,104,60*zy,"#626d78");
 rect(bx-28,base-117*zy,56,8*zy,"#a4b2bc");
 rect(bx-26,base-126*zy,52,9*zy,"#429685");
 const center=base-(144+s.lift)*zy;
 if(m.side){
   rect(bx-m.width/2,center-m.length/2*zy,m.width,m.length*zy,"#8c6576");
   const lower=center+m.length/2*zy;
   rect(bx-11,lower,22,(s.xlr==="Straight"?55:28)*zy,"#d4ad72");
   if(s.xlr==="Right-angle")rect(bx,lower+18*zy,73,18,"#d4ad72");
   line([bx+80,lower+20*zy],[bx+115,lower+45*zy],"#d4ad72",3,[6,3]);
 }else{
   rect(bx-m.width/2,center-m.thickness/2*zy,m.width,m.thickness*zy,"#63798a");
   text("End-address mic: side height schematic",428,360,10);
 }
 line([410,base-60*zy],[715,base-60*zy],"#e39e8b",1,[4,4]);
 text("Cassette top (Z=60)",412,base-60*zy-6,11);
 text("Reference clip and XLR solids",412,401,11);
 const warnings=[];
 if(s.mic==="e906"){
   if(s.lift<40)warnings.push("e906 microphone body may intersect the adjustment rail");
   if(s.xlr==="Straight"&&s.lift<95)warnings.push("Straight e906 XLR may intersect the adjustment rail");
   if(s.xlr==="Right-angle"&&s.lift<68)warnings.push("Angled e906 XLR may intersect the adjustment rail");
   if(s.lift>80)warnings.push("Suggested 80 mm manual-height range exceeded");
 }
 if(s.enclosureDepth<rearDepth+65)warnings.push("Cabinet depth may be insufficient for body and connector");
 $("warning").textContent=warnings.length?"CONCEPT WARNING: "+warnings.join(" · "):
   "No threshold warning in illustrative 2D preview; NOT a clearance approval.";
 $("warning").className=warnings.length?"warn":"ok";
 for(const id of ["yaw","slide","lift","enclosureDepth"])$(id+"Value").textContent=$(id).value+" mm".replace(" mm",id==="yaw"?"°":" mm");
}
for(const id of inputs)$(id).addEventListener("input",draw);
$("export").addEventListener("click",()=>{
 const preset={kind:"openmicbot-pivot-design-review",not_safe_for_motion:true,...state()};
 const blob=new Blob([JSON.stringify(preset,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="openmicbot-pivot-review.json";a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
});
draw();
})();
