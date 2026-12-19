<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ArrowDown from 'phosphor-svelte/lib/ArrowDown';
	import ArrowUp from 'phosphor-svelte/lib/ArrowUp';
	import ArrowCounterClockwise from 'phosphor-svelte/lib/ArrowCounterClockwise';
	import PencilSimple from 'phosphor-svelte/lib/PencilSimple';
	import Plus from 'phosphor-svelte/lib/Plus';
	import SignOut from 'phosphor-svelte/lib/SignOut';
	import { colors, icons } from '#lib/habit-style.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<header class="mb-6 flex items-end justify-between">
	<h1 class="text-3xl font-bold">Habits</h1>
	<a href={resolve('/habits/new')} class="btn btn-primary btn-sm"><Plus weight="bold" /> New</a>
</header>

{#if data.active.length === 0}
	<p class="rounded-box bg-base-200 p-6 text-center text-base-content/70">No habits yet.</p>
{:else}
	<ul class="flex flex-col gap-2">
		{#each data.active as h, i (h.id)}
			{@const Icon = icons[h.icon] ?? icons.target}
			<li class="flex items-center gap-3 rounded-box border border-base-300 bg-base-100 p-3">
				<span
					class="grid size-10 shrink-0 place-items-center rounded-field text-xl {(
						colors[h.color] ?? colors.emerald
					).soft}"
				>
					<Icon weight="duotone" />
				</span>
				<span class="flex-1 font-medium">{h.name}</span>
				<form method="POST" action="?/move" use:enhance class="join">
					<input type="hidden" name="id" value={h.id} />
					<button
						name="dir"
						value="up"
						class="btn join-item btn-square btn-ghost btn-sm"
						disabled={i === 0}
						aria-label="Move up"
					>
						<ArrowUp />
					</button>
					<button
						name="dir"
						value="down"
						class="btn join-item btn-square btn-ghost btn-sm"
						disabled={i === data.active.length - 1}
						aria-label="Move down"
					>
						<ArrowDown />
					</button>
				</form>
				<a
					href={resolve('/habits/[id]', { id: h.id })}
					class="btn btn-square btn-ghost btn-sm"
					aria-label="Edit {h.name}"
				>
					<PencilSimple />
				</a>
			</li>
		{/each}
	</ul>
{/if}

{#if data.archived.length > 0}
	<h2 class="mt-10 mb-3 text-sm font-semibold tracking-wide text-base-content/60 uppercase">
		Archived
	</h2>
	<ul class="flex flex-col gap-2">
		{#each data.archived as h (h.id)}
			<li class="flex items-center gap-3 rounded-box bg-base-200 p-3 text-base-content/60">
				<span class="flex-1">{h.name}</span>
				<form method="POST" action="?/restore" use:enhance>
					<input type="hidden" name="id" value={h.id} />
					<button class="btn btn-ghost btn-sm"><ArrowCounterClockwise /> Restore</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}

<form method="POST" action="/logout" class="mt-12 text-center">
	<button class="btn btn-ghost text-base-content/60 btn-sm"><SignOut /> Sign out</button>
</form>
