'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, runTransaction, collectionGroup, query, where, getDocs } from "firebase/firestore";
import { Contest, Team, AppUser } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Ban, Users as UsersIcon, Phone, Mail, ShieldAlert, Target, UserCheck, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const getBadgeVariant = (status: Team['status']) => {
    switch (status) {
        case 'Registered': return 'default';
        case 'Pending Approval': return 'secondary';
        case 'Pending Payment': return 'outline';
        case 'Rejected':
        case 'Cancelled': return 'destructive';
        default: return 'secondary';
    }
};

export function RegistrationsTable({ contest }: { contest: Contest }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [blockingUserId, setBlockingUserId] = useState<string | null>(null);
    const contestId = contest.id;

    const teamsRef = useMemoFirebase(() => collection(firestore, `contests/${contestId}/teams`), [firestore, contestId]);
    const { data: teams, isLoading: teamsLoading } = useCollection<Team>(teamsRef);

    const usersRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
    const { data: users, isLoading: usersLoading } = useCollection<AppUser>(usersRef);
    const userMap = useMemoFirebase(() => new Map(users?.map(u => [u.uid, u])), [users]);

    const isLoading = teamsLoading || usersLoading;

    const handleCancelTeamRegistration = async (team: Team) => {
        if (!contestId) return;
        setBlockingUserId(team.id);
        try {
            const registrationsRef = collectionGroup(firestore, 'registrations');
            const q = query(registrationsRef, where('teamId', '==', team.id));
            const registrationSnap = await getDocs(q);

            if (registrationSnap.empty) {
                throw new Error("Could not find the original registration document for this team.");
            }
            const registrationDoc = registrationSnap.docs[0];

            await runTransaction(firestore, async (transaction) => {
                const contestRef = doc(firestore, "contests", contestId);
                const leaderRegistrationRef = doc(firestore, `users/${team.leaderUid}/registrations`, registrationDoc.id);
                const teamRef = doc(firestore, `contests/${contestId}/teams`, team.id);

                const contestDoc = await transaction.get(contestRef);
                if (!contestDoc.exists()) throw new Error("Contest does not exist!");
                
                const teamDoc = await transaction.get(teamRef);
                if (!teamDoc.exists() || teamDoc.data()?.status === 'Cancelled') {
                    throw new Error("Team registration is already cancelled or does not exist.");
                }

                if (team.status === 'Registered') {
                    const currentSlotsFilled = contestDoc.data().slotsFilled || 0;
                    transaction.update(contestRef, { slotsFilled: Math.max(0, currentSlotsFilled - team.members.length) });
                }

                transaction.update(leaderRegistrationRef, { status: 'Cancelled' });
                transaction.update(teamRef, { status: 'Cancelled' });
            });
            toast({ title: "Registration Cancelled", description: "The team's registration has been cancelled." });
        } catch (error) {
            console.error(error);
            const errorMessage = error instanceof Error ? error.message : "Could not cancel the registration.";
            toast({ title: "Error", description: errorMessage, variant: "destructive" });
        } finally {
            setBlockingUserId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Decrypting Roster Intel...</p>
            </div>
        );
    }

    const openSlots = Math.max(0, contest.totalSlots - contest.slotsFilled);

    return (
        <div className="space-y-6">
            {/* Tactical Deployment Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="bg-primary/5 border-primary/20 rounded-2xl overflow-hidden shadow-lg group hover:bg-primary/10 transition-all duration-500">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center">
                        <div className="flex items-center gap-2 mb-2">
                            <UserCheck className="h-3.5 w-3.5 text-primary" />
                            <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Registered Warriors</p>
                        </div>
                        <p className="text-4xl font-black text-primary italic drop-shadow-sm">{contest.slotsFilled || 0}</p>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/5 rounded-2xl overflow-hidden shadow-lg">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center">
                        <div className="flex items-center gap-2 mb-2">
                            <Target className="h-3.5 w-3.5 text-muted-foreground" />
                            <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Open Slots</p>
                        </div>
                        <p className="text-4xl font-black text-white italic">{openSlots}</p>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/5 rounded-2xl overflow-hidden shadow-lg">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center">
                        <div className="flex items-center gap-2 mb-2">
                            <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
                            <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Arena Status</p>
                        </div>
                        <Badge className="mt-1 bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest px-3 py-1">
                            {contest.status}
                        </Badge>
                    </CardContent>
                </Card>
            </div>

            {!teams || teams.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed border-white/5 p-24 text-center bg-white/[0.02]">
                    <div className="bg-primary/5 p-5 rounded-3xl mb-6">
                        <ShieldAlert className="h-12 w-12 text-muted-foreground/20" />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tight italic">No Deployment Detected</h3>
                    <p className="mt-2 text-[10px] text-muted-foreground/40 uppercase font-bold tracking-widest max-w-[240px]">This arena is currently empty. No warriors have registered for this battle.</p>
                </div>
            ) : (
                <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl">
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-white/[0.02]">
                                    <TableRow className="border-white/5 h-16 hover:bg-transparent">
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest pl-8">Unit Leader (Leader)</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Team Members (Roster)</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-8">Operational Control</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {teams.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()).map((team) => {
                                        const leader = userMap.get(team.leaderUid);
                                        return (
                                        <TableRow key={team.id} className="border-white/5 hover:bg-white/[0.03] transition-colors h-24 group">
                                            <TableCell className="pl-8">
                                                {leader ? (
                                                    <div className="space-y-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                                            <span className="font-black text-sm tracking-tight uppercase italic">{leader.name}</span>
                                                        </div>
                                                        <div className="flex flex-col gap-1 pl-3.5">
                                                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase opacity-60">
                                                                <Mail className="h-2.5 w-2.5" /> {leader.email}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-green-500 uppercase">
                                                                <Phone className="h-2.5 w-2.5" /> {leader.phone || 'No Contact'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-20 italic">Leader Offline</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5 w-fit">
                                                        <span className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-tighter">Team:</span>
                                                        <span className="text-xs font-black text-primary uppercase italic tracking-tight">{team.name}</span>
                                                    </div>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <Button variant="outline" size="sm" className="flex items-center gap-2 h-8 text-[10px] font-black uppercase tracking-widest rounded-lg border-white/10 hover:bg-primary/10 hover:border-primary/30 transition-all">
                                                                <UsersIcon className="h-3 w-3" />
                                                                <span>{team.members.length} Warriors Joined</span>
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-72 bg-background/95 backdrop-blur-2xl border-white/10 rounded-[1.5rem] shadow-2xl p-4">
                                                            <div className="space-y-4">
                                                                <div className="border-b border-white/5 pb-2">
                                                                    <p className="text-[9px] font-black uppercase text-muted-foreground/40 tracking-[0.2em]">Roster Deployment</p>
                                                                    <p className="text-sm font-black text-primary uppercase italic truncate">{team.name}</p>
                                                                </div>
                                                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
                                                                    {team.members.map((member, index) => (
                                                                        <div key={index} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5 group/member hover:bg-white/10 transition-colors">
                                                                            <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary border border-primary/20 shrink-0">
                                                                                {index + 1}
                                                                            </div>
                                                                            <div className="min-w-0">
                                                                                <p className="text-xs font-black uppercase truncate">{member.playerName}</p>
                                                                                <p className="text-[9px] font-mono text-muted-foreground/60 truncate uppercase tracking-tighter">ID: {member.playerId}</p>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={getBadgeVariant(team.status)} className="text-[9px] font-black uppercase px-2.5 h-6 rounded-lg border-none shadow-inner">
                                                    {team.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right pr-8">
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon" 
                                                            className="h-10 w-10 rounded-xl text-destructive/40 hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all" 
                                                            disabled={team.status === 'Cancelled' || blockingUserId === team.id}
                                                        >
                                                            {blockingUserId === team.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 rounded-3xl p-8">
                                                        <AlertDialogHeader>
                                                            <div className="bg-destructive/10 p-4 rounded-2xl w-fit mb-4 mx-auto border border-destructive/20">
                                                                <ShieldAlert className="h-8 w-8 text-destructive" />
                                                            </div>
                                                            <AlertDialogTitle className="text-2xl font-headline font-black uppercase italic tracking-tight text-center">Abort Deployment?</AlertDialogTitle>
                                                            <AlertDialogDescription className="text-center text-sm italic mt-2">
                                                                This will cancel registration for <span className="font-bold text-white uppercase">{team.name}</span>. 
                                                                Slot allocation will be reset and rewards forfeited. This protocol is immutable.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-2">
                                                            <AlertDialogCancel className="rounded-xl h-12 font-black uppercase tracking-widest text-[10px] sm:flex-1">Back to Command</AlertDialogCancel>
                                                            <AlertDialogAction 
                                                                onClick={() => handleCancelTeamRegistration(team)}
                                                                className="rounded-xl h-12 font-black uppercase tracking-widest text-[10px] bg-destructive text-white hover:bg-destructive/90 sm:flex-1"
                                                            >
                                                                Terminate Unit
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
