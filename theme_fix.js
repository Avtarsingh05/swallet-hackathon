const fs = require('fs');

const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Fix the balance card style gradient
content = content.replace(
    /style={{ background: 'linear-gradient\(135deg, \#0f1f3d 0%, \#0a2a1a 40%, \#061a2a 100%\)' }}/g,
    'className="col-span-2 relative rounded-2xl overflow-hidden border border-slate-200 p-8 bg-white shadow-sm"'
);
// Above replace will result in className="col-span-2... bg-white shadow-sm" since the original line had className="..." before style="..."
// Wait, the original line was:
// <div className="col-span-2 relative rounded-2xl overflow-hidden border border-slate-200 p-8" style={{ background: 'linear-gradient(135deg, #0f1f3d 0%, #0a2a1a 40%, #061a2a 100%)' }}>
content = content.replace(
    /<div className="col-span-2 relative rounded-2xl overflow-hidden border border-slate-200 p-8" style=\{\{ background: 'linear-gradient\(135deg, #0f1f3d 0%, #0a2a1a 40%, #061a2a 100%\)' \}\}>/g,
    '<div className="col-span-2 relative rounded-2xl overflow-hidden border border-slate-200 p-8 bg-white shadow-sm">'
);

// Fix redundant "Shared Wallet"
content = content.replace(
    /<span className="text-\[10px\] font-bold text-slate-800\/30 uppercase tracking-widest border border-slate-200 rounded-full px-3 py-1">Shared Wallet<\/span>/g,
    '' // Remove it completely to fix the "Shared Wallet Shared Wallet" redundancy
);

// Fix colors
content = content.replace(/text-slate-800\/30/g, 'text-slate-500');
content = content.replace(/text-slate-800\/40/g, 'text-slate-600');
content = content.replace(/text-slate-800\/50/g, 'text-slate-500');
content = content.replace(/text-amber-400/g, 'text-amber-600');
content = content.replace(/border-amber-500\/20/g, 'border-amber-200');
content = content.replace(/bg-amber-500\/5/g, 'bg-amber-50');
content = content.replace(/bg-amber-500\/10/g, 'bg-amber-100');
content = content.replace(/hover:bg-amber-500\/10/g, 'hover:bg-amber-100');

content = content.replace(/text-purple-400/g, 'text-purple-600');
content = content.replace(/border-purple-500\/20/g, 'border-purple-200');
content = content.replace(/bg-purple-500\/5/g, 'bg-purple-50');
content = content.replace(/bg-purple-500\/10/g, 'bg-purple-100');
content = content.replace(/hover:bg-purple-500\/10/g, 'hover:bg-purple-100');

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Colors fixed!");
