(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBVirtualLinkV09=api;})(globalThis,function(){
"use strict";
function create(adapter,controller,timeout=1000){if(!adapter||typeof adapter.handle!=="function"||!controller||typeof controller.stop!=="function"||!Number.isFinite(timeout)||timeout<=0||timeout>60000)throw Error("Invalid virtual link");let mode="disconnected",elapsed=0,reason=null;
function status(){return {mode,elapsed_ms:elapsed,timeout_ms:timeout,reason,virtual_only:true,safe_motion_approved:false};}
function fault(message){mode="fault";reason=message;controller.stop(message);return status();}
function connect(){if(mode==="fault")throw Error("Reset fault before reconnect");mode="connected";elapsed=0;return status();}
function disconnect(){if(mode==="connected")return fault("Virtual link disconnected");return status();}
function advance(ms){if(!Number.isFinite(ms)||ms<0)throw Error("Invalid elapsed time");if(mode==="connected"){elapsed+=ms;if(elapsed>=timeout)return fault("Virtual link watchdog expired");}return status();}
function heartbeat(){if(mode!=="connected")throw Error("Virtual link unavailable");elapsed=0;return status();}
function request(message){if(mode!=="connected")throw Error("Virtual link unavailable");try{const response=adapter.handle(message);const parsed=JSON.parse(response);if(!parsed||typeof parsed.ok!=="boolean")throw Error("Invalid response");heartbeat();return response;}catch(e){fault("Virtual transport failure");throw e;}}
function reset(){if(mode!=="fault")throw Error("No link fault");mode="disconnected";elapsed=0;reason=null;return status();}
return {status,connect,disconnect,advance,heartbeat,request,reset};}
return {create};
});
