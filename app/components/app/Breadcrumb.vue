<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, type RouteLocationRaw } from 'vue-router'

const route = useRoute()

interface BreadcrumbItem {
	label: string
	to?: RouteLocationRaw
	active: boolean
}

const { data: blogMeta } = await useAsyncData('breadcrumb-blog-meta', async () => {
	const pages = await queryCollection('content')
		.select('path', 'category')
		.where('path', 'LIKE', '/blog/%')
		.all()

	const folderCategories: Record<string, string> = {}
	const existingPaths: string[] = []

	for (const page of pages as Array<{ path?: string; category?: unknown }>) {
		if (!page.path) continue
		existingPaths.push(page.path)

		const segments = page.path.split('/').filter(Boolean)
		if (segments.length >= 2 && segments[0] === 'blog') {
			const folder = segments[1]
			if (folder && !folderCategories[folder]) {
				const categories = normalizeCategories(page.category)
				if (categories.length > 0 && categories[0]) {
					folderCategories[folder] = categories[0]
				}
			}
		}
	}

	return { folderCategories, existingPaths }
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
	const path = route.path
	const segments = path.split('/').filter(Boolean)

	const items: BreadcrumbItem[] = [
		{
			label: 'Home',
			to: '/',
			active: path === '/' && !route.query.category,
		},
	]

	if (segments.length === 0) {
		return items
	}

	// Valid root routes that have pages
	const validRoutes = new Set(['about', 'profiles', 'sections', 'categories'])
	const blogIndex = segments.indexOf('blog')
	const folderCategories = blogMeta.value?.folderCategories ?? {}
	const existingPaths = new Set(blogMeta.value?.existingPaths ?? [])

	// Build breadcrumb trail
	let currentPath = ''
	segments.forEach((segment, index) => {
		currentPath += `/${segment}`

		// Skip if it's a parameter (starts with [)
		if (segment.startsWith('[')) {
			return
		}

		const isLast = index === segments.length - 1
		const active = isLast && !route.query.category

		// Format label from segment
		let label = segment
			.split('-')
			.map(word => word.charAt(0).toUpperCase() + word.slice(1))
			.join(' ')

		// Special cases
		if (segment === 'posts') {
			label = 'Blog'
		}

		// Link blog category segment (e.g. /blog/math/... -> /blog?category=Mathematics)
		const isBlogCategorySegment = blogIndex !== -1 && index === blogIndex + 1 && !isLast
		if (isBlogCategorySegment) {
			const blogPath = `/${segments.slice(0, blogIndex + 1).join('/')}`
			const category = folderCategories[segment] || label
			items.push({
				label: category,
				to: { path: blogPath, query: { category } },
				active,
			})
			return
		}

		const hasValidPath =
			validRoutes.has(segment)
			|| isLast
			|| segment === 'blog'
			|| existingPaths.has(currentPath)

		items.push({
			label,
			to: hasValidPath ? currentPath : undefined,
			active,
		})
	})

	if (route.query.category) {
		items.push({
			label: String(route.query.category),
			to: undefined,
			active: true,
		})
	}

	return items
})

// Show breadcrumb only if we're not on the home page
const showBreadcrumb = computed(() => route.path !== '/')
</script>

<template>
	<div v-if="showBreadcrumb" class="mb-4">
		<nav class="flex items-center gap-2 text-sm" aria-label="Breadcrumb">
			<div
				v-for="(item, index) in breadcrumbs"
				:key="`${item.label}-${index}`"
				class="flex items-center gap-2"
			>
				<NuxtLink
					v-if="item.to && !item.active"
					:to="item.to"
					class="text-zinc-400 hover:text-emerald-400 transition-colors duration-200"
				>
					{{ item.label }}
				</NuxtLink>
				<span
					v-else
					:class="[
						'transition-colors duration-200',
						item.active ? 'text-zinc-300 font-medium' : 'text-zinc-500'
					]"
				>
					{{ item.label }}
				</span>

				<span
					v-if="index < breadcrumbs.length - 1"
					class="text-zinc-700"
				>
					/
				</span>
			</div>
		</nav>
	</div>
</template>
