const fs = require('fs');
const pages = ['index.html', 'portfolio.html', 'pricing.html', 'contact.html', 'admin.html'];

for (const f of pages) {
  let c = fs.readFileSync(f, 'utf8');
  console.log('=== ' + f + ' ===');
  const m = c.match(/<meta name="description" content="([^"]*)"/);
  console.log('DESC: ' + (m ? m[1] : 'NONE'));
  const k = c.match(/<meta name="keywords" content="([^"]*)"/);
  console.log('KEYS: ' + (k ? k[1] : 'NONE'));
}
