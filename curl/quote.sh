#!/bin/sh
# Quote one parcel: every service that can carry it, cheapest first.
# Usage: BRZ_API_KEY=... sh curl/quote.sh
# Docs: https://www.brzones.com/docs/shipping
: "${BRZ_API_KEY:?Set BRZ_API_KEY to a BRZones API key with Shipping API access}"
BASE="${BRZ_API_BASE:-https://www.brzones.com}"

curl -s -X POST "$BASE/api/v1/shipping/quote" \
  -H "X-Api-Key: $BRZ_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "warehouse": "AUSY",
    "destination": { "country": "AU", "city": "Sydney", "postcode": "2000", "residential": true },
    "parcel": { "length": 30, "width": 20, "height": 10, "weight": 2 },
    "currency": "AUD"
  }'
echo
