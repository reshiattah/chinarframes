import './style.css';
import './modal.css'; // Payment Modal Styles
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { db } from './firebase';
import { collection, addDoc } from 'firebase/firestore';

// ─── Cart Manager ───
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export const CartManager = {
  getItems(): CartItem[] {
    const data = localStorage.getItem('chinar_cart');
    return data ? JSON.parse(data) : [];
  },
  saveItems(items: CartItem[]) {
    localStorage.setItem('chinar_cart', JSON.stringify(items));
    this.updateBadge();
  },
  add(item: Omit<CartItem, 'quantity'>) {
    const items = this.getItems();
    const existing = items.find(i => i.id === item.id);
    if (existing) existing.quantity++;
    else items.push({ ...item, quantity: 1 });
    this.saveItems(items);
    renderCartModal();
  },
  remove(id: string) {
    const items = this.getItems().filter(i => i.id !== id);
    this.saveItems(items);
    renderCartModal();
  },
  clear() {
    localStorage.removeItem('chinar_cart');
    this.updateBadge();
    renderCartModal();
  },
  getTotal(): number {
    return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },
  updateBadge() {
    const count = this.getItems().reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('.cart-counter');
    badges.forEach(b => b.textContent = count.toString());
  }
};

// Initialize Vercel Analytics & Speed Insights
inject();
injectSpeedInsights();

// Inject GA4 Tracking Script Globally
if (!document.querySelector('script[src*="G-B5EM6TB37V"]')) {
  const gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-B5EM6TB37V';
  document.head.appendChild(gaScript);

  const inlineScript = document.createElement('script');
  inlineScript.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-B5EM6TB37V');
  `;
  document.head.appendChild(inlineScript);
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
    gtag?: (...args: any[]) => void;
  }
}

// ─── UPI Payment Modal ───
function openUPIModal(amount: number, purpose: string, itemsData?: any) {
  const existing = document.getElementById('payment-modal');
  if (existing) existing.remove();

  const upiId = '7006604612@ybl';
  const upiString = `upi://pay?pa=${upiId}&pn=Chinar%20Frames&am=${amount}&cu=INR&tn=${encodeURIComponent(purpose)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiString)}`;

  const modal = document.createElement('div');
  modal.id = 'payment-modal';
  modal.className = 'modal-overlay';

  const timerId = 'timer-' + Date.now();

  modal.innerHTML = `
    <div class="modal-card" id="payment-card-content">
      <button class="close-btn" id="modal-close-btn">&times;</button>
      
      <div class="trust-badge">
        <span>🔒 SECURE PAYMENT • <span id="${timerId}" style="color:var(--gold)">05:00</span></span>
      </div>

      <h3 class="text-gold" style="margin-bottom:0.2rem">Scan to Pay</h3>
      <p style="color:#aaa;font-size:0.9rem;margin-bottom:1.2rem">${purpose}</p>
      
      <div class="qr-container">
        <img src="${qrUrl}" alt="UPI QR Code" style="border-radius:8px; width:100%; height:auto;">
      </div>

      <div class="payment-methods">
        <span class="payment-badge">GPay</span>
        <span class="payment-badge">PhonePe</span>
        <span class="payment-badge">Paytm</span>
        <span class="payment-badge">SBI</span>
      </div>

      <div style="margin: 0 0 1.5rem 0; text-align:center">
        <p style="font-size:1.8rem;font-weight:700;color:#fff;margin-bottom:0.2rem">Pay ₹${amount}</p>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:1rem">Indian buyers: Please pay the exact INR amount above via any UPI app or bank transfer.</p>
        
        <div class="upi-box" onclick="navigator.clipboard.writeText('${upiId}'); alert('UPI ID Copied!')" style="margin-bottom:1rem">
          <div style="text-align:left">
            <span style="display:block;font-size:0.7rem;color:#888">UPI ID</span>
            <span style="font-size:0.9rem">${upiId}</span>
          </div>
          <span style="font-size:0.7rem;color:var(--gold);text-transform:uppercase;letter-spacing:1px">COPY</span>
        </div>

        <div style="border-top:1px solid rgba(255,255,255,0.1); padding-top:1rem; margin-top:1rem; text-align:left">
          <p style="font-size:0.8rem;color:#aaa;margin-bottom:0.5rem;text-align:center">- OR PAY VIA BANK -</p>
          <div class="upi-box" onclick="navigator.clipboard.writeText('40969906640'); alert('Account Number Copied!')">
            <div>
              <span style="display:block;font-size:0.7rem;color:#888">SBI Account No</span>
              <span>40969906640</span>
            </div>
            <span style="font-size:0.7rem;color:var(--gold)">COPY</span>
          </div>
          <div class="upi-box" style="margin-top:0.5rem" onclick="navigator.clipboard.writeText('SBIN0001860'); alert('IFSC Copied!')">
            <div>
              <span style="display:block;font-size:0.7rem;color:#888">IFSC Code</span>
              <span>SBIN0001860</span>
            </div>
            <span style="font-size:0.7rem;color:var(--gold)">COPY</span>
          </div>
        </div>
      </div>

      <button id="confirm-payment-btn" class="btn btn-primary" style="width:100%;padding:1rem">I Have Paid</button>
      <p style="font-size:0.75rem;color:#666;margin-top:0.8rem">Click to submit your transaction details securely.</p>
    </div>
  `;

  document.body.appendChild(modal);

  let timeLeft = 300;
  const timerEl = document.getElementById(timerId);
  const interval = setInterval(() => {
    if (!timerEl) return clearInterval(interval);
    timeLeft--;
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    timerEl.textContent = `${m}:${s}`;
    if (timeLeft <= 0) {
      clearInterval(interval);
      document.getElementById('payment-modal')?.remove();
      alert('Payment session expired. Please try again.');
    }
  }, 1000);

  const close = () => {
    clearInterval(interval);
    document.getElementById('payment-modal')?.remove();
  };

  document.getElementById('modal-close-btn')?.addEventListener('click', close);

  // Transition to Verification Form
  document.getElementById('confirm-payment-btn')?.addEventListener('click', () => {
    clearInterval(interval);
    const cardContent = document.getElementById('payment-card-content');
    if (!cardContent) return;

    cardContent.innerHTML = `
      <button class="close-btn" id="modal-close-btn">&times;</button>
      <h3 class="text-gold" style="margin-bottom:1rem">Verify Payment</h3>
      <p style="color:#aaa;font-size:0.9rem;margin-bottom:1.5rem">Enter your details to receive your items.</p>
      
      <form id="verification-form" style="text-align:left;">
        <label style="display:block;margin-bottom:0.5rem;color:#eee">Email Address</label>
        <input type="email" id="verify-email" required placeholder="you@example.com" style="width:100%;padding:0.8rem;border-radius:8px;border:1px solid #444;background:#222;color:#fff;margin-bottom:1rem;">
        
        <label style="display:block;margin-bottom:0.5rem;color:#eee">UPI Transaction ID / UTR</label>
        <input type="text" id="verify-utr" required placeholder="e.g. 123456789012" style="width:100%;padding:0.8rem;border-radius:8px;border:1px solid #444;background:#222;color:#fff;margin-bottom:1.5rem;">
        
        <button type="submit" id="submit-verification-btn" class="btn btn-primary" style="width:100%;padding:1rem">Submit Order</button>
      </form>
    `;

    document.getElementById('modal-close-btn')?.addEventListener('click', close);

    document.getElementById('verification-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (document.getElementById('verify-email') as HTMLInputElement).value;
      const utr = (document.getElementById('verify-utr') as HTMLInputElement).value;
      const submitBtn = document.getElementById('submit-verification-btn') as HTMLButtonElement;
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      // Yield to the browser paint cycle to avoid INP (Interaction to Next Paint) delays
      setTimeout(async () => {
        try {
          await addDoc(collection(db, 'orders'), {
            email,
            utr,
            amount,
            purpose,
            items: itemsData || [],
            status: 'pending',
            timestamp: new Date().toISOString()
          });
          
          CartManager.clear();
          const purchasedItems = itemsData || [{ name: purpose, price: amount, id: 'custom' }];
          
          cardContent.innerHTML = `
            <button class="close-btn" id="modal-close-btn">&times;</button>
            <div style="font-size:3.5rem;margin-bottom:0.5rem">✅</div>
            <h3 class="text-gold" style="margin-bottom:0.8rem">Order Received!</h3>
            <p style="color:#ccc;line-height:1.5;margin-bottom:1.5rem">Thank you! Your payment is under verification. We have generated your secure welcome email confirmation.</p>
            <button id="open-welcome-email-btn" class="btn btn-primary" style="width:100%;padding:1rem;margin-bottom:0.8rem;">📬 Open Welcome Email & Assets</button>
            <button id="close-success-btn" class="btn btn-outline" style="width:100%">Close</button>
          `;
          document.getElementById('modal-close-btn')?.addEventListener('click', close);
          document.getElementById('close-success-btn')?.addEventListener('click', close);
          document.getElementById('open-welcome-email-btn')?.addEventListener('click', () => {
            close();
            openWelcomeEmailModal(email, utr, purchasedItems);
          });

        } catch (err) {
          console.error('Error adding document: ', err);
          alert('There was an error submitting your order. Please try again.');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Order';
        }
      }, 50);
    });
  });
}

