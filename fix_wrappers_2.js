const fs = require('fs');

const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// The file has something like:
// return (
//      <>
//        {/* .... MOBILE LAYOUT ... */}
//        <div className=" min-h-screen bg-sw-bg text-sw-text-primary pb-20">

content = content.replace(
    /return \(\s*<>\s*\{\/\*[\s\S]*?\*\/\}\s*<div className="([^"]*)"/,
    'return (\n      <>\n        {/* MOBILE LAYOUT */}\n        <div className="lg:hidden $1"'
);

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Fixed dashboard wrappers again!");
