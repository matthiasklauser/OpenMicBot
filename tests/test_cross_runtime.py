"""Cross-runtime parity on shared selected proxy-warning poses (Node required).

Both models are deliberately approximate. Matching warnings does not
validate the mechanical rig or authenticate actual enclosure dimensions.
"""
import json
import subprocess
import unittest
from pathlib import Path
from scripts.interface_audit import audit_pose,load_interfaces
from scripts.mechanical_layout import load_config

ROOT=Path(__file__).resolve().parents[1]
CONFIG=load_config()
INTERFACES=load_interfaces()
JS=ROOT/"software"/"interface_audit.js"

class CrossRuntimeTests(unittest.TestCase):
    def test_python_and_javascript_warning_agreement(self):
        cases=[
            ({"x":0,"y":175,"z":50,"a":0},"SM57","right-angle"),
            ({"x":0,"y":175,"z":30,"a":0},"SM57","right-angle"),
            ({"x":0,"y":-175,"z":96,"a":0},"MD421","straight"),
            ({"x":120,"y":240,"z":96,"a":60},"MD421","right-angle"),
            ({"x":0,"y":-240,"z":50,"a":0},"e906","straight"),
            ({"x":-120,"y":-175,"z":60,"a":-45},"e906","right-angle")
        ]
        for pose,mic,connector in cases:
            with self.subTest(pose=pose,mic=mic,connector=connector):
                python_warnings=audit_pose(CONFIG,INTERFACES,pose,mic,connector)["warnings"]
                script=(
                    "const g=require(process.argv[1]);"
                    "const p=JSON.parse(process.argv[2]);"
                    "const m=process.argv[3],c=process.argv[4];"
                    "process.stdout.write(JSON.stringify(g.audit(p,m,c).warnings));"
                )
                proc=subprocess.run(["node","-e",script,str(JS),
                                     json.dumps(pose),mic,connector],
                                    check=True,capture_output=True,text=True,
                                    timeout=10)
                self.assertEqual(python_warnings,json.loads(proc.stdout))

if __name__=="__main__":
    unittest.main()
