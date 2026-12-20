# Comic switch

**Effect:** A native checkbox supplies the state. A slanted pill compresses on press and a lightning bolt lands with a burst of ink and a quick zoom of the printed rays.

**Use it for:** playful toggles, sound or game settings, comic interfaces.

## Prompt

```
Build a comic-style switch around a real checkbox with a stable accessible name.
- Drive the word, ink, and thumb from :checked. Squash on press and give the thumb a short overshoot.
- On change, emit tapered marks from the destination for about 450ms. Mirror them on reversal and cancel the previous burst.
- Keep touch, focus, Space, and a forced-colors checkbox. Under reduced motion switch immediately without the burst.
Start from templates/comic-switch/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `--pop` | Ink for the active track and marks |
| `.thumb` | Travel and overshoot |
| `burst()` | Fan angle, lengths and timing |

## Pitfalls

- Listen to `change` once. Combining label clicks and pointer handlers can toggle twice.
- Keep the accessible name fixed. The checkbox already conveys on and off.
- Remove old marks on interruption as well as completion.