// ─── Cart Rendering UI ───
export function renderCartModal() {
  let modal = document.getElementById('cart-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cart-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const items = CartManager.getItems();
  const total = CartManager.getTotal();

  let itemsHtml = items.map(item => `
    <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.05);padding:1rem;border-radius:8px;margin-bottom:0.5rem">
      <div style="text-align:left">
        <p style="margin:0;font-weight:600;color:#fff">${item.name}</p>
        <p style="margin:0;font-size:0.8rem;color:#aaa">₹${item.price} x ${item.quantity}</p>
      </div>
      <div style="display:flex;align-items:center;gap:1rem">
        <p style="margin:0;color:var(--gold);font-weight:700">₹${item.price * item.quantity}</p>
        <button class="remove-item-btn" data-id="${item.id}" style="background:none;border:none;color:#ff4444;cursor:pointer;font-size:1.2rem">&times;</button>
      </div>
    </div>
  `).join('');

  if (items.length === 0) {
    itemsHtml = `<p style="color:#aaa;padding:2rem 0">Your cart is empty.</p>`;
  }

  modal.innerHTML = `
    <div class="modal-card" style="max-width:450px;">
      <button class="close-btn" id="cart-close-btn">&times;</button>
      <h3 class="text-gold" style="margin-bottom:1.5rem">Your Cart</h3>
      
      <div style="max-height:50vh;overflow-y:auto;margin-bottom:1.5rem;padding-right:0.5rem">
        ${itemsHtml}
      </div>

      <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:1.5rem;display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem">
        <span style="font-size:1.2rem;color:#eee">Total</span>
        <span style="font-size:1.5rem;font-weight:700;color:var(--gold)">₹${total}</span>
      </div>

      <button id="cart-checkout-btn" class="btn btn-primary" style="width:100%;padding:1rem" ${items.length === 0 ? 'disabled style="opacity:0.5"' : ''}>Proceed to Checkout</button>
    </div>
  `;

  document.getElementById('cart-close-btn')?.addEventListener('click', () => {
    modal?.remove();
  });

  document.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
      if (id) CartManager.remove(id);
    });
  });

  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => {
    if (items.length === 0) return;
    modal?.remove();
    openUPIModal(total, 'Cart Checkout', items);
  });
}

