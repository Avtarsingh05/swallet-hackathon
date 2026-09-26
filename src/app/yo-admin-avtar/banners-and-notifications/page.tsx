
'use client';
import { BannerManager } from '@/components/admin/banners/BannerManager';
import { NotificationManager } from '@/components/admin/notifications/NotificationManager';
import { UserNotificationManager } from '@/components/admin/notifications/UserNotificationManager';
import { PushNotificationManager } from '@/components/admin/notifications/PushNotificationManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';

export default function BannersAndNotificationsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Banners & Notifications</h1>
                <p className="text-muted-foreground">Manage promotional media and site-wide announcements.</p>
            </div>

            <Tabs defaultValue="banners" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="banners">Media Banners</TabsTrigger>
                    <TabsTrigger value="announcements">Site Announcement</TabsTrigger>
                    <TabsTrigger value="messages">User Messages</TabsTrigger>
                    <TabsTrigger value="push">Push Notifications</TabsTrigger>
                </TabsList>
                <TabsContent value="banners">
                    <Card>
                        <CardContent className="pt-6">
                            <BannerManager />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="announcements">
                    <Card>
                        <CardContent className="pt-6">
                            <NotificationManager />
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="messages">
                    <Card>
                        <CardContent className="pt-6">
                            <UserNotificationManager />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="push">
                    <Card>
                        <CardContent className="pt-6">
                            <PushNotificationManager />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
