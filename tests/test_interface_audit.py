import unittest
from scripts.interface_audit import (load_interfaces,local_to_world,
    pose_datums,audit_pose,swept_audit)
from scripts.mechanical_layout import load_config

CFG=load_config()
IT=load_interfaces()
BASE={"x":0,"y":175,"z":50,"a":0}

class InterfaceAuditTests(unittest.TestCase):
    def test_pivot_local_z_maps_to_world_y(self):
        self.assertEqual(local_to_world((0,0,1)),(0,1,0))
        self.assertEqual(local_to_world((0,1,0)),(0,0,-1))
    def test_datum_chain(self):
        d=pose_datums({"x":12,"y":-175,"z":55,"a":30})
        self.assertEqual(d["X_carriage"],[12,-175,0.0])
        self.assertEqual(d["yaw_pivot"],[12,-175,55])
    def test_unmeasured_interface_explicit(self):
        self.assertFalse(IT["validated"])
        self.assertEqual(IT["mating_planes"]["z_carriage"]["stage_mount_pattern"],
                         "unknown until salvaged stage is inspected")
    def test_forward_cassette_clashes_with_grille(self):
        report=audit_pose(CFG,IT,{**BASE,"z":30})
        self.assertIn("yaw_cassette_reference:z_low",report["warnings"])
    def test_nominal_reference_cassette_clears_grille(self):
        report=audit_pose(CFG,IT,BASE)
        self.assertNotIn("yaw_cassette_reference:z_low",report["warnings"])
    def test_rear_wall_microphone_risk(self):
        report=audit_pose(CFG,IT,{**BASE,"z":96},"MD421","straight")
        self.assertIn("xlr:z_high",report["warnings"])
    def test_compact_portal_within_example_enclosure(self):
        report=audit_pose(CFG,IT,BASE)
        self.assertFalse(any(w.startswith("portal_reference:") for w in report["warnings"]))
    def test_swept_cassette_grille_warning(self):
        result=swept_audit(CFG,IT,{**BASE,"z":50},{**BASE,"z":30})
        self.assertIn("yaw_cassette_reference:z_low",result["warnings"])
        self.assertFalse(result["clearance_certified"])
    def test_not_approved(self):
        self.assertFalse(audit_pose(CFG,IT,BASE)["safe_motion_approved"])

if __name__=="__main__":
    unittest.main()
