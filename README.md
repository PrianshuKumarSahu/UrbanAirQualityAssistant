# 🌿 BreatheSafe — GenAI Urban Air Quality Assistant

> An intelligent, accessible web application designed to help families and urban communities navigate severe winter smog, adopt low-emission daily routines, optimize indoor air quality, and quantify the real-world environmental impact of their choices.

Built for the **PromptWars Challenge 6: Urban Air Quality Assistant**.

---

## 🌟 Live Demo & Architecture Highlights

- **Framework**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Design System**: Unique dark-mode glassmorphic aesthetic with ambient breathing animations, responsive bento grids, and fluid particle physics (WCAG 2.1 AA accessible)
- **GenAI Engine**: Google Gemini API (`gemini-1.5-flash`) for real-time streaming advice, schedule generation, and impact audits
- **Real-Time Data**: World Air Quality Index (WAQI) JSON API with 10-minute intelligent in-memory cache
- **Backend & Auth**: Supabase (PostgreSQL with Row-Level Security & Auth)
- **Testing**: Vitest + React Testing Library (19 automated tests covering core utilities and UI components)
- **Deployment Ready**: Optimized for zero-config Vercel hosting

---

## 🎯 Alignment with Judging Parameters

| Criterion | Implementation & Evidence |
| :--- | :--- |
| **Problem Statement Alignment** | **Complete coverage:** Real-time localized AQI monitoring, GenAI conversational assistant for winter smog advisory, personalized daily routines that circumvent thermal inversions, 12+ actionable indoor hacks (ventilation timing, DIY HEPA seals, humidity optimization), and an interactive Impact Calculator comparing before/after emissions and PM2.5 lung exposure. |
| **Code Quality** | Strict TypeScript throughout, clean separation of concerns (`/src/lib`, `/src/hooks`, `/src/components`, `/src/app`), idiomatic Next.js 14 App Router patterns, ESLint integration, and zero external style frameworks (custom Tailwind design token system). |
| **Security** | Multi-tier security: Next.js middleware enforcing HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection`), server-side input sanitization stripping HTML tags, IP-based sliding-window rate limiting (60 req/min), and Supabase Row-Level Security (RLS) policies guarding all user data. |
| **Efficiency** | Dual-tier caching: WAQI requests cached for 10 minutes to minimize external latency, Gemini AI stream responses utilizing `ReadableStream` for instant TTFT (time-to-first-token), light bundle footprint (<180 kB first load), and hardware-accelerated canvas animations respecting `prefers-reduced-motion`. |
| **Testing** | 19 automated tests in Vitest covering class resolution, AQI level classification algorithms, gradient generators, XSS sanitization, number formatting, button loading states, accessibility labels, and health advisory rendering. |
| **Accessibility (a11y)** | Keyboard accessible modals with focus trapping and `Escape` support, high-contrast text ratios exceeding WCAG AA standards, screen-reader landmarks (`<main id="main-content">`, `<nav>`, `<aside>`), ARIA live regions for character counters, and explicit `skip-to-content` navigation. |

---

## 🚀 Key Features

### 1. 🌍 Real-Time Air Quality Dashboard (`/dashboard`)
- Live AQI meter with interactive semi-circular gauge and dynamic color-coded hazard indicators.
- In-depth pollutant breakdown: PM2.5, PM10, O₃, NO₂, SO₂, and CO compared against **World Health Organization (WHO)** 24-hour limits.
- Geolocation auto-detection with fallback reverse-geocoding and city search.
- Contextual health warnings for sensitive demographics (infants, asthmatics, elderly).

### 2. 🤖 GenAI Personal Clean-Air Assistant (`/assistant`)
- Powered by Google Gemini with low-latency streaming responses.
- Pre-configured quick actions: *"Is it safe to exercise outside?"*, *"Indoor air tips for children"*, *"Commute advice during severe smog"*.
- Injects local AQI and pollutant context into the LLM prompt to give hyper-accurate, localized safety directives.

### 3. 🗓️ Low-Emission Daily Routine Planner (`/routines`)
- Synchronizes daily household schedules around winter thermal inversions (when smog is trapped near the surface).
- Filters for remote workers, school children, commuters, and high-heat cooking households.
- Provides concrete, low-polluting alternatives and explains the direct cardiopulmonary benefit of each schedule shift.

### 4. 🏠 Indoor Air Quality Hacks Library (`/hacks`)
- 12+ scientifically validated indoor air optimization tactics categorized into Ventilation, Purification, Plants, Habits, and Monitoring.
- Filterable by difficulty (Easy/Medium/Hard) and budget (Free/Low/Medium).
- Includes DIY Box Fan + MERV-13 air cleaner instructions, window sealing hacks, and top NASA-certified air-filtering plants.

### 5. 📊 Interactive Impact Calculator (`/impact`)
- Dual-column interactive model comparing current habits vs. adopted clean-air practices.
- Real-time Recharts visualization tracking monthly CO₂ abatement (kg), PM2.5 lung exposure reduction (%), and cost savings ($).
- Integrated GenAI Impact Audit delivering personalized epidemiological summaries.

---

## 🛠️ Project Structure

```
promptwars6/
├── src/
│   ├── app/                      # Next.js 14 App Router
│   │   ├── api/
│   │   │   ├── aqi/route.ts      # WAQI API proxy with caching & geo-lookup
│   │   │   ├── chat/route.ts     # Gemini AI streaming endpoint
│   │   │   └── routines/route.ts # GenAI routine generator
│   │   ├── assistant/page.tsx    # Conversational clean-air assistant
│   │   ├── auth/                 # Supabase authentication & callbacks
│   │   ├── dashboard/page.tsx    # Real-time AQI monitoring center
│   │   ├── hacks/page.tsx        # Indoor air quality tactics
│   │   ├── impact/page.tsx       # Personal & community impact calculator
│   │   ├── routines/page.tsx     # Low-emission daily scheduler
│   │   ├── layout.tsx            # Root layout, accessibility landmarks & fonts
│   │   └── page.tsx              # Asymmetric glassmorphism landing page
│   ├── components/
│   │   ├── chat/                 # ChatInput, ChatMessage with Markdown
│   │   ├── dashboard/            # AqiCard, AqiGauge, HealthTips, PollutantBreakdown
│   │   ├── impact/               # ImpactCalculator with Recharts
│   │   ├── landing/              # Canvas ParticleBackground
│   │   ├── layout/               # Navbar with live session detection & Footer
│   │   └── ui/                   # Reusable accessible primitives (Button, Card, Badge, Modal, Input)
│   ├── hooks/                    # useAqi, useChat, useGeolocation
│   ├── lib/                      # gemini.ts, waqi.ts, supabase/, utils.ts
│   ├── test/                     # Vitest test suites (utils.test.ts, components.test.tsx)
│   ├── types/                    # Core TypeScript interfaces
│   └── middleware.ts             # Security headers & rate limiting
├── supabase/
│   └── schema.sql                # PostgreSQL schema with Row-Level Security (RLS)
├── vitest.config.ts              # Vitest test runner configuration
└── tailwind.config.ts            # Custom design tokens & animations
```

---

## ⚡ Getting Started Locally

### Prerequisites
- Node.js 18.17+ or 20+
- Free Gemini API key
- Free Supabase project
- Free WAQI API token

### 1. Installation
```bash
npm install
```

### 2. Environment Configuration
Create or inspect `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
GEMINI_API_KEY=<your-gemini-api-key>
WAQI_API_TOKEN=<your-waqi-token>
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run Automated Tests
```bash
npm run test
```

### 5. Production Build
```bash
npm run build
```

---

## 🚢 Deploying to Vercel

1. Push this repository to your GitHub account:
   ```bash
   git init
   git add .
   git commit -m "feat: complete BreatheSafe urban air quality assistant"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. In the **Environment Variables** section, paste the four keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
   - `WAQI_API_TOKEN`
4. Click **Deploy**. Vercel will automatically run `npm run build` and launch your live application with global CDN caching.

---

## 🔒 Supabase Database Setup

To enable user profile persistence and saved routines, run the contents of [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor:
- Enables Row Level Security (RLS) on all tables.
- Creates automated user profile creation triggers.
- Sets up tables for saved routines and collective community impact metrics.
