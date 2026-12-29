// Tailwind CSS Configuration with Royal Maroon & Warm Amber Gold Palette (#611B10, #D4A853, #FAF5EC)
if (typeof tailwind !== 'undefined') tailwind.config = {
    theme: {
        extend: {
            colors: {
                maroon: {
                    DEFAULT: '#611B10',
                    50: '#fbf5f4',
                    100: '#f6e9e6',
                    200: '#edd3cd',
                    300: '#dfb4ab',
                    400: '#be6f5f',
                    500: '#8f3221',
                    600: '#782415',
                    700: '#611B10', // Label Header Maroon
                    800: '#4f140b',
                    900: '#3a0e07',
                },
                gold: {
                    DEFAULT: '#D4A853',
                    50: '#fdfbf6',
                    100: '#f9f4e9',
                    200: '#f1e6cf',
                    300: '#e5d2aa',
                    400: '#D4A853', // Label Warm Gold Sheen
                    500: '#c4953e',
                    600: '#a87b2c',
                    700: '#855f22',
                    800: '#68481d',
                    900: '#4a3313',
                },
                cream: {
                    DEFAULT: '#FAF5EC',
                    50: '#fefdfb',
                    100: '#FAF5EC', // Soft Warm Linen
                    200: '#f2e8d5',
                    300: '#e5d4b7',
                    400: '#d4ba92',
                },
                palm: {
                    DEFAULT: '#2E6F40',
                    50: '#f2f8f4',
                    100: '#e1efe4',
                    500: '#2E6F40',
                    600: '#255b34',
                    700: '#1d4829',
                },

                // Aliases to seamlessly update existing classes
                sage: {
                    50: '#fbf5f4',
                    100: '#f6e9e6',
                    200: '#edd3cd',
                    300: '#dfb4ab',
                    400: '#be6f5f',
                    500: '#8f3221',
                    600: '#782415',
                    700: '#611B10', // Deep Royal Maroon
                    800: '#4f140b', // Rich Mahogany
                    900: '#3a0e07', // Deepest Royal Maroon
                },
                ambergold: {
                    50: '#fdfbf6',
                    100: '#f9f4e9',
                    200: '#f1e6cf',
                    300: '#e5d2aa',
                    400: '#D4A853', // Warm Gold
                    500: '#c4953e',
                    600: '#a87b2c',
                    700: '#855f22',
                },
                stonebg: '#FAF5EC', // Base Linen Background
                cardbg: '#FFFFFF',
            },
            fontFamily: {
                serif: ['Playfair Display', 'serif'],
                sans: ['Plus Jakarta Sans', 'sans-serif'],
                handwriting: ['Caveat', 'cursive'],
            },
            keyframes: {
                letterBlurIn: {
                    '0%': { opacity: '0', filter: 'blur(12px)', transform: 'translateY(12px) scale(0.96)' },
                    '100%': { opacity: '1', filter: 'blur(0px)', transform: 'translateY(0) scale(1)' }
                },
                floatGentle: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-8px)' }
                },
                glowPulse: {
                    '0%, 100%': { transform: 'scale(1)', opacity: '0.65' },
                    '50%': { transform: 'scale(1.08)', opacity: '0.9' }
                },
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(200%)' }
                },
                marquee: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(-50%)' }
                }
            },
            animation: {
                'blur-in': 'letterBlurIn 0.7s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                'float-slow': 'floatGentle 4.5s ease-in-out infinite',
                'glow-pulse': 'glowPulse 3.5s ease-in-out infinite',
                'shimmer': 'shimmer 2.2s infinite',
                'marquee': 'marquee 38s linear infinite'
            }
        }
    }
};

// Cart Drawer Helpers
function openCartDrawer() {
    const cartDrawer = document.getElementById('cart-drawer');
    const cartContent = document.getElementById('cart-content');
    if (cartDrawer && cartContent) {
        cartDrawer.classList.remove('invisible', 'opacity-0', 'pointer-events-none');
        cartContent.classList.remove('translate-x-full');
    }
}

function closeCartDrawer() {
    const cartDrawer = document.getElementById('cart-drawer');
    const cartContent = document.getElementById('cart-content');
    if (cartDrawer && cartContent) {
        cartContent.classList.add('translate-x-full');
        setTimeout(() => {
            cartDrawer.classList.add('invisible', 'opacity-0', 'pointer-events-none');
        }, 300);
    }
}

// Favorites State & Logic
let favorites = [];
try {
    const savedFavs = localStorage.getItem('millacoco_favorites');
    if (savedFavs) favorites = JSON.parse(savedFavs);
} catch (e) {}

function saveFavorites() {
    try {
        localStorage.setItem('millacoco_favorites', JSON.stringify(favorites));
    } catch (e) {}
}

function isProductFavorited(title) {
    return favorites.some(item => item.title === title);
}

function updateFavoriteButtonsUI() {
    updateFavoritesUI();
}

function toggleFavorite(event, title, price, image = '') {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }

    const index = favorites.findIndex(item => item.title === title);
    let isFav = false;

    if (index > -1) {
        favorites.splice(index, 1);
        isFav = false;
        showToast(`Removed ${title} from favorites`);
    } else {
        favorites.push({ title, price, image });
        isFav = true;
        showToast(`Saved ${title} to favorites!`);
    }

    saveFavorites();

    // Trigger pop animation & floating hearts burst on target button
    if (event && event.currentTarget) {
        const btn = event.currentTarget;
        btn.classList.add('heart-pop');
        setTimeout(() => btn.classList.remove('heart-pop'), 450);
        if (isFav) {
            spawnHeartBurst(btn);
        }
    }

    updateFavoritesUI();
}

function spawnHeartBurst(anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const count = 7;

    for (let i = 0; i < count; i++) {
        const p = document.createElement('i');
        p.className = 'fa-solid fa-heart heart-burst-particle';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 28 + Math.random() * 26;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist - 22;
        const scale = 0.65 + Math.random() * 0.55;
        p.style.left = cx + 'px';
        p.style.top = cy + 'px';
        p.style.setProperty('--tx', tx + 'px');
        p.style.setProperty('--ty', ty + 'px');
        p.style.setProperty('--s', scale.toFixed(2));
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 750);
    }

    // Fly a heart directly to the favorites icon in the header
    const headerFavBtn = document.querySelector('button[onclick*="openFavoritesModal"]');
    if (headerFavBtn) {
        const targetRect = headerFavBtn.getBoundingClientRect();
        const tx = targetRect.left + targetRect.width / 2;
        const ty = targetRect.top + targetRect.height / 2;

        const flyer = document.createElement('i');
        flyer.className = 'fa-solid fa-heart';
        flyer.style.cssText = `
            position: fixed;
            left: ${cx}px;
            top: ${cy}px;
            z-index: 100000;
            pointer-events: none;
            color: #e11d48;
            font-size: 16px;
            transform: translate(-50%, -50%) scale(1.1);
            filter: drop-shadow(0 3px 8px rgba(225, 29, 72, 0.35));
            transition: left 0.65s cubic-bezier(0.32, 0, 0.25, 1),
                        top 0.65s cubic-bezier(0.2, 0.9, 0.3, 1.05),
                        transform 0.65s cubic-bezier(0.32, 0, 0.25, 1),
                        opacity 0.65s ease;
        `;
        document.body.appendChild(flyer);

        setTimeout(() => {
            requestAnimationFrame(() => {
                flyer.style.left = tx + 'px';
                flyer.style.top = ty + 'px';
                flyer.style.transform = 'translate(-50%, -50%) scale(0.55)';
                flyer.style.opacity = '0.9';
            });
        }, 120);

        setTimeout(() => {
            flyer.remove();
            headerFavBtn.classList.add('heart-pop');
            setTimeout(() => headerFavBtn.classList.remove('heart-pop'), 450);
        }, 790);
    }
}

function updateFavoritesUI() {
    const counter = document.getElementById('fav-counter');
    const itemsContainer = document.getElementById('fav-items');

    if (counter) {
        counter.innerText = favorites.length;
        counter.classList.remove('cart-badge-bounce');
        void counter.offsetWidth; // trigger reflow
        counter.classList.add('cart-badge-bounce');
    }

    // Update heart icons across the page
    document.querySelectorAll('.fav-btn-toggle').forEach(btn => {
        const itemTitle = btn.getAttribute('data-title');
        const icon = btn.querySelector('i');
        const isFav = favorites.some(f => f.title === itemTitle);

        if (icon) {
            if (isFav) {
                icon.className = 'fa-solid fa-heart text-xs text-rose-500';
            } else {
                icon.className = 'fa-regular fa-heart text-xs text-sage-400 group-hover:text-rose-500';
            }
        }
    });

    if (!itemsContainer) return;

    if (favorites.length === 0) {
        itemsContainer.innerHTML = '<p id="empty-fav-msg" class="text-center text-xs text-sage-700 py-12">No favorite items yet. Click the heart icon on any product to save it here!</p>';
        return;
    }

    let html = '';
    favorites.forEach((item, index) => {
        const imgHtml = item.image 
            ? `<img src="${item.image}" alt="${item.title}" class="w-12 h-12 object-cover rounded-xl border border-white/80 shadow-xs mr-3 shrink-0">`
            : '';
        html += `
            <div class="flex items-center justify-between bg-white/80 p-3.5 rounded-2xl border border-white/90 shadow-sm transition hover:shadow-md">
                <div class="flex items-center">
                    ${imgHtml}
                    <div>
                        <h4 class="font-serif font-bold text-xs text-sage-900 leading-snug">${item.title}</h4>
                        <p class="price-tag text-[11px] font-bold text-sage-800 mt-0.5">₹${item.price}.00</p>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="addToCart('${item.title}', ${item.price}, '${item.image}', event)" class="bg-sage-800 hover:bg-sage-900 text-white text-[11px] px-3 py-1.5 rounded-full font-medium transition shadow-xs flex items-center space-x-1" title="Add to Cart">
                        <i class="fa-solid fa-cart-plus text-[10px]"></i>
                        <span>Add</span>
                    </button>
                    <button onclick="toggleFavorite(null, '${item.title}', ${item.price}, '${item.image}')" class="text-rose-400 hover:text-rose-600 p-1.5 transition text-xs" title="Remove">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;
    });

    itemsContainer.innerHTML = html;
}

function openFavoritesModal() {
    const modal = document.getElementById('favorites-modal');
    const content = document.getElementById('favorites-content');
    if (!modal || !content) return;

    modal.classList.remove('invisible', 'opacity-0', 'pointer-events-none');
    setTimeout(() => {
        content.classList.remove('translate-x-full');
    }, 10);
    updateFavoritesUI();
}

function closeFavoritesModal() {
    const modal = document.getElementById('favorites-modal');
    const content = document.getElementById('favorites-content');
    if (!modal || !content) return;

    content.classList.add('translate-x-full');
    setTimeout(() => {
        modal.classList.add('invisible', 'opacity-0', 'pointer-events-none');
    }, 300);
}

function addAllFavoritesToCart() {
    if (favorites.length === 0) {
        showToast('Your favorites list is empty!');
        return;
    }

    favorites.forEach(item => {
        const existing = cart.find(c => c.title === item.title);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ title: item.title, price: item.price, qty: 1, image: item.image });
        }
    });

    updateCartUI();
    saveCart();
    closeFavoritesModal();
    showToast(`Added all ${favorites.length} favorite items to cart!`);
    openCartDrawer();
}

// Shopping Cart Logic
let cart = [];
try {
    const savedCart = localStorage.getItem('millacoco_cart');
    if (savedCart) cart = JSON.parse(savedCart);
} catch (e) {}

function saveCart() {
    try {
        localStorage.setItem('millacoco_cart', JSON.stringify(cart));
    } catch (e) {}
}

function addToCart(title, price, image = '', event = null) {
    const existing = cart.find(item => item.title === title);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ title, price, qty: 1, image });
    }

    saveCart();

    // Interactive button animation
    if (event && event.currentTarget) {
        const btn = event.currentTarget;
        btn.classList.add('btn-press');
        setTimeout(() => btn.classList.remove('btn-press'), 300);
        animateFlyingDotToCart(event.currentTarget);
    }

    updateCartUI();
    showToast(`Added ${title} to cart!`);
}

// Flying particle animation to cart icon
function animateFlyingDotToCart(sourceElement) {
    const cartBtn = document.getElementById('cart-btn');
    if (!sourceElement || !cartBtn) return;

    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = cartBtn.getBoundingClientRect();

    const particle = document.createElement('div');
    particle.className = 'flying-particle';
    particle.style.width = '14px';
    particle.style.height = '14px';
    particle.style.left = `${sourceRect.left + sourceRect.width / 2 - 7}px`;
    particle.style.top = `${sourceRect.top + sourceRect.height / 2 - 7}px`;
    particle.style.transform = 'translate(0, 0) scale(1)';
    particle.style.opacity = '1';

    document.body.appendChild(particle);

    requestAnimationFrame(() => {
        const deltaX = (targetRect.left + targetRect.width / 2) - (sourceRect.left + sourceRect.width / 2);
        const deltaY = (targetRect.top + targetRect.height / 2) - (sourceRect.top + sourceRect.height / 2);

        particle.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.3)`;
        particle.style.opacity = '0.3';
    });

    setTimeout(() => {
        particle.remove();
        const badge = document.getElementById('cart-counter');
        if (badge) {
            badge.classList.remove('cart-badge-bounce');
            void badge.offsetWidth;
            badge.classList.add('cart-badge-bounce');
        }
    }, 650);
}

