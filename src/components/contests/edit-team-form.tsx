'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import type { Contest, Team } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { doc, runTransaction } from 'firebase/firestore';
import { useMemo } from 'react';

const createEditTeamSchema = (isGamingContest: boolean) => {
    const memberSchema = z.object({
      playerName: z.string().min(2, 'Player name must be at least 2 characters.'),
      playerId: z.string().min(3, 'Player ID must be at least 3 characters.'),
    });

    return z.object({
        teamName: z.string().min(2, 'Team name must be at least 2 characters.'),
        members: isGamingContest
            ? z.array(memberSchema).min(1, 'A team must have at least 1 member.').max(4, 'A gaming team can have at most 4 members.')
            : z.array(memberSchema).min(1, 'A hackathon team must have at least one member.'),
    });
}


type EditTeamFormValues = z.infer<ReturnType<typeof createEditTeamSchema>>;

interface EditTeamFormProps {
    contest: Contest;
    team: Team;
    onFinished: () => void;
}

export function EditTeamForm({ contest, team, onFinished }: EditTeamFormProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const isGamingContest = contest.type !== 'Hackathon';
    const editTeamSchema = useMemo(() => createEditTeamSchema(isGamingContest), [isGamingContest]);

    const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<EditTeamFormValues>({
        resolver: zodResolver(editTeamSchema),
        defaultValues: {
            teamName: team.name,
            members: team.members,
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'members',
    });
    
    const originalMemberCount = team.members.length;

    const onSubmit = async (data: EditTeamFormValues) => {
        try {
            const teamRef = doc(firestore, `contests/${contest.id}/teams`, team.id);
            const contestRef = doc(firestore, 'contests', contest.id);

            await runTransaction(firestore, async (transaction) => {
                const contestDoc = await transaction.get(contestRef);
                if (!contestDoc.exists()) {
                    throw new Error("Contest does not exist!");
                }

                const currentContest = contestDoc.data() as Contest;
                const memberCountDifference = data.members.length - originalMemberCount;
                const newSlotsFilled = (currentContest.slotsFilled || 0) + memberCountDifference;
                
                if (newSlotsFilled > currentContest.totalSlots) {
                    throw new Error(`Not enough slots available. Only ${currentContest.totalSlots - (currentContest.slotsFilled || 0)} slots left.`);
                }
                
                if (newSlotsFilled < 0) {
                    throw new Error('Something went wrong with slot calculation.');
                }

                transaction.update(contestRef, { slotsFilled: newSlotsFilled });
                transaction.update(teamRef, {
                    name: data.teamName,
                    members: data.members,
                });
            });

            toast({
                title: 'Team Updated!',
                description: `Your team, ${data.teamName}, has been updated.`,
            });
            onFinished();

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({
                title: 'Update Failed',
                description: errorMessage,
                variant: 'destructive',
            });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="teamName">Team Name</Label>
                <Input id="teamName" {...register('teamName')} />
                {errors.teamName && <p className="text-sm text-destructive">{errors.teamName.message}</p>}
            </div>

            <div className="space-y-4">
                <Label>Team Members</Label>
                {fields.map((field, index) => (
                    <div key={field.id} className="flex items-end gap-2 p-3 border rounded-lg bg-background">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
                            <div className="space-y-2">
                                <Label htmlFor={`members.${index}.playerName`}>Player Name</Label>
                                <Input {...register(`members.${index}.playerName`)} placeholder="Full name" />
                                {errors.members?.[index]?.playerName && <p className="text-sm text-destructive">{errors.members[index]?.playerName?.message}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor={`members.${index}.playerId`}>{isGamingContest ? "Player ID" : "Player ID (Email/GitHub)"}</Label>
                                <Input {...register(`members.${index}.playerId`)} placeholder={isGamingContest ? "Enter in-game ID" : "Enter email or GitHub"} />
                                {errors.members?.[index]?.playerId && <p className="text-sm text-destructive">{errors.members[index]?.playerId?.message}</p>}
                            </div>
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Remove member</span>
                        </Button>
                    </div>
                ))}
                {errors.members?.root && <p className="text-sm text-destructive">{errors.members.root.message}</p>}
                
                <Button type="button" variant="outline" size="sm" onClick={() => append({ playerName: '', playerId: '' })} disabled={isGamingContest && fields.length >= 4}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Member
                </Button>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </div>
        </form>
    );
}
