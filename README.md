<h1 align="center">
  TanStack Start Convex
</h1>

<div align="center">
  <p>
    A production-ready Convex Stack for your next SaaS application with Mayar integration, TanStack, Resend, Tailwindcss, and shadcn.
  </p>
</div>

---

## Features

- 🧩 **Convex** - Complete, reactive, typesafe backend with authentication and file storage
- ⚡ **Vite** - Next-Gen Frontend Tooling
- 🛍️ **Mayar** - Indonesian payment gateway with local payment methods support
- 🔑 **Authentication** - Email/Password and Google OAuth
- 🔐 **Password Reset** - Complete forgot password flow with email verification
- 🎨 **TailwindCSS** - Utility-First CSS Framework
- 📐 **ShadCN** - Composable React components
- 🌙 **Theming** - Light and Dark mode support
- �️ **TsanStack Router** - Type-safe routing with file-based routes
- � ***Resend** - Transactional emails
- � ***React Email** - Customizable email templates
- 📥 **File Uploads** - Profile picture uploads with Convex storage
- 🌐 **I18N** - Internationalization support
- 📱 **Responsive** - Mobile-first design

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React 18, Vite, TailwindCSS |
| Routing | TanStack Router |
| Backend | Convex |
| Authentication | @convex-dev/auth (Password + Google OAuth) |
| Payment | Mayar (Indonesian Payment Gateway) |
| Email | Resend + React Email |
| Forms | TanStack Form + Zod |
| State | TanStack Query + Convex React |

---

## Project Structure

```
├── convex/                 # Convex backend
│   ├── _generated/         # Auto-generated Convex files
│   ├── email/              # Email templates
│   │   └── templates/      # React Email components
│   ├── otp/                # OTP verification logic
│   ├── auth.ts             # Authentication configuration
│   ├── http.ts             # HTTP endpoints (webhooks)
│   ├── mayar.ts            # Mayar payment integration
│   ├── passwordReset.ts    # Password reset functions
│   └── schema.ts           # Database schema
├── src/
│   ├── routes/             # TanStack Router file-based routes
│   │   ├── _app/
│   │   │   ├── _auth/      # Protected routes (dashboard, onboarding)
│   │   │   ├── login/      # Login page
│   │   │   ├── signup/     # Signup page
│   │   │   ├── forgot-password/  # Forgot password page
│   │   │   └── reset-password/   # Reset password page
│   │   └── index.tsx       # Landing page
│   ├── ui/                 # UI components (shadcn-style)
│   ├── utils/              # Utility functions
│   └── i18n.ts             # Internationalization config
├── docs/                   # Documentation
├── public/                 # Static assets
└── site.config.ts          # Site configuration
```

---

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Convex account ([convex.dev](https://convex.dev))
- Resend account ([resend.com](https://resend.com))
- Mayar account ([mayar.id](https://mayar.id)) - for payment features
- Google Cloud Console project - for Google OAuth (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/tanstack-start-convex.git
cd tanstack-start-convex
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# Convex (will be auto-filled after npx convex dev)
CONVEX_DEPLOYMENT=dev:your-deployment-name
VITE_CONVEX_URL=https://your-deployment.convex.cloud

# Resend - for transactional emails
AUTH_RESEND_KEY=re_your_resend_api_key
AUTH_EMAIL=noreply@yourdomain.com

# Application URLs
HOST_URL=http://localhost:5173
SITE_URL=http://localhost:5173

# Mayar Payment Gateway
MAYAR_API_KEY=your_mayar_api_key
MAYAR_API_URL=https://api.mayar.id

# Google OAuth (optional)
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
```

### 4. Setup Convex

Initialize Convex and create a new project:

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to existing)
- Deploy your schema and functions
- Start the Convex development server

### 5. Set Convex Environment Variables

Set the required environment variables in Convex dashboard or via CLI:

```bash
# Resend
npx convex env set AUTH_RESEND_KEY "re_your_resend_api_key"

# Site URL (for email links)
npx convex env set SITE_URL "http://localhost:5173"

# Mayar
npx convex env set MAYAR_API_KEY "your_mayar_api_key"

# Google OAuth (optional)
npx convex env set AUTH_GOOGLE_ID "your_google_client_id"
npx convex env set AUTH_GOOGLE_SECRET "your_google_client_secret"
```

### 6. Start Development Server

```bash
npm run dev
```

This runs both frontend (Vite) and backend (Convex) in parallel.

Open [http://localhost:5173](http://localhost:5173) to see your app.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (frontend + backend) |
| `npm run dev:frontend` | Start only Vite frontend |
| `npm run dev:backend` | Start only Convex backend |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |

---

## Configuration

### Site Configuration

Edit `site.config.ts` to customize your site:

```typescript
export default {
  siteTitle: "Your App Name",
  siteDescription: "Your app description",
  siteUrl: "https://yourapp.com",
  siteImage: "/images/og-image.png",
  favicon: "/favicon.ico",
  twitterHandle: "@yourhandle",
  email: "hello@yourapp.com",
  address: "Your address",
};
```

### Database Schema

The database schema is defined in `convex/schema.ts`:

- **users** - User profiles with email, name, image
- **authAccounts** - Authentication accounts (password, OAuth)
- **plans** - Subscription plans (Free, Pro)
- **subscriptions** - User subscriptions
- **transactions** - Payment transactions

### Authentication

Authentication is configured in `convex/auth.ts`:

- **Password** - Email/password authentication with OTP verification
- **Google OAuth** - Sign in with Google

---

## Third-Party Services Setup

### Resend (Email)

1. Create account at [resend.com](https://resend.com)
2. Verify your domain or use the sandbox
3. Create an API key
4. Set `AUTH_RESEND_KEY` in environment variables

### Mayar (Payment)

1. Create account at [mayar.id](https://mayar.id)
2. Get your API key from dashboard
3. Set `MAYAR_API_KEY` in environment variables
4. Configure webhook URL in Mayar dashboard: `https://your-convex-url.convex.site/mayar-webhook`

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `https://your-convex-url.convex.site/api/auth/callback/google`
6. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`

---

## Deployment

### Frontend (Netlify)

1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

### Backend (Convex)

Convex automatically deploys when you push to your repository if you've set up the GitHub integration, or deploy manually:

```bash
npx convex deploy
```

---

## Documentation

Additional documentation is available in the `docs/` folder:

- [Forgot Password Flow](docs/FORGOT_PASSWORD.md)
- [Password Reset Scenarios](docs/PASSWORD_RESET_SCENARIOS.md)

---

## License

MIT License - see [LICENSE](LICENSE) for details.
