"""Build the dashboard's data files.

Reads
  seed/official.json        hand-verified Government of Canada figures
  raw/co2.csv, raw/energy.csv   Our World in Data (downloaded by fetch_owid.py)
  raw/official/*.csv        optional full CESI CSVs (downloaded by fetch_official.py)

Writes
  ../public/data/*.json     one file per dashboard page
  ../public/data/csv/*.csv  tidy CSVs students can download

Run from this folder:  python build.py
Uses only the Python standard library so it runs anywhere.
"""
from __future__ import annotations

import csv
import datetime as dt
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
OUT = HERE.parent / "public" / "data"
CSV_OUT = OUT / "csv"
VINTAGE = dt.date.today().isoformat()

PROVINCES = ["NL", "PE", "NS", "NB", "QC", "ON", "MB", "SK", "AB", "BC", "YT", "NT", "NU"]
OWID_LICENCE = "CC BY 4.0 (Our World in Data)"
OGL = "Open Government Licence – Canada"
OWID_CO2_URL = "https://github.com/owid/co2-data"
OWID_ENERGY_URL = "https://github.com/owid/energy-data"


# ---------------------------------------------------------------- helpers
def num(x: str | None) -> float | None:
    if x is None or x == "":
        return None
    try:
        v = float(x)
    except ValueError:
        return None
    return v if math.isfinite(v) else None


def rnd(x: float | None, d: int = 3) -> float | None:
    return None if x is None else round(x, d)


def write_json(name: str, payload: dict) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    payload = {"vintage": VINTAGE, **payload}
    (OUT / f"{name}.json").write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


CATALOGUE: list[dict] = []


def write_csv(name: str, rows: list[dict], *, title: str, source: str, url: str, licence: str, unit: str) -> None:
    CSV_OUT.mkdir(parents=True, exist_ok=True)
    if not rows:
        return
    cols = list(rows[0].keys())
    with (CSV_OUT / f"{name}.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    CATALOGUE.append({"file": f"/data/csv/{name}.csv", "title": title, "source": source, "url": url,
                      "licence": licence, "unit": unit, "rows": len(rows), "columns": cols})


def read_owid(path: Path) -> list[dict]:
    with path.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


# ---------------------------------------------------------------- load
seed = json.loads((HERE / "seed" / "official.json").read_text(encoding="utf-8"))
co2 = read_owid(RAW / "co2.csv")
energy = read_owid(RAW / "energy.csv")

canada_co2 = {int(r["year"]): r for r in co2 if r["country"] == "Canada"}
canada_energy = {int(r["year"]): r for r in energy if r["country"] == "Canada"}


# ---------------------------------------------------------------- emissions page
nat = seed["ghg_national"]
national = [{"year": y, "ghg": v} for y, v in zip(nat["years"], nat["values"])]
sec = seed["ghg_sector"]
sectors = sec["sectors"]
sector_rows = [{"year": r[0], **{s: r[i + 1] for i, s in enumerate(sectors)}} for r in sec["rows"]]

prov = seed["ghg_province"]
pop24 = seed["population_2024"]["values"]
gdp24 = seed["gdp_province"]["nominal_2024"]
province_rows = []
for p in PROVINCES:
    g1990, g2005, g2024 = prov["rows"][p]
    province_rows.append({
        "code": p,
        "ghg1990": g1990, "ghg2005": g2005, "ghg2024": g2024,
        "change2005pct": rnd((g2024 - g2005) / g2005 * 100, 1),
        "perCapita": rnd(g2024 * 1e6 / pop24[p], 1),                      # t CO2e per person
        "perGdp": rnd(g2024 * 1e6 / gdp24[p], 0),                         # t CO2e per $1 million of GDP
        "pop2024": pop24[p], "gdp2024": gdp24[p],
        "gdpPerCapita": round(gdp24[p] * 1e6 / pop24[p]),
    })

