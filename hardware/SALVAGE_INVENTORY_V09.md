# Salvage inventory and BOM reconciliation

Use config/salvage_inventory_v09.json as an initial inventory, not a purchase list. Null means unknown. Record actual model, measured dimensions, count, condition and inspection evidence before marking a stock record verified.

Run:
```sh
python3 scripts/hardware_inventory_v09.py inventory.json requirements.json
```
Requirements are a JSON array of objects with unique id and positive integer count. A requirement without verified stock has unknown shortfall, not zero. A quantity match is not a mechanical fit or safety approval.

Inspect controller revision, independent driver channels, rail/carriage interfaces, screw pitch, motor labels and clip dimensions without energizing equipment. Do not infer electrical compatibility from quantity. Keep requirements separate from inventory so cabinet-specific designs can be compared against the same stock.

No measured stock, final assembly BOM or powered motion approval is supplied by this reference.
