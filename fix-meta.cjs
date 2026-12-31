const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');
// Fix double > artifacts
c = c.replace(/content="[^"]*" >>/g, function(m){ return m.replace(/>>$/, '>'); });
// Replace description
c = c.replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Chinar Frames is the #1 web design and digital agency in Srinagar, Kashmir. We build fast websites, manage social media, and produce cinematic content for hotels, artisans, and local businesses.">');
// Replace keywords
c = c.replace(/<meta name="keywords" content="[^"]*"/, '<meta name="keywords" content="Chinar Frames, chinar frames web design, web design Srinagar, digital agency Kashmir, website design Kashmir, social media management Srinagar, Kashmiri business website, hotel website Kashmir, artisan website Srinagar, digital marketing Kashmir, Srinagar web developer">');
fs.writeFileSync('index.html', c);
console.log('Done index.html');
