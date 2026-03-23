![Računica](public/assets/img/og.jpg)

# Računica

A web app for managing Serbian utility bills. Scan the NBS IPS QR code on any bill, archive it, track your expenses, and copy payment data directly into your e-banking app - no more missed or forgotten payments.

## Features

- **NBS IPS QR Scanner** - scan any utility bill (electricity, water, heating, internet, phone) in seconds
- **Manual entry** - add bills without a QR code
- **Expense analytics** - monthly and yearly charts, category breakdowns, cost trends
- **Payment reminders** - push notifications before due dates
- **Easy payment** - copy all payment fields to clipboard for e-banking
- **PWA** - installable on Android and iOS, works like a native app
- **Dark mode** - full light/dark theme support

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (T3 Stack) |
| API | [tRPC](https://trpc.io) + [TanStack Query](https://tanstack.com/query) |
| Database | [Prisma](https://prisma.io) + PostgreSQL |
| Auth | [Auth.js v5](https://authjs.dev) (NextAuth beta) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| QR Scanning | [@zxing/browser](https://github.com/zxing-js/library) |
| Charts | [Recharts](https://recharts.org) |
| Notifications | Web Push API |
| Validation | [Zod](https://zod.dev) |
| Deployment | [CapRover](https://caprover.com) (Docker Swarm) |
| CI/CD | Gitea Actions - build, push image, deploy to CapRover |
| Demo reset | Host cron job via `docker exec` every 6 hours |

## How It Works

**Bill scanning** - The browser's camera feed is processed by ZXing to decode NBS IPS QR codes client-side. The parsed payment data is validated with Zod and submitted via a tRPC mutation to be stored in PostgreSQL.

**Push notifications** - A separate notification worker service runs alongside the web app. It processes a `NotificationQueue` table, sending Web Push messages to subscribed devices for due date reminders and monthly summaries. Notification preferences are per-user and configurable in settings.

**Authentication** - Auth.js handles sessions with support for OAuth, magic link email, and Authentik SSO. Which providers are enabled is controlled via env vars, allowing flexible self-hosted deployments.

**Demo account** - A fixed demo user is seeded into the database with sample bills and statistics. A host-level cron job runs `demo-reset.ts` every 6 hours via `docker exec` into the running container, wiping and re-seeding the demo user's data to keep it clean between sessions.

**CI/CD** - Gitea Actions builds a Docker image on every push to `main`, pushes it to a private container registry, and triggers a CapRover deploy via webhook. The app runs in Docker Swarm managed by CapRover on a self-hosted Debian VM.

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database

### Setup

1. **Clone and install dependencies**

   ```bash
   git clone https://github.com/shommey/racunica.git
   cd racunica
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in the required values in `.env`:

   | Variable | Description |
   |---|---|
   | `DATABASE_URL` | PostgreSQL connection string |
   | `AUTH_SECRET` | Random secret (`npx auth secret`) |
   | `EMAIL_SERVER_*` / `EMAIL_FROM` | SMTP config for magic link auth |
   | `AUTH_URL` | Your app's public URL |
   | `NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY` / `WEB_PUSH_PRIVATE_KEY` | VAPID keys for push notifications |

3. **Run database migrations**

   ```bash
   npm run db:migrate
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Useful Scripts

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run db:studio    # Open Prisma Studio (DB GUI)
npm run db:seed      # Seed the database
npm run check        # Lint + type-check
```
