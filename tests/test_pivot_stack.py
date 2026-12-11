import unittest
from scripts.pivot_stack import check

class PivotStackTests(unittest.TestCase):
    def test_default_concept_has_no_axial_overlaps(self):
        self.assertEqual(check()["axial_packaging_warnings"],[])
    def test_shaft_reaches_hub(self):
        self.assertGreaterEqual(check()["shaft_hub_engagement_mm"],16)
    def test_short_shaft_detected(self):
        self.assertIn("insufficient shaft insertion into hub",
                      check({"shaft_length_mm":99})["axial_packaging_warnings"])
    def test_pulley_hub_clash_detected(self):
        self.assertIn("insufficient pulley-to-hub gap",
                      check({"hub_bottom_mm":70})["axial_packaging_warnings"])
    def test_plate_protrusion_detected(self):
        self.assertIn("shaft protrudes into top plate envelope",
                      check({"shaft_length_mm":150})["axial_packaging_warnings"])
    def test_never_certifies(self):
        self.assertFalse(check()["production_verified"])

if __name__=="__main__":
    unittest.main()
