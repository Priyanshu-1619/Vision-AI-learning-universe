# Design

<!-- impeccable:design-tokens 1 -->

## World

Cinematic Deep Space Astrophotography. Realistic curved Earth horizon viewed from orbit with thin electric-blue atmospheric glow, sunlight limb scattering, deep void space, starfields, nebulae, and high-precision instrument displays.

## Palette

### Primary Grounds
- Deep Space Black: `#03040A` (canvas ground)
- Void Black: `#000000` (deep background)
- Deep Navy: `#071329` (elevated workspace surfaces)
- Royal Navy: `#0B1F42` (interactive cards, panels, drawers)

### Accents
- Electric Cobalt Blue: `#2563EB` (primary interaction, key focus)
- Bright Electric Blue: `#38BDF8` (atmospheric limb glow, active indicators)
- Cyan: `#22D3EE` (data curves, mathematical highlights)
- Canary Yellow: `#FACC15` (sparingly used: milestones, active progress, golden highlights)

### Supporting & Hierarchy
- Foreground White: `#F8FAFC`
- Muted Slate: `#94A3B8`
- Subtle Slate Borders: `#1E293B`
- Border Highlight: `rgba(56, 189, 248, 0.25)`

## Typography

- Display / Headings: `Plus Jakarta Sans`, `Inter`, sans-serif (weights 600, 700, 800) with tight tracking (`-0.025em`)
- Body Reading: `Inter`, system-ui, sans-serif (15px-16px, line-height 1.65, measure 65-72ch)
- Monospace / Math / Code: `JetBrains Mono`, Menlo, monospace

## Surfaces & Depth

- Borders: 1px solid `#1E293B`
- Subtle Elevated Shadow: `0 8px 32px rgba(0, 0, 0, 0.65)`
- Atmospheric Limb Glow: `0 0 24px rgba(37, 99, 235, 0.18)`
- Radii: 8px for standard panels, 12px for primary stages, 24px for floating pills/badges

## Motion Grammar

- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` (smooth deceleration)
- Duration: 180ms - 280ms
- Purposeful transitions for drawer expansion, tab switches, and hover focus states. Reduced-motion respected.