write_json("emissions", {
    "national": national, "nationalMeta": {k: nat[k] for k in ("unit", "source", "url", "notes")},
    "sectors": sectors, "sectorRows": sector_rows, "sectorMeta": {k: sec[k] for k in ("unit", "source", "url", "notes")},
    "provinces": province_rows, "provinceMeta": {"source": prov["source"], "url": prov["url"], "notes": prov["notes"],
                                                  "popSource": seed["population_2024"]["source"], "popUrl": seed["population_2024"]["url"],
                                                  "gdpSource": seed["gdp_province"]["source"], "gdpUrl": seed["gdp_province"]["url"]},
    "targets": seed["targets"], "intensity": seed["ghg_intensity_endpoints"],
})
write_csv("ghg_national", national, title=nat["title"], source=nat["source"], url=nat["url"], licence=OGL, unit=nat["unit"])
write_csv("ghg_by_sector", [{"year": r["year"], "sector": s, "mt_co2e": r[s]} for r in sector_rows for s in sectors],
          title=sec["title"], source=sec["source"], url=sec["url"], licence=OGL, unit=sec["unit"])
write_csv("ghg_by_province", [{"province": r["code"], "ghg_1990_mt": r["ghg1990"], "ghg_2005_mt": r["ghg2005"], "ghg_2024_mt": r["ghg2024"],
                               "population_2024": r["pop2024"], "gdp_2024_cad_millions": r["gdp2024"],
                               "t_per_capita_2024": r["perCapita"], "t_per_million_gdp_2024": r["perGdp"]} for r in province_rows],
          title="GHG emissions, population and GDP by province and territory", source=f"{prov['source']}; Statistics Canada",
          url=prov["url"], licence=OGL, unit="Mt CO2e; persons; $ millions")


# ---------------------------------------------------------------- decoupling page (Kaya identity)
kaya = []
for y in range(1990, 2025):
    r = canada_co2.get(y)
    if not r:
        continue
    pop, gdp, en, c = num(r["population"]), num(r["gdp"]), num(r["primary_energy_consumption"]), num(r["co2"])
    if None in (pop, gdp, en, c):
        continue
    kaya.append({"year": y, "population": pop, "gdp": gdp, "energyTwh": en, "co2Mt": c,
                 "gdpPerCapita": gdp / pop, "energyPerGdp": en * 1e9 / gdp, "co2PerEnergy": c * 1000 / en})
base = kaya[0]
for k in kaya:
    for f in ("population", "gdpPerCapita", "energyPerGdp", "co2PerEnergy", "co2Mt", "gdp"):
        k[f + "Idx"] = rnd(k[f] / base[f] * 100, 1)
for k in kaya:
    k["gdpPerCapita"] = round(k["gdpPerCapita"])
    k["energyPerGdp"] = rnd(k["energyPerGdp"], 3)   # kWh per international-$
    k["co2PerEnergy"] = rnd(k["co2PerEnergy"], 1)   # g CO2 per kWh of primary energy

peers = ["Canada", "United States", "Australia", "United Kingdom", "Germany"]
peer_rows = []
for y in range(1990, 2025):
    row = {"year": y}
    for c in peers:
        r = next((x for x in co2 if x["country"] == c and x["year"] == str(y)), None)
        row[c] = rnd(num(r["co2_per_capita"]) if r else None, 2)
    peer_rows.append(row)

write_json("decoupling", {"kaya": kaya, "peers": peers, "peerRows": peer_rows,
                          "meta": {"source": "Our World in Data — CO2 and Greenhouse Gas Emissions dataset (Global Carbon Budget, Energy Institute, Maddison Project)",
                                   "url": OWID_CO2_URL, "licence": OWID_LICENCE,
                                   "notes": ["CO2 here is fossil-fuel and industry CO2 only (not all greenhouse gases), so totals are lower than the National Inventory.",
                                             "GDP is in constant international dollars (Maddison Project); the series ends when Maddison does.",
                                             "Primary energy uses the substitution method."]}})
write_csv("kaya_canada", [{"year": k["year"], "population": k["population"], "gdp_intl_dollars": k["gdp"], "primary_energy_twh": k["energyTwh"],
                           "co2_mt": k["co2Mt"]} for k in kaya],
          title="Kaya identity inputs, Canada", source="Our World in Data — CO2 dataset", url=OWID_CO2_URL, licence=OWID_LICENCE,
          unit="persons; international-$ (2011 prices); TWh; Mt CO2")
write_csv("co2_per_capita_peers", [{"year": r["year"], "country": c, "t_co2_per_capita": r[c]} for r in peer_rows for c in peers if r[c] is not None],
          title="Fossil CO2 per person, Canada and peers", source="Our World in Data — CO2 dataset", url=OWID_CO2_URL, licence=OWID_LICENCE, unit="t CO2 per person")


