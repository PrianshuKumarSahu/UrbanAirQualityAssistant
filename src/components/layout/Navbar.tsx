'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createBrowserClient } from '@/lib/supabase/client';
import {
  AUTH_CHANGE_EVENT,
  clearDemoSession,
  getDemoSession,
} from '@/lib/auth-session';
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
import { cn, getErrorMessage } from '@/lib/utils';
import { MobileNavDrawer, type NavLinkItem } from '@/components/layout/MobileNavDrawer';

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { href: '/routines', label: 'Routines', icon: Clock },
  { href: '/hacks', label: 'Indoor Hacks', icon: Home },
  { href: '/impact', label: 'Impact', icon: Calculator },
];

/**
 * Top fixed navigation bar with live route highlighting, accessible user menu,
 * and synchronized Supabase / demo family authentication status.
 */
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
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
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

  const checkUser = useCallback(async () => {
    const demoUser = getDemoSession();
    if (demoUser) {
      setUser(demoUser);
      return;
    }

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
    } catch (authErr: unknown) {
      console.warn('[Navbar] Session check skipped:', getErrorMessage(authErr));
    }

    setUser(null);
  }, []);

  useEffect(() => {
    checkUser();

    const handleAuthChange = () => {
      void checkUser();
    };

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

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
          void checkUser();
        }
      });

      return () => {
        window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
        window.removeEventListener('storage', handleAuthChange);
        subscription.unsubscribe();
      };
    } catch (subErr: unknown) {
      console.warn('[Navbar] Auth subscription skipped:', getErrorMessage(subErr));
      return () => {
        window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
        window.removeEventListener('storage', handleAuthChange);
      };
    }
  }, [checkUser, pathname]);

  const handleSignOut = async () => {
    clearDemoSession();
    try {
      const supabase = createBrowserClient();
      await supabase.auth.signOut();
    } catch (signOutErr: unknown) {
      console.warn('[Navbar] Supabase signOut skipped:', getErrorMessage(signOutErr));
    }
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
        <Link href="/" className="flex items-center gap-2 group" aria-label="BreatheSafe home">
          <Leaf
            size={22}
            className="text-brand-400 group-hover:rotate-12 transition-transform"
            aria-hidden="true"
          />
          <span className="font-display font-bold text-lg bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">
            BreatheSafe
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive =
              pathname === link.href || Boolean(pathname?.startsWith(`${link.href}/`));
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-500/10 text-brand-400'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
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

        {/* Right auth section */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-white/80 hover:bg-white/5 transition-colors"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
              >
                <div className="h-7 w-7 rounded-full bg-brand-500/20 flex items-center justify-center">
                  <User size={14} className="text-brand-400" aria-hidden="true" />
                </div>
                <span className="max-w-[140px] truncate">{user.name}</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={cn('transition-transform', userMenuOpen && 'rotate-180')}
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
                      <p className="text-[11px] text-white/55 truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/75 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LayoutDashboard size={14} className="text-brand-400" aria-hidden="true" />
                      Dashboard
                    </Link>
                    <Link
                      href="/impact"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/75 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Calculator size={14} className="text-brand-400" aria-hidden="true" />
                      My Impact
                    </Link>
                    <hr className="my-1 border-white/5" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white/75 hover:text-white hover:bg-white/5 transition-colors"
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

        {/* Mobile hamburger */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg text-white/70 hover:bg-white/5"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      <MobileNavDrawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        links={NAV_LINKS}
        user={user}
        onSignOut={handleSignOut}
      />
    </nav>
  );
}

export default Navbar;