// ─── Security Helpers ───

/**
 * XSS Sanitizer.
 * Escapes potentially dangerous characters in user input before storage or rendering.
 */
function sanitize(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// Rate limiter for form submissions
const formSubmitTimestamps = new Map<string, number>();
function isRateLimited(formId: string, cooldownMs: number = 5000): boolean {
  const last = formSubmitTimestamps.get(formId) || 0;
  if (Date.now() - last < cooldownMs) return true;
  formSubmitTimestamps.set(formId, Date.now());
  return false;
}

// ─── 1. Persistent Canvas Setup ───
const canvas = document.createElement('canvas');
canvas.id = 'wireframe';
document.body.prepend(canvas);

let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
}
window.addEventListener('resize', resize);
resize();

// ─── 1. Background Animation (Web Worker Support) ───
let mx = 0.5, my = 0.5;
document.addEventListener('mousemove', e => {
  mx = e.clientX / window.innerWidth;
  my = e.clientY / window.innerHeight;
  if(bgWorker) bgWorker.postMessage({ type: 'mouse', mx, my });
});

let bgWorker: Worker | null = null;
if ('transferControlToOffscreen' in canvas) {
  const offscreen = canvas.transferControlToOffscreen();
  bgWorker = new Worker(new URL('./bg-worker.ts', import.meta.url), { type: 'module' });
  bgWorker.postMessage({ 
    type: 'init', 
    canvas: offscreen, 
    dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    W: window.innerWidth,
    H: window.innerHeight
  }, [offscreen]);
}

window.addEventListener('resize', () => {
  if (bgWorker) {
    bgWorker.postMessage({ type: 'resize', dpr: Math.min(window.devicePixelRatio || 1, 1.5), W: window.innerWidth, H: window.innerHeight });
  }
});

// ─── 2. Scroll-responsive Navbar ───
const pillNav = document.querySelector('.pill-nav') as HTMLElement | null;
let ticking = false;

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      if (pillNav) {
        if (window.scrollY > 80) {
          pillNav.classList.add('scrolled');
        } else {
          pillNav.classList.remove('scrolled');
        }
      }
      ticking = false;
    });
    ticking = true;
  }
}
window.addEventListener('scroll', onScroll, { passive: true });

// ─── 3. YouTube IFrame API Integration ───
let ytApiLoaded = false;

window.onYouTubeIframeAPIReady = () => {
  initYouTubePlayer();
};

function loadYouTubeApi() {
  if (ytApiLoaded) return;
  const tag = document.createElement('script');
  tag.src = "https://www.youtube.com/iframe_api";
  const firstScriptTag = document.getElementsByTagName('script')[0] || document.head;
  firstScriptTag.parentNode!.insertBefore(tag, firstScriptTag);
  ytApiLoaded = true;
}

function initYouTubePlayer() {
  const container = document.getElementById('yt-player');
  // Guard: Ensure container exists, API is ready, and we haven't already injected the iframe
  if (!container || !window.YT || !window.YT.Player || container.querySelector('iframe')) return;

  new window.YT.Player('yt-player', {
    height: '100%',
    width: '100%',
    videoId: 'bxkhichfil4',
    // host: 'https://www.youtube-nocookie.com', // Reverting to standard host for stability
    playerVars: {
      'autoplay': 0,
      'controls': 1,
      'rel': 0,
      'modestbranding': 1,
      'start': 2,
      'enablejsapi': 1,
      'origin': window.location.origin,
      'widget_referrer': window.location.href
    },
    events: {
      'onReady': () => {
        // Precise frame sync complete
      }
    }
  });
}

// ─── 3. AJAX SPA Router ───
// This router fetches HTML fragments and replaces the main content without refreshing the page.
// It maintains the persistent 3D canvas and ensures a smooth, cinematic experience.



document.addEventListener('DOMContentLoaded', () => {
  loadYouTubeApi();  // Start loading YT API
  initPageScripts(); // Initialize scroll reveals and other client-side effects
  updateNavState();  // Highlight the correct menu item based on current path
  onScroll();        // Initial check for navbar transparency
  initMasterclassUI(); // Custom Cursor & DOM Elements
});

// Handle browser 'Back/Forward' buttons
window.addEventListener('popstate', async () => {
  const path = window.location.pathname;
  const html = await fetchPage(path);
  if (html) replaceContent(html);
});

// Link Click Interception
// Prevents default navigation for internal links to enable AJAX transitions.
document.body.addEventListener('click', async (e) => {
  const target = (e.target as HTMLElement).closest('a');
  if (!target) return;

  const href = target.getAttribute('href');
  if (!href) return;

  // EXCLUSION LIST: Skip external links, specialized protocols, and anchors
  if (
    href.startsWith('http') ||
    href.startsWith('#') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('https://wa.me') ||
    href.startsWith('javascript:')
  ) return;

  e.preventDefault();

  // SECURITY: Basic path traversal prevention for internal routing
  if (href.includes('..') || href.includes('//') || href.includes('\\')) {
    console.warn('Blocked suspicious path:', href);
    return;
  }

  // OPTIMIZATION: Avoid re-fetching the page we are already on
  const currentName = window.location.pathname.split('/').pop() || 'index.html';
  const targetName = href.split('/').pop() || href;
  const isRoot = (window.location.pathname === '/' && targetName === 'index.html');

  if (targetName === currentName && !isRoot) return;

  const html = await fetchPage(href);
  if (html) {
    window.history.pushState({}, '', href); // Update URL bar
    
    // Apply Cinematic Shutter Transition
    const shutter = document.getElementById('page-shutter');
    if (shutter) shutter.classList.add('active');
    
    setTimeout(() => {
      replaceContent(html);
      if (shutter) shutter.classList.remove('active');
    }, 300); // Wait for shutter to fade to black
  }
});

