const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

// Find the first JSON-LD block (CreativeAgency) between <script type="application/ld+json">...</script>
// We target the one containing "CreativeAgency"
const startMarker = '<script type="application/ld+json">\n  {';
const oldBlockStart = c.indexOf(startMarker);
const endMarker = '\n  }\n  </script>';
const oldBlockEnd = c.indexOf(endMarker, oldBlockStart) + endMarker.length;

const oldBlock = c.slice(oldBlockStart, oldBlockEnd);

const newBlock = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": ["CreativeAgency", "ProfessionalService", "WebPage"],
  "name": "Chinar Frames",
  "alternateName": "chinar frames",
  "image": "https://www.chinarframes.com/logo.svg",
  "logo": "https://www.chinarframes.com/logo.svg",
  "description": "Chinar Frames is the #1 web design and digital agency in Srinagar, Kashmir. We build fast, high-conversion websites and manage social media pages for local Kashmiri businesses, hotels, artisans, and brands.",
  "url": "https://www.chinarframes.com",
  "telephone": "+917006604612",
  "foundingDate": "2020",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Srinagar",
    "addressRegion": "Jammu & Kashmir",
    "addressCountry": "IN"
  },
  "legalName": "Chinar Frames",
  "identifier": "UDYAM-JK-21-0104817",
  "award": "Govt. of India Udyam MSME Verified Enterprise (UDYAM-JK-21-0104817)",
  "areaServed": ["Srinagar, Jammu & Kashmir", "Kashmir", "India", "Worldwide"],
  "serviceType": [
    "Website Development",
    "Web Design",
    "Digital Agency Services",
    "Social Media Management",
    "Cinematic Video Production",
    "Local SEO",
    "Digital Marketing Kashmir",
    "E-commerce Website Development",
    "Hotel Website Design",
    "Business Website Srinagar"
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Chinar Frames Services",
    "itemOffered": [
      {
        "@type": "Offer",
        "name": "Website Design Kashmir",
        "description": "High-performance website design and development for Kashmiri local businesses, hotels, and artisans."
      },
      {
        "@type": "Offer",
        "name": "Digital Agency Srinagar",
        "description": "Full-service digital agency offering web development, SEO, and social media management in Srinagar, Kashmir."
      },
      {
        "@type": "Offer",
        "name": "Cinematic Video Production Kashmir",
        "description": "Cinematic commercial production and social media reels for Kashmiri hospitality, fashion, and tourism brands."
      }
    ]
  },
  "sameAs": [
    "https://instagram.com/chinar.frames",
    "https://youtube.com/@chinarframes"
  ],
  "review": {
    "@type": "Review",
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": "5",
      "bestRating": "5"
    },
    "author": {
      "@type": "Person",
      "name": "Farooq Ahmed",
      "affiliation": "Wular Houseboats"
    },
    "reviewBody": "Chinar Frames ne hamare hotel ki digital presence bilkul badal di."
  }
}
</script>`;

c = c.replace(oldBlock, newBlock);
fs.writeFileSync('index.html', c);
console.log('Schema.org enhanced for index.html');
