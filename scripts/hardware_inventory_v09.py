"""Offline inventory reconciliation; never authorizes hardware motion."""
import json
import argparse
from pathlib import Path

def reconcile(inventory, requirements):
    stock = {}
    for item in inventory:
        key = item["id"]
        if key in stock:
            raise ValueError("Duplicate inventory ID: " + key)
        count = item.get("count")
        if count is not None and (type(count) is not int or count < 0):
            raise ValueError("Invalid count: " + key)
        stock[key] = item
    rows = []
    used = set()
    for req in requirements:
        key, needed = req["id"], req["count"]
        if key in used or type(needed) is not int or needed <= 0:
            raise ValueError("Invalid or duplicate requirement: " + key)
        used.add(key)
        item = stock.get(key, {})
        count = item.get("count")
        verified = item.get("condition") == "verified" and bool(item.get("evidence"))
        available = count if verified else None
        rows.append({"id": key, "required": needed, "recorded": count,
                     "verified_available": available,
                     "shortfall": max(0, needed - available) if available is not None else None,
                     "status": "unknown" if available is None else "shortfall" if available < needed else "quantity_met"})
    return {"items": rows, "physically_verified": False, "safe_motion_approved": False,
            "limitations": ["Quantity reconciliation only; no fit, load or electrical approval."]}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory", type=Path)
    parser.add_argument("requirements", type=Path)
    args = parser.parse_args()
    print(json.dumps(reconcile(json.loads(args.inventory.read_text()), json.loads(args.requirements.read_text())), indent=2))