function updateCartUI() {
    const counter = document.getElementById('cart-counter');
    const itemsContainer = document.getElementById('cart-items');
    const subtotalElem = document.getElementById('cart-subtotal');

    if (!counter || !itemsContainer || !subtotalElem) return;

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    counter.innerText = totalItems;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p class="text-center text-xs text-sage-700 py-12">Your cart is currently empty.</p>';
        subtotalElem.innerText = '₹0.00';
        return;
    }

    let html = '';
    let subtotal = 0;

    cart.forEach((item, index) => {
        subtotal += item.price * item.qty;
        const imgHtml = item.image 
            ? `<img src="${item.image}" alt="${item.title}" class="w-10 h-10 object-cover rounded-xl border border-white/80 shadow-xs mr-3">`
            : '';
        html += `
            <div class="flex items-center justify-between bg-white/80 p-3.5 rounded-2xl border border-white/90 shadow-sm">
                <div class="flex items-center">
                    ${imgHtml}
                    <div>
                        <h4 class="font-serif font-bold text-xs text-sage-900">${item.title}</h4>
                        <p class="price-tag text-[11px] text-sage-700">₹${item.price}.00 x ${item.qty}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="changeQty(${index}, -1)" class="w-6 h-6 rounded-full bg-sage-100 text-sage-900 text-xs flex items-center justify-center font-bold hover:bg-sage-200 transition">-</button>
                    <span class="text-xs font-bold text-sage-900">${item.qty}</span>
                    <button onclick="changeQty(${index}, 1)" class="w-6 h-6 rounded-full bg-sage-100 text-sage-900 text-xs flex items-center justify-center font-bold hover:bg-sage-200 transition">+</button>
                </div>
            </div>
        `;
    });

    itemsContainer.innerHTML = html;
    subtotalElem.innerText = `₹${subtotal.toFixed(2)}`;
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
}

function checkout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }
    showToast('Redirecting to Millacoco WhatsApp ordering line...');
    
    let msg = "Hello Millacoco, I would like to order:\n";
    cart.forEach(item => {
        msg += `- ${item.title} x ${item.qty}\n`;
    });
    const encoded = encodeURIComponent(msg);
    setTimeout(() => {
        window.open(`https://wa.me/918089757815?text=${encoded}`, '_blank');
    }, 1000);

    cart = [];
    saveCart();
    updateCartUI();
    closeCartDrawer();
}

// Product Filtering
function filterProducts(category) {
    const cards = document.querySelectorAll('.product-card');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => {
        if (btn.dataset.filter === category) {
            btn.classList.remove('bg-white', 'text-sage-800');
            btn.classList.add('bg-sage-800', 'text-white');
        } else {
            btn.classList.remove('bg-sage-800', 'text-white');
            btn.classList.add('bg-white', 'text-sage-800');
        }
    });

    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// Mobile Toggle "View All" vs "Horizontal Scroll"
let isViewAllMobile = false;
function toggleViewAllProducts() {
    const grid = document.getElementById('product-grid');
    const btnText = document.getElementById('view-all-text');
    if (!grid) return;

    isViewAllMobile = !isViewAllMobile;

    if (isViewAllMobile) {
        // Switch to multi-column vertical grid on mobile
        grid.classList.remove('flex', 'overflow-x-auto', 'snap-x', 'snap-mandatory', '-mx-4', 'px-4');
        grid.classList.add('grid', 'grid-cols-2', 'mx-0', 'px-0');
        
        // Remove fixed width shrink-0 on mobile cards
        grid.querySelectorAll('.product-card').forEach(c => {
            c.classList.remove('shrink-0', 'w-[185px]', 'xs:w-[205px]');
            c.classList.add('w-full');
        });

        if (btnText) btnText.textContent = 'Slide View';
    } else {
        // Return to side-scrolling carousel
        grid.classList.remove('grid', 'grid-cols-2', 'mx-0', 'px-0');
        grid.classList.add('flex', 'overflow-x-auto', 'snap-x', 'snap-mandatory', '-mx-4', 'px-4');
        
        grid.querySelectorAll('.product-card').forEach(c => {
            c.classList.remove('w-full');
            c.classList.add('shrink-0', 'w-[185px]', 'xs:w-[205px]');
        });

        if (btnText) btnText.textContent = 'View All';
    }
}

// Dynamic Product Catalog (Syncs live from SQLite Database /mc-desk/api/products)
let productCatalog = [
    { 
        id: 1,
        name: 'Millacoco 1 Ltr Kitchen Pouch', 
        price: 280, 
        image: 'images/product_pouch.webp', 
        tag: 'Spout Pouch', 
        desc: '1 Ltr Easy Pour Kitchen Pouch',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX1',
        platform: 'Amazon',
        category: 'daily'
    },
    { 
        id: 2,
        name: 'Millacoco 1 Ltr Classic Bottle', 
        price: 290, 
        image: 'images/product_bottle.webp', 
        tag: 'Bestseller', 
        desc: '1 Ltr Pure Cold Pressed Bottle',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX2',
        platform: 'Amazon',
        category: 'daily'
    },
    { 
        id: 3,
        name: 'Millacoco 2 Ltr Twin Pack (1L x 2)', 
        price: 570, 
        image: 'images/twin_pack_branded.webp', 
        tag: 'Twin Value', 
        desc: 'Twin Pack 2 Litres',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX3',
        platform: 'Amazon',
        category: 'bulk'
    },
    { 
        id: 4,
        name: 'Millacoco 5 Ltr Household Can', 
        price: 1390, 
        image: 'images/can_5ltr_branded.webp', 
        tag: 'Bulk Supply', 
        desc: '5 Ltr Heavy Can',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX4',
        platform: 'Amazon',
        category: 'bulk'
    },
    { 
        id: 5,
        name: 'Millacoco Virgin Hair & Face Oil', 
        price: 320, 
        image: 'images/virgin_oil.webp', 
        tag: 'Skincare', 
        desc: 'Virgin Hair & Scalp Oil',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX5',
        platform: 'Amazon',
        category: 'daily'
    }
];

// Deter casual right-click save & drag-and-drop on images
document.addEventListener('contextmenu', (e) => {
    if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});
document.addEventListener('dragstart', (e) => {
    if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});

// Asynchronously sync active products and redirect URLs from SQLite API
async function syncProductsFromDatabase() {
    try {
        const res = await fetch('/mc-desk/api/products');
        if (res.ok) {
            const json = await res.json();
            if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
                productCatalog = json.data.map(p => ({
                    id: p.id,
                    slug: p.slug || '',
                    name: p.name,
                    price: parseFloat(p.price),
                    discounted_from: p.discounted_from ? parseFloat(p.discounted_from) : null,
                    image: p.image,
                    tag: p.tag || 'Bestseller',
                    desc: p.description || p.name,
                    externalUrl: p.external_url,
                    platform: p.platform_name || 'Amazon',
                    category: p.category || 'daily'
                }));
                renderDynamicProductGrid();
            }
        }
    } catch (e) {
        // Fallback gracefully to default catalog if offline or on static host
        console.debug('Storefront running with local catalog fallback.');
    }
}

// Dynamically render products into #product-grid so admin changes reflect immediately
function renderDynamicProductGrid() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    let html = '';
    productCatalog.forEach(item => {
        html += `
            <div class="product-card group bg-cardbg rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 text-center border border-white/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between shrink-0 w-[185px] xs:w-[205px] sm:w-auto snap-start" data-category="${item.category}">
                <div class="relative overflow-hidden rounded-xl sm:rounded-2xl mb-2 sm:mb-3 aspect-square bg-white flex items-center justify-center p-0.5 sm:p-1.5">
                    <span class="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 bg-[#611B10] text-[#D4A853] text-[8px] sm:text-[9.5px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-sm uppercase tracking-wider max-w-[calc(100%-38px)] truncate leading-tight">${item.tag}</span>
                    <button onclick="toggleFavorite(event, '${item.name}', ${item.price}, '${item.image}')" class="fav-btn-toggle absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 text-sage-400 hover:text-rose-500 shadow-sm flex items-center justify-center transition-transform hover:scale-105 active:scale-95" title="Add to Favorites" data-title="${item.name}">
                        <i class="fa-regular fa-heart text-[10px] sm:text-xs"></i>
                    </button>
                    <img src="${item.image}" alt="${item.name}" onclick="window.location.href='/product/${encodeURIComponent(item.slug || item.id || '')}'" class="product-card-img img-skeleton-pending w-full h-full object-cover cursor-pointer" onload="this.classList.add('img-skeleton-loaded')" loading="lazy">
                </div>
                <div class="px-0.5 pb-0.5 flex flex-col justify-between flex-1">
                    <div>
                        <h3 class="font-serif font-semibold text-xs sm:text-base text-sage-900 leading-snug"><a href="/product/${encodeURIComponent(item.slug || item.id || '')}" class="hover:text-[#611B10] transition">${item.name}</a></h3>
                        <p class="text-[10px] sm:text-xs text-sage-600 my-0.5 sm:my-1 line-clamp-1">${item.desc}</p>
                        <p class="price-tag text-xs sm:text-sm font-bold text-sage-900 mb-2 sm:mb-2.5 flex items-center justify-center gap-1.5">
                            <span>₹${item.price.toFixed(2)}</span>
                            ${item.discounted_from ? `<span class="line-through text-stone-400 font-normal text-[11px]">₹${Number(item.discounted_from).toFixed(2)}</span>` : ''}
                        </p>
                    </div>
                    <button onclick="redirectToPlatform('${item.externalUrl}')" class="w-full bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white text-[10px] sm:text-xs py-2 sm:py-2.5 rounded-full font-bold transition shadow-sm active:scale-95 flex items-center justify-center gap-1.5">
                        <span>Buy</span>
                        <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                    </button>
                </div>
            </div>
        `;
    });
    grid.innerHTML = html;
}

