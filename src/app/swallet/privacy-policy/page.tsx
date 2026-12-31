'use client';
import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SWalletPrivacyPolicy() {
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
                <Shield className="h-5 w-5 text-primary" />
                <h1 className="text-2xl font-black uppercase tracking-tight italic">SWallet <span className="text-primary text-sm tracking-widest font-sans not-italic bg-primary/10 px-2 py-0.5 rounded border border-primary/20">Privacy Policy</span></h1>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Last updated: July 2026</p>
          </div>
        </div>

        {/* Content */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5 rounded-3xl overflow-hidden shadow-xl">
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
            
            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">1. Introduction</h2>
              <p>
                Welcome to SWallet. We value your privacy and are committed to protecting your personal data. This Privacy Policy explains how SWallet ("we", "our", or "us") collects, uses, and safeguards your information when you use our digital wallet platform and related services.
              </p>
              <p>
                Please note that while SWallet operates as a shared wallet ecosystem interconnected with other applications (such as SkillEra), this Privacy Policy applies strictly to your use of the SWallet platform.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">2. Information We Collect</h2>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li><strong className="text-white">Account Information:</strong> Name, email address, phone number, and unique user identifiers.</li>
                <li><strong className="text-white">Financial Data:</strong> Transaction history, ledger entries, wallet balances, and UPI IDs for withdrawal processing.</li>
                <li><strong className="text-white">Device & Usage Data:</strong> IP addresses, browser types, and interaction metrics within the SWallet app.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">3. How We Use Your Information</h2>
              <p>We use the collected information for the following purposes:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>To process deposits, peer-to-peer transfers, and withdrawal requests securely.</li>
                <li>To maintain accurate ledger records and ensure the integrity of your unified wallet balance.</li>
                <li>To communicate with you regarding your account, transactions, and critical security alerts.</li>
                <li>To prevent fraud, unauthorized access, and comply with legal or regulatory obligations.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">4. Data Sharing & Security</h2>
              <p>
                Your balance and transaction state are shared securely across connected platforms within our ecosystem to provide a seamless experience. However, we do not sell or rent your personal information to third parties. We employ industry-standard encryption, secure databases (via Firebase), and strict access controls to protect your data from unauthorized access or breaches.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">5. Your Rights</h2>
              <p>
                You have the right to access, correct, or request the deletion of your personal data. If you have any questions or wish to exercise these rights, please contact our support team.
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-white/5">
              <h2 className="text-lg font-black text-white uppercase tracking-wider">Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy or your SWallet account, please contact us via our official support channels.
              </p>
            </section>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
