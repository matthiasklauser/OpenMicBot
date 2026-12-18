"""Selected Python / Node numerical and warning parity for v0.9 geometry."""
import json
import subprocess
import unittest
from pathlib import Path
from scripts.geometry_v09 import scene_from_profile, check, sweep, load_contract
from scripts.export_rig_scad import selected_profile

ROOT=Path(__file__).resolve().parents[1]
SCRIPT=ROOT/"software"/"geometry_v09.js"
CONTRACT=load_contract()

def js_check(scene,pose):
    script=("const fs=require('fs');const g=require(process.argv[1]);"
            "const s=JSON.parse(process.argv[2]);"
            "const p=JSON.parse(process.argv[3]);"
            "const c=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));"
            "process.stdout.write(JSON.stringify(g.sceneCheck(s,c,p)));")
    result=subprocess.run(["node","-e",script,str(SCRIPT),json.dumps(scene),
                           json.dumps(pose),str(ROOT/"config"/"geometry_contract_v09.json")],
                          check=True,text=True,capture_output=True,timeout=10)
    return json.loads(result.stdout)


class UnifiedGeometryTests(unittest.TestCase):
    def test_e906_drawing_and_pivot_clearance(self):
        from scripts.check_pivot_envelope import MICROPHONES
        from scripts.pivot_internal_interference import mic_boxes
        dims = [134.1, 55.1, 34]
        profile = CONTRACT["mic_profiles"]["e906"]
        self.assertEqual([profile[k] for k in ("length", "width", "height")], dims)
        spec = json.loads((ROOT/"config/microphones/sennheiser_e906.json").read_text())
        self.assertEqual(spec["dimensions_mm"], dims)
        self.assertEqual(MICROPHONES["e906"], (55.1, 134.1, 34, True))
        for connector in ("straight", "angle"):
            parts = mic_boxes("e906", connector, 0, 0)
            self.assertEqual(parts["mic_body"][2:], (55.1, 34, -67.05, 67.05))
            self.assertEqual(parts["xlr_proxy"][-1], -67.05)

    def test_selected_cross_runtime_samples(self):
        for rig in ("compact_1x12","vertical_2x12","horizontal_2x12","quad_4x12"):
            for mic,connector in (("SM57","straight"),("MD421","right-angle"),
                                  ("e906","straight")):
                for pose in ({"x":0,"y":0,"z":30,"a":0},
                             {"x":70,"y":-175,"z":96,"a":60}):
                    with self.subTest(rig=rig,mic=mic,pose=pose):
                        scene=scene_from_profile(selected_profile(name=rig),mic,connector)
                        a=check(scene,CONTRACT,pose)
                        b=js_check(scene,pose)
                        self.assertEqual(a["warnings"],b["warnings"])
                        self.assertEqual(set(a["aabbs_mm"]),set(b["aabbs_mm"]))
                        self.assertFalse(a["safe_motion_approved"])
                        for name in a["aabbs_mm"]:
                            for side in ("min","max"):
                                for x,y in zip(a["aabbs_mm"][name][side],
                                               b["aabbs_mm"][name][side]):
                                    self.assertAlmostEqual(x,y,places=7)
    def test_offset_parity_and_rotation(self):
        scene=scene_from_profile(selected_profile(name="vertical_2x12"),
                                 "SM57","right-angle",[3,2,-1])
        pose={"x":0,"y":175,"z":50,"a":45}
        a=check(scene,CONTRACT,pose)
        b=js_check(scene,pose)
        self.assertIn("alignment:capsule_off_axis",a["warnings"])
        self.assertEqual(a["warnings"],b["warnings"])
        for x,y in zip(a["capsule_world_mm"],b["capsule_world_mm"]):
            self.assertAlmostEqual(x,y,places=7)
    def test_swept_warning(self):
        scene=scene_from_profile(selected_profile(name="vertical_2x12"))
        r=sweep(scene,CONTRACT,{"x":0,"y":175,"z":50,"a":0},
                {"x":0,"y":175,"z":30,"a":0})
        self.assertIn("enclosure:pivot_cassette:z_low",r["warnings"])
        self.assertFalse(r["safe_motion_approved"])
    def test_hardware_flag_rejected(self):
        scene=scene_from_profile(selected_profile(name="compact_1x12"))
        scene["hardware_enabled"]=True
        with self.assertRaises(ValueError):
            check(scene,CONTRACT,{"x":0,"y":0,"z":50,"a":0})

if __name__=="__main__":
    unittest.main()