# ---------------------------------------------------------------- energy page
SOURCES = [("Hydro", "hydro_electricity"), ("Nuclear", "nuclear_electricity"), ("Wind", "wind_electricity"),
           ("Solar", "solar_electricity"), ("Bioenergy", "biofuel_electricity"), ("Natural gas", "gas_electricity"),
           ("Coal", "coal_electricity"), ("Oil", "oil_electricity")]
elec = []
for y in sorted(canada_energy):
    r = canada_energy[y]
    vals = {name: num(r[col]) for name, col in SOURCES}
    if y < 1990 or all(v is None for v in vals.values()):
        continue
    row = {"year": y, **{k: rnd(v, 1) for k, v in vals.items()}}
    row["lowCarbonShare"] = rnd(num(r["low_carbon_share_elec"]), 1)
    row["total"] = rnd(sum(v for v in vals.values() if v is not None), 1)
    elec.append(row)
prof = seed["electricity_profiles"]
write_json("energy", {"sources": [s for s, _ in SOURCES], "electricity": elec, "profiles": prof,
                      "meta": {"source": "Our World in Data — Energy dataset (Ember, Energy Institute Statistical Review)", "url": OWID_ENERGY_URL,
                               "licence": OWID_LICENCE}})
write_csv("electricity_canada", [{"year": r["year"], "source": s, "twh": r[s]} for r in elec for s, _ in SOURCES if r[s] is not None],
          title="Electricity generation by source, Canada", source="Our World in Data — Energy dataset", url=OWID_ENERGY_URL,
          licence=OWID_LICENCE, unit="TWh")


# ---------------------------------------------------------------- air page
apc = seed["air_pollutants_change"]
aps = seed["air_pollutants_province_share"]
pops_total = pop24["CA"]
share_rows = []
for p in PROVINCES:
    row = {"code": p, "popShare": rnd(pop24[p] / pops_total * 100, 2)}
    for i, pol in enumerate(aps["pollutants"]):
        row[pol] = aps["rows"][p][i]
    share_rows.append(row)
pm = seed["pm25_national"]
pmr = seed["pm25_regional"]
write_json("air", {
    "pollutants": apc["pollutants"],
    "change": [{"year": r[0], **{p: r[i + 1] for i, p in enumerate(apc["pollutants"])}} for r in apc["rows"]],
    "changeMeta": {k: apc[k] for k in ("unit", "source", "url")},
    "provinceShare": share_rows, "provinceShareMeta": {k: aps[k] for k in ("unit", "source", "url", "notes")},
    "soxNox": [{"year": r[0], "SOx": r[1], "NOx": r[2]} for r in seed["sox_nox_kt"]["rows"]],
    "pm25": [{"year": r[0], "average": r[1], "p10": r[2], "p90": r[3]} for r in pm["rows"]], "caaqs": pm["caaqs_2020"],
    "pm25Regional": [{"year": r[0], **{reg: r[i + 1] for i, reg in enumerate(pmr["regions"])}} for r in pmr["rows"]],
    "regions": pmr["regions"],
    "ozone": [{"year": r[0], "ozone": r[1]} for r in seed["ozone_national"]["rows"]],
    "aqMeta": {"source": pm["source"], "url": pm["url"]},
})
write_csv("air_pollutants_change_since_1990", [{"year": r[0], "pollutant": p, "pct_change": r[i + 1]} for r in apc["rows"] for i, p in enumerate(apc["pollutants"])],
          title=apc["title"], source=apc["source"], url=apc["url"], licence=OGL, unit=apc["unit"])
write_csv("air_pollutants_by_province_2024", [{"province": r["code"], "population_share_pct": r["popShare"], **{p: r[p] for p in aps["pollutants"]}} for r in share_rows],
          title=aps["title"], source=aps["source"], url=aps["url"], licence=OGL, unit=aps["unit"])
write_csv("pm25_regional", [{"year": r[0], "region": reg, "ug_m3": r[i + 1]} for r in pmr["rows"] for i, reg in enumerate(pmr["regions"])],
          title=pmr["title"], source=pmr["source"], url=pmr["url"], licence=OGL, unit=pmr["unit"])


