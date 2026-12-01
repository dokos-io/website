<script setup lang="ts">
// 2026 design. The French page is a content-driven landing (content/fr/certifications.yml);
// the English one is still Markdown (content/en/certifications.md), shown like the legal pages.
definePageMeta({ design2026: true, colorMode: 'light' })

const { locale, t } = useI18n({ useScope: 'local' })

const { data: page } = await useAsyncData<any>(`certifications-${locale.value}`, () =>
    queryCollection('pages').path(`/${locale.value}/certifications`).first()
)

if (!page.value) {
    throw createError({
        statusCode: 404,
        statusMessage: 'Page not found',
        fatal: true,
    })
}

useSeoMeta({
    title: page.value.title,
    ogTitle: page.value.title,
    description: page.value.description,
    ogDescription: page.value.description,
})

defineOgImage('OgImageSaas' as any, {
    title: page.value.title,
    description: page.value.description,
})
</script>

<template>
    <Landing2026Page v-if="page.hero" :page="page" />
    <div v-else class="h26 overflow-x-clip bg-paper text-dokos-500">
        <Landing2026Header :title="page.title" :description="page.description" />
        <div class="mx-auto grid max-w-[1360px] gap-12 px-4 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <article class="h26-prose min-w-0 max-w-3xl">
                <ContentRenderer v-if="page.body" :value="page" />
            </article>
            <aside v-if="page.body?.toc?.links?.length" class="h26-prose hidden lg:block">
                <UContentToc :title="t('toc')" :links="page.body.toc.links" class="sticky top-24" />
            </aside>
        </div>
    </div>
</template>

<i18n lang="yaml">
en:
    toc: "Table of Contents"
fr:
    toc: "Table des Matières"
</i18n>
