"""Touch navigation and language round trips in installed Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = (Path(__file__).resolve().parents[1] / "software/parametric_studio.html").as_uri()
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(channel="chrome")
    page = browser.new_page(locale="sv-SE", has_touch=True, viewport={"width":768,"height":1024})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto(url)
    values = "Array.from(document.querySelectorAll('main option'), o => o.value)"
    original = page.evaluate(values)
    expect(page.locator("html")).to_have_attribute("lang", "sv")
    expect(page.locator("body")).to_contain_text("Granska kabel")
    for width, height in [(768,1024),(1024,768),(820,1180)]:
        page.set_viewport_size({"width":width,"height":height})
        for link in page.locator(".studio-jumps a").all():
            assert link.bounding_box()["height"] >= 44
            link.tap()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, link.inner_text())
        page.locator(".studio-jumps a").first.tap()
        expect(page.locator("#aim-map")).to_be_in_viewport()
        print("Passed", width)
    page.locator("#studio-mode").tap()
    if page.evaluate("document.fullscreenEnabled"):
        page.locator("#fullscreen").tap()
        page.wait_for_function("!!document.fullscreenElement")
    page.locator("#studio-mode").tap()
    page.wait_for_function("!document.fullscreenElement")
    for lang in ["en","sv"]:
        with page.expect_event("load"):
            page.locator("#language").tap()
        expect(page.locator("html")).to_have_attribute("lang", lang)
        assert page.evaluate(values) == original, (len(original),len(page.evaluate(values)))
    assert not errors, errors
    browser.close()
