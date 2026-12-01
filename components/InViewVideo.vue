<script setup lang="ts">
// A muted looping demo video that downloads nothing until it scrolls into view,
// then plays while it is visible. Replaces `<video autoplay>`, which makes the
// browser fetch every video of the page at load, in competition with the first
// paint. Visitors who ask for reduced motion get the controls instead of autoplay.
// `fallback` is a second source for browsers that cannot play the first (a WebM
// with its MP4), `poster` the image shown until it plays.
const props = defineProps<{ src: string; type?: string; fallback?: string; poster?: string }>()
const typeOf = (src: string) => src.endsWith('.webm') ? 'video/webm' : 'video/mp4'

const video = ref<HTMLVideoElement | null>(null)
const reducedPref = usePreferredReducedMotion()
const reduced = computed(() => reducedPref.value === 'reduce')

useIntersectionObserver(video, (entries) => {
    const el = video.value
    if (!el || reduced.value) return
    if (entries.some(e => e.isIntersecting)) {
        el.preload = 'auto'
        el.play().catch(() => { /* playback refused: the first frame stays */ })
    } else {
        el.pause()
    }
}, { threshold: 0.25 })
</script>

<template>
    <video ref="video" preload="none" loop muted playsinline :poster="poster" :controls="reduced">
        <source :src="src" :type="type || typeOf(props.src)">
        <source v-if="fallback" :src="fallback" :type="typeOf(fallback)">
    </video>
</template>
