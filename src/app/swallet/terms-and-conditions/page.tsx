'use client';
import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SWalletTermsAndConditions() {
  return (
    <div className="min-h-svh bg-[#050914] text-foreground selection:bg-primary/30 py-8 px-4 sm:px-6 lg:px-8 font-body">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => window.history.back()}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <h1 className="text-2xl font-black uppercase tracking-tight italic">SWallet <span className="text-primary text-sm tracking-widest font-sans not-italic bg-primary/10 px-2 py-0.5 rounded border border-primary/20">Terms & Conditions</span></h1>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Last updated: July 2026</p>
          </div>
        </div>

        {/* Content */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5 rounded-3xl overflow-hidden shadow-xl">
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
            
            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">1. Acceptance of Terms</h2>
              <p>
                By accessing or using the SWallet application ("SWallet", "Platform"), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">2. Service Description</h2>
              <p>
                SWallet is a centralized digital wallet ecosystem that facilitates secure storage of digital credits, peer-to-peer transfers, and withdrawals. SWallet's balance is dynamically shared and synced across connected applications (e.g., SkillEra) to provide a unified payment experience. 
              </p>
              <p>
                Despite this technical interconnectivity, SWallet operates as a distinct service entity. These terms govern your use of the SWallet ledger and its features.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">3. User Responsibilities</h2>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li><strong className="text-white">Account Security:</strong> You are responsible for maintaining the confidentiality of your login credentials. SWallet is not liable for unauthorized access resulting from user negligence.</li>
                <li><strong className="text-white">Accurate Information:</strong> You must provide accurate and up-to-date UPI IDs and email addresses when requesting withdrawals or executing peer transfers. We are not responsible for funds sent to incorrect addresses due to user error.</li>
                <li><strong className="text-white">Lawful Use:</strong> You agree not to use SWallet for fraudulent, illegal, or unauthorized activities.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">4. Deposits and Withdrawals</h2>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li><strong className="text-white">Deposits:</strong> Funds deposited into SWallet are credited to your unified balance and reflect instantly. Payment gateways may charge processing fees which will be disclosed prior to the transaction.</li>
                <li><strong className="text-white">Withdrawals:</strong> Withdrawal requests are subject to manual administrative review for security purposes. Processing times may vary. SWallet reserves the right to reject requests if fraudulent activity is suspected or if the provided UPI details are invalid.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">5. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by law, SWallet shall not be liable for any indirect, incidental, or consequential damages resulting from your use of the platform, including but not limited to financial losses due to third-party payment gateway failures or service downtimes.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">6. Modifications to the Service</h2>
              <p>
                We reserve the right to modify, suspend, or discontinue any aspect of the SWallet service at any time, with or without notice. We may also update these Terms and Conditions periodically. Continued use of the platform constitutes acceptance of any updated terms.
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-white/5">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">Contact Us</h2>
              <p>
                If you have questions regarding these terms, please reach out to our support team through the official contact channels provided in the app.
              </p>
            </section>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
