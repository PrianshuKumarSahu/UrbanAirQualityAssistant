'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Wind,
  Leaf,
  Droplets,
  Fan,
  Flame,
  Eye,
  Thermometer,
  Home,
  Timer,
  Lightbulb,
  ShieldCheck,
  Gauge,
  ArrowUpDown,
  SprayCan,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Difficulty = 'Easy' | 'Medium' | 'Hard';
type Cost = 'Free' | 'Low' | 'Medium';
type Category = 'All' | 'Ventilation' | 'Purification' | 'Plants' | 'Habits' | 'Monitoring';

interface Hack {
  id: number;
  title: string;
  description: string;
  details: string;
  category: Exclude<Category, 'All'>;
  difficulty: Difficulty;
  cost: Cost;
  effectiveness: number; // 1-10
  icon: typeof Wind;
}

const hacks: Hack[] = [
  {
    id: 1,
    title: 'Cross Ventilation Strategy',
    description: 'Open windows on opposite sides of your home to create a natural airflow that flushes indoor pollutants.',
    details: 'Open windows on opposite walls for 10-15 minutes when outdoor AQI is below 100 (typically early morning). This creates a pressure differential that efficiently replaces stale indoor air. Avoid during peak traffic hours or when AQI is high.',
    category: 'Ventilation',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 7,
    icon: Wind,
  },
  {
    id: 2,
    title: 'DIY Box Fan Filter',
    description: 'Attach a MERV-13 furnace filter to a box fan for a budget air purifier that actually works.',
    details: 'Tape a 20x20" MERV-13 or FPR-10 filter to the back of a standard box fan using duct tape. This setup can reduce PM2.5 by 60-80% in a medium room within 30 minutes. Replace the filter every 2-3 months. Total cost: under ₹1500.',
    category: 'Purification',
    difficulty: 'Easy',
    cost: 'Low',
    effectiveness: 8,
    icon: Fan,
  },
  {
    id: 3,
    title: 'Snake Plant (Sansevieria)',
    description: 'One of the most effective air-purifying plants — releases oxygen at night and filters formaldehyde.',
    details: 'Place 2-3 snake plants per 100 sq ft for best results. They tolerate low light, infrequent watering, and are nearly indestructible. NASA\'s Clean Air Study found they remove benzene, formaldehyde, trichloroethylene, and xylene from indoor air.',
    category: 'Plants',
    difficulty: 'Easy',
    cost: 'Low',
    effectiveness: 6,
    icon: Leaf,
  },
  {
    id: 4,
    title: 'Wet Mopping Over Sweeping',
    description: 'Switch to wet mopping to trap dust and particulate matter instead of recirculating it into the air.',
    details: 'Dry sweeping resuspends 30-50% of settled dust particles into the air. Wet mopping with a microfiber mop traps particles effectively. Mop daily during high pollution periods, adding a few drops of eucalyptus oil for antimicrobial benefits.',
    category: 'Habits',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 6,
    icon: Droplets,
  },
  {
    id: 5,
    title: 'Cook with Exhaust Ventilation',
    description: 'Always use a range hood or exhaust fan while cooking — kitchen pollutants are a major indoor source.',
    details: 'Cooking (especially with gas) produces NO₂, PM2.5, and CO at levels that can exceed outdoor pollution. Run your exhaust hood on high starting 5 minutes before cooking and for 15 minutes after. If no hood, open a window and use a portable fan to push fumes out.',
    category: 'Ventilation',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 8,
    icon: Flame,
  },
  {
    id: 6,
    title: 'Indoor Air Quality Monitor',
    description: 'Install a PM2.5 monitor to track your indoor air quality in real time and make informed decisions.',
    details: 'Affordable monitors (₹3000-8000) measure PM2.5, temperature, and humidity. Place at breathing height in your most-used room. Good indoor PM2.5 should be under 12 µg/m³. Monitors help you identify pollution sources and verify if your solutions work.',
    category: 'Monitoring',
    difficulty: 'Easy',
    cost: 'Medium',
    effectiveness: 9,
    icon: Gauge,
  },
  {
    id: 7,
    title: 'Seal Door & Window Gaps',
    description: 'Use weather stripping and door sweeps to prevent outdoor pollution from seeping into your home.',
    details: 'Inspect all doors and windows for gaps. Apply self-adhesive foam weather stripping (₹200-500 per door) around frames. Add a door sweep at the bottom. This can reduce indoor PM2.5 infiltration by 30-50% when outdoor AQI is high.',
    category: 'Purification',
    difficulty: 'Medium',
    cost: 'Low',
    effectiveness: 7,
    icon: ShieldCheck,
  },
  {
    id: 8,
    title: 'Peace Lily for Humidity & Purity',
    description: 'Peace lilies add moisture and filter benzene, ammonia, and mold spores from your indoor air.',
    details: 'Place in bedrooms or living rooms with indirect light. Water when top inch of soil is dry. Peace lilies increase humidity by 5-10%, which helps settle airborne particles. They are mildly toxic to pets, so place out of reach.',
    category: 'Plants',
    difficulty: 'Easy',
    cost: 'Low',
    effectiveness: 6,
    icon: Leaf,
  },
  {
    id: 9,
    title: 'No-Shoes Policy Indoors',
    description: 'Shoes track in lead, pesticides, and outdoor pollutants — removing them cuts indoor contaminants significantly.',
    details: 'Studies show shoes carry pesticides, heavy metals, and fecal bacteria indoors. Place a shoe rack by the entrance and provide indoor slippers. This simple habit reduces indoor lead levels by 60% and significantly cuts other pollutants.',
    category: 'Habits',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 5,
    icon: Home,
  },
  {
    id: 10,
    title: 'Timed Ventilation with AQI Alerts',
    description: 'Set up AQI alerts and only ventilate when outdoor air quality is acceptable.',
    details: 'Use BreatheSafe or other AQI apps to set alerts for when AQI drops below 100. In most Indian cities, the best ventilation windows are 11am-3pm in winter and 6-8am in summer. Set timers to remind you to open and close windows.',
    category: 'Monitoring',
    difficulty: 'Medium',
    cost: 'Free',
    effectiveness: 8,
    icon: Timer,
  },
  {
    id: 11,
    title: 'Activated Charcoal Bags',
    description: 'Natural bamboo charcoal absorbs odors, moisture, and some VOCs — a chemical-free air freshener.',
    details: 'Place 200g bags in every 50 sq ft area. Rejuvenate monthly by placing in direct sunlight for 2-3 hours. Lasts up to 2 years. Effective for VOCs, formaldehyde, and ammonia. Place near shoes, in closets, bathrooms, and near new furniture.',
    category: 'Purification',
    difficulty: 'Easy',
    cost: 'Low',
    effectiveness: 5,
    icon: SprayCan,
  },
  {
    id: 12,
    title: 'Avoid Incense & Scented Candles',
    description: 'Incense smoke produces PM2.5 at levels comparable to heavy traffic — switch to essential oil diffusers.',
    details: 'Burning one incense stick produces PM2.5 levels of 100-500 µg/m³. Even "natural" candles emit soot and VOCs. Use cold-mist essential oil diffusers for fragrance instead. If incense is culturally important, burn near an open window and minimise duration.',
    category: 'Habits',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 7,
    icon: Flame,
  },
  {
    id: 13,
    title: 'Areca Palm Cluster',
    description: 'Group 3-4 areca palms together for a natural air humidifier and formaldehyde fighter.',
    details: 'Areca palms are natural humidifiers, each releasing about 1 litre of water per day. Group them in living rooms for maximum effect. They need bright indirect light and regular watering. Recommended by NASA and IIT Kanpur studies for indoor air improvement.',
    category: 'Plants',
    difficulty: 'Medium',
    cost: 'Low',
    effectiveness: 7,
    icon: Leaf,
  },
  {
    id: 14,
    title: 'HEPA Air Purifier Placement',
    description: 'Position your air purifier correctly — wrong placement can reduce its effectiveness by 50%.',
    details: 'Place the purifier in the room where you spend the most time (usually bedroom). Keep it 1-2 feet from walls with airflow unrestricted. Run on high for 30 min when first turning on, then switch to auto. Keep doors and windows closed. Clean pre-filters monthly and replace HEPA every 12 months.',
    category: 'Purification',
    difficulty: 'Medium',
    cost: 'Medium',
    effectiveness: 9,
    icon: ArrowUpDown,
  },
  {
    id: 15,
    title: 'Bathroom Exhaust After Showers',
    description: 'Run the bathroom exhaust for 20 minutes after showers to prevent mold-causing moisture buildup.',
    details: 'Hot showers raise bathroom humidity to 80-100%, promoting mold growth. Mold spores are a major indoor air pollutant causing allergies and asthma. Run the exhaust fan for 20 minutes post-shower. If no exhaust, crack a window. Wipe down wet surfaces.',
    category: 'Ventilation',
    difficulty: 'Easy',
    cost: 'Free',
    effectiveness: 6,
    icon: Droplets,
  },
];

