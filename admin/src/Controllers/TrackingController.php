<?php

declare(strict_types=1);

namespace Millacoco\Admin\Controllers;

use PDO;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class TrackingController
{
    private PDO $db;

    public const STATUSES = [
        'Order Placed',
        'Packed',
        'Dispatched',
        'In Transit',
        'Out for Delivery',
        'Delivered',
    ];

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    /**
     * Public API: Fetch shipment status by tracking code (anyone with the link)
     */
    public function getPublicTracking(Request $request, Response $response, array $args): Response
    {
        $code = strtoupper(trim((string)($args['code'] ?? '')));
        if ($code === '') {
            $response->getBody()->write(json_encode(['status' => 'error', 'message' => 'Missing tracking code.']));
            return $response->withStatus(422)->withHeader('Content-Type', 'application/json');
        }

        $stmt = $this->db->prepare(
            'SELECT id, tracking_code, customer_name, courier_name, order_note, status, location, created_at, updated_at
             FROM shipments WHERE tracking_code = :code LIMIT 1'
        );
        $stmt->execute([':code' => $code]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row) {
            // Return HTTP 200 with an error payload so the track page can show its designed
            // "not found" state without noisy 404 errors in the browser console.
            $response->getBody()->write(json_encode(['status' => 'error', 'message' => 'Tracking link not found.']));
            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
        }

        // Fetch full chronological tracking history
        $evStmt = $this->db->prepare(
            'SELECT status, location, note, created_at FROM shipment_events WHERE shipment_id = :sid ORDER BY id DESC'
        );
        $evStmt->execute([':sid' => $row['id']]);
        $events = $evStmt->fetchAll(PDO::FETCH_ASSOC);
        if (empty($events)) {
            $events = [[
                'status' => $row['status'],
                'location' => $row['location'],
                'note' => $row['order_note'],
                'created_at' => $row['created_at'] ?: $row['updated_at'],
            ]];
        }
        unset($row['id']);
        $row['events'] = $events;

        $response->getBody()->write(json_encode(['status' => 'success', 'data' => $row]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    /**
     * Admin API: Create a new shareable tracking link
     */
    public function create(Request $request, Response $response): Response
    {
        $data = (array)$request->getParsedBody();
        $customerName = trim((string)($data['customer_name'] ?? ''));
        $courierName = trim((string)($data['courier_name'] ?? ''));
        $orderNote = trim((string)($data['order_note'] ?? ''));
        $status = trim((string)($data['status'] ?? 'Order Placed'));
        $location = trim((string)($data['location'] ?? ''));

        if ($customerName === '') {
            $response->getBody()->write(json_encode(['status' => 'error', 'message' => 'Customer name is required.']));
            return $response->withStatus(422)->withHeader('Content-Type', 'application/json');
        }
        if (!in_array($status, self::STATUSES, true)) {
            $status = 'Order Placed';
        }

        $code = 'MC-' . strtoupper(bin2hex(random_bytes(4)));
        $stmt = $this->db->prepare(
            'INSERT INTO shipments (tracking_code, customer_name, courier_name, order_note, status, location)
             VALUES (:code, :name, :courier, :note, :status, :loc)'
        );
        $stmt->execute([
            ':code' => $code,
            ':name' => $customerName,
            ':courier' => $courierName,
            ':note' => $orderNote,
            ':status' => $status,
            ':loc' => $location,
        ]);

        $newId = (int)$this->db->lastInsertId();
        $ev = $this->db->prepare('INSERT INTO shipment_events (shipment_id, status, location, note) VALUES (:sid, :st, :loc, :note)');
        $ev->execute([':sid' => $newId, ':st' => $status, ':loc' => $location, ':note' => $orderNote]);

        $response->getBody()->write(json_encode([
            'status' => 'success',
            'tracking_code' => $code,
            'share_url' => '/track/' . $code,
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    /**
     * Admin API: Update shipment status, courier, or location
     */
    public function update(Request $request, Response $response, array $args): Response
    {
        $id = (int)($args['id'] ?? 0);
        $data = (array)$request->getParsedBody();
        $status = trim((string)($data['status'] ?? 'Order Placed'));
        $courierName = trim((string)($data['courier_name'] ?? ''));
        $location = trim((string)($data['location'] ?? ''));
        $orderNote = trim((string)($data['order_note'] ?? ''));

        if ($id <= 0 || !in_array($status, self::STATUSES, true)) {
            $response->getBody()->write(json_encode(['status' => 'error', 'message' => 'Invalid shipment ID or status.']));
            return $response->withStatus(422)->withHeader('Content-Type', 'application/json');
        }

        $stmt = $this->db->prepare(
            'UPDATE shipments
             SET status = :status, courier_name = :courier, location = :loc, order_note = :note, updated_at = CURRENT_TIMESTAMP
             WHERE id = :id'
        );
        $stmt->execute([
            ':status' => $status,
            ':courier' => $courierName,
            ':loc' => $location,
            ':note' => $orderNote,
            ':id' => $id,
        ]);

        $ev = $this->db->prepare('INSERT INTO shipment_events (shipment_id, status, location, note) VALUES (:sid, :st, :loc, :note)');
        $ev->execute([':sid' => $id, ':st' => $status, ':loc' => $location, ':note' => $orderNote]);

        $response->getBody()->write(json_encode(['status' => 'success', 'message' => 'Tracking status updated.']));
        return $response->withHeader('Content-Type', 'application/json');
    }

    /**
     * Admin API: Delete a shipment tracking link
     */
    public function delete(Request $request, Response $response, array $args): Response
    {
        $id = (int)($args['id'] ?? 0);
        if ($id > 0) {
            $stmt = $this->db->prepare('DELETE FROM shipments WHERE id = :id');
            $stmt->execute([':id' => $id]);
        }
        $response->getBody()->write(json_encode(['status' => 'success']));
        return $response->withHeader('Content-Type', 'application/json');
    }

    /**
     * Admin HTML: Shipment Tracking Links Manager
     */
    public function renderTrackingPage(Request $request, Response $response): Response
    {
        $jwtUser = $request->getAttribute('jwt_user');
        $adminName = htmlspecialchars($jwtUser->name ?? 'Admin', ENT_QUOTES, 'UTF-8');
        $adminRole = htmlspecialchars($jwtUser->role ?? 'Admin', ENT_QUOTES, 'UTF-8');

        $rows = $this->db->query('SELECT * FROM shipments ORDER BY updated_at DESC, id DESC')->fetchAll(PDO::FETCH_ASSOC);

        $statusColors = [
            'Order Placed' => 'bg-stone-100 text-stone-700',
            'Packed' => 'bg-amber-100 text-amber-800',
            'Dispatched' => 'bg-sky-100 text-sky-800',
            'In Transit' => 'bg-indigo-100 text-indigo-800',
            'Out for Delivery' => 'bg-orange-100 text-orange-800',
            'Delivered' => 'bg-emerald-100 text-emerald-800',
        ];

        $statusOptions = '';
        foreach (self::STATUSES as $st) {
            $statusOptions .= "<option value=\"{$st}\">{$st}</option>";
        }

        // Data for searchable select comboboxes (couriers + products)
        try {
            $products = $this->db->query('SELECT id, name, price FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')->fetchAll(PDO::FETCH_ASSOC);
        } catch (\Throwable $e) {
            $products = [];
        }
        $productsList = array_map(static fn(array $p): array => [
            'id' => (int)$p['id'],
            'name' => (string)$p['name'],
            'price' => (float)$p['price'],
        ], $products);

        $couriers = $this->db->query("SELECT DISTINCT courier_name FROM shipments WHERE courier_name IS NOT NULL AND courier_name <> '' ORDER BY courier_name ASC")->fetchAll(PDO::FETCH_COLUMN);

        // Embedded inside an inline JS literal, so keep quotes intact; HEX_TAG prevents closing-tag breakout
        $jsonFlags = JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS;
        $couriersJson = json_encode(array_values($couriers), $jsonFlags);
        $productsJson = json_encode($productsList, $jsonFlags);

        $tableRows = '';
        $sl = 1;
        foreach ($rows as $r) {
            $id = (int)$r['id'];
            $code = htmlspecialchars($r['tracking_code'], ENT_QUOTES, 'UTF-8');
            $name = htmlspecialchars($r['customer_name'], ENT_QUOTES, 'UTF-8');
            $courier = htmlspecialchars($r['courier_name'] ?? '', ENT_QUOTES, 'UTF-8');
            $loc = htmlspecialchars($r['location'] ?? '', ENT_QUOTES, 'UTF-8');
            $status = htmlspecialchars($r['status'], ENT_QUOTES, 'UTF-8');
            $updated = htmlspecialchars($r['updated_at'] ?? '', ENT_QUOTES, 'UTF-8');
            $badgeCls = $statusColors[$r['status']] ?? 'bg-stone-100 text-stone-700';

            $statusJs = htmlspecialchars(json_encode($r['status']), ENT_QUOTES, 'UTF-8');
            $courierJs = htmlspecialchars(json_encode($r['courier_name'] ?? ''), ENT_QUOTES, 'UTF-8');
            $locJs = htmlspecialchars(json_encode($r['location'] ?? ''), ENT_QUOTES, 'UTF-8');
            $noteJs = htmlspecialchars(json_encode($r['order_note'] ?? ''), ENT_QUOTES, 'UTF-8');

            $tableRows .= <<<HTML
            <tr class="hover:bg-amber-50/40 transition border-b border-stone-100">
                <td class="py-3 px-4 font-mono font-bold text-stone-500">{$sl}</td>
                <td class="py-3 px-4">
                    <div class="font-mono font-bold text-[#611B10] text-xs">{$code}</div>
                    <div class="text-[11px] text-stone-500">{$name}</div>
                </td>
                <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold {$badgeCls}">{$status}</span>
                </td>
                <td class="py-3 px-4 text-xs text-stone-600">{$courier}<span class="block text-[10px] text-stone-400">{$loc}</span></td>
                <td class="py-3 px-4 text-[10px] font-mono text-stone-400">{$updated}</td>
                <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onclick="copyShareLink('{$code}')" class="px-2.5 py-1.5 rounded-lg bg-[#FAF5EC] hover:bg-[#D4A853]/30 text-[#611B10] border border-[#D4A853]/40 text-[11px] font-semibold transition" title="Copy public link">
                        <i class="fa-regular fa-copy"></i> Copy Link
                    </button>
                    <button type="button" onclick='openUpdateModal({$id}, {$statusJs}, {$courierJs}, {$locJs}, {$noteJs})' class="px-2.5 py-1.5 rounded-lg bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white text-[11px] font-semibold transition">
                        Update
                    </button>
                    <button type="button" onclick="openDeleteModal({$id}, this)" data-code="{$code}" data-customer="{$name}" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition" title="Delete">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                </td>
            </tr>
HTML;
            $sl++;
        }

        if ($tableRows === '') {
            $tableRows = '<tr><td colspan="6" class="py-10 text-center text-xs text-stone-400">No tracking links yet. Click <strong>Create Tracking Link</strong> to get started.</td></tr>';
        }

        $html = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tracking Links | Millacoco Admin</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #FAF5EC; }
        .font-serif { font-family: 'Playfair Display', serif; }
    </style>
</head>
<body class="text-[#3a0e07] flex flex-col md:flex-row min-h-screen">
    <aside class="w-full md:w-64 bg-[#611B10] text-[#FAF5EC] flex flex-col justify-between shrink-0 shadow-2xl">
        <div>
            <div class="p-6 border-b border-[#D4A853]/20 flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-[#FAF5EC] border border-[#D4A853]/60 flex items-center justify-center p-1.5 shadow">
                    <img src="/images/logo_gold.webp" alt="Logo" class="w-full h-full object-contain">
                </div>
                <div>
                    <h1 class="font-serif font-bold text-lg tracking-wider text-white">MILLACOCO</h1>
                    <span class="text-[9px] tracking-widest text-[#D4A853] uppercase block">Admin Control</span>
                </div>
            </div>
            <nav class="p-4 space-y-1.5 text-xs font-semibold">
                <a href="/mc-desk" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-chart-pie w-4"></i><span>Dashboard</span>
                </a>
                <a href="/mc-desk/products" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-arrow-up-right-from-square w-4"></i><span>Product Catalog</span>
                </a>
                <a href="/mc-desk/combos-reviews" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-box-open w-4"></i><span>Combos &amp; Reviews</span>
                </a>
                <a href="/mc-desk/tracking" class="flex items-center space-x-3 px-4 py-3 rounded-xl bg-white/10 text-[#D4A853] transition">
                    <i class="fa-solid fa-truck-fast w-4"></i><span>Tracking Links</span>
                </a>
                <a href="/mc-desk/settings" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-sliders w-4"></i><span>Site Settings</span>
                </a>
                <a href="/" target="_blank" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-store w-4"></i><span>View Public Storefront ↗</span>
                </a>
            </nav>
        </div>
        <div class="p-4 border-t border-[#D4A853]/20 bg-black/10 text-xs">
            <div class="font-bold text-white">{$adminName}</div>
            <div class="text-[10px] text-[#D4A853]">{$adminRole}</div>
        </div>
    </aside>

    <main class="flex-1 p-5 sm:p-8 lg:p-10 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
                <h2 class="font-serif font-bold text-2xl text-[#611B10]">Order Tracking Links</h2>
                <p class="text-xs text-stone-500 mt-0.5">Create shareable links so customers can view live shipping status.</p>
            </div>
            <button type="button" onclick="document.getElementById('create-modal').classList.remove('hidden')" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white text-xs font-bold shadow-md transition">
                <i class="fa-solid fa-plus"></i> Create Tracking Link
            </button>
        </div>

        <div class="bg-white rounded-3xl border border-[#D4A853]/30 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs min-w-[680px]">
                    <thead>
                        <tr class="border-b border-[#D4A853]/20 text-[#611B10]/60 font-bold uppercase tracking-wider text-[10px]">
                            <th class="py-3 px-4">SL No.</th>
                            <th class="py-3 px-4">Code / Customer</th>
                            <th class="py-3 px-4">Status</th>
                            <th class="py-3 px-4">Courier / Location</th>
                            <th class="py-3 px-4">Last Updated</th>
                            <th class="py-3 px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>{$tableRows}</tbody>
                </table>
            </div>
        </div>
    </main>

    <!-- Create Modal -->
    <div id="create-modal" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onclick="if(event.target===this) this.classList.add('hidden')">
        <div class="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-[#D4A853]/30 space-y-4">
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 class="font-serif font-bold text-base text-[#611B10]">Create Tracking Link</h3>
                <button type="button" onclick="document.getElementById('create-modal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleCreate(event)" class="space-y-3 text-xs">
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Customer Name</label>
                    <input type="text" id="c-name" required placeholder="e.g. Rahul Nair" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold text-stone-700 mb-1">Courier / Product <span class="font-normal text-stone-400">(search or pick)</span></label>
                        <div class="relative" id="c-courier-cb">
                            <div class="relative">
                                <i class="fa-solid fa-truck-fast absolute left-3 top-1/2 -translate-y-1/2 text-[#D4A853] text-[11px] pointer-events-none"></i>
                                <input type="text" id="c-courier" autocomplete="off" placeholder="Search courier or product..." class="w-full pl-8 pr-8 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                                <button type="button" tabindex="-1" data-cb-toggle class="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#611B10] px-1"><i class="fa-solid fa-chevron-down text-[10px]"></i></button>
                            </div>
                            <div data-cb-list class="hidden absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-stone-200 rounded-xl shadow-xl max-h-56 overflow-y-auto py-1"></div>
                        </div>
                        <div id="c-product-selected" class="hidden mt-1.5 items-center gap-1.5 text-[10px] text-[#611B10]">
                            <i class="fa-solid fa-circle-check text-emerald-500 shrink-0"></i>
                            <span class="truncate">Product added to note: <strong id="c-product-name"></strong></span>
                            <button type="button" onclick="clearSelectedProduct()" class="text-stone-400 hover:text-rose-500 ml-1 shrink-0" title="Remove product"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    </div>
                    <div>
                        <label class="block font-bold text-stone-700 mb-1">Initial Status</label>
                        <select id="c-status" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">{$statusOptions}</select>
                    </div>
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Current Location (Optional)</label>
                    <input type="text" id="c-loc" placeholder="e.g. Chathannoor, Kollam" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Order Note (Optional)</label>
                    <input type="text" id="c-note" placeholder="e.g. 2x 1L Classic Bottle" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                </div>
                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" onclick="document.getElementById('create-modal').classList.add('hidden')" class="px-4 py-2 rounded-full bg-stone-100 text-stone-700 font-semibold">Cancel</button>
                    <button type="submit" class="px-5 py-2 rounded-full bg-[#611B10] text-[#D4A853] font-bold">Create Link</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Update Modal -->
    <div id="update-modal" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onclick="if(event.target===this) this.classList.add('hidden')">
        <div class="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-[#D4A853]/30 space-y-4">
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 class="font-serif font-bold text-base text-[#611B10]">Update Shipping Status</h3>
                <button type="button" onclick="document.getElementById('update-modal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleUpdate(event)" class="space-y-3 text-xs">
                <input type="hidden" id="u-id">
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Status</label>
                    <select id="u-status" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">{$statusOptions}</select>
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Courier / Product</label>
                    <div class="relative" id="u-courier-cb">
                        <div class="relative">
                            <i class="fa-solid fa-truck-fast absolute left-3 top-1/2 -translate-y-1/2 text-[#D4A853] text-[11px] pointer-events-none"></i>
                            <input type="text" id="u-courier" autocomplete="off" placeholder="Search or type courier / product" class="w-full pl-8 pr-8 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                            <button type="button" tabindex="-1" data-cb-toggle class="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#611B10] px-1"><i class="fa-solid fa-chevron-down text-[10px]"></i></button>
                        </div>
                        <div data-cb-list class="hidden absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-stone-200 rounded-xl shadow-xl max-h-56 overflow-y-auto py-1"></div>
                    </div>
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Location</label>
                    <input type="text" id="u-loc" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Order Note</label>
                    <input type="text" id="u-note" class="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-[#611B10]">
                </div>
                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" onclick="document.getElementById('update-modal').classList.add('hidden')" class="px-4 py-2 rounded-full bg-stone-100 text-stone-700 font-semibold">Cancel</button>
                    <button type="submit" class="px-5 py-2 rounded-full bg-[#611B10] text-[#D4A853] font-bold">Save Status</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div id="delete-modal" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onclick="if(event.target===this) closeDeleteModal()">
        <div class="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-[#D4A853]/30 space-y-4">
            <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0">
                    <i class="fa-solid fa-trash-can text-sm"></i>
                </div>
                <div class="min-w-0">
                    <h3 class="font-serif font-bold text-base text-[#611B10]">Delete Tracking Link?</h3>
                    <p id="delete-target" class="text-[11px] font-mono text-stone-500 mt-0.5 truncate"></p>
                </div>
            </div>
            <p class="text-xs text-stone-600 leading-relaxed">
                This will permanently remove this tracking link and its full tracking history. Customers will no longer be able to view it. <span class="font-semibold text-stone-700">This action cannot be undone.</span>
            </p>
            <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick="closeDeleteModal()" class="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition">Cancel</button>
                <button type="button" id="delete-confirm-btn" onclick="confirmDeleteShipment()" class="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-60 disabled:cursor-not-allowed">Delete</button>
            </div>
        </div>
    </div>

    <script>
        function showTrackToast(msg) {
            const t = document.createElement('div');
            t.className = 'fixed bottom-5 right-5 z-[99999] bg-[#611B10] text-[#D4A853] border border-[#D4A853]/40 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl transition-opacity duration-300';
            t.textContent = msg;
            document.body.appendChild(t);
            setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2200);
        }
        function copyShareLink(code) {
            const url = window.location.origin + '/track/' + code;
            navigator.clipboard.writeText(url).then(() => showTrackToast('Copied: ' + url)).catch(() => showTrackToast('Link ready: ' + url));
        }

        // --- Searchable select comboboxes (couriers + products) ---
        const TRACK_COURIERS = {$couriersJson};
        const TRACK_PRODUCTS = {$productsJson};
        let selectedProduct = null;

        function escTrack(s) {
            return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        }

        function makeTrackCombobox(rootId, inputId, getItems, onPick, emptyText) {
            const root = document.getElementById(rootId);
            const input = document.getElementById(inputId);
            if (!root || !input) return;
            const list = root.querySelector('[data-cb-list]');
            const toggle = root.querySelector('[data-cb-toggle]');
            let current = [];
            let active = -1;
            let prevValue = '';

            function paint() {
                if (!current.length) {
                    list.innerHTML = '<div class="px-3 py-2.5 text-stone-400">' + escTrack(emptyText || 'No matches') + '</div>';
                    return;
                }
                let html = '';
                let lastGroup = '';
                current.forEach((it, i) => {
                    if (it.group && it.group !== lastGroup) {
                        lastGroup = it.group;
                        html += '<div class="px-3 pt-2 pb-1 text-[9px] font-bold uppercase tracking-wider text-stone-400">' + escTrack(it.group) + '</div>';
                    }
                    html += '<button type="button" data-idx="' + i + '" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition ' + (i === active ? 'bg-[#FAF5EC]' : 'hover:bg-[#FAF5EC]') + '">' +
                        '<span class="flex items-center gap-2 min-w-0"><i class="fa-solid ' + escTrack(it.icon || 'fa-tag') + ' text-[#D4A853] text-[10px] w-3.5 text-center shrink-0"></i><span class="font-semibold text-[#611B10] truncate">' + escTrack(it.label) + '</span></span>' +
                        (it.meta ? '<span class="text-[10px] text-stone-400 shrink-0">' + escTrack(it.meta) + '</span>' : '') +
                    '</button>';
                });
                list.innerHTML = html;
            }
            function open() {
                const q = input.value.trim().toLowerCase();
                current = getItems().filter(it => !q || it.label.toLowerCase().includes(q));
                active = -1;
                paint();
                list.classList.remove('hidden');
            }
            function close() {
                list.classList.add('hidden');
                active = -1;
            }
            function pick(it) {
                if (!it) return;
                input.value = it.label;
                close();
                if (onPick) onPick(it);
            }

            input.addEventListener('focus', open);
            input.addEventListener('input', open);
            toggle && toggle.addEventListener('mousedown', (e) => {
                e.preventDefault();
                if (list.classList.contains('hidden')) {
                    prevValue = input.value;
                    input.focus();
                    input.value = '';
                    open();
                } else {
                    close();
                }
            });
            list.addEventListener('mousedown', (e) => {
                const btn = e.target.closest('[data-idx]');
                if (!btn) return;
                e.preventDefault();
                pick(current[Number(btn.dataset.idx)]);
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (list.classList.contains('hidden')) open();
                    active = Math.min(active + 1, current.length - 1);
                    paint();
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    active = Math.max(active - 1, 0);
                    paint();
                } else if (e.key === 'Enter') {
                    if (!list.classList.contains('hidden') && current.length) {
                        e.preventDefault();
                        pick(current[active >= 0 ? active : 0]);
                    }
                } else if (e.key === 'Escape') {
                    e.stopPropagation();
                    close();
                }
            });
            input.addEventListener('blur', () => {
                setTimeout(() => {
                    if (input.value.trim() === '' && prevValue) input.value = prevValue;
                    prevValue = '';
                    close();
                }, 120);
            });
        }

        function selectProduct(item) {
            const p = TRACK_PRODUCTS.find(x => x.id === item.id);
            if (!p) return;
            selectedProduct = p;
            document.getElementById('c-courier').value = p.name;
            document.getElementById('c-product-name').textContent = p.name;
            const box = document.getElementById('c-product-selected');
            box.classList.remove('hidden');
            box.classList.add('flex');
            const noteEl = document.getElementById('c-note');
            const addition = '1x ' + p.name;
            const existing = noteEl.value.trim();
            if (!existing) noteEl.value = addition;
            else if (!existing.includes(p.name)) noteEl.value = existing + ', ' + addition;
        }

        function clearSelectedProduct(keepInput) {
            selectedProduct = null;
            if (!keepInput) document.getElementById('c-courier').value = '';
            const box = document.getElementById('c-product-selected');
            box.classList.add('hidden');
            box.classList.remove('flex');
        }

        function trackCourierProductItems() {
            const couriers = TRACK_COURIERS.map(c => ({ label: c, type: 'courier', group: 'Saved Couriers', icon: 'fa-truck-fast' }));
            const products = TRACK_PRODUCTS.map(p => ({ id: p.id, label: p.name, meta: '₹' + p.price.toFixed(0), type: 'product', group: 'Products', icon: 'fa-box-open' }));
            return couriers.concat(products);
        }

        makeTrackCombobox('c-courier-cb', 'c-courier', trackCourierProductItems, function (it) {
            if (it.type === 'product') {
                selectProduct(it);
            } else {
                clearSelectedProduct(true);
            }
        }, 'No couriers or products found - type to add a courier');

        makeTrackCombobox('u-courier-cb', 'u-courier', trackCourierProductItems, function (it) {
            if (it.type === 'product') {
                const noteEl = document.getElementById('u-note');
                const addition = '1x ' + it.label;
                const existing = noteEl.value.trim();
                if (!existing) noteEl.value = addition;
                else if (!existing.includes(it.label)) noteEl.value = existing + ', ' + addition;
            }
        }, 'No couriers or products found - type to add a courier');

        document.getElementById('c-courier').addEventListener('input', function () {
            if (selectedProduct && this.value.trim() !== selectedProduct.name) clearSelectedProduct(true);
        });

        function openUpdateModal(id, status, courier, loc, note) {
            document.getElementById('u-id').value = id;
            document.getElementById('u-status').value = status;
            document.getElementById('u-courier').value = courier || '';
            document.getElementById('u-loc').value = loc || '';
            document.getElementById('u-note').value = note || '';
            document.getElementById('update-modal').classList.remove('hidden');
        }
        async function handleCreate(e) {
            e.preventDefault();
            try {
                const res = await fetch('/mc-desk/api/admin/tracking', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customer_name: document.getElementById('c-name').value,
                        courier_name: document.getElementById('c-courier').value,
                        status: document.getElementById('c-status').value,
                        location: document.getElementById('c-loc').value,
                        order_note: document.getElementById('c-note').value
                    })
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.status === 'success') {
                    const shareUrl = window.location.origin + (data.share_url || ('/track/' + data.tracking_code));
                    try { await navigator.clipboard.writeText(shareUrl); } catch (_) {}
                    showTrackToast('Tracking link created & copied!');
                    setTimeout(() => window.location.reload(), 900);
                } else {
                    showTrackToast(data.message || 'Could not create tracking link (HTTP ' + res.status + ').');
                }
            } catch (err) {
                showTrackToast('Network error creating tracking link.');
            }
        }
        async function handleUpdate(e) {
            e.preventDefault();
            const id = document.getElementById('u-id').value;
            const res = await fetch('/mc-desk/api/admin/tracking/' + id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: document.getElementById('u-status').value,
                    courier_name: document.getElementById('u-courier').value,
                    location: document.getElementById('u-loc').value,
                    order_note: document.getElementById('u-note').value
                })
            });
            if (res.ok) window.location.reload();
        }
        let pendingDeleteId = null;
        function openDeleteModal(id, btn) {
            pendingDeleteId = id;
            const code = btn?.dataset?.code || '';
            const customer = btn?.dataset?.customer || '';
            document.getElementById('delete-target').textContent = [code, customer].filter(Boolean).join(' • ');
            const confirmBtn = document.getElementById('delete-confirm-btn');
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Delete';
            document.getElementById('delete-modal').classList.remove('hidden');
        }
        function closeDeleteModal() {
            pendingDeleteId = null;
            document.getElementById('delete-modal').classList.add('hidden');
        }
        async function confirmDeleteShipment() {
            if (!pendingDeleteId) return;
            const confirmBtn = document.getElementById('delete-confirm-btn');
            confirmBtn.disabled = true;
            confirmBtn.textContent = 'Deleting...';
            try {
                const res = await fetch('/mc-desk/api/admin/tracking/' + pendingDeleteId, { method: 'DELETE' });
                if (res.ok) {
                    window.location.reload();
                } else {
                    showTrackToast('Could not delete tracking link.');
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = 'Delete';
                }
            } catch (_) {
                showTrackToast('Network error deleting tracking link.');
                confirmBtn.disabled = false;
                confirmBtn.textContent = 'Delete';
            }
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.getElementById('create-modal')?.classList.add('hidden');
                document.getElementById('update-modal')?.classList.add('hidden');
                closeDeleteModal();
            }
        });
    </script>
</body>
</html>
HTML;

        $response->getBody()->write($html);
        return $response->withHeader('Content-Type', 'text/html; charset=UTF-8');
    }
}
