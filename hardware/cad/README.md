# Universal Capsule Pivot – parametric concept v0.2.1

This folder contains a **real, editable OpenSCAD source file**, not a manufacturing-ready CAD design. It does not depend on CR-10 Mini electronics. It can render a 3D exploded mock-up and four separate solids for mechanical discussion.

## Open in OpenSCAD

Open `openmicbot_universal_pivot.scad` and press F5 (preview) or F6 (render). Change the parameters at the top to explore fit. Set `part` to `"assembly"`, `"housing"`, `"rotor"`, `"rail"`, or `"carriage"`.

To export an example body for review:

```bash
openscad -o /tmp/pivot-housing.stl -D 'part="housing"' hardware/cad/openmicbot_universal_pivot.scad
```

STL exports are only **reference solids**, not print-ready validated parts.

## Mechanical layout

The prototype divides the pivot into a stationary bearing housing, a bearing-supported rotor, a slotted longitudinal rail, and a movable original-holder carriage. The holder carriage retains a 10.4 mm **clearance hole**, not a tapped 3/8-16 threaded mount; a suitable metal through-bolt, washer and locknut or certified adapter are still to be selected.

The model illustrates a 608-size bearing (22 mm OD, 8 mm ID, 7 mm width) solely as a parameter example. We have **not** established that this bearing exists in the parts inventory or that the rotor/shaft support and preload work. The modeled rotor and housing are not currently a complete load-bearing joint and must not be assembled and used as a supported mic mount without a redesigned axial retention/drive interface.

It is conceptually related to the eventual Fusion 360 assembly, but **it is not a Fusion 360 native model**. The intended production design will be built parametrically in Fusion 360 after hardware dimensions and inventory are verified.

## Clearance reference

SM57 and MD 421 are modeled as end-address microphone bounding boxes. The e906 is modeled as a side-address body with an illustrative downward cable. Original holders and mic capsule center positions are still unverified. The 'XLR' shapes are **illustrative proxies**, not manufacturer STEP geometry. Cable bend radius, insertion/removal, cable sweep and the edge of the isolation enclosure are not solved by this model.

## Design gates

1. Measure or obtain reliable drawings of the original microphone holders, connector geometry, and capsule locations.
2. Select an actual bearing/shaft/retention mechanism and document axial loads.
3. Confirm screw head clearances, fastener engagement and lock against loosening.
4. Calculate and test bending moments and worst-case e906 and MD421 cable paths.
5. Check full swept-volume collisions against the real 2x12 cabinet and isolation enclosure.
6. Implement passive retention, anti-drop and a physical stop before energized motion.

Do not print and install these components for unattended or powered use. CAD-source publication is not a statement of mechanical safety.
