# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

The founder chose SvelteKit (TypeScript) for the app, built as a static, browser-only app (adapter-static, no server). Shared export parsers live in `packages/core`; the MCP server (`apps/mcp`, Node) comes later. The landing page is the SvelteKit route `apps/web/src/routes/+page.svelte` (prerendered); the app is `/app`.

## Users

People who use more than one AI chat app (ChatGPT, Claude, Gemini) and lose track of old answers: developers and AI power users, students, and creators, served equally. Developers who also use Claude Code or Cursor get extra value from the agent features, but they are one audience among several, not the lead.

Their job: find an answer, code snippet, decision or draft from a past AI chat in seconds, regardless of which AI it was in, and reuse it without re-explaining a project to an AI.

## Product Purpose

AllMyChats imports the official chat exports from ChatGPT, Claude and Gemini and makes every conversation searchable in one place, inside the user's browser. It then lets the user reuse what they find: as a Cheat Sheet pasted into any AI, as Markdown files they own, or as memory their coding agent can search.

Success: a user finds a chat they half remember in seconds, and stops re-explaining their project to AI tools.

## Positioning

Two claims, held equally:

1. **Local-first, across all AIs.** One archive of chats from every AI, built from the official export files and processed on the user's own device: no account, no browser extension reading their tabs, nothing uploaded unless they switch on encrypted sync. No single AI company will build search across its rivals.
2. **Memory for coding agents.** Through an MCP server, Claude Code and Cursor can search the user's real past chats and return the dated conversation where a decision was made, not a summary a model made up. This is the main reason to pay.

## Operating Context

- Users get their data from each AI's own export: ChatGPT (Settings › Data controls › Export data), Claude (Settings › Privacy › Export data), Gemini (Google Takeout). Each arrives as a zip by email.
- The user drops the zip into the web app; it is parsed and indexed in the browser (IndexedDB). New chats appear only after a fresh export is re-imported; there is no live sync with the AI sites.
- Developers connect the MCP server to Claude Code or Cursor with one command and ask their agent about past decisions.
- Main alternatives users have today: each AI's own weak search (Claude's is the weakest), browser extensions such as AI Toolbox (break on site redesigns, sync data to their servers, priced per AI), and hand-written handoff/context files.

## Capabilities and Constraints

- **Core (free):** import ChatGPT, Claude and Gemini exports; full-text search across titles and messages; tags and folders; unlimited Markdown/PDF export; AllMyChats Wrapped (a shareable yearly summary of the user's chats); 3 Cheat Sheets.
- **Pro:** unlimited Cheat Sheets; MCP server for Claude Code and Cursor; search by meaning (on-device embeddings); encrypted sync between devices.
- **Terminology:** *Cheat Sheets* (a structured Markdown page built from selected chats, trimmed to a token budget; renamed from "Context Packs", which a competitor uses); *AllMyChats Wrapped*; *Recall* was suggested for the MCP feature but not confirmed.
- **Constraints:** no AI is required for the core product and none runs on our servers; the user's own agent does any summarising. Export formats can change and must be handled per source. The app is not a browser extension.
- **Pricing (planned):** Free; Pro ₹199 a month in India (UPI), $4 a month elsewhere; a 14-day refund. A one-year founder price of ₹1,499 / $19 was discussed. Not final until launch.
- **Undecided:** final domain; real waitlist endpoint (currently a stand-in email on `.example`); whether new chats will ever sync automatically.

## Brand Commitments

- **Name:** AllMyChats.
- **Pickup line (what it is):** "Ctrl+F for your entire AI life."
- **Hook line (why you need it):** "Never explain your project to an AI twice."
- **Launch-post line:** "The search bar ChatGPT forgot to build."
- **Voice:** plain and direct, no AI-sounding filler; avoid the patterns in the "AI slop" research (fragment headlines, "finally", "not just X", fake urgency).
- **Binding visual choices the founder made:** a light theme, and orange `#ff5b1f` as the accent.
- Not affiliated with OpenAI, Anthropic or Google; their names and logos appear only to name the tools it works with.

## Evidence on Hand

- A landing page build: `apps/web/src/routes/+page.svelte` (on the taste-skill kit's CSS/JS in `apps/web/static/assets`), plus a design canvas of earlier explorations.
- The business plan with research-backed reasoning: `PLAN.md`.
- Research reports in `~/reports/` and notes in `~/research_notes/` (AI Toolbox weaknesses, developer pain points on Reddit, AllMyChats demand on Reddit, AI-slop UI patterns).
- **Absent, do not fabricate:** no users, no testimonials, no customer logos, no usage or revenue figures, no press. All chats, counts and dates shown in mock-ups (for example "2,184 chats") are sample content.

## Product Principles

1. **The user owns their chats.** Local by default; any upload is opt-in and encrypted.
2. **Find, then reuse.** Search is the free hook; Cheat Sheets and agent memory are what save real time.
3. **Neutral across AI vendors.** Treat ChatGPT, Claude and Gemini equally; never depend on one vendor's private interface.
4. **Show the real chat.** Return the dated, verbatim conversation rather than a generated summary of it.
5. **Honest and plain.** No invented proof, no fake scarcity, no AI-slop copy.
