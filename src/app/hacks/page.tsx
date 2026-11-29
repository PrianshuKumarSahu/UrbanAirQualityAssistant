'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  INDOOR_HACKS,
  HACK_CATEGORIES,
  DIFFICULTY_BADGE_COLORS,
  COST_BADGE_COLORS,
  filterHacks,
  type HackCategory,
  type HackItem,
} from '@/data/hacks';

function HackCard({ hack, index }: { hack: HackItem; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `hack-details-${hack.id}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      layout
      className="glass-card-hover p-5 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <hack.icon className="w-5 h-5 text-brand-400" />
        </div>
        <div className="flex gap-2">
          <span
            className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              DIFFICULTY_BADGE_COLORS[hack.difficulty]
            )}
          >
            {hack.difficulty}
          </span>
          <span
            className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              COST_BADGE_COLORS[hack.cost]
            )}
          >
            {hack.cost}
          </span>
        </div>
      </div>

      <h2 className="font-display text-base font-semibold text-white">
        {hack.title}
      </h2>
      <p className="text-sm text-white/60 leading-relaxed">{hack.description}</p>

      {/* Effectiveness bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/45">Effectiveness</span>
        <div
          className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden"
          role="progressbar"
          aria-label={`${hack.title} effectiveness`}
          aria-valuenow={hack.effectiveness}
          aria-valuemin={0}
          aria-valuemax={10}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-400"
            initial={{ width: 0 }}
            animate={{ width: `${hack.effectiveness * 10}%` }}
            transition={{ delay: index * 0.05 + 0.3, duration: 0.6 }}
          />
        </div>
        <span className="text-xs text-brand-400 font-medium">
          {hack.effectiveness}/10
        </span>
      </div>

      {/* Expandable */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors mt-1 self-start"
      >
        {expanded ? 'Show Less' : 'Learn More'}
        {expanded ? (
          <ChevronUp className="w-3 h-3" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-3 h-3" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            id={detailsId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-sm text-white/55 leading-relaxed border-t border-white/[0.06] pt-3">
              {hack.details}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

/**
 * Filterable library of practical indoor air quality optimization hacks.
 */
export default function HacksPage() {
  const [activeCategory, setActiveCategory] = useState<HackCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(
    () => filterHacks(INDOOR_HACKS, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-16 pt-24 pb-16">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Indoor Air Quality <span className="gradient-text">Hacks</span>
          </h1>
          <p className="text-white/60 mt-2">
            Simple, effective ways to improve the air you breathe at home
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative max-w-md">
            <label htmlFor="hacks-search" className="sr-only">
              Search indoor air quality hacks
            </label>
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"
              aria-hidden="true"
            />
            <input
              id="hacks-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hacks…"
              aria-label="Search indoor air quality hacks"
              className="w-full pl-11 pr-4 py-2.5 glass-card bg-white/[0.04] border-white/[0.1] rounded-xl text-white placeholder:text-white/40 focus:border-brand-500/50 transition-all outline-none text-sm"
            />
          </div>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2 mb-8"
          role="group"
          aria-label="Filter hacks by category"
        >
          {HACK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                activeCategory === cat
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'glass-card text-white/60 hover:text-white hover:bg-white/[0.06]'
              )}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((hack, i) => (
              <HackCard key={hack.id} hack={hack} index={i} />
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
            role="status"
          >
            <Lightbulb
              className="w-10 h-10 text-white/25 mx-auto mb-4"
              aria-hidden="true"
            />
            <p className="text-white/50">
              No hacks found. Try a different filter or search term.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
