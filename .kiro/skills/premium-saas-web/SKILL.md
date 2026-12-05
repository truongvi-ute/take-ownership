---
name: premium-saas-web
description: Build premium, ThemeForest-top-seller-grade websites for SaaS, AI products, agencies, startups and tech portfolios. Use when the user asks for a landing page, homepage, or marketing site, or says "make it premium / modern / expensive-looking". Covers sculpted color glows, animated gradient borders, tactile glossy buttons, glass navs, bento grids, giant tracked headlines, scroll-scrubbed reveals, smooth scroll and GSAP/motion.
---

# Premium SaaS Web

## The core insight: premium = controlled light + restraint + motion

Cheap pages and premium pages use the SAME components. The difference is four layers of finish:

1. **Light** — surfaces look lit, not filled. Glows = blurred shapes. Cards have top-left sheen. Buttons have inner highlight + inner bottom edge. Borders are hairlines at 6–20% opacity.
2. **Restraint** — one accent color on ≤5% of the page. Text hierarchy = *opacity of one color* (100/80/60/50%), not many grays. Two fonts max.
3. **Typography with tension** — display type big + tightly tracked (letter-spacing −2% to −7%), line-height ≈ 1.0–1.2. Half a headline dimmed so the eye reads the strong half first.
4. **Motion with weight** — smooth scroll (Lenis), headlines rise word-by-word, text fills as you scroll, counters roll, marquees never stop. Everything eases out (no linear), nothing bounces. Respects `prefers-reduced-motion`.

## Visual directions (pick ONE)

| Direction | Feel | Best for |
|---|---|---|
| **Ember Dark** | Deep navy-black, sculpted orange/red glow, rainbow-border CTA | AI tools, dev tools, SaaS apps |
| **Tactile Light** | Zinc/off-white, glossy skeuomorphic buttons, sheen cards, hot accent | Consumer apps, indie tools |
| **Neo-Minimal** | Near-white, invisible structure, single accent dot, type-only hero | Agencies, design studios |
| **Aurora** | Dark + multi-stop conic gradient bg, neon coral/violet/cyan | Creative, music, Web3 |
| **Warm Editorial** | Warm cream/sand, editorial serif, asymmetric type collages | Lifestyle, content, newsletters |

## Typography recipes

```css
/* Giant tracked display */
.hero-title {
  font-size: clamp(3rem, 10vw, 9rem);
  letter-spacing: -0.04em;
  line-height: 1.0;
  font-weight: 700;
}

/* Dimmed second half */
.hero-title span.dim { opacity: 0.4; }

/* Mono label kicker */
.section-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  opacity: 0.5;
}
```

## Lighting recipes

```css
/* Sculpted glow (put a blurred div behind the card) */
.glow-blob {
  position: absolute;
  width: 400px; height: 400px;
  background: rgba(6, 214, 160, 0.35);
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}

/* Card with top-left sheen */
.sheen-card {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.12),  /* top sheen */
    0 24px 48px rgba(0,0,0,0.3);
}

/* Animated gradient border */
.gradient-border {
  border: 2px solid transparent;
  background-clip: padding-box;
  background-image: linear-gradient(135deg, #06D6A0, #FFC145, #EF476F);
  animation: rotate-gradient 4s linear infinite;
}
```

## Bento grid pattern

```css
.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-auto-rows: 80px;
  gap: 12px;
}
/* Items span different sizes for visual interest */
.bento-hero  { grid-column: span 8; grid-row: span 5; }
.bento-tall  { grid-column: span 4; grid-row: span 5; }
.bento-wide  { grid-column: span 6; grid-row: span 3; }
.bento-small { grid-column: span 3; grid-row: span 2; }
```

## For Take Ownership project

Recommended direction: **Tactile Light** (shop for real customers, not a SaaS tool).
- Background: `#F0F4F5` (already set), panels: white
- Accent: Sea Green `#06D6A0` on ≤5% of page surface
- Headline: Instrument Sans, tight tracking on product names
- Sheen cards for product grid items
- Subtle glow on grade badges (A=green, B=yellow, C=coral, Parts=raspberry)

Source: [MiddleSugar7000/premium-saas-web-skill](https://github.com/MiddleSugar7000/premium-saas-web-skill)
