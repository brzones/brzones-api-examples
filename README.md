# BRZones API examples

Small, copy-and-paste examples for two [BRZones](https://www.brzones.com/) APIs:

- **Shipping API**: send a parcel and an address, get back every delivery service that can carry it, with its total, the fee lines and the delivery time, cheapest first. Then raise or lower the rates your buyers see, by a percent or a fixed amount.
- **Postal API**: the customer types a postcode, and your address form fills in the state and the suburb or city. Where one postcode covers several suburbs, the customer picks theirs from a list.

BRZones only calculates rates and looks up addresses. You ship your orders yourself, with your own accounts.

## Documentation

- **Shipping API**: <https://www.brzones.com/docs/shipping>. [Quote a parcel](https://www.brzones.com/docs/shipping#quote) · [Saved products](https://www.brzones.com/docs/shipping#products) · [Your markup](https://www.brzones.com/docs/shipping#pricing) · [Custom remote areas](https://www.brzones.com/docs/shipping#remote-areas) · [Errors](https://www.brzones.com/docs/shipping#errors)
- **Postal API**: <https://www.brzones.com/docs>. [Look up a postcode](https://www.brzones.com/docs#lookup) · [Autocomplete](https://www.brzones.com/docs#autocomplete) · [Authentication](https://www.brzones.com/docs#authentication) · [Rate limits](https://www.brzones.com/docs#rate-limiting) · [Error codes](https://www.brzones.com/docs#error-codes)

| Folder | What is in it | Needs |
|---|---|---|
| [`curl/`](curl/) | List warehouses and services, quote a parcel, quote saved SKUs, save a product, look up a postcode | curl |
| [`node/`](node/) | Quote a parcel and print the services; look up a postcode | Node.js 18 or later (built-in `fetch`) |
| [`python/`](python/) | The same in Python | Python 3.8 or later, standard library only |
| [`php/`](php/) | The same in PHP | PHP 7.4 or later with the curl extension |
| [`autofill/`](autofill/) | An address form that fills the state and city from the postcode | Node.js 18 or later, no packages |

## 1. Get an API key

1. Sign up at <https://www.brzones.com/> (every account starts on the free plan).
2. In the dashboard open **API keys** and create a key. Tick **Shipping API** for rates and **Postal API** for postcodes; one key can have both.
3. Keep the key on your server. Never put it in browser code or in a mobile app.

```sh
export BRZ_API_KEY="your key"
```

On Windows PowerShell: `$env:BRZ_API_KEY = "your key"`

## 2. Quote a parcel

```sh
curl -s -X POST https://www.brzones.com/api/v1/shipping/quote \
  -H "X-Api-Key: $BRZ_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "warehouse": "AUSY",
    "destination": { "country": "AU", "city": "Sydney", "postcode": "2000", "residential": true },
    "parcel": { "length": 30, "width": 20, "height": 10, "weight": 2 },
    "currency": "AUD"
  }'
```

Or run one of the examples:

```sh
node node/quote.mjs
python python/quote.py
php php/quote.php
```

They print something like this (prices change with the day's rates and your markup):

```
From AUSY to Sydney 2000 (AU), 30 x 20 x 10 cm, 2 kg
Standard Parcel                        AUD    6.11   1-7 business days
BRZ Parcel                             AUD    6.50   2-8 business days
Aramex Parcel                          AUD    7.24   1-6 business days
Australia Post Parcel                  AUD    7.25   1-6 business days
Couriers Please Parcel                 AUD    7.26   1-7 business days
Australia Post Express                 AUD   13.02   2-5 business days
...
```

Sizes are in cm, weights in kg. Instead of `parcel` you can send `items`: your saved SKUs with a quantity, or sizes, and BRZones packs them into one parcel (see [`curl/quote-items.sh`](curl/quote-items.sh)). Every field of the request: [Quote a parcel](https://www.brzones.com/docs/shipping#quote).

## 3. Read the answer

- `services` is sorted by `total`. An empty list means no service can carry this parcel to this address, and `notes` says what to check.
- `total` includes tax and your markup. The `breakdown` lines add up to it.
- `minDays` / `maxDays` are business days from dispatch.
- `chargedWeight` is the weight the service charges; `volumetric` is `true` when that is the volumetric weight.
- Rates already include the carriers' own remote-area, overweight and oversize charges.
- Estimates only: the final fee is set when the order ships.

Every field of the answer: [Response](https://www.brzones.com/docs/shipping#response).

## 4. Raise or lower your rates

`PUT /api/v1/shipping/pricing` sets what your own buyers pay:

```json
{ "markupPercent": 20, "markupFixed": 0, "markupMinAmount": 10, "markupCurrency": "USD" }
```

With this rule a fee of US$7.25 stays US$7.25 (it is under US$10), and US$24.29 becomes US$29.15. A negative `markupPercent` (down to -90) or `markupFixed` gives your buyers a discount instead. You can also give single currencies, or particular postcodes and places, their own rule: see [Your markup](https://www.brzones.com/docs/shipping#pricing) and [Custom remote areas](https://www.brzones.com/docs/shipping#remote-areas).

## 5. Fill the state and city from a postcode

```sh
curl -s "https://api.brzones.com/api/v1/postalcodes/lookup?code=2000&country=AU" \
  -H "X-Api-Key: $BRZ_API_KEY"
```

`data` has one entry for each suburb or city that uses the postcode, each with `city`, `state` and `stateCode` (all fields: [Look up a postcode](https://www.brzones.com/docs#lookup)). Or run one of the examples:

```sh
node node/postcode.mjs 2000 AU
python python/postcode.py 3000 AU
php php/postcode.php "SW1A 1AA" GB
```

```
2000  New South Wales (NSW), Australia
9 places share this postcode; let the customer pick one:
  Barangaroo
  Darling Harbour
  Dawes Point
  Haymarket
  ...
```

To see it in a form, run the autofill demo and open <http://localhost:8080>:

```sh
node autofill/server.mjs
```

Type `2000` and the state becomes NSW, with a list of the 9 suburbs; type `3000` and you get VIC and Melbourne. The page calls the small server, and only the server holds your key. If a postcode is not found, the form asks the customer to type the suburb and state, so an address can always be entered.

[`/postalcodes/autocomplete`](https://www.brzones.com/docs#autocomplete) suggests postcodes while the customer is still typing (`prefix=200`), and [`curl/postcode.sh`](curl/postcode.sh) shows both calls.

## Warehouses

The `warehouse` is where the parcel ships from. `GET /api/v1/shipping/warehouses` lists them, and `GET /api/v1/shipping/services?warehouse=AUSY` lists the delivery services of one. See [Shipping API docs](https://www.brzones.com/docs/shipping#endpoints).

`AU` Melbourne, `AUSY` Sydney, `CA` Toronto, `CAWE` Vancouver, `DE` Germany, `FRVI` Paris, `JP` Japan, `UK` United Kingdom, `USEA` New Jersey, `USSC` Atlanta, `USWE` California.

## Errors

| Status | Meaning |
|---|---|
| 400 | Something in the request is missing or wrong; `message` says what. |
| 401 / 403 | No key, an invalid key, or a key without access to this API (Shipping or Postal). |
| 404 | Postal API: no place uses this postcode in this country. |

Full lists: [Shipping API errors](https://www.brzones.com/docs/shipping#errors) · [Postal API error codes](https://www.brzones.com/docs#error-codes) · [Postal API rate limits](https://www.brzones.com/docs#rate-limiting)
| 422 | The address or parcel cannot be priced as sent; `message` says why. |
| 429 | This month's estimates are used up; `message` says when the count starts again. |
| 503 | Shipping estimates are not available right now; try again later. |

## No code?

- Shopify: [BRZones Shipping Rates](https://apps.shopify.com/brzones-shipping-rates-1) on the Shopify App Store shows these rates at checkout.
- WooCommerce: [BRZones Shipping Rates](https://wordpress.org/plugins/brzones-shipping-rates/) on WordPress.org.
- WooCommerce address form: [BRZones Address Autocomplete](https://wordpress.org/plugins/brzones-address-autocomplete/) on WordPress.org fills the address from the postcode at checkout.

## License

MIT, see [LICENSE](LICENSE).
