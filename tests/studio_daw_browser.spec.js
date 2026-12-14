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
 expect(errors).toEqual([]);
});
