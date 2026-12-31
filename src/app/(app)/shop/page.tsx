'use client';

import { useCollection, useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, serverTimestamp, doc, runTransaction } from 'firebase/firestore';
import type { ShopItem, AppUser, ShopOrder, ShopOrderDetails } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingBag, Loader2, Wallet, Package, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const orderFormSchema = z.object({
    playerId: z.string().optional(),
    server: z.string().optional(),
    address: z.string().optional(),
    notes: z.string().optional(),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

export default function ShopPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();
  const [buyingItem, setBuyingItem] = useState<ShopItem | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const shopItemsRef = useMemoFirebase(() => collection(firestore, 'shopItems'), [firestore]);
  const activeShopQuery = useMemoFirebase(() => query(shopItemsRef, where('isActive', '==', true)), [shopItemsRef]);
  const { data: items, isLoading: itemsLoading } = useCollection<ShopItem>(activeShopQuery);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  const ordersRef = useMemoFirebase(() => user ? collection(firestore, 'shopOrders') : null, [firestore]);
  const userOrdersQuery = useMemoFirebase(() => ordersRef ? query(ordersRef, where('uid', '==', user?.uid)) : null, [ordersRef, user]);
  const { data: orders, isLoading: ordersLoading } = useCollection<ShopOrder>(userOrdersQuery);

  const { register, handleSubmit, reset } = useForm<OrderFormValues>({
      resolver: zodResolver(orderFormSchema),
  });

  const handleOpenPurchase = (item: ShopItem) => {
      if (!user || !appUser) return;
      if ((appUser.walletBalance || 0) < item.price) {
          toast({ title: 'Low Credits', description: `You need ₹${item.price - (appUser.walletBalance || 0)} more.`, variant: 'destructive' });
          return;
      }
      reset({ playerId: '', server: '', address: '', notes: '' });
      setBuyingItem(item);
  };

  const handleConfirmPurchase = async (data: OrderFormValues) => {
    if (!user || !appUser || !buyingItem) return;

    setIsSubmittingOrder(true);
    try {
        await runTransaction(firestore, async (transaction) => {
            const uRef = doc(firestore, 'users', user.uid);
            const userSnap = await transaction.get(uRef);
            if (!userSnap.exists()) throw new Error("Profile error.");
            
            const currentBalance = userSnap.data().walletBalance || 0;
            if (currentBalance < buyingItem.price) throw new Error("Insufficient credits.");

            transaction.update(uRef, { walletBalance: currentBalance - buyingItem.price });

            const orderRef = doc(collection(firestore, 'shopOrders'));
            
            const cleanDetails: ShopOrderDetails = {};
            if (buyingItem.requiredDetails?.includes('playerId')) cleanDetails.playerId = data.playerId;
            if (buyingItem.requiredDetails?.includes('server')) cleanDetails.server = data.server;
            if (buyingItem.requiredDetails?.includes('address')) cleanDetails.address = data.address;
            if (buyingItem.requiredDetails?.includes('notes')) cleanDetails.notes = data.notes;

            transaction.set(orderRef, {
                uid: user.uid,
                userName: appUser.name,
                userPhone: appUser.phone || 'N/A',
                itemId: buyingItem.id,
                itemName: buyingItem.name,
                itemPrice: buyingItem.price,
                status: 'pending',
                customerDetails: cleanDetails,
                createdAt: serverTimestamp(),
            });
        });

        toast({ title: 'Order Placed!', description: `${buyingItem.name} processing.` });
        setBuyingItem(null);
    } catch (error: any) {
        toast({ title: 'Purchase Failed', description: error.message, variant: 'destructive' });
    } finally {
        setIsSubmittingOrder(false);
    }
  };

  const isLoading = itemsLoading || userLoading;

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="space-y-1">
            <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Skill Shop</h1>
            <p className="text-sm text-muted-foreground">Redeem your credits for rewards and items</p>
        </div>
        
        <div className="bg-primary/10 border border-primary/25 px-3.5 py-2 rounded-xl flex items-center gap-2 shrink-0">
            <Wallet className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground tabular-nums">₹{(appUser?.walletBalance || 0).toLocaleString()}</span>
        </div>
      </div>

      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-card border border-border p-1 rounded-xl h-11">
            <TabsTrigger value="browse" className="rounded-lg font-semibold text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ShoppingCart className="h-3.5 w-3.5 mr-2" /> Browse Items
            </TabsTrigger>
            <TabsTrigger value="orders" className="rounded-lg font-semibold text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Package className="h-3.5 w-3.5 mr-2" /> My Orders
            </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="pt-4">
            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-56 sm:h-64 w-full rounded-2xl" />)}
                </div>
            ) : items && items.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                    {items.map((item) => (
                        <Card key={item.id} className="flex flex-col overflow-hidden h-full border-border bg-card hover:border-primary/40 transition-colors rounded-2xl group">
                            <div className="relative aspect-[16/10] w-full bg-[#0A1220] overflow-hidden border-b border-border">
                                <Image src={item.imageUrl} alt={item.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-contain p-4 transition-transform duration-300 group-hover:scale-105" />
                            </div>
                            <CardHeader className="p-2.5 sm:p-4 pb-1 space-y-0.5">
                                <CardTitle className="text-xs sm:text-sm font-bold line-clamp-1 text-foreground">{item.name}</CardTitle>
                                <div className="text-sm sm:text-base font-bold text-primary tabular-nums">₹{item.price}</div>
                            </CardHeader>
                            <CardContent className="p-2.5 sm:p-4 pt-0.5 sm:pt-1 flex-grow">
                                <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-2 leading-snug sm:leading-relaxed">
                                    {item.description}
                                </p>
                            </CardContent>
                            <CardFooter className="p-2.5 sm:p-4 pt-0">
                                <Button variant="neon" className="w-full h-8 sm:h-9 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl" onClick={() => handleOpenPurchase(item)}>
                                    Buy Now
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 text-center px-6 flex flex-col items-center gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1220] border border-border mb-1">
                      <Package className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-base font-bold text-foreground">No items in stock</p>
                    <p className="text-sm text-muted-foreground">Check back soon for new rewards and gear.</p>
                </div>
            )}
        </TabsContent>

        <TabsContent value="orders" className="pt-4">
            {ordersLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {orders?.map((order) => (
                        <Card key={order.id} className="border-border bg-card rounded-2xl p-4 flex flex-col justify-between gap-3">
                            <div className="min-w-0 space-y-0.5">
                                <p className="font-bold text-sm truncate text-foreground">{order.itemName}</p>
                                <p className="text-sm text-primary font-bold tabular-nums">₹{order.itemPrice}</p>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-border">
                                <Badge variant={order.status === 'completed' ? 'success' : 'warning'} className="text-[11px] capitalize">
                                    {order.status}
                                </Badge>
                                <span className="text-xs text-muted-foreground font-mono">#{order.id.substring(0,6)}</span>
                            </div>
                        </Card>
                    ))}
                    {(!orders || orders.length === 0) && (
                        <div className="col-span-full py-20 text-center border border-dashed rounded-2xl border-border bg-card/50 px-6">
                            <p className="text-sm font-semibold text-foreground">No orders yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Your purchased items will appear here.</p>
                        </div>
                    )}
                </div>
            )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!buyingItem} onOpenChange={(open) => !open && setBuyingItem(null)}>
          <DialogContent className="w-[calc(100vw-2rem)] max-w-sm bg-[#121F30] border-border rounded-2xl p-6 shadow-2xl">
              <DialogHeader className="text-left">
                  <DialogTitle className="text-xl font-headline font-bold text-foreground">Confirm Order</DialogTitle>
                  <DialogDescription className="text-xs text-primary font-semibold mt-1">
                      {buyingItem?.name} · ₹{buyingItem?.price}
                  </DialogDescription>
              </DialogHeader>
              
              {buyingItem && (
                  <form onSubmit={handleSubmit(handleConfirmPurchase)} className="space-y-4 pt-2">
                      <div className="space-y-3">
                        {buyingItem.requiredDetails?.includes('playerId') && (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-foreground">In-Game ID / UID</Label>
                                <Input {...register('playerId')} required placeholder="Enter In-Game ID" />
                            </div>
                        )}
                        {buyingItem.requiredDetails?.includes('address') && (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-foreground">Delivery Address</Label>
                                <Textarea {...register('address')} required placeholder="Enter full delivery details" className="bg-[#0A1220] border-border text-sm rounded-xl min-h-[84px]" />
                            </div>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#0A1220] border border-border space-y-2">
                          <div className="flex justify-between items-center text-xs">
                              <span className="text-muted-foreground">Wallet Balance</span>
                              <span className="font-bold text-foreground tabular-nums">₹{(appUser?.walletBalance || 0).toLocaleString()}</span>
                          </div>
                          <div className="h-px bg-border w-full" />
                          <div className="flex justify-between items-center text-xs">
                              <span className="text-primary font-semibold">Order Total</span>
                              <span className="font-bold text-primary tabular-nums">₹{buyingItem.price}</span>
                          </div>
                      </div>

                      <Button type="submit" variant="neon" className="w-full h-11 rounded-xl font-bold text-sm" disabled={isSubmittingOrder}>
                          {isSubmittingOrder ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : 'Confirm Purchase'}
                      </Button>
                  </form>
              )}
          </DialogContent>
      </Dialog>
    </div>
  );
}
