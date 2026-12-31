const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

const extraCards = `
        <!-- Card 4: Beauty Salon Website -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/makeover-salon.webp" alt="Makeover Salon Website Lal Bazar Srinagar" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Lal Bazar, Srinagar · Beauty Salon Website</span>
          <div class="result-metric">3× Booking Inquiries</div>
          <p class="result-desc">Premium beauty salon website showcasing hair, skin and bridal services with WhatsApp booking integration.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">Makeover Salon</span>
            <a href="contact.html?package=Website+for+Local+Business+/+Shop&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+salon+or+beauty+business." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 5: Automotive Website -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/alkhaleej-motors.webp" alt="Al-Khaleej Motors Website Srinagar" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Pandach Chowk, Srinagar · Automotive Website</span>
          <div class="result-metric">+50% Service Inquiries</div>
          <p class="result-desc">Automotive service website for car paint, bodywork, modifications, and mechanical service with WhatsApp lead capture.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">Al-Khaleej Motors</span>
            <a href="contact.html?package=Website+for+Local+Business+/+Shop&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+automotive+business." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 6: Packaging Manufacturer Website -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/hm-industries.webp" alt="H&M Industries Packaging Website Zakura" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Zakura, Srinagar · Packaging Manufacturer</span>
          <div class="result-metric">Bulk Order Inquiries</div>
          <p class="result-desc">Premium packaging manufacturer website showcasing sweet boxes, MDF trays, and cake bases with bulk order system.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">H&M Industries</span>
            <a href="contact.html?package=Website+for+Local+Business+/+Shop&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+manufacturing+business." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 7: Thai Grocery Store -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/mini-thailand.webp" alt="Mini Thailand Thai Grocery Store Website" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">India · Thai Grocery E-Commerce</span>
          <div class="result-metric">Direct Online Orders</div>
          <p class="result-desc">Thai snacks, drinks, skincare and grocery e-commerce store bringing authentic Thai products to India.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">Mini Thailand</span>
            <a href="contact.html?package=E-commerce+Storefront&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+an+e-commerce+storefront+for+my+product+brand." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 8: Bridal Studio -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/st-studio-90.webp" alt="ST Studio 90 Bridal Studio Website Srinagar" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Srinagar · Bridal &amp; Beauty Studio</span>
          <div class="result-metric">+3× Bridal Inquiries</div>
          <p class="result-desc">Bridal and beauty studio website showcasing bridal glam and mehndi services with portfolio gallery and booking.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">ST Studio 90</span>
            <a href="contact.html?package=Website+for+Local+Business+/+Shop&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+bridal+or+beauty+studio." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 9: Artisanal Chocolate Brand -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/moko-chocolates.webp" alt="Moko Chocolates Artisanal Chocolate Brand Website" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Egypt · Artisanal Chocolate Brand</span>
          <div class="result-metric">Multi-location Presence</div>
          <p class="result-desc">Artisanal chocolate and café brand website with multiple locations across Egypt and online ordering integration.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">Moko Chocolates</span>
            <a href="contact.html?package=Website+for+Local+Business+/+Shop&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+food+or+chocolate+brand." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 10: Café Website -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/lmnop-coffee.webp" alt="LMNOP Coffee Café Website Philippines" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">San Juan City, Philippines · Café Website</span>
          <div class="result-metric">Increased Footfall</div>
          <p class="result-desc">Coffee, matcha and plants café website with menu showcase, location finder, and social media integration.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">LMNOP Coffee</span>
            <a href="contact.html?package=Website+for+Restaurant+/+Cafe&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+cafe." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>

        <!-- Card 11: Bistro & Grill -->
        <div class="result-card">
          <img class="result-thumb-preview" loading="lazy" src="/images/hukus-bukus.webp" alt="Hukus Bukus Bistro and Grill Website Srinagar" style="object-fit:cover; width:100%; height:180px; border-radius:8px;">
          <span class="result-tag">Rajbagh, Srinagar · Bistro &amp; Grill</span>
          <div class="result-metric">+4× Social Engagement</div>
          <p class="result-desc">Bistro and grill website with sizzlers menu, aesthetic courtyard café showcase, and Instagram-integrated content.</p>
          <div class="result-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; padding-top:0.8rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span class="result-client">Hukus Bukus</span>
            <a href="contact.html?package=Website+for+Restaurant+/+Cafe&budget=₹15k+-+₹40k+/+$200+-+$500&message=I+want+a+website+for+my+bistro+or+cafe." class="result-btn-link" style="font-size:0.75rem; font-weight:700; color:var(--gold); text-decoration:none; display:inline-flex; align-items:center; gap:0.25rem;">
              Get Started <span>→</span>
            </a>
          </div>
        </div>
`;

// Insert before the closing </div> of results-strip (the one right after Card 3)
const marker = `        </div>\n      </div>\n\n      <!-- Verified Local Client Testimonials -->`;
const replacement = extraCards + `        </div>\n      </div>\n\n      <!-- Verified Local Client Testimonials -->`;

if (c.includes(marker)) {
  c = c.replace(marker, replacement);
  fs.writeFileSync('index.html', c);
  console.log('Inserted 11 additional client cards before testimonials section');
} else {
  console.log('Marker not found - trying alternative');
  // Try simpler marker
  const altMarker = `        </div>\n      </div>\n\n      <!-- Verified`;
  if (c.includes(altMarker)) {
    c = c.replace(altMarker, extraCards + `        </div>\n      </div>\n\n      <!-- Verified`);
    fs.writeFileSync('index.html', c);
    console.log('Inserted via alternative marker');
  } else {
    console.log('ERROR: Could not find insertion point');
  }
}
