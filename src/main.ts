import './style.css';
import './modal.css';

// ─── Analytics (Google Analytics) ───
setTimeout(() => {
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
}, 3000);

// ─── Navigation Active State & Three-Dots Menu Handling ───
function initNavigation() {
  const toggleBtn = document.getElementById('nav-toggle') as HTMLButtonElement | null;
  const navDropdown = document.getElementById('main-nav') as HTMLElement | null;
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  // Mark active page link
  document.querySelectorAll('.nav-dropdown a.nav-link, .pill-nav a').forEach((link) => {
    const href = link.getAttribute('href')?.split('/').pop();
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  if (toggleBtn && navDropdown) {
    const toggleMenu = (open?: boolean) => {
      const isOpen = open !== undefined ? open : !navDropdown.classList.contains('open');
      navDropdown.classList.toggle('open', isOpen);
      toggleBtn.classList.toggle('active', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!navDropdown.contains(e.target as Node) && !toggleBtn.contains(e.target as Node)) {
        toggleMenu(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleMenu(false);
      }
    });

    // Close when clicking any link inside dropdown
    navDropdown.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggleMenu(false);
      });
    });
  }
}

// ─── Showreel Custom Video Player ───
function initVideoPlayer() {
  const videoWrapper = document.querySelector('.custom-video-wrapper') as HTMLElement | null;
  const video = document.getElementById('showreel-video') as HTMLVideoElement | null;
  if (!videoWrapper || !video) return;

  const playPauseBtn = videoWrapper.querySelector('.btn-play-pause') as HTMLButtonElement | null;
  const playIcon = videoWrapper.querySelector('.play-icon') as HTMLElement | null;
  const pauseIcon = videoWrapper.querySelector('.pause-icon') as HTMLElement | null;
  const seekBackBtn = videoWrapper.querySelector('.btn-seek-back') as HTMLButtonElement | null;
  const seekForwardBtn = videoWrapper.querySelector('.btn-seek-forward') as HTMLButtonElement | null;
  const closeBtn = videoWrapper.querySelector('.btn-close') as HTMLButtonElement | null;
  const pipBtn = videoWrapper.querySelector('.btn-pip') as HTMLButtonElement | null;
  const progressContainer = videoWrapper.querySelector('.progress-bar-container') as HTMLElement | null;
  const progressBar = videoWrapper.querySelector('.progress-bar') as HTMLElement | null;
  const currentTimeEl = videoWrapper.querySelector('#current-time') as HTMLElement | null;
  const durationTimeEl = videoWrapper.querySelector('#duration-time') as HTMLElement | null;

  let controlsTimer: number;

  const showControls = () => {
    videoWrapper.classList.add('controls-active');
    clearTimeout(controlsTimer);
  };

  const hideControls = () => {
    if (!video.paused) {
      videoWrapper.classList.remove('controls-active');
    }
  };

  const resetControlsTimeout = () => {
    showControls();
    if (!video.paused) {
      controlsTimer = window.setTimeout(hideControls, 3000);
    }
  };

  const togglePlay = (e?: Event) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (video.paused) {
      video.muted = false;
      video.play().catch(() => {});
      videoWrapper.classList.add('is-playing');
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      resetControlsTimeout();
    } else {
      video.pause();
      videoWrapper.classList.remove('is-playing');
      if (playIcon) playIcon.style.display = 'block';
      if (pauseIcon) pauseIcon.style.display = 'none';
      showControls();
    }
  };

  video.addEventListener('click', togglePlay);
  playPauseBtn?.addEventListener('click', togglePlay);
  videoWrapper.addEventListener('mousemove', resetControlsTimeout);
  videoWrapper.addEventListener('mouseleave', () => {
    if (!video.paused) hideControls();
  });

  seekBackBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    video.currentTime = Math.max(0, video.currentTime - 10);
    resetControlsTimeout();
  });

  seekForwardBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
    resetControlsTimeout();
  });

  closeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    video.pause();
    video.currentTime = 0;
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
    showControls();
  });

  pipBtn?.addEventListener('click', async (e) => {
    e.stopPropagation();
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {}
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  video.addEventListener('timeupdate', () => {
    if (video.duration) {
      const pct = (video.currentTime / video.duration) * 100;
      if (progressBar) progressBar.style.width = `${pct}%`;
      if (currentTimeEl) currentTimeEl.textContent = formatTime(video.currentTime);
    }
  });

  video.addEventListener('loadedmetadata', () => {
    if (durationTimeEl) durationTimeEl.textContent = formatTime(video.duration);
  });

  const seek = (e: MouseEvent | Touch) => {
    if (!progressContainer) return;
    const rect = progressContainer.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = pos * (video.duration || 0);
  };

  progressContainer?.addEventListener('click', (e) => {
    seek(e);
    resetControlsTimeout();
  });

  // Intersection observer for video autoplay / pause
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().then(() => {
              videoWrapper.classList.add('is-playing');
              if (playIcon) playIcon.style.display = 'none';
              if (pauseIcon) pauseIcon.style.display = 'block';
            }).catch(() => {});
          } else {
            video.pause();
            videoWrapper.classList.remove('is-playing');
            if (playIcon) playIcon.style.display = 'block';
            if (pauseIcon) pauseIcon.style.display = 'none';
          }
        });
      },
      { threshold: 0.4 }
    );
    videoObserver.observe(video);
  }
}

