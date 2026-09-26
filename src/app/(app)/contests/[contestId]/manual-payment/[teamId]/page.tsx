'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getDocs, query, where, collection, writeBatch, runTransaction } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud, CheckCircle, Copy, QrCode, Smartphone, Wallet, CreditCard, MessageCircle } from 'lucide-react';
import type { Contest, Team, AppUser } from '@/lib/types';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const uploadSchema = z.object({
  screenshot: z.instanceof(FileList).refine(files => files.length > 0, 'Screenshot is required.'),
});
type UploadFormValues = z.infer<typeof uploadSchema>;

type PaymentSettings = {
    qrCodeUrl?: string;
}

const UPI_ID = '9013618694@axl';
const WHATSAPP_NUMBER = '919013618694';

export default function ManualPaymentPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();

  const contestId = params.contestId as string;
  const teamId = params.teamId as string;

  const [isUploading, setIsUploading] = useState(false);
  const [isPayingWithWallet, setIsPayingWithWallet] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const contestDocRef = useMemoFirebase(() => contestId ? doc(firestore, 'contests', contestId) : null, [firestore, contestId]);
  const { data: contest, isLoading: contestLoading } = useDoc<Contest>(contestDocRef);
  
  const teamDocRef = useMemoFirebase(() => (contestId && teamId) ? doc(firestore, `contests/${contestId}/teams`, teamId) : null, [firestore, contestId, teamId]);
  const { data: team, isLoading: teamLoading } = useDoc<Team>(teamDocRef);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'settings', 'payment'), [firestore]);
  const { data: paymentSettings, isLoading: settingsLoading } = useDoc<PaymentSettings>(settingsRef);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });
  const fileList = watch('screenshot');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
        toast({ title: 'Copied!', description: 'UPI ID copied.' });
    });
  };

  const handleWalletPayment = async () => {
    if (!user || !appUser || !team) return;
    const amount = team.paymentAmount;
    
    if ((appUser.walletBalance || 0) < amount) {
        toast({ title: 'No Balance', description: 'Please top up your wallet.', variant: 'destructive' });
        return;
    }

    setIsPayingWithWallet(true);
    try {
        const registrationsRef = collection(firestore, `users/${user.uid}/registrations`);
        const q = query(registrationsRef, where('teamId', '==', teamId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            throw new Error('Registration not found.');
        }
        const registrationDocRef = querySnapshot.docs[0].ref;

        await runTransaction(firestore, async (transaction) => {
            const userRef = doc(firestore, 'users', user.uid);
            const teamRef = doc(firestore, `contests/${contestId}/teams`, teamId);
            
            const userSnap = await transaction.get(userRef);
            if (!userSnap.exists()) throw new Error("User not found.");
            
            const currentBalance = userSnap.data().walletBalance || 0;
            if (currentBalance < amount) throw new Error("Insufficient balance.");

            transaction.update(userRef, { walletBalance: currentBalance - amount });
            transaction.update(teamRef, { status: 'Registered' });
            transaction.update(registrationDocRef, { status: 'Registered' });
        });

        toast({ title: 'Success!', description: 'Paid via wallet.' });
        router.push('/my-registrations');
    } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'Payment failed.', variant: 'destructive' });
    } finally {
        setIsPayingWithWallet(false);
    }
  };

  const onSubmit = async () => {
    if (!user || !fileList || fileList.length === 0 || !team) return;
    const file = fileList[0];
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/upload-media', { method: 'POST', body: formData });

      if (!response.ok) throw new Error('Upload failed');
      const { secure_url } = await response.json();

      const batch = writeBatch(firestore);
      
      batch.update(teamDocRef!, { screenshotUrl: secure_url, status: 'Pending Approval' });

      const registrationsRef = collection(firestore, `users/${user.uid}/registrations`);
      const q = query(registrationsRef, where('teamId', '==', teamId));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const registrationDocRef = querySnapshot.docs[0].ref;
        batch.update(registrationDocRef, { status: 'Pending Approval' });
      } else {
        throw new Error('Registration not found.');
      }
      
      await batch.commit();

      toast({ title: 'Submitted!', description: 'Wait for admin approval.' });
      router.push('/my-registrations');
    } catch (error) {
      toast({ title: 'Error', description: 'Upload failed. Try again.', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const isLoading = contestLoading || teamLoading || settingsLoading || userLoading;

  if (isLoading) {
    return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!contest || !team) {
    return <div className="text-center p-8">Could not load details.</div>;
  }
  
  if (team.status !== 'Pending Payment') {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-4 p-8">
        <CheckCircle className="h-16 w-16 text-green-500" />
        <h1 className="text-2xl font-bold">Update</h1>
        <p className="text-muted-foreground">Status: <strong>{team.status}</strong></p>
        <Button onClick={() => router.push('/my-registrations')}>Go to My Registrations</Button>
      </div>
    );
  }

  const hasEnoughWalletBalance = (appUser?.walletBalance || 0) >= team.paymentAmount;
  const whatsappMessage = encodeURIComponent(`I am paying the amount ₹${team.paymentAmount} for my contest "${contest.name}" kindly verify it`);
  
  return (
    <div className="space-y-6 max-w-md mx-auto pb-10">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-headline font-bold tracking-tight">Final Step: Payment</h1>
        <p className="text-muted-foreground text-sm">Choose how you want to pay for <strong>{team.name}</strong>.</p>
      </div>

      <Card className="border-primary/50 bg-primary/5 shadow-sm">
        <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
                <Wallet className="h-5 w-5 text-primary" />
                Pay from Wallet
            </CardTitle>
            <CardDescription className="text-xs">
                Use your balance for instant confirmation.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-background rounded-md border text-sm">
                <span className="text-muted-foreground">Available Balance:</span>
                <span className="font-bold">₹{(appUser?.walletBalance || 0).toLocaleString()}</span>
            </div>
            <Button 
                className="w-full" 
                variant={hasEnoughWalletBalance ? "default" : "secondary"}
                disabled={!hasEnoughWalletBalance || isPayingWithWallet}
                onClick={handleWalletPayment}
            >
                {isPayingWithWallet ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4" />}
                Confirm via Wallet (₹{team.paymentAmount})
            </Button>
            {!hasEnoughWalletBalance && (
                <p className="text-[10px] text-center text-destructive font-bold uppercase tracking-tighter">Low balance. Use UPI below.</p>
            )}
        </CardContent>
      </Card>

      <div className="relative">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
        <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest"><span className="bg-background px-2 text-muted-foreground">OR</span></div>
      </div>
      
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-5 w-5 text-primary" />
                Direct UPI Payment
            </CardTitle>
            <CardDescription className="text-xs">Pay <span className="font-bold text-primary">₹{team.paymentAmount}</span> and upload proof.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="upi" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="upi" className="text-xs">UPI ID</TabsTrigger>
                    <TabsTrigger value="qr" className="text-xs">Scan QR</TabsTrigger>
                </TabsList>
                <TabsContent value="upi" className="pt-4 space-y-4">
                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground uppercase font-bold">Transfer to this UPI ID</Label>
                        <div className="flex items-center gap-2 mt-1">
                            <Input readOnly value={UPI_ID} className="font-mono text-xs h-9"/>
                            <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => copyToClipboard(UPI_ID)}>
                                <Copy className="h-4 w-4"/>
                            </Button>
                        </div>
                    </div>
                    
                    <Button asChild className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-11">
                        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="mr-2 h-5 w-5" />
                            Pay via WhatsApp
                        </a>
                    </Button>
                </TabsContent>
                <TabsContent value="qr" className="pt-4">
                    <Label className="text-xs text-muted-foreground uppercase font-bold mb-2 block">Scan to Pay</Label>
                    {paymentSettings?.qrCodeUrl ? (
                        <div className="flex justify-center p-2 border rounded-md bg-white">
                            <Image src={paymentSettings.qrCodeUrl} alt="QR Code" width={160} height={160} />
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-32 border border-dashed rounded-md text-muted-foreground text-xs">
                           <QrCode className="mr-2 h-4 w-4"/> No QR Code.
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
      
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
            <CardTitle className="text-base">Upload Proof</CardTitle>
            <CardDescription className="text-xs">Submit your screenshot.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1">
                    <Label htmlFor="screenshot" className="text-xs">Screenshot</Label>
                    <Input id="screenshot" type="file" accept="image/*" {...register('screenshot')} onChange={handleFileChange} className="text-xs h-9 cursor-pointer"/>
                    {errors.screenshot && <p className="text-[10px] text-destructive font-bold">{errors.screenshot?.message as string}</p>}
                </div>

                {preview && (
                    <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground">Preview</Label>
                        <div className="relative w-full h-40 rounded-md border overflow-hidden bg-black/5">
                            <Image src={preview} alt="Preview" layout="fill" objectFit="contain" />
                        </div>
                    </div>
                )}
                
                <Alert variant="destructive" className="py-2 px-3">
                    <AlertTitle className="text-xs flex items-center gap-1 font-bold">Warning</AlertTitle>
                    <AlertDescription className="text-[10px] leading-tight">
                        Fraud will lead to a ban.
                    </AlertDescription>
                </Alert>

                <Button type="submit" disabled={isUploading || !preview} className="w-full h-11">
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
                    {isUploading ? 'Sending...' : 'Submit for Approval'}
                </Button>
            </form>
        </CardContent>
      </Card>

    </div>
  );
}
