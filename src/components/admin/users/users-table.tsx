'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, setDoc, deleteDoc, runTransaction } from "firebase/firestore";
import { AppUser, Admin, AdminRole } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/use-admin";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Wallet, Pencil } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function WalletEditDialog({ user }: { user: AppUser }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [amount, setAmount] = useState(user.walletBalance?.toString() || '0');

    const handleUpdate = async () => {
        const newBalance = parseFloat(amount);
        if (isNaN(newBalance)) {
            toast({ title: 'Error', description: 'Invalid amount.', variant: 'destructive' });
            return;
        }

        setIsUpdating(true);
        try {
            await runTransaction(firestore, async (transaction) => {
                const userRef = doc(firestore, 'users', user.uid);
                transaction.update(userRef, { walletBalance: newBalance });
            });
            toast({ title: 'Success', description: `Wallet balance for ${user.name} updated to ₹${newBalance}.` });
            setOpen(false);
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update balance.', variant: 'destructive' });
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-[10px] font-black uppercase tracking-tighter border-primary/20 hover:border-primary/50">
                    <Wallet className="h-3 w-3 text-primary" />
                    Wallet
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="font-headline">Update Warrior Wallet</DialogTitle>
                    <DialogDescription className="text-xs">Manually override the wallet balance for {user.name}.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="balance" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current Balance: ₹{(user.walletBalance || 0).toLocaleString()}</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-primary">₹</span>
                            <Input 
                                id="balance" 
                                type="number" 
                                value={amount} 
                                onChange={(e) => setAmount(e.target.value)} 
                                className="pl-7 h-12 bg-white/5 border-white/10 rounded-xl font-bold text-lg"
                            />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleUpdate} disabled={isUpdating} className="w-full h-12 rounded-xl font-bold">
                        {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Pencil className="mr-2 h-4 w-4" />}
                        Apply Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UsersTable() {
    const { firestore, user: currentUser } = useFirebase();
    const { toast } = useToast();
    const { isOwner } = useAdmin();
    const [searchQuery, setSearchQuery] = useState("");

    const usersRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
    const { data: users, isLoading: usersLoading } = useCollection<AppUser>(usersRef);
    
    const adminsRef = useMemoFirebase(() => collection(firestore, 'admins'), [firestore]);
    const { data: admins, isLoading: adminsLoading } = useCollection<Admin>(adminsRef);

    const adminMap = useMemoFirebase(() => {
        if (!admins) return new Map<string, AdminRole>();
        return new Map(admins.map(a => [a.uid, a.role]));
    }, [admins]);

    const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        if (names.length > 1) {
            return `${names[0][0]}${names[names.length - 1][0]}`;
        }
        return names[0].substring(0, 2);
    };

    const updateRole = async (user: AppUser, role: AdminRole | 'user') => {
        const adminDocRef = doc(firestore, 'admins', user.uid);
        try {
            if (role === 'user') {
                await deleteDoc(adminDocRef);
                toast({ title: 'Success', description: `${user.name} is now a regular user.` });
            } else {
                await setDoc(adminDocRef, { uid: user.uid, email: user.email, role: role }, { merge: true });
                toast({ title: 'Success', description: `${user.name} promoted to ${role.replace('_', ' ')}.` });
            }
        } catch (error) {
            toast({ title: 'Error', description: 'Could not update role.', variant: 'destructive' });
        }
    };

    const filteredUsers = users?.filter(u => {
        const query = searchQuery.toLowerCase();
        return (
            u.name.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query) ||
            u.displayId?.toLowerCase().includes(query) ||
            u.phone?.toLowerCase().includes(query) ||
            u.uid.toLowerCase().includes(query)
        );
    });

    const isLoading = usersLoading || adminsLoading;

    if (!isOwner) {
        return <div className="p-8 text-center text-muted-foreground">Access Denied. Only Owners can manage users.</div>
    }

    if (isLoading) {
        return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    }

    return (
        <div className="space-y-4">
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search by ID, Name, or Email..." 
                    className="pl-9 h-11 bg-card/50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Warrior Identity</TableHead>
                                <TableHead>Unique ID</TableHead>
                                <TableHead>Balance</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers?.map((user) => {
                                const currentRole = adminMap.get(user.uid) || 'user';
                                return (
                                    <TableRow key={user.uid}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage src={user.photoURL} alt={user.name} />
                                                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="font-bold">{user.name}</span>
                                                    <span className="text-[10px] text-muted-foreground font-mono">{user.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-mono text-[10px] border-primary/20 text-primary">
                                                {user.displayId || 'N/A'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs font-black text-primary">₹{(user.walletBalance || 0).toLocaleString()}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={currentRole === 'user' ? 'secondary' : 'default'} className="capitalize text-[10px]">
                                                {currentRole.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <WalletEditDialog user={user} />
                                                <Select 
                                                    value={currentRole} 
                                                    onValueChange={(val) => updateRole(user, val as any)}
                                                    disabled={currentUser?.uid === user.uid}
                                                >
                                                    <SelectTrigger className="w-[120px] h-8 text-[10px]">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="user">User</SelectItem>
                                                        <SelectItem value="semi_admin">Semi Admin</SelectItem>
                                                        <SelectItem value="owner">Owner</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {filteredUsers?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                                        No warriors found matching "{searchQuery}"
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

const Card = ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div className="rounded-xl border bg-card/30 backdrop-blur-md text-card-foreground shadow-sm overflow-hidden" {...props}>{children}</div>
const CardContent = ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div className="p-0" {...props}>{children}</div>