// ─── Video Performance & Viewport Observers ───
function initPerformanceVideos() {
  const heroVideo = document.getElementById('hero-video') as HTMLVideoElement | null;
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    requestAnimationFrame(() => {
      heroVideo.play().catch(() => {});
    });
  }

  // Preview clips: Only observe actual <video> elements
  const previewVideos = document.querySelectorAll<HTMLVideoElement>('video.result-video-preview');
  if (previewVideos.length > 0 && 'IntersectionObserver' in window) {
    const previewObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const vid = entry.target as HTMLVideoElement;
        if (typeof vid.play !== 'function' || typeof vid.pause !== 'function') return;
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
    }, { threshold: 0.25 });
    previewVideos.forEach((vid) => previewObserver.observe(vid));
  }

  // Hero "Play Showreel" CTA: Smooth scroll & start playback
  const playShowreelBtn = document.getElementById('hero-play-showreel');
  const showreelVideo = document.getElementById('showreel-video') as HTMLVideoElement | null;
  if (playShowreelBtn && showreelVideo) {
    playShowreelBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const showreelSec = document.getElementById('showreel');
      if (showreelSec) {
        showreelSec.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          showreelVideo.play().catch(() => {});
        }, 500);
      }
    });
  }
}

// ─── Before/After Slider ───
function initBeforeAfterSlider() {
  const baSlider = document.getElementById('baSlider');
  const baBefore = document.getElementById('baBefore');
  const baHandle = document.getElementById('baHandle');
  const baRange = document.getElementById('baRange') as HTMLInputElement | null;

  if (baSlider && baBefore && baHandle && baRange) {
    const updateSlider = () => {
      const val = baRange.value;
      baBefore.style.width = `${val}%`;
      baHandle.style.left = `${val}%`;
    };
    baRange.addEventListener('input', updateSlider);
    updateSlider();
  }
}

