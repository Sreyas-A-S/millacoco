<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Forbidden: Run this seeder from CLI only.');
}

$dbPath = __DIR__ . '/../millacoco.sqlite';
if (!file_exists($dbPath)) {
    exit("Database not found at {$dbPath}\n");
}

$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// 1. Ensure gallery column exists on products
$cols = array_column($pdo->query('PRAGMA table_info(products)')->fetchAll(PDO::FETCH_ASSOC), 'name');
if (!in_array('gallery', $cols, true)) {
    $pdo->exec("ALTER TABLE products ADD COLUMN gallery TEXT DEFAULT '[]'");
    echo "Added gallery column to products.\n";
}
if (!in_array('stock_label', $cols, true)) {
    $pdo->exec("ALTER TABLE products ADD COLUMN stock_label TEXT DEFAULT NULL");
    echo "Added stock_label column to products.\n";
}

// 2. Sync authentic Milla Coco site_settings
$settingsUpdates = [
    'home_banner_text' => '100% Pure & Natural Kerala Coconut Oil • Direct from Our Own Electric Dryer Facility',
    'home_hero_badge' => '100% Pure Kerala Coconut Oil',
    'home_hero_title' => 'Pure Goodness.<br>Honest Origins.',
    'home_hero_subtitle' => 'Dried in our own electric dryer facility without smoke or chemical drying agents. Pure aroma and natural goodness for every home.',
    'contact_map_embed' => 'https://maps.google.com/maps?q=Meenad+East+Chathannoor+Kollam+Kerala+691572&t=&z=14&ie=UTF8&iwloc=&output=embed',
];
$updSetting = $pdo->prepare('UPDATE site_settings SET value = :v WHERE key = :k');
foreach ($settingsUpdates as $k => $v) {
    $updSetting->execute([':k' => $k, ':v' => $v]);
}

$insSetting = $pdo->prepare(
    'INSERT OR IGNORE INTO site_settings (key, value, category, label, description, field_type) VALUES (:k, :v, :c, :l, :d, :t)'
);
$insSetting->execute([
    ':k' => 'product_fssai',
    ':v' => '21326150000898',
    ':c' => 'contact',
    ':l' => 'FSSAI Registration No',
    ':d' => 'Displayed on product detail pages.',
    ':t' => 'text',
]);
$insSetting->execute([
    ':k' => 'product_highlights',
    ':v' => 'Own Electric Dryer Facility|Smoke-Free Processing|No Chemical Drying Agents',
    ':c' => 'homepage',
    ':l' => 'Product Highlights',
    ':d' => 'Pipe-separated highlights shown on product detail pages.',
    ':t' => 'text',
]);

// 3. Replace legacy dummy seeded products with the 3 authentic Milla Coco products
$legacySlugs = ['1-ltr-kitchen-pouch', '1-ltr-classic-bottle', '2-ltr-twin-pack', '5-ltr-household-can', 'virgin-hair-face-oil'];
$delLegacy = $pdo->prepare('DELETE FROM products WHERE slug = :slug');
foreach ($legacySlugs as $oldSlug) {
    $delLegacy->execute([':slug' => $oldSlug]);
}

$realProducts = [
    [
        'name' => 'Milla Coco 1 Ltr Spout Pouch',
        'slug' => 'milla-coco-1-ltr-spout-pouch',
        'tag' => 'Spout Pouch',
        'category' => 'Coconut Oil',
        'price' => 280.0,
        'discounted_from' => 310.0,
        'image' => 'images/product-pouch-branded.webp',
        'description' => '100% Pure & Natural Kerala Coconut Oil in a convenient 1 Litre stand-up spout pouch. Dried in our own electric dryer facility without smoke or chemical drying agents.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%201%20Ltr%20Spout%20Pouch.',
        'sort_order' => 1,
    ],
    [
        'name' => 'Milla Coco 1 Ltr Classic Bottle',
        'slug' => 'milla-coco-1-ltr-classic-bottle',
        'tag' => 'Bestseller',
        'category' => 'Coconut Oil',
        'price' => 290.0,
        'discounted_from' => 320.0,
        'image' => 'images/product-bottle-1l-branded.webp',
        'description' => 'Pure Kerala Coconut Oil in a 1 Litre flip-top bottle for everyday cooking, frying, and traditional kitchen use.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%201%20Ltr%20Classic%20Bottle.',
        'sort_order' => 2,
    ],
    [
        'name' => 'Milla Coco 500ml Refill Spout Pouch',
        'slug' => 'milla-coco-500ml-refill-spout-pouch',
        'tag' => '500ml Pouch',
        'category' => 'Coconut Oil',
        'price' => 150.0,
        'discounted_from' => 170.0,
        'image' => 'images/product-pouch-500ml-branded.webp',
        'description' => 'Compact 500ml spout pouch of pure, unrefined Kerala coconut oil—ideal for easy pouring and kitchen refills.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%20500ml%20Refill%20Spout%20Pouch.',
        'sort_order' => 3,
    ],
];

