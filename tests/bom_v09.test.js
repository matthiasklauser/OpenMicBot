const assert=require("node:assert/strict"),b=require("../software/bom_v09.js");
const rig={enclosure:{width:600,height:800},structure:{side_inset:20,top_inset:30,stage_length:100}};
const req=b.requirements(rig);assert.deepEqual(req[0].reference_lengths_mm,[740,740,560,560,560]);
assert.equal(b.reconcile(req,[])[0].shortfall,null);
assert.equal(b.reconcile(req,[{id:"extrusion",count:2,condition:"verified",evidence:"inspection"}])[0].shortfall,3);
assert.throws(()=>b.requirements({...rig,enclosure:{width:10,height:10}}));
assert.match(b.csv(b.reconcile(req,[])),/740;740;560/);
