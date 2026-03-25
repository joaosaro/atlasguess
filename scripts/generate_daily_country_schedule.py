#!/usr/bin/env python3
"""Generate dayKey -> country ISO2 schedule entries.

Usage:
  python scripts/generate_daily_country_schedule.py --start 2026-03-25 --days 120
"""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GEOJSON_PATH = ROOT / "data" / "ne_110m_admin_0_countries.geojson"
SCHEDULE_PATH = ROOT / "data" / "daily-country-schedule.json"


def is_iso2(value: str) -> bool:
    return len(value) == 2 and value.isalpha() and value.upper() == value


def resolve_iso2(properties: dict[str, str]) -> str | None:
    iso_a2 = (properties.get("ISO_A2") or "").strip().upper()
    if is_iso2(iso_a2):
        return iso_a2

    wb_a2 = (properties.get("WB_A2") or "").strip().upper()
    if is_iso2(wb_a2):
        return wb_a2

    adm0_a3 = (properties.get("ADM0_A3") or "").strip().upper()
    if adm0_a3 == "NOR":
        return "NO"

    return None


def load_iso2_catalog() -> list[str]:
    geojson = json.loads(GEOJSON_PATH.read_text())
    catalog: dict[str, str] = {}

    for feature in geojson["features"]:
        properties = feature.get("properties") or {}
        geometry = feature.get("geometry") or {}
        iso2 = resolve_iso2(properties)

        if not iso2 or iso2 in catalog:
            continue

        if geometry.get("type") not in ("Polygon", "MultiPolygon"):
            continue

        country_name = (properties.get("ADMIN") or properties.get("NAME") or "").strip()
        if not country_name:
            continue

        catalog[iso2] = country_name

    return sorted(catalog.keys())


def deterministic_iso2(day_key: str, iso2_catalog: list[str]) -> str:
    seed = f"atlasguess:v1:{day_key}".encode("utf-8")
    digest = hashlib.sha256(seed).digest()
    value = int.from_bytes(digest[:4], "big")
    return iso2_catalog[value % len(iso2_catalog)]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", required=True, help="Start day key (YYYY-MM-DD).")
    parser.add_argument(
        "--days", required=True, type=int, help="Number of days to generate."
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    start = date.fromisoformat(args.start)
    iso2_catalog = load_iso2_catalog()

    generated: dict[str, str] = {}
    for index in range(args.days):
        current = start + timedelta(days=index)
        day_key = current.isoformat()
        generated[day_key] = deterministic_iso2(day_key, iso2_catalog)

    existing = {}
    if SCHEDULE_PATH.exists():
        existing = json.loads(SCHEDULE_PATH.read_text())

    generated.update(existing)
    ordered = dict(sorted(generated.items()))
    SCHEDULE_PATH.write_text(json.dumps(ordered, indent=2) + "\n")


if __name__ == "__main__":
    main()
