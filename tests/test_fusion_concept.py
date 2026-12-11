"""Static integrity checks for Fusion 360 geometry source (no Fusion SDK)."""
import ast
import json
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
SCRIPT=ROOT/"hardware/fusion360/OpenMicBotConcept.py"
PARAM=ROOT/"hardware/fusion360/concept_parameters.json"

class FusionConceptTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.params=json.loads(PARAM.read_text(encoding="utf-8"))
    def test_api_script_python_syntax(self):
        ast.parse(SCRIPT.read_text(encoding="utf-8"))
    def test_mm_units_explicit(self):
        self.assertEqual(self.params["units"],"mm")
    def test_no_claim_of_production_geometry(self):
        self.assertIn("unverified",self.params["status"])
    def test_all_reference_microphones_exist(self):
        self.assertEqual(set(self.params["microphones"]),{"SM57","MD421","e906"})
    def test_all_component_sizes_are_positive(self):
        for name,part in self.params.items():
            if isinstance(part,dict) and name!="microphones":
                for k,v in part.items():
                    if k in ("width","height","length","depth","diameter"):
                        self.assertGreater(v,0,(name,k))
    def test_cassette_and_stack_agree(self):
        self.assertEqual(self.params["bearing_cassette"]["height"],60)
        s=self.params["shaft"]
        self.assertEqual(s["bottom_z"]+s["length"],102)
        self.assertEqual(self.params["rotor_plate"]["base_z"],102)
    def test_no_pulley_hub_overlap(self):
        p=self.params["driven_pulley"]
        h=self.params["hub"]
        self.assertGreaterEqual(h["base_z"]-p["base_z"]-p["height"],2)
    def test_original_holder_not_falsely_claimed(self):
        self.assertIn("no joints",self.params["status"])

if __name__=="__main__":
    unittest.main()
