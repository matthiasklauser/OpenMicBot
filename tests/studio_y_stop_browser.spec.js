const {test,expect}=require("@playwright/test");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
test("measured stop screening, diagram invalidation and export",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href);
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 await page.locator("#stop-review").click();
 await expect(page.locator("#stop-status")).toContainText('"geometry_screen_pass": false');
 const v={guide_min_mm:0,guide_max_mm:300,carriage_below_mm:20,carriage_above_mm:30,travel_min_mm:40,travel_max_mm:250,lower_stop_mm:30,upper_stop_mm:260,reserve_mm:10};
 for(const [key,value] of Object.entries(v))await page.locator("#stop-"+key).fill(String(value));
 await page.locator("#stop-review").click();
 await expect(page.locator("#stop-status")).toContainText('"geometry_screen_pass": true');
 await expect(page.locator("#stop-status")).toContainText('"safe_motion_approved": false');
 await expect(page.locator("#stop-schematic line")).toHaveCount(5);
 const download=page.waitForEvent("download");
 await page.locator("#stop-export").click();
 expect((await download).suggestedFilename()).toBe("openmicbot-y-stop-envelope.json");
 await page.locator("#stop-upper_stop_mm").fill("275");
 await expect(page.locator("#stop-schematic line")).toHaveCount(0);
 await page.locator("#stop-review").click();
 await expect(page.locator("#stop-status")).toContainText("upper_guide below requested reserve");
 await expect(page.locator("#stop-status")).toContainText('"geometry_screen_pass": false');
 expect(errors).toEqual([]);
});

test("stop stock plan and mounting export",async({page})=>{const errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href);await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));const v={guide_min_mm:0,guide_max_mm:300,carriage_below_mm:20,carriage_above_mm:30,travel_min_mm:40,travel_max_mm:250,lower_stop_mm:30,upper_stop_mm:260,reserve_mm:10};for(const [k,n] of Object.entries(v))await page.locator("#stop-"+k).fill(String(n));for(const [k,n] of Object.entries({center_x_mm:0,center_z_mm:50,carriage_width_mm:40,carriage_depth_mm:20,stop_width_mm:30,stop_depth_mm:10,stop_thickness_mm:5}))await page.locator("#proxy-"+k).fill(String(n));await page.locator("#proxy-review").click();for(const [k,v] of Object.entries({id:"one",x:30,y:5,z:10,count:1,evidence:"measured"}))await page.locator("#blank-"+k).fill(String(v));await page.locator("#blank-condition").selectOption("verified");await page.locator("#blank-add").click();await expect(page.locator("#blank-status")).toContainText("1 measured stock records");await page.locator("#proxy-stock-review").click();await expect(page.locator("#proxy-stock-status")).toContainText('"candidate_id": null');await expect(page.locator("#proxy-stock-status")).toContainText('"allocated": false');for(const [k,n] of Object.entries({x:15,z:4,d:2,edge:1}))await page.locator("#proxy-hole-"+k).fill(String(n));const download=page.waitForEvent("download");await page.locator("#proxy-mount-scad").click();expect((await download).suggestedFilename()).toBe("openmicbot-stop-mount.scad");const assembly=page.waitForEvent("download");await page.locator("#proxy-assembly-scad").click();expect((await assembly).suggestedFilename()).toBe("openmicbot-stop-assembly.scad");await page.locator("#proxy-stop_width_mm").fill("31");await expect(page.locator("#proxy-stock-status")).toContainText("changed");expect(errors).toEqual([]);});

test("blank inventory bridge preserves records and rejects collisions",async({page})=>{await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href);
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 const blank={id:"test-blank",size_mm:[30,5,10],count:2,condition:"verified",evidence:"measured",material:"aluminium"};
 await page.locator("#proxy-stock").fill(JSON.stringify([blank]));
 await page.locator("#blank-to-inventory").click();
 await expect(page.locator("#blank-status")).toContainText("Blanks applied");
 await page.locator("#proxy-stock").fill("[]");
 await page.locator("#blank-from-inventory").click();
 expect(JSON.parse(await page.locator("#proxy-stock").inputValue())).toContainEqual(blank);
 await page.locator("#proxy-stock").fill(JSON.stringify([{...blank,id:"extrusion"}]));
 await page.locator("#blank-to-inventory").click();
 await expect(page.locator("#blank-status")).toContainText("non-blank inventory record");
 await page.locator("#blank-from-inventory").click();
 expect(JSON.parse(await page.locator("#proxy-stock").inputValue())).toContainEqual(blank);
 });
 
