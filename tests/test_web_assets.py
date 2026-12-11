"""Static offline file dependency checks. Not browser runtime tests."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
SOFTWARE=ROOT/"software"

class ScriptParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sources=[]
    def handle_starttag(self,tag,attrs):
        if tag=="script":
            src=dict(attrs).get("src")
            if src:self.sources.append(src)

class OfflineWebTests(unittest.TestCase):
    def test_local_script_dependencies_resolve(self):
        for page in ("studio.html","pivot_lab.html"):
            parser=ScriptParser()
            parser.feed((SOFTWARE/page).read_text(encoding="utf-8"))
            self.assertTrue(parser.sources,page)
            for name in parser.sources:
                self.assertFalse(name.startswith(("http:","https:","//")),name)
                self.assertTrue((SOFTWARE/name).exists(),(page,name))
    def test_hardware_controls_are_not_embedded_in_pivot_lab(self):
        src=(SOFTWARE/"pivot_lab.js").read_text(encoding="utf-8")
        self.assertNotIn("WebSocket(",src)
        self.assertNotIn("SerialPort(",src)
        self.assertIn("not_safe_for_motion:true",src)
    def test_warning_language_present(self):
        page=(SOFTWARE/"pivot_lab.html").read_text(encoding="utf-8")
        self.assertIn("Not a machine controller",page)

if __name__=="__main__":
    unittest.main()
