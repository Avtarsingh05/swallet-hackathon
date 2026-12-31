const fs = require('fs');

const filePath = 'src/app/swallet/login/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// We need to add `getDocs`, `query`, `where`, `collection`, `limit` to firebase imports
if (!content.includes('getDocs')) {
    content = content.replace(
        "import { doc, setDoc } from 'firebase/firestore';",
        "import { doc, setDoc, getDocs, query, where, collection, limit } from 'firebase/firestore';"
    );
}

// Modify handleSubmit
// Find:
//       if (mode === 'login') {
//         await signInWithEmailAndPassword(auth, email.trim(), password);
//         toast({ title: 'Access Granted', description: 'Welcome to SWallet Dashboard.' });
//       }

const loginBlock = `      if (mode === 'login') {
        let loginEmail = email.trim();
        // Check if it looks like a mobile number (10 digits)
        if (/^\\d{10}$/.test(loginEmail)) {
          const usersRef = collection(firestore, 'users');
          const q = query(usersRef, where('mobile', '==', loginEmail), limit(1));
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            loginEmail = snapshot.docs[0].data().email;
          } else {
            // Also try with +91 prefix
            const q2 = query(usersRef, where('mobile', '==', '+91' + loginEmail), limit(1));
            const snap2 = await getDocs(q2);
            if (!snap2.empty) {
              loginEmail = snap2.docs[0].data().email;
            }
          }
        }
        await signInWithEmailAndPassword(auth, loginEmail, password);
        toast({ title: 'Access Granted', description: 'Welcome to SWallet Dashboard.' });
      }`;

content = content.replace(
    /      if \(mode === 'login'\) \{\s*await signInWithEmailAndPassword\(auth, email\.trim\(\), password\);\s*toast\(\{ title: 'Access Granted', description: 'Welcome to SWallet Dashboard.' \}\);\s*\}/,
    loginBlock
);

// Also change the placeholder to "Email or Mobile Number"
content = content.replace(
    /placeholder="name@example\.com"/g,
    'placeholder="Email or 10-digit Mobile Number"'
);
content = content.replace(
    /type="email"/g,
    'type="text"'
);

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Updated login page to support mobile numbers!");
