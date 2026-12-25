<script lang="ts">
	import type { Snippet } from 'svelte';

	let { id, children }: { id?: string; children?: Snippet } = $props();
</script>

<div class="max-w-7xl mx-auto my-6 px-4 sm:px-6 lg:px-8 flex flex-col gap-6" {id}>
    {@render children?.()}
</div>