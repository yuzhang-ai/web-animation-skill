# Rolling price digits

**Effect:** Pick a print quantity and the quote changes immediately. Dollars and cents roll independently while the decimal point stays put, even across a thousands separator.

**Use it for:** pricing calculators, checkout totals, live counters.

## Prompt

```
Make a live estimate with one rolling reel per digit.
- Calculate in minor units and use Intl.NumberFormat.formatToParts to keep separators and symbols outside the reels.
- Index from the smallest place. Interrupt each roll from its visible fractional position and follow the direction of the total.
- Announce one final formatted amount with the quantity. Skip motion when reduced.
Start from templates/rolling-number/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `unitCents` | Unit price in cents |
| `540 + 45 * i` | Milliseconds per reel, from right to left |
| `format` | Locale and currency, sized here for US dollars |

## Pitfalls

- Tracking by string index shifts the cents when a comma appears. Key only numeric places.
- Do not stream transitional values to a live region. Announce the committed total once per choice.