$insProd = $pdo->prepare(
    "INSERT INTO products (name, slug, tag, category, price, discounted_from, image, gallery, description, external_url, platform_name, sort_order, is_active)
     VALUES (:name, :slug, :tag, :category, :price, :discounted_from, :image, '[]', :description, :external_url, 'WhatsApp', :sort_order, 1)
     ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        tag = excluded.tag,
        category = excluded.category,
        price = excluded.price,
        discounted_from = excluded.discounted_from,
        image = excluded.image,
        description = excluded.description,
        external_url = excluded.external_url,
        sort_order = excluded.sort_order,
        is_active = 1"
);
foreach ($realProducts as $rp) {
    $insProd->execute([
        ':name' => $rp['name'],
        ':slug' => $rp['slug'],
        ':tag' => $rp['tag'],
        ':category' => $rp['category'],
        ':price' => $rp['price'],
        ':discounted_from' => $rp['discounted_from'],
        ':image' => $rp['image'],
        ':description' => $rp['description'],
        ':external_url' => $rp['external_url'],
        ':sort_order' => $rp['sort_order'],
    ]);
}

// 4. Update combo_packs images, descriptions & WhatsApp links
$comboUpdates = [
    'combo-1' => [
        'image' => 'images/combo_duo_branded.webp',
        'description' => '1 Ltr Classic Cooking Oil + Virgin Scalp & Skincare Oil dried in our own electric dryer facility without smoke or chemical drying agents.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%20Combo%20Duo%20Pack%20at%20%E2%82%B9590.',
    ],
    'combo-2' => [
        'image' => 'images/twin_pack_branded.webp',
        'description' => 'Two 1 Ltr Classic Bottles of 100% pure, unrefined Kerala coconut oil packed together with freshness seal and direct mill savings.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%202L%20Twin%20Pack%20at%20%E2%82%B9570.',
    ],
    'combo-3' => [
        'image' => 'images/can_5ltr_branded.webp',
        'description' => '5 Ltr Household Can of pure Kerala coconut oil—dried in our own electric dryer facility with no smoke or chemical additives. Ideal for joint families.',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%205L%20Master%20Culinary%20Pack%20at%20%E2%82%B91390.',
    ],
];
$updCombo = $pdo->prepare(
    'UPDATE combo_packs SET image = :img, description = :desc, external_url = :url WHERE combo_id = :cid'
);
foreach ($comboUpdates as $cid => $row) {
    $updCombo->execute([
        ':img' => $row['image'],
        ':desc' => $row['description'],
        ':url' => $row['external_url'],
        ':cid' => $cid,
    ]);
}

// 5. Update flagship_slides cutouts & authentic descriptions
$flagshipUpdates = [
    0 => [
        'image' => 'images/flagship_bottle_cutout_final.webp',
        'description' => '100% pure Kerala coconut oil dried in our own electric dryer facility without smoke or chemical drying agents. Rich natural aroma for everyday cooking.',
    ],
    1 => [
        'image' => 'images/flagship_pouch_cutout_final.webp',
        'description' => 'Convenient stand-up spout pouch for clean, spill-free pouring. Same pure, unrefined Kerala coconut oil from our own electric dryer facility.',
    ],
    2 => [
        'image' => 'images/flagship_classic_cutout_final.webp',
        'description' => 'Classic bottle of pure, smoke-free Kerala coconut oil—ideal for everyday cooking, traditional frying, hair care, and gentle massage.',
    ],
];
$updFlagship = $pdo->prepare(
    'UPDATE flagship_slides SET image_cutout = :img, description = :desc WHERE slide_index = :idx'
);
foreach ($flagshipUpdates as $idx => $row) {
    $updFlagship->execute([
        ':img' => $row['image'],
        ':desc' => $row['description'],
        ':idx' => $idx,
    ]);
}

echo "LiveSyncSeeder completed successfully.\n";
