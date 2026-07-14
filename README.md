# Pulseboard — AI-Powered User Dashboard (Proof of Concept)

## Live demo

https://upwork-demo-w534-mvp-mobile-web-das.vercel.app


A working slice of an MVP admin panel: mock login → user directory → profile
pages → one real AI feature (text summarization), in a fully responsive
Next.js web app that reads credibly on both desktop and mobile.

## What it demonstrates

- **Mock login** at `/` — any credentials accepted, a client-side session flag
  stands in for real auth.
- **User directory** at `/dashboard` — 5 seeded profiles rendered from
  in-memory JSON (no database).
- **Profile detail** at `/dashboard/[userId]` — per-user page with a long bio
  that doubles as sample text for the summarizer.
- **AI summarizer** at `/dashboard/ai` — paste text, get a genuine LLM summary.
  **Bring your own key**: the visitor picks Anthropic / OpenAI / Google in
  `/settings`, pastes their own API key (stored only in their browser's
  localStorage) and the call goes browser → provider directly via the Vercel
  AI SDK. The demo never proxies, logs or bills anyone's key. Without a key,
  everything else still works and the AI page shows a hint instead.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Vercel AI SDK
(`ai` + `@ai-sdk/anthropic` / `@ai-sdk/openai` / `@ai-sdk/google`) ·
Playwright acceptance tests.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

## Test

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```

Tests cover every acceptance criterion (login flow, 5-user list, profile
navigation, AI summary under 5s, responsive layout, no console errors) plus
the BYOK gate. The LLM is stubbed with a `provider: "mock"` sentinel in
localStorage, so no real API key is ever needed to run them.
