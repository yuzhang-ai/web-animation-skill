# Hinged swatch fan

**Effect:** A fan deck folds toward its hinge. The selected swatch lifts forward and its hex code stays available when the deck is closed.

**Use it for:** colour pickers, material samples, layered menus.

## Prompt

```
Build a fan of colour samples around a shared pivot.
- Give each card a real button at its exposed tip. Display the selected hex value as selectable text.
- Animate angles and selection offsets with Anime.js v4, staggering from the centre on open. Cancel the outgoing motion before retargeting.
- Disable covered controls while folded. Keep selection and final poses functional without the library or when motion is reduced.
Start from templates/swatch-fan/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `palettes` | Named arrays of seven swatches |
| `21` | Degrees between cards |
| `stagger(38)` | Milliseconds between starts |

## Pitfalls

- Use a common pivot before translating the selected card along its local axis. Otherwise the pin orbits.
- Hidden overlapping buttons should leave the tab order as soon as folding starts.
