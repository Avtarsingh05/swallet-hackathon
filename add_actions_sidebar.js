const fs = require('fs');
const filePath = 'src/app/swallet/dashboard/page.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const replacement = `            </nav>

            {/* Quick Actions in Sidebar */}
            <div className="px-3 py-4 border-t border-sw-border space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-sw-text-muted px-2 mb-2">Actions</p>
              <button
                onClick={handleOpenTransfer}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all text-sw-blue bg-sw-blue-light hover:bg-sw-blue/10 border border-sw-blue/20 shadow-sm"
              >
                <Send className="h-4 w-4 shrink-0" />
                Send Money
              </button>
              <button
                onClick={handleOpenWithdraw}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all text-sw-warning bg-sw-warning-bg hover:bg-amber-100 border border-sw-warning-border shadow-sm"
              >
                <Download className="h-4 w-4 shrink-0" />
                Withdraw
              </button>
            </div>

            {/* User + Logout */}`;

content = content.replace(
    /            <\/nav>\s*\{\/\* User \+ Logout \*\/\}/g,
    replacement
);

fs.writeFileSync(filePath, content, 'utf-8');
console.log("Added Send and Withdraw to Side Pane!");
