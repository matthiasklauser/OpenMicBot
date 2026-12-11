/* OpenMicBot issue #29. Pure offline simulator. NO machine/serial/USB/network code.
 * All time advances are explicit through tick(nowMs) with a monotonic test clock.
 * This module cannot authorize physical motion or inspect real mechanics.
 */
(function(root){"use strict";
const AXES=["x","y","z","a"];
const STATES=Object.freeze({DISCONNECTED:"Disconnected",UNHOMED:"Unhomed",
 SIMULATED:"Simulated",FAULTED:"Faulted"});
const finite=v=>typeof v==="number"&&Number.isFinite(v);
function copy(v){return JSON.parse(JSON.stringify(v));}
function validateVirtualCalibration(c){
 if(!c||typeof c!=="object"||c.simulation_only!==true||
    c.hardware_enabled!==false||c.physically_verified!==false)
   throw Error("Virtual calibration must explicitly forbid hardware");
 if(!c.travel||!c.rate)throw Error("Missing virtual travel or rate bounds");
 for(const a of AXES){
  const t=c.travel[a],v=c.rate[a];
  if(!Array.isArray(t)||t.length!==2||!t.every(finite)||t[0]>=t[1]||
     !finite(v)||v<=0)throw Error("Invalid virtual axis "+a);
 }
 if(!finite(c.watchdog_ms)||c.watchdog_ms<=0||
    !finite(c.minimum_move_ms)||c.minimum_move_ms<=0)
  throw Error("Invalid virtual watchdog/minimum duration");
 return copy(c);
}
class Emulator{
 constructor(){
  this.state=STATES.DISCONNECTED;this.config=null;
  this.pose=null;this.lastClock=null;this.lastHeartbeat=null;
  this.command=null;this.fault=null;this.log=[];
 }
 _record(event,detail={}){
  this.log.push({event,detail:copy(detail),simulated:true});
  if(this.log.length>100)this.log.shift();
 }
 _time(nowMs){
  if(!finite(nowMs)||nowMs<0||(this.lastClock!==null&&nowMs<this.lastClock))
    throw Error("Simulation clock must be nonnegative and monotonic");
  this.lastClock=nowMs;
 }
 connectVirtual(configuration,nowMs=0){
  if(this.state!==STATES.DISCONNECTED)throw Error("Disconnect before changing virtual rig");
  const config=validateVirtualCalibration(configuration);
  this._time(nowMs);this.config=config;this.state=STATES.UNHOMED;
  this.lastHeartbeat=nowMs;this.command=null;this.fault=null;
  this.pose=null;this._record("connect_virtual");
  return this.snapshot();
 }
 homeVirtual(nowMs){
  if(this.state!==STATES.UNHOMED)throw Error("Virtual homing requires Unhomed state");
  this._time(nowMs);
  this.pose={};for(const a of AXES)this.pose[a]=this.config.travel[a][0];
  this.state=STATES.SIMULATED;this.lastHeartbeat=nowMs;
  this._record("virtual_home",{pose:this.pose});
  return this.snapshot();
 }
 heartbeat(nowMs){
  if(this.state!==STATES.SIMULATED)throw Error("Heartbeat requires simulated mode");
  this._time(nowMs);
  if(this._watchdogExpired(nowMs)){this._fault("watchdog",nowMs);return this.snapshot();}
  this.lastHeartbeat=nowMs;this._record("heartbeat");return this.snapshot();
 }
 _watchdogExpired(nowMs){
  return this.lastHeartbeat!==null&&nowMs-this.lastHeartbeat>this.config.watchdog_ms;
 }
 _fault(reason,nowMs){
  this.command=null;this.state=STATES.FAULTED;
  this.fault=reason;this._record("fault",{reason,nowMs});
 }
 moveTo(target,durationMs,nowMs){
  if(this.state!==STATES.SIMULATED)throw Error("Virtual move requires simulated state");
  this.tick(nowMs);
  if(this.state!==STATES.SIMULATED)throw Error("Virtual move rejected after fault");
  if(this.command)throw Error("A virtual move is already active");
  if(!target||typeof target!=="object"||Object.keys(target).sort().join(",")!=="a,x,y,z")
    throw Error("Target requires exactly XYZA values");
  if(!finite(durationMs)||durationMs<this.config.minimum_move_ms)
    throw Error("Virtual move duration is too short");
  for(const a of AXES){
   const value=target[a],range=this.config.travel[a];
   if(!finite(value)||value<range[0]||value>range[1]){
    this._fault("overtravel:"+a,nowMs);
    throw Error("Virtual overtravel refused: "+a);
   }
   const speed=Math.abs(value-this.pose[a])/(durationMs/1000);
   if(speed>this.config.rate[a]+1e-8){
    this._fault("rate:"+a,nowMs);
    throw Error("Virtual rate limit exceeded: "+a);
   }
  }
  this.command={from:copy(this.pose),to:copy(target),
    start_ms:nowMs,duration_ms:durationMs};
  this._record("virtual_move_started",{to:target,duration_ms:durationMs});
  return this.snapshot();
 }
 tick(nowMs){
  this._time(nowMs);
  if(this.state!==STATES.SIMULATED)return this.snapshot();
  if(this._watchdogExpired(nowMs)){this._fault("watchdog",nowMs);return this.snapshot();}
  if(this.command){
   const m=this.command,alpha=Math.max(0,Math.min(1,(nowMs-m.start_ms)/m.duration_ms));
   for(const a of AXES)this.pose[a]=m.from[a]+(m.to[a]-m.from[a])*alpha;
   if(alpha>=1){this._record("virtual_move_complete",{to:m.to});this.command=null;}
  }
  return this.snapshot();
 }
 stop(nowMs){
  this._time(nowMs);
  if(this.state===STATES.SIMULATED){this.command=null;this._record("virtual_stop");}
  return this.snapshot();
 }
 injectFault(reason,nowMs){
  if(this.state!==STATES.SIMULATED)throw Error("Fault injection requires simulated mode");
  if(!["motor_stall","endstop","watchdog","cable_snag"].includes(reason))
   throw Error("Unknown virtual fault");
  this._time(nowMs);this._fault("injected:"+reason,nowMs);
  return this.snapshot();
 }
 resetFault(nowMs){
  if(this.state!==STATES.FAULTED)throw Error("Reset requires Faulted state");
  this._time(nowMs);this.state=STATES.UNHOMED;
  this.pose=null;this.command=null;this.fault=null;
  this.lastHeartbeat=nowMs;this._record("reset_to_unhomed");
  return this.snapshot();
 }
 disconnect(nowMs){
  this._time(nowMs);this.state=STATES.DISCONNECTED;this.command=null;
  this.pose=null;this.config=null;this.fault=null;this.lastHeartbeat=null;
  this._record("disconnect");
  return this.snapshot();
 }
 snapshot(){return {state:this.state,pose:this.pose?copy(this.pose):null,
  moving:!!this.command,fault:this.fault,last_clock_ms:this.lastClock,
  hardware_connected:false,safe_motion_approved:false,
  mode:"OFFLINE_SIMULATION_ONLY",events:copy(this.log)};}
}
const api={Emulator,STATES,validateVirtualCalibration};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBMotionSimulation=api;
})(this);
