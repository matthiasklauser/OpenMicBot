/* Static, offline UX guardrails: not a substitute for browser/accessibility testing. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"../software");
const html=fs.readFileSync(path.join(root,"parametric_studio.html"),"utf8");
const js=fs.readFileSync(path.join(root,"parametric_studio.js"),"utf8");
const css=fs.readFileSync(path.join(root,"parametric_studio.css"),"utf8");
const get=id=>new RegExp('id="'+id+'"').test(html);
for(const id of ["profile","view","target","mic","connector","canvas","status","result",
 "speakers","enclosure","structure","travel","pose","reset","add","suggest","apply",
 "mark","sweep","save","import","undo","redo","warningDetails","manualOffset","savedName","savedSelect",
 "saveLocal","loadLocal","duplicateLocal","renameLocal","deleteLocal","storageStatus"])assert(get(id),"Missing essential control: "+id);
const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(scripts,["geometry_contract_v09.js","geometry_v09.js","scene_profile_v09.js","scene_manager_v09.js","rig_profiles.js","rig_presets.js","warning_details_v09.js","edit_history_v09.js","cable_proxy_v09.js","cable_motion_v09.js","cable_anchor_v09.js","cable_dynamic_v09.js","cable_route_v09.js","studio_materials_v09.js","studio_scene_v09.js","digital_twin_v09.js","bom_v09.js","virtual_motion_v09.js","virtual_protocol_v09.js","position_presets_v09.js","session_checkpoint_v09.js","virtual_daw_v09.js","session_runner_v09.js","daw_exchange_v09.js","mock_daw_transport_v09.js","virtual_link_v09.js","y_retention_review_v09.js","y_stop_envelope_v09.js","y_stop_proxy_v09.js","studio_language.js","studio_workspace.js","studio_session.js","take_library.js","parametric_studio.js"]);
for(const name of scripts)assert(fs.existsSync(path.join(root,name)),"Missing local script "+name);
assert(html.includes('href="parametric_studio.css"'));
assert(html.includes('lang="en"'));
assert(html.includes('aria-live="polite"'));
assert(html.includes('role="status"'));
assert(html.includes('for="profile"'));
assert(html.includes('type="button" class="primary" disabled'));
assert(html.includes('id="reset"'));
assert(html.includes('id="apply" type="button" disabled'));
assert(html.includes('<details>'));
assert(js.includes('window.confirm("Permanently delete'));
assert(js.includes("editHistory.undo"));
assert(js.includes("editHistory.redo"));
assert(js.includes("OMBWarningDetailsV09.explain"));
assert(js.includes('window.confirm("Overwrite'));
assert(css.includes(":focus-visible"));
assert(css.includes("prefers-reduced-motion"));
assert(css.includes("@media(max-width:620px)"));
assert(js.includes('remove.disabled=config.speakers.length<=1'));
assert(js.includes('$("add").disabled=config.speakers.length>=16'));
assert(js.includes('$("sweep").disabled=true'));
assert(js.includes('$("apply").disabled=true'));
assert(!/safe_motion_approved\s*:\s*true/.test(js));
assert(js.includes('safe_motion_approved:false')); // UI must not emit a fake safety pass.
for(const id of ["cable-points","cable-diameter","cable-radius","cable-review","cable-clear","cable-status"])assert(get(id),"Missing cable control "+id);
assert(js.includes("componentOverlaps(cable.segments,boxes)"));
assert(js.includes("possible overlap with"));
console.log("Parametric Studio UX static tests passed");

assert(js.includes("OMBCableMotionV09.review("));

for(const id of ["route-fixed","route-moving","route-length","route-suggest","route-select","route-status"])assert(get(id));
assert(js.includes("OMBCableRouteV09.suggest("));

assert(js.includes("OMBStudioSceneV09.render("));

assert(get("twin-canvas"));
assert(html.includes('type="module" src="digital_twin_ui.mjs"'));
assert(fs.existsSync(path.join(root,"vendor/three.module.min.js")));
assert(fs.readFileSync(path.join(root,"digital_twin_ui.mjs"),"utf8").includes('import("./vendor/three.module.min.js")'));

for(const id of ["virtual-home","virtual-queue","virtual-tick","virtual-stop","virtual-reset","virtual-status","virtual-log"])assert(get(id));
assert(js.includes("OMBVirtualMotionV09.create("));

for(const id of ["virtual-query","virtual-request","virtual-response"])assert(get(id));
assert(js.includes("virtualProtocol.handle(raw)"));

for(const id of ["position-name","position-save","position-select","position-target","position-queue","position-remove","position-export","position-import","position-status"])assert(get(id));
assert(js.includes("OMBPositionPresetsV09.validate("));

for(const id of ["position-review","position-review-export","position-review-result"])assert(get(id));
assert(js.includes("presetPath(c.pose,p)"));assert(js.includes("if(r.geometry.warnings.length)throw Error"));

assert(js.includes("if(r.cable?.warnings.length)throw Error"));assert(js.includes("report:r.geometry};draw()"));

for(const id of ["daw-a","daw-b","daw-load","daw-next","daw-capture","daw-export","daw-clear","daw-status"])assert(get(id));

for(const id of ["daw-checkpoint","daw-import"])assert(get(id));

for(const id of ["daw-settle","daw-run","daw-pause","daw-abort","daw-progress","daw-run-status"])assert(get(id));

for(const id of ["exchange-project","exchange-create","exchange-take","exchange-track","exchange-label","exchange-rename","exchange-export","exchange-import","exchange-status"])assert(get(id));

for(const id of ["mock-connect","mock-disconnect","mock-sync","mock-status"])assert(get(id));

for(const id of ["link-timeout","link-disconnect","link-reset","link-status"])assert(get(id));

for(const id of ["retention-mass","retention-drop","retention-review","retention-export","retention-status"])assert(get(id));

for(const id of ["stop-guide_min_mm","stop-guide_max_mm","stop-carriage_below_mm","stop-carriage_above_mm","stop-travel_min_mm","stop-travel_max_mm","stop-lower_stop_mm","stop-upper_stop_mm","stop-reserve_mm","stop-review","stop-export","stop-status"])assert(get(id));

assert(get("stop-schematic"));

for(const id of ["proxy-center_x_mm","proxy-center_z_mm","proxy-carriage_width_mm","proxy-carriage_depth_mm","proxy-stop_width_mm","proxy-stop_depth_mm","proxy-stop_thickness_mm","proxy-review","proxy-export","proxy-status"])assert(get(id));

assert(get("proxy-overlap"));

for(const id of ["proxy-sweep","proxy-bom","proxy-hole-x","proxy-hole-z","proxy-hole-d","proxy-hole-edge","proxy-mount","proxy-mount-export","proxy-assembly-status"])assert(get(id));
