const assert=require("node:assert/strict"),m=require("../software/studio_materials_v09.js");
for(const kind of Object.keys(m.materials)){const p=m.pixels(kind,32);assert.equal(p.length,4096);assert.deepEqual(p,m.pixels(kind,32));assert.ok(new Set(p).size>10);for(let i=3;i<p.length;i+=4)assert.equal(p[i],255);}
assert.notDeepEqual(m.pixels("wood"),m.pixels("tolex"));assert.throws(()=>m.pixels("unknown"));