# ---------------------------------------------------------------- climate page
t = seed["temperature"]
xs, ys = t["years"], t["values"]
n = len(xs)
mx, my = sum(xs) / n, sum(ys) / n
slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
intercept = my - slope * mx
temps = []
for i, (x, y) in enumerate(zip(xs, ys)):
    window = ys[max(0, i - 4): i + 1] if i >= 4 else None
    temps.append({"year": x, "departure": y, "trend": rnd(intercept + slope * x, 2),
                  "rolling5": rnd(sum(window) / 5, 2) if window else None})
write_json("climate", {"temperature": temps, "slopePerDecade": rnd(slope * 10, 3),
                       "totalChange": rnd(slope * (xs[-1] - xs[0]), 2), "seasonal": t["seasonal_trend_1948_2024"],
                       "meta": {k: t[k] for k in ("unit", "source", "url")}})
write_csv("temperature_departures", [{"year": r["year"], "departure_c": r["departure"]} for r in temps],
          title=t["title"], source=t["source"], url=t["url"], licence=OGL, unit=t["unit"])


# ---------------------------------------------------------------- carbon pricing page
cp = seed["carbon_price"]
years = sorted({y for key in ("historical", "previous_schedule", "new_industrial", "fuel_charge") for y, _ in cp[key]} | set(range(2019, 2041)))


def interp(points: list[list[float]], y: int) -> float | None:
    pts = sorted(points)
    for (x0, v0), (x1, v1) in zip(pts, pts[1:]):
        if x0 <= y <= x1:
            return v0 if x1 == x0 else round(v0 + (v1 - v0) * (y - x0) / (x1 - x0), 1)
    return None


price_rows = []
for y in years:
    price_rows.append({
        "year": y,
        "benchmark": dict(cp["historical"]).get(y),
        "previous": dict(cp["previous_schedule"]).get(y),
        "industrial": interp(cp["new_industrial"], y),
        "industrialStated": y in dict(cp["new_industrial"]),
        "fuelCharge": dict(cp["fuel_charge"]).get(y),
    })
write_json("pricing", {"rows": price_rows, "notes": cp["notes"], "sources": cp["sources"], "unit": cp["unit"]})
write_csv("carbon_price_trajectories", [{k: v for k, v in r.items() if k != "industrialStated"} for r in price_rows],
          title=cp["title"], source="Government of Canada; ICAP; Carbon Pulse", url=cp["sources"][0]["url"], licence="Facts compiled from public sources",
          unit=cp["unit"])


# ---------------------------------------------------------------- green economy page
ct = seed["cleantech_2024"]
write_json("green", {"cleantech": ct,
                     "provinces": [{"code": r["code"], "gdpPerCapita": r["gdpPerCapita"], "perCapita": r["perCapita"], "pop": r["pop2024"],
                                    "perGdp": r["perGdp"]} for r in province_rows],
                     "growth": [{"year": y, "ECT sector": a, "Whole economy": b} for y, a, b in zip(ct["growth"]["years"], ct["growth"]["ect_pct"], ct["growth"]["economy_pct"])],
                     "realGrowth": {"years": seed["gdp_province"]["real_growth_years"], "values": seed["gdp_province"]["real_growth_pct"]}})


# ---------------------------------------------------------------- stats lab (cross-country)
energy_idx = {(r["country"], r["year"]): r for r in energy}
LAB_YEARS = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2022]
countries = []
for r in co2:
    iso = r["iso_code"]
    if not iso or iso.startswith("OWID") or len(iso) != 3:
        continue
    y = int(r["year"])
    if y not in LAB_YEARS:
        continue
    pop, gdp = num(r["population"]), num(r["gdp"])
    if not pop or not gdp or pop < 1_000_000:
        continue
    e = energy_idx.get((r["country"], r["year"]), {})
    countries.append({
        "c": r["country"], "iso": iso, "y": y, "pop": round(pop),
        "gdppc": round(gdp / pop),
        "co2pc": rnd(num(r["co2_per_capita"]), 2),
        "ghgpc": rnd(num(r["ghg_excluding_lucf_per_capita"]), 2),
        "energypc": rnd(num(r["energy_per_capita"]), 0),
        "lowcarb": rnd(num(e.get("low_carbon_share_elec")), 1),
    })
