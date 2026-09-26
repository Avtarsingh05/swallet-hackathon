'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Search, ArrowLeft, Terminal, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Funny messages that rotate on the page
const FUNNY_MESSAGES = [
  "Still searching...",
  "Our developer swears this existed yesterday.",
  "404: Page went on vacation.",
  "We checked behind the couch.",
  "Maybe try turning reality off and on again?",
  "Error level: Mild embarrassment."
];

// Emojis that float in the background
const FLOATING_EMOJIS = ["🛸", "👾", "✨", "📡", "🧩", "💫", "🎮"];

// Konami Code sequence
const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp', 
  'ArrowDown', 'ArrowDown', 
  'ArrowLeft', 'ArrowRight', 
  'ArrowLeft', 'ArrowRight', 
  'b', 'a'
];

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
}

export default function NotFound() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // States
  const [messageIndex, setMessageIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [clickCount, setClickCount] = useState(0);
  const [mascotBubble, setMascotBubble] = useState<string | null>(null);
  const [showConsole, setShowConsole] = useState(false);
  const [rainbowMode, setRainbowMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [konamiProgress, setKonamiProgress] = useState<string[]>([]);
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number; angle: number; color: string }[]>([]);
  const [isBlinking, setIsBlinking] = useState(false);

  // Rotate funny messages
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % FUNNY_MESSAGES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Mascot eye-blink loop
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Track mouse coordinates for parallax
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    // Normalize coordinates to range [-1, 1]
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setMousePos({ x, y });
  };

  // Keyboard controls (Konami code & Easter Egg console)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Konami Code Check
      const nextProgress = [...konamiProgress, e.key];
      const matchLength = nextProgress.length;
      const expectedKey = KONAMI_CODE[matchLength - 1];

      if (e.key === expectedKey) {
        if (matchLength === KONAMI_CODE.length) {
          setRainbowMode((prev) => !prev);
          setMascotBubble("🌈 Rainbow Mode Activated! Wheee!");
          setKonamiProgress([]);
        } else {
          setKonamiProgress(nextProgress);
        }
      } else {
        // Reset if key is wrong
        setKonamiProgress(e.key === KONAMI_CODE[0] ? [e.key] : []);
      }

      // 2. Developer console trigger on "?"
      if (e.key === '?' || e.key === '/') {
        e.preventDefault();
        setShowConsole((prev) => !prev);
        setMascotBubble("🕵️‍♂️ Secrets, secrets...");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [konamiProgress]);

  // Mascot click counter logic
  const handleMascotClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 10) {
      setMascotBubble("Okay okay, I'll help! 😅 Check the search bar or go home!");
      setClickCount(0);
    } else if (newCount >= 6) {
      setMascotBubble("Ouch! Please stop poking me! 🥺");
    } else if (newCount >= 3) {
      setMascotBubble("Hey! That tickles! 😆");
    } else {
      setMascotBubble("Boop! 🤖");
    }
  };

  // Trigger Confetti explosion
  const triggerConfetti = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    const colors = ['#22c55e', '#3b82f6', '#ec4899', '#eab308', '#a855f7'];
    const newConfetti = Array.from({ length: 40 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      angle: Math.random() * 360,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    setConfetti(newConfetti);
    setTimeout(() => setConfetti([]), 1800);
  };

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/tournaments?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden transition-all duration-700 select-none ${
        rainbowMode 
          ? 'bg-gradient-to-tr from-red-950 via-purple-950 to-blue-950 text-white' 
          : 'bg-[#020817] text-white'
      }`}
    >
      {/* Background Animated Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-40">
        <motion.div 
          animate={{
            scale: [1, 1.2, 0.9, 1],
            x: [0, 40, -30, 0],
            y: [0, -50, 30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/20 blur-[100px]"
        />
        <motion.div 
          animate={{
            scale: [1, 0.9, 1.1, 1],
            x: [0, -60, 40, 0],
            y: [0, 30, -50, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-purple-500/10 blur-[120px]"
        />
      </div>

      {/* Floating Emojis Parallax Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {FLOATING_EMOJIS.map((emoji, index) => (
          <motion.div
            key={index}
            style={{
              x: mousePos.x * (15 + index * 5),
              y: mousePos.y * (15 + index * 5),
            }}
            animate={{
              y: [0, -15, 0],
            }}
            transition={{
              duration: 3 + index,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute text-xl sm:text-2xl opacity-25 filter blur-[0.5px]"
            style={{
              top: `${15 + (index * 12)}%`,
              left: `${8 + (index * 14)}%`,
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      {/* Main Glass Content Card */}
      <div className="relative z-10 max-w-lg w-full mx-auto px-4 py-8 text-center flex flex-col items-center">
        
        {/* Adorable Mascot Box */}
        <div className="relative mb-6 cursor-pointer group" onClick={handleMascotClick}>
          
          {/* Mascot Speech Bubble */}
          <AnimatePresence>
            {mascotBubble && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 10 }}
                className="absolute -top-16 left-1/2 -translate-x-1/2 bg-white text-black text-[11px] font-bold px-3 py-1.5 rounded-2xl shadow-xl whitespace-nowrap z-20 border border-white/20 after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-[6px] after:border-transparent after:border-t-white"
              >
                {mascotBubble}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Robot Mascot */}
          <motion.div
            animate={{
              y: [0, -12, 0],
              rotate: [0, 2, -2, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{
              x: mousePos.x * 20,
              y: mousePos.y * 20,
            }}
            className="w-32 h-32 bg-gradient-to-br from-primary/20 via-primary/30 to-purple-500/20 rounded-[2.5rem] border border-white/10 backdrop-blur-md flex flex-col items-center justify-center p-4 relative shadow-[0_0_50px_rgba(34,197,94,0.15)] group-hover:shadow-[0_0_60px_rgba(34,197,94,0.25)] transition-all duration-300"
          >
            {/* Glowing Face Screen */}
            <div className="w-24 h-16 bg-[#090d16] rounded-2xl border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
              
              {/* Grid scanning effect */}
              <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:6px_6px] pointer-events-none" />

              {/* Eyes Panel */}
              <div className="flex gap-4 items-center z-10">
                {/* Left Eye */}
                <motion.div 
                  style={{
                    x: mousePos.x * 4,
                    y: mousePos.y * 3
                  }}
                  className={`w-4 h-4 rounded-full bg-primary relative flex items-center justify-center shadow-[0_0_12px_rgba(34,197,94,0.8)] transition-all ${
                    isBlinking ? 'h-0.5 my-1.5' : ''
                  }`}
                >
                  {!isBlinking && <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />}
                </motion.div>

                {/* Right Eye */}
                <motion.div 
                  style={{
                    x: mousePos.x * 4,
                    y: mousePos.y * 3
                  }}
                  className={`w-4 h-4 rounded-full bg-primary relative flex items-center justify-center shadow-[0_0_12px_rgba(34,197,94,0.8)] transition-all ${
                    isBlinking ? 'h-0.5 my-1.5' : ''
                  }`}
                >
                  {!isBlinking && <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />}
                </motion.div>
              </div>

              {/* Cute digital blush */}
              <div className="flex justify-between w-20 px-2 mt-1 z-10 pointer-events-none">
                <div className="w-2.5 h-1.5 bg-pink-500/40 rounded-full blur-[1px]" />
                <div className="w-2.5 h-1.5 bg-pink-500/40 rounded-full blur-[1px]" />
              </div>
            </div>

            {/* Little ears / antennas */}
            <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary/40 rounded-l-md border-l border-white/10" />
            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary/40 rounded-r-md border-r border-white/10" />

            {/* Antenna Top */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="w-1 h-3 bg-white/20" />
              <div className="w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
            </div>

            {/* Floating shadow beneath mascot */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-2 bg-black/40 rounded-full blur-[2px] animate-pulse" />
          </motion.div>
        </div>

        {/* Headline & Subtext */}
        <div className="space-y-3 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-primary/80">
            <Sparkles className="h-3 w-3 animate-spin text-primary" />
            Error 404
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-black uppercase tracking-tight italic bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-primary/80">
            Oops! You found the void.
          </h1>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
            The page you were looking for wandered off chasing pixels.
          </p>
        </div>

        {/* Rotating Funny Console Search Status */}
        <div className="h-8 mb-6 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={messageIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className="text-[11px] font-mono text-primary/60 flex items-center gap-2"
            >
              <RefreshCw className="h-3 w-3 animate-spin text-primary" />
              {FUNNY_MESSAGES[messageIndex]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Search Bar Accordion Panel */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleSearchSubmit}
              className="w-full max-w-xs mb-6 overflow-hidden"
            >
              <div className="relative">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tournaments, games..."
                  className="w-full h-10 px-4 pr-10 text-xs bg-black/40 border border-white/10 rounded-xl focus:border-primary/50 focus:outline-none text-white font-medium"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Nav Buttons */}
        <div className="flex flex-wrap gap-2 justify-center w-full max-w-sm mb-12">
          
          {/* Take Me Home Button */}
          <Link href="/welcome" passHref className="w-full sm:w-auto">
            <Button
              variant="default"
              onClick={triggerConfetti}
              className="w-full sm:w-auto h-10 rounded-xl font-black text-xs uppercase tracking-wider bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2 hover:scale-[1.03] transition-all"
            >
              <Home className="h-3.5 w-3.5" />
              Take Me Home
            </Button>
          </Link>

          {/* Search Button */}
          <Button
            variant="outline"
            onClick={() => setSearchOpen(!searchOpen)}
            className={`w-full sm:w-auto h-10 rounded-xl font-black text-xs uppercase tracking-wider border-white/10 flex items-center justify-center gap-2 hover:scale-[1.03] transition-all ${
              searchOpen ? 'bg-white/10 text-white' : 'bg-white/5 text-muted-foreground hover:text-white'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            Search Site
          </Button>

          {/* Go Back Button */}
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="w-full sm:w-auto h-10 rounded-xl font-black text-xs uppercase tracking-wider text-muted-foreground hover:text-white flex items-center justify-center gap-2 hover:scale-[1.03] transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </Button>
        </div>

        {/* Fake Dev Console Easter Egg */}
        <AnimatePresence>
          {showConsole && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm border border-white/10 bg-[#080d1a]/80 backdrop-blur-md rounded-2xl p-4 text-left font-mono text-[10px] text-primary space-y-2 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2 text-muted-foreground">
                <span className="flex items-center gap-1.5"><Terminal className="h-3 w-3" /> System Diagnostics</span>
                <span className="text-[8px] uppercase font-bold tracking-widest text-primary/40">Status: Scanning</span>
              </div>
              <p className="text-white">&gt; searching alternate universe...</p>
              <p>&gt; quantum link status: active</p>
              <p>&gt; warp engine efficiency: 404%</p>
              <p>&gt; error details: page_gone_rogue_seeking_adventure</p>
              <p className="text-yellow-500">&gt; Warning: developer has been notified but is currently eating ramen.</p>
              <p className="text-muted-foreground">&gt; Tip: Press "?" to toggle this window.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help / Footer Hint */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 opacity-30 select-none text-[8px] font-black uppercase tracking-[0.4em] pointer-events-none w-full text-center">
          Tap Mascot · Press "?" for diagnostics · Try Konami Code
        </div>
      </div>

      {/* Confetti Explosion Particles */}
      {confetti.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{ 
            opacity: 1, 
            scale: 0.8,
            left: particle.x,
            top: particle.y
          }}
          animate={{ 
            opacity: 0,
            y: [0, -100 - Math.random() * 150, 100],
            x: [0, (Math.random() - 0.5) * 200],
            rotate: particle.angle * 3,
            scale: [0.8, 1.2, 0]
          }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="fixed w-2 h-2 rounded-sm pointer-events-none z-50"
          style={{ backgroundColor: particle.color }}
        />
      ))}
    </div>
  );
}
