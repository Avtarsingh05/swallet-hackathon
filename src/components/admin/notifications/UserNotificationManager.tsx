'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserNotification } from '@/lib/types';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const messageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title is too long.'),
  message: z.string().min(1, 'Message cannot be empty.'),
});

type MessageFormValues = z.infer<typeof messageSchema>;

export function UserNotificationManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const notificationsRef = useMemoFirebase(() => collection(firestore, 'userNotifications'), [firestore]);
  const notificationsQuery = useMemoFirebase(() => query(notificationsRef, orderBy('createdAt', 'desc')), [notificationsRef]);
  const { data: notifications, isLoading } = useCollection<UserNotification>(notificationsQuery);
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
  });

  const onSubmit = async (data: MessageFormValues) => {
    try {
      await addDoc(collection(firestore, 'userNotifications'), {
        ...data,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'Message sent to all users.' });
      reset();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to send message.', variant: 'destructive' });
    }
  };
  
  const handleDelete = async (notificationId: string) => {
    try {
        await deleteDoc(doc(firestore, 'userNotifications', notificationId));
        toast({ title: 'Success', description: 'Message deleted.' });
    } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete message.', variant: 'destructive' });
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Send New Message</CardTitle>
          <CardDescription>This message will be sent to all users and appear in their notification panel.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" {...register('message')} rows={5} />
              {errors.message && <p className="text-sm text-destructive">{errors.message.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Message
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Sent Messages</CardTitle>
          <CardDescription>A history of all broadcast messages.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading && <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}
            {!isLoading && notifications && notifications.length > 0 ? (
                <ScrollArea className="h-96 pr-4">
                    <div className="space-y-4">
                    {notifications.map(notif => (
                        <div key={notif.id} className="p-3 border rounded-lg flex justify-between items-start gap-2">
                            <div className="flex-grow">
                                <p className="font-semibold">{notif.title}</p>
                                <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                                <p className="text-xs text-muted-foreground/80 mt-2">{notif.createdAt ? format(notif.createdAt.toDate(), 'PPpp') : 'Just now'}</p>
                            </div>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="flex-shrink-0">
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                        <span className="sr-only">Delete message</span>
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the message "{notif.title}".
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(notif.id)}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            ) : (
                !isLoading && <p className="text-sm text-muted-foreground text-center">No messages have been sent yet.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
