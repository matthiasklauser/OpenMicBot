# Test plan

## Automated
The GitHub Actions workflow compiles each OpenSCAD part to a nonempty STL, runs the six existing Node geometry assertions, checks Python syntax and validates JSON.

**Compilation passing does not prove** manifoldness, tolerances, mechanical fit, stiffness, microphone retention, or safe motion.

## Inspection
- Housing, rotor, rail and carriage have independent printable geometry.
- Check every screw hole, slot and edge for real clearance in Fusion 360 before manufacturing.
- Check range of manual alignment on SM57, MD 421 II and e906 including original clip.
- Overlay manufacturer connector STEP files when obtained.
- Model the cable swept envelope over yaw and each X/Y/Z travel range.
- Verify axial bearing stack, retention and GT2 reduction separately.

## Awaiting hardware
Actual bearing choice, holder dimensions, CR10 board inventory, wall depth and rail models are unknown.
