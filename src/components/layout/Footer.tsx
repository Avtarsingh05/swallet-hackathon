import Link from "next/link";
import { Gamepad2, MessageSquare, Camera, Video, MessagesSquare } from "lucide-react";

const FOOTER_LINKS = [
  {
    title: "Platform",
    links: [
      { name: "Tournaments", path: "/tournaments" },
      { name: "How It Works", path: "/how-it-works" },
      { name: "Features", path: "/features" },
      { name: "Download App", path: "/download" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About Us", path: "/about" },
      { name: "Contact Us", path: "/contact" },
      { name: "Support Center", path: "/support-center" },
      { name: "Community", path: "/community" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", path: "/privacy-policy" },
      { name: "Terms & Conditions", path: "/terms-and-conditions" },
      { name: "Responsible Gaming", path: "/responsible-gaming" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-card py-12">
      <div className="container px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          <div className="lg:col-span-2">
            <Link href="/welcome" className="flex items-center gap-2 mb-4">
              <Gamepad2 className="h-8 w-8 text-primary" />
              <span className="font-headline text-2xl font-bold tracking-tight text-white neon-glow">
                SkillEra
              </span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              India's Next Generation Gaming Tournament Platform. Compete in daily tournaments, win real cash prizes, and rise to the top of the leaderboards.
            </p>
            <div className="flex items-center gap-4">
              <Link href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors">
                <MessageSquare className="h-5 w-5" />
              </Link>
              <Link href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors">
                <Camera className="h-5 w-5" />
              </Link>
              <Link href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors">
                <Video className="h-5 w-5" />
              </Link>
              <Link href="/community" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors">
                <MessagesSquare className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h3 className="font-headline font-semibold text-white mb-4">
                {group.title}
              </h3>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.path}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>
        
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} SkillEra. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">18+ Only. Play Responsibly.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