write_json("lab", {"years": LAB_YEARS, "rows": countries,
                   "variables": {
                       "gdppc": {"label": "GDP per person", "unit": "international-$", "log": True},
                       "co2pc": {"label": "Fossil CO₂ per person", "unit": "t", "log": True},
                       "ghgpc": {"label": "GHG per person (excl. land use)", "unit": "t CO₂e", "log": True},
                       "energypc": {"label": "Energy use per person", "unit": "kWh", "log": True},
                       "lowcarb": {"label": "Low-carbon share of electricity", "unit": "%", "log": False}},
                   "meta": {"source": "Our World in Data — CO2 and Energy datasets", "url": OWID_CO2_URL, "licence": OWID_LICENCE,
                            "notes": ["Countries with fewer than 1 million people are excluded.", "GDP in constant international dollars (Maddison Project)."]}})
write_csv("countries_panel", [{"country": r["c"], "iso3": r["iso"], "year": r["y"], "population": r["pop"], "gdp_per_capita": r["gdppc"],
                               "co2_per_capita_t": r["co2pc"], "ghg_per_capita_t": r["ghgpc"], "energy_per_capita_kwh": r["energypc"],
                               "low_carbon_electricity_pct": r["lowcarb"]} for r in countries],
          title="Cross-country panel for the Stats Lab", source="Our World in Data — CO2 and Energy datasets", url=OWID_CO2_URL,
          licence=OWID_LICENCE, unit="see columns")


# ================================================================ SOCIAL CONDITIONS
soc = json.loads((HERE / "seed" / "social.json").read_text(encoding="utf-8"))
ALL = PROVINCES

# --- food insecurity
fif = soc["food_insecurity_family"]
fi_trend = [{"year": y, **{k: v["pct"][i] for k, v in fif["rows"].items()}} for i, y in enumerate(fif["years"])]
fip = soc["food_insecurity_province"]
fi_prov = [{"code": p, "fi2023": fip["rows"][p][0], "fi2024": fip["rows"][p][1],
            "change": rnd(fip["rows"][p][1] - fip["rows"][p][0], 1)} for p in ALL]
write_json("food", {"family": fif, "trend": fi_trend, "province": fi_prov, "provinceMeta": {k: fip[k] for k in ("source", "url", "url2", "notes")},
                    "severity": soc["food_insecurity_severity_2024"], "childrenProvince": fip["children_2024"]})
write_csv("food_insecurity_by_family_type", [{"year": y, "family_type": k, "pct_persons": v["pct"][i]} for k, v in fif["rows"].items() for i, y in enumerate(fif["years"])],
          title=fif["title"], source=fif["source"], url=fif["url"], licence=OGL, unit=fif["unit"])
write_csv("food_insecurity_by_province", [{"province": r["code"], "pct_2023": r["fi2023"], "pct_2024": r["fi2024"]} for r in fi_prov],
          title=fip["title"], source=fip["source"], url=fip["url"], licence=OGL, unit=fip["unit"])

# --- poverty and inequality
pa = soc["poverty_age"]
pov_trend = [{"year": y, **{k: v["pct"][i] for k, v in pa["rows"].items()}} for i, y in enumerate(pa["years"])]
pp = soc["poverty_province"]
pov_prov = [{"code": p, "pov2023": pp["rows"][p][0], "pov2024": pp["rows"][p][1]} for p in ALL]
inc = soc["income_family"]
inc_rows = [{"family": r[0], "market": r[1], "transfers": r[2], "afterTax": r[3]} for r in inc["rows"]]
mip = soc["median_income_province"]
gini = soc["gini"]
write_json("poverty", {"age": pa, "trend": pov_trend, "province": pov_prov, "provinceMeta": {k: pp[k] for k in ("source", "url", "notes")},
                       "income": inc_rows, "incomeMeta": {k: inc[k] for k in ("title", "unit", "source", "url", "notes")},
                       "gini": [{"year": y, "gini": v} for y, v in zip(gini["years"], gini["values"])], "giniMeta": {k: gini[k] for k in ("title", "unit", "source", "url", "notes")},
                       "medianIncome": [{"year": y, **{p: mip["rows"][p][i] for p in mip["rows"]}} for i, y in enumerate(mip["years"])],
                       "medianMeta": {k: mip[k] for k in ("title", "unit", "source", "url")}})
