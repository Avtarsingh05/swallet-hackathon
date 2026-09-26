'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, runTransaction, increment } from 'firebase/firestore';
import type { ShopOrder } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Loader2, Check, X, Phone, Info } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function AdminShopOrdersPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const ordersRef = useMemoFirebase(() => collection(firestore, 'shopOrders'), [firestore]);
  const ordersQuery = useMemoFirebase(() => query(ordersRef, orderBy('createdAt', 'desc')), [ordersRef]);
  const { data: orders, isLoading } = useCollection<ShopOrder>(ordersQuery);

  const handleUpdateStatus = async (order: ShopOrder, status: 'completed' | 'cancelled') => {
    setUpdatingId(order.id);
    try {
        await runTransaction(firestore, async (transaction) => {
            const orderRef = doc(firestore, 'shopOrders', order.id);
            const orderSnap = await transaction.get(orderRef);
            
            if (!orderSnap.exists()) throw new Error("Order not found.");
            const orderData = orderSnap.data() as ShopOrder;
            
            // Safety check: only pending orders can be completed or cancelled
            if (orderData.status !== 'pending') {
                throw new Error("This order has already been processed.");
            }

            // If the admin is cancelling the order, refund the user's wallet
            if (status === 'cancelled') {
                const userRef = doc(firestore, 'users', orderData.uid);
                // Use increment to safely add the price back to the user's balance
                transaction.update(userRef, { 
                    walletBalance: increment(orderData.itemPrice) 
                });
            }

            // Update the order status
            transaction.update(orderRef, { status });
        });

        toast({ 
            title: status === 'cancelled' ? 'Order Cancelled & Refunded' : 'Order Completed', 
            description: status === 'cancelled' 
                ? `₹${order.itemPrice} has been returned to ${order.userName}'s wallet.` 
                : `${order.itemName} marked as delivered.` 
        });
    } catch (e: any) {
        toast({ title: 'Error', description: e.message || 'Failed to update order.', variant: 'destructive' });
    } finally {
        setUpdatingId(null);
    }
  };

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  const pendingOrders = orders?.filter(o => o.status === 'pending') || [];
  const historyOrders = orders?.filter(o => o.status !== 'pending') || [];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-headline font-bold">Shop Orders</h1>
        <p className="text-muted-foreground text-sm">Review and fulfill user purchase requests.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Pending Purchases</CardTitle>
            <CardDescription>Items waiting to be processed/delivered to users. Cancelling an order will auto-refund the user.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pendingOrders.map(order => (
                        <TableRow key={order.id}>
                            <TableCell>
                                <div className="font-bold">{order.userName}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Phone className="h-3 w-3" /> {order.userPhone}
                                </div>
                            </TableCell>
                            <TableCell className="font-medium text-primary">{order.itemName}</TableCell>
                            <TableCell>
                                {order.customerDetails ? (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline" size="sm" className="h-7 text-[10px]">
                                                <Info className="h-3 w-3 mr-1" /> View Form
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-64 space-y-2">
                                            <h4 className="font-bold text-xs border-b pb-1">Order Requirements</h4>
                                            {order.customerDetails.playerId && (
                                                <div className="text-xs">
                                                    <span className="text-muted-foreground font-bold uppercase block text-[9px]">Player ID:</span>
                                                    <span className="font-mono">{order.customerDetails.playerId}</span>
                                                </div>
                                            )}
                                            {order.customerDetails.server && (
                                                <div className="text-xs">
                                                    <span className="text-muted-foreground font-bold uppercase block text-[9px]">Server:</span>
                                                    <span>{order.customerDetails.server}</span>
                                                </div>
                                            )}
                                            {order.customerDetails.address && (
                                                <div className="text-xs">
                                                    <span className="text-muted-foreground font-bold uppercase block text-[9px]">Address:</span>
                                                    <span className="italic">{order.customerDetails.address}</span>
                                                </div>
                                            )}
                                            {order.customerDetails.notes && (
                                                <div className="text-xs">
                                                    <span className="text-muted-foreground font-bold uppercase block text-[9px]">Notes:</span>
                                                    <p className="bg-muted p-1 rounded mt-1">{order.customerDetails.notes}</p>
                                                </div>
                                            )}
                                        </PopoverContent>
                                    </Popover>
                                ) : (
                                    <span className="text-[10px] text-muted-foreground">No extra info</span>
                                )}
                            </TableCell>
                            <TableCell>₹{order.itemPrice}</TableCell>
                            <TableCell className="text-xs">{order.createdAt ? format(order.createdAt.toDate(), 'MMM d, h:mm a') : 'N/A'}</TableCell>
                            <TableCell className="text-right space-x-2">
                                {updatingId === order.id ? <Loader2 className="h-4 w-4 animate-spin inline" /> : (
                                    <>
                                        <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(order, 'cancelled')}>
                                            <X className="h-4 w-4 mr-1" /> Cancel
                                        </Button>
                                        <Button size="sm" onClick={() => handleUpdateStatus(order, 'completed')}>
                                            <Check className="h-4 w-4 mr-1" /> Mark Done
                                        </Button>
                                    </>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                    {pendingOrders.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No pending orders.</TableCell></TableRow>}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Order History</CardTitle>
            <CardDescription>Processed and cancelled purchases.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {historyOrders.map(order => (
                        <TableRow key={order.id}>
                            <TableCell>{order.userName}</TableCell>
                            <TableCell className="font-medium">{order.itemName}</TableCell>
                            <TableCell>
                                <Badge variant={order.status === 'completed' ? 'default' : 'destructive'}>
                                    {order.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-xs">{order.createdAt ? format(order.createdAt.toDate(), 'MMM d, h:mm a') : 'N/A'}</TableCell>
                        </TableRow>
                    ))}
                    {historyOrders.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-10 text-muted-foreground">No history available.</TableCell></TableRow>}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}