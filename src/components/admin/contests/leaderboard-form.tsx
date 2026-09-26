'use client';
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { doc, updateDoc } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import { Contest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

const leaderboardEntrySchema = z.object({
  rank: z.coerce.number().int().min(1, "Rank is required."),
  playerName: z.string().min(1, "Player name is required."),
  score: z.coerce.number().int().min(0, "Score must be 0 or more."),
  prize: z.coerce.number().min(0, "Prize must be 0 or more.").optional(),
});

const leaderboardSchema = z.object({
  leaderboard: z.array(leaderboardEntrySchema).max(15, "Leaderboard cannot have more than 15 players."),
});

type LeaderboardFormValues = z.infer<typeof leaderboardSchema>;

interface LeaderboardFormProps {
    contest: Contest;
    onFinished?: () => void;
}

export function LeaderboardForm({ contest, onFinished }: LeaderboardFormProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LeaderboardFormValues>({
        resolver: zodResolver(leaderboardSchema),
        defaultValues: {
            leaderboard: contest.leaderboard || [],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "leaderboard",
    });

    const onSubmit = async (data: LeaderboardFormValues) => {
        try {
            const sortedLeaderboard = data.leaderboard.sort((a, b) => a.rank - b.rank);
            const contestRef = doc(firestore, 'contests', contest.id);
            await updateDoc(contestRef, { leaderboard: sortedLeaderboard });
            toast({ title: "Success", description: "Leaderboard updated successfully." });
            onFinished?.();
        } catch (error) {
            console.error("Error saving leaderboard:", error);
            toast({ title: "Error", description: "Failed to save leaderboard.", variant: "destructive" });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
             <ScrollArea className="h-96 pr-4">
                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex items-start gap-2 p-4 border rounded-lg">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-grow">
                                <div className="space-y-2">
                                    <Label htmlFor={`leaderboard.${index}.rank`}>Rank</Label>
                                    <Input type="number" {...register(`leaderboard.${index}.rank`)} />
                                    {errors.leaderboard?.[index]?.rank && <p className="text-sm text-destructive">{errors.leaderboard[index]?.rank?.message}</p>}
                                </div>
                                <div className="space-y-2 col-span-2 md:col-span-1">
                                    <Label htmlFor={`leaderboard.${index}.playerName`}>Player Name</Label>
                                    <Input {...register(`leaderboard.${index}.playerName`)} />
                                    {errors.leaderboard?.[index]?.playerName && <p className="text-sm text-destructive">{errors.leaderboard[index]?.playerName?.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`leaderboard.${index}.score`}>Score</Label>
                                    <Input type="number" {...register(`leaderboard.${index}.score`)} />
                                    {errors.leaderboard?.[index]?.score && <p className="text-sm text-destructive">{errors.leaderboard[index]?.score?.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`leaderboard.${index}.prize`}>Prize (₹)</Label>
                                    <Input type="number" {...register(`leaderboard.${index}.prize`)} />
                                    {errors.leaderboard?.[index]?.prize && <p className="text-sm text-destructive">{errors.leaderboard[index]?.prize?.message}</p>}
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
             <div className="flex justify-between items-center pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => append({ rank: fields.length + 1, playerName: '', score: 0, prize: 0 })} disabled={fields.length >= 15}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Player
                </Button>
                 <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Save Leaderboard
                </Button>
            </div>
        </form>
    );
}
