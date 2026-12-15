"""Fusion script prototype: run in a new empty design, review geometry manually."""
import json
import traceback
try:
    from .stop_manifest import validate
except ImportError:
    from stop_manifest import validate

def run(context):
    import adsk.core
    import adsk.fusion
    app = adsk.core.Application.get()
    ui = app.userInterface
    try:
        dialog = ui.createFileDialog()
        dialog.filter = "Stop CAD manifest (*.json)"
        if dialog.showOpen() != adsk.core.DialogResults.DialogOK:
            return
        with open(dialog.filename, encoding="utf-8") as source:
            blocks = validate(json.load(source))
        app.documents.add(adsk.core.DocumentTypes.FusionDesignDocumentType)
        design = adsk.fusion.Design.cast(app.activeProduct)
        root = design.rootComponent
        for b in blocks:
            x,y,z = b["center_cm"]
            w,t,d = b["size_cm"]
            transform = adsk.core.Matrix3D.create()
            transform.translation = adsk.core.Vector3D.create(x,y,z)
            occurrence = root.occurrences.addNewComponent(transform)
            component = occurrence.component
            component.name = b["id"] + " REVIEW ONLY"
            sketch = component.sketches.add(component.xZConstructionPlane)
            point = lambda a,c: sketch.modelToSketchSpace(adsk.core.Point3D.create(a,0,c))
            sketch.sketchCurves.sketchLines.addTwoPointRectangle(point(-w/2,-d/2),point(w/2,d/2))
            for hx,hz in b["holes_cm"]:
                sketch.sketchCurves.sketchCircles.addByCenterRadius(point(hx,hz),b["diameter_cm"]/2)
            profile = next((p for p in sketch.profiles if p.profileLoops.count == 5), None)
            if profile is None:
                raise ValueError("Expected rectangle with four internal holes")
            extrudes = component.features.extrudeFeatures
            feature = extrudes.createInput(profile,adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
            feature.setSymmetricExtent(adsk.core.ValueInput.createByReal(t),True)
            extrudes.add(feature)
        ui.messageBox("Review-only stop assembly created. Verify orientation, dimensions and holes; no fabrication approval.")
    except Exception:
        ui.messageBox("Import failed; a partial review document may remain.\n"+traceback.format_exc())
