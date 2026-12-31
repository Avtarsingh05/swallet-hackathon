const fs = require('fs');

const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const desktopStartMarker = '<div className="hidden lg:flex';
if (!content.includes(desktopStartMarker)) {
    console.error("Desktop marker not found");
    process.exit(1);
}

const parts = content.split(desktopStartMarker);
const mobilePart = parts[0];
let desktopPart = desktopStartMarker + parts[1];

// Regex replacements
const replacements = [
    [/bg-\[\#020817\]/g, 'bg-[#f8f9fa]'],
    [/bg-\[\#0a1628\]/g, 'bg-white'],
    [/bg-\[\#0f1f3d\]/g, 'bg-white'],
    [/bg-\[\#0a1628\]\/95/g, 'bg-white'],
    [/text-white/g, 'text-slate-800'],
    [/text-white\/[0-9]+/g, 'text-slate-500'],
    [/border-white\/[0-9]+/g, 'border-slate-200'],
    [/bg-white\/[0-9]+/g, 'bg-slate-50'],
    [/bg-black\/[0-9]+/g, 'bg-slate-50'],
    [/text-muted-foreground\/40/g, 'text-slate-400'],
    [/text-muted-foreground\/50/g, 'text-slate-500'],
    [/text-muted-foreground/g, 'text-slate-600'],
    
    // Theme colors
    [/text-primary/g, 'text-[#4f46e5]'],
    [/bg-primary/g, 'bg-[#4f46e5]'],
    [/border-primary/g, 'border-[#4f46e5]'],
    [/shadow-primary/g, 'shadow-indigo-500'],
    [/ring-primary/g, 'ring-[#4f46e5]'],
    [/from-primary/g, 'from-[#4f46e5]'],
    [/to-primary/g, 'to-[#4f46e5]'],
    
    [/bg-\[\#22c55e\]/g, 'bg-[#10b981]'],
    [/text-red-400/g, 'text-red-600'],
    [/text-green-400/g, 'text-[#10b981]'],
    [/text-blue-400/g, 'text-blue-600'],
    [/bg-red-500\/20/g, 'bg-red-50'],
    [/bg-green-500\/20/g, 'bg-emerald-50'],
    
    [/bg-black/g, 'bg-slate-50'],
    
    // Fix primary foreground
    [/text-\[\#4f46e5\]-foreground/g, 'text-white'],
    [/text-primary-foreground/g, 'text-white'],
];

for (const [pattern, replacement] of replacements) {
    desktopPart = desktopPart.replace(pattern, replacement);
}

fs.writeFileSync(filePath, mobilePart + desktopPart, 'utf-8');
console.log("Theme updated successfully via Node!");
