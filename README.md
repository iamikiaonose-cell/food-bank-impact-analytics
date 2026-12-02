# Food Bank Impact and Distribution

**Ezekiel Oga · Independent portfolio project inspired by Lagos Food Bank Initiative**

The dashboard presents source-linked, organization-wide figures from the public 2024 and 2025 annual reports. It also includes a fictional food-pack planning scenario. It uses no individual records.

The impact summaries use the same labels and units for these four metrics. Identical counting methods have not been confirmed, and the 2025 report describes a new volunteer-hour tracking system. The 2025 announcement describes growth in meals and people reached, while the impact summaries show lower published totals than the 2024 report. This demo uses the numerical impact summaries and does not interpret the difference as a change in underlying service delivery.

## Open the dashboard

Extract the archive and double-click `index.html`. The dashboard runs offline. Report links require internet access. Use the reporting-year dropdown to check source coverage, then change the number of food packs or volunteers to see how the fictional sites are affected.

The starting example has demand for 260 households, 180 food packs and 8 volunteers. With 20 households per volunteer, staffing limits this scenario to 160 households served and 100 remaining. The allocation assumes one pack per household, fixed fictional site demand and shared capacity. It does not model transport, storage, eligibility, real staffing productivity or actual NGO operations.

## Management review

The final dashboard section summarizes recommendations for reporting and distribution planning. The proposed first decision is to approve a small distribution pilot after the reporting team checks the data definitions and operations confirms stock, staffing, and site demand.

## Inspect and rebuild

Open `food_bank.sqlite` as a new SQLite connection in DBeaver, then run `analysis.sql`. Verify that both years show four verified values and zero pending values. Pending values are SQL NULLs. Meals, beneficiaries, kilograms and hours have distinct units.

Run `python build.py` from this folder to validate `impact.csv` and regenerate SQLite and the static dashboard data. The script uses only the Python standard library. Run `python -m unittest -v test_project` and `node test_planner.cjs` to reproduce the checks.

## Publish

Create a new repository such as `food-bank-impact-analytics` and upload the extracted files at the repository root, including `.nojekyll`. In GitHub Pages settings, deploy from `main` and `/ (root)`. Check the 2024 meals card and default allocation on the published page. The demo has not been deployed to a public repository as part of this package.

## Sources

- [2024 annual report, PDF page 8](https://lagosfoodbank.org/wp-content/uploads/2025/05/2024-ANNUAL-REPORT.pdf#page=8)
- [2025 annual report, printed page 7 / PDF page 9](https://lagosfoodbank.org/wp-content/uploads/2026/06/ANNUAL-REPORT-2025.pdf#page=9)
- [Food Bank Network Nigeria Program](https://lagosfoodbank.org/project/food-bank-network-nigeria-program/)
