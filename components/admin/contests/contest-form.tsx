
'use client';
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addDoc, collection, doc, updateDoc, query, where, getDocs } from "firebase/firestore";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2, Hash, Plus, Trash2, ShieldAlert, ImageIcon, Library, CheckCircle2, ListChecks, ShieldCheck, ChevronRight, Target } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Contest, StockRule } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Timestamp } from "firebase/firestore";
import { useState } from "react";
import Image from "next/image";
import { PosterLibrarySelector } from "./poster-library-selector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useAdmin } from "@/hooks/use-admin";

const contestSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    type: z.enum(['BGMI', 'Free Fire', 'COD', 'COC', 'Hackathon']),
    matchType: z.enum(['normal', 'premium']),
    entryFee: z.coerce.number().min(0, "Entry fee cannot be negative"),
    prize: z.coerce.number().min(0, "Total prize cannot be negative"),
    perKillPrize: z.coerce.number().min(0, "Per kill prize cannot be negative").optional(),
    totalSlots: z.coerce.number().int().min(1, "There must be at least 1 slot"),
    startTime: z.date(),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format. Use HH:mm."),
    status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled', 'live']),
    description: z.string().min(10, "Description must be at least 10 characters"),
    roomId: z.string().optional(),
    roomPassword: z.string().optional(),
    youtubeUrl: z.string().url().optional().or(z.literal('')),
    rules: z.array(z.string()).optional(),
});

type ContestFormValues = z.infer<typeof contestSchema>;

interface ContestFormProps {
    contest?: Contest;
    onFinished?: () => void;
}

