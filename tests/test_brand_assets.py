"""Validate OpenMicBot brand SVG, token schema and readable color pairs.

This checks source consistency and selected WCAG contrast ratios; it is not
a comprehensive UI/screen-reader accessibility certification.
"""
import json
import re
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"assets/brand"
PAGES=["parametric_studio.html","studio.html","xyza_studio.html",
       "pivot_lab.html","pivot_feasibility.html"]

def luminance(h):
    value=h.lstrip("#")
    channels=[int(value[i:i+2],16)/255 for i in (0,2,4)]
    channels=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in channels]
    return .2126*channels[0]+.7152*channels[1]+.0722*channels[2]

def contrast(a,b):
    hi,lo=sorted([luminance(a),luminance(b)],reverse=True)
    return (hi+.05)/(lo+.05)

class BrandAssetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tokens=json.loads((ASSETS/"tokens.json").read_text(encoding="utf-8"))
    def test_logo_family_valid_xml(self):
        for name in ("logo-symbol.svg","logo-symbol-mono.svg",
                     "logo-primary.svg","logo-light.svg",
                     "github-banner.svg","favicon.svg"):
            with self.subTest(name=name):
                root=ET.parse(ASSETS/name).getroot()
                self.assertTrue(root.tag.endswith("svg"))
                self.assertIn("viewBox",root.attrib)
    def test_all_ui_screens_load_favicon_and_brand(self):
        for name in PAGES:
            with self.subTest(name=name):
                html=(ROOT/"software"/name).read_text(encoding="utf-8")
                self.assertIn('href="../assets/brand/favicon.svg"',html)
                self.assertIn('href="brand.css"',html)
                self.assertIn('src="../assets/brand/logo-primary.svg"',html)
                self.assertIn("Hardware disabled" if name!="parametric_studio.html"
                              else "Offline concept studio",html)
    def test_no_remote_fonts(self):
        for f in [ROOT/"software/brand.css",ROOT/"software/parametric_studio.css"]:
            css=f.read_text(encoding="utf-8")
            self.assertNotIn("@import url(",css)
            self.assertNotIn("fonts.googleapis.com",css)
    def test_tokens_are_hex_colors(self):
        for label,value in self.tokens["colors"].items():
            self.assertRegex(value,r"^#[0-9A-Fa-f]{6}$",label)
    def test_contrast_essential_pairs(self):
        colors=self.tokens["colors"]
        for fg,bg,threshold in (("mist","midnight",7),
                                ("muted","midnight",4.5),
                                ("aquaMint","midnight",4.5),
                                ("signalBlue","midnight",4.5),
                                ("mist","slate",7)):
            with self.subTest(foreground=fg,background=bg):
                self.assertGreaterEqual(contrast(colors[fg],colors[bg]),threshold)
    def test_readme_has_banner(self):
        readme=(ROOT/"README.md").read_text(encoding="utf-8")
        self.assertIn("assets/brand/github-banner.svg",readme)
    def test_design_system_linked(self):
        self.assertIn('href="brand.css"',(ROOT/"software/parametric_studio.html").read_text())
        css=(ROOT/"software/brand.css").read_text()
        self.assertIn("--omb-mint:#69D5B9",css)
        self.assertIn(":focus-visible",css)

if __name__=="__main__":
    unittest.main()
