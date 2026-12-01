<script lang="ts">
	import { onMount } from 'svelte';
	import { animate, scroll, inView } from 'motion';
	import { reduced } from '../lib/motion';
	import FeatureTour from '../lib/FeatureTour.svelte';

	// The page's own design kit (static/assets) is plain JS that finds its markup on load; load it once the
	// prerendered markup is in the DOM. Links to /app reload the page, so each visit starts it fresh.
	const KIT = ['/assets/backgrounds/backgrounds.js', '/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js', '/assets/diagrams/mount.js'];
	onMount(() => {
		for (const src of KIT) {
			const s = document.createElement('script');
			if (!src.includes('backgrounds')) s.type = 'module';
			s.async = false; // run in this order, as the old page's script tags did
			s.src = src;
			document.body.append(s);
		}
		if (!reduced()) return scrollMotion();
	});

	// Scroll motion (Motion, the Framer Motion engine). One signature moment, the app window landing
	// flat as it reaches the eye line, with three quieter moves around it. Scroll-linked values are
	// tied to scroll position, so scrolling back plays them in reverse; nothing starts hidden in CSS.
	function scrollMotion() {
		const one = (q: string) => document.querySelector<HTMLElement>(q);
		const stops: (() => void)[] = [];
		const hero = one('.hero');
		const heroWrap = one('.hero > .wrap');
		const win = one('#app .app.ui');
		const word = one('.close__word');

		// 1. the hero drifts up and fades as the page moves past it
		if (hero && heroWrap)
			stops.push(scroll(animate(heroWrap, { y: [0, -90], opacity: [1, 0.15] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] }));

		// 2. the app window lands: tilted back and small below the fold, flat when its top reaches 30% of the screen
		if (win) {
			win.parentElement!.style.perspective = '1800px';
			win.style.transformOrigin = '50% 0%';
			stops.push(scroll(animate(win, { rotateX: [22, 0], scale: [0.9, 1], y: [60, 0] }, { ease: 'linear' }), { target: win, offset: ['start end', 'start 0.3'] }));
		}

		// 3. the plan cards rise on a soft spring, once, the second a beat after the first
		const cards = [...document.querySelectorAll<HTMLElement>('#pricing .card--plan')];
		cards.forEach((card, i) => {
			stops.push(inView(card, () => { animate(card, { opacity: [0, 1], y: [40, 0] }, { type: 'spring', bounce: 0.25, duration: 0.9, delay: i * 0.1 }); }, { amount: 0.25 }));
		});

		// 4. the closing wordmark slides into its line as the footer arrives
		if (word)
			stops.push(scroll(animate(word, { x: ['-12%', '0%'], opacity: [0.25, 1] }, { ease: 'linear' }), { target: word, offset: ['start end', 'end end'] }));

		return () => stops.forEach((stop) => stop());
	}
</script>

