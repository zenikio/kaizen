<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Check from 'phosphor-svelte/lib/Check';
	import CaretLeft from 'phosphor-svelte/lib/CaretLeft';
	import CaretRight from 'phosphor-svelte/lib/CaretRight';
	import ListChecks from 'phosphor-svelte/lib/ListChecks';
	import { colors, icons } from '#lib/habit-style.ts';
	import { MAX_BACKFILL_DAYS, addDays, dayLabel, prettyDate } from '#lib/date.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Local copy of "what's done" so taps feel instant; it resyncs whenever the server data changes.
	// Reassign (never mutate) `done`: a $derived only reacts to reassignment.
	let done = $derived<Record<string, boolean>>(
		Object.fromEntries(data.doneIds.map((id) => [id, true]))
	);

	const isToday = $derived(data.date === data.today);
	const canGoBack = $derived(data.date > addDays(data.today, -MAX_BACKFILL_DAYS));

	const total = $derived(data.habits.length);
	const count = $derived(data.habits.filter((h) => done[h.id]).length);

	const localToday = () =>
		new Intl.DateTimeFormat('en-CA', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit'
		}).format(new Date());

	// Tell the server our timezone, and refresh if the day rolled over while the app was open.
	onMount(() => {
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
		if (!document.cookie.split('; ').includes(`tz=${encodeURIComponent(tz)}`)) {
			document.cookie = `tz=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`;
			void invalidateAll();
		}
		const onVisible = () => {
			if (document.visibilityState === 'visible' && localToday() !== data.today)
				void invalidateAll();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => document.removeEventListener('visibilitychange', onVisible);
	});
</script>

<header class="mb-6">
	<div class="flex items-center justify-between">
		<p class="text-sm text-base-content/60">{prettyDate(data.date)}</p>
		<div class="flex items-center gap-1">
			{#if !isToday}
				<a href={resolve('/')} data-sveltekit-preload-data="off" class="btn btn-ghost btn-xs">
					Back to today
				</a>
			{/if}
			<a
				href="{resolve('/')}?date={addDays(data.date, -1)}"
				data-sveltekit-preload-data="off"
				class="btn btn-square btn-ghost btn-sm {canGoBack ? '' : 'btn-disabled'}"
				aria-label="Previous day"
			>
				<CaretLeft />
			</a>
			<a
				href="{resolve('/')}?date={addDays(data.date, 1)}"
				data-sveltekit-preload-data="off"
				class="btn btn-square btn-ghost btn-sm {isToday ? 'btn-disabled' : ''}"
				aria-label="Next day"
			>
				<CaretRight />
			</a>
		</div>
	</div>
	<h1 class="text-3xl font-bold">{dayLabel(data.date, data.today)}</h1>
	{#if total > 0}
		<div class="mt-3 flex items-center gap-3">
			<progress class="progress flex-1 progress-primary" value={count} max={total}></progress>
			<span class="text-sm font-medium tabular-nums">{count}/{total}</span>
		</div>
	{/if}
</header>

{#if total === 0}
	<div class="rounded-box bg-base-200 p-8 text-center">
		<ListChecks size={40} class="mx-auto mb-3 text-base-content/40" />
		<p class="mb-4 text-base-content/70">No habits yet. Start with one small thing.</p>
		<a href={resolve('/habits/new')} class="btn btn-primary">Add your first habit</a>
	</div>
{:else}
	<ul class="flex flex-col gap-3">
		{#each data.habits as h (h.id)}
			{@const Icon = icons[h.icon] ?? icons.target}
			{@const style = colors[h.color] ?? colors.emerald}
			<li>
				<form
					method="POST"
					action="?/toggle"
					use:enhance={({ formData }) => {
						// Flip instantly; undo only if the server rejects it.
						const was = !!done[h.id];
						done = { ...done, [h.id]: !was };
						formData.set('done', was ? '0' : '1');
						return ({ result }) => {
							if (result.type !== 'success') done = { ...done, [h.id]: was };
						};
					}}
				>
					<input type="hidden" name="habitId" value={h.id} />
					<input type="hidden" name="date" value={data.date} />
					<input type="hidden" name="done" value={done[h.id] ? '0' : '1'} />
					<button
						class="flex w-full items-center gap-4 rounded-box border border-base-300 bg-base-100 p-4 text-left transition active:scale-[0.98] {done[
							h.id
						]
							? 'border-transparent bg-base-200'
							: ''}"
						aria-pressed={!!done[h.id]}
					>
						<span
							class="grid size-12 shrink-0 place-items-center rounded-field text-2xl {style.soft}"
						>
							<Icon weight="duotone" />
						</span>
						<span
							class="flex-1 text-lg font-medium {done[h.id]
								? 'text-base-content/50 line-through'
								: ''}"
						>
							{h.name}
						</span>
						<span
							class="grid size-8 shrink-0 place-items-center rounded-full border-2 transition {done[
								h.id
							]
								? `border-transparent ${style.solid}`
								: 'border-base-300'}"
						>
							{#if done[h.id]}<Check weight="bold" />{/if}
						</span>
					</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}