const categories: Category[] = ['All', 'Ventilation', 'Purification', 'Plants', 'Habits', 'Monitoring'];

const difficultyColor: Record<Difficulty, string> = {
  Easy: 'bg-green-500/10 text-green-400',
  Medium: 'bg-yellow-500/10 text-yellow-400',
  Hard: 'bg-red-500/10 text-red-400',
};

const costColor: Record<Cost, string> = {
  Free: 'bg-brand-500/10 text-brand-400',
  Low: 'bg-blue-500/10 text-blue-400',
  Medium: 'bg-orange-500/10 text-orange-400',
};

function HackCard({ hack, index }: { hack: Hack; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      layout
      className="glass-card-hover p-5 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0">
          <hack.icon className="w-5 h-5 text-brand-400" />
        </div>
        <div className="flex gap-2">
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', difficultyColor[hack.difficulty])}>
            {hack.difficulty}
          </span>
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', costColor[hack.cost])}>
            {hack.cost}
          </span>
        </div>
      </div>

      <h3 className="font-display text-base font-semibold text-white">{hack.title}</h3>
      <p className="text-sm text-white/50 leading-relaxed">{hack.description}</p>

      {/* Effectiveness bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/30">Effectiveness</span>
        <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-400"
            initial={{ width: 0 }}
            animate={{ width: `${hack.effectiveness * 10}%` }}
            transition={{ delay: index * 0.05 + 0.3, duration: 0.6 }}
          />
        </div>
        <span className="text-xs text-brand-400 font-medium">{hack.effectiveness}/10</span>
      </div>

      {/* Expandable */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors mt-1"
      >
        {expanded ? 'Show Less' : 'Learn More'}
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-sm text-white/40 leading-relaxed border-t border-white/[0.06] pt-3">
              {hack.details}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HacksPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return hacks.filter((h) => {
      const matchCategory = activeCategory === 'All' || h.category === activeCategory;
      const matchSearch =
        !searchQuery ||
        h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-16 pt-24 pb-16">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Indoor Air Quality <span className="gradient-text">Hacks</span>
          </h1>
          <p className="text-white/50 mt-2">Simple, effective ways to improve the air you breathe at home</p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hacks…"
              className="w-full pl-11 pr-4 py-2.5 glass-card bg-white/[0.04] border-white/[0.1] rounded-xl text-white placeholder:text-white/30 focus:border-brand-500/50 transition-all outline-none text-sm"
            />
          </div>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2 mb-8"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                activeCategory === cat
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'glass-card text-white/50 hover:text-white hover:bg-white/[0.06]',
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Lightbulb className="w-10 h-10 text-white/20 mx-auto mb-4" />
            <p className="text-white/40">No hacks found. Try a different filter or search term.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
