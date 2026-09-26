import { 
  collection, doc, getDocs, query, where, runTransaction, 
  Timestamp, addDoc, orderBy, limit, type Firestore
} from 'firebase/firestore';
import type { AppUser } from '@/lib/types';

export type LedgerEntryType = 
  | 'deposit' 
  | 'withdraw' 
  | 'transfer_send' 
  | 'transfer_receive' 
  | 'refund' 
  | 'rewards' 
  | 'shop_purchase' 
  | 'tournament_fee' 
  | 'admin_credit' 
  | 'admin_debit' 
  | 'reversal';

export interface LedgerEntry {
  id?: string;
  amount: number; // Positive for credit, negative for debit
  type: LedgerEntryType;
  description: string;
  timestamp: Timestamp;
  previousBalance: number;
  newBalance: number;
  referenceId?: string; // UID of counterparty, orderId, or contestId
  metadata?: Record<string, any>;
}

export interface GlobalTransaction {
  id?: string;
  senderUid?: string;
  senderEmail?: string;
  senderName?: string;
  receiverUid?: string;
  receiverEmail?: string;
  receiverName?: string;
  amount: number;
  type: LedgerEntryType;
  description: string;
  timestamp: Timestamp;
  status: 'success' | 'failed' | 'reversed';
  referenceId?: string;
}

/**
 * Validates if an email exists in the users store and returns user details.
 */
export async function findUserByEmail(db: Firestore, email: string): Promise<AppUser | null> {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('email', '==', email.trim().toLowerCase()));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) return null;
  const docSnap = snapshot.docs[0];
  return { uid: docSnap.id, ...docSnap.data() } as AppUser;
}

/**
 * Executes a secure Peer-to-Peer balance transfer using a Firestore Transaction.
 * Creates double-entry ledger records and a global transaction log.
 */
export async function executeTransfer(
  db: Firestore,
  senderUid: string, 
  recipientEmail: string, 
  amount: number,
  pin: string,
  description: string = 'Wallet Transfer'
): Promise<{ success: boolean; error?: string }> {
  if (amount <= 0) return { success: false, error: 'Amount must be greater than zero.' };

  const usersRef = collection(db, 'users');
  const globalTxRef = collection(db, 'global_transactions');

  try {
    // 1. Locate recipient
    const recipient = await findUserByEmail(db, recipientEmail);
    if (!recipient) return { success: false, error: 'User not found. Check the ID.' };
    if (recipient.uid === senderUid) return { success: false, error: 'You cannot transfer funds to yourself.' };

    const senderDocRef = doc(db, 'users', senderUid);
    const recipientDocRef = doc(db, 'users', recipient.uid);

    // 2. Run Firestore transaction for double-entry updates
    const result = await runTransaction(db, async (transaction) => {
      const senderSnap = await transaction.get(senderDocRef);
      const recipientSnap = await transaction.get(recipientDocRef);

      if (!senderSnap.exists()) throw new Error('Sender account not found.');
      if (!recipientSnap.exists()) throw new Error('Recipient account not found.');

      const senderData = senderSnap.data() as AppUser;
      const recipientData = recipientSnap.data() as AppUser;

      if (!senderData.swalletPin) throw new Error('PIN_NOT_SET');
      if (senderData.swalletPin !== pin) throw new Error('Incorrect PIN.');

      const senderBal = senderData.walletBalance || 0;
      const recipientBal = recipientData.walletBalance || 0;

      if (senderBal < amount) throw new Error('Insufficient wallet balance.');

      const newSenderBal = senderBal - amount;
      const newRecipientBal = recipientBal + amount;

      // Update available balances
      transaction.update(senderDocRef, { walletBalance: newSenderBal });
      transaction.update(recipientDocRef, { walletBalance: newRecipientBal });

      // Create ledger entries for both accounts
      const senderLedgerRef = doc(collection(db, `users/${senderUid}/ledger`));
      const recipientLedgerRef = doc(collection(db, `users/${recipient.uid}/ledger`));

      const senderLedger: LedgerEntry = {
        amount: -amount,
        type: 'transfer_send',
        description: `Sent ₹${amount} to ${recipient.email}`,
        timestamp: Timestamp.now(),
        previousBalance: senderBal,
        newBalance: newSenderBal,
        referenceId: recipient.uid,
        metadata: { recipientEmail: recipient.email, recipientName: recipient.name }
      };

      const recipientLedger: LedgerEntry = {
        amount: amount,
        type: 'transfer_receive',
        description: `Received ₹${amount} from ${senderData.email}`,
        timestamp: Timestamp.now(),
        previousBalance: recipientBal,
        newBalance: newRecipientBal,
        referenceId: senderUid,
        metadata: { senderEmail: senderData.email, senderName: senderData.name }
      };

      transaction.set(senderLedgerRef, senderLedger);
      transaction.set(recipientLedgerRef, recipientLedger);

      // Create global transaction document
      const globalTxDocRef = doc(globalTxRef);
      const globalTx: GlobalTransaction = {
        senderUid,
        senderEmail: senderData.email,
        senderName: senderData.name,
        receiverUid: recipient.uid,
        receiverEmail: recipient.email,
        receiverName: recipient.name,
        amount,
        type: 'transfer_send',
        description: description || `P2P Transfer from ${senderData.name} to ${recipient.name}`,
        timestamp: Timestamp.now(),
        status: 'success'
      };

      transaction.set(globalTxDocRef, globalTx);

      return { success: true };
    });

    return result;
  } catch (e: any) {
    console.error('[SWallet Transfer Error]:', e);
    return { success: false, error: e.message || 'Transaction failed.' };
  }
}

