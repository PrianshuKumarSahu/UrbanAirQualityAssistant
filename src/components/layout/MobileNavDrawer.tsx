'use client';

import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Calculator,
  X,
  LogOut,
  LogIn,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SessionUser } from '@/types';

export interface NavLinkItem {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
}

export interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pathname: string | null;
  links: readonly NavLinkItem[];
  user: SessionUser | null;
  onSignOut: () => void;
}

/**
 * Slide-over mobile navigation drawer with active route highlighting and session menu.
 */
export function MobileNavDrawer({
  isOpen,
  onClose,
  pathname,
  links,
  user,
  onSignOut,
}: MobileNavDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 md:hidden z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            className="fixed top-0 right-0 bottom-0 w-72 bg-surface-950 border-l border-white/5 z-50 p-6 md:hidden overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            aria-label="Mobile navigation"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <div className="mt-10 flex flex-col gap-2">
              {links.map((link) => {
                const isActive = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-brand-500/10 text-brand-400'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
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
                  <p className="text-[11px] text-white/55 truncate">{user.email}</p>
                </div>
                <Link
                  href="/dashboard"
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/75 hover:text-white hover:bg-white/5"
                >
                  <LayoutDashboard size={18} className="text-brand-400" aria-hidden="true" />
                  Dashboard
                </Link>
                <Link
                  href="/impact"
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/75 hover:text-white hover:bg-white/5"
                >
                  <Calculator size={18} className="text-brand-400" aria-hidden="true" />
                  My Impact
                </Link>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={18} aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  href="/auth/login"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/75 border border-white/10 hover:bg-white/5"
                >
                  <LogIn size={16} aria-hidden="true" />
                  Login
                </Link>
                <Link
                  href="/auth/login"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-gradient-to-r from-brand-500 to-brand-600 text-white"
                >
                  <UserPlus size={16} aria-hidden="true" />
                  Sign Up
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
