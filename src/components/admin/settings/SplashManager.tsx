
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
import { Switch } from '@/components/ui/switch';
import { Loader2, Upload, Video, Trash2, Smartphone, Monitor } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { SplashSettings } from '@/lib/types';

const uploadSchema = z.object({
  file: z.instanceof(FileList).optional(),
  isActive: z.boolean().default(true),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export function SplashManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const splashRef = useMemoFirebase(() => doc(firestore, 'settings', 'splash'), [firestore]);
  const { data: splashSettings, isLoading: settingsLoading } = useDoc<SplashSettings>(splashRef);

  const { register, handleSubmit, setValue, watch, reset } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
        isActive: true,
    }
  });

  const isActive = watch('isActive');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const onSubmit = async (data: UploadFormValues) => {
    const file = data.file?.[0];
    
    if (!file && !splashSettings?.videoUrl) {
        toast({ title: 'Error', description: 'Please select a video file.', variant: 'destructive' });
        return;
    }

    setIsUploading(true);

    try {
      let finalUrl = splashSettings?.videoUrl || '';

      if (file) {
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

        const uploadResult = await response.json();
        finalUrl = uploadResult.secure_url;
      }

      await setDoc(splashRef, { 
          videoUrl: finalUrl, 
          isActive: data.isActive 
      }, { merge: true });

      toast({ title: 'Success', description: 'Splash screen settings updated.' });
      reset({ isActive: data.isActive });
      setPreview(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const removeSplash = async () => {
      if (!confirm('Are you sure you want to remove the splash screen video?')) return;
      try {
          await setDoc(splashRef, { videoUrl: '', isActive: false }, { merge: true });
          toast({ title: 'Removed', description: 'Splash screen video removed.' });
      } catch (e) {
          toast({ title: 'Error', description: 'Failed to remove splash.', variant: 'destructive' });
      }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            App Splash Screen
        </CardTitle>
        <CardDescription>Upload a video that will play when users first open the dashboard.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Current Splash</Label>
                {settingsLoading ? (
                    <Skeleton className="aspect-video w-full rounded-md" />
                ) : splashSettings?.videoUrl ? (
                    <div className="relative group">
                        <video 
                            src={splashSettings.videoUrl} 
                            className="w-full aspect-video rounded-md border bg-black object-cover" 
                            controls
                        />
                        <Button 
                            variant="destructive" 
                            size="icon" 
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={removeSplash}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ) : (
                    <div className="aspect-video w-full rounded-md border-2 border-dashed flex items-center justify-center text-muted-foreground text-sm">
                        No video splash set.
                    </div>
                )}
                
                <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                    <h4 className="text-xs font-bold uppercase flex items-center gap-2">
                        <Smartphone className="h-3 w-3 text-primary" /> Mobile Optimization Tips
                    </h4>
                    <ul className="text-[10px] text-muted-foreground space-y-1.5 list-disc pl-4">
                        <li>Upload a <strong>vertical video (9:16)</strong> if your user base is mostly on mobile.</li>
                        <li>Keep the video length between <strong>3-6 seconds</strong> for the best experience.</li>
                        <li>Keep important logos/text in the <strong>center</strong> to avoid cropping on different screens.</li>
                        <li>The app uses <code>object-cover</code> to fill the entire mobile screen.</li>
                    </ul>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="video-file">Upload New Video</Label>
                    <Input
                        id="video-file"
                        type="file"
                        accept="video/*"
                        {...register('file')}
                        onChange={handleFileChange}
                    />
                    <p className="text-[10px] text-muted-foreground">Max size: 50MB. MP4 recommended.</p>
                </div>

                {preview && (
                    <div className="space-y-2">
                        <Label className="text-xs">Preview</Label>
                        <video src={preview} className="w-full aspect-video rounded-md bg-black object-contain" muted controls />
                    </div>
                )}

                <div className="flex items-center space-x-2 pt-2">
                    <Switch 
                        id="splash-active" 
                        checked={isActive} 
                        onCheckedChange={(val) => setValue('isActive', val)} 
                    />
                    <Label htmlFor="splash-active">Enable Splash Screen</Label>
                </div>

                <Button type="submit" disabled={isUploading || (!preview && settingsLoading)} className="w-full">
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    {isUploading ? 'Uploading Video...' : 'Save Splash Settings'}
                </Button>
            </form>
        </div>
      </CardContent>
    </Card>
  );
}
