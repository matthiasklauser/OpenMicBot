const {test,expect}=require("@playwright/test");
test("offline twin camera and motion report",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");
 await expect(page.locator("#twin-canvas")).toBeVisible({timeout:30000});
 const canvas=page.locator("#twin-canvas");
 await canvas.focus();await canvas.press("ArrowRight");await canvas.press("+");
 await page.getByRole("button",{name:"Reset 3D camera"}).click();
 await page.locator("#mark").click();await page.locator("#sweep").click();
 await expect(page.getByRole("button",{name:"Play preview"})).toBeVisible();
 await page.getByRole("button",{name:"Play preview"}).click();
 await page.getByRole("button",{name:"Stop preview"}).click();
 const download=page.waitForEvent("download");
 await page.getByRole("button",{name:"Export motion report (JSON)"}).click();
 const file=await download;const stream=await file.createReadStream();let data="";for await(const chunk of stream)data+=chunk;
 const report=JSON.parse(data);expect(report.review.samples).toHaveLength(121);expect(report.review.safe_motion_approved).toBe(false);
 expect(errors).toEqual([]);
});

test("preset persistence and virtual protocol controls",async({page})=>{const errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");await page.locator("#position-name").fill("Test A");await page.locator("#position-save").click();await expect(page.locator("#position-select option")).toHaveCount(1);await page.locator("#position-name").fill("Test B");await page.locator("#position-save").click();await page.reload();await expect(page.locator("#position-select option")).toHaveCount(2);await page.click("#engineering > summary");await page.getByText("Virtual controller",{exact:true}).click();await page.locator("#virtual-home").click();await expect(page.locator("#virtual-status")).toContainText('"state": "idle"');await page.locator("details").filter({has:page.locator("#virtual-query")}).evaluateAll(nodes=>nodes.forEach(node=>node.open=true));await page.locator("#virtual-query").click();await expect(page.locator("#virtual-response")).toContainText('"ok": true');await page.getByText("A/B sessions and DAW",{exact:true}).click();await page.locator("#daw-a").selectOption({label:"Test A"});await page.locator("#daw-b").selectOption({label:"Test B"});await page.locator("#daw-load").click();await expect(page.locator("#daw-status")).toContainText("A/B/A");await page.locator("#daw-capture").click();await expect(page.locator("#daw-status")).toContainText("No pending capture");expect(errors).toEqual([]);});

test("precise camera values survive scene redraws and stay separate from wireframe",async({page})=>{
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");
 const canvas=page.locator("#twin-canvas"),view=page.locator("#view");
 await expect(canvas).toBeVisible({timeout:30000});
 const panel=page.locator("details").filter({has:page.locator("#twin-camera-yaw")});
 await panel.locator("summary").click();
 const yaw=page.locator("#twin-camera-yaw"),zoom=page.locator("#twin-camera-zoom");
 await yaw.fill("178");
 await yaw.press("Enter");
 await canvas.press("ArrowRight");
 await expect(yaw).toHaveValue("-177");
 await zoom.fill("5");
 await zoom.press("Enter");
 await expect(zoom).toHaveValue("1");
 await expect(panel.getByRole("status")).toContainText("Previous value restored");
 await zoom.fill("1.45");
 await zoom.press("Enter");
 await view.selectOption("product");
 await expect(zoom).toHaveValue("1.45");
 await view.selectOption("orbit");
 await expect(panel).toBeHidden();
 await expect(page.locator("#camera-number-yaw")).toHaveValue("35");
 await view.selectOption("studio");
 await expect(yaw).toHaveValue("-177");
 await canvas.press("Home");
 await expect(yaw).toHaveValue("35");
 await expect(zoom).toHaveValue("1");
});

test("3D camera persists edits, clears reset and rejects invalid stored values",async({page})=>{
 const key="openmicbot.twin-camera.v1";
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");
 const canvas=page.locator("#twin-canvas"),yaw=page.locator("#twin-camera-yaw");
 await expect(canvas).toBeVisible({timeout:30000});
 await canvas.press("ArrowRight");
 await page.reload();
 await expect(yaw).toHaveValue("40");
 await canvas.press("Home");
 await page.reload();
 await expect(yaw).toHaveValue("35");
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({yaw:15,pitch:100,zoom:1,panX:0,panY:0})),key);
 await page.reload();
 await expect(yaw).toHaveValue("35");
 await expect(page.locator("#twin-camera-pitch")).toHaveValue("20");
 await canvas.press("ArrowLeft");
 await expect(yaw).toHaveValue("30");
});

test("3D camera keeps working when camera storage is blocked",async({page})=>{
 await page.addInitScript(()=>{
  for(const name of ["getItem","setItem","removeItem"]){
   const original=Storage.prototype[name];
   Storage.prototype[name]=function(key,...args){
    if(key==="openmicbot.twin-camera.v1")throw new DOMException("Blocked","SecurityError");
    return original.call(this,key,...args);
   };
  }
 });
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");
 const canvas=page.locator("#twin-canvas");
 await expect(canvas).toBeVisible({timeout:30000});
 await canvas.press("ArrowRight");
 await expect(page.locator("#twin-camera-yaw")).toHaveValue("40");
 await expect(page.getByText("Camera changes could not be saved in this browser.")).toHaveCount(1);
 await canvas.press("Home");
 await expect(page.locator("#twin-camera-yaw")).toHaveValue("35");
});

test("speaker ring changes rendered pixels and camera follows the target",async({page})=>{
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html#workspace");
 const canvas=page.locator("#twin-canvas"),focus=page.locator("[data-twin-focus]");
 await expect(canvas).toBeVisible({timeout:30000});
 await page.locator("#view").selectOption("product");
 await page.getByText("Studio and product camera",{exact:true}).click();
 const ring=page.getByRole("checkbox",{name:"Show selected speaker ring"});
 async function mintPixels(){
  const png=await canvas.screenshot();
  return page.evaluate(async url=>{
   const img=new Image();
   img.src=url;
   await img.decode();
   const surface=document.createElement("canvas");
   surface.width=img.width;
   surface.height=img.height;
   const ctx=surface.getContext("2d");
   ctx.drawImage(img,0,0);
   const pixels=ctx.getImageData(0,0,img.width,img.height).data;
   let count=0;
   for(let i=0;i<pixels.length;i+=4){
    const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]];
    if(g>120 && g-r>50 && b-r>35 && g>b)count++;
   }
   return count;
  },"data:image/png;base64,"+png.toString("base64"));
 }
 const before=await mintPixels();
 await ring.uncheck();
 const hidden=await mintPixels();
 await ring.check();
 const restored=await mintPixels();
 console.log({before,hidden,restored});
 expect(before-hidden).toBeGreaterThan(15);
 expect(restored-hidden).toBeGreaterThan(15);
 await page.locator("#inspector > summary").click();
 await focus.selectOption("follow-speaker");
 await expect(page.getByText(/^Speaker 2 .*lathe/)).toBeVisible();
 await page.locator("#target").selectOption("0");
 await expect(focus).toHaveValue("follow-speaker");
 await expect(page.getByText(/^Speaker 1 .*lathe/)).toBeVisible();
 await page.locator("#undo").click();
 await expect(page.getByText(/^Speaker 2 .*lathe/)).toBeVisible();
 await canvas.press("Home");
 await expect(focus).toHaveValue("");
});
