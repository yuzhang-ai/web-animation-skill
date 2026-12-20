# Rive

Choose Rive when a designer has authored a `.riv` file with interactive states. Confirm the artboard, state machine, properties, defaults and events with the designer. An HTML button should still own focus, keyboard activation and the accessible name.

## Choose the asset contract

For a new file, prefer [data binding](https://rive.app/docs/runtimes/data-binding) and a view model. Rive labels [state-machine inputs](https://rive.app/docs/editor/state-machine/inputs) as legacy. A file exposing only inputs still needs that path until the designer updates it.

The Web runtime added singular `stateMachine` in 2.41.0. Check the [Web parameters](https://rive.app/docs/runtimes/web/rive-parameters) and the version resolved by any React wrapper. Keep the old plural parameter only where an earlier runtime requires it. A state machine name, a state and a property path are separate names.

## React with data binding

This example expects a default view-model instance with a Boolean property called `saved`. The React control owns the value, even before the file loads. Pass the current setting to the asset when it becomes available.

```tsx
import { useEffect, useState } from "react";
import { useRive } from "@rive-app/react-canvas";

function SaveToggle() {
  const [saved, setSaved] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: "/save.riv",
    stateMachine: "Main",
    autoBind: true,
    autoplay: true,
  });
  useEffect(() => {
    const property = rive?.viewModelInstance?.boolean("saved");
    if (property) property.value = saved;
  }, [rive, saved]);

  return (
    <button type="button" aria-pressed={saved} onClick={() => setSaved(s => !s)}>
      <span aria-hidden="true" style={{ display: "inline-block", width: 32, height: 32, pointerEvents: "none" }}>
        <RiveComponent />
      </span>
      Save
    </button>
  );
}
```

Swap the placeholder file and names for the actual export. Use the [React binding hooks](https://rive.app/docs/runtimes/react/parameters-and-return-values) when state also flows back from the animation. For a one-shot trigger, call `rive?.viewModelInstance?.trigger("burst")?.trigger()` on the action. Do not fire it on every render.

## Browser setup and teardown

```js
import { Rive } from "@rive-app/canvas";

/** @param {HTMLCanvasElement} canvas @param {() => void} showFallback */
export function attach(canvas, showFallback) {
  let ready = false;
  let saved = false;
  const resize = () => { if (ready) player.resizeDrawingSurfaceToCanvas(); };
  const player = new Rive({
    canvas,
    src: "/save.riv",
    stateMachine: "Main",
    autoBind: true,
    autoplay: true,
    onLoad() {
      ready = true;
      resize();
      const property = player.viewModelInstance?.boolean("saved");
      if (property) property.value = saved;
      else showFallback();
    },
    onLoadError: showFallback,
  });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return {
    /** @param {boolean} value */
    setSaved(value) {
      saved = value;
      if (!ready) return;
      const property = player.viewModelInstance?.boolean("saved");
      if (property) property.value = value;
    },
    dispose() {
      ready = false;
      observer.disconnect();
      player.cleanup();
    },
  };
}
```

Keep the application’s current value available and apply it after load. Size the canvas in CSS before resizing its drawing surface. Prefer an app-provided still or a designer-authored reduced-motion state when the user requests less motion. Release the instance on unmount and avoid a second animation loop.

## Existing files with inputs

```js
// Run after load, using the exact state machine and trigger names in this file.
const inputs = player.stateMachineInputs("Main") ?? [];
const clicked = inputs.find(input => input.name === "clicked");
clicked?.fire();
```

In React, call `useStateMachineInput(rive, "Main", "clicked")` at component scope and call `.fire()` on the resulting trigger in the action handler once it exists. A Boolean or number input accepts `.value`. Check for a missing name and keep the action available if the animation cannot load.

## Handoff checks

- Verify the [playback settings](https://rive.app/docs/runtimes/state-machines) and property types against a real export. Test both initial states, repeated triggers, resizing, remounting and a failed load.
- Keep the app control as the source of truth for persistent actions. Report success only after the app confirms it.
- A timeline-only export can still be played with an older file contract. Confirm migration with the designer before changing that contract.
