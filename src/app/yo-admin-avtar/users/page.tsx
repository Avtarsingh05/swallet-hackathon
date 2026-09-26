'use client';
import { UsersTable } from "@/components/admin/users/users-table";

export default function AdminUsersPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Manage Users</h1>
                <p className="text-muted-foreground">View details about all registered users.</p>
            </div>
            <UsersTable />
        </div>
    );
}
