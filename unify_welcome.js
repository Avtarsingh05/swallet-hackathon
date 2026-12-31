const fs = require('fs');
const filePath = 'src/app/swallet/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// The file has two sections now, one in <div className="lg:hidden"> and one in <div className="hidden lg:block">
// Since we want BOTH to be light theme and use the new tailwind colors, actually wait...
// It's easier to just strip the mobile part out, and remove the "hidden lg:block" wrapper from the desktop part!
// Let's do that!

const desktopStart = content.indexOf('<div className="hidden lg:block">');
if (desktopStart !== -1) {
    const beforeMobile = content.slice(0, content.indexOf('<div className="lg:hidden">'));
    const desktopContent = content.slice(desktopStart + '<div className="hidden lg:block">'.length, content.lastIndexOf('</div>\n    </>\n  );\n}'));
    
    // Now we have the desktop (light theme) content. It's using inline styles.
    // Let's clean it up or just keep it as the single return value.
    const newContent = beforeMobile + desktopContent + '\n    </>\n  );\n}';
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log("Welcome page unified to light theme!");
} else {
    console.log("Could not find desktop section in welcome page");
}
