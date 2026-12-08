import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// Content v3 stores each declared schema field in its own SQLite column. Using
// `z.any()` for nested data makes it coerce objects/arrays to "[object Object]",
// so structured fields must be typed as objects (passthrough keeps their keys)
// or arrays to be JSON-serialized and read back correctly.
const obj = () => z.object({}).passthrough()
const arr = () => z.array(z.any())

const landingSchema = z.object({
  icon: z.string().optional(),
  toc: z.boolean().optional(),
  announcement: obj().optional(),
  hero: obj().optional(),
  metrics: obj().optional(),
  sections: arr().optional(),
  // Blocks introduced by the "éditeur souverain + garanties opérationnelles"
  // positioning. Every block here is `passthrough()`, so a typo in a key name
  // renders nothing rather than failing the build — check pages visually.
  scope: obj().optional(),
  guarantees: obj().optional(),
  operations: obj().optional(),
  reversibility: obj().optional(),
  lanes: obj().optional(),
  proof: obj().optional(),
  applications: obj().optional(),
  integrations: obj().optional(),
  modules: obj().optional(),
  cta: obj().optional(),
  pillars: obj().optional(),
  pricing_toggle: obj().optional(),
  plans: arr().optional(),
  links: arr().optional(),
  faq: obj().optional(),
  services: obj().optional(),
  selfhost: obj().optional(),
  form: obj().optional(),
  contact_info: arr().optional(),
  cards: arr().optional(),
  logos: obj().optional(),
  assistants: obj().optional(),
  colored_section: obj().optional(),
  carousel: arr().optional(),
  // Homepage, below the hero: one block per layer of the stack.
  access: obj().optional(),
  apps: obj().optional(),
  core: obj().optional(),
  extend: obj().optional(),
  base: obj().optional(),
  team: obj().optional(),
  // 2026 homepage preview (content/fr/accueil-2026.yml, components/home2026/).
  marquee: obj().optional(),
  ai: obj().optional(),
  everywhere: obj().optional(),
  software: obj().optional(),
  story: obj().optional(),
  editor: obj().optional(),
  commitments: obj().optional(),
  discretion: obj().optional(),
  presentation: obj().optional(),
  start: obj().optional(),
  // Open Source Experience 2026 page (content/fr/open-source-experience-2026.yml, components/osxp2026/).
  stack: obj().optional(),
  mastery: obj().optional(),
  framework: obj().optional(),
  chapters: obj().optional(),
  assist: obj().optional(),
  event: obj().optional(),
  // Ecosystem page (content/fr/modules.yml): business areas; `apps` and `stack` are declared above.
  domains: obj().optional(),
  // Content-driven 2026 pages: the order of the blocks (components/landing2026/Landing2026Page.vue).
  order: arr().optional(),
  // IA page: side by side choices and where the data goes.
  choices: obj().optional(),
  dataflow: obj().optional(),
  // Certifications page: fingerprints of the certified version.
  integrity: obj().optional(),
  // Theme pages: one deal followed document by document (components/home2026/Home2026Software.vue).
  chain: obj().optional(),
  // Pricing page: how to choose, before the tables.
  guide: obj().optional(),
  // « Comment nous travaillons ensemble » (content/fr/travailler-ensemble.yml, components/together2026/).
  reciprocity: obj().optional(),
  convictions: obj().optional(),
  roles: obj().optional(),
  autonomy: obj().optional(),
  steps: obj().optional(),
  fit: obj().optional(),
  freedom: obj().optional(),
  closing: obj().optional(),
})

const blogSchema = z.object({
  name: z.string().optional(),
  year: z.union([z.string(), z.number()]).optional(),
  date: z.string().optional(),
  id: z.union([z.string(), z.number()]).optional(),
  badge: obj().optional(),
  author: z.string().optional(),
  authors: arr().optional(),
  image: z.union([z.string(), obj()]).optional(),
  icon: z.string().optional(),
})

// Schema of the `modules` collection (product pages).
const moduleSchema = z.object({
  icon: z.string().optional(),
  application: z.string().optional(),
  theme: z.string().optional(),
  author: z.string().optional(),
  link: z.string().optional(),
  logo: obj().optional(),
  hero: obj().optional(),
  bridge: obj().optional(),
  bridge_before_colored_section: obj().optional(),
  bridge_after_carousel: obj().optional(),
  features_before_colored_section: obj().optional(),
  colored_section: obj().optional(),
  features: arr().optional(),
  main_features: arr().optional(),
  carousel: obj().optional(),
  bottom_section: obj().optional(),
  bottom_cta: obj().optional(),
  plus_button: obj().optional(),
  // Product page blocks (see pages/modules/[slug].vue): what the app is,
  // who it is for, how it fits in a Dokos site, how to get it.
  publisher: z.string().optional(),
  // `soon`: listed on the ecosystem page as coming soon, not yet offered.
  status: z.string().optional(),
  licence: z.string().optional(),
  marketplace: z.string().optional(),
  docs: z.string().optional(),
  version: z.string().optional(),
  related: arr().optional(),
  facts: obj().optional(),
  for_whom: obj().optional(),
  fit: obj().optional(),
  install: obj().optional(),
  faq: obj().optional(),
})

const partnerSchema = z.object({
  category: z.string().optional(),
  color: z.string().optional(),
  link: z.string().optional(),
  fullDescription: z.string().optional(),
  emailAddress: z.string().optional(),
  phoneNumber: z.string().optional(),
  phone: z.string().optional(),
  twitter: z.string().optional(),
  github: z.string().optional(),
  gitlab: z.string().optional(),
  logo: obj().optional(),
  logoFull: z.union([z.string(), obj()]).optional(),
  services: arr().optional(),
  resources: arr().optional(),
  regions: arr().optional(),
  location: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    // Landing/marketing pages + standalone markdown docs. `en/**` mirrors
    // `fr/**` file by file; the blog stays French-only for now (not
    // translated yet), so it's excluded from both locales here and kept in
    // its own single-locale collection below.
    pages: defineCollection({
      type: 'page',
      // `include: '**'` rather than brace-expanding '{fr,en}/**': this
      // Content v3 version's glob matcher mishandles `{a,b}` alternation
      // (it silently corrupts filenames instead of erroring), so every
      // locale split here uses plain two-line excludes instead.
      source: {
        include: '**',
        exclude: [
          'fr/blog/**',
          'en/blog/**',
          'fr/modules/**',
          'en/modules/**',
          'fr/partners/**',
          'en/partners/**',
          '**/_dir.yml',
        ],
      },
      schema: landingSchema,
    }),
    blog: defineCollection({
      type: 'page',
      source: 'fr/blog/**',
      schema: blogSchema,
    }),
    modules: defineCollection({
      type: 'page',
      source: '**/modules/**',
      schema: moduleSchema,
    }),
    partners: defineCollection({
      type: 'page',
      source: {
        include: '**/partners/**',
        exclude: ['**/_dir.yml'],
      },
      schema: partnerSchema,
    }),
  },
})
