<script setup lang="ts">
// The steps of a mission, beside the hero text (ingénierie page): a vertical
// line with one node per step. A coral dot runs down the line again and again,
// and each node lights up as it passes, so the visitor sees a path with an end.
// Reduced motion shows the line still, every node lit.

const props = defineProps<{
    block: { label?: string; steps: string[] };
}>()

// One full run of the dot, in seconds; each node lights up at its share of it.
const RUN = 7
const at = (i: number) => ({ '--d': `${(i / Math.max(props.block.steps.length - 1, 1)) * RUN * 0.8}s` })
</script>

<template>
    <figure class="flex flex-col gap-5 rounded-xl border-[1.5px] border-white/25 px-6 py-7 sm:px-8">
        <figcaption v-if="block.label" class="font-typed text-sm text-dokos-100">{{ block.label }}</figcaption>
        <ol class="tl relative flex flex-col gap-4" :style="{ '--run': `${RUN}s` }">
            <span class="absolute top-2 bottom-2 left-[7px] w-[1.5px] bg-white/25" aria-hidden="true" />
            <span class="tl-dot absolute left-[3px] size-[10px] rounded-full bg-accent" aria-hidden="true" />
            <li v-for="(step, i) in block.steps" :key="step" class="tl-step relative flex items-center gap-4" :style="at(i)">
                <span class="tl-node relative size-4 shrink-0 rounded-full border-[1.5px] border-white/60 bg-dokos-900" aria-hidden="true" />
                <span class="text-lg font-bold">{{ step }}</span>
            </li>
        </ol>
    </figure>
</template>

<style scoped>
.tl-dot { top: 0.5rem; opacity: 0; animation: tl-run var(--run) ease-in-out infinite; }
@keyframes tl-run {
    0% { top: 0.5rem; opacity: 0; }
    6% { opacity: 1; }
    80% { top: calc(100% - 0.75rem); opacity: 1; }
    90%, 100% { top: calc(100% - 0.75rem); opacity: 0; }
}
.tl-node { animation: tl-light var(--run) linear infinite; animation-delay: var(--d); }
@keyframes tl-light {
    0%, 2% { background: var(--color-accent); border-color: var(--color-accent); }
    25%, 100% { background: var(--color-dokos-900); border-color: rgb(255 255 255 / 0.6); }
}
@media (prefers-reduced-motion: reduce) {
    .tl-dot { display: none; }
    .tl-node { animation: none; background: var(--color-accent); border-color: var(--color-accent); }
}
</style>
