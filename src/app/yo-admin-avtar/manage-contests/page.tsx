'use client';
import { ContestsTable } from "@/components/admin/contests/contests-table";

export default function ManageContestsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Manage Contests</h1>
                <p className="text-muted-foreground">View, edit, or cancel existing contests.</p>
            </div>
            <ContestsTable />
        </div>
    )
}
