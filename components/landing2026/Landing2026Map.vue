<script setup lang="ts">
// Where the data lives (hébergement page), beside the hero text: Europe drawn
// in dots, with France and Germany lit in coral and a slow glow over each, so
// the visitor sees at once that the bases stay in those two countries. Built
// from the world-atlas 1:50m borders (equirectangular, longitudes scaled by
// cos 47°): one character per dot, `.` sea, `o` land, `f` France, `d` Germany.
// Reduced motion keeps the lit dots and drops the glow.

defineProps<{
    block: { label?: string; places: { code: 'f' | 'd'; name: string; text?: string; side?: 'left' | 'right' }[] };
}>()

const ROWS = [
    '.............................ooooo..ooooooooooo.........oooooooooooo.',
    '............o..............oooooo...ooooooooo.........o.oooooooooooo.',
    '.......o..oo.................oo......oooooooo.............oooooooooo.',
    '.........ooo.........................oooooooo...o........ooooooooooo.',
    '......o..oooooo...................o...ooooooo..o.....ooo..oooooooooo.',
    '.........oooooo.................ooo...ooooooo.......oooooooooooooooo.',
    '........o.oooo.................ooooo...ooooo........oooooooooooooooo.',
    '.........ooo...................oooo...oooo..........oooooooooooooooo.',
    '...........oooo................ooo..ooooo...........oooooooooooooooo.',
    '.....ooo..oooooo................oooo.o..............oooooooooooooooo.',
    '....ooooo....ooo................dd.oo..........o..oooooooooooooooooo.',
    '....ooooo....ooooo..............ddd...dd....oooooooooooooooooooooooo.',
    '..oooooo.....ooooo...............ddddddddooooooooooooooooooooooooooo.',
    '..oooooo.....ooooo............d.dddddddddooooooooooooooooooooooooooo.',
    '...ooooo...oooooooo........ooodddddddddddooooooooooooooooooooooooooo.',
    '...ooooo....ooooooooo.....ooooddddddddddddoooooooooooooooooooooooooo.',
    '..oooooo...oooooooooo....oooooddddddddddddoooooooooooooooooooooooooo.',
    '..ooo.....oooooooooo.....oooddddddddddddddoooooooooooooooooooooooooo.',
    '..............ooooo......oooddddddddddddddoooooooooooooooooooooooooo.',
    '...........ooooooooo.foooooodddddddddddddooooooooooooooooooooooooooo.',
    '..........ooo........fffooooddddddddddddoooooooooooooooooooooooooooo.',
    '.........o...........ffffoooddddddddddoooooooooooooooooooooooooooooo.',
    '...................ffffffffoodddddddddoooooooooooooooooooooooooooooo.',
    '................fffffffffffffddddddddddooooooooooooooooooooooooooooo.',
    '................fffffffffffffffdddddddddoooooooooooooooooooooooooooo.',
    '...........ffffffffffffffffffffdddddddddoooooooooooooooooooooooooooo.',
    '...........ffffffffffffffffffffddddddddooooooooooooooooooooooooooooo.',
    '..............ffffffffffffffffoooddddooooooooooooooooooooooooooooooo.',
    '...............ffffffffffffffooooooooooooooooooooooooooooooooooooooo.',
    '...............ffffffffffffffooooooooooooooooooooooooooooooooooooooo.',
    '................fffffffffffffooooooooooooooooooooooooooooooooooooooo.',
    '................fffffffffffffoooooooooooooooooooooooooooooooooooooo..',
    '................ffffffffffffffoooooooo..oooooooooooooooooooooooooo...',
    '................fffffffffffffooooooooo..o.oooooooooooooooooooooooo...',
    '................fffffffffffffooooooooo....ooooooooooooooooooooooo....',
    '................ffffffffffffffoo..oooo.....ooooooooooooooooooooo.....',
    '................ffffffffffffff.....oooo.....oooooooooooooooooooo.....',
    '.....ooooooooo.fffffffff..fff......ooooo......oooooooooooooooooo.....',
    '...ooooooooooooooffffff..........f..ooooo....o.oooooooooooooooo......',
    '....oooooooooooooooooff.........ff..ooooo.......ooooooooooooooo......',
    '....ooooooooooooooooooo.........ff...ooooo.......oooooooooooooo......',
    '....ooooooooooooooooooo...............oooooo......oooooooooooooo.....',
    '....ooooooooooooooooo...................ooooo.....ooooooooooooooo....',
    '....ooooooooooooooo............ooo.......oooooo...ooooooo...oo....oo.',
    '....ooooooooooooooo.............oo........ooo.oo.oooooooo....o...ooo.',
    '....oooooooooooooo......o.......oo..........o..o..ooooo.....oooooooo.',
    '...ooooooooooooooo.....o........oo..........o......oooo.....o.oooooo.',
    '...ooooooooooooooo..............o...........oo.....oooo.o...o.oooooo.',
    '....oooooooooooooo..........................o......oooo.o....ooooooo.',
    '....ooooooooooooo...........................o......o.o.oo....ooooooo.',
    '....ooooooooooooo.....................ooooo.........ooo.......oooooo.',
    '....oooooooooooo........................ooo..........ooo......oooooo.',
    '.....o..ooooooo.............o....oo......oo..........oo.........oooo.',
    '........ooo...........oooooooooooooo..................o..........ooo.',
    '.........o.........oooooooooooooooo............................o.....',
    '.........o.......ooooooooooooooooooo.................................',
]
const CELL = 10
const width = ROWS[0]!.length * CELL
const height = ROWS.length * CELL
const dots = ROWS.flatMap((row, y) => [...row].map((c, x) => ({ c, x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 })).filter(d => d.c !== '.'))
// The middle of each lit country, for its glow and its label.
const centre = (code: string) => {
    const lit = dots.filter(d => d.c === code)
    return { x: lit.reduce((s, d) => s + d.x, 0) / lit.length, y: lit.reduce((s, d) => s + d.y, 0) / lit.length }
}
const at = { f: centre('f'), d: centre('d') }
</script>

