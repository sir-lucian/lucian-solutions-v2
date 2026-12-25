<script lang="ts">
	import { fade } from 'svelte/transition';
	import { type Media } from '#lib/index.ts';
	import { onMount, untrack } from 'svelte';
	import { PUBLIC_FILE_SERVER_URL } from '$app/env/public';

	let { images, startIndex = 0, onClose }: {
		images: Media[];
		startIndex?: number;
		onClose: () => void;
	} = $props();

	let index = $state(untrack(() => startIndex));
	let isLoading = $state(true);
	let hasSwiped = $state(false);

	// Swipe handling variables
	let touchStartX = 0;
	let touchEndX = 0;
	const minSwipeDistance = 50;

	let currentImage = $derived(images[index]);

	function nextImage(e?: Event) {
		if (e) e.stopPropagation();
		index = (index + 1) % images.length;
		isLoading = true;
	}

	function prevImage(e?: Event) {
		if (e) e.stopPropagation();
		index = (index - 1 + images.length) % images.length;
		isLoading = true;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			hasSwiped = false;
			onClose();
		}

		if (images.length > 1) {
			if (e.key === 'ArrowRight') nextImage(e);
			if (e.key === 'ArrowLeft') prevImage(e);
		}
	}

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.changedTouches[0].screenX;
	}

	function handleTouchEnd(e: TouchEvent) {
		touchEndX = e.changedTouches[0].screenX;
		handleSwipe();
	}

	function handleSwipe() {
		if (images.length <= 1) return;

		const swipeDistance = touchEndX - touchStartX;
		// If swipe distance is significant enough
		if (Math.abs(swipeDistance) > minSwipeDistance) {
			hasSwiped = true;
			if (swipeDistance > 0) {
				// Swiped Right -> Previous Image (dragged content to right reveals left item)
				prevImage();
			} else {
				// Swiped Left -> Next Image (dragged content to left reveals right item)
				nextImage();
			}
		}
	}

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return () => {
			if (node.parentNode) {
				node.parentNode.removeChild(node);
			}
		};
	}

	onMount(() => {
		const originalOverflow = document.body.style.overflow;
		const originalPaddingRight = document.body.style.paddingRight;
		
        // Prevent scrolling but keep the scrollbar visible to avoid layout shift
		document.body.style.overflow = 'hidden';
        
        // Compensate for the missing scrollbar space
		const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }
		
		return () => {
			document.body.style.overflow = originalOverflow;
			document.body.style.paddingRight = originalPaddingRight;
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	{@attach portal}
	class="fixed inset-0 z-9999 flex items-center justify-center bg-black/80 backdrop-blur-md"
	transition:fade={{ duration: 200 }}
	onclick={() => {
		hasSwiped = false;
		onClose();
	}}
	ontouchstart={handleTouchStart}
	ontouchend={handleTouchEnd}
>
	<!-- Close Button -->
	<button
		class="btn btn-circle btn-ghost absolute right-4 top-4 z-50 text-white"
        aria-label="Close Lightbox"
		onclick={(e) => {
			e.stopPropagation();
			hasSwiped = false;
			onClose();
		}}
	>
		<i class="fa-solid fa-xmark text-2xl"></i>
	</button>

	<!-- Navigation Previous -->
	{#if images.length > 1}
		<button
			class="btn btn-circle btn-ghost absolute left-4 z-50 text-white hidden md:flex"
            aria-label="Previous Image"
			onclick={prevImage}
		>
			<i class="fa-solid fa-chevron-left text-2xl"></i>
		</button>
	{/if}

	<!-- Image Container -->
	<div
		class="relative flex h-full w-full items-center justify-center p-4"
	>
		{#key index}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
			<img
				src={PUBLIC_FILE_SERVER_URL + (currentImage.imgSrc ?? '')}
				alt={currentImage.altText || 'Lightbox Image'}
				class={`absolute max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] object-contain shadow-2xl rounded-lg transition-opacity duration-500 ease-in-out ${isLoading ? 'opacity-0' : 'opacity-100'}`}
				draggable="false"
				onclick={(e) => e.stopPropagation()}
				onload={() => isLoading = false}
			/>
			{#if isLoading}
				<div class="absolute inset-0 flex items-center justify-center z-40 pointer-events-none flex-col gap-2">
					<span class="loading loading-spinner loading-lg text-primary"></span>
					<div class="text-xs text-neutral-400 text-center px-3 overflow-protection">
						Loading Image: {PUBLIC_FILE_SERVER_URL + (currentImage.imgSrc ?? '')}
					</div>
				</div>
			{/if}
		{/key}
	</div>

	<!-- Mobile Swipe Indicator -->
	{#if images.length > 2 && !hasSwiped}
		<div class="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-sm text-white backdrop-blur-md md:hidden animate-pulse pointer-events-none"
			transition:fade={{ duration: 300 }}>
			<i class="fa-solid fa-arrow-left"></i>
			<i class="fa-solid fa-hand-pointer"></i>
			<i class="fa-solid fa-arrow-right"></i>
		</div>
	{/if}

	<!-- Navigation Next -->
	{#if images.length > 1}
		<button
			class="btn btn-circle btn-ghost absolute right-4 z-50 text-white hidden md:flex"
            aria-label="Next Image"
			onclick={nextImage}
		>
			<i class="fa-solid fa-chevron-right text-2xl"></i>
		</button>
	{/if}

    <!-- Image Counter -->
    {#if images.length > 1}
        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 -translate-y-3 rounded-full bg-black/50 px-4 py-2 text-sm text-white font-black backdrop-blur-md">
            {index + 1} / {images.length}
        </div>
    {/if}
</div>
