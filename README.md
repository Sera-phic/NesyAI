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




Proprietary - All rights reserved

## Contact

For questions or support, contact: [your-email@example.com]
