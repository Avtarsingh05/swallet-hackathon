'use client';
import { useFirebase, useMemoFirebase } from "@/firebase";
import { doc, runTransaction, getDocs, query, where, collection } from "firebase/firestore";
import type { Contest, Team, AppUser } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import Image from 'next/image';

interface ApprovalsTableProps {
    initialPendingTeams: Team[];
    initialContests: Contest[];
    initialUsers: AppUser[];
}

export function ApprovalsTable({ initialPendingTeams, initialContests, initialUsers }: ApprovalsTableProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [pendingTeams, setPendingTeams] = useState(initialPendingTeams);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const contestMap = useMemoFirebase(() => new Map(initialContests.map(c => [c.id, c.name])), [initialContests]);
    const userMap = useMemoFirebase(() => new Map(initialUsers.map(u => [u.uid, u.name])), [initialUsers]);

    const handleApproval = async (team: Team, newStatus: 'Registered' | 'Rejected') => {
        setUpdatingId(team.id);
        try {
            const teamRef = doc(firestore, `contests/${team.contestId}/teams`, team.id);
            const registrationsRef = collection(firestore, `users/${team.leaderUid}/registrations`);
            const q = query(registrationsRef, where('teamId', '==', team.id));
            const regSnapshot = await getDocs(q);

            if (regSnapshot.empty) {
                throw new Error("Could not find user registration to update.");
            }
            const registrationRef = regSnapshot.docs[0].ref;

            await runTransaction(firestore, async (transaction) => {
                const teamDoc = await transaction.get(teamRef);
                if (!teamDoc.exists()) throw new Error("Team does not exist");
                
                if (newStatus === 'Rejected') {
                    // When rejecting, free up the slots that were reserved when the team was created.
                    const contestRef = doc(firestore, 'contests', team.contestId);
                    const contestDoc = await transaction.get(contestRef);
                    if (contestDoc.exists()) {
                        const contestData = contestDoc.data() as Contest;
                        transaction.update(contestRef, { slotsFilled: Math.max(0, (contestData.slotsFilled || 0) - team.members.length) });
                    }
                }
                
                transaction.update(teamRef, { status: newStatus });
                transaction.update(registrationRef, { status: newStatus });
            });
            
            // Optimistically update UI
            setPendingTeams(currentTeams => currentTeams.filter(t => t.id !== team.id));

            toast({ title: 'Success', description: `Registration has been ${newStatus === 'Registered' ? 'approved' : 'rejected'}.` });

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
        } finally {
            setUpdatingId(null);
        }
    };
    
    if (pendingTeams.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                <h3 className="text-xl font-semibold">No Pending Approvals</h3>
                <p className="mt-2 text-sm text-muted-foreground">There are no payment submissions awaiting verification.</p>
            </div>
        );
    }

    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Contest</TableHead>
                            <TableHead>Team</TableHead>
                            <TableHead>Leader</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Screenshot</TableHead>
                            <TableHead>Submitted At</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pendingTeams.map((team) => (
                            <TableRow key={team.id}>
                                <TableCell>{contestMap.get(team.contestId) ?? 'Unknown'}</TableCell>
                                <TableCell className="font-medium">{team.name}</TableCell>
                                <TableCell>{userMap.get(team.leaderUid) ?? 'Unknown'}</TableCell>
                                <TableCell>₹{team.paymentAmount}</TableCell>
                                <TableCell>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" size="sm" disabled={!team.screenshotUrl}>
                                                <ImageIcon className="mr-2 h-4 w-4" /> View
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                            <DialogHeader>
                                                <DialogTitle>Payment Screenshot</DialogTitle>
                                                <DialogDescription>Team: {team.name}</DialogDescription>
                                            </DialogHeader>
                                            <div className="relative w-full h-96 my-4">
                                                <Image src={team.screenshotUrl!} alt="Payment Screenshot" layout="fill" objectFit="contain" />
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                </TableCell>
                                <TableCell>{team.createdAt.toDate ? format(team.createdAt.toDate(), 'PPpp') : 'N/A'}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    {updatingId === team.id ? (
                                        <Loader2 className="h-5 w-5 animate-spin inline-flex" />
                                    ) : (
                                        <>
                                            <Button size="sm" variant="destructive" onClick={() => handleApproval(team, 'Rejected')}>
                                                <X className="mr-2 h-4 w-4"/> Reject
                                            </Button>
                                            <Button size="sm" onClick={() => handleApproval(team, 'Registered')}>
                                                <Check className="mr-2 h-4 w-4"/> Approve
                                            </Button>
                                        </>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
