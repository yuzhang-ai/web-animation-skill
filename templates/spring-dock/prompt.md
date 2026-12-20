# Spring record dock

**Effect:** A row of record sleeves makes space around the pointer. Select with a click, touch or keyboard to open the larger print and slide a record out of it.

**Use it for:** media selectors, tool launchers, portfolio navigation.

## Prompt

```
Create a keyboard-accessible record dock with original artwork.
- Measure the fixed rail and weight neighboring icons with a cosine falloff. Feed each target into a persistent Motion springValue.
- Distribute the extra width on both sides. Keep fixed button slots and one pressed selection.
- Let touch and keyboard select directly. Turn off magnification and record travel for reduced motion.
Start from templates/spring-dock/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `.68` | Peak additional scale |
| `1.58` | Influence radius in button widths |
| `stiffness, damping` | Spring response and overshoot |

## Pitfalls

- Measuring a moving icon on every frame makes the target drift. Read the fixed rail instead.
- Hover alone excludes touch and keyboard users. Keep real selection buttons.
