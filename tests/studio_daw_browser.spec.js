const {test,expect}=require("@playwright/test");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
test("offline DAW session preparation and mock connection lifecycle",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href);
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 await page.locator("#virtual-home").click();
 await expect(page.locator("#virtual-status")).toContainText('"state": "idle"');
 for(const name of ["Browser A","Browser B"]){
  await page.locator("#position-name").fill(name);
  await page.locator("#position-save").click();
 }
 await page.locator("#daw-a").selectOption({label:"Browser A"});
 await page.locator("#daw-b").selectOption({label:"Browser B"});
 await page.locator("#daw-load").click();
 await expect(page.locator("#daw-status")).toContainText("A/B/A");
 await page.locator("#daw-capture").click();
 await expect(page.locator("#daw-status")).toContainText("No pending capture");
 await page.locator("#mock-connect").click();
 await expect(page.locator("#mock-status")).toContainText("Connected (mock)");
 await page.locator("#mock-disconnect").click();
 await expect(page.locator("#mock-status")).toContainText("Disconnected");
 await page.locator("#mock-connect").click();
 await page.locator("#mock-sync").click();
 await expect(page.locator("#mock-status")).toContainText("0 simulated markers; no audio");
 await page.locator("#daw-clear").click();
 await expect(page.locator("#daw-status")).toContainText("Session discarded");
 await page.locator("#mock-reset").click();
 await expect(page.locator("#mock-status")).toContainText("Connected (mock) — 0 simulated markers");
 await expect(page.locator("#mock-status")).toContainText("Markers cleared");
 expect(JSON.parse(await page.locator("#daw-status").textContent())).toEqual(original);
 expect(await page.locator("#virtual-status").textContent()).toBe(before);
 expect(errors).toEqual([]);
});

test("checkpoint round trip and invalid import preserve virtual controller",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href);
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 await page.locator("#virtual-home").click();
 const before=await page.locator("#virtual-status").textContent();
 for(const name of ["Checkpoint A","Checkpoint B"]){
  await page.locator("#position-name").fill(name);
  await page.locator("#position-save").click();
 }
 await page.locator("#daw-a").selectOption({label:"Checkpoint A"});
 await page.locator("#daw-b").selectOption({label:"Checkpoint B"});
 await page.locator("#daw-load").click();
 const original=JSON.parse(await page.locator("#daw-status").textContent());
 const downloadPromise=page.waitForEvent("download");
 await page.locator("#daw-checkpoint").click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe("openmicbot-session-checkpoint.json");
 const checkpointPath=await download.path();
 await page.locator("#daw-clear").click();
 await page.locator("#daw-import").setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from("{}")});
 await expect(page.locator("#daw-import")).toHaveValue("");
 expect(await page.locator("#virtual-status").textContent()).toBe(before);
 await page.locator("#daw-import").setInputFiles(checkpointPath);
 await expect(page.locator("#daw-status")).toContainText("A/B/A");
 expect(JSON.parse(await page.locator("#daw-status").textContent())).toEqual(original);
 expect(await page.locator("#virtual-status").textContent()).toBe(before);
 await page.locator("#mock-connect").click();
 await expect(page.locator("#mock-status")).toContainText("0 simulated markers; no audio");
 expect(errors).toEqual([]);
});
