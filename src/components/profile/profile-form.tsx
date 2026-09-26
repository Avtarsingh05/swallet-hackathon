'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import type { AppUser } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Lock, LogOut, Camera, Smartphone, School, MapPin, CreditCard, User, ShieldCheck, MailCheck, MailWarning, RefreshCw, AlertTriangle, Fingerprint } from 'lucide-react';
import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { useAdmin } from '@/hooks/use-admin';
import { useRouter } from 'next/navigation';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { StockAvatarSelector } from './stock-avatar-selector';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const DEFAULT_AVATAR = PlaceHolderImages.find(p => p.id === 'default-avatar')?.imageUrl || '';

const profileSchema = z.object({
  name: z.string().min(2, { message: 'Name is too short.' }),
  phone: z.string().min(10, { message: 'Invalid phone.' }).max(15, { message: 'Too long.' }),
  college: z.string().optional(),
  city: z.string().optional(),
  upiId: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfileForm({ appUser }: { appUser: AppUser }) {
  const { auth, firestore, user } = useFirebase();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
  const { isAdmin, isAdminLoading } = useAdmin();
  const router = useRouter();

  const isEmailUser = user?.providerData.some(p => p.providerId === 'password');
  const isEmailVerified = user?.emailVerified;

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: appUser?.name || '',
      phone: appUser?.phone || '',
      college: appUser?.college || '',
      city: appUser?.city || '',
      upiId: appUser?.upiId || '',
    },
  });

  const handleVerifyEmail = async () => {
    if (!user) return;
    setIsSendingVerification(true);
    try {
      await sendEmailVerification(user);
      toast({ title: 'Verification sent', description: 'Please check your email inbox.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Could not send email.', variant: 'destructive' });
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleReloadStatus = async () => {
    if (!user) return;
    setIsReloading(true);
    try {
      await user.reload();
      toast({ title: 'Status updated', description: 'Account status refreshed.' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Sync error', description: 'Failed to refresh status.', variant: 'destructive' });
    } finally {
      setIsReloading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;
    setIsResettingPassword(true);
    try {
      await sendPasswordResetEmail(auth, user.email);
      toast({ title: 'Email sent', description: 'Password reset link sent to your email.' });
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to send link.', variant: 'destructive' });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleAvatarSelect = (url: string) => {
    if (!appUser) return;
    const userRef = doc(firestore, 'users', appUser.uid);
    updateDoc(userRef, { photoURL: url }).catch(e => console.error(e));
    toast({ title: 'Avatar updated', description: 'Your profile picture has been changed.' });
    setIsAvatarDialogOpen(false);
  };

  const onSubmit = async (data: ProfileFormValues) => {
    if (!appUser) return;
    setIsSubmitting(true);
    const userRef = doc(firestore, 'users', appUser.uid);
    updateDoc(userRef, { ...data })
      .then(() => toast({ title: 'Profile saved', description: 'Your changes have been saved.' }))
      .catch(e => console.error(e))
      .finally(() => setIsSubmitting(false));
  };
  
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? `${names[0][0]}${names[names.length - 1][0]}` : names[0].substring(0, 2);
  };

  return (
    <div className="space-y-3">
      {/* Profile Card */}
      <Card className="border-white/5 bg-white/[0.02] rounded-2xl overflow-hidden">
        {/* Cover strip */}
        <div className="h-16 bg-gradient-to-r from-primary/20 via-primary/5 to-transparent border-b border-white/5" />

        <CardHeader className="relative -mt-9 flex flex-col items-center pb-3 px-5">
          {/* Avatar */}
          <div className="relative">
            <Avatar className="h-[72px] w-[72px] border-4 border-background shadow-xl">
              <AvatarImage src={appUser.photoURL || DEFAULT_AVATAR} alt={appUser.name} className="object-cover" />
              <AvatarFallback className="text-xl font-bold bg-muted">{getInitials(appUser.name)}</AvatarFallback>
            </Avatar>
            <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
              <DialogTrigger asChild>
                <button
                  className="absolute bottom-0 right-0 h-7 w-7 rounded-full border-2 border-background bg-primary text-primary-foreground flex items-center justify-center hover:scale-110 active:scale-90 transition-transform"
                  title="Change avatar"
                >
                  <Camera className="h-3 w-3" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-md bg-background/95 backdrop-blur-2xl border-white/10 rounded-2xl p-5 shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-base font-semibold">Choose avatar</DialogTitle>
                  <DialogDescription className="text-sm">Select a profile picture.</DialogDescription>
                </DialogHeader>
                <StockAvatarSelector currentAvatarUrl={appUser.photoURL} onSelect={handleAvatarSelect} />
              </DialogContent>
            </Dialog>
          </div>

          {/* Identity */}
          <div className="text-center mt-3 space-y-0.5 w-full">
            <div className="flex items-center justify-center gap-2">
              <h3 className="text-base font-semibold text-white">{appUser.name || 'User'}</h3>
              {appUser.displayId && (
                <Badge variant="outline" className="h-4 px-1.5 text-[9px] font-medium border-primary/30 text-primary">
                  {appUser.displayId}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground/50 truncate">{appUser.email}</p>

            {/* Email verification */}
            {isEmailUser && (
              <div className="flex flex-col items-center gap-2 mt-2">
                {isEmailVerified ? (
                  <Badge variant="outline" className="h-5 px-2 text-[10px] font-medium border-primary/40 text-primary bg-primary/10 flex items-center gap-1">
                    <MailCheck className="h-2.5 w-2.5" /> Verified
                  </Badge>
                ) : (
                  <div className="flex flex-col items-center gap-2 w-full">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="h-5 px-2 text-[10px] font-medium border-orange-500/40 text-orange-500 bg-orange-500/10">
                        Email unverified
                      </Badge>
                      <Button size="sm" onClick={handleVerifyEmail} disabled={isSendingVerification} className="h-5 px-2 text-[10px] rounded-full">
                        {isSendingVerification ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : 'Send link'}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={handleReloadStatus} disabled={isReloading} className="h-5 w-5 rounded-full">
                        <RefreshCw className={cn("h-2.5 w-2.5", isReloading && "animate-spin")} />
                      </Button>
                    </div>
                    <div className="p-2.5 rounded-xl bg-orange-500/5 border border-orange-500/15 flex items-start gap-2 max-w-xs w-full text-left">
                      <AlertTriangle className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-px" />
                      <p className="text-xs text-orange-400/80 leading-snug">Unverified accounts cannot be recovered if access is lost.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardHeader>

        {/* Form */}
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="grid gap-3 p-5 pt-0">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground/60 ml-0.5">Full name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                  <Input {...form.register('name')} className="pl-9 h-10 bg-white/[0.03] border-white/8 rounded-xl text-sm" />
                </div>
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive ml-0.5">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground/60 ml-0.5">WhatsApp number</Label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                  <Input {...form.register('phone')} className="pl-9 h-10 bg-white/[0.03] border-white/8 rounded-xl text-sm font-mono" />
                </div>
                {form.formState.errors.phone && (
                  <p className="text-xs text-destructive ml-0.5">{form.formState.errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground/60 ml-0.5">UPI ID <span className="text-muted-foreground/30 font-normal">(for withdrawals)</span></Label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                <Input {...form.register('upiId')} placeholder="yourname@bank" className="pl-9 h-10 bg-white/[0.03] border-white/8 rounded-xl text-sm font-mono" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground/60 ml-0.5">College / School</Label>
                <div className="relative">
                  <School className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                  <Input {...form.register('college')} className="pl-9 h-10 bg-white/[0.03] border-white/8 rounded-xl text-sm" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground/60 ml-0.5">City</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                  <Input {...form.register('city')} className="pl-9 h-10 bg-white/[0.03] border-white/8 rounded-xl text-sm" />
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="p-5 pt-0 flex flex-col gap-2">
            <Button type="submit" disabled={isSubmitting} className="w-full h-10 text-sm font-semibold rounded-xl transition-all active:scale-95">
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save changes'}
            </Button>
            <div className="flex gap-2 w-full">
              {isEmailUser && (
                <Button type="button" variant="outline" onClick={handleResetPassword} disabled={isResettingPassword} className="flex-1 h-9 text-xs font-medium border-white/8 bg-white/[0.02] rounded-lg">
                  {isResettingPassword ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Reset password'}
                </Button>
              )}
              {!isAdminLoading && isAdmin && (
                <Button variant="secondary" type="button" onClick={() => router.push('/yo-admin-avtar')} className="flex-1 h-9 text-xs font-medium rounded-lg bg-primary/10 text-primary border border-primary/20">
                  Admin panel
                </Button>
              )}
            </div>
          </CardFooter>
        </form>
      </Card>

      {/* Sign out */}
      <Button
        variant="ghost"
        onClick={() => auth.signOut()}
        className="w-full h-10 text-sm font-medium text-muted-foreground/40 hover:text-destructive hover:bg-destructive/8 rounded-xl transition-colors"
      >
        <LogOut className="mr-2 h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}
