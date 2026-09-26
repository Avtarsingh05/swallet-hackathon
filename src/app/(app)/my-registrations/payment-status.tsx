'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export function PaymentStatusHandler() {
    const searchParams = useSearchParams();
    const { toast } = useToast();

    useEffect(() => {
        const paymentStatus = searchParams.get('payment');
        
        if (paymentStatus === 'success') {
            const contestName = searchParams.get('contest');
            toast({
                title: 'Registration Successful!',
                description: `You have successfully registered for ${contestName || 'the contest'}.`,
            });
        }
        
        if (paymentStatus === 'failed') {
            const errorMessage = searchParams.get('error');
            toast({
                variant: 'destructive',
                title: 'Payment Failed',
                description: errorMessage || 'Your payment could not be processed. Please try again.',
            });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // This component does not render anything
    return null;
}
