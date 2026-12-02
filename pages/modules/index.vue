<script setup lang="ts">
import { AI_THEME_SLUG, THEMES } from '~/utils/themes'
import { canonicalPath } from '#shared/canonical-path.mjs'

// 2026 design: cream header and footer, light only.
definePageMeta({ design2026: true, colorMode: 'light' })

const { t, locale } = useI18n({ useScope: 'local' })
const localePath = useLocalePath()

const { Modules, fetchList } = useModules()
await fetchList()

// The page's texts come from content/<locale>/modules.yml
// when it exists (FR today); the local i18n block is the fallback.
const { data: page } = await useAsyncData<any>(`ecosystem-${locale.value}`, () =>
  queryCollection('pages').path(`/${locale.value}/modules`).first(),
)

const title = page.value?.title || t('hero_title')
const description = page.value?.description || t('hero_description')
useSeoMeta({
  titleTemplate: '%s · Dokos',
  title,
  description,
  ogDescription: description,
  ogTitle: `${title} · Dokos`,
})
defineOgImage('OgImageSaas' as any, { title, description })

const { data: themeDocs } = await useAsyncData(`ecosystem-themes-${locale.value}`, () =>
  Promise.all(THEMES.map(theme =>
    queryCollection('pages').path(`/${locale.value}/ecosysteme/${theme.slug}`).first(),
  )),
)

const lang = (locale.value === 'en' ? 'en' : 'fr') as 'fr' | 'en'
const themes = computed(() => THEMES.map((theme, i) => ({
  ...theme,
  title: theme.label[lang],
  description: page.value?.domains?.texts?.[theme.slug] || (themeDocs.value?.[i] as any)?.description,
  to: localePath(`/ecosysteme/${theme.slug}`),
})))

// Three groups, none adding to the subscription: the business modules Dokos
// installs, what the marketplace adds, and what is coming (`status: soon` in
// the app's YAML), each in alphabetical order. The base (Dokos, Dodock) and
// the integrations settings are not business modules: the stack drawing and
// the menus carry them.
const LEFT_OUT = ['dokos', 'dodock', 'integrations']
const slugOf = (m: any) => m.path.split('/').pop()
const groups = computed(() => {
  const all = ([...(Modules.value ?? [])] as any[])
    .filter(m => !LEFT_OUT.includes(slugOf(m)))
    .sort((a, b) => a.title.localeCompare(b.title))
  const labels = page.value?.apps?.groups ?? {}
  return [
    { key: 'included', label: labels.included || t('group_included'), items: all.filter(m => m.status !== 'soon' && m.application === 'Dokos') },
    { key: 'marketplace', label: labels.marketplace || t('group_marketplace'), items: all.filter(m => m.status !== 'soon' && m.application !== 'Dokos') },
    { key: 'soon', label: labels.soon || t('group_soon'), items: all.filter(m => m.status === 'soon') },
  ].filter(group => group.items.length)
})

// The publisher line replaces the "Frappe" prefix some titles carry.
const publisherLabel = (m: any) => ({ dokos: 'Dokos SAS', frappe: 'Frappe' } as Record<string, string>)[m.publisher] ?? ''
const shortTitle = (m: any) => m.title.replace(/^Frappe /, '')
// The function in French, beside product names that do not say it.
const functionOf = (m: any): string | undefined => page.value?.apps?.functions?.[slugOf(m)]
</script>

