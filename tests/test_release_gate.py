import json
import unittest
from scripts.release_gate import DEFAULT, REQUIRED, evaluate

class ReleaseGateTests(unittest.TestCase):
    def setUp(self):
        self.obj=json.loads(DEFAULT.read_text(encoding="utf-8"))
    def test_all_physical_gates_remain_unknown(self):
        r=evaluate(self.obj)
        self.assertEqual(r["total_gates"],len(REQUIRED))
        self.assertEqual(r["status_counts"]["unknown"],len(REQUIRED))
        self.assertFalse(r["all_evidence_submitted"])
        self.assertFalse(r["powered_motion_authorized"])
        self.assertFalse(r["manufacturing_approved"])
    def test_no_missing_gates_allowed(self):
        self.obj["entries"].pop()
        with self.assertRaises(ValueError):
            evaluate(self.obj)
    def test_duplicate_gate_rejected(self):
        self.obj["entries"][-1]["id"]=self.obj["entries"][0]["id"]
        with self.assertRaises(ValueError):
            evaluate(self.obj)
    def test_unknown_status_rejected(self):
        self.obj["entries"][0]["status"]="passed"
        with self.assertRaises(ValueError):
            evaluate(self.obj)
    def test_require_provenance_fields(self):
        self.obj["entries"][0]["status"]="evidence_submitted"
        with self.assertRaises(ValueError):
            evaluate(self.obj)
    def test_even_all_submitted_not_motor_authorized(self):
        for g in self.obj["entries"]:
            g["status"]="evidence_submitted"
            g["evidence"]="measurement reference ID"
            g["reviewer"]="real engineer"
            g["review_date"]="2026-12-11"
        r=evaluate(self.obj)
        self.assertTrue(r["all_evidence_submitted"])
        self.assertFalse(r["powered_motion_authorized"])
        self.assertFalse(r["physical_signoff_confirmed_by_software"])

if __name__=="__main__":
    unittest.main()
