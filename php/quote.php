<?php
// Quote a parcel with the BRZones Shipping API and print every service, cheapest first.
// PHP 7.4 or later with the curl extension. Usage: BRZ_API_KEY=... php php/quote.php
// Docs: https://www.brzones.com/docs/shipping

$apiKey = getenv('BRZ_API_KEY');
$base = rtrim(getenv('BRZ_API_BASE') ?: 'https://www.brzones.com', '/');

if (!$apiKey) {
    fwrite(STDERR, "Set BRZ_API_KEY to a BRZones API key with Shipping API access.\n");
    exit(1);
}

$request = [
    'warehouse' => 'AUSY', // ships from Sydney
    'destination' => ['country' => 'AU', 'city' => 'Sydney', 'postcode' => '2000', 'residential' => true],
    'parcel' => ['length' => 30, 'width' => 20, 'height' => 10, 'weight' => 2], // cm and kg
    'currency' => 'AUD',
];

$ch = curl_init($base . '/api/v1/shipping/quote');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($request),
    CURLOPT_HTTPHEADER => ['X-Api-Key: ' . $apiKey, 'Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 60,
]);
$body = curl_exec($ch);
if ($body === false) {
    fwrite(STDERR, 'Request failed: ' . curl_error($ch) . "\n");
    exit(1);
}
$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);
$data = json_decode($body, true) ?: [];

if ($status !== 200) {
    fwrite(STDERR, "Error $status: " . ($data['message'] ?? 'no message') . "\n");
    exit(1);
}

$d = $request['destination'];
$p = $request['parcel'];
printf("From %s to %s %s (%s), %s x %s x %s cm, %s kg\n",
    $request['warehouse'], $d['city'], $d['postcode'], $d['country'],
    $p['length'], $p['width'], $p['height'], $p['weight']);

$services = $data['services'] ?? [];
if (!$services) {
    echo "No service can carry this parcel to this address.\n";
    foreach ($data['notes'] ?? [] as $note) {
        echo "- $note\n";
    }
    exit(0);
}

foreach ($services as $s) {
    $days = $s['minDays'] === null ? '' : "{$s['minDays']}-{$s['maxDays']} business days";
    printf("%-38s %s %7.2f   %s\n", $s['name'], $s['currency'], $s['total'], $days);
}
if (!empty($data['stale'])) {
    echo "(last known prices, from {$data['pricedAt']})\n";
}
