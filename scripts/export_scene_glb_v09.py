#!/usr/bin/env python3
"""Export unverified OpenMicBot v0.9 reference geometry to glTF 2.0 GLB.

Reference component AABBs and capsule world position come from the canonical
Python scene checker; no independent stage geometry assumptions are added.
glTF coordinates are in METERS, translated from OpenMicBot's millimeters;
world +Y remains up and +Z remains away from the grille.

This creates real 3D meshes, but NOT manufacturable CAD, true rotating solids,
continuous collision physics, original microphone clips or powered movement.
"""
import argparse
import json
import math
import struct
from pathlib import Path
try:
    from scripts.export_scene_scad_v09 import load_scene
    from scripts.geometry_v09 import scene_from_profile, load_contract, check
    from scripts.export_rig_scad import selected_profile
    from scripts.cable_proxy_v09 import evaluate, component_overlaps
except ModuleNotFoundError:
    from export_scene_scad_v09 import load_scene
    from geometry_v09 import scene_from_profile, load_contract, check
    from export_rig_scad import selected_profile
    from cable_proxy_v09 import evaluate, component_overlaps

MAGIC=b"glTF"
JSON_CHUNK=0x4E4F534A
BIN_CHUNK=0x004E4942
AXES=("x","y","z","a")


def finite(x):
    return isinstance(x,(float,int)) and not isinstance(x,bool) and math.isfinite(x)


class GLB:
    def __init__(self):
        self.binary=bytearray()
        self.document={
            "asset":{"version":"2.0","generator":"OpenMicBot v0.9 canonical proxy exporter",
                     "extras":{"source_units":"millimeters",
                               "render_units":"meters",
                               "verified":False,"hardware_enabled":False}},
            "buffers":[{"byteLength":0}],"bufferViews":[],"accessors":[],
            "materials":[],"meshes":[],"nodes":[],"scenes":[{"nodes":[]}],"scene":0
        }

    def pack(self,values,code):
        while len(self.binary)%4:self.binary.append(0)
        start=len(self.binary)
        self.binary.extend(struct.pack("<"+str(len(values))+code,*values))
        return start,len(self.binary)-start

    def geometry(self,vertices,indices,material,name):
        if not vertices or not indices or len(indices)%3:
            raise ValueError("Malformed triangle mesh")
        if any(len(v)!=3 or any(not finite(x) for x in v) for v in vertices):
            raise ValueError("Nonfinite mesh vertex")
        if any(not isinstance(i,int) or i<0 or i>=len(vertices) for i in indices):
            raise ValueError("Mesh index out of range")
        pts=[p for v in vertices for p in v]
        start,length=self.pack(pts,"f")
        vi=len(self.document["bufferViews"])
        self.document["bufferViews"].append({"buffer":0,"byteOffset":start,
                                             "byteLength":length,"target":34962})
        pi=len(self.document["accessors"])
        self.document["accessors"].append({
            "bufferView":vi,"componentType":5126,"count":len(vertices),
            "type":"VEC3",
            "min":[min(v[i] for v in vertices) for i in range(3)],
            "max":[max(v[i] for v in vertices) for i in range(3)]
        })
        start,length=self.pack(indices,"H")
        vi=len(self.document["bufferViews"])
        self.document["bufferViews"].append({"buffer":0,"byteOffset":start,
                                             "byteLength":length,"target":34963})
        ii=len(self.document["accessors"])
        self.document["accessors"].append({
            "bufferView":vi,"componentType":5123,"count":len(indices),
            "type":"SCALAR","min":[min(indices)],"max":[max(indices)]})
        mesh=len(self.document["meshes"])
        self.document["meshes"].append({"name":name,
                                        "primitives":[{"attributes":{"POSITION":pi},
                                                       "indices":ii,"material":material}]})
        return mesh

    def material(self,name,rgba):
        i=len(self.document["materials"])
        self.document["materials"].append({
            "name":name,"doubleSided":True,"alphaMode":"BLEND",
            "pbrMetallicRoughness":{"baseColorFactor":rgba,
                                    "metallicFactor":0,"roughnessFactor":.9}})
        return i

    def node(self,name,mesh,center_mm,scale_mm,extras=None):
        if any(not finite(v) for v in list(center_mm)+list(scale_mm)):
            raise ValueError("Nonfinite node transform")
        if any(s<=0 for s in scale_mm):
            raise ValueError("Nonpositive node scale")
        i=len(self.document["nodes"])
        node={"name":name,"mesh":mesh,
              "translation":[v*.001 for v in center_mm],
              "scale":[v*.001 for v in scale_mm]}
        if extras:node["extras"]=extras
        self.document["nodes"].append(node)
        self.document["scenes"][0]["nodes"].append(i)

    def bytes(self):
        while len(self.binary)%4:self.binary.append(0)
        self.document["buffers"][0]["byteLength"]=len(self.binary)
        # Pad JSON to 4 bytes with spaces as required by glTF 2.0.
        encoded=json.dumps(self.document,separators=(",",":"),allow_nan=False).encode("utf-8")
        encoded+=b" "*((-len(encoded))%4)
        bin_chunk=bytes(self.binary)
        total=12+8+len(encoded)+8+len(bin_chunk)
        return (struct.pack("<4sII",MAGIC,2,total)+
                struct.pack("<II",len(encoded),JSON_CHUNK)+encoded+
                struct.pack("<II",len(bin_chunk),BIN_CHUNK)+bin_chunk)


