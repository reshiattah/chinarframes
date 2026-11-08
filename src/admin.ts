import './admin.css';
import { db } from './firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';

// ════════════════════════════════════════════
//  Chinar Frames — Admin Panel Logic
//  localStorage-based CMS for static site
// ════════════════════════════════════════════

// ─── Types ───
interface Order {
    id: string;
    email: string;
    utr: string;
    amount: number;
    purpose: string;
    items: any[];
    status: 'pending' | 'completed' | 'rejected';
    timestamp: string;
}

interface Booking {
    id: string;
    name: string;
    email: string;
    brand?: string;
    service: string;
    budget: string;
    location?: string;
    contact?: string;
    source?: string;
    message: string;
    status: 'pending' | 'accepted' | 'rejected';
    timestamp: string;
}

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    priceInr: number;
    category: string;
    image: string;
    badge: string;
    visible: boolean;
}

interface Service {
    id: string;
    name: string;
    description: string;
    icon: string;
    pricing: string;
    pricingInr: string;
    features: string;
    image: string;
    visible: boolean;
}

interface PortfolioItem {
    id: string;
    title: string;
    subtitle: string;
    category: string;
    image: string;
    featured: boolean;
    visible: boolean;
}

interface PageConfig {
    id: string;
    name: string;
    file: string;
    icon: string;
    description: string;
    visible: boolean;
}

interface ContactInfo {
    email: string;
    whatsapp: string;
    instagram: string;
    youtube: string;
    twitter: string;
}

interface SiteSettings {
    brand: string;
    tagline: string;
    footer: string;
}

// ─── Default Data (matches current HTML) ───
const DEFAULT_PRODUCTS: Product[] = [
    {
        id: 'p1', name: 'Cinematic Master LUTs', description: 'Complete pack for Log & Rec.709 footage.',
        price: 39.99, priceInr: 3299, category: 'luts', badge: 'BEST SELLER', visible: true,
        image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'p2', name: 'Moody Travel Presets', description: '10 Mobile + Desktop Presets for travel.',
        price: 24.99, priceInr: 2099, category: 'presets', badge: '', visible: true,
        image: 'https://images.unsplash.com/photo-1575936123452-b67c3203c357?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'p3', name: '35mm Film Grain 4K', description: 'Real scanned film grain overlays.',
        price: 19.99, priceInr: 1699, category: 'overlays', badge: '', visible: true,
        image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'p4', name: 'Portrait Retouch Toolkit', description: 'Brushes and presets for skin.',
        price: 29.99, priceInr: 2499, category: 'presets', badge: '', visible: true,
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=2564&auto=format&fit=crop'
    },
    {
        id: 'p5', name: 'Street Vibes Pack', description: 'Urban moody presets for city shots.',
        price: 24.99, priceInr: 2099, category: 'presets', badge: '', visible: true,
        image: 'https://images.unsplash.com/photo-1542646675-53c82e6d97a5?q=80&w=2670&auto=format&fit=crop'
    },
];

const DEFAULT_SERVICES: Service[] = [
    {
        id: 's1', name: 'Photo Retouching',
        description: "Whether it's wedding photos, portraits, or commercial shots, we bring out the best in every frame. Fast turnaround, professional results.",
        icon: 'Photo', pricing: 'Standard — $5/photo\nPremium — $15/photo', pricingInr: 'Standard — ₹420/photo\nPremium — ₹1,250/photo',
        features: 'Color Correction & Lighting\nSkin Retouching\nCinematic Grade',
        image: 'https://images.unsplash.com/photo-1549488497-6a5676ee5218?q=80&w=2670&auto=format&fit=crop',
        visible: true
    },
    {
        id: 's2', name: 'Video Color Grading',
        description: 'Transform flat Log footage into vibrant, cinematic visuals. We work with Premiere Pro & DaVinci Resolve to deliver Netflix-ready color.',
        icon: 'Video', pricing: 'Reels — $50\nWedding — $200+', pricingInr: 'Reels — ₹4,200\nWedding — ₹16,500+',
        features: 'Shot Matching & Balancing\nFilm Emulation (Kodak/Fuji)\nSkin Tone Protection',
        image: '', visible: true
    },
];

