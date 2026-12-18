// Quote a parcel with the BRZones Shipping API and print every service, cheapest first.
// Node.js 18 or later. Usage: BRZ_API_KEY=... node node/quote.mjs
// Docs: https://www.brzones.com/docs/shipping

const API_KEY = process.env.BRZ_API_KEY;
const BASE = (process.env.BRZ_API_BASE || 'https://www.brzones.com').replace(/\/+$/, '');

if (!API_KEY) {
  console.error('Set BRZ_API_KEY to a BRZones API key with Shipping API access.');
  process.exit(1);
}

const request = {
  warehouse: 'AUSY', // ships from Sydney
  destination: { country: 'AU', city: 'Sydney', postcode: '2000', residential: true },
  parcel: { length: 30, width: 20, height: 10, weight: 2 }, // cm and kg
  currency: 'AUD',
};

const res = await fetch(`${BASE}/api/v1/shipping/quote`, {
  method: 'POST',
  headers: { 'X-Api-Key': API_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify(request),
});
const data = await res.json().catch(() => ({}));

if (!res.ok) {
  console.error(`Error ${res.status}: ${data.message || res.statusText}`);
  process.exit(1);
}

const d = request.destination;
const p = request.parcel;
console.log(`From ${request.warehouse} to ${d.city} ${d.postcode} (${d.country}), ${p.length} x ${p.width} x ${p.height} cm, ${p.weight} kg`);

if (!data.services || data.services.length === 0) {
  console.log('No service can carry this parcel to this address.');
  for (const note of data.notes || []) console.log(`- ${note}`);
  process.exit(0);
}

for (const s of data.services) {
  const days = s.minDays == null ? '' : `${s.minDays}-${s.maxDays} business days`;
  console.log(`${s.name.padEnd(38)} ${s.currency} ${s.total.toFixed(2).padStart(7)}   ${days}`);
}
if (data.stale) console.log(`(last known prices, from ${data.pricedAt})`);
