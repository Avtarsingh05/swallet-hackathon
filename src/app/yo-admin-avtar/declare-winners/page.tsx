'use client';
import { DeclareWinnerForm } from "@/components/admin/winnings/declare-winner-form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function DeclareWinnersContent() {
    const searchParams = useSearchParams();
    const contestId = searchParams.get('contestId');

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Declare Winners</h1>
                <p className="text-muted-foreground">Select a completed contest to assign positions and prizes to participants.</p>
            </div>
            <DeclareWinnerForm contestId={contestId} />
        </div>
    );
}


export default function DeclareWinnersPage() {
    return (
        <Suspense fallback={
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        }>
            <DeclareWinnersContent />
        </Suspense>
    );
}
