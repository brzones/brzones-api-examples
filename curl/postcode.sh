#!/bin/sh
# Look up a postcode: every suburb or city it covers, with the state.
# Then suggest postcodes as the customer types the first digits.
# Usage: BRZ_API_KEY=... sh curl/postcode.sh [postcode, default 2000] [country, default AU]
: "${BRZ_API_KEY:?Set BRZ_API_KEY to a BRZones API key with Postal API access}"
BASE="${BRZ_POSTAL_BASE:-https://api.brzones.com}"
CODE="${1:-2000}"
COUNTRY="${2:-AU}"

curl -s -G "$BASE/api/v1/postalcodes/lookup" -H "X-Api-Key: $BRZ_API_KEY" \
  --data-urlencode "code=$CODE" --data-urlencode "country=$COUNTRY"
echo

PREFIX=$(printf '%s' "$CODE" | cut -c1-3)
curl -s -G "$BASE/api/v1/postalcodes/autocomplete" -H "X-Api-Key: $BRZ_API_KEY" \
  --data-urlencode "prefix=$PREFIX" --data-urlencode "country=$COUNTRY" --data-urlencode "maxResults=5"
echo
