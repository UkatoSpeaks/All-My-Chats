# AllMyChats 💬
### Every AI chat you've ever had, in one place you own.

> **Tagline:** *"ChatGPT + Claude + Gemini. All my chats."*

---

## 1. Name

**Name: AllMyChats.** It's bold and blunt, and it says exactly what the app does: **all your AI chats in one place**. Anyone hearing it gets the idea instantly, with no explaining needed.

- **Pickup line (what it is): "Ctrl+F for your entire AI life."**
- **Hook line (why you need it): "Never explain your project to an AI twice."**
- **Launch-post line (Reddit/X): "The search bar ChatGPT forgot to build."**
- **Feature names:** *Cheat Sheets* (renamed from "Context Packs", which the open-source tool Constellate already uses)
- **Taglines to test:**
  - *"ChatGPT + Claude + Gemini. All my chats."*
  - *"Your AI forgot. AllMyChats didn't."*
  - *"Every AI chat. One search."*
- **Domain ideas:** `allmychats.com`, `allmychats.app`, `allmychats.ai`, `allmychat.app` (singular backup)
- **Feature names:** *AllMyChats Wrapped*, *AllMyChats MCP*, *Cheat Sheets*
- **Handles:** `@allmychats` on X, GitHub, Reddit, Product Hunt

> ✅ Before you commit, check that the domain is free, that the handles are free on X/GitHub/Reddit, and run a quick trademark and App Store / Chrome Web Store search for "AllMyChats".

---

## 2. One-liner and problem

**One-liner:** Drop in your ChatGPT, Claude and Gemini exports, then search, organise and reuse every AI conversation instantly, privately, in your browser.

**The problem:**
- People use **2–4 AIs** and their chats are scattered across them.
- Built-in search in each app is weak: *"Why doesn't a $965B company have a working search function!?"* (Reddit).
- Moving to another AI means **re-explaining context**: developers say they *"lose a couple of hours each week"* (Reddit).
- "Finding information" is developers' **#1 time sink (51%)** (Atlassian 2026).
- The current leader, **AI Toolbox**, is buggy, breaks every 2–3 weeks, charges per platform and stores your data on its servers.

---

## 3. Who it's for

| Segment | Why they care | Priority |
|---|---|---|
| 👨‍💻 **Developers and AI power users** | Hundreds of chats about code, prompts and debugging; switch tools all the time | 🥇 First |
| 🎓 **Students** | Study chats across ChatGPT and Gemini; want notes and export | 🥈 |
| ✍️ **Creators and writers** | Ideas, scripts and drafts spread across AIs | 🥉 |
| 🇮🇳 **Indian users** | Want cheap UPI pricing, not dollar cards | Pricing angle |

---

## 4. Why it beats AI Toolbox (not a clone)

| AI Toolbox weakness | AllMyChats answer |
|---|---|
| Breaks every 2–3 weeks (it reads the live sites) | Works from **official export files**, which change rarely |
| Data synced to its servers, not end-to-end encrypted | **Local-first**: everything stays in your browser (IndexedDB). No account needed |
| Search gets stuck on "syncing my history" | **Instant full-text search** on your own device |
| Separate price for each AI ($9.99/mo each) | **One price for all AIs**, plus a **UPI** option |
| Free plan: 2 folders and 10 prompts | Generous free plan |
| Refund voided if you export 50+ chats | **Unlimited free export** |
| Lives inside one AI's sidebar | **One place across all AIs** |
| Chrome extension only | **Web app**: works in any browser, free to publish |

---

## 4b. Selling point, assets and why people pay

### Main selling point
> **"The only place where every chat from every AI lives together: searchable in 1 second, private on your device, and usable by your AI agents."**

Three pillars:
1. **All AIs in one place.** ChatGPT, Claude and Gemini will never build search across their rivals. We are neutral.
2. **Private by design.** Chats never leave the device. This is the headline against AI Toolbox.
3. **It doesn't break.** It's built on official exports, not by reading the live sites.

