"""Refresh the archive's monthly English Wikipedia pageview snapshot."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ARTICLES = {
    "bottle-flip-challenge": "Bottle_flipping",
    "mannequin-challenge": "Mannequin_Challenge",
    "fidget-spinners": "Fidget_spinner",
}
BASE = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user"
OUTPUT = Path(__file__).resolve().parents[1] / "lib" / "interest-history.json"


def fetch_series(article, end):
    url = f"{BASE}/{article}/monthly/20150701/{end:%Y%m%d}"
    request = Request(url, headers={
        "User-Agent": "ReminiscenceEngine/1.0 (https://github.com/sayyidkhan/reminiscence-engine)"
    })
    with urlopen(request, timeout=30) as response:
        items = json.load(response)["items"]
    months = {}
    for item in items:
        month = datetime.strptime(item["timestamp"], "%Y%m%d%H").strftime("%Y-%m")
        views = item["views"]
        if month in months or type(views) is not int or views < 0:
            raise ValueError(f"Invalid observation for {article} in {month}")
        months[month] = views
    if not months or max(months) != end.strftime("%Y-%m"):
        raise ValueError(f"{article} is missing the latest completed month")
    return {"source": url, "months": dict(sorted(months.items()))}


if __name__ == "__main__":
    end = datetime.now(timezone.utc).date().replace(day=1) - timedelta(days=1)
    snapshot = {slug: fetch_series(article, end) for slug, article in ARTICLES.items()}
    temp = OUTPUT.with_suffix(".json.tmp")
    temp.write_text(json.dumps(snapshot, indent=2) + "\n")
    temp.replace(OUTPUT)
    print(f"Saved {len(snapshot)} series through {end:%B %Y}")
