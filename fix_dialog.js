const fs = require('fs');
let c = fs.readFileSync('src/app/swallet/dashboard/page.tsx', 'utf-8');

// Add text colors to ALL Dialog Titles
c = c.replace(/<DialogTitle className="([^"]+)"/g, '<DialogTitle className="$1 text-sw-text-primary"');
// Add text colors to ALL Dialog Descriptions
c = c.replace(/<DialogDescription className="([^"]+)"/g, '<DialogDescription className="$1 text-sw-text-muted"');

// Fix button text colors for primary buttons in dialogs
c = c.replace(/<Button type="submit" disabled={isWithdrawing} className="([^"]+)"/g, '<Button type="submit" disabled={isWithdrawing} className="$1 bg-sw-primary text-white hover:bg-indigo-700"');
c = c.replace(/<Button type="submit" disabled={isSettingPin} className="([^"]+)"/g, '<Button type="submit" disabled={isSettingPin} className="$1 bg-sw-primary text-white hover:bg-indigo-700"');
c = c.replace(/<Button type="submit" disabled={isTransferring \|\| isWithdrawing} className="([^"]+)"/g, '<Button type="submit" disabled={isTransferring || isWithdrawing} className="$1 bg-sw-primary text-white hover:bg-indigo-700"');
c = c.replace(/<Button type="button" onClick=\{handleVerifyPayment\} disabled=\{!paymentGatewayDetails\} className="([^"]+)"/g, '<Button type="button" onClick={handleVerifyPayment} disabled={!paymentGatewayDetails} className="$1 bg-sw-primary text-white hover:bg-indigo-700"');

fs.writeFileSync('src/app/swallet/dashboard/page.tsx', c);
console.log('Fixed dialog colors!');