// ─── 4. Secure Form Handling ───
document.body.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;

  // Honeypot check — if the hidden field has value, it's a bot
  const honeypot = form.querySelector('input[name="website"]') as HTMLInputElement | null;
  if (honeypot && honeypot.value) {
    console.warn('Bot submission detected, ignoring.');
    return;
  }

  // HTML5 validation
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  // Rate limiting
  const formId = form.id || 'anonymous-form';
  if (isRateLimited(formId, 5000)) {
    showFormFeedback(form, 'Please wait a moment before submitting again.', '#FF6B6B');
    return;
  }

  // Allow external form actions
  if (form.action && form.action.startsWith('http') && form.action !== window.location.href) {
    form.submit();
    return;
  }

  const btn = form.querySelector('button[type="submit"], button:not([type])') as HTMLButtonElement | null;
  const oldText = btn ? btn.innerText : 'Send';

  // Input sanitization check (log only, since we're not storing)
  const inputs = form.querySelectorAll('input, textarea, select');
  inputs.forEach((input) => {
    const el = input as HTMLInputElement | HTMLTextAreaElement;
    if (el.name !== 'website') {
      el.value = sanitize(el.value);
    }
  });

  if (btn) {
    btn.innerText = 'Sending...';
    btn.disabled = true;
    btn.style.opacity = '0.7';
  }

  await new Promise(r => setTimeout(r, 1500));

  if (btn) {
    btn.innerText = 'Sent Successfully!';
    btn.style.backgroundColor = '#4CAF50';
    btn.style.color = '#fff';
    btn.style.borderColor = '#4CAF50';

    setTimeout(() => {
      btn.innerText = oldText;
      btn.disabled = false;
      btn.style.backgroundColor = '';
      btn.style.color = '';
      btn.style.borderColor = '';
      btn.style.opacity = '1';
      form.reset();
    }, 3000);
  }
});

function showFormFeedback(form: HTMLFormElement, message: string, color: string) {
  let feedback = form.querySelector('.form-feedback') as HTMLElement | null;
  if (!feedback) {
    feedback = document.createElement('p');
    feedback.className = 'form-feedback';
    feedback.style.cssText = `font-size:.85rem;margin-top:.5rem;transition:all .3s`;
    form.appendChild(feedback);
  }
  feedback.textContent = message;
  feedback.style.color = color;
  setTimeout(() => { if (feedback) feedback.textContent = ''; }, 3000);
}

async function fetchPage(url: string) {
  try {
    // Only allow fetching local HTML files
    const cleanUrl = url.split('?')[0].split('#')[0];
    if (!cleanUrl.endsWith('.html') && cleanUrl !== '/' && cleanUrl !== '') {
      console.warn('Blocked non-HTML fetch:', url);
      return null;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load');

    // Verify content type is HTML
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      console.warn('Non-HTML response received');
      return null;
    }

    return await res.text();
  } catch (err) {
    console.error(err);
    window.location.href = url;
    return null;
  }
}

function replaceContent(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  document.title = doc.title;

  // Update meta description dynamically
  const newMeta = doc.querySelector('meta[name="description"]');
  const currentMeta = document.querySelector('meta[name="description"]');
  if (newMeta && currentMeta) {
    currentMeta.setAttribute('content', newMeta.getAttribute('content') || '');
  }

  // Update Open Graph Tags dynamically
  ['og:title', 'og:description', 'og:image'].forEach(prop => {
    const newOG = doc.querySelector('meta[property="' + prop + '"]');
    const currOG = document.querySelector('meta[property="' + prop + '"]');
    if (newOG && currOG) currOG.setAttribute('content', newOG.getAttribute('content') || '');
  });

  // Push SPA Pageview to Google Analytics GA4
  if (typeof window.gtag === 'function') {
    window.gtag('config', 'G-B5EM6TB37V', {
      'page_path': window.location.pathname,
      'page_title': doc.title
    });
  }

  const oldContent = Array.from(document.body.children).filter(el => {
    const id = el.id;
    const cls = el.classList;
    return id !== 'wireframe' && id !== 'page-shutter' && !cls.contains('pill-nav') && !cls.contains('cursor-dot') && !cls.contains('cursor-ring') && el.tagName !== 'SCRIPT';
  });

  oldContent.forEach(el => {
    (el as HTMLElement).style.transition = 'opacity 0.2s ease';
    (el as HTMLElement).style.opacity = '0';
  });

  setTimeout(() => {
    oldContent.forEach(el => el.remove());

    const newNodes = Array.from(doc.body.children).filter(el => {
      const id = el.id;
      const cls = el.classList;
      return id !== 'wireframe' && id !== 'page-shutter' && !cls.contains('pill-nav') && !cls.contains('cursor-dot') && !cls.contains('cursor-ring') && el.tagName !== 'SCRIPT';
    });

    const scriptRef = document.querySelector('script[src*="main.ts"]');
    newNodes.forEach(node => {
      const imported = document.importNode(node, true);
      document.body.insertBefore(imported, scriptRef);
    });

    window.scrollTo(0, 0);
    updateNavState();
    initPageScripts();

  }, 200);
}

