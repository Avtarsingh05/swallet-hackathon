const fs = require('fs');

const filePath = 'src/app/swallet/login/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const returnStart = content.indexOf('  return (\n    <div className="min-h-screen bg-[#020817]');
if (returnStart === -1) {
    console.error("Return start not found");
    process.exit(1);
}

const beforeReturn = content.slice(0, returnStart);
let returnBlock = content.slice(returnStart);

// We want to create:
// return (
//   <>
//      <div className="lg:hidden block"> {original return block contents minus the hidden lg:flex part} </div>
//      <div className="hidden lg:flex"> {light theme return block contents} </div>
//   </>
// )

// But it's easier to just do it via string replacement of classes by adding lg: prefix.
// Let's replace classes in returnBlock:
const classReplacements = [
    [/bg-\[\#020817\]/g, 'bg-[#020817] lg:bg-[#f8f9fa]'],
    [/bg-primary\/20/g, 'bg-primary/20 lg:bg-[#4f46e5]/10'],
    [/bg-primary\/10/g, 'bg-primary/10 lg:bg-[#4f46e5]/10'],
    [/bg-primary/g, 'bg-primary lg:bg-[#4f46e5]'],
    [/text-primary\/60/g, 'text-primary/60 lg:text-[#4f46e5]/60'],
    [/text-primary/g, 'text-primary lg:text-[#4f46e5]'],
    [/border-primary\/20/g, 'border-primary/20 lg:border-[#4f46e5]/20'],
    [/border-primary\/50/g, 'border-primary/50 lg:border-[#4f46e5]/50'],
    [/shadow-\[0_0_30px_rgba\(34,197,94,0\.15\)\]/g, 'shadow-[0_0_30px_rgba(34,197,94,0.15)] lg:shadow-[0_0_30px_rgba(79,70,229,0.15)]'],
    
    // Auth Card
    [/bg-white\/\[0\.03\]/g, 'bg-white/[0.03] lg:bg-white'],
    [/border-white\/5/g, 'border-white/5 lg:border-slate-200'],
    [/border-white\/10/g, 'border-white/10 lg:border-slate-200'],
    [/text-white\/40/g, 'text-white/40 lg:text-slate-500'],
    [/text-white\/30/g, 'text-white/30 lg:text-slate-400'],
    [/text-white\/50/g, 'text-white/50 lg:text-slate-500'],
    [/text-white/g, 'text-white lg:text-slate-800'],
    [/bg-black\/40/g, 'bg-black/40 lg:bg-slate-100'],
    [/bg-black\/30/g, 'bg-black/30 lg:bg-slate-50'],
    [/text-black/g, 'text-black lg:text-white'], // Button text
    
    // Right side graphic
    [/bg-\[\#050d1e\]/g, 'bg-[#050d1e] lg:bg-slate-50'],
    [/bg-white\/\[0\.02\]/g, 'bg-white/[0.02] lg:bg-white'],
    
    // Exception for the "lg:text-white" in the button
    [/text-black lg:text-white shadow-lg/g, 'text-black lg:text-white lg:shadow-indigo-500/30 shadow-lg'],
];

let newReturnBlock = returnBlock;
for (const [pattern, replacement] of classReplacements) {
    newReturnBlock = newReturnBlock.replace(pattern, replacement);
}

fs.writeFileSync(filePath, beforeReturn + newReturnBlock, 'utf-8');
console.log("Login theme updated successfully!");
