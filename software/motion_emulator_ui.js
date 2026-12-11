/* OpenMicBot offline emulator UI. Intentionally no serial, USB, fetch, timers or hardware actions. */
(function(){"use strict";
const $=id=>document.getElementById(id);
const {Emulator,STATES}=OMBMotionSimulation;
const controller=new Emulator();let time=0;
const picker=$("preset");
for(const [id,p] of Object.entries(OMBPresetProfiles)){
 const op=document.createElement("option");op.value=id;op.textContent=p.label;picker.append(op);
}
picker.value="vertical_2x12";
function virtualConfig(){
 const p=OMBPresetProfiles[picker.value];
 return {simulation_only:true,physically_verified:false,hardware_enabled:false,
  travel:JSON.parse(JSON.stringify(p.travel)),
  rate:{x:50,y:45,z:12,a:25},watchdog_ms:2000,minimum_move_ms:100};
}
function feedback(message){
 const snap=controller.snapshot();
 $("state").textContent=snap.state+(snap.moving?" · Virtual movement in progress":"")+
  (snap.fault?" · "+snap.fault:"");
 $("clock").textContent="Clock: "+time+" ms";
 $("output").textContent=message+"\nVirtual XYZA: "+(snap.pose?Object.entries(snap.pose).map(([a,v])=>a.toUpperCase()+" "+v.toFixed(2)).join(" · "):"not homed")+
  "\nNo motors connected · No safety approval";
 $("history").textContent=snap.events.slice(-10).map(e=>e.event+" "+JSON.stringify(e.detail)).join("\n");
 $("connect").disabled=snap.state!==STATES.DISCONNECTED;
 $("home").disabled=snap.state!==STATES.UNHOMED;
 $("move").disabled=snap.state!==STATES.SIMULATED;
 $("advance").disabled=snap.state!==STATES.SIMULATED;
 $("heartbeat").disabled=snap.state!==STATES.SIMULATED;
 $("stop").disabled=snap.state!==STATES.SIMULATED;
 $("fault").disabled=snap.state!==STATES.SIMULATED;
 $("reset").disabled=snap.state!==STATES.FAULTED;
 $("disconnect").disabled=snap.state===STATES.DISCONNECTED;
 picker.disabled=snap.state!==STATES.DISCONNECTED;
}
function execute(label,fn){
 try{fn();feedback(label);}catch(err){feedback("REFUSED: "+err.message);}
}
$("connect").onclick=()=>execute("Virtual rig connected.",()=>controller.connectVirtual(virtualConfig(),time));
$("home").onclick=()=>execute("Virtual axes homed to simulated minima.",()=>controller.homeVirtual(time));
$("move").onclick=()=>execute("Virtual move requested.",()=>{
 const pose={};for(const k of ["x","y","z","a"]){const raw=$(k).value;if(!raw.trim())throw Error("Missing "+k);pose[k]=Number(raw);}
 const duration=Number($("duration").value);controller.moveTo(pose,duration,time);
});
$("advance").onclick=()=>execute("Advanced virtual clock by 250 ms.",()=>{time+=250;controller.tick(time)});
$("heartbeat").onclick=()=>execute("Virtual watchdog heartbeat received.",()=>controller.heartbeat(time));
$("stop").onclick=()=>execute("Virtual motion stopped.",()=>controller.stop(time));
$("fault").onclick=()=>execute("Virtual motor stall injected.",()=>controller.injectFault("motor_stall",time));
$("reset").onclick=()=>execute("Fault reset; new virtual homing required.",()=>controller.resetFault(time));
$("disconnect").onclick=()=>execute("Virtual rig disconnected.",()=>controller.disconnect(time));
picker.onchange=()=>feedback("Virtual cabinet preset selected. No physical calibration.");
feedback("Select a virtual rig, then connect and home the simulated axes.");
})();
