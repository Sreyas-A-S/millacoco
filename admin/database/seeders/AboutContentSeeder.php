<?php

$dbPath = __DIR__ . '/../millacoco.sqlite';
$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$aboutSettings = [
    'about_headline' => 'Rooted in the Rich Agricultural Heritage of Kerala',
    'about_story' => "At Milla Coco, we believe that nature offers the finest ingredients for a better way of living. Rooted in the rich agricultural heritage of Kerala, we are committed to bringing the goodness of nature closer to every home.\n\nOur journey begins with carefully sourced coconuts and a passion for delivering products that reflect purity, quality, and care. By combining nature-inspired practices with modern processing technology, we strive to create products that preserve their natural essence and meet the expectations of today's consumers. For us, quality is not just a standard; it is a promise behind everything we create.",
    'about_mission' => "To grow into a respected and trusted global brand that brings natural goodness to households everywhere, becoming a symbol of quality, authenticity, and responsible living.\n\nMILLA COCO – Pure Goodness. Honest Origins. A Promise You Can Trust.",
    'about_journey_title' => 'Purity, Quality & Care',
    'about_journey_text' => "Our journey begins with carefully sourced coconuts and a passion for delivering products that reflect purity, quality, and care. By combining nature-inspired practices with modern processing technology, we strive to create products that preserve their natural essence and meet the expectations of today's consumers. For us, quality is not just a standard; it is a promise behind everything we create.",
    'about_promise_title' => 'The Milla Coco Promise',
    'about_promise_text' => 'We believe that great products begin with great care. From selecting the finest raw materials to the final packaging, every stage reflects our commitment to quality and customer trust. MILLA COCO – Pure Goodness. Honest Origins. A Promise You Can Trust.',
];

$updateStmt = $pdo->prepare('UPDATE site_settings SET value = :value WHERE key = :key');
$insertStmt = $pdo->prepare('INSERT INTO site_settings (key, value, label, category) VALUES (:key, :value, :label, :category)');
foreach ($aboutSettings as $key => $value) {
    $updateStmt->execute([':key' => $key, ':value' => $value]);
    if ($updateStmt->rowCount() === 0) {
        $label = ucwords(str_replace('_', ' ', $key));
        $insertStmt->execute([':key' => $key, ':value' => $value, ':label' => $label, ':category' => 'about']);
    }
}

echo "AboutContentSeeder: seeded " . count($aboutSettings) . " settings.\n";
