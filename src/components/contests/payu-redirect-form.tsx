'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';

interface PayUFormData {
    action: string;
    key: string;
    txnid: string;
    amount: string;
    productinfo: string;
    firstname: string;
    email: string;
    phone: string;
    surl: string;
    furl: string;
    hash: string;
}

interface PayuRedirectFormProps {
    payUData: PayUFormData;
    onBack: () => void;
}

export function PayuRedirectForm({ payUData, onBack }: PayuRedirectFormProps) {
    const formRef = useRef<HTMLFormElement>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = () => {
        if (formRef.current) {
            setIsSubmitting(true);
            formRef.current.submit();
        }
    };
    
    return (
        <div className="flex flex-col items-center justify-center text-center p-4 sm:p-8 space-y-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Confirm Your Registration</CardTitle>
                    <CardDescription>
                        You are about to be redirected to PayU's secure payment page.
                    </CardDescription>
                </CardHeader>
                <CardContent className="text-left space-y-3">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Contest:</span>
                        <span className="font-medium">{payUData.productinfo}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-medium">₹{payUData.amount}</span>
                    </div>
                    <div className="flex flex-col space-y-1">
                        <span className="text-muted-foreground text-sm">Transaction ID:</span>
                        <span className="font-mono text-xs break-all">{payUData.txnid}</span>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 pt-6">
                    {/* This hidden form will be submitted */}
                    <form ref={formRef} method="POST" action={payUData.action} className="hidden">
                        {Object.entries(payUData).map(([key, value]) => {
                            if (key !== 'action') {
                                return <input key={key} type="hidden" name={key} value={value} />;
                            }
                            return null;
                        })}
                    </form>

                    <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Redirecting...
                            </>
                        ) : (
                             <>
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                Proceed to Pay ₹{payUData.amount}
                             </>
                        )}
                    </Button>

                    <Button variant="outline" className="w-full" onClick={onBack} disabled={isSubmitting}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Go Back & Edit
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
