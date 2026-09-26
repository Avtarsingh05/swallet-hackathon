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
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import type { BrandingSettings } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const DEFAULT_LOGO = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

const uploadSchema = z.object({
  file: z.instanceof(FileList).refine(files => files.length > 0, 'An image is required.'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export function LogoManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding, isLoading: brandingLoading } = useDoc<BrandingSettings>(brandingRef);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });

  const fileList = watch('file');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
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

      await setDoc(brandingRef, { logoUrl: secure_url }, { merge: true });

      toast({ title: 'Success', description: 'Logo updated successfully.' });
      reset();
      setPreview(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const currentLogo = branding?.logoUrl || DEFAULT_LOGO;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            Platform Logo
        </CardTitle>
        <CardDescription>Change the main logo displayed in the header, landing page, and admin panel.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
            <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Current Logo</Label>
             {brandingLoading ? (
                <Skeleton className="w-24 h-24 rounded-xl" />
             ) : (
                <div className="p-4 border rounded-xl bg-white/5 w-fit flex items-center justify-center">
                    <div className="relative w-20 h-20 overflow-hidden">
                        <Image src={currentLogo} alt="Current Logo" fill className="object-contain" />
                    </div>
                </div>
            )}
            <p className="text-[10px] text-muted-foreground">Recommended size: 512x512px. Transparent background (PNG) looks best.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="logo-file">Upload New Logo</Label>
            <Input
              id="logo-file"
              type="file"
              accept="image/*"
              {...register('file')}
              onChange={handleFileChange}
            />
            {errors.file && <p className="text-sm text-destructive">{errors.file.message}</p>}
          </div>

          {preview && (
            <div className="space-y-2">
                <Label className="text-xs">Preview</Label>
                <div className="rounded-xl border p-4 bg-white/5 w-fit">
                    <div className="relative w-16 h-16">
                        <Image src={preview} alt="Preview" fill className="object-contain" />
                    </div>
                </div>
            </div>
          )}

          <Button type="submit" disabled={isUploading || !preview} className="w-full">
            {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            {isUploading ? 'Uploading Logo...' : 'Save New Logo'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}