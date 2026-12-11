import math
import unittest
from scripts.pivot_cable_preview import evaluate,route_at_angle,bezier,radius_estimate

class CablePreviewTests(unittest.TestCase):
    def test_endpoints_fixed(self):
        points=route_at_angle(0,"sm57","straight")
        self.assertEqual(bezier(*points,0),points[0])
        self.assertEqual(bezier(*points,1),points[-1])
    def test_wide_yaw_changes_origin(self):
        p1=route_at_angle(-60,"md421","angle")[0]
        p2=route_at_angle(60,"md421","angle")[0]
        self.assertNotEqual(p1,p2)
    def test_e906_connector_below_mic(self):
        self.assertLess(route_at_angle(0,"e906")[0][2],0)
    def test_tight_enclosure_warns(self):
        r=evaluate(cabinet_depth=60)
        self.assertIn("rear enclosure",r["warnings"])
    def test_large_bend_radius_threshold_warns(self):
        r=evaluate(min_bend_radius=10000)
        self.assertIn("radius below requested minimum",r["warnings"])
    def test_bad_samples(self):
        with self.assertRaises(ValueError):evaluate(curve_samples=0)
    def test_never_certifies(self):
        self.assertFalse(evaluate()["certified"])
    def test_infinite_radius_for_straight_line(self):
        r=radius_estimate((0,0,0),(1,0,0),(2,0,0),(3,0,0),.5)
        self.assertTrue(math.isinf(r))

if __name__=="__main__":
    unittest.main()
