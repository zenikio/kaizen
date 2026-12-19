<script lang="ts">
	import { enhance } from '$app/forms';
	import { colors, icons } from '#lib/habit-style.ts';
	import type { Snippet } from 'svelte';

	let {
		action,
		values,
		error,
		submitLabel,
		extra
	}: {
		action: string;
		values: { name: string; icon: string; color: string };
		error?: string;
		submitLabel: string;
		extra?: Snippet;
	} = $props();
</script>

<form method="POST" {action} use:enhance class="flex flex-col gap-6">
	{#if error}
		<div role="alert" class="alert alert-soft alert-error"><span>{error}</span></div>
	{/if}

	<label class="flex flex-col gap-2">
		<span class="text-sm font-medium">Name</span>
		<input
			name="name"
			value={values.name}
			maxlength="60"
			placeholder="Drink water, Read 10 pages…"
			class="input w-full input-lg"
			required
		/>
	</label>

	<fieldset class="flex flex-col gap-2">
		<legend class="mb-2 text-sm font-medium">Icon</legend>
		<div class="grid grid-cols-4 gap-2 sm:grid-cols-8">
			{#each Object.entries(icons) as [key, Icon] (key)}
				<label class="cursor-pointer">
					<input
						type="radio"
						name="icon"
						value={key}
						checked={values.icon === key}
						class="peer sr-only"
					/>
					<span
						class="grid aspect-square place-items-center rounded-field border border-base-300 text-2xl transition peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:outline-2"
					>
						<Icon weight="duotone" />
					</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<fieldset class="flex flex-col gap-2">
		<legend class="mb-2 text-sm font-medium">Color</legend>
		<div class="flex flex-wrap gap-3">
			{#each Object.entries(colors) as [key, c] (key)}
				<label class="cursor-pointer">
					<input
						type="radio"
						name="color"
						value={key}
						checked={values.color === key}
						class="peer sr-only"
					/>
					<span
						class="block size-9 rounded-full ring-offset-2 ring-offset-base-100 transition peer-checked:ring-2 peer-checked:ring-base-content {c.solid}"
					></span>
				</label>
			{/each}
		</div>
	</fieldset>

	<button class="btn btn-lg btn-primary">{submitLabel}</button>
	{@render extra?.()}
</form>
