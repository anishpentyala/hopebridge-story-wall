# HopeBridge Story Wall

The Story Wall from [HopeBridge](https://hopebridgeservices.vercel.app), a youth-led nonprofit for teen mental health support in King County, WA. This is a standalone copy of that page, submitted to the **CSC Winter Sparkathon**.

Teens can browse short, anonymous stories about three topics: **academic pressure**, **cultural identity**, and **family disconnect**. Stories can be searched, filtered by topic and date, read in full, liked, and reported.

## What was built before vs. during the hackathon

Disclosure, per the Sparkathon rules on pre-existing work:

- **Pre-existing (from the HopeBridge website):** the Story Wall page, its components, the content-moderation code, the Supabase schema (`supabase/migrations`), and the HopeBridge branding.
- **Built for the hackathon:** _fill in what you build between Oct 29 and Nov 29, 2026._

## About the stories

The 2,354 stories in `public/stories.json` are **AI-generated sample stories**, written with an AI assistant to show what story sharing can look like and to seed the wall. They are not real teens' experiences. Real stories submitted through the HopeBridge website are **not** included in this repository.

## Run it

```bash
npm install
npm run dev
```

With no configuration the wall reads `public/stories.json`, so it works out of the box. This copy is read-only: submitting, liking, and reporting need a backend.

To use a live backend, copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for your own Supabase project, with the schema from `supabase/migrations`.

## Tech

React, Vite, Tailwind CSS, Framer Motion. Optional Supabase backend.
