<script lang="ts">
	import { onMount } from 'svelte';
	import ButtonGlass from '#lib/components/buttons/ButtonGlass.svelte';
	import MenuItems from '#lib/assets/menu-items/menu-items.json';
	import PortfolioItems from '#lib/assets/portfolio-items/portfolio-items.json';
	import Footer from '#lib/components/Footer.svelte';
	import SocialButtons from '#lib/components/SocialButtons.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import ContainerGlassBlack from '#lib/components/containers/ContainerGlassBlack.svelte';
	import Container from '#lib/components/Container.svelte';
	import PublicPortfolio from '#lib/components/PublicPortfolio.svelte';
	import { isTheSamePath, type HtmlParagraph, type Media, type PortfolioItem, type MenuItem } from '#lib/index.ts';
	import { page } from '$app/state';
	import { pageLoading } from '#lib/stores/pageLoading.ts';

	const menuItems: MenuItem[] =
		MenuItems.menus.map((item) => ({
			...item,
			href: item.path === '/' ? '/' : `/${item.path}`
		}));

	const pagePortfolioItems: PortfolioItem[] = PortfolioItems.items as unknown as PortfolioItem[];

	let isHovering: boolean = false;
	let showEmail: boolean = false;

	const logoPath: string = '/assets/ls-logo.png';

	let fontsLoaded = false;

	onMount(async () => {
		try {
			await document.fonts.ready;
			await Promise.all([
				document.fonts.load('1rem Roboto'),
				document.fonts.load('1rem "Meow Script"')
			]);
		} catch (e) {
			console.error('Font loading failed', e);
		} finally {
			fontsLoaded = true;
		}
	});

	const email = 'karnk' + '@' + 'lucian.solutions';
	$: if (isHovering) {
		// Placeholder
	}
</script>

<SEO title="" description="Plan the work, work the plan" />

<section id="video-background">
	<video autoplay muted loop playsinline class="h-full w-full object-cover">
		<source src="/assets/ls-video-bg.mp4" type="video/mp4" />
	</video>
	<div class="absolute top-0 left-0 h-full w-full bg-black/50"></div>
</section>

<section
	id="home"
	on:mouseenter={() => (isHovering = true)}
	on:mouseleave={() => (isHovering = false)}
	aria-label="Scroll Down Indicator"