write_csv("poverty_by_age_family", [{"year": y, "group": k, "pct_below_mbm": v["pct"][i]} for k, v in pa["rows"].items() for i, y in enumerate(pa["years"])],
          title=pa["title"], source=pa["source"], url=pa["url"], licence=OGL, unit=pa["unit"])
write_csv("poverty_by_province", [{"province": r["code"], "pct_2023": r["pov2023"], "pct_2024": r["pov2024"]} for r in pov_prov],
          title=pp["title"], source=pp["source"], url=pp["url"], licence=OGL, unit=pp["unit"])
write_csv("income_by_family_type_2024", [{"family_type": r["family"], "median_market_income": r["market"], "median_transfers": r["transfers"], "median_after_tax_income": r["afterTax"]} for r in inc_rows],
          title=inc["title"], source=inc["source"], url=inc["url"], licence=OGL, unit=inc["unit"])
write_csv("gini_after_tax", [{"year": y, "gini": v} for y, v in zip(gini["years"], gini["values"])],
          title=gini["title"], source=gini["source"], url=gini["url"], licence=OGL, unit="index")
write_csv("median_after_tax_income_by_province", [{"year": y, "province": p, "median_after_tax_2024_dollars": mip["rows"][p][i]} for p in mip["rows"] for i, y in enumerate(mip["years"])],
          title=mip["title"], source=mip["source"], url=mip["url"], licence=OGL, unit=mip["unit"])

# --- housing
chn = soc["core_housing_need"]
rm = soc["rental_market"]
write_json("housing", {"core": chn, "rental": rm,
                       "province": [{"code": p, "chn2018": chn["province"][p][0], "chn2022": chn["province"][p][1]} for p in chn["province"]],
                       "tenure": [{"group": k, "y2018": v[0], "y2022": v[1]} for k, v in chn["tenure"].items()],
                       "cities": [{"city": k, "pct": v} for k, v in sorted(chn["cities_2022"].items(), key=lambda kv: -kv[1])]})
write_csv("core_housing_need_by_province", [{"province": p, "pct_2018": v[0], "pct_2022": v[1]} for p, v in chn["province"].items()],
          title=chn["title"], source=chn["source"], url=chn["url"], licence="CMHC data, used with attribution", unit=chn["unit"])

# --- homelessness
su = soc["shelter_use"]
shelter_rows = [{"year": y, "users": u, "occupancy": o, "beds": b} for y, u, o, b in zip(su["years"], su["users"], su["occupancy_pct"], su["beds"])]
chronic_rows = [{"year": y, "pct": p, "count": c} for y, p, c in zip(su["chronic_years"], su["chronic_pct"], su["chronic_count"])]
cap = soc["shelter_capacity_2024"]
cap_rows = []
for p in ALL:
    r = cap["rows"][p]
    cap_rows.append({"code": p, **r, "emergencyPer10k": rnd(r["emergency_beds"] / pop24[p] * 10000, 1),
                     "allBedsPer10k": rnd((r["emergency_beds"] + r["transitional_beds"] + r["dv_beds"]) / pop24[p] * 10000, 1)})
write_json("homelessness", {"shelter": shelter_rows, "chronic": chronic_rows, "shelterMeta": {k: su[k] for k in ("title", "source", "url", "notes")},
                            "profile": su["profile_2024"], "nightly2024": su["nightly_2024"], "nightly2023": su["nightly_2023"], "indigenousPop": su["indigenous_population_share"],
                            "pit": soc["pit_2024"], "capacity": cap_rows, "capacityMeta": {k: cap[k] for k in ("title", "unit", "source", "url", "notes", "totals")}})
write_csv("shelter_use_national", [{"year": r["year"], "unique_shelter_users": r["users"], "occupancy_pct": r["occupancy"], "permanent_beds": r["beds"]} for r in shelter_rows],
          title=su["title"], source=su["source"], url=su["url"], licence=OGL, unit="people; %; beds")
write_csv("shelter_capacity_by_province_2024", [{"province": r["code"], "emergency_shelters": r["emergency_shelters"], "emergency_beds": r["emergency_beds"],
                                                  "transitional_beds": r["transitional_beds"], "domestic_violence_beds": r["dv_beds"],
                                                  "emergency_beds_per_10k": r["emergencyPer10k"]} for r in cap_rows],
          title=cap["title"], source=cap["source"], url=cap["url"], licence=OGL, unit="beds; beds per 10,000 people")

