"""Verify the bundled renderer without a server or external assets."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

url = (Path(__file__).resolve().parents[1] / "software/parametric_studio.html").as_uri()
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(locale="sv-SE", viewport={"width":1200,"height":910})
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.goto(url)
    page.click("[data-mode=scene]")
    twin = page.locator("#twin-canvas")
    twin.wait_for()
    def capture(name):
        expect(twin).to_be_visible()
        if os.getenv("OMB_CAPTURE"):
            page.wait_for_timeout(550)
            twin.screenshot(path=name+"-test.png")
    capture("aim")
    readout = page.locator("#aim-readout")
    initial = readout.text_content()
    page.click("#pick-aim")
    twin.click(position={"x":260,"y":225})
    assert initial != readout.text_content()
    page.click("#pick-aim")
    page.click("#undo")
    expect(readout).to_have_text(initial)
    page.click("[data-look=studio]")
    capture("studio")
    page.click("#whole")
    capture("whole")
    page.click("#close-up")
    for mic in ["MD421","e906","SM57"]:
        page.locator("#mic-picks button", has_text=mic).click()
        expect(page.locator("#mic")).to_have_value(mic)
        page.locator("[data-twin-focus]").evaluate("""el => {
            el.value = "microphone-visual";
            el.dispatchEvent(new Event("change"));
        }""")
        expect(page.locator("[data-twin-focus]")).to_have_value("microphone-visual")
        capture(mic)
        if mic == "e906":
            yaw = page.locator("#twin-camera-yaw")
            original = yaw.input_value()
            for angle in ["165", original]:
                yaw.evaluate("(el,v)=>{el.value=v; el.dispatchEvent(new Event('change'))}", angle)
                expect(yaw).to_have_value(angle)
                if angle == "165":
                    capture("e906-front")
        page.locator("[data-twin-focus]").evaluate("""el => {
            el.value = "mic-holder";
            el.dispatchEvent(new Event("change"));
        }""")
        expect(page.locator("[data-twin-focus]")).to_have_value("mic-holder")
        capture(mic+"-holder")
        for connector in ["straight", "right-angle"]:
            page.locator("#connector").evaluate("""(el,value) => {
                el.value = value;
                el.dispatchEvent(new Event("change",{bubbles:true}));
            }""", connector)
            page.locator("[data-twin-focus]").evaluate("""el => {
                el.value = "xlr-visual";
                el.dispatchEvent(new Event("change"));
            }""")
            expect(page.locator("[data-twin-focus]")).to_have_value("xlr-visual")
            capture(mic+"-"+connector)
        page.click("#close-up")
    page.click("[data-look=orbit]")
    expect(page.locator("#canvas")).to_be_visible()
    page.click("[data-look=aim]")
    expect(twin).to_be_visible()
    page.evaluate("""() => {
      const canvas=document.querySelector('#twin-canvas');
      canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
    }""")
    expect(page.locator("#canvas")).to_be_visible()
    assert not errors, errors
    browser.close()
    print("Passed offline WebGL and fallback")