### Our assets (what gets more valuable over time)
| Asset | Why it matters |
|---|---|
| **The user's growing archive** | Every month of chats makes the app more useful. After 6 months, leaving means losing your history, which is a natural switching cost |
| **The MCP memory layer** | Once Claude Code or Cursor queries your history daily, we become infrastructure in a developer's workflow, which is very sticky |
| **Being neutral across vendors** | The one thing OpenAI, Anthropic and Google can't copy without helping their rivals |
| **Import parsers for every AI** | Maintaining reliable parsers for every format is work others skip |
| **Audience from Wrapped** | Every shared card brings new users for free, and the email list belongs to us |

### What people will pay for
**Rule:** *free = keep and search your history. Paid = make your history work for you.*

| They pay to… | Pro feature | Who pays most |
|---|---|---|
| ⏱️ **Stop re-explaining context** when switching AIs ("I lose a couple of hours each week") | Unlimited **Cheat Sheets** | Developers, power users |
| 🤖 **Give their coding agents a memory** ("what did I decide about auth last month?") | **MCP server** | Developers (highest willingness to pay) |
| 🔎 **Find chats by meaning,** not exact words | **Semantic search** | Everyone with 500+ chats |
| 🛡️ **Never lose a chat,** even if they switch laptops or their AI account is deleted | **Encrypted sync and backup** | Everyone (peace of mind) |
| 🗂️ **Not organise by hand** | **Auto-organise** into projects and topics | Busy users, students |

**Expected buyers:** developers and AI power users pay. Students and casual users mostly stay free and spread the word through Wrapped.

> ⚠️ **Not validated yet:** these reasons to pay come from Reddit complaints and AI Toolbox's numbers, not from asking users. **In week 4, ask the first 20 users:** "Which Pro feature would you pay ₹199/$4 a month for?" Build and price Pro around their answers.

---

## 5. Features

### 🟢 MVP (free, weeks 1–3)
1. **Drag-and-drop import:** drop the ChatGPT export `.zip` (Claude and Gemini in week 2).
2. **Local storage:** parsed in the browser, saved to IndexedDB, nothing uploaded.
3. **Instant search:** across all chats, with filters (AI, date, has code) and highlighted matches.
4. **Clean reader:** read any conversation with code blocks, copy buttons and a light/dark theme.
5. **Tags and folders:** organise chats manually.
6. **Export:** any chat or folder to Markdown or PDF, without limits.
7. **Re-import merge:** importing a newer export updates the archive without creating duplicates.

### 🟡 v1 "wow" features (weeks 3–5)
8. **Cheat Sheets** 📦: pick chats, get one clean summary you can paste into another AI ("here's everything we discussed about my app"). *Solves the "re-explaining context" pain.*
9. **"Your AI Wrapped"** 🎁: stats such as total chats, favourite AI, top topics, longest chat and late-night coding sessions, with a **shareable card** for X or Instagram. *This is the growth engine.*
10. **Code snippet library:** pulls every code block out of every chat so you can search code only.
11. **Prompt library:** saves your best prompts automatically ("you asked this 14 times").
12. **Pins and favourites:** star important answers.

### 🔵 Pro (paid, weeks 5–8)
13. **Auto-organise:** groups chats into projects and topics automatically.
14. **Semantic search:** "that chat where we fixed the login bug", even when the wording doesn't match. An on-device embedding model, or the user's own API key.
15. **MCP server** 🤖: Claude Code, Cursor and other agents can search your chat history ("what did I decide about auth last month?"). Ships as a small local CLI that reads an exported index.
16. **Encrypted sync across devices:** optional, end-to-end encrypted, so the server can't read anything.
17. **Scheduled export reminders:** "It's been 2 weeks, re-import your latest chats."

### ⚪ Later
18. **Extension for auto-sync** (Firefox and Edge stores are free; Chrome once you have $5).
19. More AIs: Grok, Perplexity, DeepSeek, Copilot.
20. Team or shared archives (shared knowledge base from chats).
21. Mobile-friendly PWA.

