const {test,expect}=require("@playwright/test");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
test("offline DAW session preparation and mock connection lifecycle",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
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

test("checkpoint round trip and invalid import preserve virtual controller",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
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
 await page.locator("#mock-reset").click();
 await expect(page.locator("#mock-status")).toContainText("Connected (mock) — 0 simulated markers");
 await expect(page.locator("#mock-status")).toContainText("Markers cleared");
 expect(JSON.parse(await page.locator("#daw-status").textContent())).toEqual(original);
 expect(await page.locator("#virtual-status").textContent()).toBe(before);
 expect(errors).toEqual([]);
});

test("mock sidecar publication is idempotent and isolates checkpoints",async({page})=>{
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 const publish=page.locator("#mock-publish"),output=page.locator("#mock-publication");
 await publish.click();
 await expect(output).toContainText("Connect mock first");
 await page.locator("#mock-connect").click();
 async function load(name){
  const data=await page.evaluate(name=>{
   const p=window.OMBPositionPresetsV09,c=window.OMBSessionCheckpointV09;
   const library={schema:p.schema,presets:[{id:"a",name:"A",pose:{x:0,y:0,z:0,a:0}},{id:"b",name:"B",pose:{x:1,y:0,z:0,a:0}}]};
   const status={session:{schema:"openmicbot.virtual-daw-session.v0.9",name,sequence:["a","b"]},index:1,pending:null,results:[{preset:"a",audio_recorded:false}]};
   return window.OMBDawExchangeV09.create("Demo",c.create(status,library,p),p,c);
  },name);
  await page.locator("#exchange-import").setInputFiles({name:"demo.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
  await expect(page.locator("#exchange-import")).toHaveValue("");
 }
 await load("First");
 await publish.click();
 await publish.click();
 await expect(output).toContainText("Simulated sidecar markers: 1");
 await load("Second");
 await publish.click();
 await expect(output).toContainText("Different checkpoint");
 await page.locator("#mock-clear-publication").click();
 await publish.click();
 await expect(output).toContainText("Simulated sidecar markers: 1");
 await expect(page.locator("#mock-status")).toContainText("0 simulated markers");
});

test("keyboard jumps and preset saving without randomUUID",async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window.crypto,"randomUUID",{value:undefined}));
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.setViewportSize({width:375,height:740});
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 const nav=page.getByRole("navigation",{name:"Jump to studio section"});
 const links=nav.getByRole("link");
 await expect(links).toHaveCount(6);
 for(const width of [375,1280]){
  await page.setViewportSize({width,height:740});
  expect(await links.evaluateAll(nodes=>nodes.every(a=>{
   const box=a.getBoundingClientRect();
   return box.left>=0 && box.right<=innerWidth && box.height>=44;
  }))).toBe(true);
 }
 for(const link of await links.all()){
  const target=await link.getAttribute("href");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(target)).toBeFocused();
 }
 for(const name of ["Near","Far"]){
  await page.locator("#position-name").fill(name);
  await page.keyboard.press("Tab");
  await expect(page.locator("#position-save")).toBeFocused();
  await page.keyboard.press("Enter");
 }
 const ids=await page.locator("#position-select option").evaluateAll(options=>options.map(o=>o.value));
 expect(new Set(ids).size).toBe(2);
 expect(ids.every(id=>/^p-[a-f0-9]{32}$/.test(id))).toBe(true);
 await page.reload();
 await expect(page.locator("#position-select option")).toHaveCount(2);
});

test("preset history restores selection and supports retrying rejected imports",async({page})=>{
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 const field=id=>page.locator("#position-"+id);
 const save=async name=>{
  await field("name").fill(name);
  await field("save").click();
 };
 await save("Near");
 await save("Far");
 await page.locator("#daw-b").selectOption({label:"Far"});
 const far=await field("select").inputValue();
 page.on("dialog",dialog=>dialog.accept());
 await field("remove").click();
 await expect(field("select").locator("option")).toHaveCount(1);
 await field("undo").click();
 await expect(field("select")).toHaveValue(far);
 await expect(page.locator("#daw-b")).toHaveValue(far);
 await field("redo").click();
 await expect(field("select").locator("option")).toHaveCount(1);
 await field("undo").click();
 const file={name:"bad.json",mimeType:"application/json",buffer:Buffer.from("{}")};
 for(let i=0;i<2;i++){
  await field("status").evaluate(el=>el.textContent="");
  await field("import").setInputFiles(file);
  await expect(field("status")).toContainText("Invalid preset library");
  await expect(field("import")).toHaveValue("");
 }
 await expect(field("redo")).toBeEnabled();
 await save("Center");
 await expect(field("redo")).toBeDisabled();
 await field("import").setInputFiles({...file,buffer:Buffer.from(JSON.stringify({schema:"openmicbot.position-presets.v0.9",presets:[]}))});
 await expect(field("select").locator("option")).toHaveCount(0);
 await field("undo").click();
 await page.reload();
 await expect(field("select").locator("option")).toHaveCount(3);
 await expect(field("undo")).toBeDisabled();
 await expect(field("redo")).toBeDisabled();
});

