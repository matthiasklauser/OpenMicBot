const assert=require("node:assert/strict");
const {Emulator,STATES,validateVirtualCalibration}=require("../software/motion_emulator.js");
const original={simulation_only:true,hardware_enabled:false,physically_verified:false,
 travel:{x:[-120,120],y:[-240,240],z:[30,96],a:[-60,60]},
 rate:{x:50,y:50,z:15,a:30},watchdog_ms:2000,minimum_move_ms:100};
const virtual=()=>JSON.parse(JSON.stringify(original));
let count=0;function test(label,fn){fn();count++;}
test("starts_disconnected",()=>{const e=new Emulator();assert.equal(e.state,STATES.DISCONNECTED);assert.equal(e.snapshot().hardware_connected,false);});
test("no_real_calibration_or_hardware",()=>{for(const key of ["simulation_only","hardware_enabled","physically_verified"]){let v=virtual();v[key]=!v[key];assert.throws(()=>validateVirtualCalibration(v));}});
test("no_homing_before_connect",()=>assert.throws(()=>new Emulator().homeVirtual(0)));
test("cannot_move_before_virtual_home",()=>{const e=new Emulator();e.connectVirtual(virtual());assert.throws(()=>e.moveTo({x:0,y:0,z:30,a:0},1000,0));});
test("virtual_homing",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(5);assert.equal(e.state,STATES.SIMULATED);assert.deepEqual(e.pose,{x:-120,y:-240,z:30,a:-60});});
test("linear_interpolation",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);let t={x:-110,y:-230,z:35,a:-50};e.moveTo(t,1000,0);e.tick(500);assert.equal(e.pose.x,-115);assert.equal(e.snapshot().moving,true);e.tick(1000);assert.deepEqual(e.pose,t);assert.equal(e.snapshot().moving,false);});
test("out_of_bounds_faults",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);assert.throws(()=>e.moveTo({x:999,y:0,z:30,a:0},10000,0));assert.equal(e.state,STATES.FAULTED);assert.equal(e.fault,"overtravel:x");});
test("rate_limit_faults",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);assert.throws(()=>e.moveTo({x:100,y:-240,z:30,a:-60},200,0));assert.equal(e.fault,"rate:x");});
test("watchdog_fault",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.tick(2001);assert.equal(e.fault,"watchdog");});
test("heartbeat_extends_watchdog",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.heartbeat(1900);e.tick(2200);assert.equal(e.state,STATES.SIMULATED);});
test("stop_keeps_current_virtual_pose",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.moveTo({x:-110,y:-240,z:30,a:-60},1000,0);e.tick(500);e.stop(500);assert.equal(e.pose.x,-115);assert.equal(e.snapshot().moving,false);});
test("injection_fault_reset_requires_new_home",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.injectFault("motor_stall",100);assert.equal(e.fault,"injected:motor_stall");e.resetFault(101);assert.equal(e.state,STATES.UNHOMED);assert.equal(e.pose,null);});
test("no_overlapping_moves",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.moveTo({x:-110,y:-240,z:30,a:-60},1000,0);assert.throws(()=>e.moveTo({x:-115,y:-240,z:30,a:-60},1000,0));});
test("reject_nonmonotonic_clock",()=>{const e=new Emulator();e.connectVirtual(virtual(),10);assert.throws(()=>e.homeVirtual(9));});
test("reject_nonfinite_values",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);assert.throws(()=>e.moveTo({x:NaN,y:-240,z:30,a:-60},1000,0));});
test("fault_cancel_and_no_approval",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.injectFault("cable_snag",100);assert.equal(e.snapshot().safe_motion_approved,false);assert.equal(e.snapshot().hardware_connected,false);});
test("virtual_disconnect",()=>{const e=new Emulator();e.connectVirtual(virtual());e.homeVirtual(0);e.disconnect(1);assert.equal(e.state,STATES.DISCONNECTED);assert.equal(e.config,null);});
console.log(count+" offline motion simulation tests passed");
