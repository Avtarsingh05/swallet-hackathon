'use client';
import { PaymentsTable } from "@/components/admin/payments/payments-table";

export default function PaymentsLogPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Payments Log</h1>
                <p className="text-muted-foreground">A log of all payment transactions from PayU.</p>
            </div>
            <PaymentsTable />
        </div>
    );
}
