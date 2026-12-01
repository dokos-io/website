<script setup lang="ts">
// Where the data goes (IA page), in the deep blue card: one lane per way of
// working, each a row of steps joined by links, so the visitor sees who
// receives the questions. The step marked `choice` is in coral: the visitor
// decides it. When the drawing comes into view, the steps light up one after
// the other, then on every link a coral dot leaves towards the AI (the
// question) and a white one comes back (the answer). Reduced motion shows the
// drawing still. On a phone the lanes run downwards.

defineProps<{
    block: {
        title: string;
        description?: string;
        lanes: { label: string; steps: { name: string; text?: string; choice?: boolean }[] }[];
        note?: string;
        legend?: { question: string; answer?: string };
        // Nothing comes back: only the coral dot travels (certifications page).
        oneway?: boolean;
    };
}>()

const drawing = ref<HTMLElement | null>(null)
const built = ref(false)
const { reduced } = useInViewOnce(drawing, () => {
    built.value = true
}, 0.3)

// Seconds after the start at which a step lights up: lane after lane, left to right.
const at = (lane: number, step: number) => ({ '--d': `${lane * 0.9 + step * 0.35}s` })
</script>

<template>
    <section class="px-2 py-10 sm:px-6 lg:px-14">
        <div class="rounded-2xl bg-dokos-900 text-white">
            <div class="mx-auto flex max-w-[1360px] flex-col gap-12 px-4 py-24 sm:px-8 sm:py-28">
                <Landing2026Heading :title="block.title" :description="block.description" tone="dark" />
                <div ref="drawing" class="flex flex-col gap-10" :class="{ 'is-built': built, 'is-static': reduced }">
                    <div v-for="(lane, l) in block.lanes" :key="lane.label" class="flex flex-col gap-4">
                        <p class="df-step font-typed text-dokos-100" :style="at(l, 0)">{{ lane.label }}</p>
                        <ol class="flex flex-col items-stretch lg:flex-row lg:items-center">
                            <template v-for="(step, i) in lane.steps" :key="step.name">
                                <li
                                    class="df-step flex flex-1 flex-col gap-1 rounded-xl px-5 py-4"
                                    :class="step.choice ? 'bg-accent text-dokos-900' : 'border-[1.5px] border-white/40'"
                                    :style="at(l, i)"
                                >
                                    <b class="text-lg font-extrabold">{{ step.name }}</b>
                                    <span v-if="step.text" class="text-sm leading-relaxed" :class="step.choice ? 'text-dokos-900' : 'text-dokos-100'">{{ step.text }}</span>
                                </li>
                                <!-- The link: a line, the question going out, the answer coming back. -->
                                <li
                                    v-if="i < lane.steps.length - 1"
                                    aria-hidden="true"
                                    class="df-step df-link relative mx-auto h-10 w-[1.5px] bg-white/30 lg:mx-0 lg:h-[1.5px] lg:w-16 lg:shrink-0"
                                    :style="at(l, i + 0.5)"
                                >
                                    <span class="df-dot df-out bg-accent" :style="{ animationDelay: `${l * 0.9 + 1.4 + i * 0.25}s` }" />
                                    <span v-if="!block.oneway" class="df-dot df-back bg-white" :style="{ animationDelay: `${l * 0.9 + 2.6 + i * 0.25}s` }" />
                                </li>
                            </template>
                        </ol>
                    </div>
                    <p v-if="block.legend" class="df-step flex flex-wrap gap-x-8 gap-y-2 font-typed text-sm text-dokos-100" :style="at(block.lanes.length, 0)">
                        <span class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-accent" />{{ block.legend.question }}</span>
                        <span v-if="block.legend.answer" class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-white" />{{ block.legend.answer }}</span>
                    </p>
                </div>
                <p v-if="block.note" class="h26-reveal max-w-3xl text-lg leading-relaxed text-dokos-100">{{ block.note }}</p>
            </div>
        </div>
    </section>
</template>

<style scoped>
/* Each step lights up at its own delay once the drawing is in view. */
.df-step { opacity: 0; transform: translateY(16px); }
.is-built .df-step {
    opacity: 1;
    transform: none;
    transition: opacity 0.5s ease var(--d), transform 0.5s ease var(--d);
}

/* The dots travel along the link, down on a phone, across on a large screen. */
.df-dot {
    position: absolute;
    left: 50%;
    top: 0;
    width: 9px;
    height: 9px;
    margin: -4.5px 0 0 -4.5px;
    border-radius: 9999px;
    opacity: 0;
}
.is-built .df-out { animation: df-out-y 2.4s ease-in-out infinite; }
.is-built .df-back { animation: df-back-y 2.4s ease-in-out infinite; }
@keyframes df-out-y {
    0% { top: 0; opacity: 0; }
    10%, 40% { opacity: 1; }
    50%, 100% { top: 100%; opacity: 0; }
}
@keyframes df-back-y {
    0% { top: 100%; opacity: 0; }
    10%, 40% { opacity: 1; }
    50%, 100% { top: 0; opacity: 0; }
}
@media (min-width: 1024px) {
    .df-dot { top: 50%; left: 0; margin: -4.5px 0 0 -4.5px; }
    .is-built .df-out { animation-name: df-out-x; }
    .is-built .df-back { animation-name: df-back-x; }
}
@keyframes df-out-x {
    0% { left: 0; opacity: 0; }
    10%, 40% { opacity: 1; }
    50%, 100% { left: 100%; opacity: 0; }
}
@keyframes df-back-x {
    0% { left: 100%; opacity: 0; }
    10%, 40% { opacity: 1; }
    50%, 100% { left: 0; opacity: 0; }
}

.is-static .df-step { opacity: 1; transform: none; transition: none; }
.is-static .df-dot { animation: none; opacity: 0; }
</style>
