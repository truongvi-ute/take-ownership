---
name: take-ownership-design
description: Design system, color rules, animation patterns and UI guidance specific to the Take Ownership shop. Load this skill whenever building or styling any UI component for this project. It maps the brand tokens to concrete CSS values and gives ready-to-use patterns for grade badges, battery bars, product cards, money formatting and responsive layout.
---

# Take Ownership — Design System

## Brand tokens → CSS variables

```css
:root {
  /* Brand palette */
  --color-primary:   #06D6A0;  /* Sea Green — CTA, badges A, active states */
  --color-secondary: #FFC145;  /* Marigold — badges B, highlights, warnings */
  --color-tertiary:  #F78C6B;  /* Coral — badges C, secondary actions */
  --color-info:      #118AB2;  /* Cerulean — info states, links */
  --color-alert:     #EF476F;  /* Raspberry — badges Parts, errors, sold-out */
  --color-ink:       #073B4C;  /* Midnight — all body text on light */
  --color-mist:      #CDD8DB;  /* Sea Mist — body text on dark, borders */

  /* Surfaces (light mode) */
  --bg:    #F0F4F5;
  --panel: #ffffff;

  /* Fonts */
  --font-body:    'Instrument Sans', sans-serif;
  --font-accent:  'Instrument Serif', serif;
  --font-mono:    'JetBrains Mono', monospace;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;

  /* Shadow */
  --shadow-card: 0 2px 8px rgba(7,59,76,.07), 0 1px 2px rgba(7,59,76,.04);
  --shadow-hover: 0 8px 24px rgba(7,59,76,.12), 0 2px 6px rgba(7,59,76,.06);
}
```

## Grade badge system

```tsx
const GRADE = {
  A:     { bg: '#06D6A0', label: 'Like new',      text: '#073B4C' },
  B:     { bg: '#FFC145', label: 'Light wear',    text: '#073B4C' },
  C:     { bg: '#F78C6B', label: 'Visible wear',  text: '#073B4C' },
  Parts: { bg: '#EF476F', label: 'For parts',     text: '#ffffff' },
}

// Rendering
<span style={{
  background: GRADE[grade].bg,
  color: GRADE[grade].text,
  borderRadius: 'var(--radius-sm)',
  padding: '2px 8px',
  fontSize: '0.72rem',
  fontWeight: 700,
  fontFamily: 'var(--font-mono)',
  letterSpacing: '0.03em',
}}>
  {grade} — {GRADE[grade].label}
</span>
```

## Battery bar

```tsx
function BatteryBar({ value }: { value: number }) {
  const color = value >= 85 ? '#06D6A0' : value >= 70 ? '#FFC145' : '#EF476F'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: '#e0e9ec', borderRadius: 99 }}>
        <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 99,
          transition: 'width 0.4s cubic-bezier(0.16,1,0.3,1)' }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', minWidth: 36 }}>
        {value}%
      </span>
    </div>
  )
}
```

## Product card

```tsx
// Light-mode sheen card — uses CSS variables from above
<div style={{
  background: 'var(--panel)',
  borderRadius: 'var(--radius-md)',
  boxShadow: 'var(--shadow-card)',
  overflow: 'hidden',
  transition: 'box-shadow 0.2s, transform 0.2s',
  /* On hover (via CSS or motion/react whileHover): */
  /* transform: translateY(-3px); box-shadow: var(--shadow-hover) */
}}>
  <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
    <img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover',
      transition: 'transform 0.4s cubic-bezier(0.16,1,0.3,1)' }} />
    {/* Sold-out overlay */}
    {soldOut && (
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--color-alert)', fontWeight: 700 }}>Sold out</span>
      </div>
    )}
  </div>
  <div style={{ padding: '12px 14px' }}>
    <GradeBadge grade={grade} />
    <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: 600, marginTop: 6 }}>{name}</h3>
    <BatteryBar value={battery} />  {/* only if not Accessory */}
    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem', marginTop: 8 }}>
      {formatMoney(price)}
    </div>
  </div>
</div>
```

## Money formatting

```ts
// Always VND integers, format in frontend only
export const formatMoney = (vnd: number) =>
  new Intl.NumberFormat('vi-VN').format(vnd) + ' ₫'
// 190000 → "190.000 ₫"
// 14900000 → "14.900.000 ₫"
```

## Landing page layout pattern (home page)

```
[Header: logo + nav + cart badge]

[Hero strip: "Take Ownership" in large Instrument Sans 700,
  subline in Instrument Serif italic, search bar prominent]

[Filter bar: horizontal chips — All | Laptop | Phone | Tablet | Accessory | Grade A/B/C/Parts]

[Product grid: auto-fill minmax(240px, 1fr), gap 20px]
  Each card: image → grade badge → name → battery → price → sold-out badge if stock=0

[Footer: minimal — brand name, photo credits link]
```

## Animation guidelines (keep it subtle — this is a shop)

- Product card hover: `transform: translateY(-3px)` + `box-shadow` upgrade (200ms ease-out)
- Cart badge count change: scale pulse `1 → 1.2 → 1` (150ms) using `motion/react` or CSS `@keyframes`
- Product grid entrance: staggered fade-up on scroll (50ms between cards, `once: true`)
- Form validation: shake `translateX` on error field (300ms, 3 cycles)
- Page transitions: `opacity 0→1` + `translateY 8px→0` (300ms)
- NO: parallax on product images, complex scroll effects, 3D transforms, autoplay video
- NO: decorative animations that slow perceived performance

## Color usage rules

- Sea Green on ≤5% of page surface (CTA buttons, active states, grade A badges only)
- Marigold only for grade B, warning states, and optional secondary CTA
- Coral only for grade C, tertiary actions
- Raspberry only for errors, sold-out, grade Parts
- Use opacity variants for backgrounds: `rgba(6,214,160, 0.08)` for a tinted surface — never full-saturation large areas
- Body text is always Midnight `#073B4C` — never use a gray that isn't derived from the brand palette
- Never borders on one edge of panels, no single-line page-top borders, no heavy gradients

## Typography scale

```css
.text-display { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
.text-title   { font-size: 1.25rem; font-weight: 600; }
.text-body    { font-size: 1rem; line-height: 1.6; }
.text-label   { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
.text-price   { font-family: var(--font-mono); font-weight: 700; }
.text-accent  { font-family: var(--font-accent); font-style: italic; }
```
