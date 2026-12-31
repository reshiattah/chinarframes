const fs = require('fs');

const replacements = {
  'index.html': {
    title: '<title>Chinar Frames | #1 Web Design &amp; Digital Agency in Srinagar, Kashmir</title>',
    desc: 'Chinar Frames is the #1 web design and digital agency in Srinagar, Kashmir. We build fast websites, manage social media, and produce cinematic content for hotels, artisans, and local businesses.',
    keys: 'Chinar Frames, chinar frames web design, web design Srinagar, digital agency Kashmir, website design Kashmir, social media management Srinagar, Kashmiri business website, hotel website Kashmir, artisan website Srinagar, digital marketing Kashmir, Srinagar web developer'
  },
  'portfolio.html': {
    title: '<title>Work | Chinar Frames | Web Design &amp; Digital Agency Srinagar Kashmir</title>',
    desc: 'Explore Chinar Frames portfolios: websites, booking portals, e-commerce storefronts, and social media campaigns built for Kashmiri local businesses, hotels, and brands in Srinagar.',
    keys: 'Chinar Frames portfolio, web design Srinagar, digital agency Kashmir, cinematic video Kashmir, SEO websites Kashmir, brand commercial videography, web design Srinagar'
  },
  'pricing.html': {
    title: '<title>Pricing | Chinar Frames | Web Design &amp; Digital Agency Srinagar Kashmir</title>',
    desc: 'Transparent pricing for websites, social media pages, and cinematic video for Kashmiri local businesses, hotels, shops, and artisans by Chinar Frames, a web design and digital agency in Srinagar, Kashmir.',
    keys: 'Chinar Frames pricing, web design Srinagar price, digital agency Kashmir cost, video production Kashmir, SEO website price Srinagar, content creation package'
  }
};

for (const f of Object.keys(replacements)) {
  let c = fs.readFileSync(f, 'utf8');
  const r = replacements[f];

  // Update title
  if (r.title) {
    c = c.replace(/<title>[^<]*<\/title>/, r.title);
  }

  // Update or insert description
  if (r.desc) {
    if (/<meta name="description" content="[^"]*"/.test(c)) {
      c = c.replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="' + r.desc + '">');
    } else {
      // insert after meta keywords or before canonical
      const anchor = /<meta name="keywords"[^>]*>/;
      if (anchor.test(c)) {
        c = c.replace(anchor, anchor[0] + '\n  <meta name="description" content="' + r.desc + '">');
      } else {
        c = c.replace(/<meta name="viewport"[^>]*>/, function (m) { return m + '\n  <meta name="description" content="' + r.desc + '">'; });
      }
    }
  }

  // Update or insert keywords
  if (r.keys) {
    if (/<meta name="keywords" content="[^"]*"/.test(c)) {
      c = c.replace(/<meta name="keywords" content="[^"]*"/, '<meta name="keywords" content="' + r.keys + '">');
    } else {
      const anchor = /<meta name="description" content="[^"]*"/;
      if (anchor.test(c)) {
        c = c.replace(anchor, anchor[0] + '\n  <meta name="keywords" content="' + r.keys + '">');
      } else {
        c = c.replace(/<meta name="viewport"[^>]*>/, function (m) { return m + '\n  <meta name="keywords" content="' + r.keys + '">'; });
      }
    }
  }

  fs.writeFileSync(f, c);
  console.log('Updated ' + f);
}
