---
name: site-interactions
description: Implement or verify the mobile hero, corner shelf, record gestures, locale navigation and non-3D reading paths on Nolan's site.
---

# Check one visitor journey

Read the [design brief](../../../docs/design.md) and [interaction table](../../../docs/product.md). Pick the relevant journey and its way back.

- For the hero, test the long surname and employer line at 360 × 800 in both languages. Check the first HTML response and the reduced-motion state before evaluating lighting.
- For a disc, test state transitions independently of the renderer. Preserve the active side and focus across inspection. Compare opening by name with opening from the shelf.
- For gestures, test a vertical drag beginning on the artwork before testing horizontal selection. Verify the same actions with the keyboard and graphics unavailable.

Cover state changes with unit tests and run `pnpm ready`. Report manual observations separately.
