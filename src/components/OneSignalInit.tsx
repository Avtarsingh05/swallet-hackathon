'use client';

import { useEffect } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    OneSignalDeferred: any[];
  }
}

export function OneSignalInit() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push(async function(OneSignal: any) {
        const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
        if (!appId || appId === 'bdfjsyndaeadfksn73doyf6oj') {
          console.warn('OneSignal: Please replace the placeholder NEXT_PUBLIC_ONESIGNAL_APP_ID in .env.local with your real App ID');
          return;
        }

        try {
          await OneSignal.init({
            appId,
            notifyButton: {
              enable: true,
            },
            allowLocalhostAsSecureOrigin: true,
          });
        } catch (error) {
          console.error('OneSignal initialization error:', error);
        }
      });
    }
  }, []);

  return (
    <Script
      src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
      strategy="afterInteractive"
      onError={(e) => {
        console.warn('OneSignal script failed to load. This is usually caused by an AdBlocker.');
      }}
    />
  );
}
