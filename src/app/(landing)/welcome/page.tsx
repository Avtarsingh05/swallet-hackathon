import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/ui/animated-section";
import { Trophy, Users, Coins, Shield, Zap, ChevronRight, Star, Gamepad2, Flame, Download } from "lucide-react";
import BorderGlow from "@/components/ui/BorderGlow";
import DotGrid from "@/components/ui/DotGrid";
import GradientText from "@/components/ui/GradientText";

function GlobalStyles() {
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Inter:wght@400;500;600;700;800;900&display=swap');
    .se-bg{background-color:#020817;position:relative;}
    @keyframes orb-float{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-40px) scale(1.08)}66%{transform:translate(-20px,20px) scale(0.95)}}
    @keyframes orb-float-alt{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-40px,30px) scale(1.1)}66%{transform:translate(25px,-20px) scale(0.92)}}
    @keyframes orb-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-25px)}}
    .orb{position:absolute;border-radius:50%;filter:blur(80px);pointer-events:none;z-index:0;}
    .orb-d1{width:700px;height:700px;background:radial-gradient(circle,rgba(139,92,246,0.3) 0%,transparent 70%);top:-200px;left:-200px;animation:orb-float 14s ease-in-out infinite;}
    .orb-d2{width:600px;height:600px;background:radial-gradient(circle,rgba(236,72,153,0.22) 0%,transparent 70%);bottom:-100px;right:-150px;animation:orb-float-alt 11s ease-in-out infinite;}
    .orb-d3{width:400px;height:400px;background:radial-gradient(circle,rgba(6,182,212,0.18) 0%,transparent 70%);top:40%;right:20%;animation:orb-drift 9s ease-in-out infinite 2s;}
    .grad-text{background:linear-gradient(135deg,#a78bfa 0%,#ec4899 50%,#06b6d4 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .grad-text-gold{background:linear-gradient(135deg,#fbbf24 0%,#f59e0b 50%,#fde68a 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .live-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 18px;border-radius:999px;background:rgba(139,92,246,0.12);border:1px solid rgba(139,92,246,0.4);box-shadow:0 0 20px rgba(139,92,246,0.25),inset 0 1px 0 rgba(255,255,255,0.08);backdrop-filter:blur(8px);}
    .live-dot{width:8px;height:8px;border-radius:50%;background:#a78bfa;box-shadow:0 0 8px #a78bfa,0 0 16px #a78bfa;animation:pulse-dot 1.4s ease-in-out infinite;flex-shrink:0;}
    @keyframes pulse-dot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(0.75)}}
    .glass-card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:24px;transition:border-color 0.3s,box-shadow 0.3s,transform 0.3s;}
    .glass-card:hover{border-color:rgba(139,92,246,0.4);box-shadow:0 0 30px rgba(139,92,246,0.15);transform:translateY(-4px);}
    .glass-card-pink:hover{border-color:rgba(236,72,153,0.4);box-shadow:0 0 30px rgba(236,72,153,0.15);}
    .glass-card-cyan:hover{border-color:rgba(6,182,212,0.4);box-shadow:0 0 30px rgba(6,182,212,0.15);}
    .stat-num{font-family:'Orbitron',monospace;font-weight:900;font-size:2.8rem;line-height:1;background:linear-gradient(135deg,#fff 0%,#a78bfa 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;filter:drop-shadow(0 0 12px rgba(139,92,246,0.5));}
    .stat-num-pink{background:linear-gradient(135deg,#fff 0%,#ec4899 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;filter:drop-shadow(0 0 12px rgba(236,72,153,0.5));}
    .stat-num-cyan{background:linear-gradient(135deg,#fff 0%,#06b6d4 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;filter:drop-shadow(0 0 12px rgba(6,182,212,0.5));}
    .icon-wrap-purple{background:rgba(139,92,246,0.12);border:1px solid rgba(139,92,246,0.3);box-shadow:0 0 20px rgba(139,92,246,0.2);padding:14px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:20px;}
    .icon-wrap-pink{background:rgba(236,72,153,0.12);border:1px solid rgba(236,72,153,0.3);box-shadow:0 0 20px rgba(236,72,153,0.2);padding:14px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:20px;}
    .icon-wrap-cyan{background:rgba(6,182,212,0.12);border:1px solid rgba(6,182,212,0.3);box-shadow:0 0 20px rgba(6,182,212,0.2);padding:14px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:20px;}
    .ticker-outer{width:100%;overflow:hidden;background:linear-gradient(90deg,rgba(139,92,246,0.08) 0%,rgba(236,72,153,0.06) 50%,rgba(6,182,212,0.08) 100%);border-top:1px solid rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.06);padding:14px 0;position:relative;}
    .ticker-outer::before,.ticker-outer::after{content:'';position:absolute;top:0;bottom:0;width:80px;z-index:2;pointer-events:none;}
    .ticker-outer::before{left:0;background:linear-gradient(90deg,#020817 0%,transparent 100%);}
    .ticker-outer::after{right:0;background:linear-gradient(270deg,#020817 0%,transparent 100%);}
    .ticker-track{display:flex;animation:ticker-scroll 28s linear infinite;width:max-content;}
    .ticker-track:hover{animation-play-state:paused;}
    @keyframes ticker-scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
    .ticker-item{display:inline-flex;align-items:center;gap:10px;padding:0 36px;white-space:nowrap;font-size:0.78rem;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.5);transition:color 0.2s;}
    .ticker-item:hover{color:rgba(167,139,250,0.9);}
    .ticker-dot{width:5px;height:5px;border-radius:50%;background:rgba(139,92,246,0.6);flex-shrink:0;}
    .hero-title{font-family:'Orbitron','Inter',monospace;font-weight:900;letter-spacing:-0.02em;line-height:1.05;}
    .cta-glow{box-shadow:0 0 30px rgba(139,92,246,0.45),0 0 60px rgba(139,92,246,0.2);transition:box-shadow 0.3s,transform 0.2s;}
    .cta-glow:hover{box-shadow:0 0 45px rgba(139,92,246,0.65),0 0 90px rgba(139,92,246,0.3);transform:translateY(-2px);}
    .feat-top-purple{border-top:2px solid rgba(139,92,246,0.6);}
    .feat-top-pink{border-top:2px solid rgba(236,72,153,0.6);}
    .feat-top-cyan{border-top:2px solid rgba(6,182,212,0.6);}
    .star-gold{color:#fbbf24;fill:#fbbf24;}
    .testi-card{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:24px;padding:32px;position:relative;overflow:hidden;transition:border-color 0.3s,box-shadow 0.3s;}
    .testi-card:hover{border-color:rgba(139,92,246,0.3);box-shadow:0 0 25px rgba(139,92,246,0.1);}
    .avatar-purple{width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,rgba(139,92,246,0.3),rgba(139,92,246,0.1));border:2px solid rgba(139,92,246,0.5);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.1rem;color:#a78bfa;box-shadow:0 0 12px rgba(139,92,246,0.3);flex-shrink:0;}
    .avatar-pink{width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,rgba(236,72,153,0.3),rgba(236,72,153,0.1));border:2px solid rgba(236,72,153,0.5);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.1rem;color:#ec4899;box-shadow:0 0 12px rgba(236,72,153,0.3);flex-shrink:0;}
    .divider-grad{height:1px;background:linear-gradient(90deg,transparent,rgba(139,92,246,0.4) 30%,rgba(236,72,153,0.4) 70%,transparent);}
    .final-cta-bg{background:radial-gradient(ellipse 80% 60% at 50% 50%,rgba(139,92,246,0.15) 0%,transparent 70%);border-top:1px solid rgba(139,92,246,0.15);border-bottom:1px solid rgba(139,92,246,0.08);}
    .sticky-bar{position:fixed;bottom:0;left:0;right:0;padding:12px 16px;background:rgba(2,8,23,0.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid rgba(139,92,246,0.2);z-index:50;}
    .section-label{display:inline-flex;align-items:center;gap:10px;font-size:0.72rem;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#a78bfa;margin-bottom:16px;}
    .section-label-line{display:inline-block;width:40px;height:1px;background:rgba(139,92,246,0.35);}
    .hero-border-top{position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent 0%,#a78bfa 30%,#ec4899 70%,transparent 100%);opacity:0.7;z-index:2;}
    .tagline-underline{position:relative;display:inline-block;}
    .tagline-underline::after{content:'';position:absolute;bottom:-4px;left:0;width:100%;height:2px;background:linear-gradient(90deg,#a78bfa,#ec4899);border-radius:2px;transform:scaleX(0);transform-origin:left;animation:underline-in 0.8s 1.2s ease forwards;}
    @keyframes underline-in{to{transform:scaleX(1);}}
  `;
  return <style>{css}</style>;
}

const GAMES = ["FREE FIRE","BGMI","COD MOBILE","CLASH ROYALE","PUBG MOBILE","VALORANT MOBILE","CLASH OF CLANS","POKEMON UNITE","MOBILE LEGENDS","BRAWL STARS"];

function GamesTicker() {
  const doubled = [...GAMES, ...GAMES];
  return (
    <div>
      <p style={{textAlign:"center",padding:"10px 0 6px",fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase",color:"rgba(255,255,255,0.22)",background:"#020817"}}>
        TRUSTED GAMES
      </p>
      <div className="ticker-outer">
        <div className="ticker-track">
          {doubled.map((game, i) => (
            <span key={i} className="ticker-item">
              <span className="ticker-dot" />
              {game}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function DesktopWelcomeView() {
  return (
    <div className="flex flex-col items-center se-bg">
      <section style={{position:"relative",width:"100%",minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",overflow:"hidden"}}>
        <div style={{position: "absolute", inset: 0, zIndex: 0}}>
          <DotGrid
            dotSize={5}
            gap={20}
            baseColor="#110d21"
            activeColor="#a78bfa"
            proximity={100}
            shockRadius={150}
            shockStrength={3}
            style={{}}
          />
        </div>
        <div className="hero-border-top" />
        <div className="orb orb-d1" />
        <div className="orb orb-d2" />
        <div className="orb orb-d3" />
        <div className="container" style={{padding:"160px 24px 120px",textAlign:"center",position:"relative",zIndex:1}}>
          <AnimatedSection direction="up" delay={0.1}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:"32px"}}>
              <div className="live-badge">
                <span className="live-dot" />
                <span style={{fontSize:"0.75rem",fontWeight:800,letterSpacing:"0.14em",textTransform:"uppercase",color:"#c4b5fd"}}>LIVE NOW</span>
                <span style={{fontSize:"0.75rem",fontWeight:800,color:"rgba(255,255,255,0.3)"}}>|</span>
                <span style={{fontSize:"0.75rem",fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase",color:"rgba(255,255,255,0.6)"}}>20+ Tournaments</span>
                <Flame style={{width:14,height:14,color:"#ec4899"}} />
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.25}>
            <h1 style={{fontSize:"clamp(4rem, 8vw, 7rem)",marginBottom:"16px"}}>
              <GradientText
                colors={["#40ffaa", "#4079ff", "#40ffaa", "#4079ff", "#40ffaa"]}
                animationSpeed={3}
                showBorder={false}
                className="hero-title inline-block"
              >
                SKILL ERA
              </GradientText>
            </h1>
            <p className="hero-title" style={{fontSize:"clamp(1.4rem, 3vw, 2.2rem)",letterSpacing:"0.1em",color:"rgba(255,255,255,0.85)",marginBottom:"28px"}}>
              <span className="tagline-underline grad-text">Compete. Win. Rise.</span>
            </p>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.4}>
            <p style={{fontSize:"1.2rem",color:"rgba(255,255,255,0.42)",maxWidth:"640px",margin:"0 auto 52px",lineHeight:1.7,fontWeight:500}}>
              {"India's most competitive mobile esports platform. Prove your skill and earn "}
              <span style={{color:"#fbbf24",fontWeight:700}}>real cash rewards</span>.
            </p>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.55}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"16px",flexWrap:"wrap"}}>
              <Link href="/download">
                <BorderGlow className="inline-block" borderRadius={999} glowColor="320 80 50" edgeSensitivity={50} glowRadius={20} glowIntensity={0.8} backgroundColor="transparent">
                  <Button variant="neon" size="lg" className="cta-glow relative" style={{height:"60px",padding:"0 36px",fontSize:"1.05rem",borderRadius:"999px",fontWeight:800,letterSpacing:"0.04em",display:"inline-flex",alignItems:"center",gap:"10px",zIndex:10}}>
                    <Download style={{width:18,height:18}} />
                    Download App Now
                  </Button>
                </BorderGlow>
              </Link>
              <Link href="/tournaments">
                <BorderGlow className="inline-block" borderRadius={999} glowColor="192 100 64" edgeSensitivity={50} glowRadius={20} glowIntensity={0.6} backgroundColor="transparent">
                  <Button variant="outline" size="lg" className="relative" style={{height:"60px",padding:"0 32px",fontSize:"1.05rem",borderRadius:"999px",fontWeight:700,borderColor:"rgba(255,255,255,0.15)",background:"rgba(255,255,255,0.04)",color:"rgba(255,255,255,0.85)",display:"inline-flex",alignItems:"center",gap:"8px",zIndex:10}}>
                    View Tournaments <ChevronRight style={{width:18,height:18}} />
                  </Button>
                </BorderGlow>
              </Link>
            </div>
          </AnimatedSection>
        </div>
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:"100px",background:"linear-gradient(to bottom, transparent, #020817)",zIndex:1}} />
      </section>

      <div style={{width:"100%",zIndex:2}}><GamesTicker /></div>

      <section style={{width:"100%",padding:"96px 0"}}>
        <div className="container" style={{padding:"0 24px"}}>
          <AnimatedSection direction="up">
            <div style={{textAlign:"center",marginBottom:"56px"}}>
              <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
                <span className="section-label-line" />Platform Numbers<span className="section-label-line" />
              </div>
              <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"clamp(1.8rem, 3.5vw, 3rem)",fontWeight:900,color:"#ffffff"}}>
                Numbers That <span className="grad-text">{"Don't Lie"}</span>
              </h2>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <AnimatedSection direction="up" delay={0.1}>
              <div className="glass-card" style={{padding:"40px 32px",textAlign:"center",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:"2px",background:"linear-gradient(90deg, transparent, rgba(139,92,246,0.8), transparent)"}} />
                <div className="icon-wrap-purple" style={{margin:"0 auto"}}><Users style={{width:28,height:28,color:"#a78bfa"}} /></div>
                <div className="stat-num" style={{display:"block",marginBottom:"10px"}}>100+</div>
                <p style={{fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:"rgba(255,255,255,0.38)"}}>Active Players</p>
              </div>
            </AnimatedSection>
            <AnimatedSection direction="up" delay={0.2}>
              <div className="glass-card glass-card-pink" style={{padding:"40px 32px",textAlign:"center",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:"2px",background:"linear-gradient(90deg, transparent, rgba(236,72,153,0.8), transparent)"}} />
                <div className="icon-wrap-pink" style={{margin:"0 auto"}}><Trophy style={{width:28,height:28,color:"#ec4899"}} /></div>
                <div className="stat-num stat-num-pink" style={{display:"block",marginBottom:"10px"}}>20+</div>
                <p style={{fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:"rgba(255,255,255,0.38)"}}>Daily Tournaments</p>
              </div>
            </AnimatedSection>
            <AnimatedSection direction="up" delay={0.3}>
              <div className="glass-card glass-card-cyan" style={{padding:"40px 32px",textAlign:"center",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:"2px",background:"linear-gradient(90deg, transparent, rgba(6,182,212,0.8), transparent)"}} />
                <div className="icon-wrap-cyan" style={{margin:"0 auto"}}><Coins style={{width:28,height:28,color:"#06b6d4"}} /></div>
                <div className="stat-num stat-num-cyan" style={{display:"block",marginBottom:"10px"}}>Rs. 10k+</div>
                <p style={{fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:"rgba(255,255,255,0.38)"}}>Rewards Distributed</p>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      <div className="container" style={{padding:"0 24px"}}><div className="divider-grad" /></div>

      <section style={{width:"100%",padding:"112px 0"}}>
        <div className="container" style={{padding:"0 24px"}}>
          <AnimatedSection direction="up">
            <div style={{textAlign:"center",marginBottom:"64px"}}>
              <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
                <span className="section-label-line" />Why SkillEra<span className="section-label-line" />
              </div>
              <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"clamp(1.8rem, 3.5vw, 3rem)",fontWeight:900,color:"#ffffff"}}>
                Built for <span className="grad-text">Champions</span>
              </h2>
              <p style={{color:"rgba(255,255,255,0.38)",maxWidth:"520px",margin:"16px auto 0",fontSize:"1.05rem",lineHeight:1.6}}>Every feature engineered for the competitive edge you deserve.</p>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <AnimatedSection direction="up" delay={0.1}>
              <div className="glass-card feat-top-purple" style={{padding:"36px 32px",height:"100%"}}>
                <div className="icon-wrap-purple"><Shield style={{width:26,height:26,color:"#a78bfa"}} /></div>
                <h3 style={{fontSize:"1.2rem",fontWeight:800,color:"#ffffff",marginBottom:"12px"}}>100% Secure</h3>
                <p style={{color:"rgba(255,255,255,0.42)",lineHeight:1.7,fontSize:"0.95rem"}}>State-of-the-art anti-cheat system ensuring absolutely fair play for every competitor.</p>
              </div>
            </AnimatedSection>
            <AnimatedSection direction="up" delay={0.2}>
              <div className="glass-card glass-card-pink feat-top-pink" style={{padding:"36px 32px",height:"100%"}}>
                <div className="icon-wrap-pink"><Zap style={{width:26,height:26,color:"#ec4899"}} /></div>
                <h3 style={{fontSize:"1.2rem",fontWeight:800,color:"#ffffff",marginBottom:"12px"}}>Instant Withdrawals</h3>
                <p style={{color:"rgba(255,255,255,0.42)",lineHeight:1.7,fontSize:"0.95rem"}}>Winnings transferred directly to your bank account in seconds, 24 hours a day.</p>
              </div>
            </AnimatedSection>
            <AnimatedSection direction="up" delay={0.3}>
              <div className="glass-card glass-card-cyan feat-top-cyan" style={{padding:"36px 32px",height:"100%"}}>
                <div className="icon-wrap-cyan"><Gamepad2 style={{width:26,height:26,color:"#06b6d4"}} /></div>
                <h3 style={{fontSize:"1.2rem",fontWeight:800,color:"#ffffff",marginBottom:"12px"}}>Multiple Games</h3>
                <p style={{color:"rgba(255,255,255,0.42)",lineHeight:1.7,fontSize:"0.95rem"}}>Compete across all top mobile esports titles - FREE FIRE, BGMI, COD Mobile and more.</p>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      <div className="container" style={{padding:"0 24px"}}><div className="divider-grad" /></div>

      <section style={{width:"100%",padding:"112px 0"}}>
        <div className="container" style={{padding:"0 24px"}}>
          <AnimatedSection direction="up">
            <div style={{textAlign:"center",marginBottom:"64px"}}>
              <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
                <span className="section-label-line" />Player Stories<span className="section-label-line" />
              </div>
              <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"clamp(1.8rem, 3.5vw, 3rem)",fontWeight:900,color:"#ffffff"}}>
                Voices of <span className="grad-text">Victory</span>
              </h2>
            </div>
          </AnimatedSection>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2, 1fr)",gap:"32px",maxWidth:"900px",margin:"0 auto"}}>
            <AnimatedSection direction="left" delay={0.2}>
              <div className="testi-card">
                <div style={{display:"flex",gap:"4px",marginBottom:"20px"}}>
                  {[1,2,3,4,5].map((s) => <Star key={s} className="star-gold" style={{width:18,height:18}} />)}
                </div>
                <p style={{fontSize:"1.05rem",color:"rgba(255,255,255,0.85)",lineHeight:1.7,fontStyle:"italic",marginBottom:"24px"}}>
                  {"\"SkillEra completely changed my gaming career. The daily tournaments are super competitive and the payout is instant!\""}
                </p>
                <div style={{display:"flex",alignItems:"center",gap:"14px"}}>
                  <div className="avatar-purple">R</div>
                  <div>
                    <h4 style={{fontWeight:800,color:"#ffffff",fontSize:"0.95rem"}}>Rahul G.</h4>
                    <p style={{fontSize:"0.8rem",color:"#a78bfa",fontWeight:600}}>Pro Player - FREE FIRE</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
            <AnimatedSection direction="right" delay={0.4}>
              <div className="testi-card">
                <div style={{display:"flex",gap:"4px",marginBottom:"20px"}}>
                  {[1,2,3,4,5].map((s) => <Star key={s} className="star-gold" style={{width:18,height:18}} />)}
                </div>
                <p style={{fontSize:"1.05rem",color:"rgba(255,255,255,0.85)",lineHeight:1.7,fontStyle:"italic",marginBottom:"24px"}}>
                  {"\"The UI is incredibly smooth and the support team is always there. Best esports app in India right now - period.\""}
                </p>
                <div style={{display:"flex",alignItems:"center",gap:"14px"}}>
                  <div className="avatar-pink">A</div>
                  <div>
                    <h4 style={{fontWeight:800,color:"#ffffff",fontSize:"0.95rem"}}>Aman S.</h4>
                    <p style={{fontSize:"0.8rem",color:"#ec4899",fontWeight:600}}>Casual Gamer - BGMI</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      <section className="final-cta-bg" style={{width:"100%",padding:"128px 0",position:"relative"}}>
        <div className="orb" style={{width:"600px",height:"600px",background:"radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)",top:"50%",left:"50%",transform:"translate(-50%, -50%)",animation:"orb-drift 10s ease-in-out infinite"}} />
        <div className="container" style={{padding:"0 24px",textAlign:"center",position:"relative",zIndex:1}}>
          <AnimatedSection direction="up">
            <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center",marginBottom:"16px"}}>
              <span className="section-label-line" />Get Started Today<span className="section-label-line" />
            </div>
            <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"clamp(2rem, 5vw, 4.5rem)",fontWeight:900,color:"#ffffff",lineHeight:1.1,marginBottom:"20px"}}>
              Ready to Start <span className="grad-text">Winning?</span>
            </h2>
            <p style={{color:"rgba(255,255,255,0.42)",maxWidth:"560px",margin:"0 auto 44px",fontSize:"1.1rem",lineHeight:1.6}}>
              {"Download the SkillEra app today and get a "}
              <span className="grad-text-gold" style={{fontWeight:800}}>Rs. 50 signup bonus</span>
              {" to play your first tournament!"}
            </p>
            <Link href="/download">
              <BorderGlow className="inline-block" borderRadius={999} glowColor="320 80 50" edgeSensitivity={50} glowRadius={20} glowIntensity={0.8} backgroundColor="transparent">
                <Button variant="neon" size="lg" className="cta-glow relative" style={{height:"68px",padding:"0 52px",fontSize:"1.1rem",borderRadius:"999px",fontWeight:900,letterSpacing:"0.06em",textTransform:"uppercase",display:"inline-flex",alignItems:"center",gap:"12px",zIndex:10}}>
                  <Download style={{width:20,height:20}} />
                  Download Now
                </Button>
              </BorderGlow>
            </Link>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}

function MobileWelcomeView() {
  return (
    <div className="flex flex-col se-bg" style={{minHeight:"100vh"}}>
      <section style={{position:"relative",width:"100%",paddingTop:"96px",paddingBottom:"56px",paddingLeft:"20px",paddingRight:"20px",display:"flex",flexDirection:"column",alignItems:"center",textAlign:"center",overflow:"hidden"}}>
        <div style={{position: "absolute", inset: 0, zIndex: 0}}>
          <DotGrid
            dotSize={4}
            gap={16}
            baseColor="#110d21"
            activeColor="#a78bfa"
            proximity={80}
            shockRadius={100}
            shockStrength={2}
            style={{}}
          />
        </div>
        <div className="hero-border-top" />
        <div className="orb" style={{width:"300px",height:"300px",background:"radial-gradient(circle, rgba(139,92,246,0.35) 0%, transparent 70%)",top:"-60px",right:"-80px",filter:"blur(60px)",animation:"orb-float 10s ease-in-out infinite"}} />
        <div className="orb" style={{width:"250px",height:"250px",background:"radial-gradient(circle, rgba(236,72,153,0.28) 0%, transparent 70%)",bottom:"0",left:"-60px",filter:"blur(60px)",animation:"orb-float-alt 9s ease-in-out infinite"}} />

        <AnimatedSection direction="up" delay={0.1}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:"28px"}}>
            <div className="live-badge">
              <span className="live-dot" />
              <span style={{fontSize:"0.68rem",fontWeight:800,letterSpacing:"0.14em",textTransform:"uppercase",color:"#c4b5fd"}}>LIVE NOW</span>
              <span style={{fontSize:"0.68rem",fontWeight:800,color:"rgba(255,255,255,0.3)"}}>|</span>
              <span style={{fontSize:"0.68rem",fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase",color:"rgba(255,255,255,0.55)"}}>20+ Tournaments</span>
              <Flame style={{width:12,height:12,color:"#ec4899"}} />
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <h1 style={{fontSize:"3rem",marginBottom:"8px"}}>
            <GradientText
              colors={["#40ffaa", "#4079ff", "#40ffaa", "#4079ff", "#40ffaa"]}
              animationSpeed={3}
              showBorder={false}
              className="hero-title inline-block"
            >
              SKILL ERA
            </GradientText>
          </h1>
          <p className="hero-title" style={{fontSize:"1.1rem",letterSpacing:"0.1em",color:"rgba(255,255,255,0.8)",marginBottom:"20px"}}>
            <span className="tagline-underline grad-text">Compete. Win. Rise.</span>
          </p>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.3}>
          <p style={{fontSize:"0.9rem",color:"rgba(255,255,255,0.38)",maxWidth:"280px",margin:"0 auto 36px",lineHeight:1.7}}>
            {"India's #1 mobile esports platform with "}
            <span style={{color:"#fbbf24",fontWeight:700}}>real cash prizes</span>.
          </p>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.4} className="w-full">
          <div style={{display:"flex",flexDirection:"column",gap:"12px",width:"100%",maxWidth:"340px",margin:"0 auto"}}>
            <Link href="/download" style={{width:"100%"}}>
              <BorderGlow className="w-full" borderRadius={16} glowColor="320 80 50" edgeSensitivity={50} glowRadius={15} glowIntensity={0.6} backgroundColor="transparent">
                <Button variant="neon" className="cta-glow relative" style={{width:"100%",height:"58px",fontSize:"0.92rem",fontWeight:900,borderRadius:"16px",letterSpacing:"0.06em",textTransform:"uppercase",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",zIndex:10}}>
                  <Download style={{width:17,height:17}} />
                  Download App
                </Button>
              </BorderGlow>
            </Link>
            <Link href="/tournaments" style={{width:"100%"}}>
              <BorderGlow className="w-full" borderRadius={16} glowColor="192 100 64" edgeSensitivity={50} glowRadius={15} glowIntensity={0.6} backgroundColor="transparent">
                <Button variant="outline" className="relative" style={{width:"100%",height:"58px",fontSize:"0.92rem",fontWeight:700,borderRadius:"16px",borderColor:"rgba(255,255,255,0.12)",background:"rgba(255,255,255,0.04)",color:"rgba(255,255,255,0.8)",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",zIndex:10}}>
                  View Tournaments
                  <ChevronRight style={{width:17,height:17}} />
                </Button>
              </BorderGlow>
            </Link>
          </div>
        </AnimatedSection>
      </section>

      <GamesTicker />

      <section style={{width:"100%",padding:"40px 16px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",maxWidth:"400px",margin:"0 auto"}}>
          <AnimatedSection direction="up" delay={0.1}>
            <div className="glass-card" style={{padding:"24px 16px",textAlign:"center",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:"1.5px",background:"linear-gradient(90deg, transparent, rgba(139,92,246,0.7), transparent)"}} />
              <div className="icon-wrap-purple" style={{padding:"10px",margin:"0 auto"}}><Users style={{width:20,height:20,color:"#a78bfa"}} /></div>
              <div className="stat-num" style={{fontSize:"1.8rem",display:"block",marginBottom:"4px"}}>100+</div>
              <p style={{fontSize:"0.63rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"rgba(255,255,255,0.32)"}}>Players</p>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.2}>
            <div className="glass-card glass-card-cyan" style={{padding:"24px 16px",textAlign:"center",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:"1.5px",background:"linear-gradient(90deg, transparent, rgba(6,182,212,0.7), transparent)"}} />
              <div className="icon-wrap-cyan" style={{padding:"10px",margin:"0 auto"}}><Coins style={{width:20,height:20,color:"#06b6d4"}} /></div>
              <div className="stat-num stat-num-cyan" style={{fontSize:"1.8rem",display:"block",marginBottom:"4px"}}>10k+</div>
              <p style={{fontSize:"0.63rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"rgba(255,255,255,0.32)"}}>Rewards</p>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.3} className="col-span-2">
            <div className="glass-card glass-card-pink" style={{padding:"20px 24px",display:"flex",alignItems:"center",gap:"20px",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:"1.5px",background:"linear-gradient(90deg, transparent, rgba(236,72,153,0.7), transparent)"}} />
              <div className="icon-wrap-pink" style={{padding:"12px",flexShrink:0}}><Trophy style={{width:22,height:22,color:"#ec4899"}} /></div>
              <div>
                <div className="stat-num stat-num-pink" style={{fontSize:"2.2rem",display:"block",lineHeight:1}}>20+</div>
                <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"rgba(255,255,255,0.32)",marginTop:"4px"}}>Daily Tournaments</p>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section style={{width:"100%",padding:"40px 16px"}}>
        <AnimatedSection direction="up">
          <div style={{textAlign:"center",marginBottom:"28px"}}>
            <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
              <span className="section-label-line" />Why SkillEra<span className="section-label-line" />
            </div>
            <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"1.45rem",fontWeight:900,color:"#ffffff"}}>
              Built for <span className="grad-text">Champions</span>
            </h2>
          </div>
        </AnimatedSection>
        <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
          <AnimatedSection direction="left" delay={0.1}>
            <div className="glass-card feat-top-purple" style={{padding:"18px 20px",display:"flex",alignItems:"center",gap:"16px"}}>
              <div className="icon-wrap-purple" style={{padding:"12px",flexShrink:0,marginBottom:0}}><Shield style={{width:22,height:22,color:"#a78bfa"}} /></div>
              <div>
                <h3 style={{fontSize:"0.98rem",fontWeight:800,color:"#ffffff",marginBottom:"4px"}}>100% Secure</h3>
                <p style={{fontSize:"0.8rem",color:"rgba(255,255,255,0.38)",lineHeight:1.5}}>State-of-the-art anti-cheat ensuring fair play.</p>
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="right" delay={0.2}>
            <div className="glass-card glass-card-pink feat-top-pink" style={{padding:"18px 20px",display:"flex",alignItems:"center",gap:"16px"}}>
              <div className="icon-wrap-pink" style={{padding:"12px",flexShrink:0,marginBottom:0}}><Zap style={{width:22,height:22,color:"#ec4899"}} /></div>
              <div>
                <h3 style={{fontSize:"0.98rem",fontWeight:800,color:"#ffffff",marginBottom:"4px"}}>Instant Withdrawals</h3>
                <p style={{fontSize:"0.8rem",color:"rgba(255,255,255,0.38)",lineHeight:1.5}}>24/7 immediate transfer to your bank account.</p>
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="left" delay={0.3}>
            <div className="glass-card glass-card-cyan feat-top-cyan" style={{padding:"18px 20px",display:"flex",alignItems:"center",gap:"16px"}}>
              <div className="icon-wrap-cyan" style={{padding:"12px",flexShrink:0,marginBottom:0}}><Gamepad2 style={{width:22,height:22,color:"#06b6d4"}} /></div>
              <div>
                <h3 style={{fontSize:"0.98rem",fontWeight:800,color:"#ffffff",marginBottom:"4px"}}>Multiple Games</h3>
                <p style={{fontSize:"0.8rem",color:"rgba(255,255,255,0.38)",lineHeight:1.5}}>All top mobile esports titles in one single app.</p>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section style={{width:"100%",padding:"40px 16px 80px",background:"rgba(255,255,255,0.015)",borderTop:"1px solid rgba(255,255,255,0.05)"}}>
        <AnimatedSection direction="up">
          <div style={{textAlign:"center",marginBottom:"28px"}}>
            <div className="section-label" style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
              <span className="section-label-line" />Player Stories<span className="section-label-line" />
            </div>
            <h2 style={{fontFamily:"'Orbitron', monospace",fontSize:"1.35rem",fontWeight:900,color:"#ffffff"}}>
              Voices of <span className="grad-text">Victory</span>
            </h2>
          </div>
        </AnimatedSection>
        <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
          <AnimatedSection direction="up" delay={0.1}>
            <div className="testi-card" style={{padding:"22px 18px"}}>
              <div style={{display:"flex",gap:"3px",marginBottom:"14px"}}>
                {[1,2,3,4,5].map((s) => <Star key={s} className="star-gold" style={{width:15,height:15}} />)}
              </div>
              <p style={{fontSize:"0.88rem",color:"rgba(255,255,255,0.8)",lineHeight:1.65,fontStyle:"italic",marginBottom:"16px"}}>
                {"\"The daily tournaments are super competitive and the payout is instant!\""}
              </p>
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <div className="avatar-purple" style={{width:"40px",height:"40px",fontSize:"0.88rem"}}>R</div>
                <div>
                  <h4 style={{fontWeight:800,color:"#ffffff",fontSize:"0.83rem"}}>Rahul G.</h4>
                  <p style={{fontSize:"0.7rem",color:"#a78bfa",fontWeight:600}}>Pro Player - FREE FIRE</p>
                </div>
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection direction="up" delay={0.2}>
            <div className="testi-card" style={{padding:"22px 18px"}}>
              <div style={{display:"flex",gap:"3px",marginBottom:"14px"}}>
                {[1,2,3,4,5].map((s) => <Star key={s} className="star-gold" style={{width:15,height:15}} />)}
              </div>
              <p style={{fontSize:"0.88rem",color:"rgba(255,255,255,0.8)",lineHeight:1.65,fontStyle:"italic",marginBottom:"16px"}}>
                {"\"The UI is incredibly smooth and the support team is always there. Best esports app in India.\""}
              </p>
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <div className="avatar-pink" style={{width:"40px",height:"40px",fontSize:"0.88rem"}}>A</div>
                <div>
                  <h4 style={{fontWeight:800,color:"#ffffff",fontSize:"0.83rem"}}>Aman S.</h4>
                  <p style={{fontSize:"0.7rem",color:"#ec4899",fontWeight:600}}>Casual Gamer - BGMI</p>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <div className="sticky-bar">
        <Link href="/download" style={{display:"block",width:"100%"}}>
          <BorderGlow className="w-full" borderRadius={14} glowColor="320 80 50" edgeSensitivity={50} glowRadius={15} glowIntensity={0.6} backgroundColor="transparent">
            <Button variant="neon" className="cta-glow relative" style={{width:"100%",height:"54px",fontSize:"0.88rem",fontWeight:900,borderRadius:"14px",letterSpacing:"0.08em",textTransform:"uppercase",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",zIndex:10}}>
              <Download style={{width:17,height:17}} />
              Download App Now
            </Button>
          </BorderGlow>
        </Link>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="w-full relative pb-24 md:pb-0">
      <GlobalStyles />
      <div className="block md:hidden">
        <MobileWelcomeView />
      </div>
      <div className="hidden md:block">
        <DesktopWelcomeView />
      </div>
    </main>
  );
}
