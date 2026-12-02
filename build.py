"""Validate reported metrics and generate the SQLite database and web data."""
import csv
import json
import math
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent
UNITS = {"meals": "meals", "beneficiaries": "beneficiaries",
         "rescued": "kg", "volunteers": "hours"}


def validate(rows):
    seen = set()
    for row in rows:
        row["year"] = int(row["year"])
        key = (row["year"], row["metric"])
        if key in seen or UNITS.get(row["metric"]) != row["unit"]:
            raise ValueError(f"Duplicate metric or invalid unit for {key}")
        seen.add(key)
        if not row["label"] or not row["source"].startswith("https://lagosfoodbank.org/"):
            raise ValueError(f"Missing label or trusted report link for {key}")
        value = float(row["value"]) if row["value"] != "" else None
        if value is not None and (not math.isfinite(value) or value < 0):
            raise ValueError(f"Invalid value for {key}")
        expected = "verified" if value is not None else "pending"
        if row["status"] != expected:
            raise ValueError(f"Value and verification status disagree for {key}")
        row["value"] = value
    if seen != {(year, metric) for year in (2024, 2025) for metric in UNITS}:
        raise ValueError("Expected four metric slots for each reporting year")
    return rows


def build():
    with (ROOT / "impact.csv").open(encoding="utf-8", newline="") as file:
        rows = validate(list(csv.DictReader(file)))
    with sqlite3.connect(ROOT / "food_bank.sqlite") as db:
        db.execute("DROP TABLE IF EXISTS impact")
        db.execute("""
            CREATE TABLE impact (
                year INTEGER, metric TEXT, label TEXT NOT NULL, unit TEXT NOT NULL,
                value REAL, source TEXT NOT NULL, status TEXT NOT NULL,
                PRIMARY KEY (year, metric),
                CHECK ((status='verified' AND value IS NOT NULL AND value>=0)
                       OR (status='pending' AND value IS NULL)))
        """)
        db.executemany("INSERT INTO impact VALUES (:year,:metric,:label,:unit,:value,:source,:status)", rows)
        assert db.execute("PRAGMA integrity_check").fetchone() == ("ok",)
    script = "window.impactData = " + json.dumps(rows, allow_nan=False) + ";\n"
    (ROOT / "impact-data.js").write_text(script, encoding="utf-8")


if __name__ == "__main__":
    build()
