import re

with open('src/app/swallet/dashboard/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add states
states = '''  const [transferDesc, setTransferDesc] = useState('');

  // PIN States
  const [pinDialogMode, setPinDialogMode] = useState<'create' | 'verify' | 'none'>('none');
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4) {
      setPinError('PIN must be exactly 4 digits.');
      return;
    }
    setIsVerifyingPin(true);
    setPinError('');
    try {
      if (pinDialogMode === 'create') {
        await updateDoc(doc(firestore, 'users', user!.uid), {
          transactionPin: pinInput
        });
        toast({ title: 'PIN Created', description: 'Your transaction PIN has been set.' });
        setPinDialogMode('none');
        setPinInput('');
        if (pendingAction) pendingAction();
      } else if (pinDialogMode === 'verify') {
        if (appUser?.transactionPin === pinInput) {
          setPinDialogMode('none');
          setPinInput('');
          if (pendingAction) pendingAction();
        } else {
          setPinError('Incorrect PIN. Please try again.');
        }
      }
    } catch (err: any) {
      setPinError('An error occurred. Try again.');
    } finally {
      setIsVerifyingPin(false);
    }
  };'''
content = content.replace("  const [transferDesc, setTransferDesc] = useState('');", states)

# 2. Modify handleTransferSubmit
transfer_old = '''  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(transferAmount);
    if (!recipientEmail.trim() || isNaN(amountNum) || amountNum <= 0) { toast({ title: 'Input Error', description: 'Please fill in a valid email and amount.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You do not have enough credits.', variant: 'destructive' }); return; }
    setIsTransferring(true);
    try {
      const result = await executeTransfer(firestore, user.uid, recipientEmail, amountNum, transferDesc);
      if (result.success) {
        toast({ title: 'Transfer Complete!', description: \Sent ?\ to \.\ });
        setTransferOpen(false); setRecipientEmail(''); setTransferAmount(''); setTransferDesc('');
      } else { toast({ title: 'Transfer Failed', description: result.error || 'Check details and try again.', variant: 'destructive' }); }
    } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
    finally { setIsTransferring(false); }
  };'''

transfer_new = '''  const executeTransferFlow = async () => {
    setIsTransferring(true);
    try {
      const amountNum = parseFloat(transferAmount);
      const result = await executeTransfer(firestore, user!.uid, recipientEmail, amountNum, transferDesc);
      if (result.success) {
        toast({ title: 'Transfer Complete!', description: \Sent ?\ to \.\ });
        setRecipientEmail(''); setTransferAmount(''); setTransferDesc('');
      } else { toast({ title: 'Transfer Failed', description: result.error || 'Check details and try again.', variant: 'destructive' }); }
    } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
    finally { setIsTransferring(false); }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(transferAmount);
    if (!recipientEmail.trim() || isNaN(amountNum) || amountNum <= 0) { toast({ title: 'Input Error', description: 'Please fill in a valid email and amount.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You do not have enough credits.', variant: 'destructive' }); return; }
    
    setTransferOpen(false);
    setPendingAction(() => executeTransferFlow);
    setPinInput('');
    setPinError('');
    if (appUser.transactionPin) {
      setPinDialogMode('verify');
    } else {
      setPinDialogMode('create');
    }
  };'''
content = content.replace(transfer_old, transfer_new)

# 3. Modify handleWithdrawalSubmit
withdraw_old = '''  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0 || !withdrawUpiId.trim() || !withdrawConfirmEmail.trim()) { toast({ title: 'Input Error', description: 'Please fill in all fields.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You cannot withdraw more than your balance.', variant: 'destructive' }); return; }
    if (withdrawConfirmEmail.trim().toLowerCase() !== appUser.email.toLowerCase()) { toast({ title: 'Email Mismatch', description: 'Confirmation email must match your account email.', variant: 'destructive' }); return; }
    setIsWithdrawing(true);
    try {
      const result = await createWithdrawalRequest(firestore, user.uid, amountNum, withdrawUpiId, withdrawConfirmEmail);
      if (result.success) {
        toast({ title: 'Request Logged!', description: \Withdrawal of ?\ is pending admin review.\ });
        setWithdrawOpen(false); setWithdrawAmount(''); setWithdrawUpiId(''); setWithdrawConfirmEmail('');
      } else { toast({ title: 'Request Failed', description: result.error || 'Check input details.', variant: 'destructive' }); }
    } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
    finally { setIsWithdrawing(false); }
  };'''

withdraw_new = '''  const executeWithdrawalFlow = async () => {
    setIsWithdrawing(true);
    try {
      const amountNum = parseFloat(withdrawAmount);
      const result = await createWithdrawalRequest(firestore, user!.uid, amountNum, withdrawUpiId, withdrawConfirmEmail);
      if (result.success) {
        toast({ title: 'Request Logged!', description: \Withdrawal of ?\ is pending admin review.\ });
        setWithdrawAmount(''); setWithdrawUpiId(''); setWithdrawConfirmEmail('');
      } else { toast({ title: 'Request Failed', description: result.error || 'Check input details.', variant: 'destructive' }); }
    } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
    finally { setIsWithdrawing(false); }
  };

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0 || !withdrawUpiId.trim() || !withdrawConfirmEmail.trim()) { toast({ title: 'Input Error', description: 'Please fill in all fields.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You cannot withdraw more than your balance.', variant: 'destructive' }); return; }
    if (withdrawConfirmEmail.trim().toLowerCase() !== appUser.email.toLowerCase()) { toast({ title: 'Email Mismatch', description: 'Confirmation email must match your account email.', variant: 'destructive' }); return; }
    
    setWithdrawOpen(false);
    setPendingAction(() => executeWithdrawalFlow);
    setPinInput('');
    setPinError('');
    if (appUser.transactionPin) {
      setPinDialogMode('verify');
    } else {
      setPinDialogMode('create');
    }
  };'''
content = content.replace(withdraw_old, withdraw_new)


# 4. Add the PinDialog at the end of global dialogs
pin_dialog = '''      {/* PIN Dialog */}
      <Dialog open={pinDialogMode !== 'none'} onOpenChange={(open) => !open && setPinDialogMode('none')}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" /> 
              {pinDialogMode === 'create' ? 'Create PIN' : 'Enter PIN'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {pinDialogMode === 'create' 
                ? 'Create a 4-digit PIN to secure your transactions.' 
                : 'Enter your 4-digit PIN to authorize this transaction.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePinSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Input 
                type="password" 
                inputMode="numeric"
                maxLength={4}
                placeholder="••••" 
                value={pinInput} 
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))} 
                className="h-14 bg-black/30 border-white/10 rounded-xl text-2xl tracking-[1em] text-center text-white font-black" 
                required 
              />
              {pinError && <p className="text-xs text-destructive font-bold text-center mt-2">{pinError}</p>}
            </div>
            <Button type="submit" disabled={isVerifyingPin || pinInput.length !== 4} className="w-full h-12 font-black uppercase tracking-widest text-xs rounded-2xl mt-2">
              {isVerifyingPin ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & Proceed'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
'''

content = content.replace('      {/* Receive Money Dialog */}', pin_dialog + '\n      {/* Receive Money Dialog */}')

if 'import { doc, updateDoc' not in content:
    content = content.replace("import { doc, setDoc, onSnapshot } from 'firebase/firestore';", "import { doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';")

with open('src/app/swallet/dashboard/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
