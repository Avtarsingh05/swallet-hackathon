'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { AppUser, Contest, Payment } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

export function PaymentsTable() {
    const { firestore } = useFirebase();

    const paymentsRef = useMemoFirebase(() => collection(firestore, 'payments'), [firestore]);
    const paymentsQuery = useMemoFirebase(() => query(paymentsRef, orderBy('createdAt', 'desc')), [paymentsRef]);
    const { data: payments, isLoading: paymentsLoading } = useCollection<Payment>(paymentsQuery);

    const usersRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
    const { data: users, isLoading: usersLoading } = useCollection<AppUser>(usersRef);
    const userMap = useMemoFirebase(() => new Map(users?.map(u => [u.uid, u.name])), [users]);

    const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
    const { data: contests, isLoading: contestsLoading } = useCollection<Contest>(contestsRef);
    const contestMap = useMemoFirebase(() => new Map(contests?.map(c => [c.id, c.name])), [contests]);

    const isLoading = paymentsLoading || usersLoading || contestsLoading;

    if (isLoading) {
        return <div>Loading payments...</div>
    }

    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Transaction ID</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Contest</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Timestamp</TableHead>
                            <TableHead className="text-right">Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {payments?.map((payment) => (
                            <TableRow key={payment.id}>
                                <TableCell className="font-mono">{payment.txnid}</TableCell>
                                <TableCell>{userMap.get(payment.uid) ?? 'Unknown User'}</TableCell>
                                <TableCell>{contestMap.get(payment.contestId) ?? 'Unknown Contest'}</TableCell>
                                <TableCell>₹{payment.amount}</TableCell>
                                <TableCell>
                                    <Badge variant={payment.status === 'success' ? 'default' : 'destructive'}>
                                        {payment.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(payment.createdAt.toDate(), 'PPpp')}</TableCell>
                                <TableCell className="text-right">
                                     <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <Info className="h-4 w-4" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-96">
                                            <div className="space-y-2">
                                                <h4 className="font-medium">PayU Response</h4>
                                                <pre className="text-xs bg-muted p-2 rounded-md overflow-auto">
                                                    {JSON.stringify(payment.payload, null, 2)}
                                                </pre>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && (!payments || payments.length === 0) && (
                    <div className="flex flex-col items-center justify-center rounded-lg p-12 text-center">
                        <h3 className="text-xl font-semibold">No Payments Found</h3>
                        <p className="mt-2 text-sm text-muted-foreground">There are no payment records yet.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
