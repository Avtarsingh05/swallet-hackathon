const fs = require('fs');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf-8');

    // Strip lg: prefix classes because the whole app is now light theme
    content = content.replace(/lg:[a-zA-Z0-9_/\-\[\]#.]+/g, '');

    const classMap = {
        // Backgrounds
        'bg-\\[\\#020817\\]': 'bg-sw-bg',
        'bg-\\[\\#0a1628\\]': 'bg-sw-card',
        'bg-\\[\\#0f1f3d\\]': 'bg-sw-card',
        'bg-\\[\\#0a1628\\]\\/95': 'bg-sw-card',
        'bg-black\\/20': 'bg-sw-section',
        'bg-black\\/30': 'bg-sw-section',
        'bg-black\\/40': 'bg-sw-section',
        'bg-white\\/\\[0\\.02\\]': 'bg-sw-section',
        'bg-white\\/\\[0\\.03\\]': 'bg-sw-section',
        'bg-\\[\\#f8f9fa\\]': 'bg-sw-bg',
        'bg-\\[\\#050d1e\\]': 'bg-sw-bg',
        'bg-white': 'bg-sw-card',
        'bg-slate-50': 'bg-sw-section',
        'bg-slate-100': 'bg-sw-section',
        'bg-slate-100\\/40': 'bg-sw-section',
        'bg-slate-100\\/50': 'bg-sw-section',
        
        // Text
        'text-white': 'text-sw-text-primary',
        'text-black': 'text-sw-text-primary',
        'text-white\\/30': 'text-sw-text-muted',
        'text-white\\/40': 'text-sw-text-muted',
        'text-white\\/50': 'text-sw-text-secondary',
        'text-white\\/60': 'text-sw-text-secondary',
        'text-white\\/70': 'text-sw-text-secondary',
        'text-white\\/90': 'text-sw-text-primary',
        'text-muted-foreground': 'text-sw-text-secondary',
        'text-muted-foreground\\/40': 'text-sw-text-muted',
        'text-\\[\\#1e293b\\]': 'text-sw-text-primary',
        'text-slate-800': 'text-sw-text-primary',
        'text-slate-800\\/30': 'text-sw-text-muted',
        'text-slate-800\\/40': 'text-sw-text-secondary',
        'text-slate-800\\/50': 'text-sw-text-secondary',
        'text-slate-600': 'text-sw-text-secondary',
        'text-slate-500': 'text-sw-text-muted',
        'text-slate-400': 'text-sw-text-muted',
        
        // Borders
        'border-white\\/5': 'border-sw-border',
        'border-white\\/10': 'border-sw-border-strong',
        'border-slate-200': 'border-sw-border',
        
        // Primary / Brand
        'text-primary': 'text-sw-primary',
        'text-primary\\/60': 'text-sw-primary/60',
        'text-primary\\/70': 'text-sw-primary/70',
        'bg-primary': 'bg-sw-primary',
        'bg-primary\\/5': 'bg-sw-primary-light',
        'bg-primary\\/10': 'bg-sw-primary-light',
        'bg-primary\\/15': 'bg-sw-primary-light',
        'bg-primary\\/20': 'bg-sw-primary-light',
        'border-primary\\/20': 'border-sw-primary/20',
        'border-primary\\/30': 'border-sw-primary/30',
        'border-primary': 'border-sw-primary',
        'text-\\[\\#4f46e5\\]': 'text-sw-primary',
        'text-\\[\\#4f46e5\\]\\/70': 'text-sw-primary/70',
        'bg-\\[\\#4f46e5\\]': 'bg-sw-primary',
        'bg-\\[\\#4f46e5\\]\\/5': 'bg-sw-primary-light',
        'bg-\\[\\#4f46e5\\]\\/10': 'bg-sw-primary-light',
        'bg-\\[\\#4f46e5\\]\\/20': 'bg-sw-primary-light',
        'border-\\[\\#4f46e5\\]\\/20': 'border-sw-primary/20',
        'border-\\[\\#4f46e5\\]\\/30': 'border-sw-primary/30',
        'text-primary-foreground': 'text-white',
        'text-\\[\\#4f46e5\\]-foreground': 'text-white',
        
        // Semantic Actions
        'text-blue-400': 'text-sw-blue',
        'text-blue-500': 'text-sw-blue',
        'text-blue-600': 'text-sw-blue',
        'bg-blue-500\\/5': 'bg-sw-blue-light',
        'bg-blue-500\\/10': 'bg-sw-blue-light',
        'bg-blue-600\\/5': 'bg-sw-blue-light',
        'border-blue-500\\/20': 'border-sw-blue/20',
        
        'text-amber-400': 'text-sw-warning',
        'text-amber-500': 'text-sw-warning',
        'text-amber-600': 'text-sw-warning',
        'bg-amber-500\\/5': 'bg-sw-warning-bg',
        'bg-amber-500\\/10': 'bg-sw-warning-bg',
        'bg-amber-50': 'bg-sw-warning-bg',
        'bg-amber-100': 'bg-sw-warning-bg',
        'border-amber-500\\/20': 'border-sw-warning-border',
        'border-amber-200': 'border-sw-warning-border',
        
        'text-purple-400': 'text-sw-violet',
        'text-purple-500': 'text-sw-violet',
        'text-purple-600': 'text-sw-violet',
        'bg-purple-500\\/5': 'bg-sw-violet-light',
        'bg-purple-500\\/10': 'bg-sw-violet-light',
        'bg-purple-50': 'bg-sw-violet-light',
        'bg-purple-100': 'bg-sw-violet-light',
        'border-purple-500\\/20': 'border-sw-violet/20',
        'border-purple-200': 'border-sw-violet/20',
        
        'text-green-400': 'text-sw-success',
        'text-green-500': 'text-sw-success',
        'text-green-600': 'text-sw-success',
        'bg-green-500\\/10': 'bg-sw-success-bg',
        'bg-green-500\\/20': 'bg-sw-success-bg',
        'text-\\[\\#10b981\\]': 'text-sw-success',
        'bg-\\[\\#10b981\\]': 'bg-sw-success',
        
        'text-red-400': 'text-sw-danger',
        'text-red-500': 'text-sw-danger',
        'text-red-600': 'text-sw-danger',
        'bg-red-500\\/10': 'bg-sw-danger-bg',
        'bg-red-500\\/20': 'bg-sw-danger-bg',
        'bg-red-50': 'bg-sw-danger-bg',
        
        // Shadows
        'shadow-2xl': 'shadow-[0_4px_20px_rgba(15,23,42,0.04)]',
        'shadow-lg': 'shadow-[0_4px_20px_rgba(15,23,42,0.04)]',
        'shadow-sm': 'shadow-[0_4px_20px_rgba(15,23,42,0.04)]',
        'shadow-\\[0_0_30px_rgba\\(79\\,70\\,229\\,0\\.15\\)\\]': 'shadow-[0_4px_20px_rgba(15,23,42,0.04)]',
        'shadow-\\[0_0_30px_rgba\\(34\\,197\\,94\\,0\\.15\\)\\]': 'shadow-[0_4px_20px_rgba(15,23,42,0.04)]',
        
        // Remove bg-black entirely when it's standalone (like icons)
        'bg-black': 'bg-sw-surface',
    };

    // Remove gradients
    content = content.replace(/bg-gradient-to-[a-z]+ from-[^\s]+ to-[^\s]+/g, 'bg-sw-surface');
    
    // Sort keys by length descending to prevent partial replacements
    const sortedKeys = Object.keys(classMap).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
        // We use a regex that ensures word boundaries but allows Tailwind special chars
        const regex = new RegExp('(?<=[\\s"\'])' + key + '(?=[\\s"\'])', 'g');
        content = content.replace(regex, classMap[key]);
    }

    // Fix remaining text-black in primary buttons 
    // Usually buttons are: "bg-sw-primary text-sw-text-primary" but they should be "bg-sw-primary text-white"
    content = content.replace(/bg-sw-primary text-sw-text-primary/g, 'bg-sw-primary text-white');

    // Fix rounded classes (reduce excessive rounding)
    content = content.replace(/rounded-3xl/g, 'rounded-2xl');

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log("Processed: " + filePath);
}

processFile('src/app/swallet/dashboard/page.tsx');
processFile('src/app/swallet/login/page.tsx');