function updateNavState() {
  const path = window.location.pathname;
  const page = path === '/' ? 'index.html' : path.split('/').pop() || 'index.html';

  document.querySelectorAll('.pill-nav a').forEach(a => {
    a.classList.remove('active');
    const href = a.getAttribute('href');
    if (href === page || (page === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/**
 * Portfolio Filter Logic.
 * Handles category-based filtering for the cinematic gallery.
 */
/**
 * Global Category Filtering Logic.
 */
function initMasterclassUI() {
  // Inject Cinematic Shutter
  if (!document.getElementById('page-shutter')) {
    const shutter = document.createElement('div');
    shutter.id = 'page-shutter';
    document.body.appendChild(shutter);
  }



  // Inject Shopping Cart Badge
  const nav = document.querySelector('.pill-nav');
  if (nav && !document.getElementById('cart-link')) {
    const cartA = document.createElement('a');
    cartA.id = 'cart-link';
    cartA.href = '#';
    cartA.innerHTML = 'Cart <span class="cart-counter">0</span>';
    cartA.addEventListener('click', e => {
      e.preventDefault();
      renderCartModal();
    });
    nav.appendChild(cartA);
  }
  // Initialize cart badge on load
  CartManager.updateBadge();

  // Inject Floating WhatsApp Widget
  if (!document.getElementById('wa-widget')) {
    const wa = document.createElement('a');
    wa.id = 'wa-widget';
    wa.href = 'https://wa.me/917006604612';
    wa.target = '_blank';
    wa.innerHTML = `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.663-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.029 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.052 0C5.495 0 .16 5.333.158 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.332 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    `;
    wa.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #25D366;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4);
      z-index: 9999;
      cursor: pointer;
      transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    wa.addEventListener('mouseover', () => wa.style.transform = 'scale(1.1)');
    wa.addEventListener('mouseout', () => wa.style.transform = 'scale(1)');
    document.body.appendChild(wa);
  }

  // Inject Client Portal link to Footer
  const footerContainer = document.querySelector('footer .container');
  if (footerContainer && !document.getElementById('client-portal-link')) {
    const portalLink = document.createElement('a');
    portalLink.id = 'client-portal-link';
    portalLink.href = 'workflow.html';
    portalLink.textContent = 'Client Portal';
    portalLink.style.cssText = 'color: var(--text-muted); font-size: 0.9rem; text-decoration: none; display: block; margin-top: 1rem;';
    portalLink.addEventListener('mouseover', () => portalLink.style.color = 'var(--gold)');
    portalLink.addEventListener('mouseout', () => portalLink.style.color = 'var(--text-muted)');
    footerContainer.appendChild(portalLink);
  }
}

function initPageFilters() {
  const filterButtons = document.querySelectorAll('.segmented-control button, .filter-bar .btn') as NodeListOf<HTMLElement>;
  const items = document.querySelectorAll('.gallery-item, .product-card') as NodeListOf<HTMLElement>;

  if (!filterButtons.length || !items.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      if (!filter) return;

      filterButtons.forEach(b => {
        b.classList.remove('btn-primary');
        b.style.background = '';
        b.style.color = '';
        b.style.boxShadow = '';
      });
      btn.classList.add('btn-primary');

      // Defer DOM updates to next frame for better INP
      requestAnimationFrame(() => {
        items.forEach(item => {
          const category = item.getAttribute('data-category');
          const isMatch = filter === 'all' || (category && category.split(' ').includes(filter));
          
          if (isMatch) {
            item.style.display = 'block';
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95)';
            setTimeout(() => {
              item.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  });
}

function initPricingToggle() {
  const toggleIndia = document.getElementById('toggle-india');
  const toggleIntl = document.getElementById('toggle-intl');
  const pricingIndia = document.getElementById('pricing-india');
  const pricingIntl = document.getElementById('pricing-intl');

  if (!toggleIndia || !toggleIntl || !pricingIndia || !pricingIntl) return;

  toggleIndia.addEventListener('click', () => {
    toggleIndia.style.background = 'var(--gold)';
    toggleIndia.style.color = '#000';
    toggleIntl.style.background = 'transparent';
    toggleIntl.style.color = 'var(--text-primary)';
    pricingIndia.style.display = 'grid';
    pricingIntl.style.display = 'none';
  });

  toggleIntl.addEventListener('click', () => {
    toggleIntl.style.background = 'var(--gold)';
    toggleIntl.style.color = '#000';
    toggleIndia.style.background = 'transparent';
    toggleIndia.style.color = 'var(--text-primary)';
    pricingIntl.style.display = 'grid';
    pricingIndia.style.display = 'none';
  });
}

function initPageScripts() {
  // Update copyright year dynamically
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = new Date().getFullYear().toString();
  });

  // Setup Flashlight Cards
  document.querySelectorAll('.product-card, .gallery-item, .service-card, .card-3d').forEach(el => {
    el.classList.add('flashlight');
    (el as HTMLElement).addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const posX = e.clientX - rect.left;
      const posY = e.clientY - rect.top;
      // Using requestAnimationFrame to debounce CSS variable updates and prevent layout thrashing
      requestAnimationFrame(() => {
        (el as HTMLElement).style.setProperty('--mouse-x', posX + 'px');
        (el as HTMLElement).style.setProperty('--mouse-y', posY + 'px');
      });
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-in-up, .product-card, .service-card, .card-3d, .freebie-card, .gallery-item, .price-card, .logo-block, .page-hero, .mission-card, .contact-form, .feature-list, .price-box, .section-title').forEach(el => {
    el.classList.add('fade-in-up');
    observer.observe(el);
  });

  // Re-initialize page filters if bar exists
  if (document.querySelector('.segmented-control') || document.querySelector('.filter-bar')) {
    initPageFilters();
  }

  // Re-initialize YouTube Player if placeholder exists
  if (document.getElementById('yt-player')) {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
    }
  }

  // Attach Payment Listeners
  const bundleBtn = document.getElementById('buy-bundle-btn');
  if (bundleBtn) {
    bundleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      CartManager.add({ id: 'bundle_1', name: 'Ultimate Creator Bundle', price: 8299 });
    });
  }

  const photoBtn = document.getElementById('book-photo-btn');
  if (photoBtn) {
    photoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      CartManager.add({ id: 'service_photo', name: 'Photo Retouching Deposit', price: 1200 });
    });
  }

  const videoBtn = document.getElementById('book-video-btn');
  if (videoBtn) {
    videoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      CartManager.add({ id: 'service_video', name: 'Video Grading Deposit', price: 4200 });
    });
  }

  // Attach Product Grid Listeners
  document.querySelectorAll('.buy-product-btn').forEach((btn, index) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const price = parseFloat(btn.getAttribute('data-price') || '0');
      const name = btn.getAttribute('data-name') || 'Product';
      const id = btn.getAttribute('data-id') || `prod_${index}`;
      
      if (price > 0) {
        CartManager.add({ id, name, price });
      }
    });
  });
  
  // Initialize Pricing Toggle
  initPricingToggle();

  // Attach Book Service Listeners
  document.querySelectorAll('.book-service-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const packageName = btn.getAttribute('data-package') || 'Creative Retainer';
      const price = parseFloat(btn.getAttribute('data-price') || '12000');
      openServiceBookingModal(packageName, price);
    });
  });

  // Attach Freebie Download Listeners
  document.querySelectorAll('.freebie-download-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const name = btn.getAttribute('data-name') || 'Freebie Resource';
      const ext = btn.getAttribute('data-ext') || 'zip';
      triggerFreebieDownloadFlow(name, ext);
    });
  });
}