# --- food banks
hc = soc["hungercount"]
prov_pop = dict(pop24)
prov_pop["TERR"] = pop24["YT"] + pop24["NT"] + pop24["NU"]
fb_prov = [{"code": k, "visits": v[0], "change2024": v[1], "change2019": v[2], "per1000": rnd(v[0] / prov_pop[k] * 1000, 1)} for k, v in hc["province_2025"].items()]
write_json("foodbanks", {"series": [{"year": y, "visits": v, "derived": d} for y, v, d in hc["series"]], "province": fb_prov,
                         "clients": hc["clients_2025"], "income": hc["income_2025"], "children": hc["children_visits_2025"], "reporting": hc["food_banks_reporting"],
                         "meta": {k: hc[k] for k in ("title", "unit", "source", "url", "url2", "notes")}})
write_csv("food_bank_visits", [{"year": y, "march_visits": v, "derived_from_growth_rate": d} for y, v, d in hc["series"]],
          title=hc["title"], source=hc["source"], url=hc["url"], licence="Food Banks Canada, used with attribution", unit=hc["unit"])
write_csv("food_bank_visits_by_province_2025", [{"province": r["code"], "march_2025_visits": r["visits"], "pct_change_vs_2024": r["change2024"], "pct_change_vs_2019": r["change2019"], "visits_per_1000_people": r["per1000"]} for r in fb_prov],
          title="Food bank visits by province, March 2025", source=hc["source"], url=hc["url"], licence="Food Banks Canada, used with attribution", unit="visits")

# --- social lab: one row per province/territory, every indicator side by side
chn_prov = chn["province"]
fb_by = {r["code"]: r["per1000"] for r in fb_prov}
lab_rows = []
for p in ALL:
    lab_rows.append({
        "code": p,
        "foodInsecurity": fip["rows"][p][1],
        "poverty": pp["rows"][p][1],
        "medianIncome": mip["rows"][p][4],
        "coreHousingNeed": chn_prov[p][1] if p in chn_prov else None,
        "foodBankPer1000": fb_by.get(p),
        "shelterBedsPer10k": next(r["emergencyPer10k"] for r in cap_rows if r["code"] == p),
        "ghgPerCapita": next(r["perCapita"] for r in province_rows if r["code"] == p),
        "pop": pop24[p],
    })
write_json("social_lab", {"rows": lab_rows, "variables": {
    "foodInsecurity": {"label": "Food insecurity", "unit": "% of persons, 2024"},
    "poverty": {"label": "Poverty rate (MBM)", "unit": "% of persons, 2024"},
    "medianIncome": {"label": "Median after-tax income", "unit": "2024 $"},
    "coreHousingNeed": {"label": "Core housing need", "unit": "% of households, 2022"},
    "foodBankPer1000": {"label": "Food bank visits", "unit": "per 1,000 people, March 2025"},
    "shelterBedsPer10k": {"label": "Emergency shelter beds", "unit": "per 10,000 people, 2024"},
    "ghgPerCapita": {"label": "GHG emissions per person", "unit": "t CO₂e, 2024"}}})
write_csv("social_indicators_by_province", [{"province": r["code"], "food_insecurity_pct_2024": r["foodInsecurity"], "poverty_pct_2024": r["poverty"],
                                              "median_after_tax_income_2024": r["medianIncome"], "core_housing_need_pct_2022": r["coreHousingNeed"],
                                              "food_bank_visits_per_1000_2025": r["foodBankPer1000"], "emergency_beds_per_10k_2024": r["shelterBedsPer10k"],
                                              "ghg_t_per_capita_2024": r["ghgPerCapita"], "population_2024": r["pop"]} for r in lab_rows],
          title="Social indicators by province and territory (Stats lab 2 panel)", source="Statistics Canada; CMHC; HICC; Food Banks Canada; ECCC",
          url="https://www150.statcan.gc.ca/n1/daily-quotidien/260429/dq260429a-eng.htm", licence="See individual sources", unit="see columns")


# ---------------------------------------------------------------- catalogue
write_json("catalogue", {"datasets": CATALOGUE})
print(f"Wrote {len(CATALOGUE)} CSVs and page JSON to {OUT}  (vintage {VINTAGE})")
