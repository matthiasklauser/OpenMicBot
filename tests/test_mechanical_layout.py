import unittest
from scripts.mechanical_layout import load_config,check_pose,sampled_move,rotate_xz
CFG=load_config()
class MechanicalLayoutTests(unittest.TestCase):
    def test_axes_and_units(self):
        self.assertEqual(CFG["units"],"mm")
        self.assertIn("vertical",CFG["coordinates"]["Y"])
        self.assertIn("yaw",CFG["coordinates"]["A"])
    def test_cabinet_speaker_centers(self):
        self.assertEqual(CFG["cabinet"]["speaker_centers_y"],[-175,175])
    def test_rotated_xz_vector(self):
        x,z=rotate_xz(0,100,90)
        self.assertAlmostEqual(x,100,places=7)
        self.assertAlmostEqual(z,0,places=7)
    def test_nominal_upper_sm57_within_external_box(self):
        r=check_pose(CFG,{"x":0,"y":175,"z":50,"a":0},"SM57","right-angle")
        self.assertEqual(r["warnings"],[])
        self.assertFalse(r["safe_motion_approved"])
    def test_straight_md421_rear_wall(self):
        r=check_pose(CFG,{"x":0,"y":-175,"z":96,"a":0},"MD421","straight")
        self.assertIn("xlr:z_high",r["warnings"])
    def test_e906_lower_vertical_xlr(self):
        r=check_pose(CFG,{"x":0,"y":-240,"z":50,"a":0},"e906","straight")
        self.assertIn("xlr:y_low",r["warnings"])
    def test_motion_catches_midway_range(self):
        a={"x":0,"y":175,"z":50,"a":0}
        b={"x":0,"y":175,"z":96,"a":0}
        r=sampled_move(CFG,a,b,"MD421","straight",20)
        self.assertIn("xlr:z_high",r["warnings"])
        self.assertFalse(r["safe_motion_approved"])
    def test_invalid_axis_range(self):
        r=check_pose(CFG,{"x":150,"y":0,"z":50,"a":0},"SM57","right-angle")
        self.assertIn("axis_range:x",r["warnings"])
    def test_bad_steps(self):
        with self.assertRaises(ValueError):
            sampled_move(CFG,{"x":0,"y":0,"z":50,"a":0},{"x":0,"y":0,"z":50,"a":0},"SM57","straight",0)
if __name__=="__main__":
    unittest.main()
