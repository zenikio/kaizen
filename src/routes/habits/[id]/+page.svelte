<script lang="ts">
	import { resolve } from '$app/paths';
	import CaretLeft from 'phosphor-svelte/lib/CaretLeft';
	import Archive from 'phosphor-svelte/lib/Archive';
	import HabitForm from '#lib/components/HabitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<a href={resolve('/habits')} class="btn mb-4 -ml-2 btn-ghost btn-sm"><CaretLeft /> Habits</a>
<h1 class="mb-6 text-3xl font-bold">Edit habit</h1>

<HabitForm
	action="?/save"
	submitLabel="Save changes"
	error={form?.error}
	values={form?.values ?? data.habit}
>
	{#snippet extra()}
		<button
			formaction="?/archive"
			formnovalidate
			class="btn btn-ghost text-error"
			onclick={(e) => {
				if (!confirm('Archive this habit? Your history is kept and you can restore it.'))
					e.preventDefault();
			}}
		>
			<Archive /> Archive habit
		</button>
	{/snippet}
</HabitForm>
