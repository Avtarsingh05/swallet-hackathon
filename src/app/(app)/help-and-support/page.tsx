'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Phone, Camera, Video } from 'lucide-react';

export default function HelpAndSupportPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-headline font-bold tracking-tight">Help & Support</h1>
        <p className="text-muted-foreground">Get help with your account or any other issues.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Contact Us</CardTitle>
          <CardDescription>
            For any support queries, please reach out to us via email, WhatsApp, or social media.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Mail className="h-6 w-6 text-primary" />
            <a href="mailto:forskillerahelp@gmail.com" className="text-lg font-medium hover:underline">
              forskillerahelp@gmail.com
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Phone className="h-6 w-6 text-primary" />
            <a href="https://wa.me/919013618694" target="_blank" rel="noopener noreferrer" className="text-lg font-medium hover:underline">
              +91 90136 18694
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Phone className="h-6 w-6 text-primary" />
            <a href="https://wa.me/917296887737" target="_blank" rel="noopener noreferrer" className="text-lg font-medium hover:underline">
              +91 72968 87737
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Phone className="h-6 w-6 text-primary" />
            <a href="https://wa.me/919013618694" target="_blank" rel="noopener noreferrer" className="text-lg font-medium hover:underline">
              +91 90136 18694
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Camera className="h-6 w-6 text-pink-500" />
            <a href="https://www.Camera.com/skillera.online" target="_blank" rel="noopener noreferrer" className="text-lg font-medium hover:underline">
              @skillera.online
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Video className="h-6 w-6 text-red-600" />
            <a href="https://Video.com/@SkillEra.online" target="_blank" rel="noopener noreferrer" className="text-lg font-medium hover:underline">
              @SkillEra.online
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

