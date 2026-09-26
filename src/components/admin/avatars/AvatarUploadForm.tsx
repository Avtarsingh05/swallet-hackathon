
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

const uploadSchema = z.object({
  file: z.instanceof(FileList).refine(files => files.length > 0, 'An image is required.'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export function AvatarUploadForm() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });

  const fileList = watch('file');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
          toast({ title: 'File Too Large', description: 'Maximum size is 2MB for avatars.', variant: 'destructive' });
          return;
      }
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

      await addDoc(collection(firestore, 'stockAvatars'), {
        mediaUrl: secure_url,
        isActive: true,
        order: Date.now(),
        createdAt: serverTimestamp(),
      });

      toast({ title: 'Success', description: 'Stock avatar uploaded and saved.' });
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
        <CardTitle>Upload New Stock Avatar</CardTitle>
        <CardDescription>Upload an image (PNG/JPG) to be used as a selectable profile icon for users.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="file">Avatar Image</Label>
                <Input
                id="file"
                type="file"
                accept="image/*"
                {...register('file')}
                onChange={handleFileChange}
                className="cursor-pointer"
                />
                <p className="text-[10px] text-muted-foreground">Recommended: 256x256px, Max 2MB.</p>
                {errors.file && <p className="text-sm text-destructive">{errors.file.message as string}</p>}
            </div>

            {preview && (
                <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold tracking-widest text-muted-foreground">Preview</Label>
                    <div className="rounded-2xl border-2 border-primary/20 p-2 bg-primary/5 w-24 h-24 flex items-center justify-center relative overflow-hidden shadow-lg">
                        <Image src={preview} alt="Preview" fill className="object-cover" />
                    </div>
                </div>
            )}
          </div>

          <Button type="submit" disabled={isUploading || !preview} className="w-full h-12 text-sm font-bold">
            {isUploading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Upload className="mr-2 h-5 w-5" />}
            {isUploading ? 'Uploading to Cloud...' : 'Add to Avatar Library'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
