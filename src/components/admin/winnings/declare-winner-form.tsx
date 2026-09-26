'use client';
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { collection, doc, getDocs, query, where, writeBatch, increment } from "firebase/firestore";
import { useFirebase, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Contest, Team, LeaderboardEntry } from "@/lib/types";
import { useEffect, useState } from "react";
import { serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdmin } from "@/hooks/use-admin";

const winnerEntrySchema = z.object({
    uid: z.string(), 
    name: z.string(), 
    position: z.string(),
    amount: z.coerce.number().min(0),
});

const bulkWinnerSchema = z.object({
    contestId: z.string().min(1, "Please select a contest."),
    winners: z.array(winnerEntrySchema),
});

type BulkWinnerFormValues = z.infer<typeof bulkWinnerSchema>;

export function DeclareWinnerForm({ contestId: propContestId }: { contestId?: string | null }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const { isAdmin } = useAdmin();
    const [isUsersLoading, setIsUsersLoading] = useState(false);

    const { register, handleSubmit, control, watch, setValue, reset, formState: { isSubmitting, errors } } = useForm<BulkWinnerFormValues>({
        resolver: zodResolver(bulkWinnerSchema),
        defaultValues: { contestId: propContestId || "", winners: [] },
    });
    
    const { fields, replace } = useFieldArray({ control, name: "winners" });

    // Fetch all contests that are not upcoming/cancelled — includes ongoing, live, completed
    const contestsQuery = useMemoFirebase(() =>
        query(
            collection(firestore, 'contests'),
            where('status', 'in', ['ongoing', 'live', 'completed', 'upcoming'])
        ),
        [firestore]
    );
    const { data: allContests, isLoading: contestsLoading } = useCollection<Contest>(contestsQuery);

    const watchedContestId = watch('contestId');
    const selectedContestDocRef = useMemoFirebase(() => watchedContestId ? doc(firestore, 'contests', watchedContestId) : null, [firestore, watchedContestId]);
    const { data: selectedContest, isLoading: selectedContestLoading } = useDoc<Contest>(selectedContestDocRef);

    useEffect(() => { if (propContestId) setValue('contestId', propContestId); }, [propContestId, setValue]);

    useEffect(() => {
        const fetchParticipants = async () => {
            if (!watchedContestId || !isAdmin || !selectedContest) {
                replace([]);
                return;
            };

            setIsUsersLoading(true);
            try {
                // Fetch registered teams
                const teamsRef = collection(firestore, `contests/${watchedContestId}/teams`);
                const q = query(teamsRef, where('status', '==', 'Registered'));
                const querySnapshot = await getDocs(q);
                
                const winnersData = querySnapshot.docs.map(doc => {
                    const team = doc.data() as Team;
                    return {
                        uid: team.leaderUid,
                        name: team.name,
                        position: '',
                        amount: 0,
                    };
                });
                replace(winnersData);
            } catch (error) {
                toast({title: "Error", description: "Failed to fetch participants.", variant: "destructive"});
            } finally {
                setIsUsersLoading(false);
            }
        };

        if (!selectedContestLoading) fetchParticipants();
    }, [watchedContestId, firestore, toast, replace, selectedContest, selectedContestLoading, isAdmin]);

    const parseRank = (pos: string): number => {
        const num = parseInt(pos.replace(/\D/g, ''));
        return isNaN(num) ? 999 : num;
    };

    const onSubmit = async (data: BulkWinnerFormValues) => {
        try {
            const batch = writeBatch(firestore);
            const winnersToDeclare = data.winners.filter(w => w.amount > 0 && w.position);

            if (winnersToDeclare.length === 0) {
                toast({ title: "No winners", description: "Assign a position and amount to at least one winner.", variant: "destructive" });
                return;
            }

            // Sync Leaderboard Data to Contest Document
            const leaderboard: LeaderboardEntry[] = winnersToDeclare.map(w => ({
                rank: parseRank(w.position),
                playerName: w.name,
                score: 0, // Score logic can be added later if needed
                prize: w.amount
            })).sort((a, b) => a.rank - b.rank);

            const contestRef = doc(firestore, "contests", data.contestId);
            batch.update(contestRef, { 
                status: "completed",
                leaderboard: leaderboard
            });

            winnersToDeclare.forEach(winner => {
                const winningRef = doc(collection(firestore, `users/${winner.uid}/winnings`));
                const userRef = doc(firestore, 'users', winner.uid);
                
                batch.set(winningRef, {
                    uid: winner.uid,
                    contestId: data.contestId,
                    contestName: selectedContest?.name,
                    position: winner.position,
                    amount: winner.amount,
                    declaredAt: serverTimestamp(),
                });

                // ADD PRIZE TO WALLET BALANCE
                batch.update(userRef, { walletBalance: increment(winner.amount) });
            });

            await batch.commit();
            toast({ title: "✅ Success", description: "Winners declared and prize added to their wallets." });
            // Reset the form so admin can declare for another contest
            if (!propContestId) {
                reset({ contestId: '', winners: [] });
            }
        } catch (error: any) {
            console.error('Declare winners error:', error);
            toast({ title: "Error", description: error?.message || "Failed to declare winners.", variant: "destructive" });
        }
    };

    const isLoading = selectedContestLoading || isUsersLoading;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Declare Contest Winners</CardTitle>
                <CardDescription>Prizes will be automatically added to the winners' wallets.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Select Contest</Label>
                         <Controller
                            name="contestId"
                            control={control}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value} disabled={contestsLoading || !!propContestId}>
                                    <SelectTrigger className="max-w-sm">
                                        <SelectValue placeholder={contestsLoading ? 'Loading contests...' : 'Select a contest'} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {!contestsLoading && (!allContests || allContests.length === 0) && (
                                            <SelectItem value="__none__" disabled>No contests found</SelectItem>
                                        )}
                                        {allContests?.map(c => (
                                            <SelectItem key={c.id} value={c.id}>
                                                {c.name} &mdash; <span className="capitalize text-muted-foreground">{c.status}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>

                    {isLoading && <div className="flex justify-center p-8"><Loader2 className="animate-spin" /> <span className="ml-2 text-sm text-muted-foreground">Loading participants...</span></div>}

                    {/* Warning when re-declaring for an already completed contest */}
                    {!isLoading && selectedContest?.status === 'completed' && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-600 text-sm">
                            <span>⚠️</span>
                            <p>This contest is already <strong>completed</strong>. Submitting again will overwrite the existing winners and re-credit wallets.</p>
                        </div>
                    )}

                    {/* Empty state — contest selected but no registered participants */}
                    {!isLoading && watchedContestId && fields.length === 0 && (
                        <div className="py-10 text-center rounded-lg border border-dashed border-white/10">
                            <p className="text-sm text-muted-foreground">No registered participants found for this contest.</p>
                            <p className="text-xs text-muted-foreground/60 mt-1">Only teams with status &quot;Registered&quot; appear here.</p>
                        </div>
                    )}
                    
                    {!isLoading && fields.length > 0 && (
                        <>
                        <div className="rounded-md border">
                        <Table>
                            <TableHeader><TableRow><TableHead>Team Name</TableHead><TableHead className="w-[150px]">Position</TableHead><TableHead className="w-[150px]">Prize (₹)</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {fields.map((field, index) => (
                                    <TableRow key={field.id}>
                                        <TableCell className="font-medium">{field.name}</TableCell>
                                        <TableCell><Input {...register(`winners.${index}.position`)} placeholder="e.g. 1st" /></TableCell>
                                        <TableCell><Input type="number" {...register(`winners.${index}.amount`)} placeholder="0" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        </div>
                         <Button type="submit" disabled={isSubmitting} className="w-full mt-4">
                            {isSubmitting ? <><Loader2 className="animate-spin mr-2" />Crediting Wallets...</> : 'Confirm & Credit Wallets'}
                        </Button>
                        </>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}