// Automatically sync from SQLite when DOM loads
document.addEventListener('DOMContentLoaded', syncProductsFromDatabase);

// Asynchronously sync dynamic site settings (contact info, hero text, about copy) from SQLite
async function syncSiteSettingsFromDatabase() {
    try {
        const res = await fetch('/mc-desk/api/settings');
        if (!res.ok) return;
        const json = await res.json();
        if (json.status !== 'success' || !json.data) return;
        const s = json.data;

        // 1. Phone number sync across headers, footers & links
        if (s.contact_phone) {
            document.querySelectorAll('[data-site-phone]').forEach(el => el.innerText = s.contact_phone);
            document.querySelectorAll('a[href^="tel:"]').forEach(a => {
                a.href = 'tel:' + s.contact_phone.replace(/[^0-9+]/g, '');
            });
        }

        // 1b. WhatsApp sync across chat buttons
        if (s.contact_whatsapp) {
            const num = s.contact_whatsapp.replace(/[^0-9]/g, '');
            document.querySelectorAll('a[href*="wa.me/"]').forEach(a => {
                a.href = a.href.replace(/wa\.me\/[0-9]+/, 'wa.me/' + num);
            });
        }

        // 2. Email address sync
        if (s.contact_email) {
            document.querySelectorAll('[data-site-email]').forEach(el => el.innerText = s.contact_email);
            document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
                a.href = 'mailto:' + s.contact_email;
            });
        }

        // 3. Address sync
        if (s.contact_address) {
            document.querySelectorAll('[data-site-address]').forEach(el => {
                if (el.tagName === 'P' && el.querySelector('strong')) {
                    const parts = s.contact_address.split(',').map(p => p.trim());
                    if (parts.length >= 2) {
                        el.innerHTML = `<strong class="text-sage-900">${parts[0]}</strong><br>${parts.slice(1, -1).join(', ')}<br>${parts[parts.length - 1]}, India`;
                    } else {
                        el.innerText = s.contact_address;
                    }
                } else {
                    el.innerText = s.contact_address;
                }
            });
        }

        // 4. Working hours sync
        if (s.contact_working_hours) {
            document.querySelectorAll('[data-site-hours]').forEach(el => el.innerText = s.contact_working_hours);
        }

        // 5. Google Map Embed Sync
        if (s.contact_map_embed) {
            const mapIframe = document.querySelector('iframe[src*="google.com/maps"]');
            if (mapIframe) mapIframe.src = s.contact_map_embed;
        }

        // 6. Homepage Hero Copy Sync
        if (s.home_hero_title) {
            const heroTitle = document.querySelector('[data-site-hero-title]');
            if (heroTitle) heroTitle.innerHTML = s.home_hero_title;
        }
        if (s.home_hero_subtitle) {
            const heroSub = document.querySelector('[data-site-hero-subtitle]');
            if (heroSub) heroSub.innerText = s.home_hero_subtitle;
        }
        if (s.home_hero_badge) {
            const heroBadge = document.querySelector('[data-site-hero-badge]');
            if (heroBadge) heroBadge.innerText = s.home_hero_badge;
        }

        // 7. About Us Copy Sync
        if (s.about_headline) {
            const aboutHead = document.querySelector('[data-site-about-headline]');
            if (aboutHead) aboutHead.innerText = s.about_headline;
        }
        if (s.about_story) {
            const aboutStory = document.querySelector('[data-site-about-story]');
            if (aboutStory) aboutStory.innerText = s.about_story;
        }
        if (s.about_mission) {
            const aboutMission = document.querySelector('[data-site-about-mission]');
            if (aboutMission) aboutMission.innerText = s.about_mission;
        }
        if (s.about_journey_title) {
            const el = document.querySelector('[data-site-about-journey-title]');
            if (el) el.innerText = s.about_journey_title;
        }
        if (s.about_journey_text) {
            const el = document.querySelector('[data-site-about-journey-text]');
            if (el) el.innerText = s.about_journey_text;
        }
        if (s.about_promise_title) {
            const el = document.querySelector('[data-site-about-promise-title]');
            if (el) el.innerText = s.about_promise_title;
        }
        if (s.about_promise_text) {
            const el = document.querySelector('[data-site-about-promise-text]');
            if (el) el.innerText = s.about_promise_text;
        }
        if (s.contact_location_title) {
            const el = document.querySelector('[data-site-contact-location-title]');
            if (el) el.innerText = s.contact_location_title;
        }
    } catch (e) {
        // Fallback quietly to static HTML content
        console.debug('Storefront using static default text content.');
    }
}

// Automatically sync settings on page load
document.addEventListener('DOMContentLoaded', syncSiteSettingsFromDatabase);


// Global helper to redirect to external e-commerce platform & track clicks
function redirectToPlatform(url, productId) {
    if (!url) {
        url = 'https://wa.me/918089757815?text=Hello%20Millacoco,%20I%20would%20like%20to%20order%20pure%20coconut%20oil';
    }

    // If productId wasn't passed directly, attempt to resolve from productCatalog by url
    if (!productId && typeof productCatalog !== 'undefined') {
        const matched = productCatalog.find(p => p.externalUrl === url);
        if (matched) productId = matched.id;
    }

    if (productId) {
        try {
            if (navigator.sendBeacon) {
                navigator.sendBeacon(`/mc-desk/api/products/${productId}/click`);
            } else {
                fetch(`/mc-desk/api/products/${productId}/click`, { method: 'POST', keepalive: true }).catch(() => {});
            }
        } catch (e) {}
    }

    window.open(url, '_blank', 'noopener,noreferrer');
}

// Special Combo Packs Data
const comboPacks = [
    {
        id: 'combo-1',
        name: 'Millacoco Combo Duo Pack',
        badge: 'KITCHEN & WELLNESS DUO',
        subtitle: '1L Classic Cooking Oil + Virgin Hair Oil',
        title: 'Healthy Kitchen.<br><span class="font-handwriting font-normal text-ambergold-300 text-4xl sm:text-5xl">Happy Family.</span>',
        desc: '1 Ltr Classic Cooking Oil + Virgin Scalp & Skincare Oil with complimentary express delivery across India.',
        price: 590,
        oldPrice: 610,
        image: 'images/combo_duo_branded.webp',
        btnLabel: 'ORDER DUO PACK',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX6'
    },
    {
        id: 'combo-2',
        name: 'Millacoco 2L Twin Pack',
        badge: 'HOUSEHOLD TWIN VALUE',
        subtitle: '1L Classic Bottle x 2 Double Savings',
        title: 'Twin Savings.<br><span class="font-handwriting font-normal text-ambergold-300 text-4xl sm:text-5xl">Everyday Pure.</span>',
        desc: 'Two 1 Ltr Classic Cold Pressed Glass Bottles packed together with zero shipping charge and extra freshness seal.',
        price: 570,
        oldPrice: 580,
        image: 'images/twin_pack_branded.webp',
        btnLabel: 'ORDER TWIN PACK',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX3'
    },
    {
        id: 'combo-3',
        name: 'Millacoco 5L Master Culinary Pack',
        badge: 'BULK VALUE MASTER',
        subtitle: '5L Heavy Can + Free 500ml Kitchen Glass Jar',
        title: 'Master Kitchen.<br><span class="font-handwriting font-normal text-ambergold-300 text-4xl sm:text-5xl">Direct Mill Value.</span>',
        desc: '5 Ltr Heavy Duty Household Can with free refill dispenser. Ideal for joint families and authentic festive Malabar cooking.',
        price: 1390,
        oldPrice: 1450,
        image: 'images/can_5ltr_branded.webp',
        btnLabel: 'ORDER 5L PACK',
        externalUrl: 'https://www.amazon.in/dp/B0DXXXXXX4'
    }
];

let currentComboIndex = 0;
let comboCarouselTimer = null;
const COMBO_AUTOPLAY_INTERVAL = 5000;

// Header Search Bar Live Logic
function searchHeaderProducts() {
    const input = document.getElementById('header-search-input');
    const dropdown = document.getElementById('header-search-dropdown');
    const clearBtn = document.getElementById('header-search-clear');
    if (!input || !dropdown) return;

    const query = input.value.trim().toLowerCase();
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', query.length === 0);
    }

    if (!query) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        return;
    }

    const filtered = productCatalog.filter(item => 
        item.name.toLowerCase().includes(query) || 
        item.desc.toLowerCase().includes(query) ||
        item.tag.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        dropdown.innerHTML = '<p class="text-center text-xs text-sage-600 py-3">No matching Millacoco products found.</p>';
        dropdown.classList.remove('hidden');
        return;
    }

    let html = '<div class="text-[10px] uppercase font-bold text-sage-500 tracking-wider px-1 pb-1">Products Found</div>';
    filtered.forEach(item => {
        html += `
            <div class="flex items-center justify-between p-2 hover:bg-white/90 rounded-xl transition duration-200 cursor-pointer group" onclick="redirectToPlatform('${item.externalUrl}'); clearHeaderSearch();">
                <div class="flex items-center space-x-3">
                    <img src="${item.image}" alt="${item.name}" class="w-10 h-10 object-cover rounded-lg border border-sage-200 shadow-xs">
                    <div>
                        <h5 class="text-xs font-semibold text-sage-900 group-hover:text-sage-700 leading-snug">${item.name}</h5>
                        <div class="flex items-center space-x-2 mt-0.5">
                            <span class="text-xs font-bold text-sage-900">₹${item.price}.00</span>
                            <span class="text-[9px] bg-ambergold-100 text-ambergold-600 px-1.5 py-0.2 rounded-full font-semibold">${item.tag}</span>
                        </div>
                    </div>
                </div>
                <button type="button" class="text-[10px] bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white px-2.5 py-1 rounded-full font-semibold shadow-xs transition flex items-center gap-1">
                    <span>Buy</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-[8px]"></i>
                </button>
            </div>
        `;
    });

    dropdown.innerHTML = html;
    dropdown.classList.remove('hidden');
}


// Mobile Header Inline Search Expand / Collapse Logic
function expandMobileSearch() {
    const brandText = document.getElementById('header-brand-text');
    const searchWrapper = document.getElementById('header-search-wrapper');
    const searchBtn = document.getElementById('search-btn');
    const mobileClose = document.getElementById('mobile-search-close');
    const searchInput = document.getElementById('header-search-input');

    if (brandText) {
        brandText.classList.add('hidden', 'opacity-0');
    }
    if (searchBtn) {
        searchBtn.classList.add('hidden');
    }
    if (searchWrapper) {
        searchWrapper.classList.remove('hidden');
        searchWrapper.classList.add('flex-1', 'w-full', 'max-w-[calc(100vw-110px)]');
    }
    if (mobileClose) {
        mobileClose.classList.remove('hidden');
    }
    if (searchInput) {
        setTimeout(() => searchInput.focus(), 50);
    }
}

