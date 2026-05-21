import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-6 h-16 flex items-center border-b border-border bg-white sticky top-0 z-50">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
          <img src="/logo.svg" alt="FitBid" className="h-8" />
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Log in
          </Link>
          <Link href="/sign-up">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-24 px-6 max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-6">
            Where Fitness Accountability <span className="text-primary">Begins</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto">
            Post your health goals. Let certified trainers and nutritionists compete for your business. Manage your entire fitness journey in one sleek dashboard.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="h-12 px-8 text-base">Start Your Journey</Button>
            </Link>
            <Link href="/directory">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base">Browse Professionals</Button>
            </Link>
          </div>
        </section>

        <section className="bg-gray-50 py-20 px-6 border-y border-border">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6 text-xl font-bold">1</div>
              <h3 className="text-xl font-bold mb-3">Post Your Goals</h3>
              <p className="text-muted-foreground">Detail your fitness level, dietary restrictions, and budget. Create a private post that only verified professionals can see.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6 text-xl font-bold">2</div>
              <h3 className="text-xl font-bold mb-3">Receive Bids</h3>
              <p className="text-muted-foreground">Trainers and nutritionists submit tailored proposals and pricing. Compare reviews, experience, and approaches side-by-side.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6 text-xl font-bold">3</div>
              <h3 className="text-xl font-bold mb-3">Track & Succeed</h3>
              <p className="text-muted-foreground">Select your team and enter a shared workspace. Log workouts, track meals, and communicate seamlessly in one place.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-border py-12 px-6 mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg tracking-tight mb-4 md:mb-0">
            <img src="/logo.svg" alt="FitBid" className="h-6 opacity-50 grayscale" />
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} FitBid. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}