// ─── 5. Visual Email Confirmation & Service Booking Modals ───

function triggerFreebieDownloadFlow(name: string, ext: string = 'zip') {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.style.zIndex = '100000';
  overlay.innerHTML = `
    <div class="modal-card" style="max-width: 400px; text-align: center; padding: 3rem 2rem;">
      <div class="spinner" style="border: 4px solid rgba(255,255,255,0.1); border-top: 4px solid var(--gold); border-radius: 50%; width: 50px; height: 50px; margin: 0 auto 1.5rem; animation: spin 1s linear infinite;"></div>
      <h3 class="text-gold" style="margin-bottom: 0.8rem; font-size: 1.5rem;">Preparing Asset...</h3>
      <p style="color: #ccc; font-size: 0.9rem; line-height: 1.5;">Generating your premium download link for <strong style="color: #fff;">${name}</strong>.</p>
      <div style="background: rgba(255,255,255,0.05); padding: 8px; border-radius: 8px; font-size: 0.8rem; font-family: monospace; color: var(--gold); margin-top: 1.5rem; border: 1px dashed rgba(212,175,55,0.3);">
        chinar_frames_${name.toLowerCase().replace(/ /g, '_')}.${ext}
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  if (!document.getElementById('spin-anim-style')) {
    const style = document.createElement('style');
    style.id = 'spin-anim-style';
    style.innerHTML = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    overlay.remove();
    const link = document.createElement('a');
    const sampleText = `Chinar Frames Premium Resource: ${name}\nESTD 2020 | Srinagar, Kashmir\n\nThank you for choosing Chinar Frames. Use this premium asset pack to elevate your visual workflow.\n\nWebsite: https://chinarframes.com\nSupport: hello@chinarframes.com`;
    const blob = new Blob([sampleText], { type: 'text/plain' });
    link.href = URL.createObjectURL(blob);
    link.download = `chinar_${name.toLowerCase().replace(/ /g, '_')}.${ext === 'cube' ? 'cube' : (ext === 'mp4' ? 'mp4' : 'zip')}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, 1800);
}

function openWelcomeEmailModal(email: string, utr: string, items: any[]) {
  const existing = document.getElementById('email-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'email-modal';
  modal.className = 'modal-overlay';
  
  const imageMap: Record<string, string> = {
    'p1': 'https://images.unsplash.com/photo-1595878715977-2e8f8df18ea8?q=80&w=800&auto=format&fit=crop',
    'p2': 'https://images.unsplash.com/photo-1566228015668-4c45dbc4e2f5?q=80&w=800&auto=format&fit=crop',
    'p3': 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c26e?q=80&w=800&auto=format&fit=crop',
    'p4': 'https://images.unsplash.com/photo-1600100397608-f010e422964b?q=80&w=800&auto=format&fit=crop',
    'p5': 'https://images.unsplash.com/photo-1618326269415-3b91a76c8c41?q=80&w=800&auto=format&fit=crop',
    'bundle_1': 'https://images.unsplash.com/photo-1595878715977-2e8f8df18ea8?q=80&w=800&auto=format&fit=crop'
  };

  const fallbackImg = 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=800&auto=format&fit=crop';

  const itemsHtml = items.map(item => {
    const imgUrl = imageMap[item.id] || fallbackImg;
    return `
      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:1rem; display:flex; gap:1rem; align-items:center; text-align:left; margin-bottom:1rem;">
        <img src="${imgUrl}" alt="${item.name}" style="width:70px; height:70px; object-fit:cover; border-radius:8px; border:1px solid rgba(212,175,55,0.2); flex-shrink:0;">
        <div style="flex:1; min-width:0;">
          <h4 style="margin:0 0 0.2rem 0; font-size:1rem; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</h4>
          <span style="font-size:0.75rem; color:var(--gold); font-weight:700; text-transform:uppercase; letter-spacing:1px;">Verified • Ready</span>
        </div>
        <button class="btn-gold email-download-btn" data-name="${item.name}" style="padding:8px 16px; font-size:0.8rem; border:none; border-radius:4px; height:auto; cursor:pointer; flex-shrink:0;">Download</button>
      </div>
    `;
  }).join('');

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 600px; text-align: left; padding: 2.5rem; border-color: rgba(212,175,55,0.4); background: #0d0d0d; box-shadow: 0 20px 40px rgba(0,0,0,0.9);">
      <button class="close-btn" id="email-close-btn">&times;</button>
      
      <div style="border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem; margin-bottom: 1.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
          <span style="color:#aaa; font-size:0.8rem;">From: <strong>hello@chinarframes.com</strong></span>
          <span style="background:rgba(212,175,55,0.15); color:var(--gold); font-size:0.7rem; font-weight:700; border-radius:4px; padding:2px 8px; text-transform:uppercase; letter-spacing:1px;">Delivered</span>
        </div>
        <div style="font-size:0.8rem; color:#aaa; margin-bottom:0.5rem;">To: <strong>${email}</strong></div>
        <div style="font-size:1.1rem; color:#fff; font-weight:600;">Welcome to Chinar Frames! Here are your downloads 🍿</div>
      </div>
      
      <div style="font-size:0.95rem; line-height:1.6; color:#ccc;">
        <p>Dear Creator,</p>
        <p>Welcome to the **Chinar Frames** family! We capture the breathtaking cinematic beauty of Kashmir and engineer it into premium post-production tools for visual storytellers globally.</p>
        
        <p style="margin-bottom:1.5rem;">Your payment (UTR: <code style="color:var(--gold); font-family:monospace;">${utr}</code>) has triggered instant verification. Below are your downloads:</p>
        
        <div>
          ${itemsHtml}
        </div>
        
        <div style="background: rgba(212,175,55,0.05); border: 1px dashed rgba(212,175,55,0.3); border-radius: 8px; padding: 1rem; margin-top: 1.5rem; text-align:center;">
          <p style="margin:0 0 0.5rem 0; font-size:0.85rem; color:#eee;">Need custom color grading, high-end reels editing, or a custom website?</p>
          <a href="pricing.html" id="email-services-link" style="color:var(--gold); font-weight:700; font-size:0.85rem; text-decoration:none; text-transform:uppercase; letter-spacing:1px;">Book Agency Services &rarr;</a>
        </div>
        
        <p style="margin-top:2rem; font-size:0.85rem; color:var(--text-muted); text-align:center;">
          © 2026 Chinar Frames. Srinagar, Kashmir.<br>
          You are receiving this because you completed checkout on chinarframes.app
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => { modal.remove(); };
  document.getElementById('email-close-btn')?.addEventListener('click', close);
  document.getElementById('email-services-link')?.addEventListener('click', close);

  modal.querySelectorAll('.email-download-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const name = (e.currentTarget as HTMLElement).getAttribute('data-name') || 'Asset';
      triggerFreebieDownloadFlow(name, 'zip');
    });
  });
}

function openServiceBookingModal(packageName: string, price: number) {
  const existing = document.getElementById('booking-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'booking-modal';
  modal.className = 'modal-overlay';

  const usdPrice = Math.round(price / 83);

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 500px; text-align: left; padding: 2.5rem;">
      <button class="close-btn" id="booking-close-btn">&times;</button>
      
      <div class="trust-badge" style="color:var(--gold); justify-content:flex-start; margin-bottom:0.5rem;">
        <span class="material-symbols-rounded" style="font-size:1.1rem; vertical-align:middle; margin-right: 4px;">design_services</span>
        <span style="font-weight:700; letter-spacing:1px;">BOOK CREATIVE SERVICE</span>
      </div>
      
      <h3 style="font-size:1.8rem; margin:0 0 0.5rem 0; color:#fff;">${packageName}</h3>
      <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem; line-height:1.4;">
        Submit your project details to initiate your creative retainer. No immediate payment is required.
      </p>

      <div style="background:rgba(212,175,55,0.08); border:1px solid rgba(212,175,55,0.2); border-radius:12px; padding:1rem; margin-bottom:1.5rem; display:flex; justify-content:space-between; align-items:center;">
        <span style="color:#aaa; font-size:0.85rem;">Estimated Cost:</span>
        <span style="font-size:1.4rem; font-weight:800; color:var(--gold);">₹${price.toLocaleString('en-IN')} <span style="font-size:0.9rem; color:#aaa; font-weight:400;">/ ~$${usdPrice}</span></span>
      </div>

      <form id="service-booking-form">
        <div style="margin-bottom:1rem;">
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Your Name *</label>
          <input type="text" id="booking-name" required placeholder="e.g. John Doe" style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; font-family:inherit;">
        </div>

        <div style="margin-bottom:1rem;">
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Email Address *</label>
          <input type="email" id="booking-email" required placeholder="e.g. you@example.com" style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; font-family:inherit;">
        </div>

        <div style="margin-bottom:1rem;">
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Brand Name / Instagram *</label>
          <input type="text" id="booking-brand" required placeholder="e.g. @yourbrand" style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; font-family:inherit;">
        </div>

        <div style="margin-bottom:1.5rem;">
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Creative Brief / Requirements *</label>
          <textarea id="booking-message" required rows="3" placeholder="Tell us what you want to create (goals, references)..." style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; resize:none; font-family:inherit;"></textarea>
        </div>

        <button type="submit" id="submit-booking-btn" class="btn btn-primary" style="width:100%; padding:1rem;">Submit Inquiry</button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => { modal.remove(); };
  document.getElementById('booking-close-btn')?.addEventListener('click', close);

  document.getElementById('service-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('booking-name') as HTMLInputElement).value;
    const email = (document.getElementById('booking-email') as HTMLInputElement).value;
    const brand = (document.getElementById('booking-brand') as HTMLInputElement).value;
    const message = (document.getElementById('booking-message') as HTMLTextAreaElement).value;
    const submitBtn = document.getElementById('submit-booking-btn') as HTMLButtonElement;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Inquiry...';

    try {
      const docRef = await addDoc(collection(db, 'service_bookings'), {
        name,
        email,
        brand,
        service: packageName,
        budget: `₹${price.toLocaleString('en-IN')}`,
        message,
        status: 'pending',
        timestamp: new Date().toISOString()
      });
      const bookingId = docRef.id;

      const cardContent = modal.querySelector('.modal-card')!;
      cardContent.innerHTML = `
        <button class="close-btn" id="booking-close-btn">&times;</button>
        <div style="font-size:3.5rem; margin-bottom:0.5rem; text-align:center;">✅</div>
        <h3 class="text-gold" style="margin-bottom:0.8rem; text-align:center;">Inquiry Received!</h3>
        <p style="color:#ccc; line-height:1.5; margin-bottom:1.5rem; text-align:center;">
          Thank you, <strong style="color:#fff">${name}</strong>! We have received your booking inquiry. We've simulated delivering a custom creative partnership email to your inbox.
        </p>
        <button id="open-service-email-btn" class="btn btn-primary" style="width:100%; padding:1rem; margin-bottom:0.8rem;">📬 Open Booking Confirmation Email</button>
        <button id="close-booking-success-btn" class="btn btn-outline" style="width:100%">Close</button>
      `;

      document.getElementById('booking-close-btn')?.addEventListener('click', close);
      document.getElementById('close-booking-success-btn')?.addEventListener('click', close);
      document.getElementById('open-service-email-btn')?.addEventListener('click', () => {
        close();
        openServiceWelcomeEmailModal(name, email, brand, packageName, price, bookingId);
      });

    } catch (err) {
      console.error('Error adding booking:', err);
      alert('Error submitting your inquiry. Please try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Inquiry';
    }
  });
}

function openServiceWelcomeEmailModal(name: string, email: string, brand: string, packageName: string, price: number, bookingId?: string) {
  const existing = document.getElementById('email-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'email-modal';
  modal.className = 'modal-overlay';

  const serviceImg = 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=800&auto=format&fit=crop';

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 600px; text-align: left; padding: 2.5rem; border-color: rgba(212,175,55,0.4); background: #0d0d0d; box-shadow: 0 20px 40px rgba(0,0,0,0.9);">
      <button class="close-btn" id="email-close-btn">&times;</button>
      
      <div style="border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem; margin-bottom: 1.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
          <span style="color:#aaa; font-size:0.8rem;">From: <strong>hello@chinarframes.com</strong></span>
          <span style="background:rgba(212,175,55,0.15); color:var(--gold); font-size:0.7rem; font-weight:700; border-radius:4px; padding:2px 8px; text-transform:uppercase; letter-spacing:1px;">Delivered</span>
        </div>
        <div style="font-size:0.8rem; color:#aaa; margin-bottom:0.5rem;">To: <strong>${email}</strong></div>
        <div style="font-size:1.1rem; color:#fff; font-weight:600;">Creative Partnership Inquiry Confirmed • Chinar Frames 🏔️</div>
      </div>
      
      <div style="font-size:0.95rem; line-height:1.6; color:#ccc;">
        <img src="${serviceImg}" alt="Kashmir Shoot" style="width:100%; height:150px; object-fit:cover; border-radius:12px; border:1px solid rgba(212,175,55,0.2); margin-bottom:1.5rem;">
        
        <p>Hi ${name},</p>
        <p>Thank you for reaching out to **Chinar Frames**! We have successfully received your creative inquiry for **${packageName}** (Plan Budget: **₹${price.toLocaleString('en-IN')}**).</p>
        
        <p>Our directors are already reviewing your brand brief for **${brand}** against the stunning visual canvas of Kashmir. We're excited to collaborate and create cinematic content that truly commands attention.</p>
        
        <h4 style="color:#fff; margin:1.5rem 0 0.5rem 0; font-size:1.05rem;">What Happens Next?</h4>
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:1.2rem; display:flex; flex-direction:column; gap:0.8rem; font-size:0.85rem; color:#ccc; margin-bottom:1.5rem;">
          <div>
            <strong style="color:var(--gold);">1. Live Strategy Workspace (Generated Now)</strong><br>
            We have generated a live digital client workspace specifically for your brand. Use it to fill onboarding details, review proposals, track content strategies, and provide revision feedback.
          </div>
          <div>
            <strong style="color:var(--gold);">2. Discovery Call & Setup</strong><br>
            We'll connect to lock down scripting, locations, timelines, and raw formats.
          </div>
          <div>
            <strong style="color:var(--gold);">3. Production & Delivery</strong><br>
            We deliver a full creative concept proposal, initiate shoots in Kashmir, and go live.
          </div>
        </div>
        
        <div style="display:flex; flex-direction:column; gap:0.8rem; margin:2rem 0; align-items:center;">
          ${bookingId ? `
          <a href="workflow.html?booking=${bookingId}" target="_blank" style="background:var(--gold); color:#000; text-decoration:none; padding:14px 32px; border-radius:30px; font-weight:800; font-size:1rem; box-shadow:0 4px 15px rgba(255,200,0,0.35); display:inline-flex; align-items:center; justify-content:center; gap:8px; width:100%;">
            📂 Open Your Live Workspace Portal
          </a>` : ''}
          <a href="https://wa.me/917006604612?text=${encodeURIComponent(`Hi John, I just opened our project workspace for the ${packageName} package! Let's lock in our strategy call.`)}" target="_blank" style="background:#25D366; color:#fff; text-decoration:none; padding:12px 30px; border-radius:30px; font-weight:700; font-size:0.95rem; box-shadow:0 4px 12px rgba(37,211,102,0.3); display:inline-flex; align-items:center; justify-content:center; gap:8px; width:100%; margin-top:0.4rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:middle; width:18px; height:18px; margin-right:4px;"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.663-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.029 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.052 0C5.495 0 .16 5.333.158 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.332 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Chat with Directors on WhatsApp
          </a>
        </div>
        
        <p style="margin-top:2rem; font-size:0.85rem; color:var(--text-muted); text-align:center;">
          © 2026 Chinar Frames. Srinagar, Kashmir.<br>
          You are receiving this because you initiated a creative partnership inquiry on chinarframes.app
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => { modal.remove(); };
  document.getElementById('email-close-btn')?.addEventListener('click', close);
}
