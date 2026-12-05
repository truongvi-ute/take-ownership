# Design Trends 2026-2027 — applied to Take Ownership

## Xu hướng lớn nhất (chọn 2-3 phù hợp với shop)

| Xu hướng | Mô tả | Áp dụng cho shop |
|---|---|---|
| **Liquid Glass** | Panels mờ như kính, `backdrop-filter: blur + saturate`, depth thay vì màu để tạo hierarchy | Nav bar, product cards hover, cart panel |
| **Material 3 Expressive** | Màu đậm, hình dạng bo tròn nhiều, bounce animation khi tương tác | Grade badges, cart badge count, button press |
| **Calm design** | Ít noise, hierarchy rõ bằng spacing và opacity, không phải màu | Layout chính của shop — tin tưởng > ấn tượng |
| **Bento grid** | Cards kích thước khác nhau, visual weight đa dạng | Trang chủ: hero product to, card nhỏ hơn xung quanh |
| **Motion physics** | Spring easing, bounce nhẹ, không linear | Add to cart, hover, page transition |

## Vibe coding prompt formula (nguồn: Web Design Guide for Vibe Coders)

Luôn kết hợp 3 thành phần:
> **Aesthetic + Layout + Animation**

Ví dụ cho Take Ownership:
> *"Build a product card with a glass morphism hover effect (aesthetic) using a vertical card with image top and info bottom (layout) where the image scales up 3% and a soft shadow appears on hover (animation)."*

## Phối màu cụ thể cho từng phần

### Hero / Banner
```
Background: #F0F4F5 (light) hoặc #04232E (dark hero optional)
Headline: Instrument Sans 700, color #073B4C, letter-spacing: -0.025em
Subline: Instrument Serif italic, color #073B4C, opacity: 0.65
Accent glow: rgba(6, 214, 160, 0.15) blur behind CTA button
```

### Product card (normal state)
```
Panel: #ffffff, border-radius: 12px
Shadow: 0 2px 8px rgba(7,59,76,.07)
Image bg fallback: #E8EEF0
Price: JetBrains Mono 700, #073B4C
Grade badge: màu riêng (A=green, B=yellow, C=coral, Parts=raspberry)
Battery: bar màu động theo %
  ≥85% → #06D6A0
  ≥70% → #FFC145
  <70%  → #EF476F
```

### Product card (hover state)
```
Shadow: 0 8px 24px rgba(7,59,76,.12)
Transform: translateY(-3px)
Image: scale(1.03) clip bởi overflow: hidden
Transition: 220ms cubic-bezier(0.16, 1, 0.3, 1)
```

### CTA button (Add to cart)
```
Background: #06D6A0
Color: #073B4C (Midnight, không phải trắng — theo brand)
Border-radius: 8px
Padding: 10px 20px
Font-weight: 600
Hover: background #05C492 (5% tối hơn)
Active (press): scale(0.96), 100ms
```

### Header
```
Background: rgba(255,255,255,0.85)
Backdrop-filter: blur(12px) saturate(180%)  ← Liquid Glass
Border-bottom: 1px solid rgba(7,59,76,.08)
Cart badge: Sea Green circle, JetBrains Mono, bounce on count change
```

### Filter bar
```
Chip: background #E8EEF0, border-radius: 20px, padding: 6px 14px
Active chip: background #073B4C, color #CDD8DB
Transition: background 150ms, color 150ms
```

### Checkout / Form
```
Input: background #fff, border: 1.5px solid #CDD8DB
Focus border: #06D6A0
Error border: #EF476F + shake animation (translateX ±4px, 300ms, 3 cycles)
Submit button: full-width, Sea Green, font-size 1rem
```

## Animation: 5 hiệu ứng quan trọng nhất

### 1. Card grid entrance (trang chủ)
```css
/* CSS-only scroll reveal — Chrome 115+, Safari 26+ */
@keyframes card-enter {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.product-card {
  animation: card-enter linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 25%;
}

/* Fallback cho browsers cũ hơn: dùng Intersection Observer */
```

### 2. Cart badge bounce khi thêm hàng
```css
@keyframes badge-pop {
  0%   { transform: scale(1); }
  40%  { transform: scale(1.3); }
  70%  { transform: scale(0.9); }
  100% { transform: scale(1); }
}
.cart-badge.updated { animation: badge-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
```

### 3. Image zoom trong card
```css
.card-img-wrapper { overflow: hidden; border-radius: 12px 12px 0 0; }
.card-img { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.product-card:hover .card-img { transform: scale(1.04); }
```

### 4. Form error shake
```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-4px); }
  40% { transform: translateX(4px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}
.input-error { animation: shake 0.35s ease-in-out; border-color: #EF476F; }
```

### 5. Page transition (React Router)
```tsx
// Wrap route content in:
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -8 }}
  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
>
```

## Đừng làm (anti-patterns cho shop này)

- ❌ Hero section có video autoplay
- ❌ Parallax nặng trên product image
- ❌ Gradient rainbow toàn trang (dùng màu brand thôi)
- ❌ Font quá nhiều (chỉ Instrument Sans + Instrument Serif + JetBrains Mono)
- ❌ Shadow quá tối (`rgba(0,0,0,0.5)`) — dùng Midnight `rgba(7,59,76,...)` thay
- ❌ Border trên 1 cạnh panel
- ❌ Animation mọi thứ — chỉ animate những chỗ user interact

## Prompt mẫu cho Kiro khi build từng page

**Trang chủ:**
```
Build the Home page using the take-ownership-design and flow-animation skills.
Product grid: auto-fill cards, scroll-triggered stagger entrance (50ms between cards).
Each card: glass hover lift, image zoom, grade badge, battery bar, money in JetBrains Mono.
Filter chips: pill style, animated active state. Header: liquid glass backdrop-filter.
Keep animations subtle — this is a shop, not a portfolio.
```

**Product detail:**
```
Build ProductPage.tsx using take-ownership-design skill.
Large image left, info right on desktop. Grade badge prominent, battery bar animated fill on mount.
Quantity picker: +/- with press scale animation. Add to cart button: Sea Green, full width on mobile.
Sold-out state: disabled button, opacity 0.5 on image with "Sold out" overlay.
```

**Cart:**
```
Build CartPage.tsx. Line items with product thumbnail, name, qty picker, unit price, remove button.
Subtotal section: show shipping rule clearly (free ≥500.000₫, else 30.000₫).
All prices in JetBrains Mono. Empty cart state: friendly message + link to home.
```
