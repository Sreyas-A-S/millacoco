<?php

$dbPath = __DIR__ . '/../millacoco.sqlite';
$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$pdo->exec('DELETE FROM products');

$products = [
    [
        'name' => 'Milla Coco 1 Ltr Spout Pouch',
        'slug' => 'milla-coco-1-ltr-spout-pouch',
        'price' => 280.00,
        'discounted_from' => 310.00,
        'tag' => 'Spout Pouch',
        'category' => 'Coconut Oil',
        'image' => 'images/product-pouch-branded.jpg',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%201%20Ltr%20Spout%20Pouch.',
        'description' => '100% Pure & Natural Kerala Coconut Oil in a convenient 1 Litre stand-up spout pouch. Dried in our own electric dryer facility without smoke or chemical drying agents.',
        'sort_order' => 1,
        'is_active' => 1,
    ],
    [
        'name' => 'Milla Coco 1 Ltr Classic Bottle',
        'slug' => 'milla-coco-1-ltr-classic-bottle',
        'price' => 290.00,
        'discounted_from' => 320.00,
        'tag' => 'Bestseller',
        'category' => 'Coconut Oil',
        'image' => 'images/product-bottle-1l.jpg',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%201%20Ltr%20Classic%20Bottle.',
        'description' => 'Pure Kerala Coconut Oil in a 1 Litre flip-top bottle for everyday cooking, frying, and traditional kitchen use.',
        'sort_order' => 2,
        'is_active' => 1,
    ],
    [
        'name' => 'Milla Coco 500ml Refill Spout Pouch',
        'slug' => 'milla-coco-500ml-refill-spout-pouch',
        'price' => 150.00,
        'discounted_from' => 170.00,
        'tag' => '500ml Pouch',
        'category' => 'Coconut Oil',
        'image' => 'images/product-pouch-clear.jpg',
        'external_url' => 'https://wa.me/918089757815?text=Hello%20Milla%20Coco!%20I%20would%20like%20to%20order%20the%20500ml%20Refill%20Spout%20Pouch.',
        'description' => 'Compact 500ml spout pouch of pure, unrefined Kerala coconut oil—ideal for easy pouring and kitchen refills.',
        'sort_order' => 3,
        'is_active' => 1,
    ],
];

$stmt = $pdo->prepare(
    'INSERT INTO products (name, slug, price, discounted_from, tag, category, image, external_url, description, sort_order, is_active)
     VALUES (:name, :slug, :price, :discounted_from, :tag, :category, :image, :external_url, :description, :sort_order, :is_active)'
);

foreach ($products as $p) {
    $stmt->execute($p);
}

echo "ProductCatalogSeeder: seeded " . count($products) . " products.\n";
