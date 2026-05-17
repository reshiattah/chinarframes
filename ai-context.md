# Chinar Frames - Project Context Document

This document provides a comprehensive overview of the **Chinar Frames** website. It is designed to be fed into any AI model to instantly provide deep context regarding the project's tech stack, file structure, custom functionalities, and architectural patterns.

## 1. Project Overview
**Chinar Frames** is a cinematic creative studio website based in Srinagar, Kashmir, offering premium cinematic presets, LUTs, color grading, and visual storytelling services. 

- **Primary Goal:** Bridge the gap between Hollywood-grade color science and accessible digital tools.
- **Design Philosophy:** Modern, performance-first approach, featuring a dark theme with gold accents, 3D wireframe animations, glassmorphism, and a highly responsive custom SPA.

## 2. Tech Stack and Tooling
The application uses a vanilla-friendly but highly optimized stack:
- **Core Languages:** HTML5, CSS3, TypeScript (v5.9+).
- **Bundler & Build Tool:** Vite (v7.3+) with `vite-plugin-image-optimizer`.
- **Architecture:** Custom Single Page Application (SPA) utilizing vanilla Fetch API to swap out page fragments dynamically, avoiding full reloads.
- **Analytics:** Vercel Analytics (`@vercel/analytics`).
- **Dependencies:** `axios`, `@cashfreepayments/cashfree-js`.

## 3. Project Directory Structure
```text
chinarframes/
├── index.html          # Main entry (Home) - Full-screen hero with 3D wireframe
├── shop.html           # Presets, LUTs, overlays, bundles
├── services.html       # Photo retouching & video grading services
├── portfolio.html      # Curated gallery with category filters
├── bundle.html         # Ultimate creator toolkit deal
├── contact.html        # Contact form, socials
├── freebies.html       # Free preset/LUT samples
├── about.html          # Our story and mission
├── admin.html          # Protected content management dashboard
├── src/
│   ├── main.ts         # Core application logic (SPA routing, UI effects, Payment)
│   ├── style.css       # Global design system & theme variables
│   ├── bg-worker.ts    # Web Worker for offloading 3D canvas rendering
│   ├── admin.ts        # Admin panel logic (Auth, session, CRUD)
│   ├── admin.css       # Admin-specific styling
│   ├── modal.css       # Styles for the custom UPI payment modal
│   └── types.d.ts      # TypeScript definitions
├── package.json        # Dependencies & scripts
└── vite.config.js      # Multi-page build configuration
```

## 4. Key Architectural Patterns & Features

### Custom Single Page Application (SPA) Router
Instead of using React Router or Vue Router, the site implements a **vanilla TypeScript SPA Router** (`src/main.ts`):
- Intercepts local anchor tag (`<a>`) clicks.
- Fetches the targeted `.html` file via AJAX.
- Uses DOMParser to extract the new `<body>` content and `<meta>` tags (for dynamic SEO and Open Graph updates).
- Injects a cinematic "shutter" transition (`div#page-shutter`) while swapping old DOM elements with new ones.
- Retains persistent elements like the global 3D WebGL/Canvas background, custom mouse cursors, and navigation bars.

### Advanced UI & Visual Effects
- **Web Worker Driven Canvas:** The background logic leverages an OffscreenCanvas via `bg-worker.ts` to ensure main-thread UI operations remain extremely fluid (60+ FPS).
- **Custom Hardware-accelerated Cursor:** Replaces the default pointer on fine-pointer devices with an animated `cursor-dot` and `cursor-ring`.
- **Flashlight Hover Cards:** Intersection Observers and mousemove listeners inject `--mouse-x` and `--mouse-y` CSS variables into cards (`.product-card`, `.gallery-item`, etc.) to create a dynamic spotlight/glassmorphism effect on hover.
- **Scroll Animations:** An Intersection Observer handles `fade-in-up` visibility triggers as the user scrolls.

### Custom Payment System (UPI)
The application includes a custom-built UPI QR code generator for direct payments (`src/main.ts`):
- Invoked via `openUPIModal(amount, purpose)`.
- Generates a `upi://pay` deep link and renders a QR code dynamically via `api.qrserver.com`.
- Includes a 5-minute expiry timer.
- Offers direct clipboard-copy actions for UPI IDs and Bank Details.
- Forwards users to WhatsApp for payment verification once they click "I Have Paid".

### Security & Forms
- **Honeypot Protection:** Forms include hidden fields (like `name="website"`) to silently ignore bot submissions.
- **Client-Side Rate Limiting:** Form submissions are rate-limited per form ID (5-second cooldown).
- **Basic XSS Sanitization:** User inputs are stripped of dangerous HTML tags via `document.createTextNode` caching.

### Admin Dashboard
- Hosted on `admin.html`.
- Protected via SHA-256 password hashing logic in `admin.ts`.
- Enforces a 30-minute session timeout and rate limits login attempts (e.g., 5 failures = 30s lockout delay).
- Implements UI functionality to manage products, services, and dynamic content.

## 5. Build Configuration
The `vite.config.js` is set up for a multi-page rollup build. It explicitly defines inputs for every `.html` file in the root directory to ensure Vite bundles and chunks scripts/styles correctly across all entry points:

```javascript
import { defineConfig } from 'vite';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

export default defineConfig({
  plugins: [ViteImageOptimizer(...)],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        shop: resolve(__dirname, 'shop.html'),
        // ... (all html entry points) ...
      },
    },
  },
});
```

## 6. Development Commands
- **Start local dev server:** `npm run dev`
- **Build for production:** `npm run build`
- **Preview production build:** `npm run preview`

## How to Work on this Codebase
1. **Adding Pages:** Create an `.html` file at the root, ensure it imports `src/style.css` and `<script type="module" src="/src/main.ts"></script>`, and add it to `vite.config.js` under `rollupOptions.input`.
2. **Styling Modifications:** Adhere strictly to the defined CSS custom properties (e.g., `var(--gold)`, dark themes) mapped out in `src/style.css`. Avoid inline styles unless absolutely necessary.
3. **Adding Application Logic:** New client-side logic that relies on the DOM should be integrated with the SPA’s dynamic lifecycle. For instance, any elements relying on `querySelectorAll` must be re-initialized by placing their initializers inside or after the `initPageScripts()` function within `main.ts` so they execute when a new page fragment is fetched and mounted.
