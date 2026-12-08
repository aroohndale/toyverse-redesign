# TOYVERSE.UZ — redesign

Animated redesign of the [TOYVERSE.UZ](https://toyverse-uz-shop.fly.dev) shop. The content (products, prices, texts in RU/UZ, contacts) is a snapshot of the live site; images load from it.

## Stack

- Vite + React + TypeScript + Tailwind CSS v4
- GSAP + ScrollTrigger, Lenis smooth scroll
- React Bits: SplitText, Galaxy, SpotlightCard, GlareHover, ScrollVelocity, Magnet, ScrollReveal
- WebGL particle star ported from the original site

## Features

- Hero with the assembling particle star (follows the mouse, scatters on scroll)
- Collections bento grid with parallax, scroll-velocity marquee
- Pinned horizontal "Popular" row on desktop, swipe row on mobile
- Catalog with category filters and a quick-view modal
- Cart with gift wrap; orders go to Telegram or WhatsApp as a prefilled message
- RU / UZ switch, respects `prefers-reduced-motion`

## Run

```bash
npm install
npm run dev
```

Build: `npm run build`, preview: `npm run preview`.

Product data lives in `src/shop-data.json`.
