"""Check the bundled database against the source CSV and validator."""
import csv
import sqlite3
import unittest
from pathlib import Path

from build import validate

ROOT = Path(__file__).resolve().parent


class ImpactTest(unittest.TestCase):
    def setUp(self):
        with (ROOT / "impact.csv").open(encoding="utf-8", newline="") as file:
            self.rows = list(csv.DictReader(file))

    def test_database_matches_csv(self):
        expected = [(row["year"], row["metric"], row["label"], row["unit"],
                     row["value"], row["source"], row["status"])
                    for row in validate(self.rows)]
        with sqlite3.connect(ROOT / "food_bank.sqlite") as db:
            self.assertEqual(db.execute("PRAGMA integrity_check").fetchone(), ("ok",))
            self.assertEqual(sorted(db.execute("SELECT * FROM impact")), sorted(expected))

    def test_duplicate_rejected(self):
        self.rows.append(self.rows[0].copy())
        with self.assertRaises(ValueError):
            validate(self.rows)

    def test_wrong_unit_rejected(self):
        self.rows[0]["unit"] = "kg"
        with self.assertRaises(ValueError):
            validate(self.rows)

    def test_missing_verified_value_rejected(self):
        self.rows[0]["value"] = ""
        with self.assertRaises(ValueError):
            validate(self.rows)
