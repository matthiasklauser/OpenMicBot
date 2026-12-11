import unittest
from scripts.pivot_internal_interference import evaluate, poly_overlap, aabb_rect

class InternalInterferenceTests(unittest.TestCase):
    def test_e906_downward_xlr_hits_cassette(self):
        r=evaluate(mic="e906",angle_min=0,angle_max=0)
        self.assertIn("xlr_proxy intersects bearing_cassette",
                      r["internal_proxy_clashes"])
    def test_higher_e906_can_clear_cassette_at_yaw_zero(self):
        r=evaluate(mic="e906",angle_min=0,angle_max=0,z_capsule=205)
        self.assertNotIn("xlr_proxy intersects bearing_cassette",
                         r["internal_proxy_clashes"])
    def test_end_address_body_not_intersect_cassette_at_nominal_center(self):
        r=evaluate(mic="md421",angle_min=0,angle_max=0)
        self.assertNotIn("mic_body intersects bearing_cassette",
                         r["internal_proxy_clashes"])
    def test_disjoint_rectangles(self):
        self.assertFalse(poly_overlap(aabb_rect(0,0,10,10),
                                      aabb_rect(20,0,10,10)))
    def test_rotated_overlap(self):
        self.assertTrue(poly_overlap(aabb_rect(0,0,10,10),
                                     aabb_rect(2,0,10,10)))
    def test_e906_body_intersects_manual_rail_at_nominal_height(self):
        r=evaluate(mic="e906",connector="angle",angle_min=0,angle_max=0)
        self.assertIn("mic_body intersects rotating_adjustment_rail",
                      r["internal_proxy_clashes"])
    def test_e906_angle_and_lift_can_clear_rail_at_zero_yaw(self):
        r=evaluate(mic="e906",connector="angle",angle_min=0,angle_max=0,
                   height_lift=70)
        self.assertNotIn("mic_body intersects rotating_adjustment_rail",
                         r["internal_proxy_clashes"])
        self.assertNotIn("xlr_proxy intersects rotating_adjustment_rail",
                         r["internal_proxy_clashes"])
    def test_straight_xlr_still_crosses_rail_with_moderate_lift(self):
        r=evaluate(mic="e906",connector="straight",angle_min=0,angle_max=0,
                   height_lift=70)
        self.assertIn("xlr_proxy intersects rotating_adjustment_rail",
                      r["internal_proxy_clashes"])
    def test_not_certified(self):
        self.assertFalse(evaluate()["certified"])

if __name__=="__main__":
    unittest.main()
