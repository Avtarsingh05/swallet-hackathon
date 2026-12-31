const fs = require('fs');

const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Fix text-white and text-white/* in the mobile layout (or any remaining)
content = content.replace(/text-white\/[0-9]+/g, 'text-sw-text-muted');
content = content.replace(/hover:text-white/g, 'hover:text-sw-primary');

// Fix bg-white/5 or bg-white/10
content = content.replace(/bg-white\/[0-9]+/g, 'bg-sw-section');

// Fix border-white/5 etc
content = content.replace(/border-white\/[0-9]+/g, 'border-sw-border');
content = content.replace(/divide-white\/[0-9]+/g, 'divide-sw-border');

// Text-muted-foreground
content = content.replace(/text-muted-foreground\/[0-9]+/g, 'text-sw-text-muted');

// Fix some desktop explicit text-white
content = content.replace(/text-white tracking-tight/g, 'text-sw-text-primary tracking-tight');

// Add credits buttons border
content = content.replace(/border-\[\#4f46e5\]/g, 'border-sw-primary');

// Re-check for any raw text-white that is NOT inside bg-sw-primary
// Instead of complex regex, let's just make sure the primary text is sw-text-primary
content = content.replace(/"text-5xl md:text-7xl font-black text-white/g, '"text-5xl md:text-7xl font-black text-sw-text-primary');

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Fixed extra white colors!");
