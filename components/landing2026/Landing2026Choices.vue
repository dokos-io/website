<script setup lang="ts">
// Side by side choices (IA page: Flow, Dokos AI, MCP), each on a white sheet,
// answering the same questions in the same order so they read across. A note
// under the sheets says they can be combined. An option can show logos (the
// assistants that connect by MCP).

defineProps<{
    block: {
        id?: string;
        title: string;
        description?: string;
        rows: { key: string; label: string }[];
        options: { name: string; tag?: string; values: Record<string, string>; logos?: { name: string; logo: string }[]; link?: { label: string; to: string } }[];
        note?: string;
    };
}>()

const isExternal = (to: string) => /^https?:/.test(to)
</script>

<template>
    <section :id="block.id" class="mx-auto flex max-w-[1360px] scroll-mt-20 flex-col gap-12 px-4 py-24 sm:px-8 sm:py-32">
        <Landing2026Heading :title="block.title" :description="block.description" />
        <div class="grid gap-6" :class="block.options.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'">
            <article
                v-for="option in block.options"
                :key="option.name"
                class="h26-reveal flex flex-col gap-5 bg-white px-6 py-8 shadow-[0_18px_40px_rgba(43,42,39,0.16)] sm:px-8"
            >
                <div class="flex flex-col gap-1">
                    <span v-if="option.tag" class="font-typed text-sm text-accent">{{ option.tag }}</span>
                    <h3 class="text-3xl font-extrabold tracking-[-0.02em]">{{ option.name }}</h3>
                </div>
                <dl class="flex flex-col">
                    <div v-for="row in block.rows" :key="row.key" class="flex flex-col gap-1 border-t border-dokos-500/20 py-3">
                        <dt class="font-typed text-xs text-stone-500">{{ row.label }}</dt>
                        <dd class="leading-relaxed text-stone-700">{{ option.values[row.key] }}</dd>
                    </div>
                </dl>
                <ul v-if="option.logos?.length" class="flex flex-wrap gap-2">
                    <li v-for="item in option.logos" :key="item.name" class="flex items-center gap-1.5 rounded-md border border-dokos-500/15 px-2 py-1 text-sm font-bold">
                        <img :src="item.logo" alt="" class="size-4" loading="lazy">
                        {{ item.name }}
                    </li>
                </ul>
                <NuxtLink
                    v-if="option.link"
                    :to="option.link.to"
                    :target="isExternal(option.link.to) ? '_blank' : undefined"
                    class="mt-auto w-fit py-2 font-bold hover:underline"
                >
                    {{ option.link.label }} →
                </NuxtLink>
            </article>
        </div>
        <p v-if="block.note" class="h26-reveal max-w-3xl text-lg leading-relaxed text-stone-600">{{ block.note }}</p>
    </section>
</template>
