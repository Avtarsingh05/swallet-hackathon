
'use client';

import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, doc, setDoc, deleteDoc, serverTimestamp, getDocs, where } from "firebase/firestore";
import type { Admin, AppUser } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Crown, Loader2, Search, ExternalLink, ShieldCheck, Mail, Smartphone, Layers } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const dynamic = 'force-dynamic';

export default function TenantManagementPage() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [searchQuery, setSearchQuery] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // Form State
    const [newAdmin, setNewAdmin] = useState({
        uid: '',
        email: '',
        role: 'semi_admin' as const,
        tenantId: ''
    });

    const adminsRef = useMemoFirebase(() => collection(firestore, 'admins'), [firestore]);
    const { data: admins, isLoading } = useCollection<Admin>(adminsRef);

    const usersRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
    const { data: users } = useCollection<AppUser>(usersRef);
    const userMap = new Map(users?.map(u => [u.uid, u]));

    const filteredAdmins = admins?.filter(a => 
        a.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.tenantId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.uid.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreateAdmin = async () => {
        if (!newAdmin.uid || !newAdmin.email || !newAdmin.tenantId) {
            toast({ title: "Incomplete Data", description: "All fields are mandatory for deployment.", variant: "destructive" });
            return;
        }

        setIsProcessing(true);
        try {
            await setDoc(doc(firestore, 'admins', newAdmin.uid), {
                ...newAdmin,
                createdAt: serverTimestamp(),
            });
            toast({ title: "Admin Deployed", description: `Tenant ${newAdmin.tenantId} is now managed by ${newAdmin.email}` });
            setIsDialogOpen(false);
            setNewAdmin({ uid: '', email: '', role: 'semi_admin', tenantId: '' });
        } catch (e) {
            toast({ title: "Uplink Failed", description: "Unauthorized access or system error.", variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDeleteAdmin = async (uid: string) => {
        if (!confirm('Abort Admin privileges? The tenant data will remain but access will be revoked.')) return;
        try {
            await deleteDoc(doc(firestore, 'admins', uid));
            toast({ title: "Access Revoked", description: "Admin account terminated." });
        } catch (e) {
            toast({ title: "Error", description: "Failed to purge admin record.", variant: "destructive" });
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-headline font-black uppercase italic tracking-tight text-primary flex items-center gap-3">
                        <Layers className="h-8 w-8" /> Tenant Control
                    </h1>
                    <p className="text-muted-foreground text-sm font-medium">Manage Arena Commanders and isolated tenant nodes.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-xl h-12 px-8 font-black uppercase tracking-widest shadow-xl shadow-primary/20">
                            <Plus className="h-5 w-5 mr-2" /> New Commander
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md bg-background/95 backdrop-blur-3xl border-white/10 rounded-[2rem] p-8 shadow-2xl">
                        <DialogHeader>
                            <DialogTitle className="font-headline text-2xl uppercase italic text-white">Deploy Admin</DialogTitle>
                            <DialogDescription className="text-xs">Assign a warrior to manage a specific isolated tenant.</DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-5 pt-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">User UID (Get from Users Page)</Label>
                                <Input 
                                    placeholder="e.g. hZ3...8k2" 
                                    className="h-12 bg-white/5 border-white/10 rounded-xl text-white"
                                    value={newAdmin.uid}
                                    onChange={e => setNewAdmin({...newAdmin, uid: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin Email</Label>
                                <Input 
                                    type="email"
                                    placeholder="admin@skillera.in" 
                                    className="h-12 bg-white/5 border-white/10 rounded-xl text-white"
                                    value={newAdmin.email}
                                    onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Unique Tenant ID</Label>
                                <Input 
                                    placeholder="e.g. DEL-NORTH-1" 
                                    className="h-12 bg-white/5 border-white/10 rounded-xl font-mono text-xs text-white"
                                    value={newAdmin.tenantId}
                                    onChange={e => setNewAdmin({...newAdmin, tenantId: e.target.value.toUpperCase()})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Command Role</Label>
                                <Select value={newAdmin.role} onValueChange={(val: any) => setNewAdmin({...newAdmin, role: val})}>
                                    <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="owner">Full Owner</SelectItem>
                                        <SelectItem value="semi_admin">Semi Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="pt-6">
                            <Button className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleCreateAdmin} disabled={isProcessing}>
                                {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : 'Authorize Deployment'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40" />
                <Input 
                    placeholder="Search Tenant ID or Email..." 
                    className="pl-10 h-12 bg-card/40 border-white/5 rounded-2xl focus:ring-primary/20 text-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-white/[0.02]">
                                <TableRow className="border-white/5 h-16 hover:bg-transparent">
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest pl-8">Commander</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Isolated Tenant ID</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Clearance</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-8">Operations</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [...Array(3)].map((_, i) => (
                                        <TableRow key={i} className="h-20 border-white/5">
                                            <TableCell colSpan={4} className="px-8"><Loader2 className="animate-spin h-4 w-4 text-primary" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredAdmins?.map((admin) => (
                                    <TableRow key={admin.uid} className="border-white/5 hover:bg-white/[0.03] transition-colors h-24 group">
                                        <TableCell className="pl-8">
                                            <div className="flex flex-col">
                                                <span className="font-black text-sm text-white uppercase italic">{userMap.get(admin.uid)?.name || 'Unknown'}</span>
                                                <span className="text-[9px] font-bold text-muted-foreground opacity-60 flex items-center gap-1">
                                                    <Mail className="h-2.5 w-2.5" /> {admin.email}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-mono text-[10px] border-primary/20 text-primary bg-primary/5 px-2 py-1">
                                                {admin.tenantId || 'GLOBAL'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="text-[9px] font-black uppercase px-2.5 h-6 rounded-lg border-none shadow-inner">
                                                {admin.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right pr-8 space-x-2">
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-9 w-9 rounded-xl text-destructive/40 hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => handleDeleteAdmin(admin.uid)}
                                                disabled={['hpQ4NG08rmXhHA0ToSiZvy6z91v1', '28cvXGsv0Qgc1saufbFXIYsnv8y1'].includes(admin.uid)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
