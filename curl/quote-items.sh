#!/bin/sh
# Quote several items: saved SKUs with a quantity, or sizes. BRZones packs them into one parcel
# (each item lies flat, the parcel is as long and wide as the largest item, the items are stacked; up to 100 items).
# Run products.sh first so MUG-01 is saved.
# Usage: BRZ_API_KEY=... sh curl/quote-items.sh
: "${BRZ_API_KEY:?Set BRZ_API_KEY to a BRZones API key with Shipping API access}"
BASE="${BRZ_API_BASE:-https://www.brzones.com}"

curl -s -X POST "$BASE/api/v1/shipping/quote" \
  -H "X-Api-Key: $BRZ_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "warehouse": "USWE",
    "destination": { "country": "US", "state": "NY", "city": "New York", "postcode": "10001", "residential": true },
    "items": [
      { "sku": "MUG-01", "quantity": 2 },
      { "length": 20, "width": 15, "height": 5, "weight": 0.4, "quantity": 1 }
    ],
    "currency": "USD"
  }'
echo