function generateMatchId() {
    return `MT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export function ContestForm({ contest, onFinished }: ContestFormProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const { tenantId } = useAdmin();
    const [isProcessing, setIsProcessing] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(contest?.image || null);
    const [imageError, setImageError] = useState<string | null>(null);
    const [imageSource, setImageSource] = useState<'upload' | 'library'>(contest?.image ? 'upload' : 'library');
    const [isStockRulesOpen, setIsStockRulesOpen] = useState(false);

    const stockRulesRef = useMemoFirebase(() => collection(firestore, 'stockRules'), [firestore]);
    const { data: stockRules } = useCollection<StockRule>(stockRulesRef);

    const isValidPreviewUrl = (url: string | null): boolean => {
        return !!url && (url.startsWith('http') || url.startsWith('blob:'));
    };

    const { register, handleSubmit, control, formState: { errors, isSubmitting }, watch, setValue } = useForm<ContestFormValues>({
        resolver: zodResolver(contestSchema),
        defaultValues: contest ? {
            ...contest,
            startTime: contest.startTime.toDate(),
            time: format(contest.startTime.toDate(), 'HH:mm'),
            matchType: contest.matchType || 'normal',
            roomId: contest.roomId || '',
            roomPassword: contest.roomPassword || '',
            youtubeUrl: contest.youtubeUrl || '',
            rules: contest.rules || [],
            perKillPrize: contest.perKillPrize || 0,
        } : {
            status: 'upcoming',
            matchType: 'normal',
            slotsFilled: 0,
            time: '12:00',
            roomId: '',
            roomPassword: '',
            youtubeUrl: '',
            rules: [],
            prize: 0,
            perKillPrize: 0,
        },
    });

    const { fields: ruleFields, append: appendRule, remove: removeRule } = useFieldArray({
        control,
        name: "rules" as any,
    });
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setImageError(null);
        }
    };

    const handleLibrarySelect = (url: string) => {
        setImagePreview(url);
        setImageFile(null);
        setImageError(null);
    };

    const handleImportStockRules = (selectedRules: string[]) => {
        selectedRules.forEach(rule => {
            if (!watch('rules')?.includes(rule)) {
                appendRule(rule);
            }
        });
        setIsStockRulesOpen(false);
        toast({ title: 'Rules Imported', description: `${selectedRules.length} protocols added to battle plan.` });
    };

    const onSubmit = async (data: ContestFormValues) => {
        let imageUrl = imagePreview;

        if (!isValidPreviewUrl(imageUrl) && !imageFile) {
            setImageError('A cover image is required.');
            return;
        }

        setIsProcessing(true);

        try {
            if (imageSource === 'upload' && imageFile) {
                const formData = new FormData();
                formData.append('file', imageFile);
                const response = await fetch('/api/upload-media', { method: 'POST', body: formData });
                if (!response.ok) throw new Error('Image upload failed');
                const uploadResult = await response.json();
                imageUrl = uploadResult.secure_url;
            }
            
            const [hours, minutes] = data.time.split(':').map(Number);
            const combinedStartTime = new Date(data.startTime);
            combinedStartTime.setHours(hours, minutes, 0, 0);

            const contestData: any = {
                ...data,
                displayId: contest?.displayId || generateMatchId(),
                image: imageUrl,
                startTime: Timestamp.fromDate(combinedStartTime),
                slotsFilled: contest?.slotsFilled || 0,
                tenantId: contest?.tenantId || tenantId, // Multi-tenancy
            };
            delete contestData.time;

            if (contest) {
                const contestRef = doc(firestore, 'contests', contest.id);
                await updateDoc(contestRef, contestData);
                toast({ title: "Success", description: "Contest updated successfully." });
            } else {
                await addDoc(collection(firestore, 'contests'), contestData);
                toast({ title: "Success", description: "Contest created successfully." });
            }
            
            onFinished?.();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({ title: "Error", description: `Failed to save contest. ${errorMessage}`, variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    };
    
    const totalLoading = isSubmitting || isProcessing;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Contest Name</Label>
                    <Input id="name" {...register('name')} placeholder="e.g. Squad Night Battle" />
                    {errors.name && <p className="text-xs text-destructive font-bold">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label className="flex items-center gap-1.5"><Hash className="h-3 w-3" /> Match ID Reference</Label>
                    <Input disabled value={contest?.displayId || 'Generating on save...'} className="bg-muted/50 font-mono text-xs h-10 border-white/5" />
                </div>
                
                <div className="space-y-2 col-span-full border rounded-2xl p-5 bg-white/[0.02] border-white/5">
                    <Label className="flex items-center gap-2 text-primary mb-4 font-black uppercase tracking-widest text-[10px]">
                        <ImageIcon className="h-4 w-4" /> Match Thumbnail / Poster
                    </Label>
                    <Tabs value={imageSource} onValueChange={(v) => setImageSource(v as any)} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4 bg-black/40 h-11 p-1 rounded-xl">
                            <TabsTrigger value="upload" className="text-[10px] font-black uppercase tracking-widest rounded-lg data-[state=active]:bg-white/10"><Plus className="h-3 w-3 mr-1.5" /> Upload New</TabsTrigger>
                            <TabsTrigger value="library" className="text-[10px] font-black uppercase tracking-widest rounded-lg data-[state=active]:bg-white/10"><Library className="h-3 w-3 mr-1.5" /> Stock Library</TabsTrigger>
                        </TabsList>
                        <TabsContent value="upload" className="space-y-4">
                            <Input id="image" type="file" accept="image/*" onChange={handleImageChange} className="bg-background/50 h-12 rounded-xl border-white/10" />
                        </TabsContent>
                        <TabsContent value="library">
                            <PosterLibrarySelector currentUrl={imagePreview || undefined} onSelect={handleLibrarySelect} />
                        </TabsContent>
                    </Tabs>
                    {isValidPreviewUrl(imagePreview) && (
                        <div className="mt-4 relative w-full h-48 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl animate-in fade-in zoom-in duration-500 group">
                            <Image src={imagePreview!} alt="Contest preview" fill className="object-cover transition-transform group-hover:scale-105 duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-primary/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary/30">
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-white shadow-sm">Arena Poster Selected</span>
                            </div>
                        </div>
                    )}
                    {imageError && <p className="text-xs font-black text-destructive mt-3 uppercase tracking-tight ml-1">{imageError}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="type">Contest Type</Label>
                    <Controller
                        name="type"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger className="h-11 rounded-xl bg-white/5 border-white/10"><SelectValue placeholder="Select type" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="BGMI">BGMI</SelectItem>
                                    <SelectItem value="Free Fire">Free Fire</SelectItem>
                                    <SelectItem value="COD">COD</SelectItem>
                                    <SelectItem value="COC">COC</SelectItem>
                                    <SelectItem value="Hackathon">Hackathon</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.type && <p className="text-xs text-destructive font-bold">{errors.type.message}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="matchType">Match Tier</Label>
                    <Controller
                        name="matchType"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger className="h-11 rounded-xl bg-white/5 border-white/10"><SelectValue placeholder="Select tier" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="normal">Normal Arena</SelectItem>
                                    <SelectItem value="premium">Premium Arena</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.matchType && <p className="text-xs text-destructive font-bold">{errors.matchType.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="entryFee">Entry Fee (₹)</Label>
                    <Input id="entryFee" type="number" {...register('entryFee')} className="h-11 rounded-xl bg-white/5 border-white/10" />
                    {errors.entryFee && <p className="text-xs text-destructive font-bold">{errors.entryFee.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="perKillPrize" className="flex items-center gap-1.5"><Target className="h-3 w-3 text-primary" /> Per Kill Prize (₹)</Label>
                    <Input id="perKillPrize" type="number" {...register('perKillPrize')} className="h-11 rounded-xl bg-white/5 border-white/10 font-bold text-primary" />
                    {errors.perKillPrize && <p className="text-xs text-destructive font-bold">{errors.perKillPrize.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="prize">Total Prize Pool (₹)</Label>
                    <Input id="prize" type="number" {...register('prize')} className="h-11 rounded-xl bg-white/5 border-white/10" />
                    {errors.prize && <p className="text-xs text-destructive font-bold">{errors.prize.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="totalSlots">Total Player Slots</Label>
                    <Input id="totalSlots" type="number" {...register('totalSlots')} className="h-11 rounded-xl bg-white/5 border-white/10" />
                    {errors.totalSlots && <p className="text-xs text-destructive font-bold">{errors.totalSlots.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                        <Label htmlFor="startTime">Start Date</Label>
                        <Controller
                            name="startTime"
                            control={control}
                            render={({ field }) => (
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("w-full h-11 justify-start text-left font-normal rounded-xl bg-white/5 border-white/10", !field.value && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                                            {field.value ? format(field.value, "MMM d, yyyy") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 rounded-2xl overflow-hidden shadow-2xl border-white/10"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent>
                                </Popover>
                            )}
                        />
                        {errors.startTime && <p className="text-xs text-destructive font-bold">{errors.startTime.message}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="time">Start Time</Label>
                        <Input id="time" type="time" {...register('time')} className="h-11 rounded-xl bg-white/5 border-white/10" />
                        {errors.time && <p className="text-xs text-destructive font-bold">{errors.time.message}</p>}
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="status">Arena Status</Label>
                    <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger className="h-11 rounded-xl bg-white/5 border-white/10"><SelectValue placeholder="Select status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="upcoming">Upcoming</SelectItem>
                                    <SelectItem value="ongoing">Ongoing</SelectItem>
                                    <SelectItem value="live">Live Now</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.status && <p className="text-xs text-destructive font-bold">{errors.status.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="youtubeUrl">YouTube Live Link</Label>
                    <Input id="youtubeUrl" {...register('youtubeUrl')} placeholder="https://youtube.com/live/..." className="h-11 rounded-xl bg-white/5 border-white/10" />
                    {errors.youtubeUrl && <p className="text-xs text-destructive font-bold">{errors.youtubeUrl.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="roomId">Room ID / Intel</Label>
                    <Input id="roomId" {...register('roomId')} placeholder="Shared with players automatically" className="h-11 rounded-xl bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="roomPassword">Room Password</Label>
                    <Input id="roomPassword" {...register('roomPassword')} placeholder="Secure access code" className="h-11 rounded-xl bg-white/5 border-white/10" />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Arena Intelligence (Short Bio)</Label>
                <Input id="description" {...register('description')} placeholder="Quick summary for the contest card" className="h-11 rounded-xl bg-white/5 border-white/10" />
                {errors.description && <p className="text-xs text-destructive font-bold">{errors.description.message}</p>}
            </div>

            <div className="space-y-4 p-5 border rounded-[2rem] bg-white/[0.02] border-white/5">
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="flex items-center gap-2 font-black uppercase tracking-widest text-[10px] text-primary">
                            <ShieldAlert className="h-3.5 w-3.5" /> Battle Protocols
                        </Label>
                        <p className="text-[9px] text-muted-foreground/60 uppercase font-bold tracking-tighter">Specific rules for this match</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Dialog open={isStockRulesOpen} onOpenChange={setIsStockRulesOpen}>
                            <DialogTrigger asChild>
                                <Button type="button" variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest rounded-full border-primary/20 text-primary hover:bg-primary/5 hover:border-primary/40 transition-all">
                                    <ListChecks className="h-3 w-3 mr-1.5" /> Import Stock
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md bg-background/95 backdrop-blur-2xl border-white/10 rounded-3xl p-6">
                                <DialogHeader>
                                    <div className="bg-primary/10 p-3 rounded-2xl w-fit mb-2 border border-primary/20">
                                        <ShieldCheck className="h-6 w-6 text-primary" />
                                    </div>
                                    <DialogTitle className="font-headline text-lg">Protocol Library</DialogTitle>
                                    <DialogDescription className="text-xs">Select standardized rules to deploy into this arena.</DialogDescription>
                                </DialogHeader>
                                <StockRuleSelector rules={stockRules || []} onImport={handleImportStockRules} />
                            </DialogContent>
                        </Dialog>
                        <Button type="button" variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest rounded-full border-white/10 bg-white/5 hover:bg-white/10 transition-all" onClick={() => appendRule('')}>
                            <Plus className="h-3 w-3 mr-1.5" /> Manual
                        </Button>
                    </div>
                </div>
                
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-2 no-scrollbar">
                    {ruleFields.map((field, index) => (
                        <div key={field.id} className="flex gap-2 animate-in slide-in-from-right-2 duration-300">
                            <div className="flex-grow relative">
                                <Input 
                                    {...register(`rules.${index}` as any)} 
                                    placeholder={`Protocol #${index + 1}`} 
                                    className="h-10 text-xs rounded-xl bg-black/20 border-white/5 focus:border-primary/30 transition-all italic pl-10" 
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center bg-primary/10 rounded-lg p-1">
                                    <ChevronRight className="h-3 w-3 text-primary" />
                                </div>
                            </div>
                            <Button type="button" variant="destructive" size="icon" className="h-10 w-10 shrink-0 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/10" onClick={() => removeRule(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    {ruleFields.length === 0 && (
                        <div className="text-center py-8 bg-white/5 rounded-2xl border-2 border-dashed border-white/5">
                            <p className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-widest">Awaiting Battle Plan</p>
                            <p className="text-[9px] text-muted-foreground/20 uppercase font-bold tracking-tighter italic">No rules assigned. Global arena protocols will apply.</p>
                        </div>
                    )}
                </div>
            </div>

            <Button type="submit" disabled={totalLoading} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 text-lg transition-all active:scale-95 group overflow-hidden relative">
                {totalLoading ? (
                    <div className="flex items-center justify-center gap-3">
                        <Loader2 className="h-6 w-6 animate-spin" /> 
                        <span>Processing Data...</span>
                    </div>
                ) : (
                    <div className="flex items-center justify-center gap-3">
                        <CheckCircle2 className="h-6 w-6 transition-transform group-hover:scale-110" />
                        <span>{contest ? 'Update Arena' : 'Initialize Battle'}</span>
                    </div>
                )}
            </Button>
        </form>
    );
}

function StockRuleSelector({ rules, onImport }: { rules: StockRule[], onImport: (rules: string[]) => void }) {
    const [selected, setSelected] = useState<string[]>([]);

    const toggleRule = (text: string) => {
        setSelected(prev => prev.includes(text) ? prev.filter(t => t !== text) : [...prev, text]);
    };

    return (
        <div className="space-y-5">
            <ScrollArea className="h-80 pr-4">
                <div className="space-y-2.5">
                    {rules.filter(r => r.isActive).map(rule => {
                        const isSelected = selected.includes(rule.text);
                        return (
                            <div 
                                key={rule.id} 
                                className={cn(
                                    "flex items-start space-x-3 p-4 rounded-2xl border cursor-pointer transition-all duration-300",
                                    isSelected ? "bg-primary/5 border-primary/30 shadow-lg shadow-primary/5" : "bg-white/5 border-white/5 hover:border-white/20"
                                )} 
                                onClick={() => toggleRule(rule.text)}
                            >
                                <Checkbox checked={isSelected} onCheckedChange={() => toggleRule(rule.text)} className="mt-0.5" />
                                <div className="space-y-1.5 flex-grow min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className={cn("text-xs font-bold leading-tight transition-colors", isSelected ? "text-primary" : "text-foreground")}>{rule.text}</p>
                                    </div>
                                    {rule.category && (
                                        <Badge variant="outline" className="text-[7px] h-3 px-1.5 font-black uppercase tracking-widest border-white/10 opacity-60">
                                            {rule.category}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    {rules.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <ListChecks className="h-10 w-10 text-muted-foreground/20 mb-3" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40 italic">Library is empty</p>
                        </div>
                    )}
                </div>
            </ScrollArea>
            <div className="pt-4">
                <Button className="w-full h-12 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-primary/20" disabled={selected.length === 0} onClick={() => onImport(selected)}>
                    Add {selected.length} Protocols
                </Button>
            </div>
        </div>
    );
}
