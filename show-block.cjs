const fs = require('fs');
const content = fs.readFileSync('src/admin.ts', 'utf8');
const lines = content.split('\n');
console.log('Total lines: ' + lines.length);
let startIdx = lines.findIndex(l => l.includes('const username = ') && l.includes('login-email'));
console.log('startIdx (0-based): ' + startIdx);
if (startIdx >= 0) {
    for (let i = startIdx; i < Math.min(startIdx + 35, lines.length); i++) {
        console.log((i+1) + ': ' + lines[i]);
    }
}