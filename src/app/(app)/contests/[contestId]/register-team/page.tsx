'use client';
import { RegisterTeamForm } from '@/components/contests/register-team-form';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import type { Contest } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function RegisterTeamPage() {
    const { firestore } = useFirebase();
    const params = useParams();
    const contestId = params.contestId as string;

    const contestDocRef = useMemoFirebase(() => contestId ? doc(firestore, 'contests', contestId) : null, [firestore, contestId]);
    const { data: contest, isLoading } = useDoc<Contest>(contestDocRef);
    
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">
                    {isLoading ? <Skeleton className="h-9 w-64" /> : (contest?.type === 'Hackathon' ? 'Register for Hackathon' : 'Tournament Registration')}
                </h1>
                {contest && <p className="text-muted-foreground">You are registering a team for: <span className="font-bold text-primary">{contest.name}</span></p>}
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Team Details</CardTitle>
                    <CardDescription>Fill in your team's information and complete the payment using your wallet balance.</CardDescription>
                </CardHeader>
                <CardContent>
                {isLoading && (
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                )}
                {contest && <RegisterTeamForm contest={contest} />}
                </CardContent>
            </Card>
        </div>
    );
}
