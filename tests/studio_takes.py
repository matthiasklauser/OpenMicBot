"""Exercise offline take editing with a temporary silent audio fixture."""
from io import BytesIO
import json
from pathlib import Path
import wave
from playwright.sync_api import sync_playwright, expect


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(6000)
    page.goto((Path(__file__).resolve().parents[1] / "software/parametric_studio.html").as_uri())
    page.click("#quick-save")
    page.fill("#save-name", "Clean mic")
    page.check("#save-favorite")
    page.click("#save-extra summary")
    for field, value in {"project":"Demo EP", "song":"Intro", "track":"Guitar L", "notes":"Less bass", "tags":"clean"}.items():
        page.fill("#take-" + field, value)
    page.select_option("#take-rating", "4")
    buf = BytesIO()
    with wave.open(buf, "wb") as stream:
        stream.setparams((1, 2, 8000, 0, "NONE", ""))
        stream.writeframes(bytes(16000))
    page.set_input_files("#clip-file", {"name":"demo.wav", "mimeType":"audio/wav", "buffer":buf.getvalue()})
    page.check("#keep-clip")
    page.click("#confirm-save")
    expect(page.locator("#save-dialog")).to_be_hidden()
    expect(page.locator("#pinned button")).to_have_count(1)
    page.reload()
    page.click('a[href="#positions"]')
    page.select_option("#filter-project", "Demo EP")
    page.select_option("#filter-song", "Intro")
    page.fill("#find-position", "missing")
    expect(page.locator(".take-entry")).to_have_count(0)
    page.fill("#find-position", "clean")
    page.click(".take-info")
    expect(page.locator("#clip-player")).to_be_visible()
    page.wait_for_function('document.getElementById("clip-player").duration===1')
    page.locator("#clip-player").evaluate("a=>{a.muted=true;return a.play()}")
    page.wait_for_function('document.getElementById("clip-player").currentTime>0')
    page.fill("#take-notes", "Updated")
    page.click("#confirm-save")
    expect(page.locator(".take-entry")).to_have_count(1)
    expect(page.locator(".take-entry")).to_contain_text("Updated")
    with page.expect_download() as downloading:
        page.click("#take-export")
    payload = json.loads(downloading.value.path().read_text(encoding="utf-8"))
    row, = payload["entries"]
    assert row["name"] == "Clean mic" and row["audio_file"] == "demo.wav"
    assert row["project"] == "Demo EP" and row["notes"] == "Updated"
    assert row["rating"] == "4" and row["track"] == "Guitar L"
    assert not payload["hardware_enabled"] and "audio" not in row
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for width in [390, 820, 1280]:
            check(browser.new_page(viewport={"width":width, "height":900}, locale="sv-SE"))
            print("Passed", width)
        browser.close()
