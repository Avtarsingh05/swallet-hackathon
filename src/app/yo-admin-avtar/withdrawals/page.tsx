'use client';
import { WithdrawalsTable } from "@/components/admin/withdrawals/withdrawals-table";
import { Wallet, AlertTriangle } from "lucide-react";

export default function AdminWithdrawalsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                        <Wallet className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-headline font-bold tracking-tight">SWallet Payouts</h1>
                        <p className="text-muted-foreground text-sm">Manage withdrawal requests from the SWallet app. Pay via UPI and enter the UTR number to confirm.</p>
                    </div>
                </div>
            </div>

            {/* How it works */}
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="space-y-1 text-sm">
                    <p className="font-semibold text-amber-400">How to process a withdrawal</p>
                    <ol className="list-decimal list-inside text-muted-foreground space-y-1 text-xs">
                        <li>Copy the user's UPI ID from the table.</li>
                        <li>Transfer the amount manually via your UPI app.</li>
                        <li>Click <strong className="text-white">Mark Paid</strong>, enter the UTR / bank reference number, and confirm.</li>
                        <li>The user will see <em>Withdrawal Approved</em> in their SWallet transaction history.</li>
                        <li>If the UPI ID is invalid, click <strong className="text-white">Reject</strong> — the amount is automatically refunded to their SWallet balance.</li>
                    </ol>
                </div>
            </div>

            <WithdrawalsTable />
        </div>
    );
}
