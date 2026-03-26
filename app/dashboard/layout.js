'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import ApikLogo from '@/components/ApikLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { Inbox, Users, Globe, LogOut, Menu, ShieldCheck } from 'lucide-react';

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navItems = [
    { href: '/dashboard', label: 'Inbox', icon: <Inbox className="w-5 h-5" /> },
    { href: '/dashboard/authenticator', label: 'Authenticator', icon: <ShieldCheck className="w-5 h-5" /> },
    ...(user.role === 'admin' ? [
      { href: '/dashboard/domains', label: 'Domains', icon: <Globe className="w-5 h-5" /> },
      { href: '/dashboard/users', label: 'Users', icon: <Users className="w-5 h-5" /> },
    ] : []),
  ];

  async function handleLogout() {
    await logout();
    router.push('/login');
  }

  return (
    <div className="min-h-screen flex bg-surface-light text-text transition-colors duration-200">
      
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-surface border-r border-border h-screen sticky top-0">
        <div className="p-6">
          <ApikLogo />
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(item => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between px-3 py-2 mb-2 rounded-xl bg-surface-light/50">
            <div>
              <p className="text-sm font-medium text-text">{user.username}</p>
              <p className="text-xs text-text-muted capitalize">{user.role}</p>
            </div>
            <ThemeToggle />
          </div>
          <button
            id="logout-button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:text-danger hover:bg-danger/10 transition-all cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-surface border-b border-border sticky top-0 z-50">
          <ApikLogo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="p-2 rounded-lg text-text-muted hover:bg-black/5 dark:hover:bg-white/5">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
      
    </div>
  );
}
