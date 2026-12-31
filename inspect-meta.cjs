const fs = require('fs');
const pages = ['index.html', 'portfolio.html', 'pricing.html', 'contact.html', 'admin.html'];

for (const f of pages) {
  const c = fs.readFileSync(f, 'utf8');
  const m = c.match(/<meta name="description" content="([^"]*)"/);
  const k = c.match(/<meta name="keywords" content="([^"]*)"/);
  console.log('=== ' + f + ' ===');
  console.log('DESC: ' + (m ? m[1] : 'NONE'));
  console.log('KEYS: ' + (k ? k[1] : 'NONE'));
  console.log('');
}
