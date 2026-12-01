<script lang="ts">
	import { onMount } from 'svelte';
	import '../../app.css';
	import type { Chat, Source } from '@allmychats/core';
	import { db, saveChats } from '../../lib/db';
	import { buildIndex, excerpt, mark } from '../../lib/search';
	import { rise, stagger, pop } from '../../lib/motion';
	import type { ImportReply } from '../../lib/import.worker';

	type Filter = 'all' | Source;
	const sources: { id: Filter; label: string; ready: boolean }[] = [
		{ id: 'all', label: 'All chats', ready: true },
		{ id: 'chatgpt', label: 'ChatGPT', ready: true },
		{ id: 'claude', label: 'Claude', ready: true },
		{ id: 'gemini', label: 'Gemini', ready: true }
	];
	const sourceName: Record<Source, string> = { chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini' };
	const day = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

	let chats = $state<Chat[]>([]);
	let loaded = $state(false);
	let q = $state('');
	let filter = $state<Filter>('all');
	let selectedId = $state<string | null>(null);
	let busy = $state(false);
	let status = $state('');
	let statusLinks = $state<string[]>([]);
	let dragging = $state(false);
	let fileInput: HTMLInputElement | undefined = $state();
	let searchInput: HTMLInputElement | undefined = $state();

	const index = $derived(buildIndex(chats));
	const byId = $derived(new Map(chats.map((c) => [c.id, c])));
	const terms = $derived(q.trim().split(/\s+/).filter((t) => t.length > 1));
	const results = $derived.by(() => {
		const list = q.trim()
			? index.search(q.trim()).map((r) => byId.get(r.id as string)).filter((c): c is Chat => !!c)
			: chats;
		return filter === 'all' ? list : list.filter((c) => c.source === filter);
	});
	const shown = $derived(results.slice(0, 200));
	const selected = $derived(selectedId ? (byId.get(selectedId) ?? null) : null);
	const counts = $derived(
		chats.reduce<Record<string, number>>((acc, c) => ((acc[c.source] = (acc[c.source] ?? 0) + 1), acc), { all: chats.length })
	);

	onMount(async () => {
		chats = await db.chats.orderBy('updated').reverse().toArray();
		loaded = true;
	});

	function importFiles(files: File[]) {
		if (!files.length) return;
		busy = true;
		statusLinks = [];
		status = `Reading ${files.length === 1 ? files[0].name : `${files.length} files`}…`;
		const worker = new Worker(new URL('../../lib/import.worker.ts', import.meta.url), { type: 'module' });
		worker.onmessage = async (e: MessageEvent<ImportReply>) => {
			worker.terminate();
			if (!e.data.ok) {
				status = e.data.error;
				statusLinks = e.data.links ?? [];
				busy = false;
				return;
			}
			const n = await saveChats(e.data.chats);
			chats = await db.chats.orderBy('updated').reverse().toArray();
			status = `${n.toLocaleString()} ${sourceName[e.data.chats[0]?.source ?? 'chatgpt']} chats imported. They stay in this browser.`;
			busy = false;
		};
		worker.onerror = () => {
			worker.terminate();
			status = 'This file could not be read.';
			busy = false;
		};
		worker.postMessage(files);
	}

	function onPick(e: Event) {
		importFiles([...((e.currentTarget as HTMLInputElement).files ?? [])]);
		(e.currentTarget as HTMLInputElement).value = '';
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragging = false;
		importFiles([...(e.dataTransfer?.files ?? [])]);
	}

	async function clearAll() {
		if (!confirm('Delete every imported chat from this browser? Your original export files are not touched.')) return;
		await db.chats.clear();
		chats = [];
		selectedId = null;
		status = 'Archive cleared.';
		statusLinks = [];
	}

	function onKey(e: KeyboardEvent) {
		const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
		if (e.key === '/' && !typing) {
			e.preventDefault();
			searchInput?.focus();
		}
	}
</script>

<svelte:head><title>AllMyChats</title></svelte:head>

<svelte:window
	onkeydown={onKey}
	ondragover={(e) => {
		e.preventDefault();
		dragging = true;
	}}
	ondragleave={(e) => {
		if (!e.relatedTarget) dragging = false;
	}}
	ondrop={onDrop}
/>

<input bind:this={fileInput} type="file" accept=".zip,.json" multiple onchange={onPick} hidden />

<div class="app">
	{#if dragging}<div class="dropzone" use:pop>Drop to import</div>{/if}
	<header class="bar">
		<a class="logo" href="/" data-sveltekit-reload aria-label="AllMyChats home">all<span>my</span>chats</a>
		{#if chats.length}
			<label class="search">
				<span class="sr">Search all chats</span>
				<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
				<input bind:this={searchInput} bind:value={q} type="search" placeholder="Search every chat" autocomplete="off" />
				{#if q}
					<button type="button" class="clear" aria-label="Clear search" onclick={() => { q = ''; searchInput?.focus(); }}>
						<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>
					</button>
				{:else}
					<kbd>/</kbd>
				{/if}
			</label>
		{/if}
		<button class="btn" type="button" onclick={() => fileInput?.click()} disabled={busy}>
			{busy ? 'Importing…' : 'Import export'}
		</button>
	</header>

	{#if status}<p class="status" role="status" use:rise={{ y: -6 }}>{status}{#each statusLinks as href, i (href)} <a {href} target="_blank" rel="noopener noreferrer">Download conversations{statusLinks.length > 1 ? ` part ${i + 1}` : ''}</a>{/each}</p>{/if}

	{#if !loaded}
		<p class="loading">Opening your archive…</p>
	{:else if !chats.length}
		<main class="empty" use:rise={{ y: 12 }}>
			<h1>Bring in your ChatGPT, Claude or Gemini chats</h1>
			<p class="lead">Ask ChatGPT, Claude or Google for your data, then drop the zip here. It is read inside this browser tab and never uploaded.</p>
			<ol class="steps">
				<li><b>In ChatGPT</b> open Settings › Data controls › Export data. <b>In Claude</b> open Settings › Privacy › Export data. <b>For Gemini</b> use Google Takeout, pick My Activity › Gemini Apps, format JSON.</li>
				<li><b>Open the email</b> they send you and download the zip.</li>
				<li><b>Drop the zip</b> anywhere on this page, or pick it below.</li>
			</ol>
			<button class="drop" type="button" onclick={() => fileInput?.click()} disabled={busy}>
				<span class="drop__title">{busy ? 'Importing…' : 'Drop your export here'}</span>
				<span class="drop__sub">A .zip, or the conversations.json / MyActivity.json inside it</span>
			</button>
		</main>
	{:else}
		<div class="work">
			<nav class="side" aria-label="Sources">
				{#each sources as s (s.id)}
					<button
						type="button"
						class="src"
						class:on={filter === s.id}
						disabled={!s.ready}
						onclick={() => (filter = s.id)}
						aria-pressed={filter === s.id}
					>
						<span>{s.label}</span>
						<span class="count">{s.ready ? (counts[s.id] ?? 0).toLocaleString() : 'soon'}</span>
					</button>
				{/each}
				<div class="side__foot">
					<p>Stored in this browser only.</p>
					<button type="button" class="linkish" onclick={clearAll}>Clear archive</button>
				</div>
			</nav>

			<section class="list" aria-label="Chats">
				<p class="list__meta">
					{#if q.trim()}{results.length.toLocaleString()} {results.length === 1 ? 'chat matches' : 'chats match'}{:else}{chats.length.toLocaleString()} chats, newest first{/if}
				</p>
				{#if !results.length}
					<p class="none">No chat holds “{q.trim()}”. Try a shorter word.</p>
				{/if}
				<ul>
					{#each shown as c, i (c.id)}
						<li use:stagger={i}>
							<button type="button" class="row" class:on={c.id === selectedId} onclick={() => (selectedId = c.id)}>
								<span class="row__top"><span class="chip">{sourceName[c.source]}</span><time>{day.format(c.updated)}</time></span>
								<span class="row__title">{#each mark(c.title, terms) as p}{#if p.hit}<mark>{p.text}</mark>{:else}{p.text}{/if}{/each}</span>
								<span class="row__ex">{#each mark(excerpt(c, terms), terms) as p}{#if p.hit}<mark>{p.text}</mark>{:else}{p.text}{/if}{/each}</span>
							</button>
						</li>
					{/each}
				</ul>
				{#if results.length > shown.length}<p class="list__meta">Showing the first 200. Add a word to narrow it down.</p>{/if}
			</section>

			<article class="reader" aria-label="Conversation">
				{#if selected}
					{#key selected.id}
					<div use:rise={{ y: 10 }}>
					<header class="reader__head">
						<p class="meta">{sourceName[selected.source]} · {day.format(selected.created)} · {selected.messages.length} messages</p>
						<h1>{selected.title}</h1>
					</header>
					<div class="msgs">
						{#each selected.messages as m, i (i)}
							<div class="msg" class:me={m.role === 'user'}>
								<p class="who">{m.role === 'user' ? 'You' : sourceName[selected.source]}</p>
								<p class="text">{#each mark(m.text, terms) as p}{#if p.hit}<mark>{p.text}</mark>{:else}{p.text}{/if}{/each}</p>
							</div>
						{/each}
					</div>
					</div>
					{/key}
				{:else}
					<p class="pick">Pick a chat to read it in full.</p>
				{/if}
			</article>
		</div>
	{/if}
</div>

<style>
	.app { height: 100dvh; display: flex; flex-direction: column; }
	.dropzone {
		position: fixed; z-index: 10; inset: 12px; display: grid; place-items: center;
		border: 2px dashed var(--ink); border-radius: 16px; background: color-mix(in oklab, var(--bg) 92%, transparent);
		font-size: 22px; font-weight: 500; pointer-events: none;
	}
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

	.bar { display: flex; align-items: center; gap: 16px; padding: 0 20px; min-height: 60px; border-bottom: 1px solid var(--line); }
	.logo { font-weight: 600; font-size: 19px; letter-spacing: -0.03em; color: var(--ink); text-decoration: none; }
	.logo span { background: var(--accent); color: var(--accent-ink); border-radius: 4px; padding: 0 3px; margin: 0 1px; }
	.search { flex: 1; max-width: 560px; display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 10px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); }
	.search:focus-within { border-color: var(--ink); background: var(--bg); }
	.search svg { width: 16px; height: 16px; fill: none; stroke: var(--muted); stroke-width: 1.6; flex: none; }
	.search input { flex: 1; min-width: 0; border: 0; background: none; outline: none; font-family: var(--mono); font-size: 14px; }
	/* the browser's own clear button is replaced by one in the app's ink */
	.search input::-webkit-search-cancel-button { display: none; }
	.clear { flex: none; display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--muted); cursor: pointer; }
	.clear:hover { background: color-mix(in oklab, var(--ink) 8%, transparent); color: var(--ink); }
	.clear svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
	kbd { font: 12px var(--mono); color: var(--muted); border: 1px solid var(--line); border-radius: 5px; padding: 1px 6px; }
	/* same tactile finish as the landing page primary (static/assets/system.css) */
	.btn {
		margin-left: auto; height: 40px; padding: 0 16px; cursor: pointer;
		border: 1px solid color-mix(in oklab, var(--accent) 84%, #000); border-radius: var(--r);
		background: var(--accent) linear-gradient(180deg, rgb(255 255 255 / 0.09), rgb(255 255 255 / 0) 60%);
		color: var(--accent-ink); font-weight: 560; letter-spacing: -0.005em;
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 -1px 0 rgb(0 0 0 / 0.08), 0 1px 2px rgb(20 20 20 / 0.12), 0 3px 8px -4px rgb(20 20 20 / 0.18);
		transition: background-color 150ms, box-shadow 150ms, transform 90ms;
	}
	.btn:hover { background-color: color-mix(in oklab, var(--accent) 93%, #000); }
	.btn:active { transform: translateY(1px); background-image: none; box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.18); }
	.btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
	.btn:disabled { opacity: 0.6; cursor: progress; }

	.status { margin: 0; padding: 8px 20px; background: var(--surface); border-bottom: 1px solid var(--line); font-size: 14px; }
	.loading, .pick { color: var(--muted); padding: 24px; }

	.empty { max-width: 620px; margin: 0 auto; padding: 72px 24px; }
	.empty h1 { font-size: clamp(30px, 4vw, 42px); line-height: 1.1; letter-spacing: -0.03em; font-weight: 500; margin: 0; }
	.lead { font-size: 18px; color: var(--ink); margin: 16px 0 28px; }
	.steps { margin: 0 0 28px; padding-left: 20px; display: grid; gap: 8px; }
	.drop { width: 100%; display: grid; gap: 4px; padding: 40px 24px; border: 1.5px dashed #c9c9c3; border-radius: 14px; background: var(--surface); cursor: pointer; text-align: center; }
	.drop:hover { border-color: var(--ink); }
	.drop__title { font-size: 18px; font-weight: 500; }
	.drop__sub { color: var(--muted); font-size: 14px; }

	.work { flex: 1; min-height: 0; display: grid; grid-template-columns: 220px minmax(280px, 420px) 1fr; }
	.side { border-right: 1px solid var(--line); padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; background: #fafaf8; }
	.src { display: flex; justify-content: space-between; align-items: center; min-height: 40px; padding: 0 10px; border: 0; border-radius: 8px; background: none; cursor: pointer; text-align: left; }
	.src:hover:not(:disabled) { background: var(--surface); }
	.src.on { background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); font-weight: 500; }
	.src:disabled { color: var(--muted); cursor: default; }
	.count { font: 13px var(--mono); color: var(--muted); }
	.side__foot { margin-top: auto; font-size: 13px; color: var(--muted); }
	.side__foot p { margin: 0 0 4px; }
	.linkish { border: 0; background: none; padding: 0; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; font-size: 13px; }

	.list { border-right: 1px solid var(--line); overflow-y: auto; }
	.list ul { list-style: none; margin: 0; padding: 0 8px 16px; }
	.list__meta, .none { margin: 0; padding: 12px 16px 8px; font-size: 13px; color: var(--muted); }
	.row { width: 100%; display: grid; gap: 4px; padding: 12px; border: 0; border-radius: 8px; background: none; text-align: left; cursor: pointer; }
	.row:hover { background: color-mix(in oklab, var(--ink) 4%, var(--bg)); }
	.row.on { background: var(--surface); box-shadow: inset 0 0 0 1px var(--ink); }
	.row__top { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
	.chip { font-family: var(--mono); }
	.row__title { font-weight: 500; font-size: 15px; line-height: 1.35; }
	.row__ex { font-size: 13px; color: var(--muted); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

	.reader { overflow-y: auto; }
	.reader__head { position: sticky; top: 0; background: color-mix(in oklab, var(--bg) 96%, transparent); border-bottom: 1px solid var(--line); padding: 16px 28px; }
	.meta { margin: 0; font-size: 13px; color: var(--muted); }
	.reader__head h1 { margin: 4px 0 0; font-size: 22px; line-height: 1.25; letter-spacing: -0.02em; font-weight: 500; }
	.msgs { max-width: 760px; padding: 20px 28px 64px; display: grid; gap: 20px; }
	.msg { display: grid; gap: 4px; }
	.who { margin: 0; font-size: 12px; font-weight: 500; color: var(--muted); }
	.text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.6; }
	.msg.me .text { background: var(--surface); border-radius: 12px; padding: 10px 14px; }

	@media (max-width: 900px) {
		.work { grid-template-columns: 1fr; }
		.side { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid var(--line); padding: 8px; }
		.side__foot { display: none; }
		.list { border-right: 0; }
		.reader { border-top: 1px solid var(--line); }
		.bar { flex-wrap: wrap; padding: 8px 12px; }
		.search { order: 3; flex-basis: 100%; max-width: none; }
	}
</style>
