---
name: "RetailFlow Enterprise Light"
description: "An exclusively light-mode, precision-engineered enterprise SaaS design system for retail billing, inventory management, supplier coordination, and AI sales intelligence."
---

## Overview

RetailFlow's visual language is built for high-trust, high-throughput retail operations. Drawing inspiration from Linear's typographic precision, Stripe's financial hierarchy, and Square's POS clarity, the system uses an exclusively light, neutral canvas (`#F7F8FC`) with crisp white operational surfaces (`#FFFFFF`) and restrained indigo (`#5046E5`) and violet (`#7C3AED`) accents.

Every surface, border, and typographic token prioritizes operational efficiency, scannability, and financial accuracy. There is no dark mode; all views—including authentication, POS terminals, analytics dashboards, and 3D product illustrations—maintain a bright, airy, commercially mature light-mode aesthetic.

### Do's and Don'ts

- **Do** use light surfaces (`surface`, `background`, `surface-variant`) exclusively across every screen and illustration backdrop.
- **Do** use `tabular-nums` on all currency values, quantities, percentages, timestamps, and table columns.
- **Do** use `font-mono` (`mono-md`, `mono-sm`) for SKUs, invoice numbers, transaction IDs, barcodes, and PO numbers.
- **Do** reserve `primary` (`#5046E5`) for primary CTAs, active navigation states, and focused inputs.
- **Don't** include dark mode classes, theme toggles, dark sidebars, or dark gradients.
- **Don't** use `backdrop-blur`, glassmorphism, neon glows, emoji icons, or decorative gradients on data cards.
- **Don't** place large illustrations behind operational tables, forms, or POS product grids.

## Colors

The palette allocates roughly 75% to white and neutral surfaces, 15% to soft grey-tinted backgrounds and borders, 7% to indigo/violet brand accents, and 3% to semantic status indicators.

```yaml
colors:
  primary: "#5046E5"
  on-primary: "#FFFFFF"
  primary-hover: "#4338CA"
  primary-active: "#3730A3"
  primary-container: "#EEF2FF"
  on-primary-container: "#3730A3"
  secondary: "#7C3AED"
  on-secondary: "#FFFFFF"
  secondary-container: "#F5F3FF"
  on-secondary-container: "#5B21B6"
  background: "#F7F8FC"
  on-background: "#111827"
  surface: "#FFFFFF"
  on-surface: "#111827"
  surface-variant: "#F8F9FC"
  on-surface-variant: "#475569"
  surface-hover: "#F1F3F9"
  muted: "#64748B"
  outline: "#E2E5EC"
  outline-variant: "#E8EAF0"
  outline-focus: "#6366F1"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#F0FDF4"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFFBEB"
  on-warning-container: "#78350F"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEF2F2"
  on-error-container: "#7F1D1D"
  info: "#2563EB"
  on-info: "#FFFFFF"
  info-container: "#EFF6FF"
  on-info-container: "#1E3A8A"
```

## Typography

**Inter** serves as the primary interface and display typeface for clean legibility at high data densities. **JetBrains Mono** handles SKUs, invoice numbers, barcodes, and transaction identifiers. All numeric financial data uses tabular numerals (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first enterprise SaaS layout built on an 8px spacing grid (with 4px micro-steps). The persistent left sidebar is 248px wide (72px collapsed) on a crisp `#FFFFFF` surface, paired with a 64px top navigation bar and 24px–32px main workspace padding. The POS terminal uses a 65% / 35% split between product discovery and the active cart.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through tonal contrast (`#F7F8FC` canvas vs `#FFFFFF` cards) and crisp 1px borders (`#E8EAF0` subtle, `#E2E5EC` standard). Shadows are ultra-restrained (`0 1px 2px rgba(17, 24, 39, 0.04)` for cards and `0 8px 24px rgba(17, 24, 39, 0.08)` for modals and drawers). Never use heavy drop shadows or frosted-glass blurs.

## Shapes

Controlled, modern SaaS geometry: 6–8px for compact controls and inputs, 12px for standard cards and panels, 16px for modals and drawers, and full pills for status badges and category chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and purposeful (150ms–250ms), animating only `transform`, `opacity`, and `color`. Interactive controls respond within 150ms; drawers and modals enter over 220ms with smooth deceleration. No bouncing, pulsing, or decorative looping animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and operationally precise. Avoid marketing hype ("Seamlessly", "Revolutionize") inside dashboards.
- **Capitalisation:** Sentence case for headings, labels, table headers, and buttons; uppercase reserved only for micro-identifiers or SKU prefixes.
- **Action Labels:** Use clear verb-object labels (`Start New Sale`, `Create Purchase Order`, `Approve Restock`, `Export CSV`).
- **Numbers & Dates:** Format currency with two decimal places and `tabular-nums` (`$1,482.50`), percentages with one decimal (`+12.4%`), and timestamps in concise local format (`Dec 31, 2026 · 09:42 AM`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
