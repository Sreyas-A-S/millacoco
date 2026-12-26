<?php

$dbPath = __DIR__ . '/../millacoco.sqlite';
$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$contactSettings = [
    'contact_address' => 'Milla Coco, Meenad East, Chathannoor PO, Kollam, Kerala 691572 • FSSAI Reg. No: 21326150000898',
    'contact_location_title' => 'Chathannoor, Kollam',
];

$updateStmt = $pdo->prepare('UPDATE site_settings SET value = :value WHERE key = :key');
$insertStmt = $pdo->prepare('INSERT INTO site_settings (key, value, label, category) VALUES (:key, :value, :label, :category)');
foreach ($contactSettings as $key => $value) {
    $updateStmt->execute([':key' => $key, ':value' => $value]);
    if ($updateStmt->rowCount() === 0) {
        $label = ucwords(str_replace('_', ' ', $key));
        $insertStmt->execute([':key' => $key, ':value' => $value, ':label' => $label, ':category' => 'contact']);
    }
}

echo "ContactContentSeeder: seeded " . count($contactSettings) . " settings.\n";
