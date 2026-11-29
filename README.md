# FASHION KILLA

Fashion social platform and marketplace foundation. The current module is Phase 0: design system, Supabase authentication, profiles and media access boundaries.

## Project setup

1. Copy `.env.example` to `.env.local` and set the Supabase public URL and publishable key. Do not expose a service-role key.
2. Apply the SQL files in `supabase/migrations` in order with the Supabase CLI.
3. Add `http://localhost:3000/auth/callback` and the production equivalent to Supabase Auth redirect URLs.
4. Use `npm run typecheck`, `npm run lint`, and `npm run test` before merging changes.

The system design, schema plan, RLS principles, and delivery sequence are documented in [docs/architecture.md](docs/architecture.md).

## Current routes

- `/feed` - published public posts from Supabase, with an empty state when no posts exist.
- `/create` - authenticated image upload and post publishing flow.
- `/settings/profile` - authenticated profile and avatar settings.
- `/u/[username]` - public discoverable profile page.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## GitHub Pages preview

The repository includes a static preview build for GitHub Pages. The production app keeps its Supabase-powered server routes, while `.github/workflows/deploy-pages.yml` stages a browser-only demo during CI and publishes the generated `out` directory.

After pushing to `main`, enable **Settings → Pages → Source → GitHub Actions** if Pages is not enabled yet. The preview will be available at:

`https://qbee21.github.io/fashionkilla/`
