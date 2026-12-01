<script lang="ts">
	import { onMount } from 'svelte';
	import { reduced } from './motion';

	// A four-step product tour that plays like a short video: each step is a small animated scene,
	// restarted by {#key}. It auto-advances while on screen; picking a step restarts the timer from there.
	const STEPS = [
		{ t: 'Drop in your exports', d: 'ChatGPT, Claude and Gemini each email you a zip. Drop all three in. They are read inside this tab, never uploaded.' },
		{ t: 'Search every message at once', d: 'One search box across all three AIs, matching words inside the messages, not just titles. Answers in milliseconds, offline.' },
		{ t: 'Turn chats into a Cheat Sheet', d: 'Pick a few chats on one topic and get a single Markdown page with the decisions, ready to paste into any AI.' },
		{ t: 'Let your coding agent remember', d: 'Connect Claude Code or Cursor over MCP. Your agent looks up your old chats and quotes the real answer, with its date.' }
	];
	const DIFF = [
		['3 AIs, 1 search', 'Built-in search only sees one app. This sees them all.'],
		['Inside messages', 'Finds the word you remember, deep in a reply.'],
		['Nothing uploaded', 'Your chats never touch our servers.'],
		['Agent memory', 'Claude Code and Cursor can read your past chats.']
	];
	const DURATION = 4500;

	let step = $state(0);
	let auto = $state(true);
	let visible = $state(false);
	let el: HTMLElement;

	onMount(() => {
		if (reduced()) auto = false;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 });
		io.observe(el);
		return () => io.disconnect();
	});

	$effect(() => {
		if (!auto || !visible) return;
		const next = (step + 1) % STEPS.length; // read step here so the effect re-runs on every change
		const id = setTimeout(() => (step = next), DURATION);
		return () => clearTimeout(id);
	});

	function pick(i: number) {
		step = i;
	}
</script>