def cube_geometry():
    vertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],
              [-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]
    indices=[0,2,1,0,3,2,4,5,6,4,6,7,0,7,3,0,4,7,
             1,2,6,1,6,5,0,1,5,0,5,4,3,7,6,3,6,2]
    return vertices,indices


def disc_geometry(n=48):
    if n<12:raise ValueError("Disc needs at least 12 edges")
    vertices=[]
    for z in (-.5,.5):
        for i in range(n):
            angle=2*math.pi*i/n
            vertices.append([.5*math.cos(angle),.5*math.sin(angle),z])
    vertices.extend([[0,0,-.5],[0,0,.5]])
    indices=[]
    for i in range(n):
        j=(i+1)%n
        indices.extend([2*n,j,i, 2*n+1,n+i,n+j])
        indices.extend([i,j,n+j, i,n+j,n+i])
    return vertices,indices


def generate(scene,pose,cable=None):
    contract=load_contract()
    report=check(scene,contract,pose)
    result=GLB()
    palette={
        "frame":result.material("Gantry slate",[.39,.51,.61,.8]),
        "stage":result.material("Distance stage mint",[.34,.74,.66,.65]),
        "pivot":result.material("Yaw cassette copper",[.91,.65,.31,.8]),
        "microphone":result.material("Microphone mist",[.83,.88,.94,.9]),
        "xlr":result.material("XLR connector gold",[.9,.7,.35,.85]),
        "speaker":result.material("Speaker cone blue",[.28,.39,.45,.75]),
        "origin":result.material("Nominal axis mint",[.30,.95,.75,1.0]),
        "capsule":result.material("Nominal capsule amber",[.98,.8,.42,1.0]),
        "enclosure":result.material("Cabinet enclosure translucent",[.55,.65,.73,.11])
    }
    cube,triangles=cube_geometry()
    meshes={k:result.geometry(cube,triangles,material,"AABB "+k)
            for k,material in palette.items()}
    speaker_mesh=result.geometry(*disc_geometry(),palette["speaker"],"Nominal speaker disc")
    for name,b in report["aabbs_mm"].items():
        if name.startswith("frame") or name=="bridge":key="frame"
        elif name=="pivot_cassette":key="pivot"
        elif name=="microphone":key="microphone"
        elif name.startswith("xlr"):key="xlr"
        else:key="stage"
        center=[(b["min"][i]+b["max"][i])/2 for i in range(3)]
        dims=[b["max"][i]-b["min"][i] for i in range(3)]
        result.node(name,meshes[key],center,dims,{"proxy":"canonical_aabb","verified":False})
    e=scene["rig"]["enclosure"]
    result.node("enclosure_reference",meshes["enclosure"],[0,0,e["depth"]/2],
                [e["width"],e["height"],e["depth"]],{"unmeasured":True})
    for i,speaker in enumerate(scene["rig"]["speakers"],1):
        result.node("speaker_"+str(i),speaker_mesh,
                    [speaker["x"],speaker["y"],1],
                    [speaker["diameter"],speaker["diameter"],2],
                    {"speaker_reference":True,"unmeasured":True})
    result.node("yaw_axis_datum",meshes["origin"],report["nominal_yaw_axis_world_mm"],
                [6,6,6])
    result.node("capsule_datum",meshes["capsule"],report["capsule_world_mm"],[9,9,9])
    result.document["scenes"][0]["extras"]={
        "schema":"openmicbot.scene_reference.v0.9",
        "warnings":report["warnings"],"safe_motion_approved":False,
        "physically_verified":False,
        "notes":"3D AABB proxy meshes for review. No original clip, cable or physical load solver."
    }
    if cable is not None:
        margin=e["margin"]
        bounds={"min":[-e["width"]/2+margin,-e["height"]/2+margin,margin],
                "max":[e["width"]/2-margin,e["height"]/2-margin,e["depth"]-margin]}
        proxy=evaluate(cable["points"],cable["diameter"],cable["min_bend_radius"],bounds)
        overlap=component_overlaps(proxy["segments"],report["aabbs_mm"])
        affected={w["segment"] for w in overlap["warnings"]}
        materials=[result.material("Cable reference",[.34,.74,.66,.5]),
                   result.material("Possible cable overlap",[.94,.35,.25,.7])]
        cable_meshes=[result.geometry(cube,triangles,m,"Cable segment AABB") for m in materials]
        for i,b in enumerate(proxy["segments"],1):
            center=[(a+z)/2 for a,z in zip(b["min"],b["max"])]
            dims=[z-a for a,z in zip(b["min"],b["max"])]
            result.node("cable_segment_"+str(i),cable_meshes[int(i in affected)],center,dims,
                        {"proxy":"cable_aabb","verified":False})
        report["cable_reference"]={"proxy":proxy,"overlap":overlap}
        extras=result.document["scenes"][0]["extras"]
        extras["cable_reference"]=report["cable_reference"]
        extras["notes"]="Static component and cable AABB proxies only; no physical load or continuous motion solver."
    return result.bytes(),report


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--preset",choices=["compact_1x12","vertical_2x12",
                                            "horizontal_2x12","quad_4x12"])
    source.add_argument("--input",type=Path,help="Existing unverified v0.9 scene JSON")
    parser.add_argument("--mic",choices=["SM57","MD421","e906"],default="SM57")
    parser.add_argument("--connector",choices=["straight","right-angle"],default="right-angle")
    parser.add_argument("--pose",nargs=4,type=float,metavar=("X","Y","Z","A"),
                        default=[0,0,50,0])
    parser.add_argument("--cable",type=Path,help="Optional JSON: points, diameter, min_bend_radius (mm)")
    parser.add_argument("--out",type=Path,required=True)
    args=parser.parse_args()
    if args.input:scene,pose=load_scene(args.input)
    else:
        scene=scene_from_profile(selected_profile(name=args.preset),
                                 args.mic,args.connector)
        pose=dict(zip(AXES,args.pose))
    cable=json.loads(args.cable.read_text()) if args.cable else None
    blob,report=generate(scene,pose,cable)
    args.out.write_bytes(blob)
    print("Wrote unverified glTF 2.0 GLB:",args.out,
          "| bytes:",len(blob),"| warnings:",len(report["warnings"]))


if __name__=="__main__":
    main()
