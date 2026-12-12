const {test,expect}=require("@playwright/test");
test("offline twin camera and motion report",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/software/parametric_studio.html");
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
