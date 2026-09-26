
'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, deleteDoc } from "firebase/firestore";
import { Contest } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { MoreHorizontal, Pencil, Trash2, Loader2, Hash, History } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function PreviousContestsTable() {
    const { firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedContest, setSelectedContest] = useState<Contest | null>(null);
    
    const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
    const completedContestsQuery = useMemoFirebase(() => query(contestsRef, where('status', '==', 'completed')), [contestsRef]);
    
    const { data: contests, isLoading } = useCollection<Contest>(completedContestsQuery);

    const handleDeleteContest = async () => {
        if (!selectedContest) return;
        setIsDeleting(true);
        try {
            await deleteDoc(doc(firestore, "contests", selectedContest.id));
            toast({ title: "Contest Deleted", description: "The contest has been removed from history." });
            setIsDeleteDialogOpen(false);
        } catch (error) {
            toast({ title: "Error", description: "Could not delete the contest.", variant: "destructive" });
        } finally {
            setIsDeleting(false);
        }
    }

    if (isLoading) {
        return <div className="flex flex-col items-center justify-center p-12 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Fetching Records...</p>
        </div>
    }

    return (
        <div className="space-y-4">
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Match ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Per Kill</TableHead>
                                <TableHead>Total Prize</TableHead>
                                <TableHead>Slots</TableHead>
                                <TableHead>Completed On</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {contests?.sort((a, b) => b.startTime.toMillis() - a.startTime.toMillis()).map((contest) => (
                                <TableRow key={contest.id}>
                                    <TableCell>
                                        <Badge variant="outline" className="font-mono text-[10px] border-primary/20 text-primary">
                                            {contest.displayId || 'N/A'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">{contest.name}</TableCell>
                                    <TableCell>{contest.type}</TableCell>
                                    <TableCell><Badge variant={'secondary'}>{contest.status}</Badge></TableCell>
                                    <TableCell className="font-bold text-primary">₹{contest.perKillPrize || 0}</TableCell>
                                    <TableCell>₹{contest.prize.toLocaleString()}</TableCell>
                                    <TableCell>{contest.slotsFilled} / {contest.totalSlots}</TableCell>
                                    <TableCell>{format(contest.startTime.toDate(), 'MMM d, yyyy')}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => router.push(`/admin/declare-winners?contestId=${contest.id}`)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    <span>Edit Winners</span>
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
                                                    <span>Delete Contest</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {!isLoading && (!contests || contests.length === 0) && (
                        <div className="flex flex-col items-center justify-center rounded-lg border-dashed p-12 text-center">
                            <History className="mx-auto h-12 w-12 text-muted-foreground/20 mb-4" />
                            <h3 className="text-xl font-semibold">No Previous Contests</h3>
                            <p className="mt-2 text-sm text-muted-foreground">There are no completed contests to display.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Controlled Delete Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the contest "{selectedContest?.name}" ({selectedContest?.displayId}) and all associated records. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={(e) => {
                                e.preventDefault();
                                handleDeleteContest();
                            }} 
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={isDeleting}
                        >
                            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            Confirm Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
