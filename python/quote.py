"""Quote a parcel with the BRZones Shipping API and print every service, cheapest first.

Python 3.8 or later, standard library only.
Usage: BRZ_API_KEY=... python python/quote.py
Docs: https://www.brzones.com/docs/shipping
"""
import json
import os
import sys
import urllib.error
import urllib.request

API_KEY = os.environ.get("BRZ_API_KEY")
BASE = os.environ.get("BRZ_API_BASE", "https://www.brzones.com").rstrip("/")

if not API_KEY:
    sys.exit("Set BRZ_API_KEY to a BRZones API key with Shipping API access.")

quote_request = {
    "warehouse": "AUSY",  # ships from Sydney
    "destination": {"country": "AU", "city": "Sydney", "postcode": "2000", "residential": True},
    "parcel": {"length": 30, "width": 20, "height": 10, "weight": 2},  # cm and kg
    "currency": "AUD",
}

req = urllib.request.Request(
    BASE + "/api/v1/shipping/quote",
    data=json.dumps(quote_request).encode("utf-8"),
    headers={"X-Api-Key": API_KEY, "Content-Type": "application/json"},
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=60) as res:
        data = json.load(res)
except urllib.error.HTTPError as e:
    try:
        message = json.load(e).get("message")
    except ValueError:
        message = None
    sys.exit("Error %s: %s" % (e.code, message or e.reason))

d = quote_request["destination"]
p = quote_request["parcel"]
print("From %s to %s %s (%s), %s x %s x %s cm, %s kg"
      % (quote_request["warehouse"], d["city"], d["postcode"], d["country"],
         p["length"], p["width"], p["height"], p["weight"]))

services = data.get("services") or []
if not services:
    print("No service can carry this parcel to this address.")
    for note in data.get("notes") or []:
        print("- " + note)
    sys.exit(0)

for s in services:
    days = "" if s.get("minDays") is None else "%s-%s business days" % (s["minDays"], s["maxDays"])
    print("%-38s %s %7.2f   %s" % (s["name"], s["currency"], s["total"], days))
if data.get("stale"):
    print("(last known prices, from %s)" % data.get("pricedAt"))
