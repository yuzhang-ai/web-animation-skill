# Design references and adaptation notes

Start with [the effect index](CATALOG.md#find-an-effect) for runnable code. Use this page to understand why a particular technique fits. The links point to work by other designers, tutorials and API documentation. Each new example has its own composition, implementation and illustrative assets. See [credits](../THIRD_PARTY.md) for the separate list of adapted and inspired templates.

## From a reference to a working example

The [Moonvy resource directory](https://moonvy.com/blog/resources/) was a starting point for shader tools, illustration, typography, print textures and controls. X posts helped locate projects and compare approaches. A post can suggest a visual direction. Check the runnable example and the library's own documentation before choosing an API.

| Example | Reference or related work | What to keep when adapting it |
|---|---|---|
| [Fluted glass](glass-lens/) | [Paper Shaders](https://shaders.paper.design/fluted-glass) and [a glass study](https://x.com/bilalgursen777/status/2124533364283552065) | Bend the art under the lens. Keep the controls outside the shader and retain the original print as a fallback. |
| [Kinetic type](type-echo/) | [Antoine Wodniack’s type choreography](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) and [Codrops](https://x.com/codrops/status/2120089205338423328) | Turn a scroll sequence into a short selectable type specimen. Leave a readable, composed final frame. |
| [Exploded lens](exploded-lens/) | [Mechanical Pencil](https://mechanical-pencil.com/) and [an interactive product study](https://x.com/wheresryan22/status/2108948624004526516) | Separate distinct parts along their common axis. Fit the camera as the assembly opens, including in portrait orientation. |
| [Dither chart](dither-chart/) | [dither-kit](https://www.tripwire.sh/dither-kit), [print texture](https://x.com/grimcodes/status/2075780400199446966) and [a graph control](https://x.com/raunofreiberg/status/1661040013780611073) | Apply texture to the filled area, keep the readout sharp and derive it from the underlying samples. |
| [Comic switch](comic-switch/) | [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) and [the author’s post](https://x.com/crtvTeknologist/status/2131142097310806331) | Pair an immediate checked state with a brief burst of ink. The marks are disposable, the switch state is durable. |
| [Day and night](iris-transition/) | [Jhey Tompkins on View Transitions](https://x.com/jh3yy/status/2115951140521332909) and [MDN on snapshot readiness](https://developer.mozilla.org/en-US/docs/Web/API/ViewTransition/ready) | Start from the actual activation point. The farthest corner determines the radius. Test a second action before the first reveal finishes. |
| [ASCII knot](ascii-knot/) | [Andreas Gysin’s character work](https://x.com/andreasgysin/status/2124343681201152078) and [ascii.rest by @bas3line](https://ascii.rest/) | Use a depth buffer to decide what is visible at each cell. Scale the grid by the character’s actual width and height. |
| [Depth gallery](depth-gallery/) | [Codrops depth experiments](https://tympanus.net/Demos/DepthScrollEffects/index.html) and [the project post](https://x.com/codrops/status/2129831521976488025) | Keep the prints in reading order. Add perspective only where [scroll-driven animation](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) is available. |
| [Record dock](spring-dock/) | [Build UI’s dock](https://buildui.com/recipes/magnified-dock) and [spring motion](https://x.com/emilkowalski/status/2117240584897548326) | Use fixed hit areas and persistent springs. Let taps and keyboard activation select the record directly. |
| [Swatch fan](swatch-fan/) | Original palette interaction using [Anime.js staggering](https://animejs.com/documentation/utilities/stagger/) | Rotate around a single hinge. Make the exposed card tips actionable and preserve the selected colour when folded. |
| [Rolling prices](rolling-number/) | [NumberFlow](https://number-flow.barvian.me/) | Work from the least significant digit. Keep currency symbols and separators independent, and announce the final value once. |
| [Hold to confirm](hold-to-confirm/) | [Evil Buttons](https://www.evilbuttons.com/) and [a confirmation interaction](https://x.com/br1dge_/status/2105678557087424955) | Give the user a clear cancellation window and a second way to confirm without timing a gesture. Only simulate a local action in the demo. |

## Where existing templates still fit

| Brief | Existing starting points | Decision |
|---|---|---|
| Reveal, replace or decode a line of text | [Line reveal](split-text-reveal/), [split flap](split-flap-words/), [scramble](text-scramble/) | Choose by reading order. Use the echo treatment only when letterforms are the subject. |
| Respond to a press or indicate waiting | [Jelly button](jelly-button/), [Lottie like](lottie-like-button/), [conic ring](conic-ring/), [SVG spinners](svg-spinners/) | A brief press can acknowledge input. Tie progress and completion to the actual operation. |
| Change a page or reshape one object | [Shared grid](view-transition-grid/), [seam](seam-transition/), [UI morph](shape-morph-ui/), [Flubber](flubber-morph/), [curve comparison](motion-curves/) | Compare [seam transitions](https://x.com/codrops/status/2116144602465931717) and [shape changes](https://x.com/twoclipping/status/2103273003555402193). Keep an existing route when the subject and geometry match. |
| Navigate a collection | [Layout flip](scroll-layout-flip/), [drag track](drag-parallax-track/), [drum picker](scroll-drum-picker/), [marquee](infinite-marquee/) | For a [carousel](https://x.com/jh3yy/status/2093465874321563782), keep previous and next controls accessible. Reserve a continuous strip for secondary material. |
| Add cursor feedback or atmosphere | [Glow cards](glow-cards/), [goo trail](spring-goo-trail/), [ripple grid](stagger-ripple-grid/), [fluid cursor](fluid-cursor/), [flow field](flow-field-hero/), [fireworks](particle-fireworks/) | Match scale to purpose. Use a local highlight for focus and a bounded burst for a completed action. |
| Explain data, connections or spatial relationships | [Donut transition](donut-transition/), [motion path](motion-path-timeline/), [dot globe](dot-globe/), [iridescent blob](iridescent-blob/), [vertex blobs](vertex-blobs/) | Keep values and paths traceable. Choose a material study or abstract shape only for a decorative role. |
| Edit or export a scene | [Canvas editor](canvas-editor/), [GIF export](gif-export/) | Keep manipulation, rendering and frame sampling separate. Use [the export rule](../rules/export.md) for video. |

## Library decisions

- [Rive’s migration guidance](https://x.com/rive_app/status/2079974997204807781) led to separate [data-binding and legacy examples](../rules/rive.md). Use a real designer export for playback verification.
- Motion’s [view transitions](https://x.com/motiondotdev/status/2100212174413062260) and [Three.js integration](https://x.com/motiondotdev/status/2096956712062255282), along with [Anime.js’s adapter](https://x.com/JulianGarnier/status/2069100438301856024), are options for projects already using those packages. The camera example keeps its own on-demand renderer.
- Compare the [principles of animation](https://www.raphaelsalaja.com/library/12-principles-of-animation) with the [motion spec](../spec/motion.md). Distinguish expressive overshoot from controls whose value must remain exact.