function collapseMobileSearch() {
    const brandText = document.getElementById('header-brand-text');
    const searchWrapper = document.getElementById('header-search-wrapper');
    const searchBtn = document.getElementById('search-btn');
    const mobileClose = document.getElementById('mobile-search-close');
    const searchInput = document.getElementById('header-search-input');
    const searchDropdown = document.getElementById('header-search-dropdown');

    if (brandText) {
        brandText.classList.remove('hidden', 'opacity-0');
    }
    if (searchBtn) {
        searchBtn.classList.remove('hidden');
    }
    if (searchWrapper) {
        searchWrapper.classList.add('hidden');
        searchWrapper.classList.remove('flex-1', 'w-full', 'max-w-[calc(100vw-110px)]');
    }
    if (mobileClose) {
        mobileClose.classList.add('hidden');
    }
    if (searchInput) {
        searchInput.value = '';
    }
    if (searchDropdown) {
        searchDropdown.classList.add('hidden');
    }
}

function clearHeaderSearch() {
    const input = document.getElementById('header-search-input');
    const dropdown = document.getElementById('header-search-dropdown');
    const clearBtn = document.getElementById('header-search-clear');
    if (input) input.value = '';
    if (dropdown) dropdown.classList.add('hidden');
    if (clearBtn) clearBtn.classList.add('hidden');
    if (window.innerWidth < 640 && typeof collapseMobileSearch === 'function') {
        collapseMobileSearch();
    }
}

// Modal Search Logic (for mobile / icon trigger)
function searchProducts() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    const query = input.value.trim().toLowerCase();
    if (!query) {
        results.innerHTML = '<p class="text-sage-500 italic">Type above to search Millacoco products...</p>';
        return;
    }

    const filtered = productCatalog.filter(item => 
        item.name.toLowerCase().includes(query) || 
        item.desc.toLowerCase().includes(query) ||
        item.tag.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        results.innerHTML = '<p class="text-sage-500 italic">No matching products found.</p>';
        return;
    }

    let html = '';
    filtered.forEach(item => {
        html += `
            <div class="flex items-center justify-between p-2.5 hover:bg-white rounded-xl cursor-pointer transition" onclick="redirectToPlatform('${item.externalUrl}'); document.getElementById('search-modal').classList.add('hidden');">
                <div class="flex items-center space-x-3">
                    <img src="${item.image}" alt="${item.name}" class="w-10 h-10 object-cover rounded-lg border border-sage-200">
                    <div>
                        <span class="block text-xs font-semibold text-sage-900">${item.name}</span>
                        <span class="text-[10px] text-sage-600 font-medium">₹${item.price}.00 • ${item.tag}</span>
                    </div>
                </div>
                <span class="text-xs font-bold text-[#D4A853] bg-[#611B10] hover:bg-[#782315] px-3 py-1 rounded-full flex items-center gap-1">
                    <span>Buy</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                </span>
            </div>
        `;
    });
    results.innerHTML = html;
}

// Toast Notification
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    if (toast && toastMsg) {
        toastMsg.innerText = message;
        toast.classList.remove('translate-y-20', 'opacity-0');
        
        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }
}

// Contact Inquiry to WhatsApp Form Handler
function handleContactInquiry(e) {
    if (e) e.preventDefault();
    const nameEl = document.getElementById('contact-name');
    const phoneEl = document.getElementById('contact-phone');
    const inquiryTypeEl = document.getElementById('contact-inquiry-type');
    const messageEl = document.getElementById('contact-message');

    const name = nameEl ? nameEl.value.trim() : '';
    const phone = phoneEl ? phoneEl.value.trim() : '';
    const inquiryType = inquiryTypeEl ? inquiryTypeEl.value : 'General Inquiry';
    const message = messageEl ? messageEl.value.trim() : '';

    if (!name || !message) {
        showToast('Please provide your name and message.');
        return;
    }

    const waText = `*New Inquiry from Millacoco Website*\n\n` +
                   `*Name:* ${name}\n` +
                   (phone ? `*Phone/WhatsApp:* ${phone}\n` : '') +
                   `*Inquiry Nature:* ${inquiryType}\n` +
                   `*Message:* ${message}\n\n` +
                   `_Sent via millacoco.com Direct Desk_`;

    showToast('Redirecting to Millacoco WhatsApp Desk...');
    const waUrl = `https://wa.me/918089757815?text=${encodeURIComponent(waText)}`;
    window.open(waUrl, '_blank');
    if (e && e.target && typeof e.target.reset === 'function') {
        e.target.reset();
    }
}

// Newsletter Handler
function handleSubscribe(e) {
    e.preventDefault();
    const emailInput = e.target.querySelector('input[type="email"]');
    const subscriberEmail = emailInput ? emailInput.value.trim() : '';

    const adminEmail = 'millacocococonutoil@gmail.com';
    const subject = encodeURIComponent('Newsletter Subscription Request - Millacoco Fresh Oil Updates');
    const body = encodeURIComponent(
        `Hello Millacoco Team,\n\n` +
        `Please subscribe my email address to receive Millacoco copra harvest updates and direct mill discount codes.\n\n` +
        `Subscriber Email: ${subscriberEmail}\n\n` +
        `Thank you!`
    );

    showToast('Opening your email client to send subscription request...');
    window.location.href = `mailto:${adminEmail}?subject=${subject}&body=${body}`;
    e.target.reset();
}

// Event Listeners Initialization
function initApp() {
    // Mobile Drawer Toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Cart Drawer Buttons
    const cartBtn = document.getElementById('cart-btn');
    const closeCart = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');

    if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);
    if (closeCart) closeCart.addEventListener('click', closeCartDrawer);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    // Search Modal (mobile button & close)
    const searchBtn = document.getElementById('search-btn');
    const searchModal = document.getElementById('search-modal');
    const closeSearch = document.getElementById('close-search');

    // Mobile search button expands inline in header across title space
    if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            expandMobileSearch();
        });
    }

    if (closeSearch && searchModal) {
        closeSearch.addEventListener('click', () => {
            searchModal.classList.add('hidden');
            searchModal.classList.remove('flex');
        });
    }

    // Close header search dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const headerSearch = document.getElementById('header-search-input');
        const headerDropdown = document.getElementById('header-search-dropdown');
        if (headerDropdown && headerSearch && !headerSearch.contains(e.target) && !headerDropdown.contains(e.target)) {
            headerDropdown.classList.add('hidden');
        }
    });

    // Process Video Modal Logic
    const videoModalBtn = document.getElementById('video-modal-btn');
    const videoModal = document.getElementById('video-modal');
    const closeVideo = document.getElementById('close-video');

    if (videoModalBtn && videoModal) {
        videoModalBtn.addEventListener('click', () => {
            videoModal.classList.remove('hidden');
            videoModal.classList.add('flex');
        });
    }

    if (closeVideo && videoModal) {
        closeVideo.addEventListener('click', () => {
            videoModal.classList.add('hidden');
            videoModal.classList.remove('flex');
        });
    }

    // Close mobile menu when anchor link is clicked
    if (mobileMenu) {
        mobileMenu.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // Initialize Cart and Favorites UI from storage
    updateCartUI();
    updateFavoritesUI();

    // Apply Letter-by-Letter Blur-In Animation to Hero Text
    initHeroTextBlurAnimation();

    // Hero Background Slideshow with Fade Animation
    initHeroSlideshow();

    // Scroll-reveal animations for sections and cards
    initScrollReveal();

    // Sticky header shrink & glassmorphism on scroll
    initStickyHeaderScroll();

    // 3D Tilt Interaction on product cards
    initCardTilt();

    // Single-row Auto-sliding Testimonials Carousel
    initTestimonialsCarousel();

    // Special Combo Pack Interactive Carousel
    initComboCarousel();

    // Native Smooth Scroll for anchor links (No scroll-hijacking libraries)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#') {
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    const top = targetEl.getBoundingClientRect().top + window.pageYOffset - 70;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            }
        });
    });
}

// Modern Testimonials Slider Logic
let currentTestimonialIndex = 0;
let testimonialAutoTimer = null;
const TESTIMONIAL_AUTOPLAY_INTERVAL = 4200;

function getVisibleTestimonialsCount() {
    if (window.innerWidth >= 1024) return 3; // Desktop
    if (window.innerWidth >= 640) return 2;  // Tablet
    return 1;                                // Mobile
}

function updateTestimonialsSlider() {
    const slider = document.getElementById('testimonials-slider');
    if (!slider) return;

    const cards = slider.children;
    const total = cards.length;
    const visibleCount = getVisibleTestimonialsCount();
    const maxIndex = Math.max(0, total - visibleCount);

    if (currentTestimonialIndex > maxIndex) {
        currentTestimonialIndex = 0;
    } else if (currentTestimonialIndex < 0) {
        currentTestimonialIndex = maxIndex;
    }

    const percentagePerCard = 100 / visibleCount;
    slider.style.transform = `translateX(-${currentTestimonialIndex * percentagePerCard}%)`;
}

function startTestimonialsAutoSlide() {
    if (testimonialAutoTimer) clearInterval(testimonialAutoTimer);
    testimonialAutoTimer = setInterval(() => {
        nextTestimonialSlide(false);
    }, TESTIMONIAL_AUTOPLAY_INTERVAL);
}

function pauseTestimonialsAutoSlide() {
    if (testimonialAutoTimer) {
        clearInterval(testimonialAutoTimer);
        testimonialAutoTimer = null;
    }
}

function nextTestimonialSlide(userTriggered = true) {
    const slider = document.getElementById('testimonials-slider');
    if (!slider) return;
    const total = slider.children.length;
    const visibleCount = getVisibleTestimonialsCount();
    const maxIndex = Math.max(0, total - visibleCount);

    currentTestimonialIndex = currentTestimonialIndex >= maxIndex ? 0 : currentTestimonialIndex + 1;
    updateTestimonialsSlider();

    if (userTriggered) {
        startTestimonialsAutoSlide(); // Reset interval after manual click
    }
}

function prevTestimonialSlide(userTriggered = true) {
    const slider = document.getElementById('testimonials-slider');
    if (!slider) return;
    const total = slider.children.length;
    const visibleCount = getVisibleTestimonialsCount();
    const maxIndex = Math.max(0, total - visibleCount);

    currentTestimonialIndex = currentTestimonialIndex <= 0 ? maxIndex : currentTestimonialIndex - 1;
    updateTestimonialsSlider();

    if (userTriggered) {
        startTestimonialsAutoSlide(); // Reset interval after manual click
    }
}

function initTestimonialsCarousel() {
    const slider = document.getElementById('testimonials-slider');
    const reviewsSection = document.getElementById('reviews');
    if (!slider) return;

    window.addEventListener('resize', updateTestimonialsSlider);
    updateTestimonialsSlider();
    startTestimonialsAutoSlide();

    // Pause auto-sliding on hover
    if (reviewsSection) {
        reviewsSection.addEventListener('mouseenter', pauseTestimonialsAutoSlide);
        reviewsSection.addEventListener('mouseleave', startTestimonialsAutoSlide);
    }

    // Touch swipe support for testimonials on mobile
    let startX = 0;
    slider.addEventListener('touchstart', (e) => {
        pauseTestimonialsAutoSlide();
        startX = e.touches[0].clientX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
        const diffX = e.changedTouches[0].clientX - startX;
        if (Math.abs(diffX) > 40) {
            if (diffX < 0) {
                nextTestimonialSlide(true);
            } else {
                prevTestimonialSlide(true);
            }
        } else {
            startTestimonialsAutoSlide();
        }
    }, { passive: true });
}

