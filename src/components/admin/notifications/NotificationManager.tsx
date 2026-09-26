
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SiteAnnouncement } from '@/lib/types';
import { useEffect } from 'react';

const announcementSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.').max(200, 'Message is too long.'),
  isActive: z.boolean(),
  priority: z.enum(['normal', 'important']),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export function NotificationManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  
  const announcementsRef = useMemoFirebase(() => collection(firestore, 'notifications'), [firestore]);
  const { data: announcements, isLoading } = useCollection<SiteAnnouncement>(announcementsRef);

  const siteAnnouncement = useMemoFirebase(() => announcements?.[0] || null, [announcements]);

  const { register, handleSubmit, control, formState: { errors, isSubmitting }, reset } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      message: '',
      isActive: false,
      priority: 'normal',
    },
  });

  useEffect(() => {
    if (siteAnnouncement) {
      reset({
        message: siteAnnouncement.message,
        isActive: siteAnnouncement.isActive,
        priority: siteAnnouncement.priority,
      });
    }
  }, [siteAnnouncement, reset]);


  const onSubmit = async (data: AnnouncementFormValues) => {
    try {
      const announcementId = siteAnnouncement?.id || 'site-wide';
      const announcementRef = doc(firestore, 'notifications', announcementId);
      
      await setDoc(announcementRef, {
        ...data,
        createdAt: siteAnnouncement?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({ title: 'Success', description: 'Site announcement updated.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update announcement.', variant: 'destructive' });
    }
  };

  if (isLoading) {
    return <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Site Announcement Strip</CardTitle>
        <CardDescription>Manage the site-wide announcement displayed at the top of the user dashboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="message">Announcement Message</Label>
            <Input id="message" {...register('message')} />
            {errors.message && <p className="text-sm text-destructive">{errors.message.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
                <Label>Status</Label>
                <Controller
                    name="isActive"
                    control={control}
                    render={({ field }) => (
                        <div className="flex items-center space-x-2 h-10">
                            <Switch
                                id="isActive"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                            />
                            <Label htmlFor="isActive">{field.value ? 'Active' : 'Inactive'}</Label>
                        </div>
                    )}
                />
            </div>
             <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Controller
                    name="priority"
                    control={control}
                    render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="normal">Normal</SelectItem>
                                <SelectItem value="important">Important</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                />
            </div>
          </div>


          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Announcement
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
