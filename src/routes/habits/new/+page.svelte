<script lang="ts">
	import { resolve } from '$app/paths';
	import CaretLeft from 'phosphor-svelte/lib/CaretLeft';
	import HabitForm from '#lib/components/HabitForm.svelte';
	import { DEFAULT_COLOR, DEFAULT_ICON } from '#lib/habit-style.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<a href={resolve('/habits')} class="btn mb-4 -ml-2 btn-ghost btn-sm"><CaretLeft /> Habits</a>
<h1 class="mb-6 text-3xl font-bold">New habit</h1>

<HabitForm
	action="?/create"
	submitLabel="Create habit"
	error={form?.error}
	values={form?.values ?? { name: '', icon: DEFAULT_ICON, color: DEFAULT_COLOR }}
/>