// High-performance Smooth Viewport Scroll-Into-View Animations
function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-on-scroll, .reveal-scale, .reveal-fade, .reveal-blur, .scroll-reveal');
    if (!targets.length) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        targets.forEach(el => {
            el.classList.add('is-revealed');
            el.classList.remove('opacity-0', 'translate-y-8');
            el.classList.add('opacity-100', 'translate-y-0');
        });
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                entry.target.classList.remove('opacity-0', 'translate-y-8');
                entry.target.classList.add('opacity-100', 'translate-y-0');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    targets.forEach(el => {
        if (el.classList.contains('scroll-reveal') && !el.classList.contains('reveal-on-scroll')) {
            el.classList.add('opacity-0', 'translate-y-8', 'transition-all', 'duration-700', 'ease-out');
        }
        observer.observe(el);
    });
}

// Sticky Header: Hide on scroll down, show on scroll up with glassmorphism
function initStickyHeaderScroll() {
    const mainHeader = document.getElementById('main-header');
    const headerInner = document.getElementById('header-inner');
    if (!mainHeader || !headerInner) return;

    let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || window.scrollY || 0;
    const scrollThreshold = 8;

    function onScrollUpdate() {
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop || window.scrollY || 0;

        // Apply glassmorphism styling past 40px
        if (currentScrollY > 40) {
            headerInner.classList.add('glass-pill', 'shadow-md', 'border', 'border-white/90');
        } else {
            headerInner.classList.remove('glass-pill', 'shadow-md', 'border', 'border-white/90');
        }

        // Hide when scrolling down, show when scrolling up
        const scrollDelta = currentScrollY - lastScrollY;
        if (Math.abs(scrollDelta) >= scrollThreshold) {
            if (scrollDelta > 0 && currentScrollY > 60) {
                // Scrolling down -> hide header and slide section to top/center
                mainHeader.classList.add('header-hidden');
                document.body.classList.add('header-collapsed');
            } else if (scrollDelta < -12) {
                // Scrolling up -> reveal header and adjust section down
                mainHeader.classList.remove('header-hidden');
                document.body.classList.remove('header-collapsed');
            }
            lastScrollY = currentScrollY;
        }

        if (currentScrollY <= 40) {
            mainHeader.classList.remove('header-hidden');
            document.body.classList.remove('header-collapsed');
        }
    }

    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    onScrollUpdate();
}

// Subtle 3D tilt on card hover
function initCardTilt() {
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            const rotateX = (-y / rect.height) * 6;
            const rotateY = (x / rect.width) * 6;
            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });
}

function initHeroTextBlurAnimation() {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) return;

    // Helper to turn text into wrapped word/letter spans with progressive delay
    let currentDelay = 0.15; // base start delay in seconds
    const step = 0.035;      // delay per character

    function wrapNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent;
            if (!text.trim()) return node; // preserve spacing

            const fragment = document.createDocumentFragment();
            // Split by words while keeping whitespace
            const words = text.split(/(\s+)/);

            words.forEach(word => {
                if (/^\s+$/.test(word)) {
                    fragment.appendChild(document.createTextNode(word));
                } else if (word.length > 0) {
                    const wordSpan = document.createElement('span');
                    wordSpan.className = 'blur-word inline-block';

                    for (const char of word) {
                        const charSpan = document.createElement('span');
                        // Native Tailwind utility classes
                        charSpan.className = 'inline-block opacity-0 animate-blur-in will-change-transform';
                        charSpan.style.animationDelay = `${currentDelay.toFixed(3)}s`;
                        charSpan.textContent = char;
                        currentDelay += step;
                        wordSpan.appendChild(charSpan);
                    }
                    fragment.appendChild(wordSpan);
                }
            });
            return fragment;
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.tagName.toLowerCase() === 'br') return node;
            const clone = node.cloneNode(false);
            Array.from(node.childNodes).forEach(child => {
                clone.appendChild(wrapNode(child));
            });
            return clone;
        }
        return node;
    }

    const fragment = document.createDocumentFragment();
    Array.from(heroTitle.childNodes).forEach(child => {
        fragment.appendChild(wrapNode(child));
    });

    heroTitle.innerHTML = '';
    heroTitle.appendChild(fragment);
}

// Hero Background Slideshow with Fade Animation & Subtle Zoom
let currentHeroSlideIndex = 0;
let heroSlideTimer = null;
const HERO_SLIDE_INTERVAL = 4500; // 4.5 seconds

function setHeroSlide(index) {
    const slides = document.querySelectorAll('.hero-bg-slide');
    const dots = document.querySelectorAll('.hero-slide-dot');
    if (!slides.length) return;

    currentHeroSlideIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        if (i === currentHeroSlideIndex) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });

    dots.forEach((dot, i) => {
        if (i === currentHeroSlideIndex) {
            dot.classList.add('active');
            dot.classList.remove('w-2', 'bg-[#611B10]/30');
            dot.classList.add('w-7', 'bg-[#611B10]');
        } else {
            dot.classList.remove('active');
            dot.classList.remove('w-7', 'bg-[#611B10]');
            dot.classList.add('w-2', 'bg-[#611B10]/30');
        }
    });
}

function nextHeroSlide() {
    setHeroSlide(currentHeroSlideIndex + 1);
}

function startHeroSlideshow() {
    if (heroSlideTimer) clearInterval(heroSlideTimer);
    heroSlideTimer = setInterval(nextHeroSlide, HERO_SLIDE_INTERVAL);
}

function initHeroSlideshow() {
    const slides = document.querySelectorAll('.hero-bg-slide');
    if (!slides.length) return;

    setHeroSlide(0);
    startHeroSlideshow();

    const heroSection = document.getElementById('hero');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', () => {
            if (heroSlideTimer) clearInterval(heroSlideTimer);
        });
        heroSection.addEventListener('mouseleave', () => {
            startHeroSlideshow();
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Smart Hero-Driven Preloader Logic (Disappears as soon as Hero assets are ready)
(function initHeroPreloader() {
    let progress = 15;
    let isCompleted = false;

    function updateProgress(val) {
        const progressBar = document.getElementById('preloader-progress');
        if (progressBar) progressBar.style.width = val + '%';
    }
    updateProgress(progress);

    function completePreloader() {
        if (isCompleted) return;
        isCompleted = true;
        updateProgress(100);

        setTimeout(() => {
            const preloader = document.getElementById('preloader');
            if (preloader) {
                preloader.classList.add('preloader-hidden');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 400);
            }
        }, 80);
    }

    // Critical Hero Images to monitor
    const criticalHeroImages = [
        'images/logo_gold.webp',
        'images/hero_bg.webp',
        'images/product_bottle.webp'
    ];

    let loadedCount = 0;
    const totalToLoad = criticalHeroImages.length;

    criticalHeroImages.forEach(src => {
        const img = new Image();
        img.onload = img.onerror = () => {
            loadedCount++;
            progress = Math.round(20 + (loadedCount / totalToLoad) * 75);
            updateProgress(progress);
            if (loadedCount >= totalToLoad) {
                completePreloader();
            }
        };
        img.src = src;
    });

    // Fallback safety timeout (max 1.2s on slow networks)
    setTimeout(completePreloader, 1200);
})();

// Parallax Floating Bokeh Leaves & Flagship Bottle Controller
(function initParallaxLeaves() {
    const section = document.getElementById('flagship-bottle');
    if (!section) return;

    const leaves = section.querySelectorAll('.parallax-leaf');
    const bottleCard = section.querySelector('.bottle-display-wrapper');
    if (!leaves.length) return;

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHoveringSection = false;
    let ticking = false;

    // Track cursor over window & section
    window.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        
        // Check if cursor is roughly within view distance of the section
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            mouseX = (e.clientX - centerX) / (rect.width / 2);
            mouseY = (e.clientY - centerY) / (rect.height / 2);
            // Clamp between -1.5 and 1.5
            mouseX = Math.max(-1.5, Math.min(1.5, mouseX));
            mouseY = Math.max(-1.5, Math.min(1.5, mouseY));
        }

        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }, { passive: true });

    // Smooth render loop
    function updateParallax() {
        // Damping / interpolation for silky smooth liquid motion
        currentX += (mouseX - currentX) * 0.08;
        currentY += (mouseY - currentY) * 0.08;

        const rect = section.getBoundingClientRect();

        // Animate outer floating leaves based purely on mouse cursor
        leaves.forEach((leaf) => {
            const depth = parseFloat(leaf.getAttribute('data-depth')) || 0.1;
            const baseRot = parseFloat(leaf.getAttribute('data-rot')) || 0;

            const transX = currentX * depth * 80;
            const transY = currentY * depth * 70;
            const extraRot = currentX * depth * 12;

            leaf.style.transform = `translate3d(${transX.toFixed(2)}px, ${transY.toFixed(2)}px, 0) rotate(${(baseRot + extraRot).toFixed(1)}deg)`;
        });

        // Subtle 3D bottle perspective tilt
        if (bottleCard) {
            const tiltX = -currentY * 5;
            const tiltY = currentX * 6;
            bottleCard.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        }

        // Keep animating while difference is noticeable
        if (Math.abs(mouseX - currentX) > 0.002 || Math.abs(mouseY - currentY) > 0.002) {
            requestAnimationFrame(updateParallax);
        } else {
            ticking = false;
        }
    }

    // Scroll listener for dynamic scroll parallax
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }, { passive: true });

    // Trigger initial frame
    requestAnimationFrame(updateParallax);
})();

