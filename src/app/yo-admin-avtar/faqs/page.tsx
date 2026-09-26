'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { FAQ } from '@/lib/types';
import { cn } from '@/lib/utils';

// Schema for adding a new FAQ
const addFaqSchema = z.object({
  question: z.string().min(10, 'Question must be at least 10 characters.'),
  answer: z.string().min(10, 'Answer must be at least 10 characters.'),
});
type AddFaqFormValues = z.infer<typeof addFaqSchema>;

// Component to add a new FAQ
function AddFaqForm() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<AddFaqFormValues>({
    resolver: zodResolver(addFaqSchema),
  });

  const onSubmit = async (data: AddFaqFormValues) => {
    try {
      await addDoc(collection(firestore, 'faqs'), {
        ...data,
        isActive: true,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'New FAQ has been added.' });
      reset();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add FAQ.', variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New FAQ</CardTitle>
        <CardDescription>Create a new question and answer for the FAQ page.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question">Question</Label>
            <Input id="question" {...register('question')} />
            {errors.question && <p className="text-sm text-destructive">{errors.question.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="answer">Answer</Label>
            <Textarea id="answer" {...register('answer')} />
            {errors.answer && <p className="text-sm text-destructive">{errors.answer.message}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add FAQ
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Component to list and manage existing FAQs
function FaqList() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});

    const faqsRef = useMemoFirebase(() => collection(firestore, 'faqs'), [firestore]);
    const q = useMemoFirebase(() => query(faqsRef, orderBy('createdAt', 'desc')), [faqsRef]);
    const { data: faqs, isLoading } = useCollection<FAQ>(q);

    const handleToggleActive = async (faq: FAQ) => {
        setLoadingState(prev => ({ ...prev, [faq.id]: true }));
        const faqRef = doc(firestore, 'faqs', faq.id);
        try {
            await updateDoc(faqRef, { isActive: !faq.isActive });
            toast({ title: 'Success', description: 'FAQ status updated.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update FAQ status.', variant: 'destructive' });
        } finally {
            setLoadingState(prev => ({ ...prev, [faq.id]: false }));
        }
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Manage FAQs</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage FAQs</CardTitle>
                <CardDescription>Enable or disable existing FAQs. Newest questions appear first.</CardDescription>
            </CardHeader>
            <CardContent>
                {faqs && faqs.length > 0 ? (
                    <div className="space-y-4">
                        {faqs.map((faq) => (
                            <div key={faq.id} className="flex items-center justify-between gap-4 p-4 border rounded-lg">
                                <div className="flex-grow">
                                    <p className="font-semibold">{faq.question}</p>
                                    <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        checked={faq.isActive}
                                        onCheckedChange={() => handleToggleActive(faq)}
                                        disabled={loadingState[faq.id]}
                                    />
                                    <Label className={cn(faq.isActive ? 'text-foreground' : 'text-muted-foreground')}>
                                        {loadingState[faq.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : (faq.isActive ? 'Active' : 'Inactive')}
                                    </Label>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center">No FAQs created yet.</p>
                )}
            </CardContent>
        </Card>
    );
}


// Main page component
export default function AdminFaqsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-headline font-bold tracking-tight">FAQ Management</h1>
        <p className="text-muted-foreground">Manage the Frequently Asked Questions for your platform.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
          <AddFaqForm />
          <FaqList />
      </div>
    </div>
  );
}
