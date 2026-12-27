<?php

declare(strict_types=1);

/**
 * Shared admin UI helpers: designed confirmation modal + toast notifications.
 * Usage inside a controller:
 *   $ui = require __DIR__ . '/../Views/ui.php';
 *   ... interpolate {$ui} before </body> in the page HTML ...
 */
return <<<'HTML'
<!-- Shared Admin UI: Confirm Modal + Toast -->
<div id="ui-confirm-modal" class="hidden fixed inset-0 z-[9999] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-[#D4A853]/30 space-y-4">
        <div class="flex items-start gap-3">
            <div id="ui-confirm-icon" class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border">
                <i class="fa-solid fa-trash-can text-sm"></i>
            </div>
            <div class="min-w-0">
                <h3 id="ui-confirm-title" class="font-serif font-bold text-base text-[#611B10]">Are you sure?</h3>
                <p id="ui-confirm-detail" class="hidden text-[11px] font-mono text-stone-500 mt-0.5 truncate"></p>
            </div>
        </div>
        <p id="ui-confirm-message" class="text-xs text-stone-600 leading-relaxed"></p>
        <div class="flex justify-end gap-2 pt-1">
            <button type="button" id="ui-confirm-cancel" class="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition">Cancel</button>
            <button type="button" id="ui-confirm-ok" class="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition">Delete</button>
        </div>
    </div>
</div>

<div id="ui-toast" class="fixed bottom-6 right-6 z-[99999] max-w-sm px-5 py-3.5 rounded-2xl shadow-2xl border flex items-center gap-3 text-xs font-bold opacity-0 translate-y-4 pointer-events-none transition-all duration-300 bg-[#611B10] text-[#D4A853] border-[#D4A853]/40">
    <i id="ui-toast-icon" class="fa-solid fa-circle-exclamation text-base"></i>
    <span id="ui-toast-msg"></span>
</div>

<script>
    function uiToast(msg, isError = false) {
        const t = document.getElementById('ui-toast');
        const icon = document.getElementById('ui-toast-icon');
        document.getElementById('ui-toast-msg').textContent = msg || '';
        t.className = 'fixed bottom-6 right-6 z-[99999] max-w-sm px-5 py-3.5 rounded-2xl shadow-2xl border flex items-center gap-3 text-xs font-bold transition-all duration-300 ' +
            (isError
                ? 'bg-rose-600 text-white border-rose-500/60'
                : 'bg-[#611B10] text-[#D4A853] border-[#D4A853]/40');
        icon.className = 'fa-solid text-base ' + (isError ? 'fa-circle-exclamation' : 'fa-circle-check text-emerald-400');
        t.classList.remove('opacity-0', 'translate-y-4');
        clearTimeout(window.__uiToastTimer);
        window.__uiToastTimer = setTimeout(() => {
            t.classList.add('opacity-0', 'translate-y-4');
        }, 3000);
    }

    function uiConfirm(opts = {}) {
        return new Promise(resolve => {
            const modal = document.getElementById('ui-confirm-modal');
            const iconWrap = document.getElementById('ui-confirm-icon');
            const icon = iconWrap.querySelector('i');
            const okBtn = document.getElementById('ui-confirm-ok');
            const cancelBtn = document.getElementById('ui-confirm-cancel');
            const danger = opts.danger !== false;

            document.getElementById('ui-confirm-title').textContent = opts.title || 'Are you sure?';
            const detailEl = document.getElementById('ui-confirm-detail');
            if (opts.detail) {
                detailEl.textContent = opts.detail;
                detailEl.classList.remove('hidden');
            } else {
                detailEl.textContent = '';
                detailEl.classList.add('hidden');
            }
            document.getElementById('ui-confirm-message').textContent = opts.message || '';

            iconWrap.className = 'w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ' +
                (danger ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-[#FAF5EC] border-[#D4A853]/30 text-[#611B10]');
            icon.className = 'fa-solid text-sm ' + (danger ? 'fa-trash-can' : 'fa-circle-question');

            okBtn.textContent = opts.confirmText || 'Delete';
            cancelBtn.textContent = opts.cancelText || 'Cancel';
            okBtn.className = 'px-5 py-2 rounded-full text-xs font-bold transition ' +
                (danger ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-[#611B10] hover:bg-[#782315] text-[#D4A853]');

            let settled = false;
            const finish = (val) => {
                if (settled) return;
                settled = true;
                modal.classList.add('hidden');
                document.removeEventListener('keydown', onKey);
                resolve(val);
            };
            const onKey = (e) => {
                if (e.key === 'Escape') finish(false);
            };
            okBtn.onclick = () => finish(true);
            cancelBtn.onclick = () => finish(false);
            modal.onclick = (e) => { if (e.target === modal) finish(false); };
            document.addEventListener('keydown', onKey);
            modal.classList.remove('hidden');
            cancelBtn.focus();
        });
    }
</script>
HTML;
