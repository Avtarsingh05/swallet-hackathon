"use client";

import { AnimatedSection } from "@/components/ui/animated-section";
import { Button } from "@/components/ui/button";
import { Download, ShieldCheck, Smartphone, CheckCircle2, AlertTriangle, Gamepad2 } from "lucide-react";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import type { BrandingSettings } from "@/lib/types";

const FALLBACK_APK_URL = "https://skillera.sbs/app.apk";

export default function DownloadPage() {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const { firestore } = useFirebase();

  const brandingRef = useMemoFirebase(() => doc(firestore, "settings", "branding"), [firestore]);
  const { data: branding } = useDoc<BrandingSettings>(brandingRef);

  const handleDownload = () => {
    const downloadUrl = branding?.apkUrl || FALLBACK_APK_URL;
    window.open(downloadUrl, "_blank", "noopener,noreferrer");
    setDownloadStarted(true);
  };

  return (
    <div className="flex flex-col items-center pb-24">
      {/* Hero Section */}
      <section className="w-full pt-32 pb-16 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] -z-10" />
        
        <div className="container px-4 text-center max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="w-32 h-32 mx-auto bg-card border-2 border-primary/50 rounded-3xl shadow-[0_0_30px_rgba(57,255,20,0.3)] flex items-center justify-center mb-8 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Gamepad2 className="h-16 w-16 text-primary" />
            </div>
            
            <h1 className="font-headline text-4xl md:text-6xl font-bold mb-4 text-white">
              Download SkillEra
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Join active players. Compete, win, and earn real cash.
            </p>

            <div className="flex flex-wrap justify-center gap-6 mb-10 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-white/5">
                <Smartphone className="h-4 w-4 text-primary" /> v2.4.0 (Latest)
              </div>
              <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-white/5">
                <Download className="h-4 w-4 text-secondary" /> 45 MB
              </div>
              <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-white/5">
                <ShieldCheck className="h-4 w-4 text-primary" /> Android 8.0+
              </div>
            </div>

            <Button 
              variant="neon" 
              size="lg" 
              className="h-16 px-12 text-xl rounded-full w-full sm:w-auto"
              onClick={handleDownload}
            >
              <Download className="mr-2 h-6 w-6" /> Download APK
            </Button>
            
            {downloadStarted && (
              <div className="mt-6 text-primary animate-pulse font-medium">
                Download started! Please check your notifications.
              </div>
            )}
          </AnimatedSection>
        </div>
      </section>

      {/* Installation Guide */}
      <section className="w-full py-16">
        <div className="container px-4 max-w-5xl mx-auto">
          <AnimatedSection>
            <h2 className="font-headline text-3xl font-bold text-center text-white mb-12">How to Install</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="glass-panel p-6 rounded-3xl relative">
                <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center mb-4 border border-primary/50">1</div>
                <h3 className="text-xl font-bold text-white mb-2">Download APK</h3>
                <p className="text-muted-foreground">Click the download button above and save the SkillEra APK file to your device.</p>
              </div>
              
              <div className="glass-panel p-6 rounded-3xl relative">
                <div className="w-10 h-10 rounded-full bg-secondary/20 text-secondary font-bold flex items-center justify-center mb-4 border border-secondary/50">2</div>
                <h3 className="text-xl font-bold text-white mb-2">Allow Unknown Sources</h3>
                <p className="text-muted-foreground">Go to Settings &gt; Security and enable "Install from Unknown Sources" if prompted.</p>
                <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500/80 text-xs p-3 rounded-xl flex gap-2 items-start">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>This is a standard Android procedure for apps downloaded outside the Play Store.</span>
                </div>
              </div>
              
              <div className="glass-panel p-6 rounded-3xl relative">
                <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center mb-4 border border-primary/50">3</div>
                <h3 className="text-xl font-bold text-white mb-2">Install & Play</h3>
                <p className="text-muted-foreground">Open the downloaded file, click Install, and launch the app to start winning.</p>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Security & Stats */}
      <section className="w-full py-16 bg-card/30">
        <div className="container px-4 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <AnimatedSection direction="left">
              <div>
                <h2 className="font-headline text-3xl font-bold text-white mb-6">100% Safe & Secure</h2>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-white">Verified by Play Protect</h4>
                      <p className="text-sm text-muted-foreground">Our APK is regularly scanned and free of any malware or viruses.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-white">RNG Certified</h4>
                      <p className="text-sm text-muted-foreground">Fair play guaranteed with certified Random Number Generation mechanics.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-white">Secure Payments</h4>
                      <p className="text-sm text-muted-foreground">256-bit encryption for all deposits and withdrawals.</p>
                    </div>
                  </li>
                </ul>
              </div>
            </AnimatedSection>
            
            <AnimatedSection direction="right">
              <div className="glass-panel p-8 rounded-3xl text-center border-secondary/30">
                <div className="mb-6">
                  <div className="text-5xl font-black text-white mb-2">4.8<span className="text-2xl text-muted-foreground">/5</span></div>
                  <div className="flex justify-center gap-1 text-secondary">
                    ★★★★★
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">Based on 50,000+ Reviews</div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                  <div>
                    <div className="text-2xl font-bold text-primary">100+</div>
                    <div className="text-xs text-muted-foreground">Players</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">10k+</div>
                    <div className="text-xs text-muted-foreground">Rewards</div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>



    </div>
  );
}