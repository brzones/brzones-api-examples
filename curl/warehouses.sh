#!/bin/sh
# List the warehouses a parcel can ship from, then the delivery services of one of them.
# These calls do not count toward your monthly estimates.
# Usage: BRZ_API_KEY=... sh curl/warehouses.sh [warehouse code, default AUSY]
: "${BRZ_API_KEY:?Set BRZ_API_KEY to a BRZones API key with Shipping API access}"
BASE="${BRZ_API_BASE:-https://www.brzones.com}"
WAREHOUSE="${1:-AUSY}"

curl -s "$BASE/api/v1/shipping/warehouses" -H "X-Api-Key: $BRZ_API_KEY"
echo

curl -s "$BASE/api/v1/shipping/services?warehouse=$WAREHOUSE" -H "X-Api-Key: $BRZ_API_KEY"
echo
