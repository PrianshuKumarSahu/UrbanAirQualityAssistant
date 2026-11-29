'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createBrowserClient } from '@/lib/supabase/client';
import type { SessionUser } from '@/types';
import {
  Leaf,
  LayoutDashboard,
  MessageSquare,
  Home,
  Calculator,
  Clock,
  Menu,
  X,
  User,
  LogOut,
  LogIn,
  UserPlus,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Nav links
// ---------------------------------------------------------------------------

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { href: '/routines', label: 'Routines', icon: Clock },
  { href: '/hacks', label: 'Indoor Hacks', icon: Home },
  { href: '/impact', label: 'Impact', icon: Calculator },
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const checkUser = React.useCallback(async () => {
    if (typeof window === 'undefined') return;

    // 1. Check local demo user from localStorage
    try {
      const local = localStorage.getItem('breathesafe_demo_user');
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed?.name || parsed?.email) {
          setUser({
            name: parsed.name || 'Demo Family',
            email: parsed.email || 'demo@breathesafe.org',
          });
          return;
        }
      }
    } catch {}

    // 2. Check cookie fallback
    try {
      const match = document.cookie.match(/breathesafe_demo_user=([^;]+)/);
      if (match && match[1]) {
        const parsed = JSON.parse(decodeURIComponent(match[1]));
        if (parsed?.name || parsed?.email) {
          setUser({
            name: parsed.name || 'Demo Family',
            email: parsed.email || 'demo@breathesafe.org',
          });
          return;
        }
      }
    } catch {}

    // 3. Check Supabase session
    try {
      const supabase = createBrowserClient();
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        setUser({
          name:
            data.user.user_metadata?.full_name ||
            data.user.email?.split('@')[0] ||
            'User',
          email: data.user.email || '',
        });
        return;
      }
    } catch {}

    setUser(null);
  }, []);

  useEffect(() => {
    checkUser();

    // Listen for custom login/logout events across components
    const handleAuthChange = () => {
      checkUser();
    };

    window.addEventListener('breathesafe_auth_change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    // Also listen to Supabase auth state changes
    try {
      const supabase = createBrowserClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            name:
              session.user.user_metadata?.full_name ||
              session.user.email?.split('@')[0] ||
              'User',
            email: session.user.email || '',
          });
        } else {
          checkUser();
        }
      });

      return () => {
        window.removeEventListener('breathesafe_auth_change', handleAuthChange);
        window.removeEventListener('storage', handleAuthChange);
        subscription.unsubscribe();
      };
    } catch {
      return () => {
        window.removeEventListener('breathesafe_auth_change', handleAuthChange);
        window.removeEventListener('storage', handleAuthChange);
      };
    }
  }, [checkUser, pathname]);

  const handleSignOut = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('breathesafe_demo_user');
      document.cookie = 'breathesafe_demo_user=; path=/; max-age=0';
      window.dispatchEvent(new Event('breathesafe_auth_change'));
    }
    try {
      const supabase = createBrowserClient();
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    setUserMenuOpen(false);
    setMobileOpen(false);
  };

  return (
    <nav
      className="fixed top-0 inset-x-0 z-40 bg-surface-950/80 backdrop-blur-xl border-b border-white/5"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 h-16">
        {/* ---- Logo ---- */}
        <Link
          href="/"
          className="flex items-center gap-2 group"
          aria-label="BreatheSafe home"
        >
          <Leaf
            size={22}
            className="text-brand-400 group-hover:rotate-12 transition-transform"
            aria-hidden="true"
          />
          <span className="font-display font-bold text-lg bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">
            BreatheSafe
          </span>
        </Link>

        {/* ---- Desktop links ---- */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/');
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-500/10 text-brand-400'
                      : 'text-white/60 hover:text-white hover:bg-white/5',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* ---- Right section ---- */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-white/70 hover:bg-white/5 transition-colors"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
              >
                <div className="h-7 w-7 rounded-full bg-brand-500/20 flex items-center justify-center">
                  <User size={14} className="text-brand-400" />
                </div>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'transition-transform',
                    userMenuOpen && 'rotate-180',
                  )}
                />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-surface-900 border border-white/10 p-2 shadow-2xl z-50"
                  >
                    <div className="px-3 py-2 border-b border-white/5 mb-1">
                      <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                      <p className="text-[11px] text-white/40 truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LayoutDashboard size={14} className="text-brand-400" /> Dashboard
                    </Link>
                    <Link
                      href="/impact"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Calculator size={14} className="text-brand-400" /> My Impact
                    </Link>
                    <hr className="my-1 border-white/5" />
                    <button
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
              >
                <LogIn size={15} aria-hidden="true" />
                Login
              </Link>
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transition-shadow"
              >
                <UserPlus size={15} aria-hidden="true" />
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* ---- Mobile hamburger ---- */}
        <button
          className="md:hidden p-2 rounded-lg text-white/60 hover:bg-white/5"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ---- Mobile sidebar ---- */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 md:hidden z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />

            {/* Panel */}
            <motion.aside
              className="fixed top-0 right-0 bottom-0 w-72 bg-surface-950 border-l border-white/5 z-50 p-6 md:hidden overflow-y-auto"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            >
              {/* Close */}
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="absolute top-4 right-4 p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5"
              >
                <X size={20} />
              </button>

              <div className="mt-10 flex flex-col gap-2">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-brand-500/10 text-brand-400'
                          : 'text-white/60 hover:text-white hover:bg-white/5',
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon size={18} aria-hidden="true" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>

              <hr className="my-6 border-white/5" />

              {user ? (
                <div className="space-y-2">
                  <div className="px-4 py-2 bg-white/5 rounded-xl mb-3">
                    <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                    <p className="text-[11px] text-white/40 truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5"
                  >
                    <LayoutDashboard size={18} className="text-brand-400" /> Dashboard
                  </Link>
                  <Link
                    href="/impact"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5"
                  >
                    <Calculator size={18} className="text-brand-400" /> My Impact
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={18} /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:bg-white/5"
                  >
                    <LogIn size={16} /> Login
                  </Link>
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-gradient-to-r from-brand-500 to-brand-600 text-white"
                  >
                    <UserPlus size={16} /> Sign Up
                  </Link>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;
