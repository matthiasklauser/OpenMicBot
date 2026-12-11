"""OpenMicBot v0.3 — reproducible Fusion XYZA envelope (concept ONLY).

Run from Fusion 360 Scripts dialog. A NEW, UNSAVED design is created.
Native sketches/extrusions are editable but NOT mated; no proper joints,
bearing fits, cable mechanics, homing, print-ready parts or machine control.

Coordinates: Fusion X horizontal, Y vertical UP, Z away from grille.
Dimensions are loaded from config/mechanical_layout_v03.json, all in mm.
Some conceptual bodies overlap — this is an *envelope*, not approved CAD.
"""
import adsk.core
import adsk.fusion
import json
import os
import traceback


def mm(v):
    return float(v)/10.0  # Fusion native lengths use cm


def at(x,y):
    return adsk.core.Point3D.create(mm(x),mm(y),0)


def make_comp(root,title,x=0,y=0,z=0):
    m=adsk.core.Matrix3D.create()
    m.translation=adsk.core.Vector3D.create(mm(x),mm(y),mm(z))
    occurrence=root.occurrences.addNewComponent(m)
    comp=occurrence.component
    comp.name=title
    return comp


def extrude_rect(root,title,x,y,z,width,height,depth):
    comp=make_comp(root,title,x,y,z)
    sketch=comp.sketches.add(comp.xYConstructionPlane)
    sketch.name="Reference section"
    sketch.sketchCurves.sketchLines.addTwoPointRectangle(
        at(-width/2,-height/2),at(width/2,height/2))
    if sketch.profiles.count!=1:
        raise RuntimeError("Unexpected sketch profiles: "+title)
    feature=comp.features.extrudeFeatures.addSimple(
        sketch.profiles.item(0),
        adsk.core.ValueInput.createByString(str(depth)+" mm"),
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
    feature.name="Envelope extrusion"
    if feature.bodies.count:
        feature.bodies.item(0).name=title
    return comp


def extrude_circle(root,title,x,y,z,diameter,depth):
    comp=make_comp(root,title,x,y,z)
    sketch=comp.sketches.add(comp.xYConstructionPlane)
    sketch.name="Speaker nominal face"
    sketch.sketchCurves.sketchCircles.addByCenterRadius(at(0,0),mm(diameter/2))
    feature=comp.features.extrudeFeatures.addSimple(
        sketch.profiles.item(0),
        adsk.core.ValueInput.createByString(str(depth)+" mm"),
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
    feature.name="Speaker proxy"
    return comp


def run(context):
    ui=None
    try:
        app=adsk.core.Application.get()
        ui=app.userInterface
        source=os.path.join(os.path.dirname(os.path.abspath(__file__)),
                            "..","..","config","mechanical_layout_v03.json")
        with open(source,"r",encoding="utf-8") as f:
            cfg=json.load(f)
        if cfg.get("status")!="illustrative_unverified" or cfg.get("units")!="mm":
            raise ValueError("Expected unverified millimeter configuration")
        doc=app.documents.add(adsk.core.DocumentTypes.FusionDesignDocumentType)
        design=adsk.fusion.Design.cast(app.activeProduct)
        design.designType=adsk.fusion.DesignTypes.ParametricDesignType
        root=design.rootComponent
        root.name="OpenMicBot v0.3 XYZA unverified envelope"
        enc=cfg["enclosure"]
        cab=cfg["cabinet"]
        portal=cfg["portal"]
        stage=cfg["depth_stage"]
        pivot=cfg["pivot"]
        chosen=cfg["presets"][0]  # Illustrative upper-speaker pose only
        x,y,z=chosen["x"],chosen["y"],chosen["z"]
        mic=cfg["microphones"][chosen["mic"]]

        # Outer walls are shown only as narrow edges, not solid walls.
        extrude_rect(root,"Grille reference plane",0,0,0,
                     enc["inner_width"],enc["inner_height"],2)
        for sy in cab["speaker_centers_y"]:
            extrude_circle(root,"12in speaker at Y="+str(sy),0,sy,3,
                           cab["speaker_diameter"],2)
        profile=portal["profile"]
        frame_depth=portal["front_plane_z"]
        upright_length=portal["top_y"]-portal["bottom_y"]+profile
        for sign in (-1,1):
            extrude_rect(root,"Vertical support "+str(sign),
                         sign*portal["upright_x"],0,frame_depth,
                         profile,upright_length,profile)
        for yy in (portal["bottom_y"],portal["top_y"]):
            extrude_rect(root,"Cross-rail Y="+str(yy),
                         0,yy,frame_depth,portal["upright_x"]*2+profile,
                         profile,profile)
        extrude_rect(root,"Moving X bridge",0,y,frame_depth+profile,
                     portal["upright_x"]*2+30,
                     portal["bridge_thickness"],portal["bridge_thickness"])
        extrude_rect(root,"Moving X carriage",x,y,frame_depth+2*profile,
                     portal["carriage_width"],portal["carriage_height"],18)

        # Z stage is an envelope along the depth axis, no screw or guide cuts.
        extrude_rect(root,"Depth stage envelope",x,y,frame_depth+2*profile+18,
                     stage["width"],stage["profile_height"],stage["length"])
        extrude_rect(root,"Pivot cassette envelope",x,y,z,
                     pivot["bearing_housing_width"],75,
                     pivot["bearing_housing_depth"])
        if mic["address"]=="end":
            # Assumed capsule reference 18 mm behind front face.
            extrude_rect(root,"Mic "+chosen["mic"]+" uncalibrated proxy",
                         x,y,z-18,mic["width"],mic["height"],mic["length"])
        else:
            extrude_rect(root,"Mic e906 vertical uncalibrated proxy",
                         x,y,z-mic["height"]/2,mic["width"],mic["length"],
                         mic["height"])

        ui.messageBox("OpenMicBot v0.3 XYZA reference scene generated.\n\n"
          "Editable sketches/extrusions only. The cabinet, clips, joints, "
          "XLR cables and mechanical interfaces are NOT validated. "
          "Do not manufacture parts or command motors from this document.")
    except Exception:
        if ui:
            ui.messageBox("Fusion XYZA concept failed:\n"+traceback.format_exc())


def stop(context):
    pass
