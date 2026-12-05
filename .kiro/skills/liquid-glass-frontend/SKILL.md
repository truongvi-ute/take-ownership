---
name: liquid-glass-frontend
description: Use when building a beautiful, distinctive, awwwards-tier web frontend — landing pages, dashboards, web apps, marketing sites — that needs Apple-style liquid-glass surfaces, choreographed motion.dev animations, and creative editorial layouts instead of the generic SaaS look (icon-card rows, centered heroes, default fonts, uniform fade-ins). Covers creative direction and signature interactions, the frost/blur glass material, single-source color tokens with dark+light theming, scroll/stagger/parallax/scroll-scrubbed animation, type-as-hero typography, and asymmetric grid-breaking composition.
---

# Liquid Glass Frontend

Build frontends people remember: real Apple-style frosted glass, motion that feels alive, layouts that break the grid on purpose, and a token system you re-skin in three numbers.

**The bar is an Awwwards Site of the Day — not a template.**

## The non-negotiables

1. **Aim for awwwards-tier, not template-tier.** Decide the ONE signature moment someone will screenshot.
2. **Commit to one bold aesthetic direction.** Pick an extreme (warm editorial, refined minimal, retro-futuristic, brutalist, luxury).
3. **Typography is the design.** Big, characterful, mixed — italic accents, variable-font axes, mono kickers, oversized numerals.
4. **Break the grid deliberately.** Asymmetric bands, overlap, layered depth, dramatic scale contrast, generous negative space.
5. **Choreograph the motion.** Signature interaction + orchestrated page-load + scroll reveals sharing one easing signature.
6. **Liquid glass means real frost, not transparency.** `backdrop-filter: blur()` + `saturate()` + specular top edge + colored aura behind it.
7. **One source of truth for color.** Entire palette derives from three RGB triplets.

## Workflow

1. Decide the aesthetic + the signature moment
2. Lay the token foundation — `globals.css`, three brand triplets, characterful fonts
3. Build the atmosphere first — gradient mesh / blobs / grain
4. Compose editorially — asymmetric bands, type-as-hero, layered depth
5. Skin surfaces in glass — `.glass-surface`, `.glass-inset`, `.glass-btn`
6. Choreograph motion — signature interaction → page-load stagger → scroll reveals → micro-interactions
7. Add the light theme
8. Run the honesty check — would it place on awwwards?

## Tech baseline

- React + TypeScript + Vite (or Next.js App Router)
- **Tailwind CSS v4** — `@theme` for tokens
- **motion** (`motion/react`) — `import { motion, useScroll, useTransform } from "motion/react"`
- Fonts: characterful only — DM Serif Display, Playfair Display, Space Grotesk, Syne, Cabinet Grotesk

## Five glass utilities

| Class | Use for |
|---|---|
| `.glass-surface` | Large panels: sidebars, nav bars, hero cards |
| `.glass-surface-soft` | Floating elevated panels |
| `.glass-menu` | Dropdowns / popovers |
| `.glass-inset` | Tiles/chips **inside** a glass panel (NO backdrop-filter) |
| `.glass-btn` | Buttons |

## Color token pattern (three-triplet system)

```css
:root {
  --brand-rgb: 6, 214, 160;      /* primary */
  --accent-rgb: 255, 193, 69;    /* secondary */
  --surface-rgb: 7, 59, 76;      /* base surface */

  --brand: rgb(var(--brand-rgb));
  --brand-10: rgba(var(--brand-rgb), .10);
  --brand-20: rgba(var(--brand-rgb), .20);
  /* etc — all opacity steps derived from one triplet */
}
```

## Animation patterns

```tsx
// Staggered reveal on scroll
<motion.div
  initial={{ opacity: 0, y: 32 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
/>

// Page-load hero orchestration
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

// Scroll-scrubbed parallax
const { scrollYProgress } = useScroll()
const y = useTransform(scrollYProgress, [0, 1], ['0%', '-20%'])
```

## Top gotchas

- **Never nest `backdrop-filter` inside `backdrop-filter`** — inner frost renders garbage.
- **Glass is invisible without a colored backdrop** — always put gradient mesh / blobs behind glass.
- **Light mode**: use *thinner* panel mix (~30%) + *higher* `saturate()` (210%+).
- **Popovers trapped behind content**: render at shell root with `position: fixed`, high z-index.

## For Take Ownership project

Apply these principles using the existing brand tokens:
- Primary: Sea Green `#06D6A0` → `--brand-rgb: 6, 214, 160`
- Secondary: Marigold `#FFC145` → `--accent-rgb: 255, 193, 69`
- Background ink: Midnight `#073B4C` → `--surface-rgb: 7, 59, 76`
- Fonts already chosen: Instrument Sans (body), Instrument Serif (accent), JetBrains Mono (numbers)
- Light bg: `#F0F4F5` panels: white

Source: [ngocanhnckh/liquid-glass-frontend-skill](https://github.com/ngocanhnckh/liquid-glass-frontend-skill)
