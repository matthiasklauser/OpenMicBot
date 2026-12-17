const assert=require("node:assert/strict"),p=require("../software/position_presets_v09.js"),m=require("../software/virtual_motion_v09.js"),v=require("../software/virtual_protocol_v09.js");
const empty={schema:p.schema,presets:[]},preset={id:"close",name:"Close mic",pose:{x:1,y:2,z:3,a:4}};
const lib=p.upsert(empty,preset);assert.equal(lib.presets[0].verified,false);assert.equal(p.upsert(lib,{...preset,name:"New"}).presets.length,1);assert.throws(()=>p.validate({schema:p.schema,presets:[preset,preset]}));assert.throws(()=>p.upsert(lib,{...preset,pose:{...preset.pose,x:NaN}}));assert.equal(p.remove(lib,"close").presets.length,0);
const c=m.create(Object.fromEntries(["x","y","z","a"].map(k=>[k,{min:-10,max:10,home:0}]))),adapter=v.create(c);c.home();assert.equal(JSON.parse(adapter.handle(JSON.stringify(p.request(lib,"close","preset-1")))).ok,true);assert.deepEqual(c.tick().pose,preset.pose);

const travel=Object.fromEntries(["x","y","z","a"].map(k=>[k,[-10,10]]));const bound={...preset,context:"scene-A"};assert.equal(p.review(bound,"scene-A",travel).compatible,true);assert.equal(p.review(bound,"scene-B",travel).compatible,false);assert.equal(p.review(preset,"scene-A",travel).compatible,false);assert.equal(p.review({...bound,pose:{...bound.pose,x:11}},"scene-A",travel).compatible,false);assert.equal(p.review(bound,"scene-A",travel).safe_motion_approved,false);

const take={project:"Session",song:"Song",track:"Guitar",notes:"First take",rating:"5",
 tags:"warm",audio:{id:"a".repeat(32),name:"clip.wav"}};
const annotated=p.upsert(empty,{...preset,take});
assert.deepEqual(p.validate(JSON.parse(JSON.stringify(annotated))).presets[0].take,take);
assert.throws(()=>p.upsert(empty,{...preset,take:{notes:"x".repeat(2001)}}));
assert.throws(()=>p.upsert(empty,{...preset,take:{rating:"7"}}));
assert.throws(()=>p.upsert(empty,{...preset,take:{audio:{id:"../clip",name:"bad"}}}));
assert.deepEqual(p.request(annotated,preset.id,"t"),p.request(lib,preset.id,"t"));
