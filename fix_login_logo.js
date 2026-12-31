const fs = require('fs');
let c = fs.readFileSync('src/app/swallet/login/page.tsx', 'utf-8');

// 1. Remove the Logo div completely
c = c.replace(/<div className="w-14 h-14 rounded-2xl bg-sw-primary[^>]*>\s*<Wallet className="h-7 w-7 text-sw-primary " \/>\s*<\/div>/, '');

// 2. Fix the site name so it's visible (remove bg-clip-text and text-transparent)
c = c.replace(/<h1 className="text-3xl font-black uppercase tracking-tighter italic bg-sw-surface bg-clip-text text-transparent m-0 leading-none">/g, '<h1 className="text-3xl font-black uppercase tracking-tighter italic text-sw-text-primary m-0 leading-none">');

fs.writeFileSync('src/app/swallet/login/page.tsx', c);
console.log('Fixed login logo and site name!');
