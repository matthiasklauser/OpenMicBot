# Manufacturer dimensional references

These sources establish **external microphone dimensions**, not acoustic capsule-center
coordinates, original-holder mounting datums, a complete 3D surface, or a suitable
XLR cable-bend radius.

| Reference | Published dimensions | Model use | Source |
|---|---|---|---|
| Shure SM57 | 157 mm long; 32 mm maximum head diameter; approx. 23 mm rear diameter | Conservative 32 mm-wide rectangular proxy | [Shure SM57 user guide](https://www.shure.com/en-US/docs/guide/SM57) |
| Sennheiser MD 421 II | 215 × 46 × 49 mm | Conservative max-width body box; proprietary clip not modeled | [Sennheiser product specification](https://assets.sennheiser.com/global-downloads/file/19511/SP_1314_v1.0_MD_421-II_Product_Specification_EN.pdf) |
| Sennheiser e906 | 55 × 34 × 134 mm | Long axis vertical with downward XLR | [Sennheiser e906 product specification](https://assets.sennheiser.com/global-downloads/file/10886/SP_1215_v1.0_e_906_Product_Specification_EN.pdf) |

The Sennheiser e906 includes an MZQ 100 microphone clamp according to its
manufacturer specification. The actual original SM57 and MD 421 clip envelopes
remain unmodeled, and different MD 421 versions must not be assumed identical.

## Connector placeholders

The following are proposed CAD reference parts only, and the actual STEP files
**have not yet been imported**:

- [Neutrik NC3FXX](https://www.neutrik.com/en/product/nc3fxx): straight XLR.
- [Neutrik NC3FRX](https://www.neutrik.com/en/product/nc3frx): right-angle XLR.

The geometric sampler deliberately uses **approximate bounding boxes** (e.g.
80 mm straight connector allowance). Those allowances are engineering
assumptions, **not manufacturer measurements**. Verify the connector orientation
and the actual attached cable model before manufacturing.

## Required physical calibration

For each mic, record the capsule's acoustic center relative to the original
clip, clip/thread geometry, connected XLR envelope and service-loop clearance.
Use the adjustable mounting carriage to align that center over the yaw axis.
Until then, profile `capsule_offset_mm = null` means uncalibrated.
