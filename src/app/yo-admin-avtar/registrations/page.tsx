'use client';
import { RegistrationsTable } from "@/components/admin/registrations/registrations-table";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Contest } from "@/lib/types";
import { useState, useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Hash, Trophy } from "lucide-react";

export default function RegistrationsPage() {
    const { firestore } = useFirebase();
    const [selectedContestId, setSelectedContestId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
    const { data: contests, isLoading: contestsLoading } = useCollection<Contest>(contestsRef);
    
    const filteredContests = useMemo(() => {
        if (!contests) return [];
        const query = searchQuery.toLowerCase();
        return contests.filter(c => 
            c.name.toLowerCase().includes(query) || 
            c.displayId?.toLowerCase().includes(query)
        ).sort((a, b) => b.startTime.toMillis() - a.startTime.toMillis());
    }, [contests, searchQuery]);

    const selectedContest = contests?.find(c => c.id === selectedContestId);

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Match Registrations</h1>
                <p className="text-muted-foreground">Monitor and manage participants for specific battles.</p>
            </div>

            <Card className="border-primary/10 bg-primary/5">
                <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                                Search Match ID or Name
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Enter Match ID (e.g. MT-XXXX)..." 
                                    className="pl-9 h-11 bg-background"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                                Select Arena Battle
                            </label>
                            <Select onValueChange={setSelectedContestId} value={selectedContestId || undefined} disabled={contestsLoading}>
                                <SelectTrigger className="h-11 bg-background">
                                    <SelectValue placeholder={contestsLoading ? "Loading battles..." : "Choose a contest..."} />
                                </SelectTrigger>
                                <SelectContent className="max-h-80">
                                    {filteredContests.length > 0 ? (
                                        filteredContests.map(contest => (
                                            <SelectItem key={contest.id} value={contest.id}>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] font-black text-primary px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">
                                                        {contest.displayId || 'MT-XXXXXX'}
                                                    </span>
                                                    <span className="font-bold">{contest.name}</span>
                                                    <span className="text-[10px] text-muted-foreground uppercase">({contest.status})</span>
                                                </div>
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <div className="p-4 text-center text-xs text-muted-foreground">
                                            No matches found matching "{searchQuery}"
                                        </div>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {selectedContest ? (
                 <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <RegistrationsTable contest={selectedContest} />
                 </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed border-white/5 p-20 text-center bg-white/[0.02]">
                    <div className="bg-primary/10 p-4 rounded-3xl mb-4">
                        <Trophy className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold">Awaiting Target Selection</h3>
                    <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">Select a contest from the panel above to view all registered teams and their kill verification screenshots.</p>
                </div>
            )}
        </div>
    );
}
