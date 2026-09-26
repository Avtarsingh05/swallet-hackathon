'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, updateDoc, doc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, Pencil, Trash2, ShieldCheck, CheckCircle2, ListChecks } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { StockRule } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

const ruleSchema = z.object({
  text: z.string().min(5, 'Rule text is too short.'),
  isActive: z.boolean().default(true),
  category: z.string().optional(),
});

type RuleFormValues = z.infer<typeof ruleSchema>;

export function StockRuleManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<StockRule | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rulesRef = useMemoFirebase(() => collection(firestore, 'stockRules'), [firestore]);
  const rulesQuery = useMemoFirebase(() => query(rulesRef, orderBy('createdAt', 'desc')), [rulesRef]);
  const { data: rules, isLoading } = useCollection<StockRule>(rulesQuery);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<RuleFormValues>({
    resolver: zodResolver(ruleSchema),
  });

  const handleOpenDialog = (rule: StockRule | null = null) => {
    setEditingRule(rule);
    if (rule) {
        reset({ 
            text: rule.text, 
            isActive: rule.isActive,
            category: rule.category || '',
        });
    } else {
        reset({ text: '', isActive: true, category: 'General' });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = async (data: RuleFormValues) => {
    setIsSubmitting(true);
    try {
        if (editingRule) {
            await updateDoc(doc(firestore, 'stockRules', editingRule.id), {
                ...data,
            });
            toast({ title: 'Success', description: 'Rule updated.' });
        } else {
            await addDoc(collection(firestore, 'stockRules'), {
                ...data,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Success', description: 'New rule added to library.' });
        }
        setIsDialogOpen(false);
    } catch (e: any) {
        toast({ title: 'Error', description: 'Failed to save rule.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this rule from the library? Existing contests will not be affected.")) return;
    try {
        await deleteDoc(doc(firestore, 'stockRules', id));
        toast({ title: 'Deleted', description: 'Rule removed.' });
    } catch (e) {
        toast({ title: 'Error', description: 'Failed to delete.', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-1">
        <div className="space-y-0.5">
            <h2 className="text-xl font-headline font-black uppercase tracking-tight text-primary">Rule Library</h2>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Standardize your Arena Protocol</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="h-10 rounded-xl font-bold shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4 mr-2" /> Create Rule
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {rules?.map(rule => (
                <Card key={rule.id} className={!rule.isActive ? 'opacity-50 grayscale bg-muted/5' : 'bg-card/40 border-white/5 shadow-sm'}>
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-start gap-4 flex-grow min-w-0">
                            <div className="mt-1 bg-primary/10 p-2 rounded-xl shrink-0 border border-primary/20">
                                <ShieldCheck className="h-4 w-4 text-primary" />
                            </div>
                            <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="outline" className="text-[8px] uppercase font-black h-4 px-1.5 border-primary/30 text-primary bg-primary/5">
                                        {rule.category || 'General'}
                                    </Badge>
                                    {!rule.isActive && <Badge variant="destructive" className="text-[8px] font-black uppercase h-4 px-1.5">Inactive</Badge>}
                                </div>
                                <p className="text-xs sm:text-sm font-medium leading-relaxed italic text-muted-foreground line-clamp-2">
                                    {rule.text}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white/5" onClick={() => handleOpenDialog(rule)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10" onClick={() => handleDelete(rule.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
            {rules?.length === 0 && (
                <div className="py-20 text-center border-2 border-dashed rounded-[2rem] border-white/5 bg-white/[0.02]">
                    <div className="bg-primary/10 p-4 rounded-3xl w-fit mx-auto mb-4">
                        <ListChecks className="h-10 w-10 text-primary" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Library is empty</p>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-tighter mt-1">Start adding rules to reuse in your battles</p>
                </div>
            )}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md bg-background/95 backdrop-blur-2xl border-white/10 rounded-3xl p-6">
            <DialogHeader>
                <div className="bg-primary/10 p-3 rounded-2xl w-fit mb-2 border border-primary/20">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <DialogTitle className="font-headline text-xl">{editingRule ? 'Modify Global Rule' : 'New Arena Protocol'}</DialogTitle>
                <DialogDescription className="text-xs">This rule will be available for quick import in all future contests.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-4">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Protocol Category</Label>
                    <Input {...register('category')} placeholder="e.g. BGMI, General, Payment" className="h-12 bg-white/5 border-white/10 rounded-xl focus:bg-white/10 transition-all" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Detailed Protocol Text</Label>
                    <textarea 
                        {...register('text')} 
                        placeholder="e.g. Use of VPN leads to immediate permanent ban from the Arena." 
                        className="w-full min-h-[120px] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:ring-primary/50 focus:border-primary transition-all focus:bg-white/10 resize-none"
                    />
                    {errors.text && <p className="text-[10px] text-destructive font-black uppercase ml-1">{errors.text.message}</p>}
                </div>
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="space-y-0.5">
                        <Label htmlFor="rule-active" className="text-xs font-bold cursor-pointer">Protocol Visibility</Label>
                        <p className="text-[10px] text-muted-foreground">Available for use in contests</p>
                    </div>
                    <Switch id="rule-active" checked={register('isActive').value} onCheckedChange={(val) => setValue('isActive', val)} />
                </div>
                <Button type="submit" className="w-full h-14 font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                    {editingRule ? 'Update Protocol' : 'Deploy to Library'}
                </Button>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
