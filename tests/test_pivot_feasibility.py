import unittest
from scripts.pivot_feasibility import (load_study,components,evaluate,
    minimum_z_for_circular_parts,intersects,aabb)
from scripts.mechanical_layout import load_config

STUDY=load_study()
LAYOUT=load_config()
POSE={"x":0,"y":175,"z":30,"a":0}

class PivotFeasibilityTests(unittest.TestCase):
    def test_not_approved(self):
        r=evaluate(STUDY,LAYOUT,"slim_spindle_2to1",POSE)
        self.assertFalse(r["geometry_proven_safe"])
        self.assertFalse(r["production_authorized"])
        self.assertFalse(STUDY["validated"])
    def test_shaft_not_relocated_in_xz(self):
        for name,c in STUDY["candidates"].items():
            b=components(c,POSE)["bearing_support"]
            self.assertAlmostEqual(sum(b[0])/2,POSE["x"],msg=name)
            self.assertAlmostEqual(sum(b[2])/2,POSE["z"],msg=name)
    def test_legacy_reaches_grille(self):
        r=evaluate(STUDY,LAYOUT,"legacy_centered_cassette",POSE)
        self.assertIn("bearing_support:z_low",r["wall_warnings"])
    def test_slim_two_to_one_can_clear_grille_reference(self):
        r=evaluate(STUDY,LAYOUT,"slim_spindle_2to1",POSE)
        self.assertNotIn("bearing_support:z_low",r["wall_warnings"])
        self.assertNotIn("driven_pulley:z_low",r["wall_warnings"])
    def test_three_to_one_flange_would_need_more_depth(self):
        r=evaluate(STUDY,LAYOUT,"slim_spindle_3to1",POSE)
        self.assertIn("driven_pulley:z_low",r["wall_warnings"])
        self.assertEqual(minimum_z_for_circular_parts(
            STUDY["candidates"]["slim_spindle_3to1"],10),31)
    def test_two_to_one_lower_bound(self):
        self.assertEqual(minimum_z_for_circular_parts(
            STUDY["candidates"]["slim_spindle_2to1"],10),24)
    def test_vertical_e906_xlr_near_support(self):
        r=evaluate(STUDY,LAYOUT,"slim_spindle_2to1",POSE,"e906","straight")
        self.assertIn("bearing_support overlaps xlr",r["proxy_contacts"])
    def test_sm57_noncontact_nominal(self):
        r=evaluate(STUDY,LAYOUT,"slim_spindle_2to1",POSE,"SM57","right-angle")
        self.assertNotIn("bearing_support overlaps microphone",r["proxy_contacts"])
    def test_box_touching_not_penetration(self):
        self.assertFalse(intersects(aabb((0,0,0),(10,10,10)),
                                    aabb((10,0,0),(10,10,10))))
    def test_shifted_shaft_explained(self):
        self.assertFalse(STUDY["fundamentals"]["simple_rear_shift_preserves_capsule_centered_rotation"])
    def test_unknown_candidate_fails(self):
        with self.assertRaises(KeyError):
            evaluate(STUDY,LAYOUT,"imaginary_drive",POSE)

if __name__=="__main__":
    unittest.main()
