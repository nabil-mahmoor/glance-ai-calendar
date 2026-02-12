<div align="center">

# ✨ Glance — AI-Powered Calendar & Scheduling Assistant

**Turn photos, voice memos, and text into a perfectly scheduled calendar — powered by AI.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-glance--beta.vercel.app-blue?style=for-the-badge)](https://glance-beta.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## 📸 Screenshots

> **Add your screenshots** to the `public/screenshots/` folder and uncomment the lines below.

<!--
![Landing Page](public/screenshots/1.png)
![Dashboard](public/screenshots/dashboard.png)
![AI Input](public/screenshots/ai-input.png)
![Calendar View](public/screenshots/calendar-view.png)
![Event Detail](public/screenshots/event-detail.png)
-->

---

## 🚀 Overview

**Glance** is an intelligent calendar and scheduling assistant that leverages AI to extract event details from any input — photos of flyers, screenshots, voice memos, or plain text. It uses Mistral AI (including the Pixtral vision model for images) to parse event information and lets you schedule directly to Google Calendar with one click.

### Why Glance?

- 📷 **Snap a photo** of a poster or flyer and Glance extracts the event details
- 🎤 **Speak** your plans and let AI structure them into calendar events
- ✍️ **Type** or paste text and watch it transform into scheduled events
- 📅 **One-click scheduling** to Google Calendar
- 🧠 **AI History** — revisit and re-run any past conversation
- ✅ **Task management** — create, complete, and track to-dos alongside your calendar

---

## ✨ Features

| Feature | Description |
|---|---|
| **AI Event Extraction** | Uses Mistral AI to parse event name, date, time, location, and additional info from text or images |
| **Image Analysis** | Supports image uploads (drag & drop or click) — uses Pixtral 12B vision model to read flyers, posters, screenshots |
| **Voice Input** | Built-in speech-to-text via Web Speech API |
| **Google Calendar Integration** | One-click "Add to Google Calendar" link generation |
| **Interactive Calendar Views** | Day, Week, Month, and Year views with event indicators |
| **Mini Calendar Sidebar** | Quick month overview with event dots and date navigation |
| **Category Filtering** | Auto-categorizes events (Personal, Social, Work, Other) based on keywords |
| **Task Management** | Full CRUD for tasks — create, toggle complete, delete |
| **AI History** | Persistent conversation history with reopen & re-run capabilities |
| **Google OAuth** | Secure authentication via Google with Better Auth |
| **Responsive Design** | Fully responsive — mobile-first with dedicated mobile navigation |
| **Dark Theme** | Sleek dark UI with glassmorphism, backdrop blur, and animated glows |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| [Next.js 16](https://nextjs.org/) | React framework with App Router & Server Components |
| [React 19](https://react.dev/) | UI library |
| [TypeScript 5](https://www.typescriptlang.org/) | Type-safe JavaScript |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first CSS framework |
| [Framer Motion](https://www.framer.com/motion/) | Animations & page transitions |
| [Phosphor Icons](https://phosphoricons.com/) | Icon library |

### Backend & AI

| Technology | Purpose |
|---|---|
| [Mistral AI](https://mistral.ai/) | LLM for text event extraction (`mistral-medium-2508`) |
| [Pixtral 12B](https://mistral.ai/) | Vision model for image analysis (`pixtral-12b-2409`) |
| [Vercel AI SDK](https://sdk.vercel.ai/) | Streaming AI responses with structured object output |
| [Zod](https://zod.dev/) | Schema validation for AI-extracted event data |

### Database & Auth

| Technology | Purpose |
|---|---|
| [PostgreSQL](https://www.postgresql.org/) | Primary database |
| [Prisma 7](https://www.prisma.io/) | ORM with type-safe client generation |
| [Better Auth](https://www.better-auth.com/) | Authentication with Google OAuth |
| [Google APIs](https://developers.google.com/) | Google Calendar link generation |

### Deployment

| Technology | Purpose |
|---|---|
| [Vercel]("https://glance-beta.vercel.app/) | Hosting & deployment platform |

---

## 📁 Project Structure

```
glance-main/
├── app/
│   ├── layout.tsx              # Root layout (Poppins + Bruno Ace fonts, Nav, Footer)
│   ├── page.tsx                # Landing page
│   ├── globals.css             # Global styles & Tailwind config
│   ├── not-found.tsx           # 404 page
│   ├── api/
│   │   ├── auth/[...all]/      # Better Auth catch-all route
│   │   ├── event-data/         # AI event extraction endpoint (Mistral/Pixtral)
│   │   ├── schedule-event/     # Google Calendar scheduling endpoint
│   │   ├── get-events/         # Fetch user events
│   │   ├── events/[id]/        # Single event CRUD (DELETE/PUT)
│   │   ├── tasks/              # Task CRUD API
│   │   └── ai-history/         # AI conversation history API
│   ├── components/
│   │   ├── Navigation.tsx      # Top navigation bar
│   │   ├── Footer.tsx          # Footer component
│   │   ├── Welcome.tsx         # Landing page hero with carousel
│   │   ├── DashboardClient.tsx # Dashboard with timeline
│   │   └── HomeClient.tsx      # Home page client component
│   ├── dashboard/              # Dashboard page
│   ├── home/                   # Home page (post-login)
│   └── input/
│       ├── page.tsx            # AI input page (server component)
│       └── input-client.tsx    # Main AI input interface (client component)
├── lib/
│   ├── auth.ts                 # Better Auth config (Google OAuth)
│   ├── db.ts                   # Prisma client singleton
│   ├── actions/
│   │   └── auth-actions.ts     # Server actions for auth
│   └── generated/prisma/       # Auto-generated Prisma client
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── prisma.config.ts        # Prisma configuration
│   └── migrations/             # Database migrations
├── public/                     # Static assets
│   └── screenshots/            # README screenshots (add yours here)
├── types/
│   └── globals.d.ts            # Global TypeScript declarations
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript configuration
└── eslint.config.mjs           # ESLint configuration
```

---

## 📊 Database Schema

The app uses PostgreSQL with Prisma ORM. Key models:

| Model | Description |
|---|---|
| `User` | User accounts (synced from Google OAuth) |
| `Session` | Active user sessions |
| `Account` | OAuth provider accounts (Google) |
| `Verification` | Email/token verification records |
| `Event` | Calendar events with title, date, time, location, description, and Google Calendar link |
| `Task` | User tasks with title and completion status |
| `AIHistory` | Stored AI conversation history (query, response, type) |

---

## ⚡ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (recommended: 20+)
- [npm](https://www.npmjs.com/), [yarn](https://yarnpkg.com/), [pnpm](https://pnpm.io/), or [bun](https://bun.sh/)
- A [PostgreSQL](https://www.postgresql.org/) database (e.g., [Neon](https://neon.tech/), [Supabase](https://supabase.com/), or local)
- A [Google Cloud Console](https://console.cloud.google.com/) project with OAuth 2.0 credentials
- A [Mistral AI](https://console.mistral.ai/) API key

### 1. Clone the Repository

```bash
git clone https://github.com/Dulshan-Rajeewa/glance-main.git
cd glance-main
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"

# Better Auth
BETTER_AUTH_SECRET="your-secret-key-here"
BETTER_AUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Mistral AI
MISTRAL_API_KEY="your-mistral-api-key"
```

<details>
<summary><strong>🔑 How to get these credentials</strong></summary>

**Database (PostgreSQL):**
- Sign up at [Neon](https://neon.tech/) or [Supabase](https://supabase.com/) for a free hosted PostgreSQL database
- Copy the connection string

**Google OAuth:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Navigate to **APIs & Services → Credentials**
4. Create an **OAuth 2.0 Client ID** (Web application)
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy the Client ID and Client Secret

**Mistral AI:**
1. Go to [Mistral Console](https://console.mistral.ai/)
2. Create an API key
3. Copy the key

</details>

### 4. Set Up the Database

```bash
# Generate the Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev
```

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌍 Deployment

This project is deployed on **Vercel**.

### Live URL: [https://glance-beta.vercel.app/](https://glance-beta.vercel.app/)

### Deploy Your Own

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add all environment variables from your `.env` file
5. Deploy!

> **Note:** Make sure to update `BETTER_AUTH_URL` to your Vercel deployment URL and add the production callback URL to your Google OAuth credentials.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Dulshan-Rajeewa/glance-main)

---

## 🔧 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma generate` | Generate Prisma client |
| `npx prisma migrate dev` | Run database migrations |
| `npx prisma studio` | Open Prisma Studio (database GUI) |

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ by [Team Visual Vibers](https://github.com/Dulshan-Rajeewa)**

⭐ Star this repo if you found it useful!

</div>
