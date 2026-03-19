import './style.css';
import './modal.css'; // Payment Modal Styles
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

// ─── 2. Global Type Definitions ───
declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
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
        <p style="font-size:1.8rem;font-weight:700;color:#fff;margin-bottom:0.5rem">$${amount}</p>
        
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
const ctx = canvas.getContext('2d')!;

let dpr = window.devicePixelRatio || 1;
function resize() {
  dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
}
window.addEventListener('resize', resize);
resize();

// ─── 3D Animation Loop ───
const LINES = 75;
const SEGMENTS = 60;
const LINE_GAP = 14;
let time = 0;
let mx = 0.5, my = 0.5;
document.addEventListener('mousemove', e => {
  mx = e.clientX / window.innerWidth;
  my = e.clientY / window.innerHeight;
});

function draw() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const centerX = W * 0.48;
  const centerY = H * 0.48;

  for (let i = 0; i < LINES; i++) {
    const spread = (i - LINES / 2) * LINE_GAP;
    const edgeDist = Math.abs(i - LINES / 2) / (LINES / 2);
    const alpha = 0.3 + (1 - edgeDist) * 0.7; // Brighter min and max alpha
    const g = Math.round(175 + (1 - edgeDist) * 40);
    const b = Math.round(40 + (1 - edgeDist) * 40);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,${g},${b},${alpha})`;
    ctx.lineWidth = 2.0;

    for (let j = 0; j <= SEGMENTS; j++) {
      const s = j / SEGMENTS;
      const t = i / LINES;
      const twist = Math.sin(s * Math.PI * 2.5 + time * 0.4 + t * 1.2) * 120;
      const wave = Math.cos(s * Math.PI * 1.8 - time * 0.25) * 60;
      const depth = Math.sin(s * Math.PI * 3.0 + time * 0.3 + t * 0.8) * 0.5 + 0.5;
      const pinch = Math.sin(s * Math.PI);
      const mouseInf = Math.sin(s * Math.PI) * ((mx - 0.5) * 40) + (my - 0.5) * 8;
      const px = centerX + (s - 0.5) * W;
      const py = centerY + spread * (0.6 + depth * 0.6) + twist * pinch + wave * pinch * 0.4 + mouseInf;
      if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  for (let j = 0; j <= SEGMENTS; j += 3) {
    const s = j / SEGMENTS;
    const x = (s - 0.5) * W;
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,190,50,0.15)';
    ctx.lineWidth = 1.0;
    for (let i = 0; i < LINES; i++) {
      const spread = (i - LINES / 2) * LINE_GAP;
      const t = i / LINES;
      const twist = Math.sin(s * Math.PI * 2.5 + time * 0.4 + t * 1.2) * 120;
      const wave = Math.cos(s * Math.PI * 1.8 - time * 0.25) * 60;
      const depth = Math.sin(s * Math.PI * 3.0 + time * 0.3 + t * 0.8) * 0.5 + 0.5;
      const pinch = Math.sin(s * Math.PI);
      const mouseInf = Math.sin(s * Math.PI) * ((mx - 0.5) * 40) + (my - 0.5) * 8;
      const px = centerX + x;
      const py = centerY + spread * (0.6 + depth * 0.6) + twist * pinch + wave * pinch * 0.4 + mouseInf;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  time += 0.012;
  requestAnimationFrame(draw);
}
draw();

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
    replaceContent(html);                  // Swap DOM elements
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

  const oldContent = Array.from(document.body.children).filter(el =>
    el.id !== 'wireframe' && !el.classList.contains('pill-nav') && el.tagName !== 'SCRIPT'
  );

  oldContent.forEach(el => {
    (el as HTMLElement).style.transition = 'opacity 0.2s ease';
    (el as HTMLElement).style.opacity = '0';
  });

  setTimeout(() => {
    oldContent.forEach(el => el.remove());

    const newNodes = Array.from(doc.body.children).filter(el =>
      el.id !== 'wireframe' && !el.classList.contains('pill-nav') && el.tagName !== 'SCRIPT'
    );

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

function initPageScripts() {
  // Update copyright year dynamically
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = new Date().getFullYear().toString();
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

  // Attach Product Grid Listeners
  document.querySelectorAll('.buy-product-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const price = parseFloat(btn.getAttribute('data-price') || '0');
      const name = btn.getAttribute('data-name') || 'Product';
      if (price > 0) {
        openUPIModal(price, name);
      }
    });
  });
}