/**
 * Creates a Payout / Withdrawal request.
 * Deducts the amount from the user's walletBalance immediately, logs it in their ledger,
 * and writes to their withdrawalRequests collection.
 */
export async function createWithdrawalRequest(
  db: Firestore,
  uid: string,
  amount: number,
  upiId: string,
  confirmEmail: string,
  pin: string
): Promise<{ success: boolean; error?: string }> {
  if (amount <= 0) return { success: false, error: 'Amount must be greater than zero.' };

  const userDocRef = doc(db, 'users', uid);
  const withdrawalRequestsRef = collection(db, `users/${uid}/withdrawalRequests`);

  try {
    const result = await runTransaction(db, async (transaction) => {
      const userSnap = await transaction.get(userDocRef);
      if (!userSnap.exists()) throw new Error('Account not found.');

      const userData = userSnap.data() as AppUser;
      
      if (!userData.swalletPin) throw new Error('PIN_NOT_SET');
      if (userData.swalletPin !== pin) throw new Error('Incorrect PIN.');

      const currentBal = userData.walletBalance || 0;

      if (currentBal < amount) throw new Error('Insufficient wallet balance.');

      const newBal = currentBal - amount;

      // Update balance
      transaction.update(userDocRef, { walletBalance: newBal });

      // Create withdrawal request doc
      const reqDocRef = doc(withdrawalRequestsRef);
      transaction.set(reqDocRef, {
        id: reqDocRef.id,
        uid,
        displayName: userData.name || 'User',
        userName: userData.name || 'User',
        userEmail: userData.email,
        amount,
        upiId: upiId.trim(),
        confirmEmail: confirmEmail.trim(),
        status: 'pending',
        requestedAt: Timestamp.now(),
        balanceLocked: true
      });

      // Write ledger entry
      const ledgerEntryRef = doc(collection(db, `users/${uid}/ledger`));
      const ledgerEntry: LedgerEntry = {
        amount: -amount,
        type: 'withdraw',
        description: `Withdrawal request to UPI: ${upiId.trim()}`,
        timestamp: Timestamp.now(),
        previousBalance: currentBal,
        newBalance: newBal,
        referenceId: reqDocRef.id
      };
      transaction.set(ledgerEntryRef, ledgerEntry);

      return { success: true };
    });

    return result;
  } catch (e: any) {
    console.error('[SWallet Withdrawal Request Error]:', e);
    return { success: false, error: e.message || 'Withdrawal request failed.' };
  }
}

/**
 * Creates an immutable ledger entry during custom balance edits (e.g. Admin credits/debits).
 */
export async function logLedgerAndBalanceUpdate(
  db: Firestore,
  userId: string,
  amount: number,
  type: LedgerEntryType,
  description: string,
  referenceId?: string
): Promise<void> {
  const userDocRef = doc(db, 'users', userId);
  const ledgerRef = collection(db, `users/${userId}/ledger`);

  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userDocRef);
    if (!userSnap.exists()) throw new Error('User not found.');

    const userData = userSnap.data() as AppUser;
    const currentBal = userData.walletBalance || 0;
    const newBal = currentBal + amount;

    transaction.update(userDocRef, { walletBalance: newBal });
    
    const newEntryDoc = doc(ledgerRef);
    const ledgerEntry: LedgerEntry = {
      amount,
      type,
      description,
      timestamp: Timestamp.now(),
      previousBalance: currentBal,
      newBalance: newBal,
      referenceId
    };

    transaction.set(newEntryDoc, ledgerEntry);

    // Sync to global transactions for audit
    const globalTxRef = doc(collection(db, 'global_transactions'));
    const globalTx: GlobalTransaction = {
      receiverUid: userId,
      receiverEmail: userData.email,
      receiverName: userData.name,
      amount,
      type,
      description,
      timestamp: Timestamp.now(),
      status: 'success',
      referenceId
    };
    transaction.set(globalTxRef, globalTx);
  });
}
