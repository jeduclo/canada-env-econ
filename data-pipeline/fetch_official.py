"""Optional: download the full CESI indicator CSVs from canada.ca for inspection.

These are the files behind the figures stored in seed/official.json. Government
CSVs include title and footnote lines around the table, so this script saves the
raw files to raw/official/ and prints the first lines of each. When a new edition
is published, update the matching block in seed/official.json (the URLs there and
below point to the 2026 editions) and rerun build.py.

Run:  python data-pipeline/fetch_official.py
"""
from pathlib import Path
import urllib.request

OUT = Path(__file__).resolve().parent / "raw" / "official"
BASE = "https://www.canada.ca/content/dam/eccc/documents/csv/cesindicators/"
FILES = {
    "ghg-national.csv": BASE + "ghg-emissions/2026/ghg-emissions-national-en.csv",
    "ghg-sector.csv": BASE + "ghg-emissions/2026/ghg-emissions-sector-en.csv",
    "ghg-regional.csv": BASE + "ghg-emissions/2026/ghg-emissions-regional-en.csv",
    "ghg-electricity.csv": BASE + "ghg-emissions/2026/ghg-emissions-electricity-en.csv",
    "air-pollutants-change.csv": BASE + "air-pollutant-emissions/2026/figure-1-APE-PercentChange-en.csv",
    "air-pollutants-by-province.csv": BASE + "air-pollutant-emissions/2026/figure-3-APE-ByProvTerr-en.csv",
    "pm25-national.csv": BASE + "air-quality/2026/EN/2-pm25-average-national-2026-en.csv",
    "pm25-regional.csv": BASE + "air-quality/2026/EN/3-pm25-average-regional-2026-en.csv",
    "ozone-national.csv": BASE + "air-quality/2026/EN/6-ozone-average-national-2026-en.csv",
    "temperature-annual.csv": BASE + "temperature-change/2025/Temperature-change-annual-en.csv",
    "temperature-seasonal.csv": BASE + "temperature-change/2025/Temperature-change-seasonal-en.csv",
    # NPRI facility locations for the environmental-justice project (large file)
    "npri-geolocations.csv": "https://data-donnees.ec.gc.ca/data/substances/plansreports/reporting-facilities-pollutant-release-and-transfer-data/bulk-data-files-for-all-years-releases-disposals-transfers-and-facility-locations/NPRI-INRP_GeolocationsGeolocalisation_1993-present.csv",
}

OUT.mkdir(parents=True, exist_ok=True)
req_headers = {"User-Agent": "Mozilla/5.0 (teaching dashboard data refresh)"}
for name, url in FILES.items():
    try:
        req = urllib.request.Request(url, headers=req_headers)
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        (OUT / name).write_bytes(data)
        head = data[:400].decode("utf-8-sig", errors="replace").splitlines()[:4]
        print(f"OK   {name} ({len(data) / 1e3:.0f} kB)")
        for line in head:
            print("     " + line[:110])
    except Exception as e:  # noqa: BLE001 - report and continue
        print(f"FAIL {name}: {e}")
print(f"\nSaved to {OUT}. Compare with seed/official.json and update values if a new edition is out.")