<template>
    <figure class="flex flex-col gap-4">
        <figcaption v-if="block.label" class="font-typed text-sm text-dokos-100">{{ block.label }}</figcaption>
        <div class="relative">
            <svg :viewBox="`0 0 ${width} ${height}`" class="map w-full" role="img" :aria-label="block.places.map(p => p.name).join(', ')">
                <defs>
                    <radialGradient id="map-glow">
                        <stop offset="0%" stop-color="var(--color-accent)" stop-opacity="0.55" />
                        <stop offset="100%" stop-color="var(--color-accent)" stop-opacity="0" />
                    </radialGradient>
                </defs>
                <circle v-for="(p, i) in block.places" :key="`glow-${p.code}`" class="map-glow" :style="{ animationDelay: `${i * 1.6}s` }" :cx="at[p.code].x" :cy="at[p.code].y" r="110" fill="url(#map-glow)" />
                <circle
                    v-for="(d, i) in dots"
                    :key="i"
                    :cx="d.x"
                    :cy="d.y"
                    :r="d.c === 'o' ? 2.4 : 3.2"
                    :fill="d.c === 'o' ? 'rgb(255 255 255 / 0.22)' : 'var(--color-accent)'"
                />
            </svg>
            <!-- Labels beside each country's middle (`side`), so the lit dots stay visible. -->
            <p
                v-for="p in block.places"
                :key="p.code"
                class="absolute flex -translate-y-1/2 flex-col rounded-md bg-dokos-900/85 px-2.5 py-1 leading-tight"
                :class="p.side === 'left' ? '-translate-x-[calc(100%+3.5rem)] items-end text-right' : p.side === 'right' ? 'translate-x-14 items-start' : '-translate-x-1/2 items-center text-center'"
                :style="{ left: `${(at[p.code].x / width) * 100}%`, top: `${(at[p.code].y / height) * 100}%` }"
            >
                <b class="text-sm font-extrabold">{{ p.name }}</b>
                <span v-if="p.text" class="font-typed text-xs text-dokos-100">{{ p.text }}</span>
            </p>
        </div>
    </figure>
</template>

<style scoped>
.map-glow { transform-box: fill-box; transform-origin: center; animation: map-glow 3.2s ease-in-out infinite; }
@keyframes map-glow {
    0%, 100% { opacity: 0.35; transform: scale(0.85); }
    50% { opacity: 1; transform: scale(1.1); }
}
@media (prefers-reduced-motion: reduce) {
    .map-glow { animation: none; opacity: 0.6; }
}
</style>
