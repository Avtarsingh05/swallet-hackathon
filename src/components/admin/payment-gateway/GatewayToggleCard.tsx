'use client';

import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Loader2, Star, AlertTriangle } from 'lucide-react';

interface GatewayToggleCardProps {
    name: string;
    displayName: string;
    description: string;
    icon: React.ReactNode;
    accentColor: string;
    enabled: boolean;
    isDefault: boolean;
    isOwner: boolean;
    credentialStatus: 'configured' | 'missing' | 'unknown';
    onToggle: (enabled: boolean) => void;
}

export function GatewayToggleCard({
    name,
    displayName,
    description,
    icon,
    accentColor,
    enabled,
    isDefault,
    isOwner,
    credentialStatus,
    onToggle,
}: GatewayToggleCardProps) {
    return (
        <div
            className={cn(
                'relative overflow-hidden rounded-3xl border p-6 transition-all duration-500',
                'bg-card/40 backdrop-blur-xl',
                enabled
                    ? `border-[${accentColor}]/30 shadow-lg shadow-[${accentColor}]/5`
                    : 'border-white/5 opacity-70',
            )}
            style={{
                borderColor: enabled ? `${accentColor}40` : undefined,
                boxShadow: enabled ? `0 0 40px ${accentColor}08` : undefined,
            }}
        >
            {/* Animated background glow when enabled */}
            {enabled && (
                <div
                    className="absolute inset-0 opacity-5 pointer-events-none transition-opacity duration-500"
                    style={{ background: `radial-gradient(circle at 0% 0%, ${accentColor}, transparent 60%)` }}
                />
            )}

            {/* Default Badge */}
            {isDefault && enabled && (
                <div className="absolute top-4 right-4">
                    <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 text-[9px] font-black uppercase tracking-widest px-2 h-5">
                        <Star className="h-2.5 w-2.5 mr-1 fill-current" />
                        Default
                    </Badge>
                </div>
            )}

            <div className="flex items-start gap-4">
                {/* Gateway Icon */}
                <div
                    className="p-3 rounded-2xl flex-shrink-0 transition-all duration-300"
                    style={{ backgroundColor: enabled ? `${accentColor}15` : '#ffffff08' }}
                >
                    <div style={{ color: enabled ? accentColor : '#6b7280' }}>
                        {icon}
                    </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-black text-base tracking-tight text-white">{displayName}</h3>
                        {/* Status pill */}
                        <span
                            className={cn(
                                'inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 h-4 rounded-full transition-all duration-300',
                                enabled
                                    ? 'bg-green-500/10 text-green-400'
                                    : 'bg-white/5 text-muted-foreground/50'
                            )}
                        >
                            {enabled ? (
                                <><CheckCircle2 className="h-2.5 w-2.5" /> ACTIVE</>
                            ) : (
                                <><XCircle className="h-2.5 w-2.5" /> INACTIVE</>
                            )}
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground/60 leading-relaxed">{description}</p>

                    {/* Credential status */}
                    <div className="mt-3 flex items-center gap-1.5">
                        {credentialStatus === 'configured' ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-green-500/70">
                                <CheckCircle2 className="h-3 w-3" /> Credentials configured
                            </span>
                        ) : credentialStatus === 'missing' ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-orange-500/70">
                                <AlertTriangle className="h-3 w-3" /> API keys missing in .env
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/40">
                                <Loader2 className="h-3 w-3 animate-spin" /> Checking...
                            </span>
                        )}
                    </div>
                </div>

                {/* Toggle */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <Switch
                        checked={enabled}
                        onCheckedChange={onToggle}
                        disabled={!isOwner}
                        className={cn(
                            'transition-all duration-300',
                            enabled && 'data-[state=checked]:bg-green-500'
                        )}
                        style={{
                            // @ts-ignore
                            '--switch-checked-bg': accentColor,
                        }}
                    />
                    {!isOwner && (
                        <span className="text-[8px] text-muted-foreground/30 uppercase font-bold tracking-wider">
                            Owner only
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