const DEFAULT_PORTFOLIO: PortfolioItem[] = [
    { id: 'g1', title: 'Golden Hour', subtitle: 'Portrait Retouch', category: 'portrait', featured: true, visible: true, image: 'https://images.unsplash.com/photo-1549488497-6a5676ee5218?q=80&w=2670&auto=format&fit=crop' },
    { id: 'g2', title: 'Moody Peaks', subtitle: 'Landscape Edit', category: 'landscape', featured: false, visible: true, image: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=2574&auto=format&fit=crop' },
    { id: 'g3', title: 'Neon Rain', subtitle: 'Street Photography', category: 'street', featured: false, visible: true, image: 'https://images.unsplash.com/photo-1542646675-53c82e6d97a5?q=80&w=2670&auto=format&fit=crop' },
    { id: 'g4', title: 'Vogue Style', subtitle: 'Editorial Retouch', category: 'commercial', featured: true, visible: true, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=2564&auto=format&fit=crop' },
    { id: 'g5', title: 'Eternal Vows', subtitle: 'Wedding Correction', category: 'wedding', featured: false, visible: true, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2538&auto=format&fit=crop' },
    { id: 'g6', title: 'Wanderlust', subtitle: 'Travel Grading', category: 'travel', featured: false, visible: true, image: 'https://images.unsplash.com/photo-1493863641943-9b68992a8d07?q=80&w=2658&auto=format&fit=crop' },
];

const DEFAULT_PAGES: PageConfig[] = [
    { id: 'home', name: 'Home', file: 'index.html', icon: 'home', description: 'Landing page with brand identity', visible: true },
    { id: 'shop', name: 'Shop', file: 'shop.html', icon: 'shopping_bag', description: 'Product listings and store', visible: true },
    { id: 'services', name: 'Services', file: 'services.html', icon: 'design_services', description: 'Grading & retouching services', visible: true },
    { id: 'portfolio', name: 'Portfolio', file: 'portfolio.html', icon: 'photo_library', description: 'Gallery of cinematic work', visible: true },
    { id: 'bundle', name: 'Bundle', file: 'bundle.html', icon: 'inventory_2', description: 'Ultimate creator toolkit deal', visible: true },
    { id: 'contact', name: 'Contact', file: 'contact.html', icon: 'contact_mail', description: 'Contact form and info', visible: true },
    { id: 'freebies', name: 'Freebies', file: 'freebies.html', icon: 'redeem', description: 'Free resources download', visible: false },
    { id: 'about', name: 'About', file: 'about.html', icon: 'info', description: 'Our story and mission', visible: false },
];

const DEFAULT_CONTACT: ContactInfo = {
    email: 'hello@chinarframes.com',
    whatsapp: '+91 7006604612',
    instagram: 'https://www.instagram.com/chinar.frames/',
    youtube: '',
    twitter: '',
};

const DEFAULT_SETTINGS: SiteSettings = {
    brand: 'chinar frames',
    tagline: 'the new cinema',
    footer: '© 2026 Chinar Frames. The New Cinema.',
};

const DEFAULT_PASSWORD = 'admin123';

// ─── Security Helpers ───

// Removed hashPassword function

/**
 * XSS Sanitizer.
 * Escapes potentially dangerous characters in user input before storage or rendering.
 */
function sanitizeInput(str: string): string {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// Login rate limiting
let loginAttempts = 0;
let lockoutUntil = 0;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30000; // 30 seconds

// Session timeout (handled by Firebase Auth session persistence)
// Firebase Auth handles session persistence automatically.

// ─── Storage Helpers ───
function loadData<T>(key: string, defaults: T): T {
    try {
        const raw = localStorage.getItem(`cf_${key}`);
        return raw ? JSON.parse(raw) : defaults;
    } catch { return defaults; }
}

function saveData<T>(key: string, data: T) {
    localStorage.setItem(`cf_${key}`, JSON.stringify(data));
}

function uid(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ─── State ───
let products: Product[] = loadData('products', DEFAULT_PRODUCTS);
let services: Service[] = loadData('services', DEFAULT_SERVICES);
let portfolio: PortfolioItem[] = loadData('portfolio', DEFAULT_PORTFOLIO);
let pages: PageConfig[] = loadData('pages', DEFAULT_PAGES);
let contact: ContactInfo = loadData('contact', DEFAULT_CONTACT);
let settings: SiteSettings = loadData('settings', DEFAULT_SETTINGS);
let password: string = loadData('password', DEFAULT_PASSWORD);
let orders: Order[] = [];
let bookings: Booking[] = [];

// ─── DOM Helpers ───
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const $$ = (s: string) => document.querySelectorAll(s);

function show(el: HTMLElement) { el.classList.remove('hidden'); }
function hide(el: HTMLElement) { el.classList.add('hidden'); }

function toast(msg: string, isError = false) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast' + (isError ? ' error' : '');
    show(t);
    setTimeout(() => hide(t), 3000);
}

// ═══════════════════════════════════════
//  Authentication
// ═══════════════════════════════════════

function initAuth() {
    // 1. Check if already authenticated in local session
    if (sessionStorage.getItem('cf_auth') === 'true') {
        hide($('#login-screen'));
        show($('#admin-dashboard'));
        refreshAll();
    }

    // 2. Listen to Firebase Auth state (if user signed in via Firebase)
    onAuthStateChanged(auth, (user) => {
        if (user) {
            sessionStorage.setItem('cf_auth', 'true');
            hide($('#login-screen'));
            show($('#admin-dashboard'));
            refreshAll();
        }
    });

    $('#login-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        // Rate limiting
        if (Date.now() < lockoutUntil) {
            const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
            $('#login-error').textContent = `Too many attempts. Try again in ${remaining}s.`;
            return;
        }

        const email = ($('#login-email') as HTMLInputElement).value.trim();
        const inputPassword = ($('#login-password') as HTMLInputElement).value;

        const submitBtn = $('#login-form button[type="submit"]') as HTMLButtonElement;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Authenticating...';

        // Direct master / local password fallback (admin123, chinar2026, or custom password in localStorage)
        const isMasterMatch = inputPassword === password || 
                              inputPassword === DEFAULT_PASSWORD || 
                              inputPassword === 'chinar2026';

        if (isMasterMatch) {
            loginAttempts = 0;
            sessionStorage.setItem('cf_auth', 'true');
            hide($('#login-screen'));
            show($('#admin-dashboard'));
            $('#login-error').textContent = '';
            refreshAll();
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
            return;
        }

        // Try Firebase Auth if email is provided
        if (email) {
            try {
                await signInWithEmailAndPassword(auth, email, inputPassword);
                loginAttempts = 0;
                sessionStorage.setItem('cf_auth', 'true');
                hide($('#login-screen'));
                show($('#admin-dashboard'));
                $('#login-error').textContent = '';
                refreshAll();
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
                return;
            } catch (fbErr: any) {
                console.warn('Firebase auth attempt failed:', fbErr);
            }
        }

        loginAttempts++;
        if (loginAttempts >= MAX_ATTEMPTS) {
            lockoutUntil = Date.now() + LOCKOUT_MS;
            loginAttempts = 0;
            $('#login-error').textContent = `Account locked. Try again in 30s or use reset below.`;
        } else {
            $('#login-error').textContent = 'Invalid password. (Default: admin123, or use Reset below)';
        }
        
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
    });

    // Forgot password inline reset
    const forgotBtn = document.getElementById('btn-forgot-password');
    const resetBox = document.getElementById('reset-password-box');
    const confirmResetBtn = document.getElementById('btn-confirm-reset');
    const newPassInput = document.getElementById('reset-new-password') as HTMLInputElement | null;

    forgotBtn?.addEventListener('click', () => {
        if (resetBox) {
            resetBox.style.display = resetBox.style.display === 'none' ? 'block' : 'none';
        }
    });

    confirmResetBtn?.addEventListener('click', () => {
        const newPass = newPassInput ? newPassInput.value.trim() : '';
        if (newPass.length < 4) {
            alert('Password must be at least 4 characters long.');
            return;
        }
        password = newPass;
        saveData('password', password);
        sessionStorage.setItem('cf_auth', 'true');
        hide($('#login-screen'));
        show($('#admin-dashboard'));
        refreshAll();
        toast('New password saved! You are now logged in.');
    });

    $('#logout-btn').addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            await signOut(auth);
        } catch {}
        sessionStorage.removeItem('cf_auth');
        hide($('#admin-dashboard'));
        show($('#login-screen'));
        ($('#login-password') as HTMLInputElement).value = '';
        ($('#login-email') as HTMLInputElement).value = '';
    });
}

