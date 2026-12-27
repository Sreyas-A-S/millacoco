<?php

declare(strict_types=1);

$html = file_get_contents(__DIR__ . '/product.html');
if ($html === false) {
    http_response_code(500);
    exit('Product template missing.');
}

$uriPath = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$parts = array_values(array_filter(explode('/', trim($uriPath, '/'))));
$slug = ($parts[0] ?? '') === 'product' && isset($parts[1]) ? urldecode($parts[1]) : null;
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

$product = null;
$dbPath = __DIR__ . '/admin/database/millacoco.sqlite';
if (file_exists($dbPath) && ($slug !== null || $id > 0)) {
    try {
        $pdo = new PDO('sqlite:' . $dbPath);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        if ($slug !== null) {
            $stmt = $pdo->prepare('SELECT id, name, slug, description, image, price FROM products WHERE is_active = 1 AND (slug = :s OR id = :id) LIMIT 1');
            $stmt->execute([':s' => $slug, ':id' => is_numeric($slug) ? (int)$slug : -1]);
        } else {
            $stmt = $pdo->prepare('SELECT id, name, slug, description, image, price FROM products WHERE is_active = 1 AND id = :id LIMIT 1');
            $stmt->execute([':id' => $id]);
        }
        $product = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    } catch (Throwable $e) {
        error_log('product.php OG lookup error: ' . $e->getMessage());
    }
}

if ($product) {
    $title = htmlspecialchars($product['name'] . ' | Milla Coco', ENT_QUOTES, 'UTF-8');
    $plainDesc = trim(strip_tags((string)($product['description'] ?? '')));
    if ($plainDesc === '') {
        $plainDesc = '100% pure Kerala coconut oil dried in our own electric dryer facility without smoke or chemical drying agents.';
    }
    $descEsc = htmlspecialchars($plainDesc, ENT_QUOTES, 'UTF-8');
    $rawImg = ltrim((string)($product['image'] ?? 'images/og_whatsapp.jpg'), '/');
    $absImg = str_starts_with($rawImg, 'http') ? $rawImg : 'https://millacoco.in/' . $rawImg;
    $imgEsc = htmlspecialchars($absImg, ENT_QUOTES, 'UTF-8');
    $absUrl = 'https://millacoco.in/product/' . rawurlencode((string)($product['slug'] ?: $product['id']));
    $urlEsc = htmlspecialchars($absUrl, ENT_QUOTES, 'UTF-8');

    $html = preg_replace('#<title>.*?</title>#is', "<title>{$title}</title>", $html, 1) ?? $html;
    $html = preg_replace('#<meta name="description" content="[^"]*">#i', "<meta name=\"description\" content=\"{$descEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<link rel="canonical" id="pd-canonical" href="[^"]*">#i', "<link rel=\"canonical\" id=\"pd-canonical\" href=\"{$urlEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta property="og:title" id="pd-og-title" content="[^"]*">#i', "<meta property=\"og:title\" id=\"pd-og-title\" content=\"{$title}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta property="og:description" id="pd-og-desc" content="[^"]*">#i', "<meta property=\"og:description\" id=\"pd-og-desc\" content=\"{$descEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta property="og:image" id="pd-og-image" content="[^"]*">#i', "<meta property=\"og:image\" id=\"pd-og-image\" content=\"{$imgEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta property="og:url" id="pd-og-url" content="[^"]*">#i', "<meta property=\"og:url\" id=\"pd-og-url\" content=\"{$urlEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta name="twitter:title" id="pd-tw-title" content="[^"]*">#i', "<meta name=\"twitter:title\" id=\"pd-tw-title\" content=\"{$title}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta name="twitter:description" id="pd-tw-desc" content="[^"]*">#i', "<meta name=\"twitter:description\" id=\"pd-tw-desc\" content=\"{$descEsc}\">", $html, 1) ?? $html;
    $html = preg_replace('#<meta name="twitter:image" id="pd-tw-image" content="[^"]*">#i', "<meta name=\"twitter:image\" id=\"pd-tw-image\" content=\"{$imgEsc}\">", $html, 1) ?? $html;

    $jsonLd = json_encode([
        '@context' => 'https://schema.org',
        '@type' => 'Product',
        'name' => $product['name'],
        'description' => $plainDesc,
        'image' => $absImg,
        'brand' => ['@type' => 'Brand', 'name' => 'Milla Coco'],
        'offers' => [
            '@type' => 'Offer',
            'priceCurrency' => 'INR',
            'price' => number_format((float)($product['price'] ?? 0), 2, '.', ''),
            'availability' => 'https://schema.org/InStock',
            'url' => $absUrl,
        ],
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    $html = str_replace('</head>', "<script type=\"application/ld+json\">{$jsonLd}</script>\n</head>", $html);
}

header('Content-Type: text/html; charset=UTF-8');
echo $html;
