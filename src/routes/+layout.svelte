<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import CalendarCheck from 'phosphor-svelte/lib/CalendarCheck';
	import ListChecks from 'phosphor-svelte/lib/ListChecks';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const onToday = $derived(page.url.pathname === '/');
	const onHabits = $derived(page.url.pathname.startsWith('/habits'));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Kaizen</title>
</svelte:head>

{#if data.user}
	<main class="mx-auto max-w-xl px-4 pt-8 pb-28">
		{@render children()}
	</main>

	<nav class="dock dock-md border-t border-base-300 bg-base-100">
		<a href={resolve('/')} class={onToday ? 'dock-active' : ''} aria-label="Today">
			<CalendarCheck size={22} weight={onToday ? 'fill' : 'regular'} />
			<span class="dock-label">Today</span>
		</a>
		<a href={resolve('/habits')} class={onHabits ? 'dock-active' : ''} aria-label="Habits">
			<ListChecks size={22} weight={onHabits ? 'fill' : 'regular'} />
			<span class="dock-label">Habits</span>
		</a>
	</nav>
{:else}
	{@render children()}
{/if}