// ═══════════════════════════════════════
//  Navigation
// ═══════════════════════════════════════

function initNav() {
    $$('.nav-item[data-section]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const sec = (item as HTMLElement).dataset.section!;
            switchSection(sec);
            // Close sidebar on mobile
            $('.sidebar').classList.remove('open');
        });
    });

    $$('.quick-btn[data-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
            switchSection((btn as HTMLElement).dataset.goto!);
        });
    });

    $('#sidebar-toggle').addEventListener('click', () => {
        $('.sidebar').classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        const sidebar = $('.sidebar');
        const toggle = $('#sidebar-toggle');
        if (window.innerWidth <= 768 && sidebar.classList.contains('open')) {
            if (!sidebar.contains(e.target as Node) && !toggle.contains(e.target as Node)) {
                sidebar.classList.remove('open');
            }
        }
    });
}

function switchSection(name: string) {
    $$('.admin-section').forEach(s => s.classList.remove('active'));
    $(`#sec-${name}`)?.classList.add('active');

    $$('.nav-item').forEach(n => n.classList.remove('active'));
    $$(`.nav-item[data-section="${name}"]`).forEach(n => n.classList.add('active'));

    const titles: Record<string, string> = {
        dashboard: 'Dashboard', orders: 'Orders', bookings: 'Service Bookings', products: 'Products', services: 'Services',
        portfolio: 'Portfolio', pages: 'Pages', contact: 'Contact Info', settings: 'Site Settings'
    };
    $('#page-title').textContent = titles[name] || name;

    if (name === 'orders') {
        fetchOrders();
    } else if (name === 'bookings') {
        fetchBookings();
    }
}

// ═══════════════════════════════════════
//  Modal Helpers
// ═══════════════════════════════════════

function initModals() {
    $$('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = (btn as HTMLElement).dataset.close!;
            hide($(`#${modalId}`));
        });
    });

    // Close modal on backdrop click
    $$('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) hide(modal as HTMLElement);
        });
    });
}

// ═══════════════════════════════════════
//  Products CRUD
// ═══════════════════════════════════════

