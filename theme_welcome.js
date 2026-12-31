const fs = require('fs');

const filePath = 'src/app/swallet/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const returnStart = content.indexOf('  return (\n    <div style={{ minHeight: \'100vh\'');
if (returnStart === -1) {
    console.error("Return start not found");
    process.exit(1);
}

const beforeReturn = content.slice(0, returnStart);
let returnBlock = content.slice(returnStart + '  return (\n'.length);
const closingTag = '\n    </div>\n  );\n}';
returnBlock = returnBlock.substring(0, returnBlock.length - closingTag.length + '\n    </div>'.length);

// For desktop part, we need to do regex replacements on the inline styles.
// Since it's all inline styles, we change:
// backgroundColor/background from dark colors to light colors, etc.
let desktopPart = returnBlock;
const classReplacements = [
    // Backgrounds
    [/background: '\#020817'/g, "background: '#f8f9fa'"],
    [/background: 'rgba\(0,0,0,0\.20\)'/g, "background: 'rgba(0,0,0,0.05)'"],
    [/background: 'rgba\(255,255,255,0\.03\)'/g, "background: '#ffffff'"],
    [/background: 'rgba\(255,255,255,0\.04\)'/g, "background: '#ffffff'"],
    
    // Borders
    [/border: '1px solid rgba\(255,255,255,0\.06\)'/g, "border: '1px solid rgba(0,0,0,0.1)'"],
    [/border: '1px solid rgba\(255,255,255,0\.05\)'/g, "border: '1px solid rgba(0,0,0,0.1)'"],
    [/borderBottom: '1px solid rgba\(255,255,255,0\.05\)'/g, "borderBottom: '1px solid rgba(0,0,0,0.1)'"],
    [/borderTop: '1px solid rgba\(255,255,255,0\.05\)'/g, "borderTop: '1px solid rgba(0,0,0,0.1)'"],
    
    // Text colors
    [/color: '\#fff'/g, "color: '#1e293b'"], // main text
    [/color: 'rgba\(255,255,255,0\.60\)'/g, "color: 'rgba(0,0,0,0.6)'"], // secondary text
    [/color: 'rgba\(255,255,255,0\.40\)'/g, "color: 'rgba(0,0,0,0.5)'"], // muted text
    [/color: 'rgba\(255,255,255,0\.35\)'/g, "color: 'rgba(0,0,0,0.5)'"], // muted text
    
    // Gradients
    [/background: 'linear-gradient\(to right, \#ffffff, hsl\(var\(--primary\)\)\)'/g, "background: 'linear-gradient(to right, #1e293b, #4f46e5)'"],
    
    // Theme colors (Primary to Indigo)
    [/hsl\(var\(--primary\)\)/g, "#4f46e5"],
    [/rgba\(34,197,94/g, "rgba(79,70,229"], // change primary color in rgba() to indigo
    
    // Shadows
    [/boxShadow: '0 0 30px rgba\(34,197,94,0\.15\)'/g, "boxShadow: '0 0 30px rgba(79,70,229,0.15)'"],
];

for (const [pattern, replacement] of classReplacements) {
    desktopPart = desktopPart.replace(pattern, replacement);
}

const newReturn = `  return (
    <>
      <div className="lg:hidden">
${returnBlock}
      </div>
      <div className="hidden lg:block">
${desktopPart}
      </div>
    </>
  );
}`;

fs.writeFileSync(filePath, beforeReturn + newReturn, 'utf-8');
console.log("Welcome page theme updated successfully!");
