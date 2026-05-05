This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

# Day 3 — Dispatcher Web App

Day 3 of a 14-day AI builder sprint. Wraps the Day 2 multi-tool dispatcher in a Next.js web UI deployed to Vercel.

## What it does

A web frontend where a q-commerce ops manager types natural-language requests, and Claude routes them to the right tool (metrics, rider lookups, complaints, scheduling). Returns the chosen tool, its arguments, and the result inline.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Anthropic TypeScript SDK
- Deployed to Vercel

## Live demo

[your-vercel-url]

## What I learned

- Next.js API routes are serverless functions — same concepts as Python but TypeScript
- Tool use schemas translate identically between Python and TS SDKs
- The two-pass content block scan from Day 2 carries over directly
- Vercel CLI deploys + env var management make shipping take minutes, not hours

## Next

Day 4 — RAG over real documents.