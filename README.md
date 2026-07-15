# NesyAI

An AI-powered mental wellness platform using neuro-symbolic AI to provide explainable wellness support.

## ⚠️ Important Disclaimer

**NesyAI provides wellness support, not medical diagnosis or treatment.** If you're in crisis:
- 🇺🇸 Call 988 (Suicide & Crisis Lifeline) or 911
- 🇺🇸 Text "HELLO" to 741741 (Crisis Text Line)

## Features

- 🤖 **Conversational AI Dashboard** - Chat with NeSy, an empathetic AI companion with 3D avatar
- 📊 **Mental Wellness Tracking** - Explainable wellness scores using neuro-symbolic fusion
- 🎤 **Voice Analysis** - Emotion detection from voice pitch, tone, and speech patterns
- 📝 **Profile Insights** - Track mental stability over time with detailed explanations
- ✅ **AI Tasks & Diary** - Get wellness task suggestions and maintain a private journal
- 🩺 **Crisis Detection** - Hybrid detection system (keywords + ML + symbolic rules)
- 💬 **Therapist Marketplace** - Connect with licensed therapists when needed

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, Shadcn UI
- **3D Avatar**: React Three Fiber, Ready Player Me
- **State Management**: Zustand, React Query
- **Database**: PostgreSQL (via Supabase)
- **Storage**: Supabase Storage
- **AI Models**:
  - Whisper (tiny) - Speech-to-text (~150MB)
  - distilBERT - Text emotion analysis (~255MB)
  - Hume AI API - Voice emotion analysis
  - Custom crisis classifier - Fine-tuned distilBERT

## Setup

### 1. Prerequisites

- Node.js 20+ (you have 20.11.1 ✅)
- npm or yarn
- Supabase account (or local PostgreSQL)

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

Follow the instructions in `database/README.md`:

**Quick Start with Supabase (Recommended):**
1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL in `database/schema.sql`
3. Create storage buckets: `voice-recordings`, `avatars`, `therapist-photos`
4. Copy your credentials to `.env.local`

### 4. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (keep secret!)
- `HUME_AI_API_KEY` - Hume AI API key for voice emotion analysis
- `JWT_SECRET` - Random secret for JWT signing

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
nesyai/
├── app/                      # Next.js App Router
│   ├── (dashboard)/         # Dashboard routes (authenticated)
│   │   ├── page.tsx         # Conversational dashboard (main)
│   │   ├── profile/         # Profile & wellness tracking
│   │   └── therapists/      # Therapist marketplace
│   └── api/                 # API routes
├── components/              # React components
│   ├── ai/                  # AI-related components
│   └── shared/              # Shared UI components
├── lib/                     # Core libraries
│   ├── ai/                  # AI models, rules, fusion
│   │   ├── models/          # Whisper, emotion models
│   │   ├── rules/           # PHQ-9/DSM symbolic rules
│   │   ├── fusion/          # Neuro-symbolic fusion
│   │   └── explainability/  # Explainability traces
│   ├── api/                 # API client abstraction
│   ├── services/            # Business logic services
│   └── supabase/            # Database & storage clients
├── database/                # Database schema & migrations
└── public/                  # Static assets (3D models, etc.)
```

## Development Roadmap

- [x] Task 1: Project setup & database schema ✅
- [ ] Task 2: 3D Avatar with Ready Player Me
- [ ] Task 3: Conversational dashboard UI
- [ ] Task 4: Conversation API & storage
- [ ] Task 5: AI greeting & response (stub)
- [ ] Task 6: Whisper transcription
- [ ] Task 7: Hume AI emotion analysis
- [ ] Task 8: Text emotion analysis
- [ ] Task 9: Wellness score generation
- [ ] Task 10-30: See implementation plan

## Color Palette

Locked design colors (do not substitute):
- Background (dark): `#0F1E33`
- Primary accent: `#3B5A80`
- Light surface: `#DCE9F5`
- Calm/positive: `#7FB69E`
- Light-mode bg: `#F4F1EA`
- Primary text: `#2A2E35`
- Secondary text: `#8B95A5`
- Warm accent: `#D9A566` (achievements only)

## Architecture Principles

- **SOLID** - Single responsibility, open-closed, Liskov substitution, interface segregation, dependency inversion
- **DRY** - Don't repeat yourself
- **Feature-based folders** - Group by feature, not by type
- **API abstraction** - All API calls go through `lib/api/client.ts`
- **Error boundaries** - Every major section wrapped in error boundary
- **Type safety** - Strict TypeScript, no `any` types

## Model Sizes & Storage

- Whisper tiny: ~150MB
- Text emotion model: ~255MB
- Crisis classifier: ~255MB
- **Total backend models**: ~660MB

## Payment Integration Status

⚠️ **Payment integration is currently stubbed** for MVP. Session bookings create records with `payment_intent_id = "STUB_" + UUID`. Future integration planned with Stripe.

## License

Proprietary - All rights reserved

## Contact

For questions or support, contact: [your-email@example.com]
