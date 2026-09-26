'use client';
import { PreviousContestsTable } from "@/components/admin/contests/previous-contests-table";

export default function PreviousContestsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Previous Contests</h1>
                <p className="text-muted-foreground">View past contests and edit their winner declarations.</p>
            </div>
            <PreviousContestsTable />
        </div>
    )
}
