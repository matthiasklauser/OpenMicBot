# Dynamic cable reference review

In Parametric Studio, open the cable clearance section. Enter cable diameter and minimum bend radius, fixed world anchor (X,Y,Z), moving yaw-local anchor (X,Y,Z), and available length in millimetres. Mark a start pose, move to an end pose, then select Suggest cable routes. Without a marked start, candidates are evaluated at the current pose only.

The nine candidates comprise a direct span and eight routes via enclosure corners inset by margin, cable radius and bend radius. The ranking minimizes summed warning samples, then maximum required length. Select a candidate to preview it; the moving anchor follows XYZA. Review 121 poses for a denser sampled report. Regenerate candidates after changing geometry or motion endpoints. The preview is not persisted in scene profiles.

The coordinate convention is +X horizontal, +Y up, +Z away from grille, A yaw about +Y. Moving anchor coordinates are relative to the nominal pose datum, not a measured connector attachment. Supply measured attachment coordinates before using the model for engineering decisions.

JavaScript modules: cable_anchor_v09, cable_dynamic_v09, cable_route_v09. Python counterparts cover anchor and dynamic review. CI includes cross-runtime comparisons and candidate ranking tests.

## Limitations
Straight spans, conservative component AABBs and discrete pose samples are not a physical cable simulation. Intended contacts may be flagged. No sag, tension, elasticity, connector strain relief, continuous collision detection or hardware motion approval. Candidate ranking does not establish safety or global optimality. Physical measurements and validation remain mandatory.
