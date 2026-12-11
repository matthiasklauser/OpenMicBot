import json
import pathlib
import subprocess
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from cable_proxy_v09 import evaluate, component_overlaps


class CableParity(unittest.TestCase):
    def test_reference_cases(self):
        bounds = dict(min=[0,0,0], max=[100,100,100])
        components = {"mic": dict(min=[40,12,8], max=[50,20,12]),
                      "clear": dict(min=[40,13,8], max=[50,20,12])}
        for points in ([[10,10,10],[90,10,10]], [[1,10,10],[90,10,10]],
                       [[10,10,10],[15,10,10],[15,15,10]],
                       [[10,10,10],[15,10,10],[10,10,10]]):
            with self.subTest(points=points):
                args = [points,4,20,bounds]
                py = evaluate(*args)
                js = subprocess.check_output(["node","-e",
                    "const c=require('./software/cable_proxy_v09.js');const [a,b]=JSON.parse(process.argv[1]);const r=c.evaluate(...a);console.log(JSON.stringify([r,c.componentOverlaps(r.segments,b)]));",
                    json.dumps([args,components])], cwd=ROOT, text=True)
                self.assertEqual([py,component_overlaps(py["segments"],components)],json.loads(js))

    def test_invalid(self):
        with self.assertRaises(ValueError):
            evaluate([[1,1,1],[1,1,1]],4,20,dict(min=[0,0,0],max=[100,100,100]))


if __name__ == "__main__":
    unittest.main()
