<script setup lang="ts">
// Ecosystem hero visual: one base in the middle (the records every app shares)
// and the apps around it, each tied to the base by a line along which a dot
// travels towards the centre. One app can be highlighted in coral (the AI
// assistant); an app with `to` links to its page. Reduced motion keeps the
// lines still.

const props = defineProps<{
    hub: {
        title: string;
        records: string[];
        apps: { name: string; highlight?: boolean; to?: string }[];
    };
}>()

// Apps on a circle, starting at the top, as percentages of the square.
const NuxtLink = resolveComponent('NuxtLink')
const RADIUS = 41
const points = computed(() => props.hub.apps.map((app, i) => {
    const angle = (i / props.hub.apps.length) * 2 * Math.PI - Math.PI / 2
    return { ...app, x: 50 + RADIUS * Math.cos(angle), y: 50 + RADIUS * Math.sin(angle), delay: `${(i * 0.45) % 3}s` }
}))
</script>

<template>
    <div class="relative mx-auto aspect-square w-full max-w-[460px]">
        <svg viewBox="0 0 100 100" class="absolute inset-0 size-full" aria-hidden="true">
            <g v-for="point in points" :key="point.name">
                <line x1="50" y1="50" :x2="point.x" :y2="point.y" :stroke="point.highlight ? 'var(--color-accent)' : 'rgba(255,255,255,0.28)'" stroke-width="0.35" />
                <circle r="0.9" :fill="point.highlight ? 'var(--color-accent)' : 'white'" class="hub-dot" :style="{ '--x': `${point.x - 50}px`, '--y': `${point.y - 50}px`, animationDelay: point.delay }" cx="50" cy="50" />
            </g>
        </svg>

        <!-- The base, in the middle. -->
        <div class="absolute top-1/2 left-1/2 flex w-[44%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-xl bg-paper px-3 py-4 text-center text-dokos-500 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
            <b class="text-[clamp(0.95rem,1.6vw,1.25rem)] font-extrabold uppercase leading-none tracking-[-0.02em]">{{ hub.title }}<span class="text-accent">.</span></b>
            <span class="font-typed text-[clamp(0.65rem,1vw,0.8rem)] leading-snug text-stone-600">{{ hub.records.join(' · ') }}</span>
        </div>

        <!-- The apps, around it. -->
        <component
            :is="point.to ? NuxtLink : 'span'"
            v-for="point in points"
            :key="point.name"
            :to="point.to"
            class="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg px-3 py-1.5 text-[clamp(0.75rem,1.2vw,0.95rem)] font-bold transition-colors"
            :class="point.highlight ? 'bg-accent text-dokos-900 hover:bg-white' : 'border-[1.5px] border-white/40 bg-dokos-900 text-white hover:border-white hover:bg-dokos-800'"
            :style="{ left: `${point.x}%`, top: `${point.y}%` }"
        >
            {{ point.name }}
        </component>
    </div>
</template>

<style scoped>
/* Each dot travels from its app to the base, then starts again. */
.hub-dot {
    animation: hub-travel 3s ease-in infinite both;
}
@keyframes hub-travel {
    from { transform: translate(var(--x), var(--y)); opacity: 0; }
    15% { opacity: 1; }
    85% { opacity: 1; }
    to { transform: translate(0, 0); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
    .hub-dot { animation: none; opacity: 0; }
}
</style>
