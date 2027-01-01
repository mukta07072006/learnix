# Learnix Design System

Rebuilt from zero from the UI reference screenshot + Blueprint §11.
The reference is a payment SaaS page; we take its **style**, not its subject.
Floating cards show Learnix's own flow: teacher available -> price -> live session.

## Reference traits carried over
- Saturated blue gradient hero panel, rounded ~40px, faint white grid, light from top
- Glass pill navigation; eyebrow pills with a dot before every section
- Huge tight Poppins headline, one inline icon badge, pill search bar with dark button
- White glass floating cards with deep soft blue shadows
- White sections, centred headings with one blue accent word
- Three-card rows with the centre card elevated in blue
- Centred invoice-style card for pricing/guarantee
- Floating pill chips for safety; split "within minutes" section
- Radius 24-32px cards, pill buttons/chips, generous whitespace

## Blueprint rules that override the reference
- No invented social proof: no fake user counts, logos or testimonials
- Price visible before any commitment; verified badge wherever a teacher appears
- Guarantee line at the exact payment moment; balance always with history
- Student camera off by design; recording + report always visible in the room
- Mobile-first, one-handed, light enough for patchy 3G (no canvas/WebGL hero)
- Bangla is core: Hind Siliguri loaded, Bangla copy in onboarding moments

## Tokens (app/globals.css)
- Brand: 50 #eef5ff · 100 #d9e9ff · 300 #a9cbff · 500 #0b6bff · 700 #0047c7
- Navy #0a1f3d · Surface #f4f8ff · Muted #5b6b82
- Success #1f8a5a · Warning #d98c3f · Danger #c24949
- Type: Poppins headings, Inter body, Hind Siliguri Bangla
- Utilities: .blue-panel .blue-grid .glass-card .soft-card .eyebrow-pill
  .btn-primary .btn-ghost .chip .field .rise-in
- Primitives: components/design/ui.tsx, components/design/TeacherCard.tsx

## Screen map
Landing -> Auth (OTP) -> Student home (subject -> topic -> teachers)
-> Teacher profile -> Book (topic, slot, breakdown, consent, pay)
-> Sessions (join countdown) -> Room (live, recording, report)
-> Rate (stars + tap tags) · Wallet (balance + history + recharge)
Teacher: apply -> dashboard (availability, earnings, score reasons)
Admin: approvals, disputes, payouts, reconciliation
