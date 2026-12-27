<?php

declare(strict_types=1);

namespace Millacoco\Admin\Controllers;

use PDO;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class DashboardController
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function index(Request $request, Response $response): Response
    {
        $jwtUser = $request->getAttribute('jwt_user');

        // Escape outputs to prevent XSS
        $adminName = htmlspecialchars($jwtUser->name ?? 'Admin', ENT_QUOTES, 'UTF-8');
        $adminEmail = htmlspecialchars($jwtUser->email ?? '', ENT_QUOTES, 'UTF-8');
        $adminRole = htmlspecialchars($jwtUser->role ?? 'Staff', ENT_QUOTES, 'UTF-8');

        // Fetch actual showcase metrics from SQLite
        $totalProducts = (int)$this->db->query("SELECT COUNT(*) FROM products")->fetchColumn();
        $activeProducts = (int)$this->db->query("SELECT COUNT(*) FROM products WHERE is_active = 1")->fetchColumn();

        // Fetch products ordered by click count (Most Clicked / Popular Items)
        $stmt = $this->db->query("SELECT id, name, tag, price, external_url, COALESCE(click_count, 0) AS click_count FROM products ORDER BY click_count DESC, id ASC");
        $products = $stmt->fetchAll();

        // Calculate total clicks
        $totalClicks = (int)$this->db->query("SELECT SUM(COALESCE(click_count, 0)) FROM products")->fetchColumn();

        $rowsHtml = '';
        $cardsHtml = '';
        $rank = 1;
        foreach ($products as $p) {
            $id = (int)$p['id'];
            $name = htmlspecialchars($p['name'], ENT_QUOTES, 'UTF-8');
            $tag = htmlspecialchars($p['tag'], ENT_QUOTES, 'UTF-8');
            $url = htmlspecialchars($p['external_url'], ENT_QUOTES, 'UTF-8');
            $price = number_format((float)$p['price'], 2);
            $clicks = (int)$p['click_count'];

            $rankBadge = match ($rank) {
                1 => '<span class="w-6 h-6 rounded-full bg-amber-400 text-[#611B10] font-extrabold flex items-center justify-center text-[11px] shadow-xs" title="1st Most Clicked">🥇</span>',
                2 => '<span class="w-6 h-6 rounded-full bg-stone-300 text-stone-800 font-extrabold flex items-center justify-center text-[11px] shadow-xs" title="2nd Most Clicked">🥈</span>',
                3 => '<span class="w-6 h-6 rounded-full bg-amber-700/60 text-white font-extrabold flex items-center justify-center text-[11px] shadow-xs" title="3rd Most Clicked">🥉</span>',
                default => "<span class='font-mono font-bold text-stone-400 text-xs pl-1.5'>#{$rank}</span>"
            };

            // Table Row
            $rowsHtml .= <<<HTML
            <tr class="hover:bg-amber-50/40 transition">
                <td class="py-3 px-3 sm:px-4">{$rankBadge}</td>
                <td class="py-3 px-3 sm:px-4 font-bold text-[#611B10]">
                    {$name}
                    <span class="block text-[10px] text-stone-500 font-normal">{$tag}</span>
                </td>
                <td class="py-3 px-3 sm:px-4 font-bold">₹{$price}</td>
                <td class="py-3 px-3 sm:px-4">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FAF5EC] text-[#611B10] border border-[#D4A853]/40 shadow-2xs">
                        <i class="fa-solid fa-arrow-pointer text-[#D4A853] text-[10px]"></i>
                        <span>{$clicks} clicks</span>
                    </span>
                </td>
                <td class="py-3 px-3 sm:px-4 max-w-xs truncate text-[11px] font-mono">
                    <a href="{$url}" target="_blank" class="text-sky-700 hover:underline truncate block">{$url}</a>
                </td>
                <td class="py-3 px-3 sm:px-4 text-right">
                    <a href="/mc-desk/content" class="px-3 py-1 bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white rounded-lg text-xs font-semibold transition">
                        Manage
                    </a>
                </td>
            </tr>
HTML;

            // Mobile Card
            $cardsHtml .= <<<HTML
            <div class="bg-white rounded-2xl border border-stone-200/80 p-3.5 shadow-2xs space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2.5">
                        <div class="pt-0.5">{$rankBadge}</div>
                        <div>
                            <h4 class="font-bold text-[#611B10] text-xs">{$name}</h4>
                            <span class="text-[9px] font-semibold bg-[#FAF5EC] text-[#611B10] px-2 py-0.5 rounded-full inline-block mt-0.5 border border-[#D4A853]/30">{$tag}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="font-bold text-sm text-stone-900 block">₹{$price}</span>
                        <span class="text-[10px] font-bold text-[#611B10] bg-[#FAF5EC] px-2 py-0.5 rounded-full border border-[#D4A853]/30 inline-block mt-1">
                            {$clicks} clicks
                        </span>
                    </div>
                </div>
                <div class="text-[11px] font-mono bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-100 truncate text-stone-500">
                    <i class="fa-solid fa-link text-[#D4A853] mr-1"></i> <a href="{$url}" target="_blank" class="text-sky-700 hover:underline">{$url}</a>
                </div>
                <a href="/mc-desk/content" class="w-full py-2 bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs">
                    <span>Manage in Content Hub</span>
                    <i class="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
            </div>
HTML;
            $rank++;
        }

        $html = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Millacoco Admin Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #FAF5EC; }
        .font-serif { font-family: 'Playfair Display', serif; }
    </style>
</head>
<body class="text-[#3a0e07] flex flex-col md:flex-row min-h-screen">

    <!-- Mobile Top Header Bar -->
    <div class="md:hidden bg-[#611B10] text-[#FAF5EC] px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-xl bg-[#FAF5EC] border border-[#D4A853]/60 flex items-center justify-center p-1">
                <img src="/images/logo_gold.webp" alt="Logo" class="w-full h-full object-contain">
            </div>
            <span class="font-serif font-bold text-sm tracking-wider text-white">MILLACOCO</span>
        </div>
        <button onclick="toggleMobileSidebar()" class="p-2 rounded-lg bg-white/10 text-[#D4A853] hover:text-white focus:outline-none">
            <i class="fa-solid fa-bars text-lg"></i>
        </button>
    </div>

    <!-- Backdrop for Mobile Drawer -->
    <div id="mobile-sidebar-backdrop" onclick="toggleMobileSidebar()" class="fixed inset-0 bg-black/60 z-40 hidden md:hidden transition-opacity"></div>

    <!-- Responsive Sidebar (Slide-over on mobile, sticky on desktop) -->
    <aside id="admin-sidebar" class="fixed inset-y-0 left-0 z-50 w-64 bg-[#611B10] text-[#FAF5EC] flex flex-col justify-between shrink-0 shadow-2xl transform -translate-x-full md:translate-x-0 md:static transition-transform duration-300">
        <div>
            <!-- Brand Badge -->
            <div class="p-6 border-b border-[#D4A853]/20 flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-xl bg-[#FAF5EC] border border-[#D4A853]/60 flex items-center justify-center p-1.5 shadow">
                        <img src="/images/logo_gold.webp" alt="Logo" class="w-full h-full object-contain">
                    </div>
                    <div>
                        <h1 class="font-serif font-bold text-lg tracking-wider text-white">MILLACOCO</h1>
                        <span class="text-[9px] tracking-widest text-[#D4A853] uppercase block">Admin Control</span>
                    </div>
                </div>
                <button onclick="toggleMobileSidebar()" class="md:hidden text-stone-400 hover:text-white p-1">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>

            <!-- Focused Navigation Links -->
            <nav class="p-4 space-y-1.5 text-xs font-semibold">
                <a href="/mc-desk" class="flex items-center space-x-3 px-4 py-3 rounded-xl bg-white/10 text-[#D4A853] transition">
                    <i class="fa-solid fa-chart-pie w-4"></i>
                    <span>Dashboard</span>
                </a>
                <a href="/mc-desk/products" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-box-open w-4"></i>
                    <span>Product Catalog</span>
                </a>
                <a href="/mc-desk/combos-reviews" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-layer-group w-4"></i>
                    <span>Combos &amp; Reviews</span>
                </a>
                <a href="/mc-desk/tracking" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-truck-fast w-4"></i>
                    <span>Tracking Links</span>
                </a>
                <a href="/mc-desk/settings" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-gear w-4"></i>
                    <span>Site Settings</span>
                </a>
                <a href="/" target="_blank" class="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-[#FAF5EC]/80 hover:text-white transition">
                    <i class="fa-solid fa-store w-4"></i>
                    <span>View Public Storefront ↗</span>
                </a>
            </nav>
        </div>

        <!-- User Info / Logout -->
        <div class="mt-auto shrink-0 p-4 border-t border-[#D4A853]/20 bg-black/10">
            <div class="flex items-center justify-between">
                <div>
                    <div class="text-xs font-bold text-white">{$adminName}</div>
                    <div class="text-[10px] text-[#D4A853]">{$adminRole}</div>
                </div>
                                <button onclick="openPasswordModal()" class="text-xs text-[#FAF5EC]/70 hover:text-[#D4A853] p-1.5 transition" title="Change Password">
                    <i class="fa-solid fa-key"></i>
                </button>
                <button onclick="logoutAdmin()" class="text-xs text-[#FAF5EC]/70 hover:text-white p-1.5 transition" title="Logout">
                    <i class="fa-solid fa-arrow-right-from-bracket"></i>
                </button>
            </div>
        </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <header class="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 pb-4 border-b border-[#D4A853]/20 gap-3">
            <div>
                <h2 class="font-serif text-xl sm:text-2xl font-bold text-[#611B10]">Showcase & Redirects Hub</h2>
                <p class="text-xs text-[#611B10]/70 mt-0.5">Manage public product presentation and outbound e-commerce destination links.</p>
            </div>
            <div class="flex items-center space-x-3">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                    Showcase Catalog Live
                </span>
            </div>
        </header>

        <!-- Redirection & Catalog Metric Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mb-6 sm:mb-8">
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-[#D4A853]/30 shadow-xs">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-[#611B10]/70">Listed Products</span>
                    <i class="fa-solid fa-bottle-droplet text-[#D4A853]"></i>
                </div>
                <div class="text-2xl font-bold text-[#611B10] mt-2">{$totalProducts} Sizes</div>
                <div class="text-[10px] text-emerald-600 font-semibold mt-1">{$activeProducts} currently active</div>
            </div>

            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-[#D4A853]/30 shadow-xs">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-[#611B10]/70">Total Store Clicks</span>
                    <i class="fa-solid fa-chart-line text-[#D4A853]"></i>
                </div>
                <div class="text-2xl font-bold text-[#611B10] mt-2">{$totalClicks} Clicks</div>
                <div class="text-[10px] text-stone-500 font-semibold mt-1">Across all storefront products</div>
            </div>

            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-[#D4A853]/30 shadow-xs">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-[#611B10]/70">Direct Inquiries</span>
                    <i class="fa-brands fa-whatsapp text-emerald-600"></i>
                </div>
                <div class="text-xl sm:text-2xl font-bold text-[#611B10] mt-2 break-all sm:break-normal">+91 80897 57815</div>
                <div class="text-[10px] text-stone-500 font-semibold mt-1">WhatsApp business desk</div>
            </div>
        </div>

        <!-- Most Clicked Items Showcase Table -->
        <div class="hidden bg-white rounded-2xl sm:rounded-3xl border border-[#D4A853]/30 p-4 sm:p-6 shadow-xs">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                    <h3 class="font-serif font-bold text-sm sm:text-base text-[#611B10] flex items-center gap-2">
                        <i class="fa-solid fa-fire text-amber-500"></i>
                        <span>Most Clicked Products</span>
                    </h3>
                    <p class="text-[11px] text-stone-500">Ranked by real customer click-through interactions on purchase buttons.</p>
                </div>
                <a href="/mc-desk/content" class="text-xs font-bold text-[#611B10] hover:text-[#782315] flex items-center gap-1">
                    <span>Manage Products</span>
                    <i class="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
            </div>
            <!-- Desktop Table View -->
            <div class="hidden sm:block overflow-x-auto -mx-4 sm:mx-0">
                <table class="w-full text-left text-xs min-w-[600px] sm:min-w-full">
                    <thead>
                        <tr class="border-b border-[#D4A853]/20 text-[#611B10]/60 font-bold uppercase tracking-wider text-[10px]">
                            <th class="py-3 px-3 sm:px-4">Rank</th>
                            <th class="py-3 px-3 sm:px-4">Product</th>
                            <th class="py-3 px-3 sm:px-4">Listed Price</th>
                            <th class="py-3 px-3 sm:px-4">Popularity</th>
                            <th class="py-3 px-3 sm:px-4">Marketplace URL</th>
                            <th class="py-3 px-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100">
                        {$rowsHtml}
                    </tbody>
                </table>
            </div>

            <!-- Mobile Responsive Card View -->
            <div class="sm:hidden grid grid-cols-1 gap-3">
                {$cardsHtml}
            </div>
        </div>
    </main>

    <script>
        function toggleMobileSidebar() {
            const sidebar = document.getElementById('admin-sidebar');
            const backdrop = document.getElementById('mobile-sidebar-backdrop');
            if (sidebar.classList.contains('-translate-x-full')) {
                sidebar.classList.remove('-translate-x-full');
                backdrop.classList.remove('hidden');
            } else {
                sidebar.classList.add('-translate-x-full');
                backdrop.classList.add('hidden');
            }
        }

        function logoutAdmin() {
            document.cookie = "admin_jwt=; Path=/mc-desk; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
            window.location.href = '/mc-desk/login';
        }
    </script>

    <!-- Change Password Modal -->
    <div id="password-modal" class="fixed inset-0 z-50 invisible opacity-0 pointer-events-none transition-all duration-300 flex items-center justify-center p-4">
        <div onclick="closePasswordModal()" class="absolute inset-0 bg-black/60 backdrop-blur-xs"></div>
        <div class="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#D4A853]/40">
            <div class="flex items-center justify-between pb-3 border-b border-stone-200">
                <div class="flex items-center space-x-2.5">
                    <div class="w-8 h-8 rounded-xl bg-[#611B10] text-[#D4A853] flex items-center justify-center text-sm shadow-xs">
                        <i class="fa-solid fa-key"></i>
                    </div>
                    <h4 class="font-serif font-bold text-base text-[#611B10]">Update Admin Password</h4>
                </div>
                <button onclick="closePasswordModal()" class="text-stone-400 hover:text-stone-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>

            <div id="pwd-alert" class="hidden my-3 p-3 rounded-xl text-xs font-semibold"></div>

            <form onsubmit="handleChangePassword(event)" class="space-y-3.5 pt-2 text-xs">
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Current Password</label>
                    <input type="password" id="pwd-current" required placeholder="Enter current password" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#611B10] focus:ring-2 focus:ring-[#611B10]/15 outline-none transition">
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">New Password (min 6 chars)</label>
                    <input type="password" id="pwd-new" required minlength="6" placeholder="Enter new strong password" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#611B10] focus:ring-2 focus:ring-[#611B10]/15 outline-none transition">
                </div>
                <div>
                    <label class="block font-bold text-stone-700 mb-1">Confirm New Password</label>
                    <input type="password" id="pwd-confirm" required minlength="6" placeholder="Repeat new password" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#611B10] focus:ring-2 focus:ring-[#611B10]/15 outline-none transition">
                </div>
                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" onclick="closePasswordModal()" class="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 font-semibold transition">Cancel</button>
                    <button type="submit" id="pwd-submit-btn" class="px-5 py-2.5 rounded-xl bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white font-bold transition shadow-sm active:scale-95 flex items-center gap-1.5">
                        <i class="fa-solid fa-shield-halved text-xs"></i>
                        <span>Save Password</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

<script>
        function openPasswordModal() {
            const modal = document.getElementById('password-modal');
            const alertBox = document.getElementById('pwd-alert');
            alertBox.classList.add('hidden');
            document.getElementById('pwd-current').value = '';
            document.getElementById('pwd-new').value = '';
            document.getElementById('pwd-confirm').value = '';
            modal.classList.remove('invisible', 'opacity-0', 'pointer-events-none');
        }

        function closePasswordModal() {
            const modal = document.getElementById('password-modal');
            modal.classList.add('invisible', 'opacity-0', 'pointer-events-none');
        }

        async function handleChangePassword(e) {
            e.preventDefault();
            const alertBox = document.getElementById('pwd-alert');
            const btn = document.getElementById('pwd-submit-btn');

            const current_password = document.getElementById('pwd-current').value;
            const new_password = document.getElementById('pwd-new').value;
            const confirm_password = document.getElementById('pwd-confirm').value;

            if (new_password !== confirm_password) {
                alertBox.className = 'my-3 p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-800';
                alertBox.textContent = 'New password and confirm password do not match.';
                alertBox.classList.remove('hidden');
                return;
            }

            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

            try {
                const res = await fetch('/mc-desk/api/admin/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ current_password, new_password, confirm_password })
                });

                const data = await res.json();
                if (res.ok && data.status === 'success') {
                    alertBox.className = 'my-3 p-3 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-800';
                    alertBox.textContent = data.message;
                    alertBox.classList.remove('hidden');
                    setTimeout(() => {
                        closePasswordModal();
                    }, 2000);
                } else {
                    alertBox.className = 'my-3 p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-800';
                    alertBox.textContent = data.message || 'Error updating password';
                    alertBox.classList.remove('hidden');
                }
            } catch (err) {
                alertBox.className = 'my-3 p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-800';
                alertBox.textContent = 'Network or server error';
                alertBox.classList.remove('hidden');
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="fa-solid fa-shield-halved text-xs"></i> <span>Save Password</span>';
            }
        }
</script>
</body>
</html>
HTML;

        $response->getBody()->write($html);
        return $response->withHeader('Content-Type', 'text/html; charset=UTF-8');
    }
}
