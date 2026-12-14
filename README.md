# 🦁MANEtenace🦁

#### Nara, Craig, Anthony, Daniel, Jocelyn

## React Project for mobile and desktop Manetenance applications


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, 

```bash
npm install
```
then run the development server:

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

## Sign-in

Sign-in is required to access the campus map and submit reports. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the Supabase Auth project. Set those variables when building and deploying the app as well. Enable email/password authentication and create users in Supabase Auth before signing in. The account menu on the map includes sign-out.

## Report storage

The report form records a resource, issue type, Columbia UNI, and optional details. In local development, reports are written to `reporting_tests/` unless Supabase is configured.

To save reports to Supabase:

1. Run `supabase/migrations/20261204000000_create_reports.sql` in the Supabase SQL editor.
2. Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Keep the service-role key server-only. It is used by the report Server Action to call Supabase's REST API and must not use a `NEXT_PUBLIC_` variable.

Production requires both Supabase variables. Without them, submissions return an error instead of writing to ephemeral host storage.

The app also exposes `POST /api/reports` for JSON clients with an authenticated Supabase session cookie. Required fields are `name`, `uni`, `locationId`, `appliance`, and `issueType`; `area` and `description` are optional. A successful response includes a short `reference`.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

The interface uses Press Start 2P for small retro labels and DM Sans for headings and form text.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
