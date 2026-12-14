# Studio checkpoint browser regression

The existing Chromium, Firefox and WebKit CI matrix exercises a prepared A/B/A session checkpoint download, invalid JSON-object import, valid restore, unchanged virtual controller status and mock connection with zero markers. The fixture uses two named presets at the virtual home pose and does not execute motion or record audio. This is a browser-level persistence regression, not a physical or Cubase integration test. Run `npx playwright test tests/studio_daw_browser.spec.js --workers=1 --browser=chromium` after installing Playwright and its browser.
