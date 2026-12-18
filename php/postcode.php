<?php
// Look up a postcode with the BRZones Postal API and print the state and every suburb or city it covers.
// PHP 7.4 or later with the curl extension. Usage: BRZ_API_KEY=... php php/postcode.php [postcode] [country]
// Docs: https://www.brzones.com/docs

$apiKey = getenv('BRZ_API_KEY');
$base = rtrim(getenv('BRZ_POSTAL_BASE') ?: 'https://api.brzones.com', '/');
$code = $argv[1] ?? '2000';
$country = $argv[2] ?? 'AU';

if (!$apiKey) {
    fwrite(STDERR, "Set BRZ_API_KEY to a BRZones API key with Postal API access.\n");
    exit(1);
}

$ch = curl_init($base . '/api/v1/postalcodes/lookup?' . http_build_query(['code' => $code, 'country' => $country]));
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['X-Api-Key: ' . $apiKey],
    CURLOPT_TIMEOUT => 30,
]);
$body = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$data = json_decode((string) $body, true) ?: [];
$places = $data['data'] ?? [];

if ($status === 404 || ($status === 200 && !$places)) {
    echo "No match for $code in $country.\n";
    exit(0);
}
if ($status !== 200) {
    fwrite(STDERR, "Error $status: " . ($data['message'] ?? 'request failed') . "\n");
    exit(1);
}

$first = $places[0];
printf("%s  %s (%s), %s\n", $first['postalCode'], $first['state'], $first['stateCode'], $first['countryName']);
echo count($places) === 1 ? "City:\n" : count($places) . " places share this postcode; let the customer pick one:\n";
foreach ($places as $p) {
    echo '  ' . $p['city'] . "\n";
}