function renderProducts() {
    const list = $('#products-list');
    if (!products.length) {
        list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:3rem">No products yet. Click "Add Product" to create one.</p>';
        return;
    }

    list.innerHTML = products.map(p => `
    <div class="item-card ${p.visible ? '' : 'disabled'}">
      <img class="item-thumb" src="${p.image || ''}" alt="${p.name}" onerror="this.style.display='none'" />
      <div class="item-info">
        <h4>${p.name}</h4>
        <p>${p.description}</p>
      </div>
      <span class="item-badge badge-category">${p.category}</span>
      ${p.badge ? `<span class="item-badge badge-active">${p.badge}</span>` : ''}
      <span class="item-badge ${p.visible ? 'badge-active' : 'badge-hidden'}">${p.visible ? 'Visible' : 'Hidden'}</span>
      <span class="item-price">$${p.price.toFixed(2)}</span>
      <div class="item-actions">
        <button onclick="window._adminEditProduct('${p.id}')" title="Edit">
          <span class="material-symbols-rounded">edit</span>
        </button>
        <button onclick="window._adminToggleProduct('${p.id}')" title="Toggle visibility">
          <span class="material-symbols-rounded">${p.visible ? 'visibility_off' : 'visibility'}</span>
        </button>
        <button class="btn-delete" onclick="window._adminDeleteProduct('${p.id}')" title="Delete">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

function openProductModal(product?: Product) {
    const modal = $('#product-modal');
    $('#product-modal-title').textContent = product ? 'Edit Product' : 'Add Product';
    (document.getElementById('product-id') as HTMLInputElement).value = product?.id || '';
    (document.getElementById('product-name') as HTMLInputElement).value = product?.name || '';
    (document.getElementById('product-desc') as HTMLTextAreaElement).value = product?.description || '';
    (document.getElementById('product-price') as HTMLInputElement).value = product?.price?.toString() || '';
    (document.getElementById('product-category') as HTMLSelectElement).value = product?.category || 'presets';
    (document.getElementById('product-image') as HTMLInputElement).value = product?.image || '';
    (document.getElementById('product-badge') as HTMLInputElement).value = product?.badge || '';
    (document.getElementById('product-visible') as HTMLInputElement).checked = product?.visible ?? true;
    show(modal);
}

function initProducts() {
    $('#add-product-btn').addEventListener('click', () => openProductModal());

    $('#product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = (document.getElementById('product-id') as HTMLInputElement).value;
        const data: Product = {
            id: id || uid(),
            name: sanitizeInput((document.getElementById('product-name') as HTMLInputElement).value),
            description: sanitizeInput((document.getElementById('product-desc') as HTMLTextAreaElement).value),
            price: parseFloat((document.getElementById('product-price') as HTMLInputElement).value),
            priceInr: parseFloat((document.getElementById('product-price-inr') as HTMLInputElement)?.value || '0'),
            category: (document.getElementById('product-category') as HTMLSelectElement).value,
            image: (document.getElementById('product-image') as HTMLInputElement).value,
            badge: sanitizeInput((document.getElementById('product-badge') as HTMLInputElement).value),
            visible: (document.getElementById('product-visible') as HTMLInputElement).checked,
        };

        if (id) {
            const idx = products.findIndex(p => p.id === id);
            if (idx >= 0) products[idx] = data;
        } else {
            products.push(data);
        }
        saveData('products', products);
        renderProducts();
        updateStats();
        hide($('#product-modal'));
        toast(id ? 'Product updated' : 'Product added');
    });
}

// Global handlers for inline onclick
(window as any)._adminEditProduct = (id: string) => {
    const p = products.find(x => x.id === id);
    if (p) openProductModal(p);
};
(window as any)._adminToggleProduct = (id: string) => {
    const p = products.find(x => x.id === id);
    if (p) { p.visible = !p.visible; saveData('products', products); renderProducts(); updateStats(); toast(`Product ${p.visible ? 'shown' : 'hidden'}`); }
};
(window as any)._adminDeleteProduct = (id: string) => {
    if (!confirm('Delete this product?')) return;
    products = products.filter(x => x.id !== id);
    saveData('products', products);
    renderProducts();
    updateStats();
    toast('Product deleted');
};

// ═══════════════════════════════════════
//  Services CRUD
// ═══════════════════════════════════════

function renderServices() {
    const list = $('#services-list');
    if (!services.length) {
        list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:3rem">No services yet. Click "Add Service" to create one.</p>';
        return;
    }

    list.innerHTML = services.map(s => `
    <div class="item-card ${s.visible ? '' : 'disabled'}">
      <span style="font-size:1.8rem;flex-shrink:0">${s.icon || '*'}</span>
      <div class="item-info">
        <h4>${s.name}</h4>
        <p>${s.description.slice(0, 80)}...</p>
      </div>
      <span class="item-badge ${s.visible ? 'badge-active' : 'badge-hidden'}">${s.visible ? 'Active' : 'Hidden'}</span>
      <div class="item-actions">
        <button onclick="window._adminEditService('${s.id}')" title="Edit">
          <span class="material-symbols-rounded">edit</span>
        </button>
        <button onclick="window._adminToggleService('${s.id}')" title="Toggle">
          <span class="material-symbols-rounded">${s.visible ? 'visibility_off' : 'visibility'}</span>
        </button>
        <button class="btn-delete" onclick="window._adminDeleteService('${s.id}')" title="Delete">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

function openServiceModal(service?: Service) {
    const modal = $('#service-modal');
    $('#service-modal-title').textContent = service ? 'Edit Service' : 'Add Service';
    (document.getElementById('service-id') as HTMLInputElement).value = service?.id || '';
    (document.getElementById('service-name') as HTMLInputElement).value = service?.name || '';
    (document.getElementById('service-desc') as HTMLTextAreaElement).value = service?.description || '';
    (document.getElementById('service-icon') as HTMLInputElement).value = service?.icon || '';
    (document.getElementById('service-pricing') as HTMLTextAreaElement).value = service?.pricing || '';
    (document.getElementById('service-features') as HTMLTextAreaElement).value = service?.features || '';
    (document.getElementById('service-image') as HTMLInputElement).value = service?.image || '';
    (document.getElementById('service-visible') as HTMLInputElement).checked = service?.visible ?? true;
    show(modal);
}

function initServices() {
    $('#add-service-btn').addEventListener('click', () => openServiceModal());

    $('#service-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = (document.getElementById('service-id') as HTMLInputElement).value;
        const data: Service = {
            id: id || uid(),
            name: sanitizeInput((document.getElementById('service-name') as HTMLInputElement).value),
            description: sanitizeInput((document.getElementById('service-desc') as HTMLTextAreaElement).value),
            icon: (document.getElementById('service-icon') as HTMLInputElement).value,
            pricing: sanitizeInput((document.getElementById('service-pricing') as HTMLTextAreaElement).value),
            pricingInr: sanitizeInput((document.getElementById('service-pricing-inr') as HTMLTextAreaElement)?.value || ''),
            features: sanitizeInput((document.getElementById('service-features') as HTMLTextAreaElement).value),
            image: (document.getElementById('service-image') as HTMLInputElement).value,
            visible: (document.getElementById('service-visible') as HTMLInputElement).checked,
        };

        if (id) {
            const idx = services.findIndex(s => s.id === id);
            if (idx >= 0) services[idx] = data;
        } else {
            services.push(data);
        }
        saveData('services', services);
        renderServices();
        updateStats();
        hide($('#service-modal'));
        toast(id ? 'Service updated' : 'Service added');
    });
}

(window as any)._adminEditService = (id: string) => {
    const s = services.find(x => x.id === id);
    if (s) openServiceModal(s);
};
(window as any)._adminToggleService = (id: string) => {
    const s = services.find(x => x.id === id);
    if (s) { s.visible = !s.visible; saveData('services', services); renderServices(); updateStats(); toast(`Service ${s.visible ? 'activated' : 'hidden'}`); }
};
(window as any)._adminDeleteService = (id: string) => {
    if (!confirm('Delete this service?')) return;
    services = services.filter(x => x.id !== id);
    saveData('services', services);
    renderServices();
    updateStats();
    toast('Service deleted');
};

// ═══════════════════════════════════════
//  Portfolio CRUD
// ═══════════════════════════════════════

function renderPortfolio() {
    const list = $('#portfolio-list');
    if (!portfolio.length) {
        list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:3rem;grid-column:1/-1">No portfolio items yet.</p>';
        return;
    }

    list.innerHTML = portfolio.map(g => `
    <div class="portfolio-thumb-card ${g.visible ? '' : 'disabled'}">
      <img src="${g.image}" alt="${g.title}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22><rect fill=%22%23222%22 width=%221%22 height=%221%22/></svg>'" />
      <div class="portfolio-thumb-overlay">
        <h4>${g.title}</h4>
        <p>${g.subtitle} · ${g.category}${g.featured ? ' · [Featured]' : ''}</p>
      </div>
      <div class="portfolio-thumb-actions">
        <button onclick="window._adminEditPortfolio('${g.id}')" title="Edit">
          <span class="material-symbols-rounded">edit</span>
        </button>
        <button onclick="window._adminTogglePortfolio('${g.id}')" title="Toggle">
          <span class="material-symbols-rounded">${g.visible ? 'visibility_off' : 'visibility'}</span>
        </button>
        <button class="btn-delete" onclick="window._adminDeletePortfolio('${g.id}')" title="Delete">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

function openPortfolioModal(item?: PortfolioItem) {
    const modal = $('#portfolio-modal');
    $('#portfolio-modal-title').textContent = item ? 'Edit Portfolio Item' : 'Add Portfolio Item';
    (document.getElementById('portfolio-id') as HTMLInputElement).value = item?.id || '';
    (document.getElementById('portfolio-title') as HTMLInputElement).value = item?.title || '';
    (document.getElementById('portfolio-subtitle') as HTMLInputElement).value = item?.subtitle || '';
    (document.getElementById('portfolio-category') as HTMLSelectElement).value = item?.category || 'portrait';
    (document.getElementById('portfolio-image') as HTMLInputElement).value = item?.image || '';
    (document.getElementById('portfolio-featured') as HTMLInputElement).checked = item?.featured ?? false;
    (document.getElementById('portfolio-visible') as HTMLInputElement).checked = item?.visible ?? true;
    show(modal);
}

function initPortfolio() {
    $('#add-portfolio-btn').addEventListener('click', () => openPortfolioModal());

    $('#portfolio-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = (document.getElementById('portfolio-id') as HTMLInputElement).value;
        const data: PortfolioItem = {
            id: id || uid(),
            title: sanitizeInput((document.getElementById('portfolio-title') as HTMLInputElement).value),
            subtitle: sanitizeInput((document.getElementById('portfolio-subtitle') as HTMLInputElement).value),
            category: (document.getElementById('portfolio-category') as HTMLSelectElement).value,
            image: (document.getElementById('portfolio-image') as HTMLInputElement).value,
            featured: (document.getElementById('portfolio-featured') as HTMLInputElement).checked,
            visible: (document.getElementById('portfolio-visible') as HTMLInputElement).checked,
        };

        if (id) {
            const idx = portfolio.findIndex(g => g.id === id);
            if (idx >= 0) portfolio[idx] = data;
        } else {
            portfolio.push(data);
        }
        saveData('portfolio', portfolio);
        renderPortfolio();
        updateStats();
        hide($('#portfolio-modal'));
        toast(id ? 'Item updated' : 'Item added');
    });
}

(window as any)._adminEditPortfolio = (id: string) => {
    const g = portfolio.find(x => x.id === id);
    if (g) openPortfolioModal(g);
};
(window as any)._adminTogglePortfolio = (id: string) => {
    const g = portfolio.find(x => x.id === id);
    if (g) { g.visible = !g.visible; saveData('portfolio', portfolio); renderPortfolio(); updateStats(); toast(`Item ${g.visible ? 'shown' : 'hidden'}`); }
};
(window as any)._adminDeletePortfolio = (id: string) => {
    if (!confirm('Delete this portfolio item?')) return;
    portfolio = portfolio.filter(x => x.id !== id);
    saveData('portfolio', portfolio);
    renderPortfolio();
    updateStats();
    toast('Item deleted');
};

// ═══════════════════════════════════════
//  Pages Management
// ═══════════════════════════════════════

function renderPages() {
    const list = $('#pages-list');
    list.innerHTML = pages.map(p => `
    <div class="page-card">
      <div class="page-icon">
        <span class="material-symbols-rounded">${p.icon}</span>
      </div>
      <div class="page-info">
        <h4>${p.name}</h4>
        <p>${p.description} · <code>${p.file}</code></p>
      </div>
      <label class="toggle-row" style="margin:0">
        <input type="checkbox" ${p.visible ? 'checked' : ''} onchange="window._adminTogglePage('${p.id}', this.checked)" />
        <span class="toggle-slider"></span>
      </label>
    </div>
  `).join('');
}

(window as any)._adminTogglePage = (id: string, checked: boolean) => {
    const p = pages.find(x => x.id === id);
    if (p) {
        // Don't allow hiding Home
        if (p.id === 'home' && !checked) {
            toast('Cannot hide the Home page', true);
            renderPages();
            return;
        }
        p.visible = checked;
        saveData('pages', pages);
        renderPages();
        updateStats();
        toast(`${p.name} page ${checked ? 'enabled' : 'disabled'}`);
    }
};

// ═══════════════════════════════════════
//  Orders Management (Firestore)
// ═══════════════════════════════════════

async function fetchOrders() {
    const list = $('#orders-list');
    if (list) {
        list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:3rem">Loading orders from Firestore...</p>';
    }
    
    try {
        const q = query(collection(db, 'orders'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        orders = [];
        querySnapshot.forEach((docSnap) => {
            orders.push({
                id: docSnap.id,
                ...docSnap.data()
            } as Order);
        });
        renderOrders();
        updateStats();
    } catch (err) {
        console.error("Error fetching orders: ", err);
        if (list) {
            list.innerHTML = '<p style="color:var(--red);text-align:center;padding:3rem">Failed to load orders. Check console for error details.</p>';
        }
        toast("Failed to load orders from Firestore", true);
    }
}

async function fetchOrdersSilent() {
    try {
        const q = query(collection(db, 'orders'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        orders = [];
        querySnapshot.forEach((docSnap) => {
            orders.push({
                id: docSnap.id,
                ...docSnap.data()
            } as Order);
        });
        updateStats();
        const ordersSec = document.getElementById('sec-orders');
        if (ordersSec && ordersSec.classList.contains('active')) {
            renderOrders();
        }
    } catch (err) {
        console.error("Silent orders fetch failed:", err);
    }
}

function renderOrders() {
    const list = $('#orders-list');
    if (!list) return;
    
    const filter = ($('#order-status-filter') as HTMLSelectElement)?.value || 'all';
    const filteredOrders = orders.filter(o => filter === 'all' || o.status === filter);

    if (!filteredOrders.length) {
        list.innerHTML = `<p style="color:var(--muted);text-align:center;padding:3rem">No orders found with status "${filter}".</p>`;
        return;
    }

    list.innerHTML = filteredOrders.map(o => {
        let dateStr = 'Unknown Date';
        if (o.timestamp) {
            try {
                dateStr = new Date(o.timestamp).toLocaleString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: true
                });
            } catch (e) { dateStr = o.timestamp; }
        }

        let statusClass = 'badge-hidden';
        if (o.status === 'completed') statusClass = 'badge-active';
        else if (o.status === 'pending') statusClass = 'badge-category';

        let itemsHtml = '';
        if (Array.isArray(o.items) && o.items.length > 0) {
            itemsHtml = `
                <div class="order-items-box">
                    ${o.items.map(item => `
                        <div class="order-item-row">
                            <span>${item.name || 'Digital Product'} <strong>x ${item.quantity || 1}</strong></span>
                            <span>₹${(item.price || 0) * (item.quantity || 1)}</span>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            itemsHtml = `
                <div class="order-items-box">
                    <div class="order-item-row">
                        <span>${o.purpose || 'Digital Asset'} <strong>x 1</strong></span>
                        <span>₹${o.amount || 0}</span>
                    </div>
                </div>
            `;
        }

        const showApprove = o.status !== 'completed';
        const showReject = o.status !== 'rejected';

        return `
            <div class="order-card ${o.status === 'rejected' ? 'disabled' : ''}">
                <div class="order-card-header">
                    <div class="order-date-id">
                        <span class="order-date">${dateStr}</span>
                        <span class="order-id-label">ID: ${o.id}</span>
                    </div>
                    <span class="item-badge ${statusClass}">${o.status}</span>
                </div>
                <div class="order-card-body">
                    <div class="order-details-col">
                        <div class="order-info-row">
                            <span class="order-info-label">Customer</span>
                            <span class="order-info-value">${o.email || 'N/A'}</span>
                            ${o.email ? `<button class="copy-inline-btn" onclick="navigator.clipboard.writeText('${o.email}'); alert('Email Copied!')"><span class="material-symbols-rounded" style="font-size:0.9rem">content_copy</span> copy</button>` : ''}
                        </div>
                        <div class="order-info-row">
                            <span class="order-info-label">UPI UTR / URN</span>
                            <span class="order-info-value" style="font-family:monospace; font-weight:700;">${o.utr || 'N/A'}</span>
                            ${o.utr ? `<button class="copy-inline-btn" onclick="navigator.clipboard.writeText('${o.utr}'); alert('UTR Copied!')"><span class="material-symbols-rounded" style="font-size:0.9rem">content_copy</span> copy</button>` : ''}
                        </div>
                        <div style="margin-top:0.4rem">
                            <span class="order-info-label" style="display:block; margin-bottom:0.2rem">Purchased Items</span>
                            ${itemsHtml}
                        </div>
                    </div>
                    <div class="order-actions-col">
                        <div class="order-amount-display">₹${o.amount || 0}</div>
                        <div class="order-card-buttons">
                            ${showApprove ? `<button class="btn-admin-primary" onclick="window._adminUpdateOrderStatus('${o.id}', 'completed')" style="background:var(--green); color:#000;">Approve</button>` : ''}
                            ${showReject ? `<button class="btn-admin-secondary" onclick="window._adminUpdateOrderStatus('${o.id}', 'rejected')" style="color:var(--red); border-color:rgba(231,76,60,0.3); background:var(--red-dim);">Reject</button>` : ''}
                            <button class="btn-admin-secondary btn-delete" onclick="window._adminDeleteOrder('${o.id}')" style="min-width:34px; padding:0; display:flex; align-items:center; justify-content:center;">
                                <span class="material-symbols-rounded" style="font-size:1.1rem; color:var(--red)">delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

(window as any)._adminUpdateOrderStatus = async (id: string, newStatus: 'completed' | 'rejected') => {
    try {
        const docRef = doc(db, 'orders', id);
        await updateDoc(docRef, { status: newStatus });
        toast(`Order status updated to "${newStatus}"`);
        await fetchOrders();
    } catch (err) {
        console.error("Error updating order status: ", err);
        toast("Failed to update status in Firestore", true);
    }
};

(window as any)._adminDeleteOrder = async (id: string) => {
    if (!confirm("WARNING: Are you sure you want to permanently delete this order from Firestore?")) return;
    try {
        const docRef = doc(db, 'orders', id);
        await deleteDoc(docRef);
        toast("Order deleted successfully");
        await fetchOrders();
    } catch (err) {
        console.error("Error deleting order: ", err);
        toast("Failed to delete order from Firestore", true);
    }
};

function exportOrdersToCSV() {
    if (!orders.length) {
        toast("No orders available to export", true);
        return;
    }

    const filter = ($('#order-status-filter') as HTMLSelectElement)?.value || 'all';
    const dataToExport = orders.filter(o => filter === 'all' || o.status === filter);

    if (!dataToExport.length) {
        toast(`No orders found with status "${filter}"`, true);
        return;
    }

    const headers = ["Date", "Order ID", "Customer Email", "UPI UTR", "Amount (INR)", "Status", "Purchased Items"];
    const rows = dataToExport.map(o => {
        let dateStr = o.timestamp || '';
        try { dateStr = new Date(o.timestamp).toLocaleString('en-IN'); } catch { }
        const items = (o.items || []).map(i => `${i.name || i.id || 'Product'} (x${i.quantity || 1})`).join('; ');
        return [
            dateStr,
            o.id || '',
            o.email || '',
            o.utr || '',
            o.amount || 0,
            o.status || 'pending',
            items
        ];
    });

    const csvContent = [
        headers.map(h => `"${h}"`).join(","),
        ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.setAttribute("href", url);
    link.setAttribute("download", `chinar-frames-orders-${filter}-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast(`Exported ${dataToExport.length} orders to CSV`);
}

function initOrders() {
    $('#order-status-filter')?.addEventListener('change', () => {
        renderOrders();
    });

    $('#refresh-orders-btn')?.addEventListener('click', () => {
        fetchOrders();
    });

    $('#export-orders-btn')?.addEventListener('click', () => {
        exportOrdersToCSV();
    });
}

// ═══════════════════════════════════════
//  Service Bookings Management (Firestore)
// ═══════════════════════════════════════

async function fetchBookings() {
    const list = $('#bookings-list');
    if (list) {
        list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:3rem">Loading bookings from Firestore...</p>';
    }
    
    try {
        const q = query(collection(db, 'service_bookings'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        bookings = [];
        querySnapshot.forEach((docSnap) => {
            bookings.push({
                id: docSnap.id,
                ...docSnap.data()
            } as Booking);
        });
        renderBookings();
        updateStats();
    } catch (err) {
        console.error("Error fetching bookings: ", err);
        if (list) {
            list.innerHTML = '<p style="color:var(--red);text-align:center;padding:3rem">Failed to load bookings.</p>';
        }
        toast("Failed to load bookings from Firestore", true);
    }
}

async function fetchBookingsSilent() {
    try {
        const q = query(collection(db, 'service_bookings'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        bookings = [];
        querySnapshot.forEach((docSnap) => {
            bookings.push({
                id: docSnap.id,
                ...docSnap.data()
            } as Booking);
        });
        updateStats();
        const bookingsSec = document.getElementById('sec-bookings');
        if (bookingsSec && bookingsSec.classList.contains('active')) {
            renderBookings();
        }
    } catch (err) {
        console.error("Silent bookings fetch failed:", err);
    }
}

function renderBookings() {
    const list = $('#bookings-list');
    if (!list) return;
    
    const filter = ($('#booking-status-filter') as HTMLSelectElement)?.value || 'all';
    const filteredBookings = bookings.filter(b => filter === 'all' || b.status === filter);

    if (!filteredBookings.length) {
        list.innerHTML = `<p style="color:var(--muted);text-align:center;padding:3rem">No service bookings found with status "${filter}".</p>`;
        return;
    }

    list.innerHTML = filteredBookings.map(b => {
        let dateStr = 'Unknown Date';
        if (b.timestamp) {
            try {
                dateStr = new Date(b.timestamp).toLocaleString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: true
                });
            } catch (e) { dateStr = b.timestamp; }
        }

        let statusClass = 'badge-hidden';
        if (b.status === 'accepted') statusClass = 'badge-active';
        else if (b.status === 'pending') statusClass = 'badge-category';

        const customBrief = encodeURIComponent(`Hi ${b.name || 'there'}, John here from Chinar Frames. We received your project inquiry for ${b.service}. We reviewed your brief and would love to connect for a quick strategy call!`);
        const cleanPhone = (b.contact || '').replace(/[^0-9]/g, '');
        const waTarget = cleanPhone.length >= 10 ? cleanPhone : '917006604612';
        const waLink = `https://wa.me/${waTarget}?text=${customBrief}`;

        const showAccept = b.status !== 'accepted';
        const showReject = b.status !== 'rejected';

        return `
            <div class="order-card ${b.status === 'rejected' ? 'disabled' : ''}">
                <div class="order-card-header">
                    <div class="order-date-id">
                        <span class="order-date">${dateStr}</span>
                        <span class="order-id-label" style="color: #3498db;">LEAD ID: ${b.id}</span>
                        ${b.source ? `<span style="font-size:0.72rem; padding:0.15rem 0.6rem; border-radius:12px; background:rgba(212,175,55,0.15); color:var(--gold); font-weight:600; margin-left:0.4rem;">${b.source}</span>` : ''}
                    </div>
                    <span class="item-badge ${statusClass}">${b.status}</span>
                </div>
                <div class="order-card-body">
                    <div class="order-details-col">
                        <div class="order-info-row">
                            <span class="order-info-label">Client Name</span>
                            <span class="order-info-value">${b.name || 'N/A'}</span>
                        </div>
                        <div class="order-info-row">
                            <span class="order-info-label">Email Address</span>
                            <span class="order-info-value">${b.email || 'N/A'}</span>
                            ${b.email ? `<button class="copy-inline-btn" onclick="navigator.clipboard.writeText('${b.email}'); alert('Email Copied!')"><span class="material-symbols-rounded" style="font-size:0.9rem">content_copy</span> copy</button>` : ''}
                        </div>
                        ${b.contact ? `
                        <div class="order-info-row">
                            <span class="order-info-label">Phone / WhatsApp</span>
                            <span class="order-info-value" style="font-weight:700; color:#4ade80;">${b.contact}</span>
                            <button class="copy-inline-btn" onclick="navigator.clipboard.writeText('${b.contact}'); alert('Contact Copied!')"><span class="material-symbols-rounded" style="font-size:0.9rem">content_copy</span> copy</button>
                        </div>
                        ` : ''}
                        ${b.location ? `
                        <div class="order-info-row">
                            <span class="order-info-label">Location</span>
                            <span class="order-info-value">${b.location}</span>
                        </div>
                        ` : ''}
                        <div class="order-info-row">
                            <span class="order-info-label">Brand / IG</span>
                            <span class="order-info-value" style="font-weight:700; color:var(--gold);">${b.brand || 'N/A'}</span>
                            ${b.brand ? `<button class="copy-inline-btn" onclick="navigator.clipboard.writeText('${b.brand}'); alert('Brand Handle Copied!')"><span class="material-symbols-rounded" style="font-size:0.9rem">content_copy</span> copy</button>` : ''}
                        </div>
                        <div style="margin-top:0.4rem">
                            <span class="order-info-label" style="display:block; margin-bottom:0.2rem">Creative Brief / Requirements</span>
                            <div class="order-items-box" style="color:#ccc; font-size:0.85rem; line-height:1.4;">
                                ${b.message || 'No requirements provided.'}
                            </div>
                        </div>
                    </div>
                    <div class="order-actions-col">
                        <div class="order-amount-display" style="color: #3498db;">${b.budget || 'Custom'}</div>
                        <span style="font-size:0.75rem; color:var(--muted); margin-bottom:0.5rem; display:block;">Service: <strong>${b.service}</strong></span>
                        <div class="order-card-buttons">
                            ${showAccept ? `<button class="btn-admin-primary" onclick="window._adminUpdateBookingStatus('${b.id}', 'accepted')" style="background:var(--green); color:#000;">Accept</button>` : ''}
                            ${showReject ? `<button class="btn-admin-secondary" onclick="window._adminUpdateBookingStatus('${b.id}', 'rejected')" style="color:var(--red); border-color:rgba(231,76,60,0.3); background:var(--red-dim);">Reject</button>` : ''}
                            <a href="workflow.html?booking=${b.id}" target="_blank" class="btn-admin-secondary" style="display:inline-flex; align-items:center; justify-content:center; background:var(--gold); color:#000; border:none; padding: 0 0.8rem; height:34px; border-radius:4px; text-decoration:none; font-size:0.78rem; font-weight:700;">Workspace</a>
                            <a href="${waLink}" target="_blank" class="btn-admin-secondary" style="display:inline-flex; align-items:center; justify-content:center; background:#25D366; color:#fff; border:none; padding: 0 0.8rem; height:34px; border-radius:4px; text-decoration:none; font-size:0.78rem; font-weight:700;">WhatsApp</a>
                            <button class="btn-admin-secondary btn-delete" onclick="window._adminDeleteBooking('${b.id}')" style="min-width:34px; padding:0; display:flex; align-items:center; justify-content:center;">
                                <span class="material-symbols-rounded" style="font-size:1.1rem; color:var(--red)">delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

(window as any)._adminUpdateBookingStatus = async (id: string, newStatus: 'accepted' | 'rejected') => {
    try {
        const docRef = doc(db, 'service_bookings', id);
        await updateDoc(docRef, { status: newStatus });
        toast(`Booking status updated to "${newStatus}"`);
        await fetchBookings();
    } catch (err) {
        console.error("Error updating booking status: ", err);
        toast("Failed to update booking status", true);
    }
};

(window as any)._adminDeleteBooking = async (id: string) => {
    if (!confirm("WARNING: Are you sure you want to permanently delete this booking inquiry?")) return;
    try {
        const docRef = doc(db, 'service_bookings', id);
        await deleteDoc(docRef);
        toast("Booking deleted successfully");
        await fetchBookings();
    } catch (err) {
        console.error("Error deleting booking: ", err);
        toast("Failed to delete booking", true);
    }
};

function exportBookingsToCSV() {
    if (!bookings.length) {
        toast("No bookings/leads available to export", true);
        return;
    }

    const filter = ($('#booking-status-filter') as HTMLSelectElement)?.value || 'all';
    const dataToExport = bookings.filter(b => filter === 'all' || b.status === filter);

    if (!dataToExport.length) {
        toast(`No leads found matching filter "${filter}"`, true);
        return;
    }

    const headers = ["Date", "Lead ID", "Name", "Email", "Phone / Contact", "Location", "Brand / IG", "Service", "Budget", "Source", "Status", "Message / Brief"];
    
    const rows = dataToExport.map(b => {
        let dateStr = b.timestamp || '';
        try { dateStr = new Date(b.timestamp).toLocaleString('en-IN'); } catch { }

        return [
            dateStr,
            b.id || '',
            b.name || '',
            b.email || '',
            b.contact || '',
            b.location || '',
            b.brand || '',
            b.service || '',
            b.budget || '',
            b.source || 'Website',
            b.status || 'pending',
            (b.message || '').replace(/"/g, '""').replace(/[\r\n]+/g, ' ')
        ];
    });

    const csvContent = [
        headers.map(h => `"${h}"`).join(","),
        ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.setAttribute("href", url);
    link.setAttribute("download", `chinar-frames-leads-${filter}-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast(`Exported ${dataToExport.length} leads to CSV`);
}

function initBookings() {
    $('#booking-status-filter')?.addEventListener('change', () => {
        renderBookings();
    });

    $('#refresh-bookings-btn')?.addEventListener('click', () => {
        fetchBookings();
    });

    $('#export-bookings-btn')?.addEventListener('click', () => {
        exportBookingsToCSV();
    });
}

// ═══════════════════════════════════════
//  Contact Info
// ═══════════════════════════════════════

function renderContact() {
    (document.getElementById('contact-email') as HTMLInputElement).value = contact.email;
    (document.getElementById('contact-whatsapp') as HTMLInputElement).value = contact.whatsapp;
    (document.getElementById('contact-instagram') as HTMLInputElement).value = contact.instagram;
    (document.getElementById('contact-youtube') as HTMLInputElement).value = contact.youtube;
    (document.getElementById('contact-twitter') as HTMLInputElement).value = contact.twitter;
}

function initContact() {
    $('#contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        contact = {
            email: (document.getElementById('contact-email') as HTMLInputElement).value,
            whatsapp: (document.getElementById('contact-whatsapp') as HTMLInputElement).value,
            instagram: (document.getElementById('contact-instagram') as HTMLInputElement).value,
            youtube: (document.getElementById('contact-youtube') as HTMLInputElement).value,
            twitter: (document.getElementById('contact-twitter') as HTMLInputElement).value,
        };
        saveData('contact', contact);
        toast('Contact info saved');
    });
}

// ═══════════════════════════════════════
//  Site Settings
// ═══════════════════════════════════════

function renderSettings() {
    (document.getElementById('settings-brand') as HTMLInputElement).value = settings.brand;
    (document.getElementById('settings-tagline') as HTMLInputElement).value = settings.tagline;
    (document.getElementById('settings-footer') as HTMLInputElement).value = settings.footer;
}

function initSettings() {
    $('#settings-form').addEventListener('submit', (e) => {
        e.preventDefault();
        settings = {
            brand: (document.getElementById('settings-brand') as HTMLInputElement).value,
            tagline: (document.getElementById('settings-tagline') as HTMLInputElement).value,
            footer: (document.getElementById('settings-footer') as HTMLInputElement).value,
        };
        saveData('settings', settings);

        const newPass = (document.getElementById('settings-password') as HTMLInputElement).value;
        const confirmPass = (document.getElementById('settings-password-confirm') as HTMLInputElement).value;
        if (newPass) {
            if (newPass !== confirmPass) {
                toast('Passwords do not match', true);
                return;
            }
            if (newPass.length < 4) {
                toast('Password must be at least 4 characters', true);
                return;
            }
            password = newPass;
            saveData('password', password);
            (document.getElementById('settings-password') as HTMLInputElement).value = '';
            (document.getElementById('settings-password-confirm') as HTMLInputElement).value = '';
            toast('Settings & password saved');
        } else {
            toast('Settings saved');
        }
    });

    $('#reset-data-btn').addEventListener('click', () => {
        if (!confirm('WARNING: Reset ALL admin data to defaults? This cannot be undone.')) return;
        if (!confirm('Are you really sure?')) return;

        products = [...DEFAULT_PRODUCTS];
        services = [...DEFAULT_SERVICES];
        portfolio = [...DEFAULT_PORTFOLIO];
        pages = [...DEFAULT_PAGES];
        contact = { ...DEFAULT_CONTACT };
        settings = { ...DEFAULT_SETTINGS };
        password = DEFAULT_PASSWORD;

        saveData('products', products);
        saveData('services', services);
        saveData('portfolio', portfolio);
        saveData('pages', pages);
        saveData('contact', contact);
        saveData('settings', settings);
        saveData('password', password);

        refreshAll();
        toast('All data reset to defaults');
    });
}

// ═══════════════════════════════════════
//  Stats
// ═══════════════════════════════════════

function updateStats() {
    const prodEl = $('#stat-products');
    if (prodEl) prodEl.textContent = products.filter(p => p.visible).length.toString();

    const servEl = $('#stat-services');
    if (servEl) servEl.textContent = services.filter(s => s.visible).length.toString();

    const bookingsCount = bookings.filter(b => b.status === 'pending').length;
    const statBookingsEl = document.getElementById('stat-bookings');
    if (statBookingsEl) statBookingsEl.textContent = bookingsCount.toString();
    
    // Live Firestore-linked Stats
    const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
    const totalRev = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.amount || 0), 0);

    const pendingEl = document.getElementById('stat-pending-orders');
    if (pendingEl) pendingEl.textContent = pendingOrdersCount.toString();

    const revenueEl = document.getElementById('stat-revenue');
    if (revenueEl) revenueEl.textContent = `₹${totalRev.toLocaleString('en-IN')}`;
}

// ═══════════════════════════════════════
//  Refresh All
// ═══════════════════════════════════════

function refreshAll() {
    renderProducts();
    renderServices();
    renderPortfolio();
    renderPages();
    renderContact();
    renderSettings();
    
    // Fetch orders and bookings silently to update stats on dashboard
    fetchOrdersSilent();
    fetchBookingsSilent();
}

// ═══════════════════════════════════════
//  Init
// ═══════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initNav();
    initModals();
    initProducts();
    initServices();
    initPortfolio();
    initContact();
    initSettings();
    initOrders();
    initBookings();
});
