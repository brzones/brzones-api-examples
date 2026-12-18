// Postcode autofill demo: a checkout-style address form that fills the state and city
// as soon as the customer types a postcode. Where one postcode covers several suburbs,
// the customer picks theirs from a list.
//
// Your API key stays on this server: the page calls /postcode here, and this server
// calls BRZones. Never put the key in browser code.
//
// Node.js 18 or later, no packages. Usage: BRZ_API_KEY=... node autofill/server.mjs
// Then open http://localhost:8080

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const API_KEY = process.env.BRZ_API_KEY;
const BASE = (process.env.BRZ_POSTAL_BASE || 'https://api.brzones.com').replace(/\/+$/, '');
const PORT = Number(process.env.PORT || 8080);

if (!API_KEY) {
  console.error('Set BRZ_API_KEY to a BRZones API key with Postal API access.');
  process.exit(1);
}

const page = await readFile(new URL('./index.html', import.meta.url));
const cache = new Map(); // "AU:2000" -> places; postcodes rarely change

async function lookup(code, country) {
  const id = `${country}:${code}`;
  if (cache.has(id)) return cache.get(id);

  const url = `${BASE}/api/v1/postalcodes/lookup?` + new URLSearchParams({ code, country });
  const res = await fetch(url, { headers: { 'X-Api-Key': API_KEY } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`BRZones answered ${res.status}: ${data.message || res.statusText}`);

  // Send the page only what the form needs.
  const places = (data.data || []).map((p) => ({ city: p.city, state: p.state, stateCode: p.stateCode }));
  cache.set(id, places);
  return places;
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(page);
  }

  if (url.pathname === '/postcode') {
    const code = (url.searchParams.get('code') || '').trim().toUpperCase();
    const country = (url.searchParams.get('country') || '').trim().toUpperCase();
    if (!/^[A-Z0-9 -]{2,10}$/.test(code) || !/^[A-Z]{2}$/.test(country)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ places: [], error: 'Check the postcode and country.' }));
    }
    try {
      const places = await lookup(code, country);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ places }));
    } catch (err) {
      console.error(err.message);
      // The customer can still type the address by hand.
      res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ places: [], error: 'Lookup unavailable.' }));
    }
  }

  res.writeHead(404);
  res.end();
}).listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
