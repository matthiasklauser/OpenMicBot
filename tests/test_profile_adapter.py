import unittest
from scripts.profile_adapter import adapt
from scripts.export_rig_scad import selected_profile
from scripts.mechanical_layout import check_pose

class AdapterTests(unittest.TestCase):
    def test_horizontal_two_speaker_coordinates(self):
        c=adapt(selected_profile(name="horizontal_2x12"))
        self.assertEqual(c["enclosure"]["inner_width"],790)
        self.assertEqual(c["cabinet"]["speaker_centers_xy"],[[-175,0],[175,0]])
        self.assertEqual(c["travel"]["x_max"],240)
    def test_small_cabinet_changes_mic_warning(self):
        p=selected_profile(name="compact_1x12")
        p["enclosure"]["depth"]=150
        c=adapt(p)
        pose={"x":0,"y":0,"z":70,"a":0}
        self.assertIn("xlr:z_high",check_pose(c,pose,"MD421","straight")["warnings"])
    def test_four_speaker_layout(self):
        c=adapt(selected_profile(name="quad_4x12"))
        self.assertEqual(len(c["cabinet"]["speaker_centers_xy"]),4)
        self.assertFalse(c["source_rig_profile"]["hardware_enabled"])
    def test_original_mic_dimensions_not_manufacturing_data(self):
        c=adapt(selected_profile(name="compact_1x12"))
        self.assertFalse(c["microphones"]["SM57"]["capsule_offset_verified"])
        self.assertEqual(c["status"],"illustrative_unverified")

if __name__=="__main__":
    unittest.main()
