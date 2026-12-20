# Fluted glass lens

**Effect:** A movable glass tile refracts a print of waves or dunes. Its rounded edge, surface grooves and color dispersion bend a Canvas texture in a single WebGL pass. Swap the print without resetting the lens. Arrow keys move it horizontally.

**Use it for:** poster interactions, material selectors, editorial hover details.

## Prompt

```
Build a movable glass lens over an original procedural print. Keep the source canvas visible if WebGL 2 is unavailable.
- Use a rounded box distance field in aspect-correct coordinates. Bend sampling near the rim, add periodic grooves, and vary RGB sampling slightly for a prism.
- Reuse the shader when swapping artwork. Upload the source when the art or size changes and render on demand. Keep the selected finish and position.
- Use a range input for keyboard control and separate buttons for lens finish and artwork.
- Under reduced motion snap directly to the user position. Show the original print on context loss and rebuild GPU resources on restoration.
Start from templates/glass-lens/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `print()` | Draw your own artwork here. Compare the two prints to see what the lens does to lines and solid shapes. |
| `halfSize` | Lens width and height relative to the shorter side |
| `q.x * 28.` | Flute frequency |
| `dispersion` | RGB separation in each mode |

## Pitfalls

- The shader samples one texture. It cannot directly bend arbitrary content behind the canvas.
- A cross-origin image without CORS approval cannot be uploaded as a WebGL texture.
- Recreate both the texture and program after context loss. Test with WebGL disabled too.
