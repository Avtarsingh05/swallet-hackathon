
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
import { Loader2, Upload, Video, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const uploadSchema = z.object({
  file: z.instanceof(FileList).optional(),
  youtubeUrl: z.string().url().optional().or(z.literal('')),
  linkUrl: z.string().optional().or(z.literal('')),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

function getYouTubeId(url: string) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export function BannerUploadForm() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | 'Video' | null>(null);
  const [uploadMode, setUploadMode] = useState<'file' | 'Video'>('file');

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
        youtubeUrl: '',
        linkUrl: '',
    }
  });

  const fileList = watch('file');
  const youtubeUrl = watch('youtubeUrl');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileType(file.type.startsWith('image/') ? 'image' : 'video');
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
      setFileType(null);
    }
  };

  const handleYoutubeUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const url = e.target.value;
      setValue('youtubeUrl', url);
      const videoId = getYouTubeId(url);
      if (videoId) {
          setPreview(`https://www.youtube.com/embed/${videoId}`);
          setFileType('Video');
      } else {
          setPreview(null);
          setFileType(null);
      }
  };

  const onSubmit = async (data: UploadFormValues) => {
    if (uploadMode === 'file' && (!fileList || fileList.length === 0)) {
        toast({ title: 'Error', description: 'Please select a file to upload.', variant: 'destructive' });
        return;
    }
    if (uploadMode === 'Video' && !getYouTubeId(data.youtubeUrl || '')) {
        toast({ title: 'Error', description: 'Please enter a valid Video URL.', variant: 'destructive' });
        return;
    }

    setIsUploading(true);

    try {
      let finalUrl = '';
      let finalType: 'image' | 'video' | 'Video' = 'image';

      if (uploadMode === 'file' && fileList && fileList.length > 0) {
        const file = fileList[0];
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
        finalType = uploadResult.resource_type === 'video' ? 'video' : 'image';
      } else if (uploadMode === 'Video' && data.youtubeUrl) {
          finalUrl = data.youtubeUrl;
          finalType = 'Video';
      }

      await addDoc(collection(firestore, 'banners'), {
        mediaType: finalType,
        mediaUrl: finalUrl,
        linkUrl: data.linkUrl || '',
        isActive: true,
        order: Date.now(),
        createdAt: serverTimestamp(),
      });

      toast({ title: 'Success', description: 'Banner saved successfully.' });
      reset();
      setPreview(null);
      setFileType(null);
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
        <CardTitle>Add New Banner</CardTitle>
        <CardDescription>Choose between uploading a file or linking a Video video. Set a redirect link for clickability.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={uploadMode} onValueChange={(v) => setUploadMode(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="file"><Upload className="mr-2 h-4 w-4" /> Upload File</TabsTrigger>
                <TabsTrigger value="Video"><Video className="mr-2 h-4 w-4" /> Video Link</TabsTrigger>
            </TabsList>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <TabsContent value="file" className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="file">Media File (Image or Video)</Label>
                        <Input
                            id="file"
                            type="file"
                            accept="image/*,video/*"
                            {...register('file')}
                            onChange={handleFileChange}
                        />
                        {errors.file && <p className="text-sm text-destructive">{errors.file.message as string}</p>}
                    </div>
                </TabsContent>

                <TabsContent value="Video" className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="youtubeUrl">Video Video URL</Label>
                        <div className="flex gap-2">
                            <div className="relative flex-grow">
                                <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="youtubeUrl"
                                    className="pl-9"
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    {...register('youtubeUrl')}
                                    onChange={handleYoutubeUrlChange}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">Paste a link to any Video video.</p>
                        {errors.youtubeUrl && <p className="text-sm text-destructive">{errors.youtubeUrl.message}</p>}
                    </div>
                </TabsContent>

                <div className="space-y-2 p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <Label htmlFor="linkUrl" className="flex items-center gap-2 text-primary font-bold">
                        <ExternalLink className="h-4 w-4" />
                        Tactical Redirect URL (Optional)
                    </Label>
                    <Input
                        id="linkUrl"
                        placeholder="e.g. /shop or https://external-link.com"
                        {...register('linkUrl')}
                        className="bg-background border-primary/20"
                    />
                    <p className="text-[10px] text-muted-foreground italic">If set, users will be redirected when clicking the banner. Use absolute paths for internal pages.</p>
                </div>

                {preview && (
                    <div className="space-y-2 pt-4">
                        <Label>Preview</Label>
                        <div className="rounded-md border p-2 bg-muted/50 max-w-sm mx-auto overflow-hidden">
                            {fileType === 'image' && <img src={preview} alt="Preview" className="max-h-48 w-full object-contain rounded-md" />}
                            {fileType === 'video' && <video src={preview} muted controls className="max-h-48 w-full rounded-md" />}
                            {fileType === 'Video' && (
                                <div className="aspect-video w-full">
                                    <iframe
                                        src={preview}
                                        className="w-full h-full rounded-md"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <Button type="submit" disabled={isUploading || !preview} className="w-full">
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    {isUploading ? 'Saving Banner...' : 'Save Banner'}
                </Button>
            </form>
        </Tabs>
      </CardContent>
    </Card>
  );
}

