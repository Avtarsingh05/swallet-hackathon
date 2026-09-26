'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

const uploadSchema = z.object({
  file: z.instanceof(FileList).refine(files => files.length > 0, 'An image is required.'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

type PaymentSettings = {
    qrCodeUrl?: string;
}

export function QRCodeManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'settings', 'payment'), [firestore]);
  const { data: paymentSettings, isLoading: settingsLoading } = useDoc<PaymentSettings>(settingsRef);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });

  const fileList = watch('file');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const onSubmit = async () => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-media', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

      const { secure_url } = await response.json();

      await setDoc(settingsRef, { qrCodeUrl: secure_url }, { merge: true });

      toast({ title: 'Success', description: 'QR Code updated successfully.' });
      reset();
      setPreview(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment QR Code</CardTitle>
        <CardDescription>Upload the QR code that users will scan for manual UPI payments.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
            <h3 className="font-medium">Current QR Code</h3>
             {settingsLoading && <Skeleton className="w-48 h-48" />}
             {!settingsLoading && paymentSettings?.qrCodeUrl ? (
                <div className="p-4 border rounded-md bg-white w-fit">
                    <Image src={paymentSettings.qrCodeUrl} alt="Current QR Code" width={192} height={192} />
                </div>
            ) : (
                !settingsLoading && <p className="text-sm text-muted-foreground">No QR code has been uploaded yet.</p>
            )}
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file">Upload New QR Code</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              {...register('file')}
              onChange={handleFileChange}
            />
            {errors.file && <p className="text-sm text-destructive">{errors.file.message}</p>}
          </div>

          {preview && (
            <div className="space-y-2">
                <Label>Preview</Label>
                <div className="rounded-md border p-2 bg-white w-fit">
                    <Image src={preview} alt="Preview" width={128} height={128} />
                </div>
            </div>
          )}

          <Button type="submit" disabled={isUploading || !preview}>
            {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            {isUploading ? 'Uploading...' : 'Upload & Save'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
