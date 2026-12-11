#!/usr/bin/env python3
"""ARCHIVED: old GitHub Projects import prototype, retained for provenance only.

Designed for a user's authenticated GitHub CLI with the "project" OAuth scope.
The owner chose GitHub Issues as the single task list. Imports are disabled.\nNo GitHub token is stored in this repository. By default this is a DRY RUN.

Workflow:
  gh auth status
  gh auth refresh -s project
  python3 scripts/sync_github_project.py --project-url URL
  python3 scripts/sync_github_project.py --project-url URL --apply --create-fields

The script does not close, delete or reassign Issues/PRs. Its only writes are
adding project items, optional custom project fields, and setting field values.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = ROOT / "planning" / "project_portfolio.json"


def project_from_url(url):
    m = re.fullmatch(
        r"https://github\.com/(?:users|orgs)/([A-Za-z0-9-]+)/projects/([0-9]+)/?",
        url.strip()
    )
    if not m:
        raise ValueError("Expected https://github.com/users/OWNER/projects/NUMBER "
                         "or https://github.com/orgs/OWNER/projects/NUMBER")
    return m.group(1), int(m.group(2))


def load_inventory(path=INVENTORY):
    obj = json.loads(Path(path).read_text(encoding="utf-8"))
    if obj.get("schema") != "openmicbot.project_portfolio.v1":
        raise ValueError("Invalid portfolio schema")
    items = obj.get("items")
    if not isinstance(items, list) or not items:
        raise ValueError("No project items")
    urls = [item["url"] for item in items]
    if len(set(urls)) != len(urls):
        raise ValueError("Duplicate issue/PR URL in portfolio")
    if any(item.get("status") not in obj["statuses"] for item in items):
        raise ValueError("Item has unknown workflow status")
    if any(item.get("priority") not in ("P0", "P1", "P2", "P3") for item in items):
        raise ValueError("Item has invalid priority")
    return obj


def gh(*args):
    if not shutil.which("gh"):
        raise RuntimeError("GitHub CLI 'gh' is not installed")
    p = subprocess.run(["gh", *map(str, args)], capture_output=True,
                       text=True, check=False)
    if p.returncode:
        raise RuntimeError("gh command failed: " + " ".join(map(str, args[:4]))
                           + "\n" + p.stderr[-1300:])
    if p.stdout.strip():
        try:
            return json.loads(p.stdout)
        except json.JSONDecodeError:
            return p.stdout.strip()
    return None


def project_fields(number, owner):
    data = gh("project", "field-list", number, "--owner", owner,
              "--format", "json", "--limit", 100)
    return {f["name"]: f for f in data.get("fields", [])}


def ensure_fields(number, owner, names, apply, create_fields=False):
    definitions = {
        "Workflow": ("SINGLE_SELECT",
                     ["Backlog", "Ready", "In Progress", "Review", "Done", "Blocked"]),
        "Priority": ("SINGLE_SELECT", ["P0", "P1", "P2", "P3"]),
        "Area": ("SINGLE_SELECT", names),
        "Target version": ("TEXT", None),
    }
    available = project_fields(number, owner) if apply else {}
    for key, (kind, options) in definitions.items():
        if key in available:
            continue
        if not apply or not create_fields:
            print("FIELD NOT CREATED:", key,
                  "(add --apply --create-fields to create missing fields)")
            continue
        command = ["project", "field-create", number, "--owner", owner,
                   "--name", key, "--data-type", kind]
        if options is not None:
            command += ["--single-select-options", ",".join(options)]
        gh(*command)
        print("FIELD CREATED:", key)
    return project_fields(number, owner) if apply else available


def existing_urls(number, owner):
    data = gh("project", "item-list", number, "--owner", owner,
              "--format", "json", "--limit", 1000)
    found = set()
    for item in data.get("items", []):
        content = item.get("content") or {}
        for url in (content.get("url"), item.get("url")):
            if isinstance(url, str):
                found.add(url.rstrip("/"))
    return found


def desired_status(status, fields):
    field = fields.get("Status") or {}
    options = {o["name"] for o in field.get("options", [])}
    if not options:
        return None
    if status in options:
        return status
    for fallback in (("Backlog", "Todo"), ("Ready", "Todo"),
                     ("Blocked", "Todo"), ("Review", "In Progress")):
        if status == fallback[0] and fallback[1] in options:
            return fallback[1]
    if status == "Done" and "Done" in options:
        return "Done"
    return None


def set_field(number, owner, url, field, value, available):
    if field not in available:
        return
    try:
        gh("project", "item-edit", number, "--owner", owner,
           "--url", url, "--field", field, "--value", value)
    except RuntimeError as err:
        # Keep going: an admin may have custom fields with incompatible options.
        print("WARNING: unable to set", field, "on", url, ":", err, file=sys.stderr)


def sync(portfolio, owner, number, apply=False, create_fields=False):
    if apply:
        raise RuntimeError("GitHub Projects synchronization has been retired: use GitHub Issues only")
    items = portfolio["items"]
    print(f"Project owner={owner}, number={number}; total={len(items)}")
    if not apply:
        for i in items:
            print(f"DRY RUN {i['status']:12} {i['priority']} {i['area']:14} {i['url']}")
        print("No changes made. Rerun with --apply, and --create-fields if desired.")
        return {"planned": len(items), "added": 0}
    # Fail before any write if the project is not accessible to this gh account.
    project = gh("project", "view", number, "--owner", owner, "--format", "json")
    if not project or not project.get("id"):
        raise RuntimeError("Cannot access project or project ID")
    gh("project", "link", number, "--owner", owner,
       "--repo", portfolio["repository"])
    names = sorted(set(i["area"] for i in items))
    fields = ensure_fields(number, owner, names, apply=True,
                           create_fields=create_fields)
    urls = existing_urls(number, owner)
    n_added = 0
    for i in items:
        url = i["url"].rstrip("/")
        if url not in urls:
            gh("project", "item-add", number, "--owner", owner,
               "--url", url, "--format", "json")
            urls.add(url)
            n_added += 1
            print("ADDED", url)
        else:
            print("EXISTS", url)
        for key, value in (("Workflow", i["status"]),
                           ("Priority", i["priority"]), ("Area", i["area"]),
                           ("Target version", i["target_version"])):
            set_field(number, owner, url, key, value, fields)
        normalized = desired_status(i["status"], fields)
        if normalized:
            set_field(number, owner, url, "Status", normalized, fields)
    print(f"SYNC COMPLETE: {len(items)} desired, {n_added} added; "
          "verify GitHub Project columns and auto-add settings in the UI.")
    return {"planned": len(items), "added": n_added}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project-url", required=True,
                        help="URL of an already-created GitHub Projects v2 board")
    parser.add_argument("--apply", action="store_true", help="RETIRED: deliberately refuses Project writes")
    parser.add_argument("--create-fields", action="store_true",
                        help="Create missing Workflow/Priority/Area/Target version fields")
    args = parser.parse_args()
    owner, number = project_from_url(args.project_url)
    portfolio = load_inventory()
    sync(portfolio, owner, number, apply=args.apply,
         create_fields=args.create_fields)


if __name__ == "__main__":
    main()
