'use client';
import { useFirebase, useUser } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import type { AdminRole, Admin } from '@/lib/types';

/**
 * MASTER AUTHORIZATION LIST
 * Global "God Mode" UIDs for SkillEra Omniscient Access.
 */
const MASTER_ADMIN_UIDS = [
    'hpQ4NG08rmXhHA0ToSiZvy6z91v1',
    '28cvXGsv0Qgc1saufbFXIYsnv8y1'
];

export function useAdmin() {
    const { firestore } = useFirebase();
    const { user, isUserLoading } = useUser();
    
    const [role, setRole] = useState<AdminRole | null>(null);
    const [tenantId, setTenantId] = useState<string | null>(null);
    const [isAdminLoading, setIsAdminLoading] = useState(true);

    useEffect(() => {
        if (isUserLoading) {
            setIsAdminLoading(true);
            return;
        }

        if (!user) {
            setRole(null);
            setTenantId(null);
            setIsAdminLoading(false);
            return;
        }

        // Fast-track bypass for Master Owners
        if (MASTER_ADMIN_UIDS.includes(user.uid)) {
            setRole('owner');
            setTenantId('MASTER'); // Super Admin sees everything
            setIsAdminLoading(false);
            return;
        }

        const checkAdminStatus = async () => {
            const adminDocRef = doc(firestore, 'admins', user.uid);
            try {
                const adminDocSnap = await getDoc(adminDocRef);
                if (adminDocSnap.exists()) {
                    const data = adminDocSnap.data() as Admin;
                    setRole(data.role || 'semi_admin');
                    setTenantId(data.tenantId || 'DEFAULT');
                } else {
                    setRole(null);
                    setTenantId(null);
                }
            } catch (error) {
                console.error("Error checking admin status:", error);
                setRole(null);
                setTenantId(null);
            } finally {
                setIsAdminLoading(false);
            }
        };

        checkAdminStatus();
    }, [user, isUserLoading, firestore]);

    return { 
        isAdmin: !!role, 
        isOwner: role === 'owner',
        isSemiAdmin: role === 'semi_admin',
        role,
        tenantId,
        isAdminLoading: isUserLoading || isAdminLoading 
    };
}
