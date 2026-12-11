"""OpenMicBot Fusion concept — rebuildable reference assembly.

Run from Fusion's Scripts dialog, not the command-line Python interpreter.
This script creates a NEW unsaved Fusion document, using simple editable
components and sketches from concept_parameters.json.

It is a concept layout, NOT a mechanically mated/verified native CAD design.
No bearings, original clips, threads, GT2 teeth, real XLR connector or cable
geometry; the model has no kinematic joints or interference certification.

Fusion internal length units are centimeters. Input JSON values are mm.
"""
import adsk.core
import adsk.fusion
import json
import os
import traceback


def mm(value):
    return float(value) / 10.0


def vec(x, y, z):
    return adsk.core.Point3D.create(mm(x), mm(y), mm(z))


def component(root, name, x=0, y=0, z=0):
    matrix = adsk.core.Matrix3D.create()
    matrix.translation = adsk.core.Vector3D.create(mm(x), mm(y), mm(z))
    occurrence = root.occurrences.addNewComponent(matrix)
    occurrence.component.name = name
    return occurrence.component


def extrude_rectangle(comp, name, width, length, height, x=0, y=0):
    """Simple XY sketch, new-body feature; unverified offset and tolerance."""
    sketch = comp.sketches.add(comp.xYConstructionPlane)
    sketch.name = name + " footprint"
    lines = sketch.sketchCurves.sketchLines
    lines.addTwoPointRectangle(
        vec(x - width / 2, y - length / 2, 0),
        vec(x + width / 2, y + length / 2, 0))
    if sketch.profiles.count != 1:
        raise RuntimeError("Unexpected rectangle profile count for " + name)
    feature = comp.features.extrudeFeatures.addSimple(
        sketch.profiles.item(0),
        adsk.core.ValueInput.createByString(str(height) + " mm"),
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
    feature.name = name
    if feature.bodies.count:
        feature.bodies.item(0).name = name


def extrude_circle(comp, name, diameter, height):
    sketch = comp.sketches.add(comp.xYConstructionPlane)
    sketch.name = name + " section"
    sketch.sketchCurves.sketchCircles.addByCenterRadius(
        vec(0, 0, 0), mm(diameter / 2))
    if sketch.profiles.count != 1:
        raise RuntimeError("Unexpected circle profile count for " + name)
    feature = comp.features.extrudeFeatures.addSimple(
        sketch.profiles.item(0),
        adsk.core.ValueInput.createByString(str(height) + " mm"),
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
    feature.name = name
    if feature.bodies.count:
        feature.bodies.item(0).name = name


def run(context):
    ui = None
    try:
        app = adsk.core.Application.get()
        ui = app.userInterface
        parameter_path = os.path.join(
            os.path.dirname(os.path.abspath(__file__)),
            "concept_parameters.json")
        with open(parameter_path, "r", encoding="utf-8") as handle:
            cfg = json.load(handle)

        doc = app.documents.add(
            adsk.core.DocumentTypes.FusionDesignDocumentType)
        design = adsk.fusion.Design.cast(app.activeProduct)
        if design is None:
            raise RuntimeError("Fusion design document unavailable")

        # Keep history enabled for editable sketch and extrusion features.
        design.designType = adsk.fusion.DesignTypes.ParametricDesignType
        root = design.rootComponent
        root.name = "OpenMicBot Pivot – conceptual proxies"

        def plate(name, block, x=0, y=0, bottom=None):
            data = cfg[block]
            z = data.get("base_z", data.get("bottom_z", 0))
            if bottom is not None:
                z = bottom
            comp = component(root, name, x, y, z)
            extrude_rectangle(comp, name, data["width"],
                              data.get("length", data.get("depth")), data["height"])
            return comp

        def disc(name, block):
            data = cfg[block]
            comp = component(root, name, 0, 0, data.get("base_z", 0))
            extrude_circle(comp, name, data["diameter"], data["height"])
            return comp

        plate("01 Bearing cassette exterior (solid proxy)",
              "bearing_cassette")
        shaft = cfg["shaft"]
        comp = component(root, "02 Steel shaft envelope",
                         0, 0, shaft["bottom_z"])
        extrude_circle(comp, "Shaft", shaft["diameter"], shaft["length"])
        disc("03 GT2 driven pulley envelope – not toothed", "driven_pulley")
        disc("04 Split hub exterior – no clamp slot", "hub")
        disc("05 Hub flange exterior", "hub_flange")
        disc("06 Rotor plate exterior", "rotor_plate")
        plate("07 Manual-adjustment rail – unslotted envelope", "adjustment_rail")
        slide = cfg["holder_carriage"]
        plate("08 Original-holder carriage – no clip", "holder_carriage",
              0, slide["slide_y"])

        motor = cfg["motor"]
        motor_comp = component(root, "09 Motor envelope – no mounting bracket",
                               motor["center_x"], 0, motor["bottom_z"])
        extrude_rectangle(motor_comp, "Motor outline",
                          motor["width"], motor["depth"], motor["height"])
        pulley = cfg["motor_pulley"]
        motor_pulley = component(root, "10 Motor pulley envelope",
                                 pulley["center_x"], 0, pulley["base_z"])
        extrude_circle(motor_pulley, "20T nominal envelope",
                       pulley["diameter"], pulley["height"])

        for label, mic in cfg["microphones"].items():
            mic_comp = component(root, "REF MIC " + label +
                                 " – simplified bounding box",
                                 0, mic["body_y"], mic["body_z"])
            extrude_rectangle(mic_comp, label + " body",
                              mic["width"], mic["depth"], mic["height"])

        ui.messageBox(
            "OpenMicBot conceptual Fusion assembly created.\n\n"
            "This is UNSAVED, UNVERIFIED reference geometry. "
            "Several bodies intentionally intersect. No joints, "
            "original clips, cable or XLR geometry have been modeled.\n"
            "Do not manufacture parts from this assembly.")
    except Exception:
        if ui:
            ui.messageBox("OpenMicBot script failed:\n" +
                          traceback.format_exc())


def stop(context):
    pass
