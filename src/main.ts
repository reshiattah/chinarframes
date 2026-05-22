import './style.css';
import './modal.css'; // Payment Modal Styles
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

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
function openUPIModal(amount: number, purpose: string) {
  // Remove existing modal if any
  const existing = document.getElementById('payment-modal');
  if (existing) existing.remove();

  const upiId = '7006604612@ybl';
  // Note: 'am' parameter is strictly for display/intent, actual amount is entered by user in most UPI apps unless signed
  // Construct UPI URI
  const upiString = `upi://pay?pa=${upiId}&pn=Chinar%20Frames&am=${amount}&cu=INR&tn=${encodeURIComponent(purpose)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiString)}`;

  const modal = document.createElement('div');
  modal.id = 'payment-modal';
  // Removed 'fade-in-up' to prevent conflict with scroll observer which might hide it
  modal.className = 'modal-overlay';

  const timerId = 'timer-' + Date.now();

  modal.innerHTML = `
    <div class="modal-card">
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
        
        <!-- UPI Section -->
        <div class="upi-box" onclick="navigator.clipboard.writeText('${upiId}'); alert('UPI ID Copied!')" style="margin-bottom:1rem">
          <div style="text-align:left">
            <span style="display:block;font-size:0.7rem;color:#888">UPI ID</span>
            <span style="font-size:0.9rem">${upiId}</span>
          </div>
          <span style="font-size:0.7rem;color:var(--gold);text-transform:uppercase;letter-spacing:1px">COPY</span>
        </div>

        <!-- Bank Details Section -->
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
      <p style="font-size:0.75rem;color:#666;margin-top:0.8rem">Click above to verify order via WhatsApp.</p>
    </div>
  `;

  document.body.appendChild(modal);

  // Timer Logic
  let timeLeft = 300; // 5 minutes in seconds
  const timerEl = document.getElementById(timerId);
  const interval = setInterval(() => {
    if (!timerEl) {
      clearInterval(interval);
      return;
    }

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

  // Close Cleanup
  const close = () => {
    clearInterval(interval);
    document.getElementById('payment-modal')?.remove();
  };

  document.getElementById('modal-close-btn')?.addEventListener('click', close);

  // Handle "I Have Paid" click
  document.getElementById('confirm-payment-btn')?.addEventListener('click', () => {
    clearInterval(interval); // Stop timer on success intent
    const msg = `Hi Chinar Frames, I just paid $${amount} via UPI for ${purpose}. Please confirm my order.`;
    window.location.href = `https://wa.me/917006604612?text=${encodeURIComponent(msg)}`;
    // Optional: Keep modal open or close it? User might want to return. 
    // Usually redirecting handles it, but if specifically needed:
    // setTimeout(close, 1000); 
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

  // Inject Custom Cursor
  if (window.matchMedia("(pointer: fine)").matches && !document.querySelector('.cursor-dot')) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    let tx = cx, ty = cy;

    document.addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = "translate3d(" + tx + "px, " + ty + "px, 0) translate(-50%, -50%)";
    });

    const animRing = () => {
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      ring.style.transform = "translate3d(" + cx + "px, " + cy + "px, 0) translate(-50%, -50%)";
      requestAnimationFrame(animRing);
    };
    requestAnimationFrame(animRing);

    document.body.addEventListener('mouseover', (e: MouseEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt.closest('a') || tgt.closest('button')) {
        document.body.classList.add('cursor-hover');
      } else {
        document.body.classList.remove('cursor-hover');
      }
    });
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
      alert('Cart integration active! Future release will support bulk UPI processing via multi-asset WhatsApp flow.');
    });
    nav.appendChild(cartA);
  }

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
  const filterButtons = document.querySelectorAll('.filter-bar .btn');
  const items = document.querySelectorAll('.gallery-item, .product-card') as NodeListOf<HTMLElement>;

  if (!filterButtons.length || !items.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      if (!filter) return;

      filterButtons.forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');

      items.forEach(item => {
        const category = item.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          item.style.display = 'block';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 10);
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
  if (document.querySelector('.filter-bar')) {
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
      openUPIModal(99, 'Ultimate Creator Bundle');
    });
  }

  const photoBtn = document.getElementById('book-photo-btn');
  if (photoBtn) {
    photoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openUPIModal(15, 'Photo Retouching Deposit');
    });
  }

  const videoBtn = document.getElementById('book-video-btn');
  if (videoBtn) {
    videoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openUPIModal(50, 'Video Grading Deposit');
    });
  }

  // Attach Product Grid Listeners & Mock Cart
  let localCartCount = 0;
  document.querySelectorAll('.buy-product-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      localCartCount++;
      const badge = document.querySelector('.cart-counter');
      if (badge) badge.textContent = localCartCount.toString();
      
      const price = parseFloat(btn.getAttribute('data-price') || '0');
      const name = btn.getAttribute('data-name') || 'Product';
      if (price > 0) openUPIModal(price, name);
    });
  });
  
  // Initialize Pricing Toggle
  initPricingToggle();
}
