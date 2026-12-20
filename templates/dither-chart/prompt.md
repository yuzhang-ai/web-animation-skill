# Dithered elevation chart

**Effect:** Two sample trails share the same distance and elevation scales. A fixed Bayer matrix turns changing elevation into a printed ridge, while a keyboard-accessible range reads each sample.

**Use it for:** route profiles, scrubbable time series, retro dashboards.

## Prompt

```
Build a two-tone dithered elevation profile in Canvas 2D. Use representative sample data with an explicit label.
- Resample two routes at the same distances. Interpolate the current samples to the next route over 540ms, including mid-transition changes.
- Compare each pixel against a fixed 4 by 4 Bayer threshold. Cache the field and draw the read head separately.
- Overlay a range input for touch and keyboard. Keep the metre readout and aria-valuetext in sync with the visible sample. Settle immediately for reduced motion.
Start from templates/dither-chart/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `routes` | Metres sampled at equal distances |
| `bayer` | Ink pattern and contrast |
| `pixel` | Logical size of each printed dot |
| `--ridge` | Ink in each theme |

## Pitfalls

- Random thresholds cause crawling pixels. Anchor the matrix to the plot.
- Align distances and domains before interpolating. Changing scales can reverse the story.
- Use HTML for the value. The canvas does not expose individual data points.