<template>
  <div class="h26 overflow-x-clip bg-paper text-dokos-500">
    <Landing2026Hero
      :headline="page?.hero?.headline"
      :title="page?.hero?.title || t('hero_title')"
      :description="page?.hero?.description || t('hero_description')"
      :links="page?.hero?.links"
    >
      <template v-if="page?.hero?.hub" #visual>
        <Landing2026Hub :hub="page.hero.hub" />
      </template>
    </Landing2026Hero>

    <!-- The visitor's way in: business areas, as a ruled list; the AI area spans the last row, on a coral rule like Dokos AI in the hero drawing. -->
    <section class="mx-auto flex max-w-[1360px] flex-col gap-12 px-4 py-24 sm:px-8 sm:py-32">
      <Landing2026Heading :title="page?.domains?.title || t('themes_title')" :description="page?.domains?.description || t('themes_description')" />
      <ul class="h26-reveal grid gap-x-10 lg:grid-cols-3">
        <li
          v-for="(theme, i) in themes"
          :key="theme.slug"
          :class="[
            theme.slug === AI_THEME_SLUG ? 'border-t-[3px] border-accent' : 'border-t-[1.5px] border-dokos-500',
            { 'lg:col-span-3': i === themes.length - 1 && themes.length % 3 === 1 },
          ]"
        >
          <NuxtLink :to="theme.to" class="group grid grid-cols-[2.5rem_1fr] gap-x-4 py-6">
            <span class="font-typed text-lg text-accent">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="flex flex-col gap-2">
              <b class="text-2xl font-extrabold tracking-[-0.02em] group-hover:underline">{{ theme.title }} →</b>
              <span class="max-w-3xl text-lg leading-relaxed text-stone-600">{{ theme.description }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <!-- Every app, in three white sheets: installed with Dokos, from the marketplace, coming soon.
         Name and function only; the description is on the app's page. -->
    <section class="mx-auto flex max-w-[1360px] flex-col gap-12 px-4 pb-24 sm:px-8 sm:pb-32">
      <Landing2026Heading :title="page?.apps?.title || t('all_modules_title')" :description="page?.apps?.description || t('all_modules_description')" />
      <div
        v-for="group in groups"
        :key="group.key"
        class="h26-reveal flex flex-col gap-4 bg-white px-6 py-8 shadow-[0_18px_40px_rgba(43,42,39,0.16)] sm:px-10"
        :class="{ 'opacity-80': group.key === 'soon' }"
      >
        <p class="font-typed text-lg">{{ group.label }} <span class="text-accent">· {{ group.items.length }}</span></p>
        <ul class="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="module in group.items" :key="module.path" class="border-t border-dokos-500/20">
            <NuxtLink :to="canonicalPath(module.path)" :title="module.description" class="group flex items-center gap-3 py-3.5">
              <img v-if="module.logo" :src="module.logo.light" alt="" class="size-7 shrink-0 rounded-sm" loading="lazy">
              <UIcon v-else :name="module.icon || 'i-heroicons-cube'" class="size-7 shrink-0" />
              <span class="flex min-w-0 flex-col">
                <span class="text-lg leading-tight">
                  <b class="font-extrabold group-hover:underline">{{ shortTitle(module) }}</b><span v-if="functionOf(module)" class="text-stone-600">, {{ functionOf(module) }}</span>
                </span>
                <span v-if="group.key !== 'included' && publisherLabel(module)" class="font-typed text-xs text-stone-500">{{ publisherLabel(module) }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div class="h26-reveal flex flex-col gap-3">
        <NuxtLink v-if="page?.apps?.link" :to="page.apps.link.to" class="w-fit py-2 font-bold hover:underline">{{ page.apps.link.label }} →</NuxtLink>
        <p v-if="page?.apps?.note" class="max-w-3xl text-stone-600">
          {{ page.apps.note.text }}
          <NuxtLink v-if="page.apps.note.to" :to="page.apps.note.to" class="font-bold text-dokos-500 hover:underline">{{ page.apps.note.label }} →</NuxtLink>
        </p>
      </div>
    </section>

    <!-- Who is what: the OSXP 2026 building, without Orange. -->
    <Osxp2026Stack v-if="page?.stack" :block="page.stack" />

    <Landing2026Cta v-if="page?.cta" :title="page.cta.title" :description="page.cta.description" :links="page.cta.links" />
  </div>
</template>

<i18n lang="yaml">
en:
  hero_title: The Dokos ecosystem
  hero_description: One database, and the apps that plug into it.
  themes_title: By business area
  themes_description: Each area groups the apps that share the same documents.
  all_modules_title: All applications
  all_modules_description: All free. Dokos installs its own modules; the others come from the Dokos Cloud marketplace or your own server.
  group_included: Installed with Dokos
  group_marketplace: From the marketplace
  group_soon: Coming soon
fr:
  hero_title: L'écosystème Dokos
  hero_description: Une seule base de données, et les applications qui s'y branchent.
  themes_title: Par domaine métier
  themes_description: Chaque domaine regroupe les applications qui partagent les mêmes documents.
  all_modules_title: Toutes les applications
  all_modules_description: Toutes sont gratuites. Les modules de Dokos sont installés d'office, les autres s'ajoutent depuis la marketplace de Dokos Cloud ou sur votre propre serveur.
  group_included: Installé avec Dokos
  group_marketplace: À ajouter depuis la marketplace
  group_soon: Bientôt disponible
</i18n>
