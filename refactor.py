import re

with open('services.html', 'r', encoding='utf-8') as f:
    services = f.read()
with open('pricing.html', 'r', encoding='utf-8') as f:
    pricing = f.read()

match_portal = re.search(r'(<!-- ════════════════════════════════\n       WEB DEV CLIENT PORTAL\n  ════════════════════════════════ -->\n  <section id="interactive-workspace" class="portal-section">.*?</section>)(\n\n\n    </div>\n  </section>)', services, re.DOTALL)
portal_html = match_portal.group(1) if match_portal else ''

match_js = re.search(r'    /\* ── Tab Switcher ── \*/.*?}\n', services, re.DOTALL)
js_html = match_js.group(0) if match_js else ''

if portal_html:
    services = services.replace(portal_html, '')
if js_html:
    services = services.replace(js_html, '')

smm_tiers_match = re.search(r'(<!-- SMM Tiers -->.*?)(      </div>\n      <div class="svc-visual">)', services, re.DOTALL)
if smm_tiers_match:
    cta = '        <div class="svc-cta-row">\n          <a href="pricing.html" class="btn-gold" style="border-radius: 6px; padding: .85rem 2rem; font-size: .82rem; text-transform: uppercase; font-weight: 700; border: none; text-decoration: none; display: inline-block;">View Pricing Packages</a>\n        </div>\n'
    services = services.replace(smm_tiers_match.group(1), cta)

# Update Web Dev CTA to just link to pricing
services = re.sub(r'<a href="#interactive-workspace" class="btn btn-primary"[^>]*>Explore AI Packages</a>', '<a href="pricing.html" class="btn btn-primary" style="border-radius: 6px; padding: .85rem 2rem; font-size: .82rem; text-transform: uppercase; font-weight: 700;">Explore Packages</a>', services)

# Remove explicit pricing from buttons
services = re.sub(r'Book Shoot \(₹35,000 / \$420\)', 'Book Shoot', services)
services = re.sub(r'Book Now \(₹4,200 / \$50\)', 'Book Now', services)
services = re.sub(r'Book Now \(₹1,250 / \$15\)', 'Book Now', services)
services = re.sub(r'Book Branding \(₹18,000 / \$215\)', 'Book Branding', services)
services = re.sub(r'Book Shoot', 'Book Shoot / View Pricing', services)
# Wait, just keep it 'Book Service' or 'View Pricing'
# Let's change the .book-service-btn to just regular links pointing to pricing.html for now? No, they trigger modals in main.ts. Keep them as book buttons, just without the prices!

webdev_match = re.search(r'(<!-- WEB DEVELOPMENT SECTION -->.*?)<!-- The Promise -->', pricing, re.DOTALL)
if webdev_match and portal_html:
    pricing = pricing.replace(webdev_match.group(1), portal_html + '\n\n    <!-- The Promise -->\n    <div style="margin-top: 4rem;"></div>\n    ')

if js_html:
    pricing = pricing.replace('<script type="module" src="/src/main.ts"></script>', '<script>\n' + js_html + '</script>\n\n  <script type="module" src="/src/main.ts"></script>')

with open('services.html', 'w', encoding='utf-8') as f:
    f.write(services)
with open('pricing.html', 'w', encoding='utf-8') as f:
    f.write(pricing)

print("Refactor complete")
