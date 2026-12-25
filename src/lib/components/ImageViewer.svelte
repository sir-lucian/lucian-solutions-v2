<script lang="ts">
	/* eslint-disable svelte/require-each-key */
	/* eslint-disable svelte/prefer-svelte-reactivity */
	/* eslint-disable @typescript-eslint/no-unused-vars */
	import YouTubeEmbed from '#lib/components/YouTubeEmbed.svelte';
	import { MediaType, type Media } from '#lib/index.ts';
	import Lightbox from './Lightbox.svelte';
	import { PUBLIC_FILE_SERVER_URL } from '$app/env/public';
	import { onDestroy } from 'svelte';
	import { type MediaItem } from '#lib/index.ts';
	import { fromAction } from 'svelte/attachments';

	let { media = [], allPostMedia = [] }: {
		media?: Media[] | MediaItem[];
		allPostMedia?: Media[] | MediaItem[];
	} = $props();

	let isLightboxOpen = $state(false);
	let lightboxIndex = $state(0);

	// Map to track loaded state of images
	let loadedImages: Record<string, boolean> = $state({});

	// Map to track whether an image's `src` has been assigned (is visible or forced)
	let visibleImages: Record<string, boolean> = $state({});

	// Cache whether a given original src has a .webp preview available
	let webpAvailable: Record<string, boolean | undefined> = $state({});

	async function checkWebpFor(originalSrc: string) {
		if (webpAvailable[originalSrc] !== undefined) return;

		const webpUrl = `${originalSrc}.webp`;
		try {
			const res = await fetch(webpUrl, { method: 'HEAD' });
			webpAvailable = { ...webpAvailable, [originalSrc]: res.ok };
		} catch (err) {
			webpAvailable = { ...webpAvailable, [originalSrc]: false };
		}
	}

	// Cache whether a given original src has a .webm preview available (for gifs)
	let webmAvailable: Record<string, boolean | undefined> = $state({});

	async function checkWebmFor(originalSrc: string) {
		if (webmAvailable[originalSrc] !== undefined) return;

		const webmUrl = `${originalSrc}.webm`;
		try {
			const res = await fetch(webmUrl, { method: 'HEAD' });
			webmAvailable = { ...webmAvailable, [originalSrc]: res.ok };
		} catch (err) {
			webmAvailable = { ...webmAvailable, [originalSrc]: false };
		}
	}

	let observer: IntersectionObserver | null = null;
	const observed = new Map<Element, string>();

	function ensureObserver() {
		if (observer) return;
		observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const key = observed.get(entry.target);
					if (!key) continue;
					if (entry.isIntersecting) {
						visibleImages = { ...visibleImages, [key]: true };
						// start checking for available previews when the image becomes visible
						// if ext is png, jpg, ort jpeg, check for webp. If ext is gif, check for webm
						if (key.match(/\.(png|jpe?g)$/i)) {
							checkWebpFor(key);
						}
						// Only check for webm if it's a gif, to avoid unnecessary requests for non-gif images
						if (key.match(/\.(gif)$/i)) {
							checkWebmFor(key);
						}
						// stop observing this element
						observer?.unobserve(entry.target);
						observed.delete(entry.target);
					}
				}
			},
			{ root: null, rootMargin: '200px', threshold: 0.05 }
		);
	}

	function observeImage(el: Element | null, key: string, shouldLazy = true) {
		if (!el) {
			// element removed -> clean up any previous mapping for this key
			for (const [elem, k] of observed.entries()) {
				if (k === key) {
					observer?.unobserve(elem);
					observed.delete(elem);
				}
			}
			return;
		}

		if (!shouldLazy) {
			visibleImages = { ...visibleImages, [key]: true };
			// if not lazy, also trigger preview availability checks
			checkWebpFor(key);
			checkWebmFor(key);
			return;
		}

		ensureObserver();
		observed.set(el, key);
		observer?.observe(el);
	}

	// Svelte action to attach lazy/deferred loading to an element
	function deferLoad(node: HTMLElement, params: { key: string; lazy?: boolean }) {
		let key = params.key;
		let lazy = params.lazy ?? true;
		observeImage(node, key, lazy);

		return {
			update(newParams: { key: string; lazy?: boolean }) {
				if (newParams.key !== key) {
					observeImage(null, key);
					key = newParams.key;
					lazy = newParams.lazy ?? true;
					observeImage(node, key, lazy);
				} else if ((newParams.lazy ?? true) !== lazy) {
					// re-register if lazy flag changed
					observeImage(null, key);
					lazy = newParams.lazy ?? true;
					observeImage(node, key, lazy);
				}
			},
			destroy() {
				observeImage(null, key);
			}
		};
	}

	// cleanup observer on component destroy
	onDestroy(() => {
		observer?.disconnect();
		observed.clear();
	});

	function handleImageLoad(src: string) {
		loadedImages = { ...loadedImages, [src]: true };
	}

	// Filter only image media for the lightbox from the complete set if available
	let lightboxImages = $derived(((allPostMedia.length > 0 ? allPostMedia : media).filter(
		(m) => m.type === 'image'
	)) as Media[]);

	function openLightbox(item: Media | MediaItem) {
		const index = lightboxImages.findIndex((img) => img.imgSrc === item.imgSrc);
		if (index !== -1) {
			lightboxIndex = index;
			isLightboxOpen = true;
		}
	}

	function closeLightbox() {
		isLightboxOpen = false;
	}

	let hasYoutube = $derived(media.some((m) => m.type === MediaType.YouTube));

	// Determine if we need the special layout for odd number of items > 1
	// If odd > 1, the last 3 items will share a row (3 columns), others will be in pairs (2 columns)
	// To achieve this with a single grid, we use a 6-column grid:
	// - Normal items span 3 columns (2 per row)
	// - Last 3 items span 2 columns (3 per row)
	let isOddLayout = $derived(media.length > 1 && media.length % 2 !== 0);
