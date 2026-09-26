
'use client';
import { StockRuleManager } from '@/components/admin/rules/stock-rule-manager';

export default function AdminStockRulesPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Stock Rule Library</h1>
                <p className="text-muted-foreground">Create and manage reusable battle rules for quick contest setup.</p>
            </div>
            <StockRuleManager />
        </div>
    );
}
