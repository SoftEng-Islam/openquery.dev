// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
	modules: [
		"@nuxt/content",
		"@nuxtjs/i18n",
		"@nuxt/eslint",
		"@nuxt/hints",
		"@nuxt/icon",
		"@nuxt/fonts",
		"@nuxt/image",
		"@nuxtjs/seo",
		"@vueuse/nuxt",
		"@nuxtjs/color-mode",
		"@comark/nuxt",
		"shadcn-nuxt",
		"nuxt-studio",
	],
	devtools: { enabled: true },
	robots: { robotsTxt: false },
	app: {
		pageTransition: { name: "page", mode: "out-in" },
		baseURL: process.env.NUXT_APP_BASE_URL || "/openquery.dev/",
	},
	css: ["~/assets/css/main.css", "katex/dist/katex.min.css"],
	site: {
		url: process.env.NUXT_PUBLIC_SITE_URL || "https://openquery.dev",
		name: "OpenQuery",
		description:
			"Web development insights, tutorials, and thoughts from Islam Ahmed (@SoftEng)",
		defaultLocale: "en",
		trailingSlash: true,
	},
	compatibilityDate: "2024-04-03",
	vite: {
		plugins: [tailwindcss()],
		optimizeDeps: {
			include: [
				"@unhead/schema-org/vue",
				"rehype-katex",
				"remark-math",
			],
		},
	},
	eslint: {
		config: {
			stylistic: false,
		},
	},
	// This configuration tells the module not to reach out to the internet
	fonts: {
		defaults: {
			weights: [400],
			styles: ["normal", "italic"],
			subsets: [
				"cyrillic-ext",
				"cyrillic",
				"greek-ext",
				"greek",
				"vietnamese",
				"latin-ext",
				"latin",
			],
		},
		experimental: {
			processCSSVariables: true,
		},
		families: [
			// Automatically resolved if @fontsource/roboto is in your package.json
			{ name: "Roboto", provider: "npm" },
			// Variable fonts are also supported
			{ name: "Inter Variable", provider: "npm" },
		],
	},
	i18n: {
		locales: [
			{ code: "en", language: "en-US", name: "English", dir: "ltr" },
			{ code: "ar", language: "ar-EG", name: "العربية", dir: "rtl" },
		],
		defaultLocale: "en",
		strategy: "prefix_except_default",
	},
	ogImage: {
		zeroRuntime: true, // Disables dynamic server-side image generation
	},
	components: {
		dirs: [
			// Scan top-level component files (e.g. PageTitle.vue)
			{ path: "~/components", pattern: "*.vue", prefix: "" },
			// Override MDC prose components (e.g. ProseImg.vue)
			{ path: "~/components/prose", pathPrefix: false, prefix: "", global: true, priority: 10 },
			// Scan app-specific components (Navbar, Footer, etc.)
			{ path: "~/components/app", prefix: "App" },
			// shadcn-nuxt handles ~/components/ui via its own registration;
			// excluding it here prevents the NUXT_B3011 duplicate warnings.
		],
	},
	shadcn: {
		/**
		 * Prefix for all the imported component.
		 * @default "Ui"
		 */
		prefix: "",
		/**
		 * Directory that the component lives in.
		 * Will respect the Nuxt aliases.
		 * @link https://nuxt.com/docs/api/nuxt-config#alias
		 * @default "@/components/ui"
		 */
		componentDir: "@/components/ui",
	},
	content: {
		build: {
			markdown: {
				remarkPlugins: { "remark-math": {} },
				rehypePlugins: { "rehype-katex": {} },
			},
		},
	},
	hooks: {
		"vite:extendConfig"(config) {
			const include = config.optimizeDeps?.include;
			if (include) {
				config.optimizeDeps!.include = include.filter(
					(d) => !d.startsWith("@nuxtjs/mdc >"),
				);
			}
		},
	},
});
