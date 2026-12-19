<script lang="ts">
	import { page } from '$app/state';
	import GoogleLogo from 'phosphor-svelte/lib/GoogleLogo';
</script>

<main class="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-6 p-6">
	<div class="text-center">
		<h1 class="text-4xl font-bold">Kaizen</h1>
		<p class="text-base-content/70">1% better, every day.</p>
	</div>

	{#if page.url.searchParams.has('error')}
		<div role="alert" class="alert w-full alert-soft alert-error">
			<span>Sign-in failed. This account may not be allowed.</span>
		</div>
	{/if}

	<form method="POST" action="?/google" class="w-full">
		<button class="btn btn-block btn-primary">
			<GoogleLogo weight="bold" /> Continue with Google
		</button>
	</form>
</main>
