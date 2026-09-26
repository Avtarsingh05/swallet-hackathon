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
    <div className="space-y-4 max-w-5xl md:max-w-full mx-auto px-1.5 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center px-2 pt-4">
        <div className="space-y-0.5">
            <h1 className="text-2xl font-headline font-black uppercase italic tracking-tight text-white">Skill Shop</h1>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-60">Trading Post</p>
        </div>
        
        <div className="bg-primary/10 backdrop-blur-xl border border-primary/20 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg">
            <Wallet className="h-3.5 w-3.5 text-primary" />
            <span className="text-sm font-black text-primary italic">₹{(appUser?.walletBalance || 0).toLocaleString()}</span>
        </div>
      </div>

      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-white/5 border border-white/10 p-1 rounded-2xl h-12 mx-2">
            <TabsTrigger value="browse" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ShoppingCart className="h-3.5 w-3.5 mr-2" /> Browse Items
            </TabsTrigger>
            <TabsTrigger value="orders" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Package className="h-3.5 w-3.5 mr-2" /> Order Log
            </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="pt-4">
            {isLoading ? (
                <div className="grid grid-cols-2 gap-3 px-2">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[16/10] w-full rounded-2xl bg-white/5" />)}
                </div>
            ) : items && items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 px-2">
                    {items.map((item) => (
                        <Card key={item.id} className="flex flex-col overflow-hidden h-full border-white/5 bg-card/40 backdrop-blur-xl group transition-all duration-500 hover:border-primary/30 rounded-2xl shadow-xl">
                            <div className="relative aspect-[16/10] w-full bg-black/40 overflow-hidden border-b border-white/5">
                                <Image src={item.imageUrl} alt={item.name} fill className="object-contain p-3 transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-40" />
                            </div>
                            <CardHeader className="p-3 pb-1 space-y-0.5">
                                <CardTitle className="text-xs font-black uppercase truncate group-hover:text-primary transition-colors tracking-tight text-white/90">{item.name}</CardTitle>
                                <div className="text-sm font-black text-primary italic drop-shadow-sm">₹{item.price}</div>
                            </CardHeader>
                            <CardContent className="p-3 pt-1 flex-grow">
                                <p className="text-[9px] text-muted-foreground line-clamp-2 leading-relaxed italic opacity-60">
                                    {item.description}
                                </p>
                            </CardContent>
                            <CardFooter className="p-3 pt-0">
                                <Button className="w-full h-9 text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg transition-all active:scale-95" onClick={() => handleOpenPurchase(item)}>
                                    Buy Now
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="mx-2 py-32 rounded-[2.5rem] border-2 border-dashed border-white/10 bg-card/20 text-center px-8">
                    <Package className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
                    <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">Inventory Depleted</p>
                    <p className="text-[10px] text-muted-foreground/40 uppercase font-bold mt-2">Check back soon for restock</p>
                </div>
            )}
        </TabsContent>

        <TabsContent value="orders" className="pt-4">
            {ordersLoading ? (
                <div className="grid grid-cols-2 gap-3 px-2">
                    {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl bg-white/5" />)}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3 px-2">
                    {orders?.map((order) => (
                        <Card key={order.id} className="border-white/5 bg-card/40 backdrop-blur-xl rounded-2xl p-3 flex flex-col justify-between shadow-lg">
                            <div className="min-w-0 space-y-1">
                                <p className="font-black text-[10px] uppercase truncate text-white/90">{order.itemName}</p>
                                <p className="text-xs text-primary font-black italic">₹{order.itemPrice}</p>
                            </div>
                            <div className="flex justify-between items-end mt-3">
                                <Badge variant={order.status === 'completed' ? 'default' : 'secondary'} className="text-[8px] font-black uppercase h-5 px-2 rounded-lg border-none shadow-inner">
                                    {order.status}
                                </Badge>
                                <span className="text-[8px] font-bold text-muted-foreground/40 uppercase">Log: {order.id.substring(0,6)}</span>
                            </div>
                        </Card>
                    ))}
                    {(!orders || orders.length === 0) && (
                        <div className="col-span-2 py-32 text-center border-2 border-dashed rounded-[2.5rem] border-white/10 bg-card/20 px-8">
                            <p className="text-xs font-black text-muted-foreground/40 uppercase tracking-widest italic">No Purchase History</p>
                        </div>
                    )}
                </div>
            )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!buyingItem} onOpenChange={(open) => !open && setBuyingItem(null)}>
          <DialogContent className="max-w-[95vw] sm:max-w-xs bg-background/95 backdrop-blur-3xl border-white/10 rounded-[2rem] p-6 shadow-2xl">
              <DialogHeader className="text-center">
                  <DialogTitle className="text-xl font-headline font-black uppercase italic tracking-tight text-white">Secure Order</DialogTitle>
                  <DialogDescription className="text-[10px] uppercase font-bold tracking-widest text-primary mt-1">
                      {buyingItem?.name} | Total: ₹{buyingItem?.price}
                  </DialogDescription>
              </DialogHeader>
              
              {buyingItem && (
                  <form onSubmit={handleSubmit(handleConfirmPurchase)} className="space-y-5 pt-4">
                      <div className="space-y-4">
                        {buyingItem.requiredDetails?.includes('playerId') && (
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Warrior ID / UID</Label>
                                <Input {...register('playerId')} required placeholder="Enter In-Game ID" className="h-12 bg-white/5 border-white/10 text-sm font-bold rounded-xl focus:bg-white/10" />
                            </div>
                        )}
                        {buyingItem.requiredDetails?.includes('address') && (
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Delivery Uplink (Address)</Label>
                                <Textarea {...register('address')} required placeholder="Enter full details for delivery" className="bg-white/5 border-white/10 text-sm rounded-xl focus:bg-white/10 min-h-[80px] italic" />
                            </div>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 space-y-2">
                          <div className="flex justify-between items-center">
                              <span className="text-[9px] font-black text-muted-foreground uppercase">Available Wallet</span>
                              <span className="text-xs font-black text-white">₹{(appUser?.walletBalance || 0).toLocaleString()}</span>
                          </div>
                          <div className="h-px bg-white/5 w-full" />
                          <div className="flex justify-between items-center">
                              <span className="text-[9px] font-black text-primary uppercase">Order Cost</span>
                              <span className="text-xs font-black text-primary">₹{buyingItem.price}</span>
                          </div>
                      </div>

                      <Button type="submit" className="w-full h-14 rounded-2xl font-black uppercase text-sm tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95" disabled={isSubmittingOrder}>
                          {isSubmittingOrder ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : 'Authorize Purchase'}
                      </Button>
                  </form>
              )}
          </DialogContent>
      </Dialog>
    </div>
  );
}