test("stale preset edits cannot overwrite newer stored positions",async({page})=>{
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 const field=id=>page.locator("#position-"+id);
 await field("name").fill("Original");
 await field("save").click();
 const key="openmicbot.position-presets.v0.9";
 const newer=await page.evaluate(key=>{
  const data=JSON.parse(localStorage.getItem(key));
  data.presets[0].name="Other edit";
  const raw=JSON.stringify(data);
  localStorage.setItem(key,raw);
  return raw;
 },key);
 await field("undo").click();
 await expect(field("status")).toContainText("Saved presets changed");
 await expect(field("undo")).toBeEnabled();
 await expect(field("select").locator("option")).toHaveText("Original");
 await field("name").fill("Draft");
 await field("save").click();
 expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(newer);
 page.on("dialog",dialog=>dialog.accept());
 await field("reload").click();
 await expect(field("select").locator("option")).toHaveText("Other edit");
 await expect(field("undo")).toBeDisabled();
 await expect(field("name")).toHaveValue("Draft");
 await field("save").click();
 await expect(field("select").locator("option")).toHaveCount(2);
 await page.evaluate(key=>localStorage.setItem(key,"{}"),key);
 await field("reload").click();
 await expect(field("status")).toContainText("Invalid preset library");
 await expect(field("select").locator("option")).toHaveCount(2);
 await expect(field("undo")).toBeEnabled();
});

test("exact wireframe camera controls validate and synchronize",async({page})=>{
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 await page.locator("details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
 const field=k=>page.locator("#camera-number-"+k);
 const slider=k=>page.locator("#camera-"+k);
 for(const [key,value] of Object.entries({yaw:"-45",pitch:"15",zoom:"1.25",panX:"80",panY:"-20"})){
  await field(key).fill(value);
  await field(key).press("Enter");
  await expect(slider(key)).toHaveValue(value);
 }
 await expect(page.locator("#view")).toHaveValue("orbit");
 await field("zoom").fill("1.23");
 await field("zoom").press("Enter");
 await expect(field("zoom")).toHaveAttribute("aria-invalid","true");
 await expect(slider("zoom")).toHaveValue("1.25");
 await expect(page.locator("#camera-feedback")).toContainText("0.05");
 await field("zoom").press("Escape");
 await expect(field("zoom")).toHaveValue("1.25");
 await slider("yaw").press("ArrowRight");
 await expect(field("yaw")).toHaveValue("-44");
 await field("pitch").fill("90");
 await field("pitch").press("Tab");
 await expect(slider("pitch")).toHaveValue("15");
 await page.locator("#camera-reset").click();
 await expect(field("yaw")).toHaveValue("35");
 await expect(field("pitch")).toHaveValue("20");
 await expect(field("zoom")).toHaveValue("1");
 await expect(page.locator('[id^="camera-number-"][aria-invalid]')).toHaveCount(0);
});

test("speaker selection and virtual pose travel together through undo and redo",async({page})=>{
 await page.goto(pathToFileURL(path.resolve(__dirname,"../software/parametric_studio.html")).href+"#workspace");
 const target=page.locator("#target"),info=page.locator("#target-info");
 const pose=()=>page.locator("#pose input").evaluateAll(inputs=>inputs.map(i=>i.value));
 await expect(target).toHaveValue("1");
 const original=await pose();
 await target.selectOption("0");
 await expect(info).toContainText("Speaker 1 center");
 const changed=await pose();
 expect(changed).not.toEqual(original);
 await page.locator("#undo").click();
 await expect(target).toHaveValue("1");
 await expect(info).toContainText("Speaker 2 center");
 expect(await pose()).toEqual(original);
 await page.locator("#redo").click();
 await expect(target).toHaveValue("0");
 expect(await pose()).toEqual(changed);
 await page.locator("#target-center").click();
 await page.locator("#undo").click();
 await expect(target).toHaveValue("1");
});
