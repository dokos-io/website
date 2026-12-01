<script setup lang="ts">
// For auditors and technical teams (certifications page): the global
// fingerprint of the certified version with its file-by-file manifest folded
// away, and the commands that recompute it on an installation, side by side.

defineProps<{
    block: {
        id?: string;
        title: string;
        description?: string;
        version: string;
        hash: string;
        manifest_label?: string;
        manifest?: string;
        commands_label?: string;
        commands: string;
        commands_note?: string;
        links?: { label: string; to: string }[];
    };
}>()
</script>

<template>
    <section :id="block.id" class="mx-auto flex max-w-[1360px] scroll-mt-20 flex-col gap-12 px-4 py-24 sm:px-8 sm:py-32">
        <Landing2026Heading :title="block.title" :description="block.description" />
        <div class="grid gap-8 lg:grid-cols-2">
            <div class="h26-reveal flex min-w-0 flex-col gap-4 bg-white px-6 py-8 shadow-[0_18px_40px_rgba(43,42,39,0.16)] sm:px-9">
                <span class="font-typed text-sm text-stone-600">{{ block.version }}</span>
                <code class="break-all font-mono text-lg font-bold leading-snug">{{ block.hash }}</code>
                <details v-if="block.manifest" class="group border-t-[1.5px] border-dokos-500/25 pt-4">
                    <summary class="cursor-pointer font-bold hover:underline">{{ block.manifest_label }}</summary>
                    <pre class="mt-4 max-h-96 overflow-auto bg-paper p-4 font-mono text-xs leading-relaxed">{{ block.manifest }}</pre>
                </details>
            </div>
            <div class="h26-reveal flex min-w-0 flex-col gap-4 bg-white px-6 py-8 shadow-[0_18px_40px_rgba(43,42,39,0.16)] sm:px-9">
                <span v-if="block.commands_label" class="font-typed text-sm text-stone-600">{{ block.commands_label }}</span>
                <pre class="overflow-x-auto bg-dokos-900 p-5 font-mono text-sm leading-relaxed text-white">{{ block.commands }}</pre>
                <p v-if="block.commands_note" class="leading-relaxed text-stone-600">{{ block.commands_note }}</p>
            </div>
        </div>
        <div v-if="block.links?.length" class="flex flex-wrap gap-x-8 gap-y-2">
            <NuxtLink v-for="link in block.links" :key="link.label" :to="link.to" target="_blank" class="h26-reveal w-fit py-2 font-bold hover:underline">
                {{ link.label }} →
            </NuxtLink>
        </div>
    </section>
</template>
