<?php

declare(strict_types=1);

header('Content-Type: text/plain; charset=UTF-8');

$base = 'https://millacoco.in';
$fssai = '21326150000898';
$phone = '+91 80897 57815';
$email = 'millacocoofficial@gmail.com';
$address = 'Meenad East, Chathannoor PO, Kollam, Kerala 691572, India';

$products = [];
$dbPath = __DIR__ . '/admin/database/millacoco.sqlite';
if (file_exists($dbPath)) {
    try {
        $pdo = new PDO('sqlite:' . $dbPath);
        $stmt = $pdo->query('SELECT name, slug, price, description FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $settingsRows = $pdo->query("SELECT key, value FROM site_settings WHERE key IN ('product_fssai','contact_phone','contact_email','contact_address')")->fetchAll(PDO::FETCH_KEY_PAIR);
        if (!empty($settingsRows['product_fssai'])) $fssai = $settingsRows['product_fssai'];
        if (!empty($settingsRows['contact_phone'])) $phone = $settingsRows['contact_phone'];
        if (!empty($settingsRows['contact_email'])) $email = $settingsRows['contact_email'];
        if (!empty($settingsRows['contact_address'])) $address = $settingsRows['contact_address'];
    } catch (Throwable $e) {
        error_log('llms.php DB error: ' . $e->getMessage());
    }
}

echo "# Milla Coco\n\n";
echo "> Milla Coco — Pure Goodness. Honest Origins. A Promise You Can Trust.\n\n";
echo "Milla Coco produces 100% pure Kerala coconut oil from quality coconuts sourced in Kerala. Our coconuts are dried in our own electric dryer facility without smoke or chemical drying agents.\n\n";
echo "## Company Details\n";
echo "- **Brand:** Milla Coco\n";
echo "- **Location:** {$address}\n";
echo "- **FSSAI Reg. No:** {$fssai}\n";
echo "- **Phone / WhatsApp:** {$phone}\n";
echo "- **Email:** {$email}\n";
echo "- **Website:** {$base}\n\n";
echo "## Key Pages\n";
echo "- [Home]({$base}/): Overview, featured products, and brand story.\n";
echo "- [Products]({$base}/products): Full catalog of Milla Coco coconut oil packs.\n";
echo "- [About Us]({$base}/about): Vision, mission, and quality commitment.\n";
echo "- [Contact]({$base}/contact): Address, phone, WhatsApp, and wholesale inquiries.\n\n";

if (!empty($products)) {
    echo "## Products\n";
    foreach ($products as $p) {
        $name = (string)$p['name'];
        $slug = rawurlencode((string)$p['slug']);
        $price = number_format((float)$p['price'], 0, '.', '');
        $desc = trim(strip_tags((string)($p['description'] ?? '')));
        echo "- [{$name}]({$base}/product/{$slug}): ₹{$price}";
        if ($desc !== '') {
            echo " — {$desc}";
        }
        echo "\n";
    }
    echo "\n";
}

echo "## Services\n";
echo "- Retail & household coconut oil packs\n";
echo "- Wholesale & business partnerships for retailers, distributors, and commercial customers\n";
