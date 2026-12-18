// Look up a postcode with the BRZones Postal API and print the state and every suburb or city it covers.
// Node.js 18 or later. Usage: BRZ_API_KEY=... node node/postcode.mjs [postcode] [country]
// Docs: https://www.brzones.com/docs

const API_KEY = process.env.BRZ_API_KEY;
const BASE = (process.env.BRZ_POSTAL_BASE || 'https://api.brzones.com').replace(/\/+$/, '');
const [code = '2000', country = 'AU'] = process.argv.slice(2);

if (!API_KEY) {
  console.error('Set BRZ_API_KEY to a BRZones API key with Postal API access.');
  process.exit(1);
}

const url = `${BASE}/api/v1/postalcodes/lookup?` + new URLSearchParams({ code, country });
const res = await fetch(url, { headers: { 'X-Api-Key': API_KEY } });
const data = await res.json().catch(() => ({}));
const places = data.data || [];

if (res.status === 404 || (res.ok && places.length === 0)) {
  console.log(`No match for ${code} in ${country}.`);
  process.exit(0);
}
if (!res.ok) {
  console.error(`Error ${res.status}: ${data.message || res.statusText}`);
  process.exit(1);
}

const first = places[0];
console.log(`${first.postalCode}  ${first.state} (${first.stateCode}), ${first.countryName}`);
console.log(places.length === 1 ? 'City:' : `${places.length} places share this postcode; let the customer pick one:`);
for (const p of places) console.log(`  ${p.city}`);
