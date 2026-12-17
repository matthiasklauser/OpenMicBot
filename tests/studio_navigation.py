"""Run with Python and Playwright against installed Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1] / "software"


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto((ROOT / "index.html").as_uri())
    expect(page.locator("#tools article").first).not_to_be_visible()
    page.locator("#tools summary").press("Enter")
    for link in page.locator("#tools a").all():
        href = link.get_attribute("href")
        page.goto((ROOT / href).as_uri())
        expect(page.locator('.omb-app-header a[href="index.html"]').first).to_be_visible()
        page.go_back()
    page.locator(".start").click()
    expect(page.locator("#pose input")).to_have_count(4)
    expect(page.locator("#aim-map")).to_be_in_viewport()
    expect(page.locator("#pose-a")).to_be_in_viewport()
    aim = page.locator("#aim-readout")
    expect(aim).to_contain_text("X 0 mm")
    page.get_by_role("button", name="Increase X horizontal (mm)").click()
    expect(aim).to_contain_text("X 1 mm")
    page.click("#undo")
    expect(aim).to_contain_text("X 0 mm")
    page.fill("#pose-z", "60")
    page.fill("#pose-a", "45")
    page.press("#pose-a", "Enter")
    expect(aim).to_contain_text("X -60 mm")
    page.fill("#pose-a", "-45")
    page.press("#pose-a", "Enter")
    expect(aim).to_contain_text("X 60 mm")
    page.fill("#pose-a", "0")
    page.press("#pose-a", "Enter")
    expect(page.locator("#status")).to_be_visible()
    expect(page.locator("#virtual-home")).not_to_be_visible()
    page.locator('a[href="#position-name"]').press("Enter")
    expect(page.locator("#position-name")).to_be_focused()
    page.fill("#position-name", "Test")
    page.click("#position-save")
    expect(page.locator("#position-status")).to_contain_text("1 local presets")
    page.click('a[href="#engineering"]')
    page.locator("summary").get_by_text("Virtual controller", exact=True).click()
    page.click("#virtual-home")
    expect(page.locator("#virtual-status")).to_contain_text("idle")
    page.evaluate('document.querySelectorAll("details").forEach(d => d.open = true)')
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto((ROOT / "index.html").as_uri())
    page.goto((ROOT / "parametric_studio.html").as_uri() + "#bom-title")
    expect(page.locator("#bom-title")).to_be_visible()
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel="chrome")
        for width in [390, 1280]:
            check(browser.new_page(viewport={"width": width, "height": 844}))
            print("Passed", width)
        browser.close()
