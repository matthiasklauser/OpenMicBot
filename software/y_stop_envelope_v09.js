(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBYStopEnvelopeV09=api;})(globalThis,function(){
"use strict";
const keys=["guide_min_mm","guide_max_mm","carriage_below_mm","carriage_above_mm","travel_min_mm","travel_max_mm","lower_stop_mm","upper_stop_mm","reserve_mm"];
function review(input){if(!input||typeof input!=="object")throw Error("Invalid input");const v={},missing=[];for(const k of keys){v[k]=input[k]??null;if(v[k]===null)missing.push(k);else if(!Number.isFinite(v[k])||( ["carriage_below_mm","carriage_above_mm","reserve_mm"].includes(k)&&v[k]<0))throw Error("Invalid "+k);}
const warnings=[];let margins=null;if(!missing.length){const {guide_min_mm:g0,guide_max_mm:g1,carriage_below_mm:b,carriage_above_mm:a,travel_min_mm:t0,travel_max_mm:t1,lower_stop_mm:l,upper_stop_mm:u,reserve_mm:r}=v;if(g0>=g1||t0>=t1||l>=u)throw Error("Invalid interval");margins={lower_guide:l-b-g0,upper_guide:g1-u-a,lower_travel:t0-l,upper_travel:u-t1};for(const [k,n] of Object.entries(margins)){if(!Number.isFinite(n))throw Error("Calculation overflow");if(n<r)warnings.push(k+" below requested reserve");}}
return {schema:"openmicbot.y-stop-envelope.v0.9",inputs:v,missing,margins_mm:margins,warnings,geometry_screen_pass:!missing.length&&!warnings.length,physically_verified:false,safe_motion_approved:false};}
return {review};
});
