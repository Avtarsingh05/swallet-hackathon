'use server';

import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

const MASTER_ADMIN_UIDS = ['hpQ4NG08rmXhHA0ToSiZvy6z91v1', '28cvXGsv0Qgc1saufbFXIYsnv8y1'];

/**
 * Tactical Result Distribution Action
 * Iterates through all registered teams, calculates kill payouts,
 * injects credits into warrior wallets, and archives the contest.
 */
export async function distributeKillsPayoutAction(idToken: string, contestId: string) {
    try {
        const decodedToken = await getAdminAuth().verifyIdToken(idToken);
        const adminUid = decodedToken.uid;
        const db = getAdminDb();

        // 1. Authorization Guard
        const adminDoc = await db.collection('admins').doc(adminUid).get();
        const isMaster = MASTER_ADMIN_UIDS.includes(adminUid);
        if (!adminDoc.exists && !isMaster) {
            throw new Error('Unauthorized Access: Admin clearance required.');
        }

        const result = await db.runTransaction(async (transaction) => {
            const contestRef = db.collection('contests').doc(contestId);
            const contestSnap = await transaction.get(contestRef);

            if (!contestSnap.exists) throw new Error("Arena data not found.");
            const contestData = contestSnap.data()!;
            
            if (contestData.status === 'completed') throw new Error("Match already finalized.");

            const perKillPrize = Number(contestData.perKillPrize || 0);
            
            // Fetch all teams that aren't cancelled or rejected
            const teamsRef = db.collection('contests').doc(contestId).collection('teams');
            const teamsSnap = await transaction.get(teamsRef);

            const distributionLogs: any[] = [];

            for (const teamDoc of teamsSnap.docs) {
                const teamData = teamDoc.data();
                
                // Skip teams that aren't in active deployment
                if (['Cancelled', 'Rejected'].includes(teamData.status)) continue;

                const members = teamData.members || [];
                let teamTotalKills = 0;
                
                // Calculate total kills for the team to distribute to the leader
                for (const member of members) {
                    teamTotalKills += Number(member.kills || 0);
                }

                if (teamTotalKills > 0) {
                    const payout = teamTotalKills * perKillPrize;
                    const userRef = db.collection('users').doc(teamData.leaderUid);
                    
                    // Increment leader's wallet (payouts go to team leader who registered)
                    transaction.update(userRef, { 
                        walletBalance: FieldValue.increment(payout) 
                    });

                    // Create Winning log for the warrior leader
                    const winningRef = db.collection('users').doc(teamData.leaderUid).collection('winnings').doc();
                    transaction.set(winningRef, {
                        contestId,
                        contestName: contestData.name,
                        amount: payout,
                        position: `Kills: ${teamTotalKills}`,
                        declaredAt: FieldValue.serverTimestamp(),
                        uid: teamData.leaderUid,
                        type: 'kill_reward',
                        totalKills: teamTotalKills
                    });

                    distributionLogs.push({ uid: teamData.leaderUid, amount: payout, kills: teamTotalKills });
                }
            }

            // Update Match Status to Archived
            transaction.update(contestRef, { 
                status: 'completed',
                finalizedAt: FieldValue.serverTimestamp(),
                distributionCount: distributionLogs.length
            });

            return { success: true, count: distributionLogs.length };
        });

        return result;
    } catch (error: any) {
        console.error('[Spectator Distribution Error]:', error);
        return { success: false, error: error.message };
    }
}
