const fs = require('fs');
const content = fs.readFileSync('src/admin.ts', 'utf8');
const lines = content.split('\n');
let startIdx = -1;
let endIdx = -1;

// Find the exact login handler block
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('const username = ') && lines[i].includes('login-email')) {
        startIdx = i;
        // Find end of block
        for (let j = i; j < lines.length; j++) {
            if (lines[j].includes('submitBtn.textContent = \'Login\';')) {
                endIdx = j;
                break;
            }
        }
        break;
    }
}

console.log('Start block at line: ' + (startIdx + 1));
console.log('End block at line: ' + (endIdx + 1));

if (startIdx !== -1 && endIdx !== -1) {
    const oldBlock = lines.slice(startIdx, endIdx + 1);
    console.log('Old block:');
    oldBlock.forEach((line, i) => console.log((i + startIdx + 1) + ': ' + line));
    
    // Replace with Firebase Auth version
    const newBlock = [
        "        const username = (\$'#login-email' as HTMLInputElement).value.trim();",
        "        const inputPassword = (\$'#login-password' as HTMLInputElement).value;",
        "",
        "        const submitBtn = (\$'#login-form button[type=\"submit\"]\' ) as HTMLButtonElement;",
        "        submitBtn.disabled = true;",
        "        submitBtn.textContent = 'Authenticating...';",
        "",
        "        signInWithEmailAndPassword(auth, username, inputPassword)",
        "            .then(() => {",
        "                sessionStorage.setItem('cf_auth', 'true');",
        "                hide(\$'#login-screen' );",
        "                show(\$'#admin-dashboard' );",
        "                $\'#login-error\' .textContent = '';",
        "                refreshAll();",
        "                submitBtn.disabled = false;",
        "                submitBtn.textContent = 'Logout';",
        "                (\$'#login-password' ) as HTMLInputElement).value = '';",
        "            })",
        "            .catch((err: any) => {",
        "                let errorMessage = 'Invalid username or password.';",
        "                if (err?.code === 'auth/user-not-found') errorMessage = 'User not found.';",
        "                else if (err?.code === 'auth/wrong-password') errorMessage = 'Wrong password.';",
        "                else if (err?.code === 'auth/invalid-email') errorMessage = 'Invalid email address.';",
        "                else if (err?.code === 'auth/invalid-credential') errorMessage = 'Invalid credentials.';",
        "                $\'#login-error\' .textContent = errorMessage;",
        "                submitBtn.disabled = false;",
        "                submitBtn.textContent = 'Login';",
        "            });"
    ];
    
    // Replace the block
    lines.splice(startIdx, endIdx - startIdx + 1, ...newBlock);
    
    console.log('Replaced block successfully');
}

fs.writeFileSync('src/admin.ts', lines.join('\n'), 'utf8');
console.log('File saved');