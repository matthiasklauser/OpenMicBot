# Bearing cassette: two-bearing yaw pivot concept v0.2.2

The initial one-disk mock-up does not explain how the motor and microphone
load are mechanically supported. The new
[`pivot_bearing_cassette.scad`](pivot_bearing_cassette.scad) explores a
**two-bearing cassette** with a continuous **metal** shaft, removable
retainers, illustrative shaft collars, and pulley envelope.

The intended load path is:

1. Original microphone clip → sliding plate → yaw rotor → shaft connection.
2. **Metal shaft** transfers lateral force and bending moment into two
   axially separated bearings.
3. Bearing outer rings transfer forces into the stationary housing.
4. Retainers constrain bearing outer rings, collars restrain inner rings.
5. The GT2 pulley is a drive only; it is **not a bearing**.

**Important:** this is a geometric architecture study, not a fully engineered
shaft assembly. The shaft-to-rotor torque connection, clamp screw design,
bearing fits, collar clamping force, full axial retention and GT2 pulley
coupling are not modeled or verified. Never substitute 3D-printed collar or
shaft proxies for real metal components.

## Illustrative geometry

| Variable | Preliminary value | Reason |
|---|---:|---|
| Bearing envelope | 608 / 22 OD × 8 ID × 7 width | Familiar reference only, inventory unverified |
| Bearing center spacing | 28 mm | Separate radial reactions |
| Housing height | 60 mm | Leaves room for bearings, retainers, collars |
| Example steel shaft | 8 mm diameter × 112 mm | Axially packaged reference only, no fit/grade chosen |
| Retainer fastener radius | 18 mm | Outside 22 mm bearing aperture |
| Retainer diameter | 44 mm | 4-hole circle plus edge distance |
| Retainer outer-race spigot | 21.8 mm OD / 19 mm ID | Unverified fit to outer race only; does not contact inner race |
| GT2 pulley | 60-tooth pitch diameter ~38.20 mm | Placeholder, no teeth or belt profile |
| Seat diametral clearance | 0.20 mm | Trial value only; fit test mandatory |
| Axial clearance | 0.40 mm | Illustration, **not bearing preload specification** |

The target 3:1 reduction requires a **20-tooth motor pulley** against this
60-tooth driven pulley, both with GT2 pitch 2 mm. Check available belt pitch
length, wrap, motor mounting and alignment when creating the actual drive.
Existing printer pulleys and belts may impose a different ratio.

### Example bearing-reaction sensitivity

Run:

```bash
python3 scripts/pivot_load_case.py --mass-kg 1 --offset-mm 180 \
  --bearing-spacing-mm 28 --factor 3
```

With a worst-case **illustrative lateral moment assumption**, the calculation
gives 1.765 N·m gravitational moment and approximately **189 N** idealized
bearing reaction per bearing after a 3× case factor. This is not a prediction
of operating loads. With a vertical yaw axis, gravity creates an overturning
moment dependent on geometry, and bearings also need a verified axial load path.

The model does not check bearing ratings, printed body deformation, shaft
deflection, bolt pullout, mechanical stops, microphone retention, or dynamic
motor torque. The 1 kg value is a design target, not a measured payload.

### Assembly and safety gates

- Confirm stock before selecting 608 bearings or an 8 mm shaft.
- Model a real shaft-to-rotor torque connection (key, clamp hub or equivalent).
- Choose metal retaining collars and ensure there is no clash with covers.
- Verify axial support of bearings and retainers without excessive preload. The modeled annular spigots reach the outer races but real 608 bearing race geometry, axial compression and printed-part stiffness are unknown.
- Verify actual bearing-seating tolerances on the intended printed material.
- Provide physical angle stops and a service-loop cable path.
- Model the entire original-holder and XLR mounting geometry.
- Check interference with the moving Z stage and enclosure throughout yaw.

Run `openscad -o /tmp/cassette.stl hardware/cad/pivot_bearing_cassette.scad`
or choose individual components via `part`. Files are conceptual, **not
manufacturing instructions**.
