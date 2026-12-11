import unittest
from scripts.shaft_bending import calculate
from scripts.feasibility_matrix import matrix, DEFAULT_SAMPLE_AXES

class ShaftBendingTests(unittest.TestCase):
    def test_deflection_cubic_in_free_length(self):
        a = calculate(free_length_mm=50)
        b = calculate(free_length_mm=100)
        self.assertAlmostEqual(b["tip_deflection_mm"]/a["tip_deflection_mm"],8,delta=.03)
    def test_deflection_inverse_fourth_power_of_diameter(self):
        a = calculate(shaft_diameter_mm=8)
        b = calculate(shaft_diameter_mm=16)
        self.assertAlmostEqual(a["tip_deflection_mm"]/b["tip_deflection_mm"],16,delta=.06)
    def test_stress_scales_with_force(self):
        a = calculate(lateral_force_n=5)["root_bending_stress_mpa"]
        b = calculate(lateral_force_n=10)["root_bending_stress_mpa"]
        self.assertAlmostEqual(b,2*a,delta=.002)
    def test_invalid_load_rejected(self):
        with self.assertRaises(ValueError):
            calculate(lateral_force_n=-2)
    def test_no_strength_approval(self):
        self.assertFalse(calculate()["strength_validated"])

class MatrixTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = matrix(sample_axes={
            "x": (0,), "y": (175,), "z": (30,50), "a": (0,)
        })
    def test_18_combinations(self):
        self.assertEqual(self.report["scenario_count"],18)
        self.assertEqual(len(self.report["results"]),18)
        self.assertTrue(all(r["sampled_poses"]==2 for r in self.report["results"]))
    def test_legacy_warning(self):
        r = next(r for r in self.report["results"] if
                 r["candidate"]=="legacy_centered_cassette" and
                 r["microphone"]=="SM57" and r["connector"]=="right-angle")
        self.assertIn("bearing_support:z_low",r["warning_frequency"])
    def test_no_unjustified_approval(self):
        self.assertEqual(self.report["engineering_readiness"],"BLOCKED")
        self.assertTrue(all(r["verified_safe_for_motion"] is False
                            for r in self.report["results"]))
    def test_full_grid_has_54_poses_each(self):
        self.assertEqual(len(DEFAULT_SAMPLE_AXES["x"])*len(DEFAULT_SAMPLE_AXES["y"])*
                         len(DEFAULT_SAMPLE_AXES["z"])*len(DEFAULT_SAMPLE_AXES["a"]),54)
    def test_missing_axis_rejected(self):
        with self.assertRaises(ValueError):
            matrix(sample_axes={"x":(0,),"y":(0,),"z":(30,)})
if __name__=="__main__":
    unittest.main()
