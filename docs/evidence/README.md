# Evidence

## Captures

**Before** — The initial repository had no screen.

**After** — The collection displays ten records across three shelves. Focusing on Days Before Rodeo reveals the cover inside the red anniversary sleeve.

![Desktop collection at 1440 × 940](desktop.webp)

![Mobile collection at 390 × 844](mobile.webp)
![Days Before Rodeo in the focused view](deluxe.webp)

## Surfaces

| Surface            | Reached | Proof                                                                        |
| ------------------ | ------- | ---------------------------------------------------------------------------- |
| Language           | Yes     | The interface uses French throughout the desktop and phone layouts.          |
| Desktop            | Yes     | The desktop capture shows the three shelves and navigation in Chrome.        |
| Phone              | Yes     | The 390 px capture shows the same ten records in a simulated viewport.       |
| Reduced motion     | Yes     | The focused cover was rendered with reduced motion enabled.                  |
| Reverse navigation | Yes     | Unit tests cover wrapping in both directions and clamping zoom at both ends. |
| Offline            | No      | The app has no offline mode or write operations.                             |
| API contracts      | No      | The collection is local and has no server endpoints.                         |

The tests cover navigation logic and shelf layout. Physical touch devices and browsers other than Chrome remain unverified.
