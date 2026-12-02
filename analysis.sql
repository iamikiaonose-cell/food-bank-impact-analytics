-- Public values retain their units and original report links.
SELECT year, label, value, unit, status, source
FROM impact
ORDER BY year, metric;

-- Missing values are counted separately from confirmed values, including true zeros.
SELECT year, COUNT(value) AS verified_metrics, COUNT(*) - COUNT(value) AS pending_metrics
FROM impact GROUP BY year ORDER BY year;
