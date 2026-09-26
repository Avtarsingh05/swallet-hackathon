'use client';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import type { WithdrawalRequest } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';

export default function MyWithdrawalsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();

  const withdrawalsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/withdrawalRequests`) : null, [firestore, user]);
  const { data: withdrawalRequests, isLoading } = useCollection<WithdrawalRequest>(withdrawalsRef);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-headline font-bold tracking-tight">My Withdrawals</h1>
        <p className="text-muted-foreground">A history of your withdrawal requests and their status.</p>
      </div>

      {isLoading && <p>Loading withdrawal history...</p>}

      {!isLoading && withdrawalRequests && withdrawalRequests.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>UPI ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Requested</TableHead>
                <TableHead className="text-right">Transaction ID</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {withdrawalRequests.sort((a,b) => b.requestedAt.toMillis() - a.requestedAt.toMillis()).map((req) => (
                <TableRow key={req.id}>
                    <TableCell className="font-medium">₹{req.amount.toLocaleString()}</TableCell>
                    <TableCell>{req.upiId}</TableCell>
                    <TableCell>
                        <Badge variant={req.status === 'pending' ? 'destructive' : 'default'}>{req.status}</Badge>
                    </TableCell>
                    <TableCell>{format(req.requestedAt.toDate(), 'MMM d, yyyy')}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{req.transactionId ?? 'N/A'}</TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        !isLoading && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                <h3 className="text-xl font-semibold">No Withdrawal History</h3>
                <p className="mt-2 text-sm text-muted-foreground">You haven't made any withdrawal requests yet.</p>
            </div>
        )
      )}
    </div>
  );
}
