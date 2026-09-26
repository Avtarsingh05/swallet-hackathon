'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';
import { ScreenshotSubmission } from '@/lib/types';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const uploadSchema = z.object({
  screenshot: z.instanceof(FileList).refine(files => files.length > 0, 'A screenshot is required.'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

interface ScreenshotUploadDialogProps {
  contestId: string;
  teamId: string;
}

export function ScreenshotUploadDialog({ contestId, teamId }: ScreenshotUploadDialogProps) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const submissionRef = useMemoFirebase(() => user ? doc(firestore, `contests/${contestId}/submissions`, user.uid) : null, [firestore, contestId, user]);
  const { data: existingSubmission, isLoading: submissionLoading } = useDoc<ScreenshotSubmission>(submissionRef);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<UploadFormValues>({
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

  const onSubmit = async () => {
    if (!user || !fileList || fileList.length === 0) return;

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

      await setDoc(submissionRef!, {
        uid: user.uid,
        contestId: contestId,
        teamId: teamId,
        imageUrl: secure_url,
        uploadedAt: serverTimestamp(),
      });

      toast({ title: 'Success', description: 'Screenshot submitted for verification.' });
      setOpen(false);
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
            {submissionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <UploadCloud className="mr-2 h-4 w-4" />}
            {existingSubmission ? 'View/Edit Submission' : 'Upload Screenshot'}
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader className="p-6 pb-4 flex-shrink-0">
          <DialogTitle>Submit Final Score Screenshot</DialogTitle>
          <DialogDescription>Upload a clear, unedited screenshot of the final MVP screen to verify your kills and score.</DialogDescription>
        </DialogHeader>
        
        <div className="overflow-y-auto px-6 space-y-4">
            <Alert variant="destructive">
                <AlertTitle>⚠️ Important Notice</AlertTitle>
                <AlertDescription className="text-xs">
                    Any editing, discrepancy, or duplication in the screenshot will lead to immediate disqualification. No justification will be heard or entertained by the admins. Results will be declared within 1 hour of the contest ending.
                </AlertDescription>
            </Alert>

            {existingSubmission && !preview && (
                <div className="space-y-2">
                    <Label>Current Submission</Label>
                    <div className="relative w-full h-48 sm:h-64 rounded-md border overflow-hidden">
                        <Image src={existingSubmission.imageUrl} alt="Existing submission" layout="fill" objectFit="contain" />
                    </div>
                    <p className="text-xs text-muted-foreground">To replace this, please select a new file below.</p>
                </div>
            )}

            <form id="screenshot-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="screenshot">Screenshot File</Label>
                    <Input id="screenshot" type="file" accept="image/*" {...register('screenshot')} onChange={handleFileChange} />
                    {errors.screenshot && <p className="text-sm text-destructive">{errors.screenshot?.message as string}</p>}
                </div>

                {preview && (
                    <div className="space-y-2">
                    <Label>New Screenshot Preview</Label>
                    <div className="relative w-full h-48 sm:h-64 rounded-md border overflow-hidden">
                        <Image src={preview} alt="Screenshot preview" layout="fill" objectFit="contain" />
                    </div>
                    </div>
                )}
            </form>
        </div>

        <DialogFooter className="p-6 pt-4 border-t flex-shrink-0">
          <Button type="submit" form="screenshot-form" disabled={isUploading || !preview} className="w-full">
            {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
            {isUploading ? 'Submitting...' : 'Submit for Verification'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
