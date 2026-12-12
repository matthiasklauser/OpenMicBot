import unittest
from scripts.hardware_inventory_v09 import reconcile

class InventoryTest(unittest.TestCase):
    def test_unknown_not_shortfall(self):
        r = reconcile([{"id":"rail","count":2,"condition":"unknown"}],[{"id":"rail","count":3}])
        self.assertIsNone(r["items"][0]["shortfall"])
        self.assertFalse(r["safe_motion_approved"])
    def test_verified_shortfall(self):
        r = reconcile([{"id":"rail","count":2,"condition":"verified","evidence":"inspection"}],[{"id":"rail","count":3}])
        self.assertEqual(r["items"][0]["shortfall"],1)
    def test_invalid(self):
        with self.assertRaises(ValueError):
            reconcile([{"id":"rail","count":-1}],[])
    def test_missing(self):
        self.assertEqual(reconcile([], [{"id":"rail","count":1}])["items"][0]["status"],"unknown")

if __name__ == "__main__":
    unittest.main()
