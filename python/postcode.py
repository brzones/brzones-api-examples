"""Look up a postcode with the BRZones Postal API and print the state and every suburb or city it covers.

Python 3.8 or later, standard library only.
Usage: BRZ_API_KEY=... python python/postcode.py [postcode] [country]
Docs: https://www.brzones.com/docs
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

API_KEY = os.environ.get("BRZ_API_KEY")
BASE = os.environ.get("BRZ_POSTAL_BASE", "https://api.brzones.com").rstrip("/")
code = sys.argv[1] if len(sys.argv) > 1 else "2000"
country = sys.argv[2] if len(sys.argv) > 2 else "AU"

if not API_KEY:
    sys.exit("Set BRZ_API_KEY to a BRZones API key with Postal API access.")

url = f"{BASE}/api/v1/postalcodes/lookup?" + urllib.parse.urlencode({"code": code, "country": country})
req = urllib.request.Request(url, headers={"X-Api-Key": API_KEY})
try:
    with urllib.request.urlopen(req, timeout=30) as res:
        data = json.load(res)
except urllib.error.HTTPError as err:
    if err.code == 404:
        print(f"No match for {code} in {country}.")
        sys.exit(0)
    try:
        message = json.loads(err.read() or b"{}").get("message")
    except ValueError:
        message = None
    sys.exit(f"Error {err.code}: {message or err.reason}")

places = data.get("data") or []
if not places:
    print(f"No match for {code} in {country}.")
    sys.exit(0)

first = places[0]
print(f"{first['postalCode']}  {first['state']} ({first['stateCode']}), {first['countryName']}")
print("City:" if len(places) == 1 else f"{len(places)} places share this postcode; let the customer pick one:")
for p in places:
    print(f"  {p['city']}")
