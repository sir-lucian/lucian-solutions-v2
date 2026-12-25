<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from 'svelte/transition';
	import ContainerGlassBlack from '#lib/components/containers/ContainerGlassBlack.svelte';

	const placements = {
		top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
		right: 'top-1/2 left-full ml-2 -translate-y-1/2',
		bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
		left: 'top-1/2 right-full mr-2 -translate-y-1/2'
	};

	let {
		text,
		open,
		placement = 'top',
		children
	}: {
		text: string;
		open: boolean;
		placement?: keyof typeof placements;
		children: Snippet;
	} = $props();
</script>

<div class="relative inline-flex">
	{@render children()}
	<span class="sr-only" role="status">{open ? text : ''}</span>
	{#if open}
		<div
			class={['pointer-events-none absolute z-10 w-max max-w-48', placements[placement]]}
			aria-hidden="true"
			transition:fade={{ duration: prefersReducedMotion.current ? 0 : 200 }}
		>
			<ContainerGlassBlack
				class="flex items-center justify-center px-3 py-1 text-center text-xs leading-tight"
			>
				<span class="font-semibold text-white uppercase">{text}</span>
			</ContainerGlassBlack>
		</div>
	{/if}
</div>
