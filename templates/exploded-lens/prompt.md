# Exploded camera lens

**Effect:** A procedural camera lens separates along its optical axis. Change the viewing angle or stop at any separation. A schematic stands in when 3D is unavailable.

**Use it for:** product explainers, assembly guides, hardware configurators.

## Prompt

```
Build an explorable camera lens from five procedural Three.js groups.
- Use a shared optical axis, revolved ring profiles, radial grip details and a coated glass shader. Fit an orthographic camera to the current projection.
- Scrub with a labelled range input. Let one control reverse the assembly tween and offer drag and keyboard rotation.
- Render on demand, jump directly for reduced motion, and keep an SVG section visible when WebGL or the library is unavailable.
Start from templates/exploded-lens/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `home` | Assembled module positions along the optical axis |
| `1.49` | Additional separation per module |
| `yaw` | Inspection angle in degrees |

## Pitfalls

- Fitting only the assembled state cuts the end rings off on portrait screens. Fit the projected extent at the current angle.
- This is an illustrative model. Confirm geometry and tolerances with engineering data before using it for assembly instructions.
- Do not keep drawing a static model. Re-render after interaction, resize and context restoration.
