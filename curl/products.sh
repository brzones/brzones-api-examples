#!/bin/sh
# Save a product once with its size (cm) and weight (kg). Saving an existing SKU updates it.
# Then quote it by SKU and quantity: see quote-items.sh.
# Usage: BRZ_API_KEY=... sh curl/products.sh
: "${BRZ_API_KEY:?Set BRZ_API_KEY to a BRZones API key with Shipping API access}"
BASE="${BRZ_API_BASE:-https://www.brzones.com}"

curl -s -X POST "$BASE/api/v1/shipping/products" \
  -H "X-Api-Key: $BRZ_API_KEY" -H "Content-Type: application/json" \
  -d '{"sku":"MUG-01","name":"Mug","length":12,"width":9,"height":10,"weight":0.45}'
echo

# List your saved products (up to 200 per page)
curl -s "$BASE/api/v1/shipping/products?search=MUG&page=1&pageSize=20" -H "X-Api-Key: $BRZ_API_KEY"
echo
