const fs = require('fs');
const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// The desktop layout has "hidden  min-h-screen". Replace it with "hidden lg:flex min-h-screen"
content = content.replace(
    /<div className="hidden  min-h-screen/g,
    '<div className="hidden lg:flex min-h-screen'
);

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Fixed desktop wrapper visibility!");
