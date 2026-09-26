'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, updateDoc, doc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, Pencil, Trash2, Clock, X, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ShopItem, ShopItemDetailField } from '@/lib/types';
import Image from 'next/image';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';

const shopItemSchema = z.object({
  name: z.string().min(3, 'Name is too short.'),
  description: z.string().min(5, 'Description is too short.'),
  price: z.coerce.number().min(1, 'Price must be at least ₹1.'),
  deliveryTime: z.string().min(1, 'Delivery time info is required.'),
  isActive: z.boolean().default(true),
  requiredDetails: z.array(z.string()).default([]),
});

type ShopItemFormValues = z.infer<typeof shopItemSchema>;

const DETAIL_FIELDS: { id: ShopItemDetailField; label: string }[] = [
    { id: 'playerId', label: 'Player ID' },
    { id: 'server', label: 'Game Server' },
    { id: 'address', label: 'Full Address' },
    { id: 'notes', label: 'Extra Notes' },
];

export default function AdminShopPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopRef = useMemoFirebase(() => collection(firestore, 'shopItems'), [firestore]);
  const shopQuery = useMemoFirebase(() => query(shopRef, orderBy('createdAt', 'desc')), [shopRef]);
  const { data: items, isLoading } = useCollection<ShopItem>(shopQuery);

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<ShopItemFormValues>({
    resolver: zodResolver(shopItemSchema),
  });

  const watchedRequiredDetails = watch('requiredDetails') || [];

  const handleOpenDialog = (item: ShopItem | null = null) => {
    setSelectedItem(item);
    if (item) {
        reset({ 
            name: item.name, 
            description: item.description, 
            price: item.price, 
            deliveryTime: item.deliveryTime || '',
            isActive: item.isActive,
            requiredDetails: item.requiredDetails || [],
        });
        setPreview(item.imageUrl);
    } else {
        reset({ name: '', description: '', price: 0, deliveryTime: 'Instant', isActive: true, requiredDetails: [] });
        setPreview(null);
    }
    setImageFile(null);
    setIsDialogOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        setImageFile(file);
        setPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: ShopItemFormValues) => {
    if (!preview && !imageFile) {
        toast({ title: 'Error', description: 'Image is required.', variant: 'destructive' });
        return;
    }

    setIsSubmitting(true);
    try {
        let finalImageUrl = editingItem?.imageUrl || '';

        if (imageFile) {
            const formData = new FormData();
            formData.append('file', imageFile);
            const res = await fetch('/api/upload-media', { method: 'POST', body: formData });
            if (!res.ok) throw new Error("Upload failed");
            const { secure_url } = await res.json();
            finalImageUrl = secure_url;
        }

        if (editingItem) {
            await updateDoc(doc(firestore, 'shopItems', editingItem.id), {
                ...data,
                imageUrl: finalImageUrl,
            });
            toast({ title: 'Success', description: 'Item updated.' });
        } else {
            await addDoc(collection(firestore, 'shopItems'), {
                ...data,
                imageUrl: finalImageUrl,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Success', description: 'New item added to shop.' });
        }
        setIsDialogOpen(false);
    } catch (e: any) {
        toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This item will be removed from the shop.")) return;
    try {
        await deleteDoc(doc(firestore, 'shopItems', id));
        toast({ title: 'Deleted', description: 'Item removed.' });
    } catch (e) {
        toast({ title: 'Error', description: 'Failed to delete.', variant: 'destructive' });
    }
  };

  const toggleDetailField = (fieldId: string) => {
      const current = [...watchedRequiredDetails];
      if (current.includes(fieldId)) {
          setValue('requiredDetails', current.filter(id => id !== fieldId));
      } else {
          setValue('requiredDetails', [...current, fieldId]);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
            <h1 className="text-3xl font-headline font-bold">Manage Shop</h1>
            <p className="text-muted-foreground text-sm">Add and edit products available for purchase.</p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" /> Add Item
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {items?.map(item => (
                <Card key={item.id} className={!item.isActive ? 'opacity-60' : ''}>
                    <div className="relative h-40 w-full bg-muted/20">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover p-2 rounded-xl" />
                    </div>
                    <CardHeader className="p-4">
                        <div className="flex justify-between items-start gap-2">
                            <CardTitle className="text-base font-bold truncate">{item.name}</CardTitle>
                            <Badge variant={item.isActive ? 'default' : 'outline'}>{item.isActive ? 'Active' : 'Inactive'}</Badge>
                        </div>
                        <CardDescription className="text-xs line-clamp-2 h-8">{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-4 pb-2 space-y-2">
                        <p className="text-xl font-bold">₹{item.price}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>Delivery: {item.deliveryTime || 'N/A'}</span>
                        </div>
                        {item.requiredDetails && item.requiredDetails.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {item.requiredDetails.map(d => (
                                    <Badge key={d} variant="outline" className="text-[8px] uppercase tracking-tighter py-0 px-1">{d}</Badge>
                                ))}
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="p-4 pt-0 gap-2">
                        <Button variant="outline" size="sm" className="flex-grow" onClick={() => handleOpenDialog(item)}>
                            <Pencil className="h-3 w-3 mr-2" /> Edit
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            ))}
            {items?.length === 0 && <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl text-muted-foreground">No items in the shop yet.</div>}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                <DialogDescription>Fill in the details for the shop product.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label>Item Name</Label>
                    <Input {...register('name')} placeholder="e.g. 100 Diamonds" />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea {...register('description')} placeholder="What does the user get?" />
                    {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Price (₹)</Label>
                        <Input type="number" {...register('price')} />
                        {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Delivery Time</Label>
                        <Input {...register('deliveryTime')} placeholder="e.g. Instant, 24 Hours" />
                        {errors.deliveryTime && <p className="text-xs text-destructive">{errors.deliveryTime.message}</p>}
                    </div>
                </div>

                <div className="space-y-3 p-3 border rounded-lg bg-muted/20">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Required Details from User</Label>
                    <div className="grid grid-cols-2 gap-3">
                        {DETAIL_FIELDS.map((field) => (
                            <div key={field.id} className="flex items-center space-x-2">
                                <Checkbox 
                                    id={`field-${field.id}`} 
                                    checked={watchedRequiredDetails.includes(field.id)}
                                    onCheckedChange={() => toggleDetailField(field.id)}
                                />
                                <Label htmlFor={`field-${field.id}`} className="text-sm font-normal cursor-pointer">{field.label}</Label>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center gap-2 h-10">
                        <Switch checked={register('isActive').value} onCheckedChange={(val) => setValue('isActive', val)} />
                        <Label>Is Active</Label>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Item Image</Label>
                    <Input type="file" accept="image/*" onChange={handleFileChange} />
                    {preview && (
                        <div className="mt-2 relative h-32 w-full rounded-lg border overflow-hidden bg-muted/10">
                            <Image src={preview} alt="Preview" fill className="object-contain p-2" />
                        </div>
                    )}
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {editingItem ? 'Update Item' : 'Create Item'}
                </Button>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}