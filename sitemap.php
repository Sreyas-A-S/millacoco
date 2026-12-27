<?php

declare(strict_types=1);

header('Content-Type: application/xml; charset=UTF-8');

$base = 'https://millacoco.in';
$staticPages = [
    ['loc' => '/', 'changefreq' => 'weekly', 'priority' => '1.0'],
    ['loc' => '/products', 'changefreq' => 'weekly', 'priority' => '0.9'],
    ['loc' => '/about', 'changefreq' => 'monthly', 'priority' => '0.8'],
    ['loc' => '/contact', 'changefreq' => 'monthly', 'priority' => '0.8'],
];

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

foreach ($staticPages as $page) {
    echo "  <url>\n";
    echo "    <loc>{$base}{$page['loc']}</loc>\n";
    echo "    <changefreq>{$page['changefreq']}</changefreq>\n";
    echo "    <priority>{$page['priority']}</priority>\n";
    echo "  </url>\n";
}

$dbPath = __DIR__ . '/admin/database/millacoco.sqlite';
if (file_exists($dbPath)) {
    try {
        $pdo = new PDO('sqlite:' . $dbPath);
        $stmt = $pdo->query('SELECT slug, updated_at FROM products WHERE is_active = 1 AND slug IS NOT NULL ORDER BY sort_order ASC, id ASC');
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $slug = rawurlencode((string)$row['slug']);
            $lastmod = !empty($row['updated_at']) ? date('Y-m-d', strtotime((string)$row['updated_at'])) : null;
            echo "  <url>\n";
            echo "    <loc>{$base}/product/{$slug}</loc>\n";
            if ($lastmod) {
                echo "    <lastmod>{$lastmod}</lastmod>\n";
            }
            echo "    <changefreq>weekly</changefreq>\n";
            echo "    <priority>0.8</priority>\n";
            echo "  </url>\n";
        }
    } catch (Throwable $e) {
        error_log('sitemap.php DB error: ' . $e->getMessage());
    }
}

echo '</urlset>' . "\n";
