'use server';

export async function sendPushNotification(title: string, message: string) {
    const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID?.trim();
    const restApiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();

    if (!appId || !restApiKey) {
        return { success: false, error: 'OneSignal keys are missing in Vercel Environment Variables.' };
    }

    // OneSignal app IDs are UUIDs. If it's the dummy string or malformed, OneSignal API will reject it.
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(appId)) {
        return { 
            success: false, 
            error: `Malformed App ID: '${appId}'. Make sure your Vercel Environment Variable NEXT_PUBLIC_ONESIGNAL_APP_ID is a valid UUID without extra quotes.` 
        };
    }

    try {
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Authorization': `Basic ${restApiKey}`,
            },
            body: JSON.stringify({
                app_id: appId,
                included_segments: ['Total Subscriptions'], // Sends to all subscribers
                headings: { en: title },
                contents: { en: message },
            }),
        });

        const data = await response.json();
        
        if (!response.ok) {
            return { success: false, error: data.errors?.[0] || 'Failed to send push notification' };
        }

        return { success: true, data };
    } catch (error: any) {
        return { success: false, error: error.message || 'An unexpected error occurred while connecting to OneSignal' };
    }
}
