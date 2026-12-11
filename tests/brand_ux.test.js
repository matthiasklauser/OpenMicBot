const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"../software");
const pages=["studio.html","xyza_studio.html","pivot_lab.html","pivot_feasibility.html","parametric_studio.html"];
for(const page of pages){
 const body=fs.readFileSync(path.join(root,page),"utf8");
 assert.match(body,/omb-app-header/,page+" missing logo header");
 assert.match(body,/favicon\.svg/,page+" missing favicon");
 assert.match(body,/brand\.css/,page+" missing stylesheet");
 assert.match(body,/logo-primary\.svg/,page+" missing image");
 const references=[...body.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
 for(const source of references)assert(fs.existsSync(path.join(root,source)),page+": missing "+source);
}
const css=fs.readFileSync(path.join(root,"brand.css"),"utf8");
assert.match(css,/--omb-midnight/);
assert.match(css,/--omb-mint/);
assert.match(css,/:focus-visible/);
console.log("OpenMicBot branded UI dependency tests passed");
