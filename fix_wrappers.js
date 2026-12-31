const fs = require('fs');

const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Find the Mobile View wrapper
// It used to be `<div className="lg:hidden min-h-screen...`
// Now it might just be `<div className=" min-h-screen...` or it doesn't have it.
// Let's check exactly where it starts.
// "<!-- ── Mobile / Default Dashboard ── -->" or similar.
// Actually, earlier the mobile wrapper was `<div className="lg:hidden pb-20">` or something.

// Let's just fix the desktop wrapper first:
content = content.replace(
    /<div className="hidden  min-h-screen/g,
    '<div className="hidden lg:flex min-h-screen'
);

// We need to find the start of the mobile view and add `lg:hidden`
// Usually the root return statement:
// return (
//   <>
//     {/* ── Mobile Dashboard ── */}
//     <div className="lg:hidden ...">
content = content.replace(
    /return \(\s*<>\s*<div className="([a-zA-Z0-9_\-\s]*)"/g,
    'return (\n    <>\n      <div className="lg:hidden $1"'
);

// Also we need to fix the gradient backgrounds that weren't caught in the regex:
content = content.replace(/style=\{\{\s*background:\s*'linear-gradient[^}]*\}\}/g, '');

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Fixed dashboard wrappers!");
