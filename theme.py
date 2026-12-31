import re

with open('src/app/swallet/dashboard/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find the start of the desktop view
desktop_start_marker = '<div className="hidden lg:flex'
if desktop_start_marker not in content:
    print("Desktop marker not found")
    exit(1)

parts = content.split(desktop_start_marker, 1)
mobile_part = parts[0]
desktop_part = desktop_start_marker + parts[1]

# Now, we do regex replacements on desktop_part to change dark theme to light theme.
replacements = {
    r'bg-\[\#020817\]': 'bg-[#f8f9fa]',
    r'bg-\[\#0a1628\]': 'bg-white',
    r'bg-\[\#0f1f3d\]': 'bg-white',
    r'bg-\[\#0a1628\]/95': 'bg-white',
    r'text-white': 'text-[#1e293b]', # text-slate-800
    r'text-white/([0-9]+)': lambda m: f'text-slate-500', # simplify alpha white to gray
    r'border-white/([0-9]+)': 'border-[#e2e8f0]', # border-slate-200
    r'bg-white/([0-9]+)': 'bg-slate-100',
    r'bg-black/([0-9]+)': 'bg-slate-50',
    r'text-muted-foreground/40': 'text-slate-400',
    r'text-muted-foreground/50': 'text-slate-500',
    r'text-muted-foreground': 'text-slate-500',
    
    # Theme colors (screenshot uses Indigo/Purple instead of Green)
    r'text-primary': 'text-[#4f46e5]',
    r'bg-primary': 'bg-[#4f46e5]',
    r'border-primary': 'border-[#4f46e5]',
    r'shadow-primary': 'shadow-indigo-500',
    r'ring-primary': 'ring-[#4f46e5]',
    r'from-primary': 'from-[#4f46e5]',
    r'to-primary': 'to-[#4f46e5]',
    
    r'bg-[#22c55e]': 'bg-[#10b981]',
    r'text-red-400': 'text-red-500',
    r'text-green-400': 'text-green-600',
    r'text-blue-400': 'text-blue-600',
    r'bg-red-500/20': 'bg-red-50',
    r'bg-green-500/20': 'bg-green-50',
    
    # Fix specific backgrounds
    r'bg-black': 'bg-slate-100',
    r'bg-slate-100/40': 'bg-white', # If we changed black/40 to slate-100/40
}

new_desktop_part = desktop_part
for pattern, replacement in replacements.items():
    if callable(replacement):
        new_desktop_part = re.sub(pattern, replacement, new_desktop_part)
    else:
        new_desktop_part = re.sub(pattern, replacement, new_desktop_part)

# Also fix any "text-primary-foreground" to "text-white" so buttons stay readable
new_desktop_part = new_desktop_part.replace('text-[#1e293b]-foreground', 'text-white') 
new_desktop_part = new_desktop_part.replace('text-primary-foreground', 'text-white')

with open('src/app/swallet/dashboard/page.tsx', 'w', encoding='utf-8') as f:
    f.write(mobile_part + new_desktop_part)

print("Theme updated successfully!")
