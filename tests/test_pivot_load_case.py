import unittest
from scripts.pivot_load_case import estimate

class LoadCaseTests(unittest.TestCase):
    def test_reaction_increases_with_moment_arm(self):
        near=estimate(1.0,100,28,1)["idealized_reaction_per_bearing_n"]
        far=estimate(1.0,200,28,1)["idealized_reaction_per_bearing_n"]
        self.assertAlmostEqual(far,2*near,delta=.2)
    def test_reaction_reduces_with_spacing(self):
        a=estimate(1.0,180,28,1)["idealized_reaction_per_bearing_n"]
        b=estimate(1.0,180,56,1)["idealized_reaction_per_bearing_n"]
        self.assertAlmostEqual(a,2*b,delta=.2)
    def test_extra_cable_pull_increases_load(self):
        no=estimate(1.0,180,28,1)["design_case_moment_nm"]
        yes=estimate(1.0,180,28,1,cable_force_n=5,cable_offset_mm=100)["design_case_moment_nm"]
        self.assertGreater(yes,no)
    def test_rejects_bad_spacing(self):
        with self.assertRaises(ValueError):
            estimate(1,180,0,3)
    def test_not_certified(self):
        self.assertFalse(estimate(1,180,28,3)["certified"])

if __name__=="__main__":
    unittest.main()
