const assert=require("node:assert/strict");const b=require("../software/bom_v09.js");
const original=[{id:"rail",count:1,condition:"verified",evidence:"measured",lengths_mm:[100]}];
const blank={id:"blank-a",count:2,condition:"verified",evidence:"measured",size_mm:[30,5,10],material:"aluminium (unverified)"};
const merged=b.mergeBlanks(original,[blank]);assert.equal(merged.length,2);assert.equal(original.length,1);assert.deepEqual(b.measuredBlanks(merged),[blank]);assert.equal(b.mergeBlanks(merged,[{...blank,count:1}])[1].count,1);assert.throws(()=>b.mergeBlanks(original,[{...blank,id:"rail"}]));assert.throws(()=>b.validateStock([{...blank,size_mm:[1,0,3]}]));assert.throws(()=>b.validateStock([{...blank,material:42}]));assert.equal(b.measuredBlanks([{...blank,count:null}]).length,0);
