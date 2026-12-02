<script setup lang="ts">
// The certificate itself, as a white sheet beside the hero text (certifications
// page): its number, who it is granted to and what it covers, so the proof is
// read before anything else. The coral stamp in the corner is ours, drawn from
// the facts of the certificate: never the LNE, BYCYB or COFRAC marks.

defineProps<{
    block: {
        kicker?: string;
        number: string;
        rows: { label: string; value: string }[];
        note?: string;
        // Text running round the stamp, and the word in its middle.
        stamp?: { ring: string; center: string };
    };
}>()

const id = useId()
</script>

<template>
    <figure class="relative flex flex-col gap-5 rounded-sm bg-white px-6 py-7 text-dokos-500 shadow-[0_18px_40px_rgba(0,0,0,0.35)] sm:px-8">
        <svg
            v-if="block.stamp"
            viewBox="0 0 120 120"
            aria-hidden="true"
            class="absolute top-3 right-3 size-28 rotate-[14deg] text-accent sm:size-32"
        >
            <defs>
                <path :id="`ring-${id}`" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
            </defs>
            <circle cx="60" cy="60" r="57" fill="var(--color-paper)" stroke="currentColor" stroke-width="3" />
            <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" stroke-width="1.5" />
            <text fill="currentColor" font-size="11" font-weight="800" letter-spacing="2.4">
                <textPath :href="`#ring-${id}`" startOffset="0">{{ block.stamp.ring }}</textPath>
            </text>
            <path d="M47 60 l9 9 l17 -19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)" />
            <text x="60" y="78" text-anchor="middle" fill="currentColor" font-size="9" font-weight="800" letter-spacing="0.6">{{ block.stamp.center }}</text>
        </svg>
        <figcaption class="flex flex-col gap-1 border-b-[1.5px] border-dokos-500 pb-4">
            <span v-if="block.kicker" class="font-typed text-sm text-stone-600">{{ block.kicker }}</span>
            <b class="text-3xl font-extrabold tracking-[-0.03em]">{{ block.number }}</b>
        </figcaption>
        <dl class="flex flex-col gap-3">
            <div v-for="row in block.rows" :key="row.label" class="grid grid-cols-[7.5rem_1fr] gap-x-4">
                <dt class="font-typed text-sm text-stone-600">{{ row.label }}</dt>
                <dd class="font-bold leading-snug">{{ row.value }}</dd>
            </div>
        </dl>
        <p v-if="block.note" class="border-t-[1.5px] border-dokos-500/25 pt-4 text-sm leading-relaxed text-stone-600">{{ block.note }}</p>
    </figure>
</template>