</script>

{#if isLightboxOpen}
	<Lightbox images={lightboxImages} startIndex={lightboxIndex} onClose={closeLightbox} />
{/if}

{#if media.length === 1}
	<div class="flex w-full justify-center">
		{#if media[0].type === MediaType.YouTube}
			<YouTubeEmbed width="w-full">
				<iframe
					width="100%"
					height="100%"
					src={media[0].embededUrl}
					referrerpolicy="strict-origin-when-cross-origin"
					title="YouTube Video Player"
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowfullscreen
				></iframe>
			</YouTubeEmbed>
		{:else if media[0].type === MediaType.Image}
				{const src = $derived(`${PUBLIC_FILE_SERVER_URL}${media[0].imgSrc}`)}
				{const assignedSrc = $derived(visibleImages[src] ? src : undefined)}
				{const previewAssignedSrc = $derived(assignedSrc && webpAvailable[src] ? `${src}.webp` : assignedSrc)}
				{const previewVideoSrc = $derived(assignedSrc && webmAvailable[src] ? `${src}.webm` : undefined)}
			<div class="relative w-full overflow-hidden rounded-lg shadow-lg">
				{#if !loadedImages[src]}
					{#if !assignedSrc}
						<!-- Show placeholder only if the image is not yet assigned (not visible) -->
						<div class="absolute inset-0 flex items-center justify-center bg-neutral-800">
							<div class="flex flex-col items-center justify-center gap-1">
								<i class="fa-solid fa-file-circle-xmark"></i>
								<div class="text-xs text-neutral-400 text-center px-3 overflow-protection">Image not found</div>
							</div>
						</div>
					{:else}
						<!-- Show loading spinner if the image is assigned but not yet loaded -->
						<div class="absolute inset-0 flex items-center justify-center bg-neutral-800">
							<div class="flex flex-col items-center justify-center gap-1">
								<span class="loading loading-lg loading-spinner text-primary"></span>
								<div class="text-xs text-neutral-400 px-3 text-center overflow-protection">
									Loading Image{assignedSrc ? `: ${assignedSrc}` : '...'}
								</div>
							</div>
						</div>
					{/if}
				{/if}
				{#if previewVideoSrc}
					<video
						src={previewVideoSrc}
						muted
						playsinline
						autoplay
						loop
						preload="metadata"
						class={`h-auto w-full max-w-full cursor-zoom-in transition duration-300 hover:brightness-90 ${!loadedImages[src] ? 'opacity-0' : 'opacity-100'}`}
						onclick={() => openLightbox(media[0])}
						onloadeddata={() => handleImageLoad(src)}
					>
						<span class="text-xs text-neutral-400 text-center px-3 overflow-protection"><i class="fa-solid fa-circle-exclamation"></i> Your browser does not support the video tag</span>
					</video>
				{:else}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<img
						src={previewAssignedSrc}
						alt={media[0].altText || 'Image'}
						loading={media[0].imgLazyLoad ? 'lazy' : 'eager'}
						decoding="async"
						{@attach fromAction(deferLoad, () => ({ key: src, lazy: media[0].imgLazyLoad !== false }))}
						class={`h-auto w-full max-w-full cursor-zoom-in transition duration-300 hover:brightness-90 ${!loadedImages[src] ? 'opacity-0' : 'opacity-100'}`}
						onclick={() => openLightbox(media[0])}
						onload={() => handleImageLoad(src)}
					/>
				{/if}
			</div>
		{/if}
	</div>
{:else if media.length > 1}
	<div class={`grid grid-cols-1 gap-4 ${isOddLayout ? 'md:grid-cols-6' : 'md:grid-cols-2'}`}>
		
		{#each media as item, index}
			{const isLastThree = $derived(isOddLayout && index >= media.length - 3)}
			<div
				class={`w-full overflow-hidden rounded-lg shadow-lg ${hasYoutube ? 'aspect-video' : 'aspect-square'}
				${isOddLayout ? (isLastThree ? 'md:col-span-2' : 'md:col-span-3') : ''}
				`}
			>
				{#if item.type === MediaType.YouTube}
					<YouTubeEmbed width="w-full h-full">
						<iframe
							width="100%"
							height="100%"
							src={item.embededUrl}
							referrerpolicy="strict-origin-when-cross-origin"
							title="YouTube Video Player"
							frameborder="0"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
							allowfullscreen
							class="h-full w-full"
						></iframe>
					</YouTubeEmbed>
				{:else if item.type === MediaType.Image}
					{const src = $derived(`${PUBLIC_FILE_SERVER_URL}${item.imgSrc}`)}
					{const assignedSrc = $derived(visibleImages[src] ? src : undefined)}
					{const previewAssignedSrc = $derived(assignedSrc && webpAvailable[src] ? `${src}.webp` : assignedSrc)}
					{const previewVideoSrc = $derived(assignedSrc && webmAvailable[src] ? `${src}.webm` : undefined)}
					<div class="relative h-full w-full bg-neutral-800">
						{#if !loadedImages[src]}
							{#if !assignedSrc}
								<!-- Show placeholder only if the image is not yet assigned (not visible) -->
								<div class="absolute inset-0 flex items-center justify-center">
									<div class="flex flex-col items-center justify-center gap-1">
										<i class="fa-solid fa-file-circle-xmark text-2xl text-neutral-400"></i>
										<div class="text-xs text-neutral-400 text-center px-3 overflow-protection">Image not found</div>
									</div>
								</div>
							{:else}
								<!-- Show loading spinner if the image is assigned but not yet loaded -->
								<div class="absolute inset-0 flex items-center justify-center">
									<div class="flex flex-col items-center justify-center gap-1">
										<span class="loading loading-md loading-spinner text-primary"></span>
										<div class="text-xs text-neutral-400 text-center px-3 overflow-protection">
											Loading Image{assignedSrc ? `: ${assignedSrc}` : '...'}
										</div>
									</div>
								</div>
							{/if}
						{/if}
						{#if previewVideoSrc}
							<video
								src={previewVideoSrc}
								muted
								playsinline
								autoplay
								loop
								preload="metadata"
								class={`h-full w-full cursor-zoom-in object-cover transition duration-300 hover:brightness-90 ${!loadedImages[src] ? 'opacity-0' : 'opacity-100'}`}
								onclick={() => openLightbox(item)}
								onloadeddata={() => handleImageLoad(src)}
							>
								<span class="text-xs text-neutral-400 text-center px-3 overflow-protection"><i class="fa-solid fa-circle-exclamation"></i> Your browser does not support the video tag</span>
							</video>
						{:else}
							<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
							<img
								src={previewAssignedSrc}
								alt={item.altText || 'Image'}
								loading={item.imgLazyLoad ? 'lazy' : 'eager'}
								decoding="async"
								{@attach fromAction(deferLoad, () => ({ key: src, lazy: item.imgLazyLoad !== false }))}
								class={`h-full w-full cursor-zoom-in object-cover transition duration-300 hover:brightness-90 ${!loadedImages[src] ? 'opacity-0' : 'opacity-100'}`}
								onclick={() => openLightbox(item)}
								onload={() => handleImageLoad(src)}
							/>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>
{/if}

<style scoped>
	/* Optional: Add custom styles for the image grid or lightbox here */
	img {
		transition: 0.3s ease-in-out;
	}
</style>
