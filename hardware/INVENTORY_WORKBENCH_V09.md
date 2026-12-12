# Inventory workbench

The offline Parametric Rig Studio accepts the inventory JSON from the salvage register. Edit counts, model, inspection evidence and individual lengths; apply edits and export inventory JSON before leaving. The BOM automatically refreshes when enclosure or structural dimensions change. CSV exports quantities and spans; JSON includes the cutting and rail candidate reports.

Only verified records with evidence and individual lengths participate in length matching. Rails are assigned once each by length, not cross-section or carriage compatibility. Extrusion uses a deterministic best-fit decreasing heuristic with kerf charged per cut, including the final cut. Remaining stock includes unused bars and is not necessarily waste. Reference spans are not manufacturing cut lengths.

The mountingReference helper accepts explicit width, height, X/Y hole spacing, hole diameter and edge margin in mm and returns centered four-hole coordinates or rejects insufficient clearance. It is a 2D computational reference, not a CAD plate, structural assessment or fastener selection. No default physical dimensions are assumed.

No physical verification or motion authorization is implied. Browser edits are session-local until exported.