// Parallax Controller for About Page Botanical Typography Full-Width Viewport (#parallax-millacoco)
(function initMillacocoTypographyParallax() {
    const section = document.getElementById('parallax-millacoco');
    if (!section) return;

    const layerImg = section.querySelector('.parallax-layer-image');
    const layerBg = section.querySelector('.parallax-layer-bg');
    let ticking = false;
    let mouseX = 0, mouseY = 0;
    let currentX = 0, currentY = 0;

    window.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            mouseX = (e.clientX - centerX) / (rect.width / 2);
            mouseY = (e.clientY - centerY) / (rect.height / 2);
            mouseX = Math.max(-1, Math.min(1, mouseX));
            mouseY = Math.max(-1, Math.min(1, mouseY));
        }
        requestUpdate();
    }, { passive: true });

    function update() {
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (!inView) {
            ticking = false;
            return;
        }

        currentX += (mouseX - currentX) * 0.08;
        currentY += (mouseY - currentY) * 0.08;

        // Scroll progress through viewport (-1 to 1)
        const scrollProgress = ((window.innerHeight / 2) - (rect.top + rect.height / 2)) / (window.innerHeight);
        
        if (layerImg) {
            const scrollOffsetY = scrollProgress * 32;
            const tiltX = -currentY * 2.5;
            const tiltY = currentX * 3;
            layerImg.style.transform = `perspective(1000px) translateY(${scrollOffsetY.toFixed(1)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        }

        if (layerBg) {
            const bgOffsetY = -scrollProgress * 15;
            layerBg.style.transform = `translateY(${bgOffsetY.toFixed(1)}px)`;
        }

        if (Math.abs(mouseX - currentX) > 0.002 || Math.abs(mouseY - currentY) > 0.002) {
            requestAnimationFrame(update);
        } else {
            ticking = false;
        }
    }

    function requestUpdate() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    requestUpdate();
})();

// ==========================================
// FLAGSHIP PRODUCT SCROLL SCRUB CONTROLLER
// ==========================================
const scrubSlides = [
    {
        name: 'Cold Pressed Coconut Oil Heritage Bottle (1L)',
        script: 'The Signature Flagship',
        title: 'Cold Pressed<br><span class="font-bold text-[#611B10]">Coconut Oil</span>',
        subtitle: 'Maximum purity in every drop',
        desc: 'Single-press cold expeller milled from sun-dried Kuttiyadi copra at Kozhikode. Pure aroma, zero chemicals, and natural coastal goodness.',
        priceDisplay: '₹340.00',
        rawPrice: 340,
        image: 'images/flagship_bottle_cutout.webp'
    },
    {
        name: 'Easy-Pour Kitchen Spout Pouch (1L)',
        script: 'Kitchen Smart Pouch',
        title: 'Easy-Pour Spout<br><span class="font-bold text-[#611B10]">Refill Pouch</span>',
        subtitle: '100% Pure Kozhikode Milling',
        desc: 'Durable leak-proof spout pouch crafted for daily culinary use. Retains authentic wood-pressed freshness, zero spillage, and eco-smart packaging.',
        priceDisplay: '₹280.00',
        rawPrice: 280,
        image: 'images/product_pouch_cutout.webp'
    },
    {
        name: 'Classic Pure Coconut Oil Bottle (1L)',
        script: 'Pure Malabar Classic',
        title: 'Classic Pure<br><span class="font-bold text-[#611B10]">Coconut Oil</span>',
        subtitle: 'Traditional wood expeller cold pressed',
        desc: 'Everyday traditional cold-pressed oil in an ergonomic family bottle with stay-fresh seal. Unrefined, unbleached, and naturally packed with lauric acid.',
        priceDisplay: '₹290.00',
        rawPrice: 290,
        image: 'images/product_bottle_cutout.webp'
    }
];

let currentScrubIndex = 0;
let isScrubTransitioning = false;

function setScrubSlide(targetIndex, updateScroll = false) {
    if (targetIndex < 0 || targetIndex >= scrubSlides.length) return;
    if (targetIndex === currentScrubIndex && !updateScroll) return;

    currentScrubIndex = targetIndex;
    const data = scrubSlides[targetIndex];

    // 1. Update Tab Pills
    const tabs = document.querySelectorAll('.scrub-tab');
    tabs.forEach((tab, idx) => {
        if (idx === targetIndex) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // 2. Transition Images (Cross-fade & Scale via .active class)
    for (let i = 0; i < scrubSlides.length; i++) {
        const img = document.getElementById(`scrub-img-${i}`);
        if (!img) continue;

        if (i === targetIndex) {
            img.classList.add('active');
        } else {
            img.classList.remove('active');
        }
    }

    // 3. Subtle Text Cross-fade
    const scriptEl = document.getElementById('scrub-script');
    const titleEl = document.getElementById('scrub-title');
    const subtitleEl = document.getElementById('scrub-subtitle');
    const descEl = document.getElementById('scrub-desc');
    const priceEl = document.getElementById('scrub-price');

    const textEls = [scriptEl, titleEl, subtitleEl, descEl, priceEl].filter(Boolean);
    
    textEls.forEach(el => {
        el.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
        el.style.opacity = '0';
        el.style.transform = 'translateY(4px)';
    });

    setTimeout(() => {
        if (scriptEl) scriptEl.innerHTML = data.script;
        if (titleEl) titleEl.innerHTML = `<span>${data.title}</span>`;
        if (subtitleEl) subtitleEl.innerHTML = data.subtitle;
        if (descEl) descEl.innerHTML = data.desc;
        if (priceEl) priceEl.innerText = data.priceDisplay;

        textEls.forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        });
    }, 180);
}

// Click Handler for Scrub Tabs
window.scrubToSlide = function(targetIndex) {
    setScrubSlide(targetIndex);
    const section = document.getElementById('flagship-bottle');
    if (section) {
        const rect = section.getBoundingClientRect();
        const currentScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
        const sectionTop = currentScrollY + rect.top;
        const totalDist = section.offsetHeight - window.innerHeight;

        if (totalDist > 0) {
            const ratios = [0.05, 0.45, 0.85];
            const targetY = sectionTop - 60 + (totalDist * ratios[targetIndex]);
            window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        }
    }
};

// Order Button Handler for Flagship Showcase
window.orderCurrentScrubProduct = function(event) {
    if (event) event.preventDefault();
    const product = scrubSlides[currentScrubIndex];
    if (product) {
        if (product.externalUrl) {
            redirectToPlatform(product.externalUrl);
            return;
        }
        const target = productCatalog.find(p => p.name.includes(product.name) || product.name.includes(p.name));
        const url = target ? target.externalUrl : 'https://www.amazon.in';
        redirectToPlatform(url);
    }
};

// Interactive click on bottle display to advance slide
document.addEventListener('DOMContentLoaded', () => {
    const displayWrapper = document.querySelector('.bottle-display-wrapper');
    if (displayWrapper) {
        displayWrapper.addEventListener('click', () => {
            const nextIndex = (currentScrubIndex + 1) % scrubSlides.length;
            window.scrubToSlide(nextIndex);
        });
    }
});

// Scroll Scrub Listener (Runs on DOMContentLoaded)
document.addEventListener('DOMContentLoaded', function initFlagshipScrollScrub() {
    const section = document.getElementById('flagship-bottle');
    if (!section) return;

    let scrubTicking = false;

    function evaluateScrollScrub() {
        const rect = section.getBoundingClientRect();
        const stage = section.querySelector('.sticky-showcase-stage');
        const stageHeight = stage ? stage.offsetHeight : 540;
        const stickyTop = Math.max(30, (window.innerHeight - stageHeight) / 2);
        const totalDist = section.offsetHeight - window.innerHeight;

        if (totalDist <= 0) return;

        // How much of the track has scrolled past the sticky anchor
        const scrolledInside = stickyTop - rect.top;
        const progress = Math.max(0, Math.min(1, scrolledInside / totalDist));

        // 3 steps with comfortable scroll dwell windows:
        // 0% - 33%: Heritage Bottle (Slide 0)
        // 33% - 66%: Kitchen Spout Pouch (Slide 1)
        // 66% - 100%: Classic Pure Bottle (Slide 2)
        let targetIndex = 0;
        if (progress >= 0.65) {
            targetIndex = 2;
        } else if (progress >= 0.32) {
            targetIndex = 1;
        } else {
            targetIndex = 0;
        }

        if (targetIndex !== currentScrubIndex) {
            setScrubSlide(targetIndex);
        }
    }

    window.addEventListener('scroll', () => {
        if (!scrubTicking) {
            window.requestAnimationFrame(() => {
                evaluateScrollScrub();
                scrubTicking = false;
            });
            scrubTicking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', evaluateScrollScrub);
    setTimeout(evaluateScrollScrub, 100);
});

// ==========================================
// VISION PRO 3D COVER FLOW COMBO CAROUSEL LOGIC
// ==========================================
function renderComboCarousel() {
    const cardsContainer = document.getElementById('combo-coverflow-cards');
    const dotsContainer = document.getElementById('combo-carousel-dots');
    if (!cardsContainer) return;

    // Render 3D Cover Flow Glass Cards
    cardsContainer.innerHTML = comboPacks.map((item, idx) => {
        const isFav = favorites.some(f => f.title === item.name);
        return `
            <div id="coverflow-card-${idx}" 
                 onclick="handleComboCardClick(${idx})" 
                 class="coverflow-card p-4 sm:p-5 text-center select-none shadow-2xl transition-all"
                 data-index="${idx}">
                
                <!-- Heart Favorite Pill -->
                <button onclick="toggleFavorite(event, '${item.name.replace(/'/g, "\\'")}', ${item.price}, '${item.image}')" 
                        class="fav-btn-toggle absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/95 text-stone-600 hover:text-rose-500 shadow-md flex items-center justify-center transition-transform hover:scale-110 active:scale-90" 
                        title="Add to Favorites" 
                        data-title="${item.name}">
                    <i class="${isFav ? 'fa-solid fa-heart text-rose-500' : 'fa-regular fa-heart'} text-xs"></i>
                </button>

                <!-- Product Photo Frame -->
                <div class="aspect-square w-full rounded-2xl overflow-hidden mb-3.5 border border-white/20 bg-stone-900/60 shadow-inner">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover pointer-events-none transition-transform duration-700 hover:scale-105">
                </div>

                <!-- Product Details -->
                <span class="inline-block text-[9px] uppercase tracking-wider font-extrabold text-[#D4A853] bg-white/10 px-2.5 py-0.5 rounded-full mb-1.5 border border-white/15">
                    ${item.badge}
                </span>
                <h4 class="font-serif font-bold text-sm sm:text-base text-white truncate drop-shadow-sm">${item.name}</h4>
                <p class="text-[11px] sm:text-xs text-stone-300 mt-0.5 line-clamp-1">${item.subtitle}</p>

                <!-- Pricing Row -->
                <div class="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
                    <div>
                        <span class="price-tag line-through text-stone-400 text-xs">₹${item.oldPrice}.00</span>
                        <span class="price-tag text-[#D4A853] font-extrabold text-sm sm:text-base tracking-tight ml-1">₹${item.price}.00</span>
                    </div>
                    <button type="button" onclick="event.stopPropagation(); redirectToPlatform('${item.externalUrl}')" class="inline-flex items-center gap-1 bg-[#D4A853] hover:bg-[#e0b764] text-[#3D140C] font-bold text-[10px] px-2.5 py-1 rounded-full shadow transition-all hover:scale-105 active:scale-95" title="Order Now">
                        <span>Buy</span>
                        <i class="fa-solid fa-arrow-up-right-from-square text-[8px]"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Render navigation dots
    if (dotsContainer) {
        dotsContainer.innerHTML = comboPacks.map((_, idx) => `
            <button onclick="goToComboSlide(${idx})" 
                    class="combo-dot h-2 rounded-full transition-all duration-300 ${idx === currentComboIndex ? 'w-6 bg-[#D4A853]' : 'w-2 bg-white/30 hover:bg-white/60'}" 
                    aria-label="Slide ${idx + 1}">
            </button>
        `).join('');
    }

    updateComboDisplay(currentComboIndex);
}