---

## 6. How it works (tech)

```
User's browser (everything runs here)
┌────────────────────────────────────────────┐
│ Drop .zip → JSZip unzips → Web Worker      │
│   parses conversations.json (ChatGPT)      │
│   / Claude export / Gemini Takeout         │
│        ↓                                   │
│ Normalise → { id, source, title, date,     │
│              messages[] }                  │
│        ↓                                   │
│ IndexedDB (Dexie) + search index           │
│   (MiniSearch / FlexSearch)                │
│        ↓                                   │
│ UI: search · reader · tags · export        │
└────────────────────────────────────────────┘
        (no server needed for the free plan)
```

| Part | Choice | Why |
|---|---|---|
| Framework | **Next.js** or **Vite + React** | Fast, free hosting |
| Hosting | **Vercel / Netlify / Cloudflare Pages** | ₹0 |
| Unzip | JSZip | Runs in the browser |
| Parsing | Web Worker | Big exports don't freeze the page |
| Storage | IndexedDB via **Dexie** | Local, handles large data |
| Search | **MiniSearch** or **FlexSearch** | Instant full-text search, client-side |
| PDF export | Browser print or `pdf-lib` | Free |
| Payments (later) | **Razorpay** (UPI/INR) + Lemon Squeezy or Polar (global) | UPI for India, cards abroad |
| Auth (Pro only) | Clerk or Supabase Auth | Needed only for sync and Pro |

**Export formats to verify before building:**
- ChatGPT: Settings → Data controls → **Export data**, which emails a `.zip` containing `conversations.json` ✅
- Claude: Settings → Privacy → **Export data** (check the current menu and format)
- Gemini: **Google Takeout** → Gemini Apps activity (format is messier, so it comes last)

---

## 7. Pricing

| Plan | Price | Includes |
|---|---|---|
| **Free** | ₹0 | Import all 3 AIs, unlimited chats, search, tags, export, AI Wrapped |
| **Pro** | **₹199/mo** (UPI) · **$4/mo** · **$36/yr** | Auto-organise, semantic search, MCP server, Cheat Sheets (unlimited), encrypted sync |
| **Founder deal** (launch only) | ₹1,499 / $19 one-time for 1 year of Pro | Early cash, no "lifetime" promises |

**Rules:** one price for all AIs. A plain 14-day refund. **Never** sell "lifetime" (that's AI Toolbox's trap).

---

## 8. Week-by-week plan

> **Main features = MCP server + Cheat Sheets.** They come first. No AI on our side: the user's own agent (Claude Code, Cursor) does the summarising.

| Week | Goal | Done when |
|---|---|---|
| **0** | ~~Pre-order test~~ **Skipped: we self-test, then launch** | The launch itself is the test. Keep a waitlist + "Upgrade to Pro" click tracker in the app from day 1 to measure willingness to pay |
| **1** | **Shared parser + ChatGPT import** | `packages/core` parses ChatGPT export. Web app: drop zip → list → instant search → reader |
| **2** | **MCP server v1** | `npx allmychats-mcp import <zip>` → local SQLite FTS5. Tools: `search_chats`, `get_chat`, `list_recent`. Works in Claude Code via `claude mcp add` |
| **3** | **Cheat Sheets** | Pick chats → structured Markdown pack (questions, answers, code, decisions) with token budget. Copy button + `create_cheat_sheet` / `get_cheat_sheet` MCP tools |
| **4** | **Claude + Gemini import + self-test week** | All 3 sources in web app and MCP. Founder uses it daily with real exports (kept local); Claude runs automated tests with fake sample exports (edge cases, 10k+ chats, MCP in Claude Code). Launch checklist below must pass |
| **5** | **Public launch** 🚀 | r/ClaudeAI, r/ChatGPT, r/SideProject, X, Product Hunt, Hacker News ("Show HN"), MCP directories |
| **6** | **Pro + payments + license key** | Razorpay UPI + global checkout, offline license key for MCP Pro, founder deal |
| **7** | **Export, tags, code library, Wrapped** | Markdown/PDF export, tags/folders, code library, shareable Wrapped card |
| **8** | **Semantic search + review** | In-browser embeddings (Transformers.js). Review numbers and decide what's next |

