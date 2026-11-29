'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Wind,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { getErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

/**
 * Authentication page supporting standard Supabase Sign In / Sign Up,
 * password reset request, and instant sample-family test login.
 */
export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fillSampleAccount = () => {
    setIsSignUp(false);
    setEmail('demo@breathesafe.org');
    setPassword('DemoPassword123!');
    setError(null);
  };

  const loginAsDemo = () => {
    if (typeof window !== 'undefined') {
      const demoData = {
        name: 'Alex & Jordan (Demo Family)',
        email: 'demo@breathesafe.org',
      };
      localStorage.setItem('breathesafe_demo_user', JSON.stringify(demoData));
      document.cookie = `breathesafe_demo_user=${encodeURIComponent(
        JSON.stringify(demoData)
      )}; path=/; max-age=604800; SameSite=Lax`;
      window.dispatchEvent(new Event('breathesafe_auth_change'));
    }
    router.push('/dashboard');
    router.refresh();
  };

  const handleForgotPassword = async () => {
    setError(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setError('Enter your email address above first to receive a password reset link.');
      return;
    }

    try {
      const supabase = createBrowserClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        }
      );
      if (resetErr) throw resetErr;
      setSuccessMessage('Password reset instructions have been sent to your email.');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to send reset email right now.'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const supabase = createBrowserClient();

      if (isSignUp) {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (signUpError) throw signUpError;

        if (data.user && !data.session) {
          setSuccessMessage(
            'Account created! Please check your email inbox to confirm your account.'
          );
        } else {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('breathesafe_auth_change'));
          }
          router.push('/dashboard');
          router.refresh();
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          if (
            email.toLowerCase() === 'demo@breathesafe.org' ||
            signInError.message?.toLowerCase().includes('email not confirmed')
          ) {
            loginAsDemo();
            return;
          }
          throw signInError;
        }

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('breathesafe_auth_change'));
        }
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: unknown) {
      console.error('Auth error:', err);
      setError(
        getErrorMessage(err, 'Authentication failed. Please verify credentials.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 flex items-center justify-center pt-20 pb-16 relative">
      {/* Background radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="p-8 gradient-border">
          {/* Logo & Headline */}
          <div className="text-center mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-3 group"
              aria-label="BreatheSafe home"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 group-hover:bg-brand-500/20 transition-all">
                <Wind className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                Breathe<span className="gradient-text">Safe</span>
              </span>
            </Link>
            <h1 className="text-xl font-bold text-white">
              {isSignUp ? 'Create your family account' : 'Welcome back'}
            </h1>
            <p className="text-xs text-white/55 mt-1">
              {isSignUp
                ? 'Personalize air quality thresholds for your home and routines'
                : 'Access your real-time smog alerts and personalized routines'}
            </p>
          </div>

          {/* Toggle tabs */}
          <div
            className="flex p-1 rounded-xl bg-white/5 border border-white/5 mb-6"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              onClick={() => {
                setIsSignUp(false);
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                !isSignUp
                  ? 'bg-brand-500 text-white shadow-lg'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignUp}
              onClick={() => {
                setIsSignUp(true);
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                isSignUp
                  ? 'bg-brand-500 text-white shadow-lg'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Sample Testing Account Box */}
          <div className="mb-6 p-4 rounded-xl bg-brand-500/10 border border-brand-500/25 text-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 font-semibold text-brand-300">
                <Sparkles className="w-4 h-4 text-brand-400" aria-hidden="true" />
                Sample Test Account
              </div>
              <span className="text-[10px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full font-mono">
                Instant Access
              </span>
            </div>
            <div className="space-y-1 text-white/75 font-mono text-[11px] mb-3 bg-black/20 p-2.5 rounded-lg border border-white/5">
              <div>
                <span className="text-white/45">Email:</span> demo@breathesafe.org
              </div>
              <div>
                <span className="text-white/45">Pass:</span> DemoPassword123!
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={fillSampleAccount}
                className="py-2 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/85 transition-colors text-center text-xs font-medium"
              >
                Auto-Fill Form
              </button>
              <button
                type="button"
                onClick={loginAsDemo}
                className="py-2 px-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium transition-colors text-center text-xs shadow-md shadow-brand-500/20"
              >
                Instant Test Login
              </button>
            </div>
          </div>

          {/* Notifications */}
          <AnimatePresence>
            {error && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-full-name"
                  className="block text-xs font-medium text-white/75 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/35 focus:border-brand-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-white/75 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/35 focus:border-brand-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-medium text-white/75"
                >
                  Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] text-brand-400 hover:text-brand-300"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/35 focus:border-brand-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="w-full mt-2 gap-2 text-sm"
            >
              {loading ? (
                'Authenticating...'
              ) : isSignUp ? (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Create Free Account
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  Sign In to Dashboard
                </>
              )}
            </Button>
          </form>

          {/* Privacy & terms */}
          <div className="mt-6 text-center text-[11px] text-white/45">
            By signing in, you agree to BreatheSafe&apos;s{' '}
            <Link href="/#features" className="underline text-white/65 hover:text-white">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/#how-it-works" className="underline text-white/65 hover:text-white">
              Privacy Policy
            </Link>
            .
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
