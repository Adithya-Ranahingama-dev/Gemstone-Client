# Gemstone Client

Frontend web client for a Final Year Project that helps users identify gemstones from images, estimate gemstone prices, and review prediction history, with an analytics dashboard for admins.

## Highlights

- User authentication with role-aware access control (user/admin routes).
- Gem identification from uploaded images with ranked top-k class predictions.
- Gem price prediction using structured gem attributes.
- Personal prediction history with filtering and pagination.
- Admin analytics dashboard with counts, trends, distributions, and charts.
- Form validation with clear feedback and toast-based status messages.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- React Router 7
- Tailwind CSS 4
- Radix UI + shadcn/ui components
- React Hook Form + Zod validation
- Recharts (analytics visualizations)
- Sonner (toast notifications)

## Main Pages

- Home
- Identify Gems
- Price Predictions
- My Predictions (authenticated user)
- Admin Dashboard (admin only)
- Sign In / Sign Up

## Project Structure

```text
src/
  components/        Reusable UI and layout components
  lib/
    api/             API clients (auth, prediction, user, admin analytics)
    validation/      Zod schemas for forms
  pages/             Route-level page components
```

## Prerequisites

- Node.js 20+ (recommended)
- npm 10+ (or compatible package manager)
- Running backend API (default expected at http://127.0.0.1:8000)

## Environment Variables

Create a `.env` file in the project root:

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
```

If this variable is not set, the app falls back to `http://127.0.0.1:8000`.

## Getting Started

```bash
npm install
npm run dev
```

Open the app at the local URL printed by Vite (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Type-check and create production build
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint

## API References and Request Samples

- OpenAPI file: `misc/openapi.json`
- HTTP request samples:
  - `misc/http/auth.http`
  - `misc/http/prediction.http`
  - `misc/http/user.http`
  - `misc/http/admin_analytics.http`

These files are useful for backend endpoint testing and understanding payload formats.

## Notes

- Authentication state is stored in `localStorage` (`auth_token`, role/profile fields).
- Protected pages redirect unauthorized users to the appropriate route.
- Prediction and analytics endpoints are expected to follow the API contract consumed in `src/lib/api`.
