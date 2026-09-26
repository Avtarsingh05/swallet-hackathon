'use client';
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { collection, doc, writeBatch, getDocs } from "firebase/firestore";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import { OverallLeaderboardEntry } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";

const leaderboardEntrySchema = z.object({
  rank: z.coerce.number().int().min(1, "Rank is required."),
  playerName: z.string().min(1, "Player name is required."),
  kills: z.coerce.number().int().min(0, "Kills must be 0 or more."),
  score: z.coerce.number().int().min(0, "Score must be 0 or more."),
  avatarUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

const leaderboardSchema = z.object({
  leaderboard: z.array(leaderboardEntrySchema),
});

type LeaderboardFormValues = z.infer<typeof leaderboardSchema>;

export function LeaderboardManager() {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const leaderboardRef = useMemoFirebase(() => collection(firestore, 'leaderboard'), [firestore]);
    const { data: currentLeaderboard, isLoading } = useCollection<OverallLeaderboardEntry>(leaderboardRef);

    const { register, control, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<LeaderboardFormValues>({
        resolver: zodResolver(leaderboardSchema),
        defaultValues: {
            leaderboard: [],
        },
    });

    useEffect(() => {
        if (currentLeaderboard) {
            const sorted = [...currentLeaderboard].sort((a,b) => a.rank - b.rank);
            reset({ leaderboard: sorted });
        }
    }, [currentLeaderboard, reset]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: "leaderboard",
    });

    const onSubmit = async (data: LeaderboardFormValues) => {
        try {
            const batch = writeBatch(firestore);
            
            // Delete all existing entries
            const currentDocsSnapshot = await getDocs(leaderboardRef);
            currentDocsSnapshot.forEach(doc => {
                batch.delete(doc.ref);
            });

            // Add new sorted entries
            const sortedLeaderboard = data.leaderboard.sort((a, b) => a.rank - b.rank);
            sortedLeaderboard.forEach(entry => {
                const newDocRef = doc(collection(firestore, 'leaderboard'));
                batch.set(newDocRef, entry);
            });

            await batch.commit();

            toast({ title: "Success", description: "Leaderboard updated successfully." });
        } catch (error) {
            console.error("Error saving leaderboard:", error);
            toast({ title: "Error", description: "Failed to save leaderboard.", variant: "destructive" });
        }
    };

    if (isLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin"/></div>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Leaderboard Entries</CardTitle>
                <CardDescription>Manage player rankings. Changes will be live for all users once saved.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <ScrollArea className="h-[60vh] pr-4">
                        <div className="space-y-4">
                            {fields.map((field, index) => (
                                <div key={field.id} className="flex items-start gap-2 p-4 border rounded-lg relative">
                                     <div className="absolute top-2 left-2 text-xs font-bold text-muted-foreground">#{index + 1}</div>
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 flex-grow pt-4">
                                        <div className="space-y-2 col-span-2 md:col-span-1">
                                            <Label htmlFor={`leaderboard.${index}.rank`}>Rank</Label>
                                            <Input type="number" {...register(`leaderboard.${index}.rank`)} />
                                            {errors.leaderboard?.[index]?.rank && <p className="text-sm text-destructive">{errors.leaderboard[index]?.rank?.message}</p>}
                                        </div>
                                        <div className="space-y-2 col-span-2">
                                            <Label htmlFor={`leaderboard.${index}.playerName`}>Player Name</Label>
                                            <Input {...register(`leaderboard.${index}.playerName`)} />
                                            {errors.leaderboard?.[index]?.playerName && <p className="text-sm text-destructive">{errors.leaderboard[index]?.playerName?.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor={`leaderboard.${index}.kills`}>Kills</Label>
                                            <Input type="number" {...register(`leaderboard.${index}.kills`)} />
                                            {errors.leaderboard?.[index]?.kills && <p className="text-sm text-destructive">{errors.leaderboard[index]?.kills?.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor={`leaderboard.${index}.score`}>Score</Label>
                                            <Input type="number" {...register(`leaderboard.${index}.score`)} />
                                            {errors.leaderboard?.[index]?.score && <p className="text-sm text-destructive">{errors.leaderboard[index]?.score?.message}</p>}
                                        </div>
                                        <div className="space-y-2 col-span-full">
                                            <Label htmlFor={`leaderboard.${index}.avatarUrl`}>Avatar URL (Optional)</Label>
                                            <Input {...register(`leaderboard.${index}.avatarUrl`)} placeholder="https://..." />
                                             {errors.leaderboard?.[index]?.avatarUrl && <p className="text-sm text-destructive">{errors.leaderboard[index]?.avatarUrl?.message}</p>}
                                        </div>
                                    </div>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-6">
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                        <span className="sr-only">Remove player</span>
                                    </Button>
                                </div>
                            ))}
                            {errors.leaderboard?.root && <p className="text-sm text-destructive">{errors.leaderboard.root.message}</p>}
                        </div>
                    </ScrollArea>
                    <div className="flex justify-between items-center pt-4 border-t">
                        <Button type="button" variant="outline" size="sm" onClick={() => append({ rank: fields.length + 1, playerName: '', kills: 0, score: 0, avatarUrl: '' })}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Player
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Save Leaderboard
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}