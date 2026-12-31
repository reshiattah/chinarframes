const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const outDir = path.join(__dirname, 'public/images');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const clients = [
  { id: 'hazaar-dastaan', name: 'Hazaar Dastaan', subtitle: 'Luxury Heritage Stay - Srinagar', bg: '#1c1917', accent: '#d4af37', tag: 'Direct Booking Platform' },
  { id: 'maven-melbourne', name: 'Maven Melbourne', subtitle: 'Mediterranean Bar and Dining - Fitzroy', bg: '#18181b', accent: '#f59e0b', tag: 'Restaurant and Reservation System' },
  { id: 'living-shapes', name: 'Living Shapes', subtitle: 'Furniture and Decor - Srinagar', bg: '#0f172a', accent: '#38bdf8', tag: 'E-Commerce Storefront' },
  { id: 'makeover-salon', name: 'Makeover Salon', subtitle: 'Beauty and Bridal - Lal Bazar', bg: '#1e1b4b', accent: '#f472b6', tag: 'Booking and Portfolio Portal' },
  { id: 'alkhaleej-motors', name: 'Al-Khaleej Motors', subtitle: 'Automotive Bodywork - Pandach', bg: '#111827', accent: '#ef4444', tag: 'Service and Inquiry Portal' },
  { id: 'hm-industries', name: 'H&M Industries', subtitle: 'Packaging Manufacturer - Zakura', bg: '#14532d', accent: '#4ade80', tag: 'B2B Catalog and Bulk Orders' },
  { id: 'mini-thailand', name: 'Mini Thailand', subtitle: 'Thai Grocery and Snacks Store', bg: '#581c87', accent: '#c084fc', tag: 'Direct-to-Consumer E-Commerce' },
  { id: 'st-studio-90', name: 'ST Studio 90', subtitle: 'Bridal and Beauty Studio - Srinagar', bg: '#31101d', accent: '#fb7185', tag: 'Glamour Portfolio and Booking' },
  { id: 'moko-chocolates', name: 'Moko Chocolates', subtitle: 'Artisanal Chocolates - Egypt', bg: '#29180b', accent: '#d97706', tag: 'Multi-Location Store and Ordering' },
  { id: 'lmnop-coffee', name: 'LMNOP Coffee', subtitle: 'Specialty Cafe - Philippines', bg: '#1b1918', accent: '#a3e635', tag: 'Menu and Location Showcase' },
  { id: 'hukus-bukus', name: 'Hukus Bukus', subtitle: 'Bistro and Grill - Rajbagh, Srinagar', bg: '#1e293b', accent: '#38afd8', tag: 'Courtyard Cafe and Sizzlers' }
];

(async () => {
  for (const c of clients) {
    const safeName = c.name.replace('&', 'and');
    const safeSubtitle = c.subtitle.replace('&', 'and');
    const safeTag = c.tag.replace('&', 'and');

    const svg = `
    <svg width="800" height="450" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad_${c.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c.bg}" />
          <stop offset="100%" stop-color="#050507" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#grad_${c.id})" />
      
      <!-- Mock browser bar -->
      <rect width="800" height="36" fill="#121216" />
      <circle cx="20" cy="18" r="6" fill="#ef4444" />
      <circle cx="40" cy="18" r="6" fill="#f59e0b" />
      <circle cx="60" cy="18" r="6" fill="#22c55e" />
      <rect x="100" y="10" width="300" height="16" rx="4" fill="#22222a" />
      <text x="112" y="22" font-family="Outfit, sans-serif" font-size="10" fill="#888898">https://www.${c.id}.com</text>

      <!-- Content Layout -->
      <rect x="50" y="70" width="700" height="330" rx="12" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      
      <!-- Badge -->
      <rect x="80" y="100" width="220" height="28" rx="14" fill="${c.accent}" fill-opacity="0.15" />
      <text x="190" y="118" font-family="Outfit, sans-serif" font-weight="600" font-size="11" fill="${c.accent}" text-anchor="middle">${safeTag}</text>

      <!-- Title -->
      <text x="80" y="170" font-family="Outfit, sans-serif" font-weight="800" font-size="36" fill="#ffffff">${safeName}</text>
      <text x="80" y="200" font-family="Outfit, sans-serif" font-weight="500" font-size="16" fill="#a1a1aa">${safeSubtitle}</text>

      <!-- UI Mock Elements -->
      <rect x="80" y="240" width="340" height="110" rx="8" fill="rgba(255,255,255,0.04)" />
      <rect x="105" y="265" width="120" height="14" rx="4" fill="#ffffff" fill-opacity="0.8" />
      <rect x="105" y="290" width="220" height="10" rx="3" fill="#ffffff" fill-opacity="0.3" />
      <rect x="105" y="310" width="160" height="10" rx="3" fill="#ffffff" fill-opacity="0.3" />

      <!-- CTA Button Mock -->
      <rect x="460" y="240" width="260" height="110" rx="8" fill="${c.accent}" fill-opacity="0.1" stroke="${c.accent}" stroke-opacity="0.3" />
      <text x="590" y="290" font-family="Outfit, sans-serif" font-weight="700" font-size="16" fill="${c.accent}" text-anchor="middle">Explore Case Study</text>
      <rect x="520" y="310" width="140" height="28" rx="6" fill="${c.accent}" />
      <text x="590" y="328" font-family="Outfit, sans-serif" font-weight="700" font-size="12" fill="#000000" text-anchor="middle">View Live Site</text>

      <!-- Watermark -->
      <text x="730" y="380" font-family="Outfit, sans-serif" font-weight="800" font-size="12" fill="rgba(255,255,255,0.2)" text-anchor="end">CHINAR FRAMES PORTFOLIO</text>
    </svg>
    `;

    const outPath = path.join(outDir, `${c.id}.webp`);
    await sharp(Buffer.from(svg))
      .webp({ quality: 90 })
      .toFile(outPath);
    console.log('Generated image for ' + c.id);
  }
})().catch(err => {
  console.error(err);
  process.exit(1);
});
