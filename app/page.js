import Link from 'next/link';
import ApikLogo from '@/components/ApikLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { ShieldCheck, Zap, Globe, ArrowRight, Lock, Clock, Mail, ChevronRight, Fingerprint, Focus, Activity } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-text font-sans selection:bg-primary/30 overflow-x-hidden">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full mix-blend-screen opacity-50 dark:opacity-30 animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] bg-primary-light/20 blur-[120px] rounded-full mix-blend-screen opacity-50 dark:opacity-20 animate-pulse" style={{ animationDuration: '12s' }} />
        <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[40%] bg-primary/10 blur-[150px] rounded-full mix-blend-screen opacity-40 dark:opacity-20" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-surface/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <ApikLogo />
          <div className="flex items-center gap-5">
            <ThemeToggle />
            <Link 
              href="/login"
              className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white text-sm font-semibold transition-all shadow-md shadow-primary/20 hover:shadow-primary/40 active:scale-95"
            >
              Go to App
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-16">
        {/* HERO SECTION */}
        <section className="relative pt-24 pb-32 sm:pt-32 sm:pb-40 px-4 overflow-hidden">
          <div className="max-w-5xl mx-auto text-center">
            
            {/* Version Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-8 animate-fade-in shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
              </span>
              ApikMail Pro v2.0 is Live
            </div>
            
            {/* Headline */}
            <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-text mb-8 leading-tight animate-slide-up" style={{ animationDelay: '100ms' }}>
              Your Inbox, <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary-light to-primary">
                Uncompromised.
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '200ms' }}>
              Protect your personal email from spam, bots, and phishing. Generate instantly self-destructing disposable emails for secure signups and anonymous testing.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <Link 
                href="/login"
                className="group flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 rounded-2xl bg-primary hover:bg-primary-light text-white font-semibold text-lg transition-all shadow-xl shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98]"
              >
                Start Generating <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="#features"
                className="group flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 rounded-2xl bg-surface-light border border-border text-text hover:bg-border/50 font-semibold text-lg transition-all active:scale-[0.98]"
              >
                Explore Features
              </a>
            </div>

            {/* Statistics Row */}
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-10 border-t border-border/50 animate-fade-in" style={{ animationDelay: '400ms' }}>
              <div>
                <p className="text-3xl font-bold text-text mb-1">0</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Spam Received</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-text mb-1">&lt;1s</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Delivery Time</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-text mb-1">100%</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Anonymous</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-text mb-1">24h</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Auto-Cleanup</p>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="py-24 bg-surface-light/50 border-y border-border/50 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-primary font-semibold tracking-wider uppercase text-sm mb-3">How It Works</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-text">Simple, Secure, Sensible.</h3>
            </div>

            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connection Line */}
              <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />

              <div className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-surface border-4 border-surface-light shadow-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-primary/20 transition-all duration-300">
                  <Fingerprint className="w-10 h-10 text-primary" />
                </div>
                <h4 className="text-xl font-bold text-text mb-2">1. Generate</h4>
                <p className="text-text-muted text-sm leading-relaxed px-4">
                  Create a custom or random email address instantly with a single click. No registration forms or phone numbers required.
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-surface border-4 border-surface-light shadow-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-primary/20 transition-all duration-300">
                  <Activity className="w-10 h-10 text-primary" />
                </div>
                <h4 className="text-xl font-bold text-text mb-2">2. Use Instantly</h4>
                <p className="text-text-muted text-sm leading-relaxed px-4">
                  Use the address for untrusted websites, app testing, or Wi-Fi logins. Emails arrive in real-time on your dashboard.
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-surface border-4 border-surface-light shadow-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-primary/20 transition-all duration-300">
                  <ShieldCheck className="w-10 h-10 text-primary" />
                </div>
                <h4 className="text-xl font-bold text-text mb-2">3. Auto Destroy</h4>
                <p className="text-text-muted text-sm leading-relaxed px-4">
                  Sit back as we automatically wipe incoming emails from our servers after 24 hours. Your trace vanishes completely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section id="features" className="py-24 sm:py-32 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="mb-16 md:mb-24 md:flex items-end justify-between">
              <div className="max-w-2xl">
                <h2 className="text-3xl md:text-5xl font-bold text-text mb-6">Engineered for absolute privacy.</h2>
                <p className="text-lg text-text-muted">
                  We built ApikMail from the ground up to provide the fastest, most reliable temporary email infrastructure available today.
                </p>
              </div>
              <Link href="/login" className="hidden md:flex items-center gap-2 text-primary font-semibold hover:text-primary-light transition-colors group">
                Create an address <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Feature Cards */}
              {[
                {
                  icon: <Zap />,
                  title: 'Lightning Fast Delivery',
                  desc: 'Powered by Cloudflare Workers at the edge. Emails reach your inbox in milliseconds.'
                },
                {
                  icon: <Globe />,
                  title: 'Custom Domain Engine',
                  desc: 'Admins can plug in multiple domains. Users instantly get access to them for alias creation.'
                },
                {
                  icon: <Lock />,
                  title: 'Encrypted Sessions',
                  desc: 'Your active session and stored emails are shielded behind secure JWT authentication.'
                },
                {
                  icon: <Clock />,
                  title: 'Self-Destructing Data',
                  desc: 'Every message is tagged with an expiration. Gone forever from our SQLite core after 24h.'
                },
                {
                  icon: <Focus />,
                  title: 'Minimalist Interface',
                  desc: 'No ads, no clutter. A clean, hyper-focused UI designed purely for maximum productivity.'
                },
                {
                  icon: <ShieldCheck />,
                  title: 'Built-in Authenticator',
                  desc: 'Need 2FA for a burner account? Use our built-in TOTP Authenticator right in the dashboard.'
                }
              ].map((f, i) => (
                <div key={i} className="bg-surface-light border border-border rounded-3xl p-8 hover:bg-surface hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300 group">
                  <div className="w-14 h-14 rounded-2xl bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary group-hover:border-primary/30 group-hover:bg-primary/5 transition-all mb-6">
                    {f.icon}
                  </div>
                  <h4 className="text-xl font-bold text-text mb-3">{f.title}</h4>
                  <p className="text-text-muted leading-relaxed text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-24 px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 border-y border-primary/10" />
          <div className="max-w-4xl mx-auto text-center relative z-10 px-6 py-16 bg-surface border border-border rounded-3xl shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-6">
              <Mail className="w-10 h-10" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-text mb-6">Ready to clear the clutter?</h2>
            <p className="text-lg text-text-muted mb-10 max-w-xl mx-auto">
              Join thousands of professionals who use ApikMail to protect their identity and keep their main inbox purely for what matters.
            </p>
            <Link 
              href="/login"
              className="inline-flex items-center justify-center px-10 py-5 rounded-2xl bg-text text-surface font-bold text-lg hover:bg-primary hover:text-white transition-all shadow-lg active:scale-95"
            >
              Access ApikMail Free
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-surface-light border-t border-border pt-16 pb-8 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <ApikLogo />
              <p className="text-sm text-text-muted mt-4 max-w-xs">
                The most elegant and private way to manage temporary email communications.
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-text mb-4">Product</h5>
              <ul className="space-y-3 text-sm text-text-muted">
                <li><Link href="/login" className="hover:text-primary transition-colors">Features</Link></li>
                <li><Link href="/login" className="hover:text-primary transition-colors">Pricing</Link></li>
                <li><Link href="/login" className="hover:text-primary transition-colors">API Access</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-text mb-4">Resources</h5>
              <ul className="space-y-3 text-sm text-text-muted">
                <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Status</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-text mb-4">Legal</h5>
              <ul className="space-y-3 text-sm text-text-muted">
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-text-muted text-sm">
              © {new Date().getFullYear()} ApikMail. Built for privacy.
            </p>
            <div className="flex gap-4 text-text-muted">
              {/* Optional Social Icons could go here */}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