<section class="section ft" id="how" aria-labelledby="how-h" bind:this={el}>
	<div class="wrap">
		<div class="section-head">
			<h2 id="how-h">How it works <span class="muted">in four steps</span></h2>
		</div>

		<div class="ft__grid">
			<ol class="ft__steps" aria-label="Feature tour">
				{#each STEPS as s, i}
					<li>
						<button
							type="button"
							aria-pressed={step === i}
							class="ft__step"
							class:is-on={step === i}
							onclick={() => pick(i)}
						>
							<span class="ft__n">{i + 1}</span>
							<span class="ft__txt">
								<b>{s.t}</b>
								<span class="ft__d">{s.d}</span>
							</span>
							{#if step === i && auto && visible}
								<i class="ft__bar" style="--dur:{DURATION}ms"></i>
							{/if}
						</button>
					</li>
				{/each}
			</ol>

			<!-- no role=tabpanel: the kit's system.js hijacks tablists and hides their panel -->
			<div class="ft__stage panel" aria-live="polite">
				{#key step}
					{#if step === 0}
						<div class="sc sc--import" aria-label="Three export zips dropped in and read into 2,184 chats">
							<div class="zips">
								<span class="zip" style="--i:0"><img src="/assets/icons/openai.svg" alt="" />chatgpt.zip</span>
								<span class="zip" style="--i:1"><img src="/assets/icons/claude.svg" alt="" />claude.zip</span>
								<span class="zip" style="--i:2"><img src="/assets/icons/gemini.svg" alt="" />takeout.zip</span>
							</div>
							<div class="drop">
								<span class="drop__lbl">Reading in this tab…</span>
								<span class="prog"><i></i></span>
								<span class="drop__done"><b>2,184</b> chats ready · <b>0</b> bytes uploaded</span>
							</div>
						</div>
					{:else if step === 1}
						<div class="sc sc--search" aria-label="Typing prisma finds matching chats from ChatGPT, Claude and Gemini">
							<div class="q">
								<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
								<span class="q__type">prisma</span><i class="q__caret"></i>
								<span class="q__ms">4 ms</span>
							</div>
							<ul class="res">
								<li style="--i:0"><img src="/assets/icons/claude.svg" alt="" /><span>“…we dropped <mark>Prisma</mark> because cold starts…”</span><small>Claude · Nov 2</small></li>
								<li style="--i:1"><img src="/assets/icons/openai.svg" alt="" /><span>“…run <mark>prisma</mark> migrate deploy on Neon…”</span><small>ChatGPT · Oct 3</small></li>
								<li style="--i:2"><img src="/assets/icons/gemini.svg" alt="" /><span>“…seed the users table with <mark>Prisma</mark>…”</span><small>Gemini · Aug 19</small></li>
							</ul>
						</div>
					{:else if step === 2}
						<div class="sc sc--sheet" aria-label="Three auth chats merge into one auth cheat sheet">
							<div class="srcs">
								<span style="--i:0"><img src="/assets/icons/openai.svg" alt="" />Supabase login bug</span>
								<span style="--i:1"><img src="/assets/icons/claude.svg" alt="" />Redirect loop after login</span>
								<span style="--i:2"><img src="/assets/icons/gemini.svg" alt="" />RLS for users table</span>
							</div>
							<div class="sheet">
								<span class="sheet__h">auth-cheat-sheet.md</span>
								<span class="ln" style="--i:0"><b># Auth: what we decided</b></span>
								<span class="ln" style="--i:1">- Supabase magic links, no passwords</span>
								<span class="ln" style="--i:2">- Refresh the session in middleware.ts</span>
								<span class="ln" style="--i:3">- RLS on users: owner reads only</span>
								<span class="sheet__copy">Copied · paste into any AI</span>
							</div>
						</div>
					{:else}
						<div class="sc sc--agent" aria-label="Claude Code asks AllMyChats and quotes an old Claude chat">
							<div class="term">
								<span class="dim">~/api $</span> <span class="term__type">claude "why did we drop prisma?"</span>
								<span class="term__ln" style="--i:0"><span class="dim">↳ allmychats.search_chats("prisma")</span></span>
								<span class="term__ln ok" style="--i:1">✓ 3 chats found in 0.04s</span>
							</div>
							<blockquote class="quote">
								<span class="quote__who"><img src="/assets/icons/claude.svg" alt="" />From your Claude chat · Nov 2</span>
								“Cold starts on Vercel went from 1.8 s to 400 ms after we moved to Drizzle.”
							</blockquote>
						</div>
					{/if}
				{/key}
			</div>
		</div>

		<ul class="ft__diff" aria-label="What makes AllMyChats different">
			{#each DIFF as [h, p]}
				<li><b>{h}</b><span>{p}</span></li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.ft__grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--s-6); align-items: stretch; margin-top: var(--s-6); }
	@media (max-width: 860px) { .ft__grid { grid-template-columns: 1fr; } .ft__stage { order: -1; } }

	.ft__steps { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.ft__step { position: relative; overflow: hidden; display: flex; gap: var(--s-4); width: 100%; text-align: left; padding: var(--s-4); border: 1px solid transparent; border-radius: var(--r-md); background: none; color: inherit; font: inherit; cursor: pointer; transition: background 0.25s, border-color 0.25s; }
	.ft__step:hover { background: color-mix(in oklab, var(--ink) 4%, transparent); }
	.ft__step.is-on { background: var(--card, var(--surface)); border-color: var(--line); }
	.ft__step:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.ft__n { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--line-strong, var(--line)); font-size: 0.85em; transition: background 0.25s, color 0.25s; }
	.is-on .ft__n { background: var(--accent); border-color: var(--accent); color: var(--accent-ink, #fff); }
	.ft__txt { display: grid; gap: 4px; }
	.ft__d { color: var(--muted); font-size: 0.92em; overflow: hidden; max-height: 0; transition: max-height 0.4s ease; }
	.is-on .ft__d { max-height: 8em; }
	.ft__bar { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: var(--accent); transform-origin: left; animation: bar var(--dur) linear forwards; }
	@keyframes bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }

	.ft__stage { position: relative; min-height: 340px; display: grid; place-items: center; padding: var(--s-6); overflow: hidden; }
	.sc { width: min(100%, 460px); display: grid; gap: var(--s-4); font-size: 0.92rem; }
	.sc img { width: 16px; height: 16px; flex: none; }
	.sc :global(mark) { background: color-mix(in oklab, var(--accent) 25%, transparent); color: inherit; border-radius: 3px; padding: 0 2px; }

	/* shared keyframes */
	@keyframes up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
	@keyframes in { from { opacity: 0; } to { opacity: 1; } }
	@keyframes type { from { width: 0; } }
	@keyframes blink { 50% { opacity: 0; } }

	/* 1. import: zips fall into the drop zone, bar fills, count appears */
	.zips { display: flex; gap: var(--s-2); justify-content: center; flex-wrap: wrap; }
	.zip { display: inline-flex; gap: 6px; align-items: center; padding: 8px 12px; background: var(--surface, #fff); border: 1px solid var(--line); border-radius: var(--r-sm); box-shadow: 0 6px 18px -12px rgb(0 0 0 / 0.4); animation: drop 0.9s cubic-bezier(0.3, 1.4, 0.5, 1) both; animation-delay: calc(var(--i) * 0.25s); }
	@keyframes drop { from { opacity: 0; transform: translateY(-60px) rotate(-6deg); } to { opacity: 1; transform: none; } }
	.drop { display: grid; gap: var(--s-2); padding: var(--s-5); border: 1.5px dashed var(--line-strong, var(--line)); border-radius: var(--r-md); text-align: center; animation: glow 0.6s 0.9s both; }
	@keyframes glow { to { border-color: var(--accent); background: color-mix(in oklab, var(--accent) 6%, transparent); } }
	.drop__lbl { color: var(--muted); }
	.prog { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
	.prog i { display: block; height: 100%; background: var(--accent); transform-origin: left; animation: fill 1.8s 1s cubic-bezier(0.5, 0, 0.2, 1) both; }
	@keyframes fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
	.drop__done { animation: up 0.5s 2.9s both; }

	/* 2. search: query types, results rise one by one */
	.q { display: flex; align-items: center; gap: 8px; padding: 12px 14px; background: var(--surface, #fff); border: 1px solid var(--line); border-radius: var(--r-md); }
	.q svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.6; }
	.q__type { display: inline-block; overflow: hidden; white-space: nowrap; width: 6ch; animation: type 0.9s 0.2s steps(6) both; font-weight: 600; }
	.q__caret { width: 1.5px; height: 1.1em; background: var(--accent); animation: blink 1s step-end infinite; }
	.q__ms { margin-left: auto; color: var(--muted); font-size: 0.85em; animation: in 0.3s 1.3s both; }
	.res { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.res li { display: grid; grid-template-columns: auto 1fr; gap: 4px 10px; align-items: center; padding: 10px 12px; background: var(--surface, #fff); border: 1px solid var(--line); border-radius: var(--r-sm); animation: up 0.5s both; animation-delay: calc(1.2s + var(--i) * 0.18s); }
	.res small { grid-column: 2; color: var(--muted); }

	/* 3. sheet: three chats slide right and merge into one page that writes itself */
	.sc--sheet { grid-template-columns: 1fr 1.3fr; align-items: center; width: min(100%, 560px); }
	.srcs { display: grid; gap: var(--s-2); }
	.srcs span { display: flex; gap: 6px; align-items: center; padding: 8px 10px; background: var(--surface, #fff); border: 1px solid var(--line); border-radius: var(--r-sm); font-size: 0.85em; animation: merge 1.6s both; animation-delay: calc(0.3s + var(--i) * 0.15s); }
	@keyframes merge { 0% { opacity: 0; transform: translateX(-20px); } 30% { opacity: 1; transform: none; } 70% { opacity: 1; transform: none; } 100% { opacity: 0.35; transform: translateX(24px) scale(0.94); } }
	.sheet { display: grid; gap: 4px; padding: var(--s-4); background: var(--surface, #fff); border: 1px solid var(--line); border-radius: var(--r-md); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8em; box-shadow: 0 14px 36px -20px rgb(0 0 0 / 0.45); animation: up 0.5s 1.4s both; }
	.sheet__h { color: var(--muted); margin-bottom: 4px; }
	.ln { animation: up 0.35s both; animation-delay: calc(1.8s + var(--i) * 0.3s); }
	.sheet__copy { justify-self: start; margin-top: 6px; padding: 3px 8px; border-radius: 999px; background: var(--accent); color: var(--accent-ink, #fff); font-family: inherit; animation: up 0.4s 3.2s both; }
	@media (max-width: 520px) { .sc--sheet { grid-template-columns: 1fr; } }

	/* 4. agent: command types, tool call runs, the old answer is quoted */
	.term { display: grid; gap: 6px; padding: var(--s-4); border-radius: var(--r-md); background: #141414; color: #f3f1ec; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82em; }
	.term .dim { color: #9a968e; }
	.term__type { display: inline-block; overflow: hidden; white-space: nowrap; vertical-align: bottom; width: 32ch; animation: type 1.4s 0.2s steps(32) both; }
	.term__ln { animation: in 0.3s both; animation-delay: calc(1.8s + var(--i) * 0.6s); }
	.term .ok { color: #7bd88f; }
	.quote { margin: 0; display: grid; gap: 6px; padding: var(--s-4); background: var(--surface, #fff); border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: var(--r-md); animation: up 0.5s 3.2s both; }
	.quote__who { display: flex; gap: 6px; align-items: center; color: var(--muted); font-size: 0.85em; }

	.ft__diff { list-style: none; margin: var(--s-7) 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-4); }
	.ft__diff li { display: grid; gap: 4px; padding-top: var(--s-3); border-top: 2px solid var(--accent); }
	.ft__diff span { color: var(--muted); font-size: 0.92em; }
	@media (max-width: 860px) { .ft__diff { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

	@media (prefers-reduced-motion: reduce) {
		.ft__stage *, .ft__bar { animation: none !important; }
	}
</style>