function updateComboDisplay(index) {
    currentComboIndex = (index + comboPacks.length) % comboPacks.length;
    const item = comboPacks[currentComboIndex];
    const total = comboPacks.length;

    // Apply Vision Pro 3D coverflow states: center, prev, next
    comboPacks.forEach((_, idx) => {
        const cardEl = document.getElementById(`coverflow-card-${idx}`);
        if (!cardEl) return;

        cardEl.classList.remove('is-active', 'is-prev', 'is-next');

        // Distance from current in a loop
        let diff = (idx - currentComboIndex) % total;
        if (diff < -Math.floor(total / 2)) diff += total;
        if (diff > Math.floor(total / 2)) diff -= total;

        if (diff === 0) {
            cardEl.classList.add('is-active');
        } else if (diff === -1 || (total === 2 && diff < 0)) {
            cardEl.classList.add('is-prev');
        } else if (diff === 1 || (total === 2 && diff > 0)) {
            cardEl.classList.add('is-next');
        } else {
            // Further items hide smoothly behind
            cardEl.classList.add(diff < 0 ? 'is-prev' : 'is-next');
        }
    });

    // Left copy updates with gentle fade
    const titleEl = document.getElementById('combo-title');
    const descEl = document.getElementById('combo-desc');
    const labelEl = document.getElementById('combo-btn-label');
    const priceEl = document.getElementById('combo-btn-price');
    const counterEl = document.getElementById('combo-carousel-counter');

    if (titleEl) {
        titleEl.style.opacity = '0';
        setTimeout(() => {
            titleEl.innerHTML = item.title;
            titleEl.style.opacity = '1';
        }, 150);
    }

    if (descEl) {
        descEl.style.opacity = '0';
        setTimeout(() => {
            descEl.innerHTML = item.desc;
            descEl.style.opacity = '1';
        }, 150);
    }

    if (labelEl) labelEl.textContent = item.btnLabel;
    if (priceEl) priceEl.textContent = `₹${item.price}.00`;
    if (counterEl) {
        const curPad = String(currentComboIndex + 1).padStart(2, '0');
        const totPad = String(comboPacks.length).padStart(2, '0');
        counterEl.textContent = `${curPad} / ${totPad}`;
    }

    // Update dot styles
    const dots = document.querySelectorAll('.combo-dot');
    dots.forEach((dot, idx) => {
        if (idx === currentComboIndex) {
            dot.className = 'combo-dot h-2 rounded-full transition-all duration-300 w-6 bg-[#D4A853]';
        } else {
            dot.className = 'combo-dot h-2 rounded-full transition-all duration-300 w-2 bg-white/30 hover:bg-white/60';
        }
    });

    // Sync favorite heart icons on slide
    updateFavoritesUI();
}

function nextComboSlide() {
    updateComboDisplay(currentComboIndex + 1);
    restartComboAutoplay();
}

function prevComboSlide() {
    updateComboDisplay(currentComboIndex - 1);
    restartComboAutoplay();
}

function goToComboSlide(idx) {
    updateComboDisplay(idx);
    restartComboAutoplay();
}

function handleComboCardClick(idx) {
    // Each card body click redirects directly to buy/order URL for that combo pack
    const item = comboPacks[idx];
    if (item) {
        redirectToPlatform(item.externalUrl || 'https://www.amazon.in');
    }
}

function orderCurrentCombo(event) {
    if (event) event.preventDefault();
    const item = comboPacks[currentComboIndex];
    if (item) {
        redirectToPlatform(item.externalUrl || 'https://www.amazon.in');
    }
}

function pauseComboCarousel() {
    if (comboCarouselTimer) {
        clearInterval(comboCarouselTimer);
        comboCarouselTimer = null;
    }
}

function resumeComboCarousel() {
    pauseComboCarousel();
    comboCarouselTimer = setInterval(() => {
        updateComboDisplay(currentComboIndex + 1);
    }, COMBO_AUTOPLAY_INTERVAL);
}

function restartComboAutoplay() {
    resumeComboCarousel();
}

function initComboCarousel() {
    const section = document.getElementById('bestsellers');
    if (!section) return;

    renderComboCarousel();
    resumeComboCarousel();

    // Touch Swipe Support for silky smooth mobile & tablet gestures
    const stage = document.getElementById('combo-coverflow-stage');
    if (stage) {
        let touchStartX = 0;
        let touchEndX = 0;
        const SWIPE_THRESHOLD = 40;

        stage.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            pauseComboCarousel();
        }, { passive: true });

        stage.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchEndX - touchStartX;
            if (Math.abs(diff) > SWIPE_THRESHOLD) {
                if (diff < 0) {
                    nextComboSlide();
                } else {
                    prevComboSlide();
                }
            } else {
                resumeComboCarousel();
            }
        }, { passive: true });
    }
}

// Dedicated Products Page (products.html) Filtering, Search & Sorting Logic

// -----------------------------------------------------------------------------
// Products Page: Batch by Batch Infinite Scroll without Page Refresh
// -----------------------------------------------------------------------------
let catalogBatchState = {
    allProducts: [],
    currentCategory: 'all',
    searchQuery: '',
    sortCriteria: 'featured',
    pageSize: 4, // Loads products batch by batch (4 items per batch)
    renderedCount: 0,
    isLoading: false,
    observer: null
};

function renderCatalogProductCard(item) {
    const card = document.createElement('div');
    card.className = 'catalog-card product-card group bg-white/95 rounded-2xl sm:rounded-3xl p-1.5 sm:p-2.5 border border-stone-200/70 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between animate-fade-in';
    card.setAttribute('data-category', item.category || 'cooking');
    card.setAttribute('data-price', item.price || 0);
    card.setAttribute('data-rating', item.rating || 5.0);
    card.setAttribute('data-title', item.name);
    card.setAttribute('data-desc', item.desc || '');

    const tagBadge = item.tag ? `
        <span class="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 bg-[#611B10] text-[#D4A853] text-[8px] sm:text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full z-10 shadow-sm max-w-[calc(100%-38px)] truncate leading-tight">
            ${item.tag}
        </span>` : '';

    card.innerHTML = `
        <div>
            <div class="relative w-full aspect-square bg-white rounded-xl sm:rounded-2xl overflow-hidden mb-1.5 sm:mb-2 flex items-center justify-center p-0 border border-stone-100">
                ${tagBadge}
                <button onclick="toggleFavorite(event, '${item.name.replace(/'/g, "\'")}', ${item.price}, '${item.image}')" class="fav-btn-toggle absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-sage-700 shadow-sm flex items-center justify-center transition hover:scale-105 active:scale-90 z-10" data-title="${item.name}" title="Save Favorite">
                    <i class="fa-regular fa-heart text-[10px] sm:text-xs text-sage-400 group-hover:text-rose-500"></i>
                </button>
                <img src="${item.image}" alt="${item.name}" onclick="window.location.href='/product/${encodeURIComponent(item.slug || item.id || '')}'" class="product-card-img img-skeleton-pending w-full h-full object-cover cursor-pointer" onload="this.classList.add('img-skeleton-loaded')" loading="lazy">
            </div>
            <div class="px-0.5">
                <div class="flex items-center space-x-1 text-[#D4A853] text-[10px] mb-1">
                    <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                    <span class="text-sage-500 text-[10px] ml-1">(${item.rating || '5.0'})</span>
                </div>
                <h3 class="font-serif font-bold text-xs sm:text-base text-sage-900 leading-snug"><a href="/product/${encodeURIComponent(item.slug || item.id || '')}" class="hover:text-[#611B10] transition">${item.name}</a></h3>
                <p class="text-[10px] sm:text-xs text-sage-600 my-1 line-clamp-2">${item.desc || ''}</p>
                <p class="price-tag text-xs sm:text-sm font-bold text-[#611B10] mb-2.5 sm:mb-3 flex items-center gap-1.5">
                    <span>₹${Number(item.price).toFixed(2)}</span>
                    ${item.discounted_from ? `<span class="line-through text-stone-400 font-normal text-[11px]">₹${Number(item.discounted_from).toFixed(2)}</span>` : ''}
                </p>
            </div>
        </div>
        <button onclick="redirectToPlatform('${item.externalUrl || ('https://wa.me/918089757815?text=' + encodeURIComponent('Hello Millacoco, I would like to order ' + item.name))}')" class="w-full bg-[#611B10] hover:bg-[#782315] text-[#D4A853] hover:text-white text-[10px] sm:text-xs py-2 sm:py-2.5 rounded-full font-bold transition shadow-sm active:scale-95 flex items-center justify-center gap-1.5">
            <span>Buy</span>
            <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
        </button>
    `;
    return card;
}

function harvestCatalogProducts() {
    if (catalogBatchState.allProducts.length > 0) return;
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const existingCards = Array.from(grid.querySelectorAll('.catalog-card'));
    if (existingCards.length > 0) {
        catalogBatchState.allProducts = existingCards.map(card => {
            const buyBtn = card.querySelector('button[onclick*="redirectToPlatform"]');
            let externalUrl = '';
            if (buyBtn) {
                const match = buyBtn.getAttribute('onclick').match(/redirectToPlatform\(['"]([^'"]+)['"]\)/);
                if (match) externalUrl = match[1];
            }
            return {
                name: card.getAttribute('data-title') || '',
                desc: card.getAttribute('data-desc') || '',
                category: (card.getAttribute('data-category') || 'cooking').toLowerCase(),
                price: parseFloat(card.getAttribute('data-price')) || 290,
                rating: card.getAttribute('data-rating') || '5.0',
                tag: card.querySelector('span.absolute')?.textContent.trim() || '',
                image: card.querySelector('img')?.getAttribute('src') || 'images/product_bottle.webp',
                externalUrl: externalUrl
            };
        });
    }
}

function getFilteredSortedCatalog() {
    harvestCatalogProducts();
    let list = [...catalogBatchState.allProducts];

    // Filter by Category
    if (catalogBatchState.currentCategory !== 'all') {
        list = list.filter(item => (item.category || '').toLowerCase() === catalogBatchState.currentCategory.toLowerCase());
    }

    // Filter by Search Query
    if (catalogBatchState.searchQuery) {
        const q = catalogBatchState.searchQuery;
        list = list.filter(item => 
            (item.name || '').toLowerCase().includes(q) ||
            (item.desc || '').toLowerCase().includes(q) ||
            (item.tag || '').toLowerCase().includes(q)
        );
    }

    // Sort
    const crit = catalogBatchState.sortCriteria;
    if (crit === 'price-low') {
        list.sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0));
    } else if (crit === 'price-high') {
        list.sort((a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0));
    } else if (crit === 'rating') {
        list.sort((a, b) => (parseFloat(b.rating) || 5) - (parseFloat(a.rating) || 5));
    }

    return list;
}

function loadNextProductBatch() {
    if (catalogBatchState.isLoading) return;
    const grid = document.getElementById('catalog-grid');
    const loadingIndicator = document.getElementById('catalog-loading-indicator');
    const endIndicator = document.getElementById('catalog-end-indicator');
    const emptyMsg = document.getElementById('catalog-empty-msg');
    if (!grid) return;

    const filteredList = getFilteredSortedCatalog();

    if (filteredList.length === 0) {
        if (emptyMsg) {
            emptyMsg.classList.remove('hidden');
            emptyMsg.classList.add('flex');
        }
        if (grid) grid.classList.add('hidden');
        const sentinel = document.getElementById('catalog-infinite-sentinel');
        if (sentinel) sentinel.classList.add('hidden');
        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (endIndicator) endIndicator.classList.add('hidden');
        return;
    } else {
        if (emptyMsg) {
            emptyMsg.classList.add('hidden');
            emptyMsg.classList.remove('flex');
        }
        if (grid) grid.classList.remove('hidden');
        const sentinel = document.getElementById('catalog-infinite-sentinel');
        if (sentinel) sentinel.classList.remove('hidden');
    }

    if (catalogBatchState.renderedCount >= filteredList.length) {
        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (endIndicator && filteredList.length > catalogBatchState.pageSize) endIndicator.classList.remove('hidden');
        return;
    }

    catalogBatchState.isLoading = true;
    if (loadingIndicator) loadingIndicator.classList.remove('hidden');

    // Simulate smooth batch streaming (delay 250ms for realistic zero-jump transition)
    setTimeout(() => {
        const nextBatch = filteredList.slice(
            catalogBatchState.renderedCount,
            catalogBatchState.renderedCount + catalogBatchState.pageSize
        );

        nextBatch.forEach(item => {
            const cardEl = renderCatalogProductCard(item);
            grid.appendChild(cardEl);
        });

        catalogBatchState.renderedCount += nextBatch.length;
        catalogBatchState.isLoading = false;

        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (catalogBatchState.renderedCount >= filteredList.length) {
            if (endIndicator && filteredList.length > catalogBatchState.pageSize) {
                endIndicator.classList.remove('hidden');
            }
        }
    }, 250);
}

