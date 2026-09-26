'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, writeBatch, query, where, deleteDoc, getDocs, increment } from "firebase/firestore";
import { Contest, Team } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, XCircle, Trophy, Search, Loader2, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useState } from "react";
import { ContestForm } from "./contest-form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";


export function ContestsTable() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    
    const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
    const activeContestsQuery = useMemoFirebase(() => 
        query(contestsRef, where('status', 'in', ['upcoming', 'ongoing', 'live', 'cancelled']))
    , [contestsRef]);
    
    const { data: contests, isLoading } = useCollection<Contest>(activeContestsQuery);
    
    // Controlled dialog states
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedContest, setSelectedContest] = useState<Contest | undefined>();

    const handleCancelContest = async () => {
        if (!selectedContest) return;
        setIsProcessing(true);
        try {
            // 1. Fetch all registered teams for this contest to process refunds
            const teamsRef = collection(firestore, 'contests', selectedContest.id, 'teams');
            const teamsSnap = await getDocs(teamsRef);
            const teams = teamsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Team));

            const batch = writeBatch(firestore);

            // 2. Iterate and process refunds for each active team
            for (const team of teams) {
                if (team.status === 'Registered' || team.status === 'Pending Approval' || team.status === 'Pending Payment') {
                    // REFUND: Increment leader's wallet balance
                    const userRef = doc(firestore, 'users', team.leaderUid);
                    batch.update(userRef, { walletBalance: increment(team.paymentAmount || 0) });
                    
                    // Update team status to Cancelled
                    const teamDocRef = doc(firestore, `contests/${selectedContest.id}/teams`, team.id);
                    batch.update(teamDocRef, { status: 'Cancelled' });

                    // Find user's specific registration doc and update status
                    const userRegsRef = collection(firestore, `users/${team.leaderUid}/registrations`);
                    const qReg = query(userRegsRef, where('contestId', '==', selectedContest.id));
                    const regSnap = await getDocs(qReg);
                    regSnap.forEach(r => {
                        batch.update(r.ref, { status: 'Cancelled' });
                    });
                }
            }

            // 3. Mark the contest itself as cancelled
            const contestRef = doc(firestore, "contests", selectedContest.id);
            batch.update(contestRef, { status: 'cancelled' });

            await batch.commit();
            toast({title: "Contest Aborted", description: "The battle has been cancelled and all warriors have been refunded."});
            setIsCancelDialogOpen(false);
        } catch (error: any) {
            console.error("[Cancellation Protocol Failure]:", error);
            toast({title: "Error", description: "Failed to process refunds. Aborting cancellation.", variant: "destructive"});
        } finally {
            setIsProcessing(false);
        }
    }

    const handleDeleteContest = async () => {
        if (!selectedContest) return;
        setIsProcessing(true);
        try {
            await deleteDoc(doc(firestore, "contests", selectedContest.id));
            toast({ title: "Contest Deleted", description: "The contest record has been permanently removed." });
            setIsDeleteDialogOpen(false);
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete the contest.", variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    }

    const filteredContests = contests?.filter(c => {
        const query = searchQuery.toLowerCase();
        return (
            c.name.toLowerCase().includes(query) ||
            c.displayId?.toLowerCase().includes(query) ||
            c.type.toLowerCase().includes(query)
        );
    });


    if (isLoading) {
        return <div className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs font-bold uppercase tracking-widest">Scanning Arena...</p>
        </div>
    }

    return (
        <div className="space-y-4">
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search by Match ID or Name..." 
                    className="pl-9 h-11 bg-card/50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Match ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Entry Fee</TableHead>
                                <TableHead>Per Kill</TableHead>
                                <TableHead>Pool</TableHead>
                                <TableHead>Slots</TableHead>
                                <TableHead>Start Time</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredContests?.sort((a,b) => b.startTime.toMillis() - a.startTime.toMillis()).map((contest) => (
                                <TableRow key={contest.id}>
                                    <TableCell>
                                        <Badge variant="outline" className="font-mono text-[10px] border-primary/20 text-primary">
                                            {contest.displayId || 'N/A'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">{contest.name}</TableCell>
                                    <TableCell>{contest.type}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={(contest.status === 'ongoing' || contest.status === 'live') ? 'destructive' : 'secondary'}
                                            className={contest.status === 'live' ? 'animate-pulse' : ''}
                                        >
                                            {contest.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>₹{contest.entryFee}</TableCell>
                                    <TableCell className="font-bold text-primary">₹{contest.perKillPrize || 0}</TableCell>
                                    <TableCell>₹{contest.prize}</TableCell>
                                    <TableCell>{contest.slotsFilled} / {contest.totalSlots}</TableCell>
                                    <TableCell>{format(contest.startTime.toDate(), 'PPpp')}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => {
                                                    setSelectedContest(contest);
                                                    setIsEditDialogOpen(true);
                                                }}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    <span>Edit / Update Status</span>
                                                </DropdownMenuItem>
                                                {(contest.status === 'ongoing' || contest.status === 'live') && (
                                                    <DropdownMenuItem onClick={() => router.push(`/admin/declare-winners?contestId=${contest.id}`)}>
                                                        <Trophy className="mr-2 h-4 w-4" />
                                                        <span>Declare Winners</span>
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem 
                                                    onClick={() => {
                                                        setSelectedContest(contest);
                                                        setIsCancelDialogOpen(true);
                                                    }}
                                                    disabled={contest.status === 'cancelled' || contest.status === 'completed'}
                                                    className="text-orange-500 focus:text-orange-500"
                                                >
                                                    <XCircle className="mr-2 h-4 w-4" />
                                                    <span>Cancel Contest</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem 
                                                    onClick={() => {
                                                        setSelectedContest(contest);
                                                        setIsDeleteDialogOpen(true);
                                                    }}
                                                    className="text-destructive focus:text-destructive"
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    <span>Delete Permanently</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredContests?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                                        No active contests found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Update Contest</DialogTitle>
                        <DialogDescription>
                        Modify contest details or update the status to Live or Completed.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedContest && <ContestForm contest={selectedContest} onFinished={() => setIsEditDialogOpen(false)} />}
                </DialogContent>
            </Dialog>

            {/* Cancel Alert Dialog */}
            <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Arena Contest & Refund Warriors?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will mark "{selectedContest?.name}" as cancelled. ALL registered entry fees will be automatically restored to the unit leaders' wallets. This protocol is final.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isProcessing}>Back</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={(e) => {
                                e.preventDefault();
                                handleCancelContest();
                            }} 
                            className="bg-orange-600 text-white hover:bg-orange-700"
                            disabled={isProcessing}
                        >
                            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Confirm & Refund
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Alert Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will remove "{selectedContest?.name}" and all its registration records from the database. This action is **final** and cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={(e) => {
                                e.preventDefault();
                                handleDeleteContest();
                            }} 
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={isProcessing}
                        >
                            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            Delete Permanently
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