**Launch checklist (end of week 4):**
- [ ] Founder's real ChatGPT, Claude and Gemini exports import without errors
- [ ] Search feels instant on full history
- [ ] A Cheat Sheet pasted into Claude actually helps
- [ ] MCP works in Claude Code
- [ ] Works on Chrome, Edge, Safari, Firefox
- [ ] Landing page live with "Upgrade to Pro" click tracker + waitlist
- [ ] 30-second demo video

**Post-launch stopping rule:** fewer than 300 people importing chats within 4 weeks of launch → rethink or pivot.

**MCP tools (v1):** `search_chats(query, source?, limit)` · `get_chat(id)` · `list_recent(days)` · `create_cheat_sheet(chat_ids, title)` · `get_cheat_sheet(name)`

**Repo layout:** `packages/core` (shared parsers) · `apps/web` (browser, IndexedDB + MiniSearch) · `apps/mcp` (Node, SQLite FTS5, MCP TypeScript SDK)

**Daily rhythm:** build 4–5 hours, spend 1 hour on marketing (post progress on X, reply on Reddit), and fix the bugs users report the same day.

---

## 9. Launch and growth

1. **AI Wrapped cards:** every shared card is free advertising. Time it for **year-end (December)**, when "Wrapped" season is at its peak 🔥
2. **Reddit:** helpful posts such as "How I searched 2,000 ChatGPT chats in 1 second". No spam; reply in threads where people complain about search.
3. **Build in public on X:** daily progress, screenshots, numbers.
4. **SEO pages:** "how to export ChatGPT chats", "how to search old Claude conversations", "ChatGPT chat history search".
5. **Product Hunt + Indie Hackers launch** in week 4.
6. **Privacy angle:** "Your chats never leave your device" as the headline against AI Toolbox.

---

## 10. Goals and stopping rules

| By | Target |
|---|---|
| Week 4 | 500 people have imported chats |
| Week 8 | 2,000 users and 20 paying (≈ ₹4,000/mo) |
| Month 6 | 10,000 users and 200–300 paying (≈ ₹40–60k/mo) |
| Year 1–2 | 20k+ users and 400+ paying (≈ ₹1.6 lakh/mo) |

**Stop or pivot rule:** if **fewer than 300 people import by week 6**, the pain isn't strong enough, so pivot (e.g. go all-in on the MCP or developer angle).

---

## 11. Risks

| Risk | Plan |
|---|---|
| AI companies improve their own search | Our edge is **across all AIs** plus local-first, which no single vendor will build |
| Export formats change | Small parser per source plus tests with sample files; fix quickly |
| Users won't re-export manually | Export reminders; an auto-sync extension later |
| Low paid conversion (1–3% is normal) | Free plan drives growth; Pro must have clear "wow" (MCP, auto-organise) |
| Huge export files crash the browser | Web Worker plus streaming parse; test with 1GB+ exports |
| Privacy trust | Open-source the parser; "works offline" demo; no data leaves the device |

---

## 12. Budget

| Item | Cost |
|---|---|
| Hosting (Vercel/Netlify free tier) | ₹0 |
| Domain | ~₹800–1,500/year (optional at first; use the free `.vercel.app` URL) |
| Chrome Web Store | $5, **later**, from the first earnings |
| Firefox / Edge stores | ₹0 |
| **Total to launch** | **₹0** |

---

## 13. Open questions
- [ ] Final name plus domain check
- [ ] Verify the current Claude and Gemini export formats
- [ ] Get your own exports from all 3 AIs as test data
- [ ] Decide between Next.js and Vite
- [ ] Set up Razorpay (needs PAN/bank) before week 6
- [ ] Week 4: ask the first 20 users which Pro feature they'd pay for, and adjust Pro accordingly