function resetAndRenderCatalog() {
    harvestCatalogProducts();
    const grid = document.getElementById('catalog-grid');
    const endIndicator = document.getElementById('catalog-end-indicator');
    if (!grid) return;

    grid.innerHTML = '';
    catalogBatchState.renderedCount = 0;
    if (endIndicator) endIndicator.classList.add('hidden');

    loadNextProductBatch();
}

async function initCatalogInfiniteScroll() {
    const grid = document.getElementById('catalog-grid');
    const sentinel = document.getElementById('catalog-infinite-sentinel');
    if (!grid || !sentinel) return;

    harvestCatalogProducts();

    // Load live products from the Slim 4 API when no static cards are present
    if (catalogBatchState.allProducts.length === 0) {
        try {
            const res = await fetch('/mc-desk/api/products');
            const json = await res.json();
            if (json.status === 'success' && Array.isArray(json.data)) {
                catalogBatchState.allProducts = json.data.map(p => ({
                    id: p.id,
                    slug: p.slug || '',
                    name: p.name || '',
                    desc: p.description || p.name || '',
                    category: (p.category || 'cooking').toLowerCase(),
                    price: parseFloat(p.price) || 0,
                    rating: '5.0',
                    tag: p.tag || '',
                    image: p.image || 'images/product_bottle.webp',
                    externalUrl: p.external_url || ''
                }));
                loadNextProductBatch();
            }
        } catch (err) {
            console.error('Failed to load catalog products:', err);
        }
    }

    // IntersectionObserver to auto-load next batch when user scrolls near the bottom
    if ('IntersectionObserver' in window && !catalogBatchState.observer) {
        catalogBatchState.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !catalogBatchState.isLoading) {
                    loadNextProductBatch();
                }
            });
        }, {
            root: null,
            rootMargin: '200px 0px',
            threshold: 0.1
        });

        catalogBatchState.observer.observe(sentinel);
    }
}

function filterCatalog(category, clickedBtn) {
    catalogBatchState.currentCategory = category;
    const buttons = document.querySelectorAll('.catalog-filter-btn');
    if (clickedBtn) {
        buttons.forEach(btn => {
            btn.classList.remove('bg-[#611B10]', 'text-[#D4A853]', 'shadow-sm');
            btn.classList.add('bg-white', 'text-sage-800');
        });
        clickedBtn.classList.remove('bg-white', 'text-sage-800');
        clickedBtn.classList.add('bg-[#611B10]', 'text-[#D4A853]', 'shadow-sm');
    }
    resetAndRenderCatalog();
}

function sortCatalog(criteria) {
    catalogBatchState.sortCriteria = criteria;
    resetAndRenderCatalog();
}

let catalogSearchTimer = null;

function searchCatalogProducts(query) {
    const q = (query || '').trim();
    const clearBtn = document.getElementById('catalog-search-clear');
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', q.length === 0);
    }
    catalogBatchState.searchQuery = q.toLowerCase();

    if (catalogSearchTimer) clearTimeout(catalogSearchTimer);
    catalogSearchTimer = setTimeout(async () => {
        try {
            const url = q ? `/mc-desk/api/products?q=${encodeURIComponent(q)}` : '/mc-desk/api/products';
            const res = await fetch(url);
            const json = await res.json();
            if (json.status === 'success' && Array.isArray(json.data)) {
                catalogBatchState.allProducts = json.data.map(p => ({
                    id: p.id,
                    slug: p.slug || '',
                    name: p.name || '',
                    desc: p.description || p.name || '',
                    category: (p.category || 'cooking').toLowerCase(),
                    price: parseFloat(p.price) || 0,
                    rating: '5.0',
                    tag: p.tag || '',
                    image: p.image || 'images/product_bottle.webp',
                    externalUrl: p.external_url || ''
                }));
                resetAndRenderCatalog();
            }
        } catch (err) {
            console.error('Server search failed:', err);
        }
    }, 200);
}

function toggleCatalogFilters() {
    const drawer = document.getElementById('catalog-filters-drawer');
    const toggleBtn = document.getElementById('catalog-filter-toggle-btn');
    if (!drawer) return;

    const isCollapsed = drawer.classList.contains('max-h-0');
    if (isCollapsed) {
        drawer.classList.remove('max-h-0', 'opacity-0', 'pointer-events-none', 'pt-0');
        drawer.classList.add('max-h-48', 'opacity-100', 'pt-1');
        if (toggleBtn) {
            toggleBtn.classList.remove('bg-white', 'text-sage-800');
            toggleBtn.classList.add('bg-[#611B10]', 'text-[#D4A853]');
        }
    } else {
        drawer.classList.remove('max-h-48', 'opacity-100', 'pt-1');
        drawer.classList.add('max-h-0', 'opacity-0', 'pointer-events-none', 'pt-0');
        if (toggleBtn) {
            toggleBtn.classList.remove('bg-[#611B10]', 'text-[#D4A853]');
            toggleBtn.classList.add('bg-white', 'text-sage-800');
        }
    }
}

function clearCatalogSearch() {
    const input = document.getElementById('catalog-search-input');
    if (input) {
        input.value = '';
    }
    searchCatalogProducts('');
}

// Policy Modals (Shipping & Terms)
function openPolicyModal(type) {
    const modal = document.getElementById(`${type}-modal`);
    const content = document.getElementById(`${type}-modal-content`);
    if (!modal || !content) return;

    modal.classList.remove('invisible', 'opacity-0', 'pointer-events-none');
    setTimeout(() => {
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    }, 10);
}

function closePolicyModal(type) {
    const modal = document.getElementById(`${type}-modal`);
    const content = document.getElementById(`${type}-modal-content`);
    if (!modal || !content) return;

    content.classList.remove('scale-100');
    content.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('invisible', 'opacity-0', 'pointer-events-none');
    }, 200);
}

// Global Escape Key Listener for Modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closePolicyModal('shipping');
        closePolicyModal('terms');
        if (typeof closeCartDrawer === 'function') closeCartDrawer();
        if (typeof closeFavoritesModal === 'function') closeFavoritesModal();
    }
});




// Uncompromising Purity Section: Smooth Header Fade-Up & Sequential Blur-In Items
function initPuritySectionAnimation() {
    const section = document.getElementById('brand-qualities');
    if (!section) return;

    const header = section.querySelector('.purity-header-reveal');
    const cards = section.querySelectorAll('.purity-card-blur');

    if (!('IntersectionObserver' in window)) {
        if (header) header.classList.add('is-visible');
        cards.forEach(c => c.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 1. Smoothly fade up header text
                if (header) {
                    header.classList.add('is-visible');
                }

                // 2. Sequential blur-in animation for each quality card item
                cards.forEach((card, index) => {
                    setTimeout(() => {
                        card.classList.add('is-visible');
                    }, 250 + (index * 130)); // 130ms stagger between each item
                });

                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    observer.observe(section);
}

document.addEventListener('DOMContentLoaded', initPuritySectionAnimation);

// Asynchronously sync dynamic Combo Packs from SQLite API
async function syncCombosFromDatabase() {
    try {
        const res = await fetch('/mc-desk/api/combos');
        if (!res.ok) return;
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
            comboPacks.length = 0;
            json.data.forEach(item => comboPacks.push(item));
            if (typeof initComboCarousel === 'function') {
                initComboCarousel();
            }
        }
    } catch (e) {
        console.debug('Combos running with local fallback');
    }
}

// Asynchronously sync dynamic Testimonials from SQLite API
async function syncTestimonialsFromDatabase() {
    const track = document.getElementById('testimonials-track');
    if (!track) return;
    try {
        const res = await fetch('/mc-desk/api/testimonials');
        if (!res.ok) return;
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
            let html = '';
            json.data.forEach(t => {
                const stars = Array(t.rating || 5).fill('<i class="fa-solid fa-star text-[#D4A853]"></i>').join('');
                const avatarMarkup = t.avatar_url 
                    ? `<img src="/${t.avatar_url}" alt="${t.author_name}" class="w-8 h-8 rounded-full object-cover border border-[#D4A853]/40 shadow-xs">` 
                    : `<div class="w-8 h-8 rounded-full bg-[#FAF5EC] border border-[#D4A853]/30 flex items-center justify-center text-[#611B10] text-xs font-serif font-bold">${t.author_name.charAt(0)}</div>`;

                html += `
                    <div class="testimonial-card flex-none w-[300px] xs:w-[340px] sm:w-[380px] bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D4A853]/25 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between select-none">
                        <div>
                            <div class="flex items-center justify-between mb-3">
                                <div class="flex items-center space-x-1 text-xs">
                                    ${stars}
                                </div>
                                <span class="text-[9px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                                    <i class="fa-solid fa-circle-check text-[8px] mr-1"></i>${t.tag || 'Verified Buyer'}
                                </span>
                            </div>
                            <p class="text-xs sm:text-sm text-stone-700 leading-relaxed italic mb-4 font-normal">
                                "${t.quote}"
                            </p>
                        </div>
                        <div class="pt-3 border-t border-stone-100 flex items-center justify-between">
                            <div>
                                <h4 class="font-serif font-bold text-xs sm:text-sm text-[#611B10]">${t.author_name}</h4>
                                <p class="text-[10px] text-stone-500">${t.author_location}</p>
                            </div>
                            ${avatarMarkup}
                        </div>
                    </div>
                `;
            });
            track.innerHTML = html;
        }
    } catch (e) {
        console.debug('Testimonials running with static fallback');
    }
}


// Asynchronously sync dynamic Flagship Showcase from SQLite API
async function syncFlagshipFromDatabase() {
    try {
        const res = await fetch('/mc-desk/api/flagship');
        if (!res.ok) return;
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
            json.data.forEach((slide, idx) => {
                if (scrubSlides[idx]) {
                    scrubSlides[idx].name = slide.title;
                    scrubSlides[idx].title = slide.title;
                    scrubSlides[idx].subtitle = slide.subtitle || '';
                    scrubSlides[idx].script = slide.script_accent || '';
                    scrubSlides[idx].desc = slide.description || '';
                    scrubSlides[idx].rawPrice = slide.price;
                    scrubSlides[idx].priceDisplay = '₹' + Number(slide.price).toFixed(2);
                    scrubSlides[idx].image = slide.image_cutout || scrubSlides[idx].image;
                    scrubSlides[idx].externalUrl = slide.external_url || '';

                    // Update image DOM src if present
                    const imgEl = document.getElementById(`scrub-img-${idx}`);
                    if (imgEl && slide.image_cutout) {
                        imgEl.src = slide.image_cutout;
                    }
                }
            });

            // Update tab labels in DOM
            const tabs = document.querySelectorAll('.scrub-tab');
            json.data.forEach((slide, idx) => {
                if (tabs[idx] && slide.tab_label) {
                    tabs[idx].textContent = slide.tab_label;
                }
            });

            // Refresh current active slide
            if (typeof setScrubSlide === 'function') {
                setScrubSlide(currentScrubIndex, false);
            }
        }
    } catch (e) {
        console.debug('Flagship showcase running with local fallback');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    syncCombosFromDatabase();
    syncTestimonialsFromDatabase();
    syncFlagshipFromDatabase();
    if (document.getElementById('catalog-grid')) {
        initCatalogInfiniteScroll();
    }
});
