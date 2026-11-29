import Link from 'next/link';
import { Wind, Home, LayoutDashboard } from 'lucide-react';

/**
 * Accessible custom 404 Not Found page.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-16">
      <div className="glass-card max-w-md w-full p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
          <Wind className="w-7 h-7" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest text-brand-400">
            Error 404
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Page Not Found
          </h1>
          <p className="text-sm text-white/60 leading-relaxed">
            The air quality route you requested could not be found. Explore live AQI telemetry or return home.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-sm font-semibold text-white transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            Open Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-medium text-white hover:bg-white/[0.15] transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