<svelte:head>
	<!-- html attributes and entrance classes before first paint (the kit's CSS keys off them) -->
	{@html `<script>(function(){var h=document.documentElement;h.lang='en';h.dataset.type='software';h.dataset.radius='soft';h.dataset.ground='sage';h.dataset.buttons='solid';h.setAttribute('data-motion','');h.classList.add('m-enter','mo-js');setTimeout(function(){h.classList.add('m-enter-done')},700);setTimeout(function(){h.classList.add('mo-safe')},2500)})()</script>`}
	<title>AllMyChats: one search for your ChatGPT, Claude and Gemini chats</title>
	<meta name="description" content="Import the exports your AI apps send you and find any old answer in seconds, privately in your browser, then hand it to Claude Code.">
	<meta property="og:type" content="website">
	<meta property="og:title" content="AllMyChats: one search for your ChatGPT, Claude and Gemini chats">
	<meta property="og:description" content="Find any old AI answer in seconds, privately in your browser.">
	<!-- og:image: add one when a share image (static/share.jpg, 1200x630) exists -->
	<meta name="twitter:card" content="summary">
	<link rel="icon" href="/favicon.svg" type="image/svg+xml">
	<meta name="theme-color" content="#f7f6f1">
	<!-- <link rel="canonical" href="https://[the client's domain]/"> : the domain is not chosen yet -->
	<meta name="site-kind" content="software">
	<meta name="page-type" content="software">
	<link rel="stylesheet" href="/fonts/fonts.css">
	<link rel="stylesheet" href="/assets/system.css">
	<link rel="stylesheet" href="/assets/ui/cards.css">
	<link rel="stylesheet" href="/assets/motion/motion.css">
	<link rel="stylesheet" href="/assets/backgrounds/backgrounds.css">
	<link rel="stylesheet" href="/assets/layout/layout.css">
	<link rel="stylesheet" href="/assets/icons/icon.css">

	<link rel="stylesheet" href="/assets/ui/base.css">
	<link rel="stylesheet" href="/assets/ui/window/fragment.css">
	<link rel="stylesheet" href="/assets/ui/chat/fragment.css">
	<link rel="stylesheet" href="/assets/ui/search/fragment.css">
	<link rel="stylesheet" href="/assets/ui/terminal-run/fragment.css">
	<link rel="stylesheet" href="/assets/ui/toggles/fragment.css">
	<link rel="stylesheet" href="/assets/ui/notify/fragment.css">
	<link rel="stylesheet" href="/assets/ui/stat/fragment.css">
	<link rel="stylesheet" href="/assets/diagrams/diagram.css">
	<link rel="stylesheet" href="/assets/landing.css">
	<link rel="modulepreload" href="/assets/moments/moments.js">
	<link rel="modulepreload" href="/assets/moments/lib.js">
	<link rel="modulepreload" href="/assets/moments/letters-assemble/moment.js">
	<!-- page CSS: only what sits inside a visual, and one --p-h per card group -->
</svelte:head>
<!-- type: software (ported to Svelte 2026-12-01)
     deal: hero triptych, nav nav-centre, close close-word, footer footer-dark, rhythm space, buttons solid (tactile, 2026-12-01), mark arc,
           palette: the client's own (white ground, ink #141414, accent #ff5b1f) through start.mjs brand, type mona,
           ground sand (lit ground behind UI), effect grain-gradient in the one [data-visual] frame (#agents)
     moments: letters-assemble in #statement (liquid-type, also dealt, is left out: it fits only a statement hero
           and the page holds one statement section) -->

<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Skip to content</a>
    <a class="nav__logo" href="#top"><span class="mark" data-mark="arc" aria-hidden="true"></span>AllMyChats</a>
    <nav class="nav__links" aria-label="Main">
      <div class="nav__item"><a class="nav__link" href="#how">How it works</a></div>
      <div class="nav__item"><a class="nav__link" href="#features">Features</a></div>
      <div class="nav__item"><a class="nav__link" href="#agents">Agents</a></div>
      <div class="nav__item"><a class="nav__link" href="#pricing">Pricing</a></div>
      <div class="nav__item"><a class="nav__link" href="#faq">Questions</a></div>
    </nav>
    <div class="nav__actions">
      <a class="btn btn--primary" href="/app" data-sveltekit-reload>Open the app</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>

<main id="top">
  <!-- HERO: triptych -->
  <section class="hero hero--triptych" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="span-3">
        <h1 id="hero-h">Ctrl+F for your AI life</h1>
        <p class="hero__lead">Import your ChatGPT, Claude and Gemini exports and find any old answer in seconds, in one search.</p>
      </div>
      <div class="ly-collage span-6 start-4" role="img" aria-label="AllMyChats finding a Prisma chat across three AIs, writing a Cheat Sheet from three chats, and answering Claude Code from an old chat">
        <div class="ly-collage__set is-on">
          <div class="ly-piece pc" style="left: 4%; top: 4%; width: 84%">
            <div class="pc-q"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>prisma</div>
            <div class="pc-row"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""><span>Why we dropped <mark>Prisma</mark> for Drizzle</span><small>Nov 2</small></div>
            <div class="pc-row"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""><span><mark>Prisma</mark> migrations on Neon</span><small>Oct 3</small></div>
            <div class="pc-row"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt=""><span>Seed data with <mark>Prisma</mark></span><small>Aug 19</small></div>
          </div>
          <div class="ly-piece pc" style="left: 4%; top: 44%; width: 40%">
            <span class="lbl">On this device</span>
            <span class="pc-big">2,184</span>
            <span class="lbl">chats from 3 AIs</span>
          </div>
          <div class="ly-piece pc" style="left: 48%; top: 44%; width: 40%">
            <span class="lbl">Network</span>
            <span class="pc-big">0</span>
            <span class="lbl">requests while you search</span>
          </div>
          <div class="ly-piece pc" style="left: 18%; top: 72%; width: 78%; height: 24%">
            <span class="lbl">Claude · Nov 2 · opened from search</span>
            <p class="pc-quote" style="margin: 0">We moved from Prisma to Drizzle because cold starts on Vercel were too slow with the generated client.</p>
            <div class="pc-chip"><img data-icon="claude-code" src="/assets/icons/claude-code.svg" alt="">Added to auth-cheat-sheet.md</div>
          </div>
        </div>
        <div class="ly-collage__set" aria-hidden="true">
          <div class="ly-piece pc" style="left: 4%; top: 4%; width: 60%">
            <span class="lbl">auth-cheat-sheet.md · 1,840 tokens</span>
            <div class="pc-md"><b># Auth: what we decided</b><br>- Supabase magic links, no passwords<br>- Refresh the session in middleware.ts<br>- Drizzle, not Prisma: cold starts<br><b>## Known traps</b><br>- Two cookies with one name</div>
          </div>
          <div class="ly-piece pc" style="left: 68%; top: 8%; width: 28%">
            <span class="lbl">Pasted into</span>
            <div class="pc-chip"><img data-icon="claude" src="/assets/icons/claude.svg" alt="">Claude</div>
          </div>
          <div class="ly-piece pc" style="left: 30%; top: 62%; width: 66%; height: 34%">
            <span class="lbl">Built from 3 chats</span>
            <div class="pc-row"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""><span>Supabase login bug</span><small>Oct 12</small></div>
            <div class="pc-row"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""><span>Redirect loop after login</span><small>Sep 30</small></div>
          </div>
        </div>
        <div class="ly-collage__set" aria-hidden="true">
          <div class="ly-piece pc pc-term" style="left: 4%; top: 4%; width: 74%">
            <span class="dim">~/shop $ claude</span>
            <span>&gt; why did we drop prisma?</span>
            <span class="dim">allmychats · search_chats("prisma drop")</span>
            <span class="ok">3 chats found</span>
          </div>
          <div class="ly-piece pc" style="left: 4%; top: 52%; width: 40%">
            <span class="lbl">Connected over MCP</span>
            <div class="pc-chip"><img data-icon="claude-code" src="/assets/icons/claude-code.svg" alt="">Claude Code</div>
            <div class="pc-chip"><img data-icon="cursor" src="/assets/icons/cursor.svg" alt="">Cursor</div>
          </div>
          <div class="ly-piece pc" style="left: 48%; top: 54%; width: 48%; height: 42%">
            <span class="lbl">Claude · Nov 2</span>
            <p class="pc-quote" style="margin: 0">Cold starts on Vercel went from 1.8 s to 400 ms after we moved to Drizzle.</p>
          </div>
        </div>
      </div>
      <div class="span-3 start-10 hero__cta"><a class="btn btn--primary" href="/app" data-sveltekit-reload>Search your chats<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg></a><p class="hero__note">Free. Runs in your browser, nothing is uploaded.</p></div>
    </div></div>
  </section>

  <FeatureTour />

  <!-- APP FRAME -->
  <section class="section" id="app" aria-labelledby="app-h">
    <div class="wrap">
      <div class="grid">
        <h2 class="span-5" id="app-h">Every AI chat you have had, in one window</h2>
        <div class="span-6 start-7 stack-4">
          <p>Drop in the zip each AI emails you. AllMyChats reads it in this tab, lists every chat by AI and date, and opens any one in full.</p>
          <a class="link" href="#faq">See the export steps</a>
        </div>
      </div>
      <div class="ui app fill" role="img" aria-label="The AllMyChats window: a list of chats from ChatGPT, Claude and Gemini being indexed, beside an open ChatGPT chat about a Supabase login bug" data-ui-pause-host>
        <div class="app__pane app__pane--list">
          <div class="ui ui-panel ui-win" data-ui="window" data-open="New" data-work="Indexing" data-done="Indexed">
            <div class="ui-win__bar">
              <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="ui-win__crumb">AllMyChats <i>/</i> <b>All chats</b></span>
              <span class="ui-spacer"></span>
              <span class="ui-win__search" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg><span class="ui-win__ph">Search</span><span class="ui-kbd">/</span></span>
            </div>
            <div class="ui-win__body">
              <nav class="ui-win__side" aria-hidden="true">
                <span class="ui-win__nav is-on"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 9h3l1 1.5h3l1-1.5h3"/><path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z"/></svg>All<em>2,184</em></span>
                <span class="ui-win__nav">ChatGPT<em>1,312</em></span>
                <span class="ui-win__nav">Claude<em>604</em></span>
                <span class="ui-win__nav">Gemini<em>268</em></span>
                <span class="ui-win__label">Projects</span>
                <span class="ui-win__nav"><span class="ui-win__hash">#</span>Auth</span>
                <span class="ui-win__nav"><span class="ui-win__hash">#</span>Pricing</span>
              </nav>
              <div class="ui-win__main">
                <div class="ui-win__cols" aria-hidden="true"><span>AI</span><span>Chat</span><span>Status</span><span>Date</span></div>
                <ul class="ui-win__rows">
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="1"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""></span><span class="ui-win__who">ChatGPT</span><span class="ui-win__sub">Fixing the Supabase login bug</span><span class="ui-win__st" data-st>New</span><span class="ui-win__age">Oct 12</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="2"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""></span><span class="ui-win__who">Claude</span><span class="ui-win__sub">Redirect loop after login</span><span class="ui-win__st" data-st>New</span><span class="ui-win__age">Sep 30</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="3"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt=""></span><span class="ui-win__who">Gemini</span><span class="ui-win__sub">RLS policies for the users table</span><span class="ui-win__st" data-st>New</span><span class="ui-win__age">Aug 4</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="2"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""></span><span class="ui-win__who">Claude</span><span class="ui-win__sub">Why we dropped Prisma for Drizzle</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Nov 2</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="1"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""></span><span class="ui-win__who">ChatGPT</span><span class="ui-win__sub">Docker compose for Postgres</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Oct 28</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="1"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""></span><span class="ui-win__who">ChatGPT</span><span class="ui-win__sub">Regex for validating emails</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Sep 9</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="2"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""></span><span class="ui-win__who">Claude</span><span class="ui-win__sub">Pricing page copy for a ₹199 plan</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Aug 21</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="3"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt=""></span><span class="ui-win__who">Gemini</span><span class="ui-win__sub">Stripe webhook signature error</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Jul 30</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="1"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""></span><span class="ui-win__who">ChatGPT</span><span class="ui-win__sub">Tailwind dark mode toggle</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Jul 14</span></li>
                  <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="2"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""></span><span class="ui-win__who">Claude</span><span class="ui-win__sub">Binary search interview notes</span><span class="ui-win__st is-done" data-st>Indexed</span><span class="ui-win__age">Jun 3</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div class="app__pane app__pane--open" data-ui-loop>
          <div class="ui ui-panel ui-chat" data-ui="chat">
            <div class="ui-head">
              <span class="ui-agent" aria-hidden="true"></span>
              <div class="ui-title">Fixing the Supabase login bug</div>
              <span class="ui-chat__online">ChatGPT</span>
              <span class="ui-spacer"></span>
            </div>
            <div class="ui-chat__body">
              <div class="ui-chat__day">October 12, 2026</div>
              <div class="ui-msg ui-msg--me" data-chat-q><span class="ui-msg__text">My Supabase login works locally, but users get logged out on Vercel after a refresh.</span></div>
              <div class="ui-msg ui-msg--bot" data-chat-a>
                <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
                <span class="ui-msg__col">
                  <span class="ui-chat__typing" aria-hidden="true"><i></i><i></i><i></i></span>
                  <span class="ui-chat__answer">The cookie expires before the page loads. Refresh the session in <b>middleware.ts</b> with getSession() on every request.</span>
                  <span class="ui-chat__srcs"><span class="ui-chat__src"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>middleware.ts</span></span>
                </span>
              </div>
              <div class="ui-msg ui-msg--me"><span class="ui-msg__text">Do the API routes need it too?</span></div>
              <div class="ui-msg ui-msg--bot"><span class="ui-agent ui-msg__av" aria-hidden="true"></span><span class="ui-msg__col"><span class="ui-chat__answer">Yes. Create the client per request in each route handler, so every call reads the fresh cookie.</span></span></div>
              <div class="ui-msg ui-msg--me"><span class="ui-msg__text">Works on Vercel now.</span></div>
              <div class="ui-msg ui-msg--bot"><span class="ui-agent ui-msg__av" aria-hidden="true"></span><span class="ui-msg__col"><span class="ui-chat__answer">Good. Keep the middleware matcher off static files so it stays fast.</span></span></div>
            </div>
            <div class="ui-chat__input"><span class="ui-chat__ph">Search inside this chat</span><span class="ui-chat__send" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- INTEGRATIONS: a bowtie diagram card -->
  <section class="section" id="works" aria-labelledby="works-h">
    <div class="wrap">
      <div class="grid">
        <h2 class="span-5" id="works-h">Exports in, answers out</h2>
        <p class="span-6 start-7">Exports from ChatGPT, Claude and Gemini go in. Cheat Sheets, answers for your coding agent and plain Markdown files come out.</p>
      </div>
      <div class="panel dg-frame fill" data-visual>
        <div class="dg" data-diagram data-dg-still>{@html `<script type="application/json">{"layout": "bowtie", "alt": "Exports from ChatGPT, Claude and Gemini go into AllMyChats, which answers Claude Code and Cursor over MCP and writes Markdown files.", "sources": [{"label": "ChatGPT", "icon": "openai", "sub": "Export data"}, {"label": "Claude", "icon": "claude", "sub": "Export data"}, {"label": "Gemini", "icon": "gemini", "sub": "Google Takeout"}], "core": {"label": "AllMyChats", "icon": "ui:search"}, "targets": [{"label": "Claude Code", "icon": "claude-code", "sub": "Over MCP"}, {"label": "Cursor", "icon": "cursor", "sub": "Over MCP"}, {"label": "Markdown", "icon": "md", "sub": "Cheat Sheets"}]}</script>`}</div>
      </div>
    </div>
  </section>

  <!-- FEATURES: bento, two screens -->
  <section class="section g2" id="features" aria-labelledby="features-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head">
          <h2 id="features-h">Search your chats, then reuse them. <span class="muted">All of it runs on your device.</span></h2>
        </div>
        <div class="grid">
          <article class="card card--row card--open span-6 m-nolift">
            <h3>Finds a chat by any word in it</h3>
            <p>Titles and every message across ChatGPT, Claude and Gemini, with the matching words marked.</p>
            <div class="panel">
              <div class="stage stage--fade-b"><div class="at-rise fit to-edge" style="--fit-max:380px;--ax:max(24px, 50% - 190px);--ay:40px;--ay-sm:16px" data-ui-loop>
                <div class="ui ui-panel ui-search" data-ui="search">
                  <div class="ui-search__field">
                    <svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>
                    <span class="ui-search__q"><span data-search-q>prisma</span><i class="ui-search__caret"></i></span>
                    <kbd class="ui-search__kbd">Ctrl K</kbd>
                  </div>
                  <div class="ui-search__group">Chats</div>
                  <ul class="ui-search__list" data-search-list>
                    <li class="ui-search__row is-sel"><span class="ui-search__ico"><img data-icon="claude" src="/assets/icons/claude.svg" alt="" width="16" height="16"></span><span class="ui-search__t">Why we dropped <b>Prisma</b> for Drizzle</span><span class="ui-search__m">Claude</span></li>
                    <li class="ui-search__row"><span class="ui-search__ico"><img data-icon="openai" src="/assets/icons/openai.svg" alt="" width="16" height="16"></span><span class="ui-search__t"><b>Prisma</b> migrations on Neon</span><span class="ui-search__m">ChatGPT</span></li>
                    <li class="ui-search__row"><span class="ui-search__ico"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt="" width="16" height="16"></span><span class="ui-search__t">Seed data with <b>Prisma</b></span><span class="ui-search__m">Gemini</span></li>
                  </ul>
                  <div class="ui-search__foot"><span><kbd>&uarr;</kbd><kbd>&darr;</kbd> to move</span><span><kbd>Enter</kbd> to open</span></div>
                </div>
              </div></div>
            </div>
          </article>
          <article class="card card--row card--open span-6 m-nolift">
            <h3>Keeps chats on this device</h3>
            <p>Nothing leaves your browser unless you switch on sync.</p>
            <div class="panel">
              <div class="stage stage--fade-b"><div class="at-rise fit to-edge" style="--fit-max:380px;--ax:max(24px, 50% - 190px);--ay:40px;--ay-sm:16px">
                <div class="ui ui-panel ui-toggles" data-ui="toggles" aria-hidden="true">
                  <div class="ui-head">
                    <svg class="ui-icon ui-toggles__ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/><path d="m5.8 8 1.6 1.6 3-3.2"/></svg>
                    <div class="ui-title">Where your chats live</div>
                    <span class="ui-spacer"></span>
                    <div class="ui-meta" data-tg-count>2 of 3 on</div>
                  </div>
                  <ul class="ui-toggles__list">
                    <li class="ui-tg"><span class="ui-tg__text"><span class="ui-tg__label">Store in this browser</span><span class="ui-tg__sub">Searchable offline</span></span><button class="ui-switch is-on" type="button" tabindex="-1" role="switch" aria-checked="true" aria-label="Store in this browser"><i></i></button></li>
                    <li class="ui-tg"><span class="ui-tg__text"><span class="ui-tg__label">Remind me to re-import</span><span class="ui-tg__sub">Every two weeks</span></span><button class="ui-switch is-on" type="button" tabindex="-1" role="switch" aria-checked="true" aria-label="Remind me to re-import"><i></i></button></li>
                    <li class="ui-tg"><span class="ui-tg__text"><span class="ui-tg__label">Encrypted sync</span><span class="ui-tg__sub">Between your laptops, Pro</span></span><button class="ui-switch" type="button" tabindex="-1" role="switch" aria-checked="false" aria-label="Encrypted sync"><i></i></button></li>
                  </ul>
                </div>
              </div></div>
            </div>
          </article>
        </div>
      </div>
      <div class="grid">
        <article class="card card--row card--open span-4 m-nolift">
          <h3>Reads exports from 3 AIs</h3>
          <p>ChatGPT and Claude zips, and Google Takeout for Gemini.</p>
          <div class="panel">
            <div class="stage stage--fade-b"><div class="at-rise fit" style="--fit-max:380px;--ax:max(24px, 50% - 190px);--ay:calc(100% - 180px);--ay-sm:calc(100% - 180px)">
              <div class="ui ui-notify" data-ui="notify">
                <ul class="ui-notify__list" data-notify-list>
                  <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="1"><img data-icon="openai" src="/assets/icons/openai.svg" alt=""></span><span class="ui-note__text"><span class="ui-note__title">ChatGPT export read<time>now</time></span><span class="ui-note__body">1,312 chats indexed</span></span></li>
                  <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="2"><img data-icon="claude" src="/assets/icons/claude.svg" alt=""></span><span class="ui-note__text"><span class="ui-note__title">Claude export read<time>1m</time></span><span class="ui-note__body">604 chats indexed</span></span></li>
                  <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="3"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt=""></span><span class="ui-note__text"><span class="ui-note__title">Google Takeout read<time>2m</time></span><span class="ui-note__body">268 Gemini chats indexed</span></span></li>
                </ul>
              </div>
            </div></div>
          </div>
        </article>
        <article class="card card--row card--open span-4 m-nolift">
          <h3>Builds Cheat Sheets from chats</h3>
          <p>Pick a few chats and get one page to paste into any AI.</p>
          <div class="panel">
            <div class="stage stage--fade-b"><div class="at-rise fit to-edge" style="--fit-max:400px;--ax:max(24px, 50% - 200px);--ay:40px;--ay-sm:16px">
              <div class="ui ui-panel ui-chat" data-ui="chat">
                <div class="ui-head"><span class="ui-agent" aria-hidden="true"></span><div class="ui-title">Cheat Sheets</div><span class="ui-spacer"></span></div>
                <div class="ui-chat__body">
                  <div class="ui-msg ui-msg--me" data-chat-q><span class="ui-msg__text">Make a sheet from my three auth chats.</span></div>
                  <div class="ui-msg ui-msg--bot" data-chat-a>
                    <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
                    <span class="ui-msg__col">
                      <span class="ui-chat__typing" aria-hidden="true"><i></i><i></i><i></i></span>
                      <span class="ui-chat__answer">Done: <b>auth-cheat-sheet.md</b>, 1,840 tokens, ready to paste.<span class="cs-md"><b># Auth: what we decided</b><br>- Supabase magic links, no passwords<br>- Refresh the session in middleware.ts<br>- Drizzle, not Prisma: cold starts</span></span>
                      <span class="ui-chat__srcs"><span class="ui-chat__src"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>3 chats</span></span>
                    </span>
                  </div>
                </div>
                <div class="ui-chat__input"><span class="ui-chat__ph">Add a chat</span><span class="ui-chat__send" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>
              </div>
            </div></div>
          </div>
        </article>
        <article class="card card--row card--open span-4 m-nolift">
          <h3>Counts your chats by month</h3>
          <p>Wrapped shows which AI you used most, month by month.</p>
          <div class="panel">
            <div class="stage stage--fade-b"><div class="at-rise fit" style="--fit-max:420px;--ax:max(24px, 50% - 210px);--ay:40px;--ay-sm:16px">
              <div class="ui ui-panel ui-stat" data-ui="stat" data-from="1900" data-to="2184">
                <div class="ui-stat__head">
                  <div class="ui-stat__top"><span class="ui-stat__label">Chats this year</span><span class="ui-stat__range">2026</span></div>
                  <div class="ui-stat__line"><span class="ui-stat__num" data-stat-num>2,184</span><span class="ui-stat__sub">ChatGPT 60%</span></div>
                </div>
                <div class="ui-stat__chart">
                  <svg class="ui-stat__svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
                    <path class="ui-stat__grid" d="M0 30.5H400M0 60.5H400M0 90.5H400"/>
                    <path class="ui-stat__cover" fill-rule="evenodd" d=""/>
                    <g class="ui-stat__bars"><rect rx="3" x="0.00" y="49.04" width="21.14" height="70.96"/><rect rx="3" x="29.14" y="40.86" width="21.14" height="79.14"/><rect rx="3" x="58.29" y="44.95" width="21.14" height="75.05"/><rect rx="3" x="87.43" y="36.76" width="21.14" height="83.24"/><rect rx="3" x="116.57" y="42.22" width="21.14" height="77.78"/><rect rx="3" x="145.71" y="34.04" width="21.14" height="85.96"/><rect rx="3" x="174.86" y="38.13" width="21.14" height="81.87"/><rect rx="3" x="204.00" y="29.94" width="21.14" height="90.06"/><rect rx="3" x="233.14" y="35.40" width="21.14" height="84.60"/><rect rx="3" x="262.29" y="25.85" width="21.14" height="94.15"/><rect rx="3" x="291.43" y="31.31" width="21.14" height="88.69"/><rect rx="3" x="320.57" y="23.12" width="21.14" height="96.88"/><rect rx="3" x="349.71" y="27.21" width="21.14" height="92.79"/><rect rx="3" x="378.86" y="16.30" width="21.14" height="103.70"/></g>
                  </svg>
                  <div class="ui-stat__axis" aria-hidden="true"><span>Jan</span><span>Jul</span><span>Dec</span></div>
                </div>
              </div>
            </div></div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- STATEMENT: the dealt moment letters-assemble; the page's one brand line, a fact under it -->
  <section class="section" id="statement" data-moment="letters-assemble" aria-labelledby="statement-h">
    <div class="wrap">
      <h2 class="mo-la__type" id="statement-h">Your chats stay in this tab</h2>
      <p class="mo-la__sub">Search runs inside your browser and nothing is uploaded to us, so there is nothing of yours for us to lose. Pro's encrypted sync is the one exception, and it stays off until you switch it on.</p>
    </div>
  </section>

  <!-- AGENTS: split-text-left, the page's one effect in its frame -->
  <section class="section" id="agents" aria-labelledby="agents-h">
    <div class="wrap">
      <div class="grid">
        <div class="span-5 stack-6">
          <h2 id="agents-h">Never explain your project to an AI twice</h2>
          <p class="t-lead">Connect AllMyChats to Claude Code or Cursor over MCP, the standard way coding agents plug in tools. Your agent searches your past chats before it answers and quotes the real chat, with its date.</p>
          <ul class="stack-2" style="list-style: none; margin: var(--s-5) 0 0; padding: 0">
            <li>Works with Claude Code and Cursor</li>
            <li>Reads the archive on your own machine</li>
            <li>One command to connect</li>
          </ul>
          <a class="link" href="#faq-mcp">Read the setup command</a>
        </div>
        <div class="frame frame--split span-6 start-7" data-visual data-fx="grain-gradient" data-fx-seed="7">
          <div class="stage stage--fade-br"><div class="at-rise to-edge" style="--w:520px;--ax:max(24px, 50% - 260px);--ay:56px" data-ui-loop>
            <div class="ui ui-panel ui-term" data-ui="terminal-run">
              <div class="ui-term__head">
                <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="ui-term__title">api</span>
                <span class="ui-meta">zsh</span>
                <span class="ui-spacer"></span>
                <span class="ui-chip ui-chip--plain ui-term__branch">main</span>
              </div>
              <div class="ui-term__screen" data-term-screen>
                <div class="ui-term__track" data-term-track>
                  <div class="ui-term__ln ui-term__cmd"><span class="ui-term__cwd">~/api</span><span class="ui-term__sig">$</span><span class="ui-term__typed" data-term-cmd>claude "why did we drop prisma?"</span></div>
                  <div class="ui-term__ln ui-term__meter" data-term-out data-term-meter><span class="ui-term__bar" style="--p:1"><i></i></span><span class="ui-term__count" data-term-count>allmychats searched 2,184 chats</span></div>
                  <div class="ui-term__ln ui-term__log" data-term-out data-term-step><svg class="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg><span class="ui-term__path">Why we dropped Prisma</span><span class="ui-term__n">Claude</span><span class="ui-term__t">Nov 2</span></div>
                  <div class="ui-term__ln ui-term__log" data-term-out data-term-step><svg class="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg><span class="ui-term__path">Prisma migrations on Neon</span><span class="ui-term__n">ChatGPT</span><span class="ui-term__t">Oct 3</span></div>
                  <div class="ui-term__ln ui-term__log" data-term-out data-term-step><svg class="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg><span class="ui-term__path">Seed data with Prisma</span><span class="ui-term__n">Gemini</span><span class="ui-term__t">Aug 19</span></div>
                  <div class="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
                  <div class="ui-term__ln ui-term__sum" data-term-out><span class="ui-term__key">Chats</span><span class="ui-term__val">3 found</span><span class="ui-term__dim">(2,184)</span></div>
                  <div class="ui-term__ln ui-term__done" data-term-out data-term-done><span class="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5"/></svg></span><b>Done</b><span class="ui-term__dim">in 0.04s</span></div>
                  <div class="ui-term__ln ui-term__cmd" data-term-next><span class="ui-term__cwd">~/api</span><span class="ui-term__sig">$</span><span class="ui-term__typed"></span><i class="ui-term__caret" aria-hidden="true"></i></div>
                </div>
              </div>
            </div>
          </div></div>
        </div>
      </div>
    </div>
  </section>

  <!-- PRICING: pricing-two -->
  <section class="section" id="pricing" aria-labelledby="pricing-h">
    <div class="wrap">
      <div class="grid">
        <div class="span-4 stack-4">
          <h2 id="pricing-h">Pricing</h2>
          <p>Keeping and searching your chats is free. Pro pays for the parts that cost us to run.</p>
          <p>Every plan imports ChatGPT, Claude and Gemini, searches inside messages and exports Markdown.</p>
          <a class="link" href="#faq-pay">Read the refund terms</a>
        </div>
        <article class="card card--plan span-4 start-5 m-nolift">
          <h3>Free</h3>
          <p>For finding and keeping your chats.</p>
          <div class="pc-icons" aria-hidden="true"><img data-icon="openai" src="/assets/icons/openai.svg" alt="" width="24" height="24"><img data-icon="claude" src="/assets/icons/claude.svg" alt="" width="24" height="24"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt="" width="24" height="24"></div>
          <p class="price"><span class="t-stat">₹0</span><span class="t-small muted">forever</span></p>
          <a class="btn btn--primary" href="/app" data-sveltekit-reload>Start free</a>
          <ul class="checks">
            <li>Unlimited chats and search</li>
            <li>Markdown and PDF export</li>
            <li>3 Cheat Sheets</li>
            <li>AllMyChats Wrapped</li>
            <li>Works offline in your browser</li>
            <li>Every future import format</li>
          </ul>
        </article>
        <article class="card card--plan is-featured span-4 start-9 m-nolift">
          <h3>Pro</h3>
          <p>For developers who reuse chats daily.</p>
          <div class="pc-icons" aria-hidden="true"><img data-icon="claude-code" src="/assets/icons/claude-code.svg" alt="" width="24" height="24"><img data-icon="cursor" src="/assets/icons/cursor.svg" alt="" width="24" height="24"></div>
          <p class="price"><span class="t-stat">₹199</span><span class="t-small muted">a month, or $4 outside India</span></p>
          <a class="btn btn--secondary" href="/app" data-sveltekit-reload>Get Pro</a>
          <ul class="checks">
            <li>Unlimited Cheat Sheets</li>
            <li>MCP server for Claude Code and Cursor</li>
            <li>Search by meaning</li>
            <li>Encrypted sync between laptops</li>
            <li>Refund within 14 days</li>
          </ul>
        </article>
      </div>
    </div>
  </section>

  <!-- FAQ: answers open -->
  <section class="section" id="faq" aria-labelledby="faq-h">
    <div class="wrap">
      <div class="grid">
        <div class="span-5 stack-4">
          <h2 id="faq-h">Questions</h2>
          <p>What people ask before they import their first export.</p>
          <a class="link" href="mailto:hello@allmychats.example?subject=Question">Email us a question</a>
          <div class="pc-icons" aria-hidden="true"><img data-icon="openai" src="/assets/icons/openai.svg" alt="" width="24" height="24"><img data-icon="claude" src="/assets/icons/claude.svg" alt="" width="24" height="24"><img data-icon="gemini" src="/assets/icons/gemini.svg" alt="" width="24" height="24"></div>
        </div>
        <div class="faq span-6 start-7">
          <div class="faq__item"><h3>Is AllMyChats a browser extension?</h3><p>No. It is a web page that reads the export files you download yourself. It never sees your open tabs or logins.</p></div>
          <div class="faq__item"><h3>How do I export my chats?</h3><p>ChatGPT: Settings, Data controls, Export data. Claude: Settings, Privacy, Export data. Gemini: Google Takeout. Each sends you a zip.</p></div>
          <div class="faq__item"><h3>Do new chats show up on their own?</h3><p>Not yet. Import a fresh export when you want to catch up; chats you already have are skipped.</p></div>
          <div class="faq__item" id="faq-mcp"><h3>How do I connect Claude Code?</h3><p>Run <code>claude mcp add allmychats -- npx -y allmychats-mcp</code> once. Claude Code then searches your archive when you ask.</p></div>
          <div class="faq__item" id="faq-pay"><h3>Can I pay for AllMyChats Pro with UPI?</h3><p>Yes. Pro is ₹199 a month by UPI in India, or $4 by card elsewhere, with a refund within 14 days.</p></div>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--word">
      <div class="section-head--split">
        <div><h2 id="close-h">Find the chat you lost</h2><p class="t-lead">Free, and it runs in your browser. Bring one export to start.</p></div>
        <a class="btn btn--primary" href="/app" data-sveltekit-reload>Open AllMyChats<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg></a>
      </div>
      <p class="close__word" aria-hidden="true">AllMyChats</p>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-6 stack-4">
          <a class="nav__logo" href="#top"><span class="mark" data-mark="arc" aria-hidden="true"></span>AllMyChats</a>
          <p class="footer__lede">Search for your AI chats</p>
        </div>
        <div class="span-2 footer__col"><h3>Product</h3><ul><li><a href="#app">App</a></li><li><a href="#features">Features</a></li><li><a href="#works">Integrations</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Developers</h3><ul><li><a href="#agents">Agents</a></li><li><a href="#faq-mcp">MCP setup</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Company</h3><ul><li><a href="#pricing">Pricing</a></li><li><a href="#faq">Questions</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; 2026 AllMyChats</span>
        <span>Not affiliated with OpenAI, Anthropic or Google</span>
        <div class="socials"></div>
        <span>Names and logos belong to their owners</span>
      </div>
    </div>
  </div>
</footer>

<nav class="actionbar" aria-label="Quick actions">
  <a class="btn btn--primary" href="/app" data-sveltekit-reload>Search your chats<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg></a>
</nav>
