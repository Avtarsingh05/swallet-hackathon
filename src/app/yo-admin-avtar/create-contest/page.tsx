'use client';
import { ContestForm } from '@/components/admin/contests/contest-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function CreateContestPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Create Contest</h1>
                <p className="text-muted-foreground">Fill out the form to create a new gaming tournament or hackathon.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Contest Details</CardTitle>
                    <CardDescription>Provide all the necessary information for the new contest.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ContestForm />
                </CardContent>
            </Card>
        </div>
    )
}
