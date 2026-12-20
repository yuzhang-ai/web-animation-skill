# Depth scroll gallery

**Effect:** Each page of scroll advances by one print. Posters alternate left and right in perspective. The arrow controls move one step and wrap at the ends.

**Use it for:** portfolio walkthroughs, exhibition microsites, editorial sequences.

## Prompt

```
Create a scrollable exhibition of five print studies in document order.
- Enhance a flat gallery with a sticky stage and a registered progress number driven by a CSS scroll timeline.
- Place alternating prints at different depths and fade outgoing artwork before it crosses the camera.
- Keep a one-print-per-viewport list in reduced motion and unsupported browsers. Include labelled previous and next buttons.
Start from templates/depth-gallery/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `--lens` | Perspective distance and the step between prints |
| `--art` | Width of a foreground print |
| `--progress` | Timelined index from zero to the final print |

## Pitfalls

- For N prints, use N−1 viewport heights of travel and the same final timeline index.
- Never intercept the wheel to simulate inertia. Preserve normal scrolling, touch and keyboard navigation.
