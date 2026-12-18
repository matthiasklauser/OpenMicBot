/* Auto-generated snapshot of config/geometry_contract_v09.json for fully offline browser use. */
(function(root){root.OMBGeometryContractV09={
  "schema": "openmicbot.geometry_contract.v0.9",
  "units": "mm",
  "validated": false,
  "pose_axes": [
    "x",
    "y",
    "z",
    "a"
  ],
  "warning_taxonomy": [
    "axis_range:<axis>",
    "enclosure:<part>:<axis>_low",
    "enclosure:<part>:<axis>_high",
    "speaker:<index>:outside_outline",
    "alignment:capsule_off_axis"
  ],
  "reference_physics": "Axis A yaw is rotation around world +Y; capsule on-axis if local X and Z offsets are zero.",
  "mic_profiles": {
    "SM57": {
      "length": 157,
      "width": 32,
      "height": 32,
      "address": "end",
      "capsule_front_offset": 18
    },
    "MD421": {
      "length": 215,
      "width": 49,
      "height": 46,
      "address": "end",
      "capsule_front_offset": 18
    },
    "e906": {
      "length": 134.1,
      "width": 55.1,
      "height": 34,
      "address": "side",
      "capsule_front_offset": 0
    }
  },
  "connectors": {
    "straight_extension": 80,
    "right_angle_extension": 28,
    "sideways_extension": 75,
    "plug_width": 22,
    "plug_height": 22,
    "side_address_plug_z_size": 24
  },
  "calibration": {
    "capsule_offset_from_axis_mm": [
      0,
      0,
      0
    ],
    "source": "unmeasured zero is mathematical reference, not actual measured alignment"
  },
  "disclaimer": "Proxy envelope only. No original mic clips, cables, fasteners, self-contacts, verified travel or safe-motion approval."
};
})(this);
