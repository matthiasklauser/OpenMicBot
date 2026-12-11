import math
import unittest
from scripts.pivot_belt_layout import belt_layout

class BeltLayoutTests(unittest.TestCase):
    def test_three_to_one_ratio(self):
        self.assertEqual(belt_layout()["reduction_ratio"],3)
    def test_valid_wrap_sum(self):
        d=belt_layout()
        self.assertAlmostEqual(d["small_pulley_wrap_deg"]+d["large_pulley_wrap_deg"],360,places=1)
    def test_distance_increases_length(self):
        self.assertGreater(belt_layout(center_mm=100)["estimated_open_belt_length_mm"],
                           belt_layout(center_mm=85)["estimated_open_belt_length_mm"])
    def test_equal_pulley_formula(self):
        d=belt_layout(motor_teeth=20,rotor_teeth=20,center_mm=100)
        expected=200+math.pi*(20*2/math.pi)
        self.assertAlmostEqual(d["estimated_open_belt_length_mm"],expected,places=1)
    def test_rejects_pitch_circle_overlap(self):
        with self.assertRaises(ValueError):
            belt_layout(center_mm=8)
    def test_nearest_tooth_counts(self):
        d=belt_layout()
        self.assertLessEqual(min(d["nearest_integer_tooth_counts"]),d["equivalent_belt_teeth"])
        self.assertGreaterEqual(max(d["nearest_integer_tooth_counts"]),d["equivalent_belt_teeth"])

if __name__=="__main__":
    unittest.main()