// ─── Portfolio Filter ───
function initPortfolioFilters() {
  const filterButtons = document.querySelectorAll('.segmented-control button');
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (!filterButtons.length || !galleryItems.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.className = 'btn';
        (b as HTMLElement).style.background = '';
        (b as HTMLElement).style.color = '';
      });

      btn.className = 'btn btn-primary';
      const filterValue = btn.getAttribute('data-filter');

      galleryItems.forEach((item) => {
        const categories = item.getAttribute('data-category') || '';
        const isMatch = filterValue === 'all' || categories.split(' ').includes(filterValue || '');

        const el = item as HTMLElement;
        if (isMatch) {
          el.style.display = 'block';
          requestAnimationFrame(() => {
            el.style.opacity = '1';
            el.style.transform = 'scale(1)';
          });
        } else {
          el.style.opacity = '0';
          el.style.transform = 'scale(0.96)';
          setTimeout(() => {
            if (el.style.opacity === '0') el.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

// ─── UPI Payment Modal ───
export function openUPIModal(amount: number, purpose: string, _itemsData?: any, _bookingId?: string, _clientEmail?: string) {
  const existing = document.getElementById('payment-modal');
  if (existing) existing.remove();

  const upiId = '7006604612@ybl';
  const upiString = `upi://pay?pa=${upiId}&pn=Chinar%20Frames&am=${amount}&cu=INR&tn=${encodeURIComponent(purpose)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiString)}`;

  const modal = document.createElement('div');
  modal.id = 'payment-modal';
  modal.className = 'modal-overlay';

  modal.innerHTML = `
    <div class="modal-card" id="payment-card-content">
      <button class="close-btn" id="modal-close-btn">&times;</button>
      
      <div class="trust-badge">
        <span>SECURE RETAINER PAYMENT</span>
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
        <span class="payment-badge">UPI</span>
      </div>

      <div style="margin: 0 0 1.5rem 0; text-align:center">
        <p style="font-size:1.8rem;font-weight:700;color:#fff;margin-bottom:0.2rem">₹${amount.toLocaleString('en-IN')}</p>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:1rem">Pay via any UPI app or direct bank transfer below.</p>
        
        <div class="upi-box" onclick="navigator.clipboard.writeText('${upiId}'); alert('UPI ID Copied!')" style="margin-bottom:1rem; cursor:pointer;">
          <div style="text-align:left">
            <span style="display:block;font-size:0.7rem;color:#888">UPI ID</span>
            <span style="font-size:0.9rem">${upiId}</span>
          </div>
          <span style="font-size:0.75rem;color:var(--gold);text-transform:uppercase;letter-spacing:1px">COPY</span>
        </div>

        <div style="border-top:1px solid rgba(255,255,255,0.1); padding-top:1rem; margin-top:1rem; text-align:left">
          <p style="font-size:0.8rem;color:#aaa;margin-bottom:0.5rem;text-align:center">- BANK TRANSFER -</p>
          <div class="upi-box" onclick="navigator.clipboard.writeText('40969906640'); alert('Account Number Copied!')" style="cursor:pointer;">
            <div>
              <span style="display:block;font-size:0.7rem;color:#888">SBI Account No</span>
              <span>40969906640</span>
            </div>
            <span style="font-size:0.7rem;color:var(--gold)">COPY</span>
          </div>
          <div class="upi-box" style="margin-top:0.5rem; cursor:pointer;" onclick="navigator.clipboard.writeText('SBIN0001860'); alert('IFSC Copied!')">
            <div>
              <span style="display:block;font-size:0.7rem;color:#888">IFSC Code</span>
              <span>SBIN0001860</span>
            </div>
            <span style="font-size:0.7rem;color:var(--gold)">COPY</span>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById('modal-close-btn')?.addEventListener('click', () => modal.remove());
}

// ─── Service Booking Modal ───
export function openServiceBookingModal(packageName: string, price: number) {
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
        <span style="font-weight:700; letter-spacing:1px; text-transform:uppercase; font-size:0.75rem;">BOOK AGENCY SERVICE</span>
      </div>
      
      <h3 style="font-size:1.8rem; margin:0 0 0.5rem 0; color:#fff;">${packageName}</h3>
      <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem; line-height:1.4;">
        Submit your project details to initiate your production or development sprint.
      </p>

      <div style="background:rgba(212,175,55,0.08); border:1px solid rgba(212,175,55,0.2); border-radius:12px; padding:1rem; margin-bottom:1.5rem; display:flex; justify-content:space-between; align-items:center;">
        <span style="color:#aaa; font-size:0.85rem;">Project Investment:</span>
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
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Brand / Business *</label>
          <input type="text" id="booking-brand" required placeholder="e.g. Hotel / Company / Handle" style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; font-family:inherit;">
        </div>

        <div style="margin-bottom:1.5rem;">
          <label style="display:block; font-size:0.8rem; color:#888; text-transform:uppercase; margin-bottom:0.4rem;">Project Scope & Goals *</label>
          <textarea id="booking-message" required rows="3" placeholder="Tell us about your shoot or website project..." style="width:100%; padding:0.8rem; border-radius:8px; border:1px solid #444; background:#222; color:#fff; resize:none; font-family:inherit;"></textarea>
        </div>

        <button type="submit" id="submit-booking-btn" class="btn btn-primary" style="width:100%; padding:1rem;">Proceed to Confirmation</button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  const close = () => modal.remove();
  document.getElementById('booking-close-btn')?.addEventListener('click', close);

  document.getElementById('service-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('booking-name') as HTMLInputElement).value;
    const email = (document.getElementById('booking-email') as HTMLInputElement).value;
    const brand = (document.getElementById('booking-brand') as HTMLInputElement).value;
    const message = (document.getElementById('booking-message') as HTMLTextAreaElement).value;
    const submitBtn = document.getElementById('submit-booking-btn') as HTMLButtonElement;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const w3fData = new FormData();
      w3fData.append('access_key', '933ad90f-33ae-483f-94ea-6c9225ea638f');
      w3fData.append('subject', `New Agency Project Booking: ${packageName}`);
      w3fData.append('name', name);
      w3fData.append('email', email);
      w3fData.append('brand', brand);
      w3fData.append('service', packageName);
      w3fData.append('investment', `₹${price.toLocaleString('en-IN')}`);
      w3fData.append('message', message);

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: w3fData
      });
      const result = await response.json().catch(() => ({} as { success?: boolean; message?: string }));
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Submission failed');
      }

      // Dual-sync: Record booking to Firestore database for Admin Panel
      try {
        const { db } = await import('./firebase');
        const { collection, addDoc } = await import('firebase/firestore');
        await addDoc(collection(db, 'service_bookings'), {
          name,
          email,
          brand,
          service: packageName,
          budget: `₹${price.toLocaleString('en-IN')}`,
          message,
          source: 'Service Booking Modal',
          status: 'pending',
          timestamp: new Date().toISOString()
        });
      } catch (fbErr) {
        console.warn('Firestore service booking sync skipped:', fbErr);
      }

      close();
      openUPIModal(price, `Retainer: ${packageName}`);
    } catch {
      alert('Error submitting your booking. Please try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Proceed to Confirmation';
    }
  });
}

// ─── Contact Form Handler ───
function initContactForm() {
  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  if (!contactForm) return;

  const formContainer = document.getElementById('form-container');
  const successPanel = document.getElementById('success-panel');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honeypot = new FormData(contactForm).get('website');
    if (honeypot) return;

    const btn = contactForm.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    const originalText = btn ? btn.innerText : 'Submit Application';

    if (btn) {
      btn.disabled = true;
      btn.innerText = 'Sending...';
    }

    try {
      const formData = new FormData(contactForm);
      formData.set('access_key', '933ad90f-33ae-483f-94ea-6c9225ea638f');

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });

      // Dual-sync: Record lead to Firestore database for Admin Panel
      try {
        const { db } = await import('./firebase');
        const { collection, addDoc } = await import('firebase/firestore');
        await addDoc(collection(db, 'service_bookings'), {
          name: (formData.get('name') as string) || '',
          email: (formData.get('email') as string) || '',
          service: (formData.get('service') as string) || '',
          budget: (formData.get('budget') as string) || '',
          location: (formData.get('location') as string) || '',
          message: (formData.get('message') as string) || '',
          source: 'Website Contact Form',
          status: 'pending',
          timestamp: new Date().toISOString()
        });
      } catch (fbErr) {
        console.warn('Firestore contact lead sync skipped:', fbErr);
      }

      const data = await response.json();
      if (response.ok && data.success) {
        // Hide the form card, show the success panel
        if (formContainer) formContainer.style.display = 'none';
        if (successPanel) {
          successPanel.style.display = 'block';
          successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        contactForm.reset();
      } else {
        alert('Submission failed: ' + (data.message || 'Please try again.'));
        if (btn) {
          btn.disabled = false;
          btn.innerText = originalText;
        }
      }
    } catch {
      alert('Network error. Please check your connection and try again.');
      if (btn) {
        btn.disabled = false;
        btn.innerText = originalText;
      }
    }
  });
}

// ─── Quick Quote Modal (index.html) ───
function initQuickQuoteModal() {
  const overlay = document.getElementById('qq-overlay');
  const closeBtn = document.getElementById('qq-close');
  const form = document.getElementById('quick-quote-form') as HTMLFormElement | null;
  const formContainer = document.getElementById('qq-form-container');
  const successContainer = document.getElementById('qq-success-container');
  if (!overlay) return;

  const openModal = () => {
    overlay.classList.add('open');
    if (formContainer && successContainer) {
      formContainer.style.display = 'block';
      successContainer.style.display = 'none';
    }
  };

  const closeModal = () => {
    overlay.classList.remove('open');
  };

  // Close button
  closeBtn?.addEventListener('click', closeModal);

  // Close on backdrop click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  // Allow any trigger button on the page to open the modal
  document.querySelectorAll('.qq-trigger-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  // Form submission via Web3Forms
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('qq-submit') as HTMLButtonElement | null;
      const originalText = submitBtn ? submitBtn.innerText : 'Get My Estimate →';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Sending...';
      }

      try {
        const formData = new FormData(form);
        // Check honeypot
        if (formData.get('website')) return;

        formData.set('access_key', '933ad90f-33ae-483f-94ea-6c9225ea638f');

        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: formData
        });

        // Dual-sync: Record quick quote lead to Firestore database for Admin Panel
        try {
          const { db } = await import('./firebase');
          const { collection, addDoc } = await import('firebase/firestore');
          const contactVal = (formData.get('contact') as string) || '';
          const isEmail = contactVal.includes('@');
          await addDoc(collection(db, 'service_bookings'), {
            name: isEmail ? contactVal.split('@')[0] : 'Quick Quote Lead',
            email: isEmail ? contactVal : '',
            contact: contactVal,
            service: (formData.get('project_type') as string) || 'Quick Quote',
            budget: (formData.get('budget_range') as string) || '',
            location: (formData.get('location') as string) || '',
            message: `60-Second Quick Quote Request. Preferred contact: ${contactVal}`,
            source: '60s Quick Quote Modal',
            status: 'pending',
            timestamp: new Date().toISOString()
          });
        } catch (fbErr) {
          console.warn('Firestore quick quote sync skipped:', fbErr);
        }

        const data = await response.json();
        if (response.ok && data.success) {
          if (formContainer && successContainer) {
            formContainer.style.display = 'none';
            successContainer.style.display = 'block';
          }
          form.reset();
        } else {
          alert('Submission failed: ' + (data.message || 'Please try again.'));
        }
      } catch {
        alert('Network error. Please check your connection and try again.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = originalText;
        }
      }
    });
  }
}

// ─── Package Prefill from Pricing Page ───
function normLabel(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Marketing links use names that don't always match the contact dropdown. */
const PACKAGE_ALIASES: Record<string, string> = {
  'medium website': 'Business Website',
  'business website': 'Business Website',
  'premium website & store': 'Premium Website & App',
  'premium website & app': 'Premium Website & App',
  'website for hotel / houseboat / resort': 'Business Website',
  'website for local business / shop': 'Starter Website',
  'social page setup': 'Social Media Page Setup',
  'social media page setup': 'Social Media Page Setup',
  'social media management': 'Social Media Page Management',
  'social media page management': 'Social Media Page Management',
  'social media page setup & management': 'Social Media Page Management',
  'social growth retainer': 'Social Media Growth Retainer',
  'social media growth retainer': 'Social Media Growth Retainer',
  'growth retainer': 'Social Media Growth Retainer',
  'viral reel production': 'High-End Reel Production',
  'high-end reel edit': 'High-End Reel Production',
  'reel production & editing': 'High-End Reel Production',
  'starter website': 'Starter Website',
  'cinematic commercial shoot': 'Cinematic Commercial Shoot',
  'high-end reel production': 'High-End Reel Production',
};

function matchSelectOption(select: HTMLSelectElement, raw: string): HTMLOptionElement | undefined {
  const wanted = PACKAGE_ALIASES[normLabel(raw)] || raw;
  const target = normLabel(wanted);
  const options = Array.from(select.options).filter((opt) => opt.value.trim());

  return (
    options.find((opt) => normLabel(opt.value) === target || normLabel(opt.textContent || '') === target) ||
    options.find((opt) => {
      const value = normLabel(opt.value);
      return value.length > 3 && (target.includes(value) || value.includes(target));
    })
  );
}

function initPackagePrefill() {
  const params = new URLSearchParams(window.location.search);
  const packageParam = params.get('package');
  const budgetParam = params.get('budget');
  const messageParam = params.get('message');

  if (!packageParam && !budgetParam && !messageParam) return;

  if (packageParam) {
    const serviceSelect = document.getElementById('service') as HTMLSelectElement | null;
    const match = serviceSelect ? matchSelectOption(serviceSelect, packageParam) : undefined;
    if (serviceSelect && match) serviceSelect.value = match.value;
  }

  if (budgetParam) {
    const budgetSelect = document.getElementById('budget') as HTMLSelectElement | null;
    if (budgetSelect) {
      const clean = (s: string) => s.replace(/[\s\u2013\u2014\-+/,$₹]/g, '').toLowerCase();
      const budgetClean = clean(budgetParam);
      const options = Array.from(budgetSelect.options).filter((opt) => opt.value.trim());

      let match = options.find((opt) => opt.value.toLowerCase() === budgetParam.toLowerCase());
      if (!match) match = options.find((opt) => clean(opt.value) === budgetClean);
      if (!match) {
        match = options.find((opt) => {
          const optClean = clean(opt.value);
          if (budgetClean.includes('under') && optClean.includes('under')) return true;
          if ((budgetClean.includes('35k') || budgetClean.includes('40k')) && optClean.includes('40k')) return true;
          if (budgetClean.includes('80k') && optClean.includes('80k')) return true;
          if (budgetClean.includes('15k') && optClean.includes('15k') && optClean.includes('40k')) return true;
          return false;
        });
      }
      if (match) budgetSelect.value = match.value;
    }
  }

  if (messageParam) {
    const messageField = document.getElementById('message') as HTMLTextAreaElement | null;
    if (messageField && !messageField.value) messageField.value = messageParam;
  }

  const notice = document.getElementById('prefill-notice');
  const noticeText = document.getElementById('prefill-text');
  if (notice && noticeText) {
    const parts: string[] = [];
    if (packageParam) parts.push(packageParam);
    if (budgetParam) parts.push(budgetParam);
    noticeText.textContent = `Pre-selected: ${parts.join(' · ')}`;
    notice.style.display = 'block';
  }
}

// ─── Floating WhatsApp & Client Portal Footer Link ───
function initFloatingWidgets() {
  // If an element with .wa-float or #wa-widget already exists on the page, don't duplicate it
  if (document.querySelector('.wa-float, #wa-widget')) return;

  // Don't show on admin pages
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  if (currentPage.includes('admin')) return;

  const wa = document.createElement('a');
  wa.id = 'wa-widget';
  wa.className = 'wa-float';
  wa.href = 'https://wa.me/917006604612?text=Hey!%20I%20would%20like%20to%20discuss%20a%20project%20with%20Chinar%20Frames.';
  wa.target = '_blank';
  wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'Chat on WhatsApp');
  wa.innerHTML = `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.663-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.029 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.052 0C5.495 0 .16 5.333.158 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.332 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  `;
  document.body.appendChild(wa);
}

// ─── Scroll Reveal Animations ───
function initScrollReveals() {
  const elements = document.querySelectorAll('.fade-in-up, .glass-card, .service-block, .bento-card');
  if (!elements.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    elements.forEach((el) => observer.observe(el));
  } else {
    elements.forEach((el) => el.classList.add('visible'));
  }
}

// ─── Interactive Insights Modal ───
function initInsightsModal() {
  const insightCards = document.querySelectorAll<HTMLElement>('[data-insight]');
  if (!insightCards.length) return;

  const articles: Record<string, { tag: string; title: string; points: string[]; ctaText: string; ctaHref: string }> = {
    'direct-bookings': {
      tag: 'Hotels & Stays · Direct Bookings',
      title: 'How Local Kashmir Hotels Cut 18–25% OTA Commissions',
      points: [
        'Guests who discover your property on Instagram or Google often search your hotel name before booking. If they only find third-party portals, you lose 18–25% of every room night.',
        'A fast, mobile-first website with clear room photos, transparent rates, and instant WhatsApp inquiry buttons captures direct reservations in under 30 seconds.',
        'Pairing Google Maps optimization with direct room inquiry forms typically lifts direct bookings by 35–65% within the first season.'
      ],
      ctaText: 'Build a Hotel Website',
      ctaHref: 'contact.html?package=Website+for+Hotel+/+Houseboat+/+Resort'
    },
    'local-seo': {
      tag: 'Local Shops · Google Maps SEO',
      title: 'Why Instagram Alone Is Costing Kashmiri Brands Daily Sales',
      points: [
        'Instagram posts disappear from feeds in 48 hours and do not rank when tourists or Srinagar residents search Google for Pashmina, clinics, cafes, or stays.',
        'A structured website linked to your Google Business Profile builds instant credibility and captures high-intent buyers actively searching right now.',
        'Our websites load under 1 second even on slow Kashmir mobile networks and include direct WhatsApp order/inquiry buttons.'
      ],
      ctaText: 'Launch Your Business Website',
      ctaHref: 'contact.html?package=Website+for+Local+Business+/+Shop'
    },
    'social-growth': {
      tag: 'Social Media · Monthly Growth',
      title: 'Turning Your Instagram Page Into a 24/7 Sales Channel',
      points: [
        'Most local business pages look like personal feeds — missing clear bio positioning, pricing/menu highlights, and a direct booking link.',
        'Consistent weekly reels showcasing real products, rooms, or behind-the-scenes craft build trust before a customer ever messages you.',
        'We handle page setup, content editing, captions, and DM-to-WhatsApp inquiry routing so leads never slip through the cracks.'
      ],
      ctaText: 'See Social Media Plans',
      ctaHref: 'pricing.html'
    }
  };

  insightCards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-insight') || '';
      const data = articles[key];
      if (!data) return;

      document.getElementById('insight-modal')?.remove();
      const modal = document.createElement('div');
      modal.id = 'insight-modal';
      modal.className = 'qq-overlay open';
      modal.innerHTML = `
        <div class="qq-card" style="max-width:540px;">
          <button class="qq-close" id="insight-close" aria-label="Close playbook">&times;</button>
          <div class="qq-badge">${data.tag}</div>
          <h3 class="qq-title" style="font-size:1.35rem; line-height:1.25; margin-bottom:1.2rem;">${data.title}</h3>
          <ul style="display:flex; flex-direction:column; gap:0.85rem; margin-bottom:1.8rem; padding:0;">
            ${data.points.map((pt) => `<li style="font-size:0.88rem; color:var(--text-secondary); line-height:1.6; padding-left:1rem; border-left:2px solid var(--border-gold);">${pt}</li>`).join('')}
          </ul>
          <a href="${data.ctaHref}" class="btn btn-glow" style="width:100%; justify-content:center;">${data.ctaText} →</a>
        </div>
      `;
      document.body.appendChild(modal);
      const close = () => modal.remove();
      document.getElementById('insight-close')?.addEventListener('click', close);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
      });
    });
  });
}

// ─── Dynamic Number Counter Animation ───
function initAnimatedCounters() {
  const counterElements = document.querySelectorAll<HTMLElement>('.stat-num, .result-metric');
  if (!counterElements.length) return;

  const animateEl = (el: HTMLElement) => {
    const rawText = el.dataset.finalText || el.textContent?.trim() || '';
    if (!el.dataset.finalText) el.dataset.finalText = rawText;
    const match = rawText.match(/^([+-]?)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const prefix = match[1] || '';
    const targetVal = parseFloat(match[2]);
    const suffix = match[3] || '';
    const isDecimal = match[2].includes('.');
    const duration = 900;
    const startTime = performance.now();

    function update(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = targetVal * easeOut;

      el.textContent = `${prefix}${isDecimal ? currentVal.toFixed(1) : Math.round(currentVal)}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = rawText;
      }
    }

    requestAnimationFrame(update);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            obs.unobserve(el);
            animateEl(el);
          }
        });
      },
      { threshold: 0.15 }
    );
    counterElements.forEach((el) => observer.observe(el));
  }
}

// ─── Initialize On Page Load ───
document.addEventListener('DOMContentLoaded', () => {
  // Update copyright year
  document.querySelectorAll('.copyright-year').forEach((el) => {
    el.textContent = new Date().getFullYear().toString();
  });

  initNavigation();
  initVideoPlayer();
  initPerformanceVideos();
  initBeforeAfterSlider();
  initPortfolioFilters();
  initContactForm();
  initQuickQuoteModal();
  initPackagePrefill();
  initFloatingWidgets();
  initScrollReveals();
  initInsightsModal();
  initAnimatedCounters();

  // Attach Book Service buttons on pricing/services pages
  document.querySelectorAll('.book-service-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const packageName = btn.getAttribute('data-package') || 'Agency Retainer';
      const price = parseFloat(btn.getAttribute('data-price') || '12000');
      openServiceBookingModal(packageName, price);
    });
  });
});

