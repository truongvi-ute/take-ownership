---
name: flow-animation
description: Implementing CSS/JS animations for hover effects, loading states, page transitions, scroll reveals, and gesture interactions. Use for meaningful motion, interaction feedback, or performance-safe animation. All animations respect prefers-reduced-motion.
---

# Flow — Animation Skill

Motion implementation for meaningful UI animation. One clear motion improvement per task.

## Libraries (pick one per project)

| Library | Best for | Size | License |
|---|---|---|---|
| **motion/react** (Framer Motion v12) | React — scroll, layout, gestures | ~50KB | MIT |
| **GSAP** | Complex timelines, all frameworks | ~40KB | Free (all plugins free since 2024) |
| **Tailwind CSS Motion** | Simple CSS-only animations | 5KB | MIT |
| **Motion One** | Lightweight WAAPI | ~5KB | MIT |

## Performance rules (non-negotiable)

Animate ONLY these properties for 60fps (GPU-composited):
- `transform` (translate, scale, rotate)
- `opacity`
- `filter` (blur, brightness)
- `clip-path`

Never animate: `width`, `height`, `top`, `left`, `margin`, `padding`, `background-color` (use `opacity` over a colored overlay instead).

## Motion tokens

```css
:root {
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-circ: cubic-bezier(0.85, 0, 0.15, 1);
  --spring: linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.4%, 0.938, 1.077 20%, 1.121, 1.149 24.3%, 1.157, 1.142 29%, 1.021 43.1%, 0.994 48.6%, 0.985, 1.001 60.4%, 1 68%);

  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 600ms;
  --duration-enter: 500ms;
}
```

## Scroll reveal (motion/react)

```tsx
import { motion } from 'motion/react'

// Single element
<motion.div
  initial={{ opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: '-10%' }}
  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
>

// Staggered list
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } }
}
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}
<motion.ul variants={container} initial="hidden" whileInView="show" viewport={{ once: true }}>
  {items.map(i => <motion.li key={i.id} variants={item} />)}
</motion.ul>
```

## Page-load orchestration

```tsx
// Hero enters in sequence: headline → subhead → CTA → image
const hero = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const word = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
}
```

## Hover effects

```tsx
// Card lift
<motion.div whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,.15)' }} transition={{ duration: 0.2 }} />

// Button press
<motion.button whileTap={{ scale: 0.96 }} transition={{ duration: 0.1 }} />

// Image zoom
<motion.img whileHover={{ scale: 1.03 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
```

## Scroll-driven parallax

```tsx
import { useScroll, useTransform, motion } from 'motion/react'

function ParallaxSection() {
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-15%'])
  return <motion.div style={{ y }} />
}
```

## CSS-only scroll animations (no JS)

```css
/* Scroll-driven fade-in (Chrome 115+, Safari 26+) */
@keyframes fade-up {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
.reveal {
  animation: fade-up linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 30%;
}

/* Sticky header shadow on scroll */
@supports (animation-timeline: scroll()) {
  header { animation: add-shadow linear both; animation-timeline: scroll(); animation-range: 0px 80px; }
  @keyframes add-shadow { to { box-shadow: 0 4px 20px rgba(0,0,0,.12); } }
}
```

## Reduced motion

```tsx
// Always wrap with this hook
import { useReducedMotion } from 'motion/react'
function MyComponent() {
  const reduced = useReducedMotion()
  return (
    <motion.div
      animate={{ opacity: 1, y: reduced ? 0 : 0 }}
      initial={{ opacity: 0, y: reduced ? 0 : 24 }}
    />
  )
}
```

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## For Take Ownership project

Recommended patterns:
- Product cards: `whileHover={{ y: -4 }}` lift + subtle shadow increase
- Home page: staggered grid reveal on scroll (`staggerChildren: 0.05`)
- Cart add: quick scale pulse (`scale: [1, 1.12, 1]`) on cart count badge
- Page transitions: fade + slight y translate between routes
- Grade badges: color comes from brand tokens, no animation needed
- Keep animations minimal — this is a shop, not a portfolio site

Source: [simota/agent-skills](https://github.com/simota/agent-skills/tree/main/flow)
