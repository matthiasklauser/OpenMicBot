# Yaw shaft-to-plate and GT2 drive — concept v0.2.3

## 1. Shaft and rotor plate connection

A new editable file, [`pivot_split_clamp_hub.scad`](pivot_split_clamp_hub.scad),
shows the proposed **split-clamp metal hub** and a bolted rotor plate. This is
a reference envelope, NOT an approved printed part. The torque path would be:

mic + original clip → manual slide → rotor plate → bolted metal flange →
metal split-clamp hub → metal pivot shaft → metal GT2 pulley hub.

The cassette carries lateral forces through two bearings. The pulley and
stepper motor transfer torque only. Exact metal clamp/shaft material, shaft
surface finish and clamping screw preload must be engineered before use.

The hub model intentionally omits an engineered clamping mechanism,
counterbores, fastener thread engagement, screws and shaft tolerance fit.
The flange's four 4.2 mm holes on a 44 mm bolt circle are illustrative.

## 2. GT2 ratio and belt length

Use existing motor/belt stock where possible. A 20-tooth motor and
60-tooth driven pulley give the proposed **3:1 reduction**.

Run from repository root:

```bash
python3 scripts/pivot_belt_layout.py --motor-teeth 20 \
  --rotor-teeth 60 --center-mm 85
```

This reports the pitch diameters, estimated pitch length, motor wrap and
adjacent integer-tooth stock lengths. The 60T shape is currently a smooth
cylindrical envelope, **not an accurately toothed GT2 pulley**.

The motor must mount to the fixed (nonrotating) stage. Allow belt tension
adjustment and shielding so the mic cable cannot enter pulleys.
If inventory is insufficient, choose a different ratio and recalculate
steps/degree and noise requirements.

## 3. Cable loop is a separate engineering problem

A stationary-to-rotating cable service loop must avoid repetitive tugging
on the mic XLR. The loop should be long enough for ±60° yaw and all X/Y/Z
positions, but not enter motor, belt, grille or wall swept volumes.
An approximate XLR solid or a simple minimum-length allowance is **not**
a verified flexible cable simulation. Record actual cable minimum bending
radius and use strain relief at the moving and fixed ends.

## 4. Test and build gates

- Confirm actual 8 mm shaft/bearing fit in recycled inventory.
- Derive a full metal clamp design, positive axial retention and bolt preload.
- Choose an appropriate printed housing material and validate its stiffness.
- Verify clip original mounting thread, M421 locking mechanism and e906 exit.
- Calculate belt length for an available stock GT2 belt and mount geometry.
- Check rotor shaft extension above pulley, build depth and mic clearance.
- Keep this PR in draft until part geometry, fits and full machine envelope
  can be checked against real hardware.

The attached CAD render artifacts are **for visual inspection only**.
