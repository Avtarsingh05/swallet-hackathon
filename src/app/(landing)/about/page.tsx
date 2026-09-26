import { AnimatedSection } from "@/components/ui/animated-section";

export default function AboutPage() {
  return (
    <div className="container px-4 py-32 max-w-4xl mx-auto">
      <AnimatedSection>
        <h1 className="font-headline text-4xl md:text-5xl font-bold mb-8 text-white">About SkillEra</h1>
        <div className="prose prose-invert prose-lg max-w-none">
          <p className="text-muted-foreground">
            SkillEra was founded with a single mission: to provide Indian gamers with a fair, competitive, and rewarding platform to showcase their skills. We believe that gaming is more than just a hobby—it's a passion, a lifestyle, and for many, a legitimate career path.
          </p>
          <h2 className="text-white mt-8 mb-4 text-2xl font-bold">Our Vision</h2>
          <p className="text-muted-foreground">
            To become the premier destination for mobile esports in India, creating an ecosystem where every gamer has the opportunity to compete, win, and earn recognition.
          </p>
          <h2 className="text-white mt-8 mb-4 text-2xl font-bold">What We Do</h2>
          <p className="text-muted-foreground">
            We host daily tournaments for popular mobile games like BGMI, Free Fire Max, and Call of Duty Mobile. Our platform ensures seamless registration, real-time updates, secure prize distribution, and a 100% hacker-free environment.
          </p>
        </div>
      </AnimatedSection>
    </div>
  );
}
