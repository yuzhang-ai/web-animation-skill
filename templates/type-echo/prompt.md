# Kinetic type echoes

**Effect:** Ten layers of live SVG text unfold at a small offset. The solid front face lands last and the outlines remain visible when the animation stops.

**Use it for:** event identities, type specimens, campaign headlines.

## Prompt

```
Build a kinetic type poster with a short selectable headline.
- Keep one live heading. Hide the decorative SVG copies from assistive technology.
- Fan the outlines behind the solid face and use one GSAP timeline for staggered lifts.
- Kill the old timeline on a new selection. Render the final composition directly if motion is reduced or GSAP is unavailable.
Start from templates/type-echo/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `count` | Number of ink layers |
| `shear` | Slant for each word |
| `i * .048` | Delay between impressions |

## Pitfalls

- Long words get squeezed by a fixed textLength. Adjust the viewBox and letter spacing with the actual font.
- An outgoing timeline can overwrite the new word’s transform. Stop it before changing the glyphs.
