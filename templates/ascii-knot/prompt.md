# ASCII knot

**Effect:** A 3D curve carries a thick tube through a grid of characters. The nearest surface at each cell determines its brightness and glyph. Move the pointer to steer the knot, change its shape or pause.

**Use it for:** terminal-style heroes, creative coding studies, type-led 3D graphics.

## Prompt

```
Render a rotating torus knot in a canvas with monospaced ASCII glyphs.
- Sweep a tube along a sampled 3D curve. Store the nearest depth and shade per grid cell before drawing each character once.
- Map directional and rim light to a sparse-to-dense glyph ramp. Rebuild the grid on resize, cap pixel ratio and integrate rotation by elapsed time.
- Offer two knot choices, pointer steering and pause. Stop outside the viewport and start with a still under reduced motion.
Start from templates/ascii-knot/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `glyphs` | The ramp from low to high ink coverage |
| `segments` | Number of curve samples |
| `cell` | Grid spacing in CSS pixels |
| `loops` | Number of lobes in the knot |

## Pitfalls

- Drawing in path order hides front strands. Reset depth to negative infinity each frame.
- Keep cells square even though glyphs are taller than they are wide.
- Pause and off-screen suspension are independent. Returning to a tab must respect a manual pause.
