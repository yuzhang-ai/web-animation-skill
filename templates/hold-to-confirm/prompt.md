# Hold to confirm

**Effect:** The fill tracks elapsed time. Reaching the end arms the button, releasing inside archives the demo draft, and Undo brings it back. A second route needs no timed input.

**Use it for:** reversible bulk actions, archive confirmations, touch and keyboard controls.

## Prompt

```
Create a hold-to-confirm button for a reversible local archive demo.
- Capture one pointer. Show elapsed progress and an explicit release cue at 1000ms. Commit once on release inside the button.
- Abort on early release, pointer exit, cancellation, lost capture, Escape, blur or tab hide. Support Space and Enter without auto-repeat.
- Include a second confirmation path without a timer and an undo action. Announce stable states. Under reduced motion replace the animated fill with text.
Start from templates/hold-to-confirm/index.html.
```

## Knobs

| Knob | Effect |
|---|---|
| `duration` | Hold threshold in milliseconds |
| `--signal` | Fill and folder color |
| `setMode()` | Messages and reversible local states |

## Pitfalls

- Do not commit on pointer down or when a timer fires. Test release outside and late `click` events.
- Provide a path without time pressure. A long press alone excludes some people.
- This is local state. Wait for a real archive response before announcing success in a product.
