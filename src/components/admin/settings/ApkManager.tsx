'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload, Smartphone, ExternalLink, ShieldAlert, Cloud } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import type { BrandingSettings } from '@/lib/types';

const uploadSchema = z.object({
  file: z.instanceof(FileList).refine(files => files.length > 0, 'The APK file is required.'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export function ApkManager() {
  const { firestore, storage } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [linkInput, setLinkInput] = useState('');

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding, isLoading: brandingLoading } = useDoc<BrandingSettings>(brandingRef);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });

  const fileList = watch('file');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.apk')) {
          toast({ title: 'Invalid File', description: 'Only .apk files are supported.', variant: 'destructive' });
          event.target.value = '';
          return;
      }
      setSelectedFileName(file.name);
    } else {
      setSelectedFileName(null);
    }
  };

  const onSubmit = async () => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    
    setIsUploading(true);

    try {
        const storageRef = ref(storage, `builds/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytesResumable(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        await setDoc(brandingRef, { apkUrl: downloadURL }, { merge: true });
        
        toast({ title: 'Deployment Success', description: 'Build successfully vaulted in Firebase Storage.' });
        setIsUploading(false);
        reset();
        setSelectedFileName(null);
    } catch (e: any) {
        toast({ title: 'Critical Error', description: e.message, variant: 'destructive' });
        setIsUploading(false);
    }
  };

  const handleSaveLink = async () => {
    if (!linkInput) return;
    setIsUploading(true);
    try {
        await setDoc(brandingRef, { apkUrl: linkInput }, { merge: true });
        toast({ title: 'Success', description: 'APK download link updated successfully.' });
        setLinkInput('');
    } catch (e: any) {
        toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <Card className="border-white/5 bg-card/40 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
            <Cloud className="h-5 w-5" />
            Build Deployment (Firebase Storage)
        </CardTitle>
        <CardDescription>Upload Android builds to the tactical edge network. Max size: 100MB.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Active Edge Build</Label>
             {brandingLoading ? (
                <Skeleton className="h-24 w-full rounded-2xl bg-white/5" />
             ) : branding?.apkUrl ? (
                <div className="p-5 border border-primary/20 rounded-2xl bg-primary/5 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest text-wrap break-all">Node Active</span>
                        </div>
                        <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/30 text-primary">Edge-Ready</Badge>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <code className="text-[9px] text-muted-foreground/60 truncate font-mono bg-black/20 px-2 py-1 rounded border border-white/5 flex-grow">{branding.apkUrl}</code>
                        <Button asChild variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:text-primary hover:bg-primary/10">
                            <a href={branding.apkUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                            </a>
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-muted-foreground/30 gap-2 h-24 bg-white/[0.02]">
                    <ShieldAlert className="h-5 w-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">No Build Deployed</span>
                </div>
            )}
            
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                    Build modules are now stored on Firebase Storage for high-speed global distribution. Ensure your build file is optimized for mobile deployment.
                </p>
            </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 border-b border-white/10 pb-6">
            <div className="space-y-2">
              <Label htmlFor="apk-file" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Select Module (.apk)</Label>
              <Input
                id="apk-file"
                type="file"
                accept=".apk"
                {...register('file')}
                onChange={handleFileChange}
                className="h-12 bg-white/5 border-white/10 rounded-xl cursor-pointer file:text-primary file:font-black file:uppercase file:text-[10px]"
                disabled={isUploading}
              />
              {errors.file && <p className="text-[10px] text-destructive font-black uppercase ml-1">{errors.file.message}</p>}
            </div>

            {selectedFileName && !isUploading && (
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Smartphone className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[10px] font-bold text-foreground truncate uppercase tracking-tighter">{selectedFileName}</span>
              </div>
            )}

            <Button type="submit" disabled={isUploading || !selectedFileName} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 transition-all active:scale-95 group overflow-hidden">
              {isUploading ? (
                <span className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin" /> Vaulting Cargo...</span>
              ) : (
                <span className="flex items-center gap-3"><Upload className="h-5 w-5 transition-transform group-hover:-translate-y-1" /> Initialize Uplink</span>
              )}
            </Button>
          </form>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="apk-link" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Or Provide Direct Download Link</Label>
              <Input
                id="apk-link"
                type="url"
                placeholder="https://..."
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                className="h-12 bg-white/5 border-white/10 rounded-xl focus:ring-primary/50 text-sm"
                disabled={isUploading}
              />
            </div>
            <Button 
                onClick={handleSaveLink} 
                disabled={isUploading || !linkInput} 
                variant="outline"
                className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-sm border-white/10 hover:bg-white/5 transition-all"
            >
              {isUploading ? (
                <span className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin" /> Saving Link...</span>
              ) : (
                <span className="flex items-center gap-3"><Cloud className="h-5 w-5" /> Save Direct Link</span>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}