>
	<section id="top">
		<div
			class="flex w-full cursor-default items-center justify-center gap-2 text-white select-none"
		>
			<img
				src={logoPath}
				alt="Lucian Solutions Logo"
				class=" h-8 w-8 -translate-y-0.5"
				loading="lazy"
			/>
			<h1 class="font-bold tracking-widest uppercase">Lucian Solutions</h1>
		</div>
	</section>
	<section id="middle">
		<section class="content-section">
			<Container>
				<ContainerGlassBlack>
					<div
						class="relative my-2 flex flex-col items-center justify-center gap-4 px-3 py-6 text-center transition-opacity duration-1000 md:my-8 md:gap-6 md:py-12"
					>
						<div
							class={`relative my-2 w-full md:my-4 ${fontsLoaded ? 'opacity-100' : 'opacity-0'}`}
							id="home-title-container"
						>
							<h1
								class="text-center text-6xl leading-[0.7] font-black tracking-tighter text-nowrap text-white uppercase opacity-100 select-none md:text-8xl"
								id="home-title"
							>
								Lucian
							</h1>
							<div
								class="absolute top-0 left-0 flex h-full w-full -translate-x-1 -rotate-1 flex-col items-center justify-center select-none"
							>
								<p id="home-title-cursive" class="font-cursive text-5xl text-nowrap md:text-7xl">
									Lucian Solutions
								</p>
							</div>
						</div>
						<div class="flex flex-col gap-2">
							<h2 class="subtitle text-center">Karn Lucian Kamolnavin</h2>
							<p class="text-center font-bold uppercase">Developer ⨉ Illustrator</p>
						</div>

						<div class="flex w-full justify-center">
							<SocialButtons />
						</div>

						<div class="flex w-full flex-wrap justify-center gap-4">
							{#each menuItems.filter((item) => item.title !== 'Home') as item (item.path)}
								<ButtonGlass
									class="md:text-md gap-2 px-4 py-2 text-xs font-bold text-white uppercase shadow-2xl md:px-8 md:py-4"
									href={item.path}
									onclick={() => {
										// check if path changes, if it does, start loading
										if (!isTheSamePath(page.url.pathname, item.path)) {
											pageLoading.start();
										}
									}}
								>
									<i class={`${item.icon} icon-fix`}></i>{item.title}
								</ButtonGlass>
							{/each}
							<ButtonGlass
								class="md:text-md gap-2 px-4 py-2 text-xs font-bold text-white uppercase shadow-2xl md:px-8 md:py-4"
								title="วงแหวนเว็บ"
								openNewWindow={true}
								href="https://webring.wonderful.software#lucian.solutions"
							>
								<i>
									<img
										src="/assets/ls-webring.svg"
										alt="วงแหวนเว็บ"
										class="h-4 w-4"
										loading="lazy"
									/>
								</i>Webring<i
									class="fa-solid fa-arrow-up-right-from-square ms-2"
									aria-hidden="true"
								></i>
							</ButtonGlass>
							<ButtonGlass
								class="md:text-md gap-2 px-4 py-2 text-xs font-bold text-white uppercase shadow-2xl md:px-8 md:py-4"
								title="VGen"
								openNewWindow={true}
								href="https://vgen.co/sirlucian"
							>
								<img src="/assets/vgen-link.svg" alt="" aria-hidden="true" class="h-4 w-4" />
								VGen<i
									class="fa-solid fa-arrow-up-right-from-square ms-2"
									aria-hidden="true"
								></i>
							</ButtonGlass>
						</div>
					</div>
				</ContainerGlassBlack>
			</Container>
		</section>
	</section>
	<section id="bottom">
		<div class="pointer-events-none text-center opacity-0 select-none">
			<span class="italic">Plan the work, work the plan</span>
		</div>
	</section>
</section>

<div class="relative" id="content">
	<section id="about" class="content-section">
		<Container id="about-me-section">
			<ContainerGlassBlack class="p-6 md:p-8">
				<div
					class="flex w-full flex-row flex-wrap items-center justify-center gap-6 py-2 md:py-8 lg:flex-nowrap"
				>
					<div class="shrink-0 relative">
						<img
							src="/assets/ls-avatar2.png"
							alt="Karn Lucian Kamolnavin"
							class="rounded-full shadow-lg h-64 w-64 md:h-80 md:w-80 object-cover transition-transform duration-300 hover:scale-105"
							loading="lazy"
						/>
						<img
							src="/assets/ls-lucian-hey.png"
							alt="Lucian"
							class="absolute bottom-0 right-0 h-24 w-24 md:h-32 md:w-32 shadow-lg object-cover transition-transform duration-300 hover:scale-110"
							loading="lazy"
						/>
					</div>
					<div class="flex grow flex-col justify-center gap-4">
						<h2 class="text-3xl font-bold text-primary uppercase">
							<i class="fa-solid fa-user" aria-hidden="true"></i> About Me
						</h2>
						<p class="text-lg leading-relaxed">
							Greetings! I'm <strong class="text-primary">Karn Lucian Kamolnavin</strong>, also
							known as <strong class="text-primary">Lucian</strong> in the developer
							<i class="fa-solid fa-code" aria-hidden="true"></i>
							and art <i class="fa-solid fa-palette" aria-hidden="true"></i> community.
						</p>
						<p>
							I'm working full time as a lead developer at an undisclosed state-owned
							enterprise.
						</p>
						<div class="flex w-full flex-wrap md:flex-nowrap items-center gap-2">
							<ButtonGlass
								class="h-12 w-full md:max-w-48 min-w-0 shrink-0 gap-2 px-0"
								onclick={() => (showEmail = !showEmail)}
							>
								{#if showEmail}
									<i class="fa-solid fa-eye-slash"></i>Hide
								{:else}
									<i class="fa-solid fa-envelope"></i>Show Email
								{/if}
							</ButtonGlass>

							{#if showEmail}
								<div class="flex w-full md:w-auto md:grow overflow-hidden">
									<ContainerGlassBlack
										id="me"
										aria-label="Email Address"
										class="flex h-12 w-full flex-col items-center justify-center rounded-md px-3 font-mono text-sm font-bold tracking-wider overflow-hidden text-ellipsis whitespace-nowrap"
									>
										<div class="flex h-full w-full items-center justify-center select-all overflow-hidden text-ellipsis whitespace-nowrap">
											{email}
										</div>
									</ContainerGlassBlack>
								</div>
							{/if}
						</div>
					</div>
				</div>
			</ContainerGlassBlack>
		</Container>
	</section>

	<section class="content-section">
		<Container>
			<h2 class="text-3xl font-bold text-primary uppercase">
				<i class="fa-solid fa-briefcase"></i> Public Portfolio
			</h2>

			<div class="flex flex-col gap-4 md:gap-8">
				{#each pagePortfolioItems as item, index (item.id)}
					<ContainerGlassBlack class="p-6 md:p-8">
						<PublicPortfolio
							title={item.title}
							htmlParagraphs={item.htmlParagraphs as unknown as HtmlParagraph[]}
							media={item.media as unknown as Media[] | undefined}
							reverse={index % 2 !== 0}
						/>
					</ContainerGlassBlack>

					{#if index < pagePortfolioItems.length - 1}
						<div class="divider-base-content divider my-0 lg:hidden">◆◆◆</div>
					{/if}
				{/each}
			</div>
		</Container>
	</section>

	<section id="footer">
		<Footer />
	</section>
</div>



<style scoped>
	section#video-background {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100vh;
		overflow: hidden;
		z-index: 0;
	}

	section#home {
		display: flex;
		position: relative;
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
		min-height: 100vh;
		z-index: 1;
	}

	section#about {
		display: flex;
		position: relative;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		scroll-margin-top: 80px; /* adjust to match navbar height */
	}

	section#top,
	section#middle,
	section#bottom,
	section#footer {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		justify-content: center;
		width: 100%;
		padding: 1rem;
	}

	section.content-section {
		padding: 1.5rem 0;
	}

	@media (min-width: 48rem) {
		section#about {
			min-height: 100vh;
		}

		section.content-section {
			padding: 3rem 0;
		}
	}

	.title {
		font-weight: bold;
	}

	.subtitle {
		font-size: 1.5rem;
		font-weight: var(--font-weight-light);
		color: var(--color-primary);
	}

	#home-title-cursive {
		clip-path: inset(0 100% 0 0);
		text-shadow: 1px 2px 1px rgba(0, 0, 0, 0.8);
		animation: typing 5s linear infinite;
	}

	@keyframes typing {
		0% {
			clip-path: inset(0 100% 0 0);
			animation-timing-function: ease-in-out;
		}
		10% {
			clip-path: inset(0 0 0 0);
			animation-timing-function: linear;
		}
		50% {
			clip-path: inset(0 0 0 0);
			animation-timing-function: ease-in-out;
		}
		60% {
			clip-path: inset(0 0 0 100%);
			animation-timing-function: linear;
		}
		70% {
			clip-path: inset(0 0 0 100%);
		}
		100% {
			clip-path: inset(0 0 0 100%);
		}
	}
	#content {
		padding-top: 1rem; /* match navbar height */
	}
</style>
