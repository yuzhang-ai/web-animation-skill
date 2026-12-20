# Point-origin iris

**Effect:** Tap anywhere in the illustration. A circular reveal travels to the most distant corner as the sun becomes a crescent and the river changes colour.

**Use it for:** theme switches, scene changes, full-screen reveals.

## Prompt

```
Build an interruptible day and night switch with an inline SVG landscape.
- Use a native button and change the semantic state in the View Transition update callback.
- Reveal the new root snapshot with a circle from the pointer, or from the visible button for keyboard activation. Calculate the farthest corner.
- Skip an outdated transition on a second action and apply the latest state directly for reduced motion or missing support.
Start from templates/iris-transition/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `radius` | Distance to the farthest corner |
| `duration` | Reveal time in milliseconds |
| `--top, --edge` | Sky gradient stops in each state |

## Pitfalls

- A fixed radius misses the far corner when the user clicks near an edge.
- A skipped transition can reject ready. Handle that path and preserve the latest scene.
