import Link from 'next/link';
import { ArrowRight, Users, BookOpen, Sparkles, Shield, Star, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 w-full bg-surface/80 backdrop-blur-lg border-b border-border z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="SkillSwap Logo" className="w-10 h-10 object-contain" />
            <span className="text-2xl font-heading font-bold">SkillSwap</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-text-secondary hover:text-text transition">How It Works</a>
            <a href="#features" className="text-text-secondary hover:text-text transition">Features</a>
            <a href="#testimonials" className="text-text-secondary hover:text-text transition">Testimonials</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-text-secondary hover:text-text transition">
              Login
            </Link>
            <Link 
              href="/register" 
              className="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition shadow-md hover:shadow-lg"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full mb-6 animate-fade-in">
            <Star className="w-4 h-4" />
            <span className="text-sm font-medium">Join 10,000+ skill swappers</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-heading font-bold mb-6 text-balance animate-scale-in">
            Learn Anything,
            <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Teach Anything
            </span>
          </h1>
          
          <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto animate-fade-in">
            Exchange skills without spending money. Teach what you know, learn what you want. 
            No cash needed, just passion and knowledge.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-in">
            <Link 
              href="/register" 
              className="px-8 py-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition shadow-lg hover:shadow-xl flex items-center gap-2 group"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
            </Link>
            <Link 
              href="/discover" 
              className="px-8 py-4 bg-surface text-text rounded-lg hover:bg-surface/80 transition shadow-md border border-border"
            >
              Browse Skills
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-text-secondary">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <span>10,000+ users</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-secondary" />
              <span>50,000+ sessions</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" />
              <span>Verified & Safe</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 bg-surface">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-4">How It Works</h2>
            <p className="text-xl text-text-secondary">Three simple steps to start learning</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Share Your Skills',
                description: 'Create a profile and list the skills you can teach. From guitar to coding, design to cooking.',
                icon: <Sparkles className="w-8 h-8" />,
                color: 'from-primary to-primary/70',
              },
              {
                step: '02',
                title: 'Find Someone to Learn From',
                description: 'Search for people offering skills you want to learn. Filter by location, rating, and availability.',
                icon: <Users className="w-8 h-8" />,
                color: 'from-secondary to-secondary/70',
              },
              {
                step: '03',
                title: 'Exchange & Learn',
                description: 'Book sessions, meet up (or video call), and exchange knowledge. Earn credits by teaching, spend them learning.',
                icon: <TrendingUp className="w-8 h-8" />,
                color: 'from-accent to-accent/70',
              },
            ].map((item, index) => (
              <div key={index} className="relative group">
                <div className="bg-background rounded-lg p-8 hover:shadow-lg transition h-full border border-border">
                  <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-lg flex items-center justify-center text-white mb-6`}>
                    {item.icon}
                  </div>
                  <div className="text-sm font-bold text-text-secondary mb-2">STEP {item.step}</div>
                  <h3 className="text-2xl font-heading font-bold mb-3">{item.title}</h3>
                  <p className="text-text-secondary">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-4">Why SkillSwap?</h2>
            <p className="text-xl text-text-secondary">Everything you need for safe skill exchange</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Credit System', description: 'Earn credits by teaching, spend them learning. Fair and balanced.' },
              { title: 'Verified Users', description: 'ID verification and skill verification for trust and safety.' },
              { title: 'Location-Based', description: 'Find people nearby for in-person sessions or connect remotely.' },
              { title: 'Video Verification', description: 'Check-in/check-out system with photo verification.' },
              { title: 'Reviews & Ratings', description: 'Build your reputation with honest reviews from learners.' },
              { title: 'Safe & Secure', description: 'Report system, blocking, and admin moderation.' },
            ].map((feature, index) => (
              <div key={index} className="bg-surface rounded-lg p-6 border border-border hover:border-primary/50 transition">
                <h3 className="text-xl font-heading font-bold mb-2">{feature.title}</h3>
                <p className="text-text-secondary">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary via-secondary to-accent">
        <div className="container mx-auto max-w-4xl text-center text-white">
          <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6">Ready to Start Learning?</h2>
          <p className="text-xl mb-8 opacity-90">Join thousands of people exchanging skills every day</p>
          <Link 
            href="/register" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary rounded-lg hover:bg-white/90 transition shadow-xl font-semibold"
          >
            Sign Up Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-surface border-t border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/logo.png" alt="SkillSwap Logo" className="w-8 h-8 object-contain" />
                <span className="text-xl font-heading font-bold">SkillSwap</span>
              </div>
              <p className="text-text-secondary text-sm">Exchange skills, build community, learn together.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a href="#" className="hover:text-text transition">Features</a></li>
                <li><a href="#" className="hover:text-text transition">Pricing</a></li>
                <li><a href="#" className="hover:text-text transition">How It Works</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a href="#" className="hover:text-text transition">About</a></li>
                <li><a href="#" className="hover:text-text transition">Blog</a></li>
                <li><a href="#" className="hover:text-text transition">Careers</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a href="#" className="hover:text-text transition">Privacy</a></li>
                <li><a href="#" className="hover:text-text transition">Terms</a></li>
                <li><a href="#" className="hover:text-text transition">Guidelines</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-border text-center text-sm text-text-secondary">
            © 2024 SkillSwap. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
