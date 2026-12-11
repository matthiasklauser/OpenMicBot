/* Verify the migrated XYZA viewer loads the shared scene kernel only. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"../software");
const html=fs.readFileSync(path.join(root,"xyza_studio.html"),"utf8");
const sources=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(sources,["rig_profiles.js","rig_presets.js","geometry_contract_v09.js",
 "geometry_v09.js","scene_profile_v09.js","xyza_studio_v09.js"]);
for(const f of sources)assert(fs.existsSync(path.join(root,f)),f+" missing");
const js=fs.readFileSync(path.join(root,"xyza_studio_v09.js"),"utf8");
for(const i of ["scene","status","profile","speaker","mic","plug","save","import","offset-controls","mark","check"])
 assert(html.includes('id="'+i+'"'),"missing UI control "+i);
assert(js.includes("OMBGeometryV09.sceneCheck"));
assert(js.includes("OMBGeometryV09.sweep"));
assert(js.includes("OMBSceneProfileV09.normalize"));
assert(js.includes("OMBSceneProfileV09.exported"));
assert(!js.includes("OMB3.check")&&!js.includes("OMB4.audit"));
assert(html.includes('aria-live="polite"'));
assert(html.includes("Hardware disabled"));
assert(!/<script\s+src="https?:/i.test(html));
console.log("Shared v0.9 XYZA studio reference and offline asset tests passed");
