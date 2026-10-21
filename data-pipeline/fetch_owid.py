"""Download the Our World in Data CSVs and the province outline used by build.py.

Run from the project root or this folder:  python data-pipeline/fetch_owid.py
"""
from pathlib import Path
import urllib.request

RAW = Path(__file__).resolve().parent / "raw"
FILES = {
    "co2.csv": "https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv",
    "energy.csv": "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv",
    "canada.geojson": "https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/canada.geojson",
}

RAW.mkdir(exist_ok=True)
for name, url in FILES.items():
    print(f"Downloading {name} ...")
    urllib.request.urlretrieve(url, RAW / name)
    print(f"  saved {(RAW / name).stat().st_size / 1e6:.1f} MB")
print("Done. Next: python data-pipeline/build.py")
