const fs = require('fs');
const content = fs.readFileSync('src/admin.ts', 'utf8');
const lines = content.split('\n');

// The login handler block to replace is from line 286 to 311 (1-indexed)
const startIdx = 285; // 0-indexed
const endIdx = 310; // 0-indexed inclusive

const oldBlock = lines.slice(startIdx, endIdx + 1);
const newBlock = [
    "        const username = (\'$#login-email\' as HTMLInputElement).value.trim();",
    "        const inputPassword = (\'$#login-password\' as HTMLInputElement).value;",
    "",
    "        const submitBtn = (\'$#login-form button[type=\"submit\"]\' ) as HTMLButtonElement;",
    "        submitBtn.disabled = true;",
    "        submitBtn.textContent = \'Authenticating...\';",
    "",
    "        signInWithEmailAndPassword(auth, username, inputPassword)",
    "            .then(() => {",
    "                sessionStorage.setItem(\'cf_auth\', \'true\');",
    "                hide(\'$#login-screen\' );",
    "                show(\'$#admin-dashboard\' );",
    "                $\'#login-error\' .textContent = \'\';",
    "                refreshAll();",
    "                submitBtn.disabled = false;",
    "                submitBtn.textContent = \'Logout\';",
    "                (\'$#login-password\' ) as HTMLInputElement).value = \'\';",
    "            })",
    "            .catch((err: any) => {",
    "                let errorMessage = \'Invalid username or password.\';",
    "                if (err?.code === \'auth/user-not-found\') errorMessage = \'User not found.\';",
    "                else if (err?.code === \'auth/wrong-password\') errorMessage = \'Wrong password.\';",
    "                else if (err?.code === \'auth/invalid-email\') errorMessage = \'Invalid email address.\';",
    "                else if (err?.code === \'auth/invalid-credential\') errorMessage = \'Invalid credentials.\';",
    "                (\'$#login-error\' ) .textContent = errorMessage;",
    "                submitBtn.disabled = false;",
    "                submitBtn.textContent = \'Login\';",
    "            });"
];

lines.splice(startIdx, endIdx - startIdx + 1, ...newBlock);

fs.writeFileSync('src/admin.ts', lines.join('\n'), 'utf8');
console.log('Login handler replaced successfully');