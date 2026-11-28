<div align="center">

<img src="docs/media/hero.webp" alt="Icicle lights swaying in the wind below a Christmas garland" width="100%">

# 🎄 Christmas Lights

**Realistic icicle lights and pine garlands for any HTML element.**<br>
Add a class to a `div`. That's it.

[![tests](https://github.com/ZachrissonDev/christmas-lights/actions/workflows/test.yml/badge.svg)](https://github.com/ZachrissonDev/christmas-lights/actions/workflows/test.yml)
![zero dependencies](https://img.shields.io/badge/dependencies-0-2ea44f)
![vanilla JavaScript](https://img.shields.io/badge/vanilla-JavaScript-f7df1e)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**[✨ Live demo](https://zachrissondev.github.io/christmas-lights/demo/)** · [Quick start](#-quick-start) · [Gallery](#-gallery) · [Reference](#-reference) · [JavaScript API](#-javascript-api) · [CSS-only](#-css-only-version) · [Tests](#-tests) · [▶ Video tour](docs/media/tour.mp4)

</div>

```html
<script src="christmas-lights.js"></script>

<div class="christmas-lights cl-garland cl-cascade">
  Your login, header or card
</div>
```

## ✨ Features

- 💡 **Icicle strands** of uneven length, with wire, glow and star-shaped sparkles
- 🌲 **Pine garlands** with baubles (glossy, matte, glitter) and their own little lights
- 🖼️ **Frame mode** that wraps a garland around an element, following its rounded corners
- 🎬 **Six animations** plus a drop-in effect and wind
- 🎨 **Ten color palettes**, or any CSS colors you like
- 🧩 **Configured with classes and `data-` attributes**: no JavaScript to write
- ⚛️ **SPA friendly**: elements added, removed, resized or re-classed are picked up automatically
- 🪶 **One file, zero dependencies**
- ♿ **Considerate**: clicks pass through, decoration is hidden from screen readers, and `prefers-reduced-motion` is respected
- 🔋 **Light on resources**: one shared animation loop (~30 fps), off-screen elements pause, garlands are painted once

## 📸 Gallery

### Garland frame around a login card

<div align="center">
<img src="docs/media/login-frame.webp" alt="Login card framed by a garland with gold and silver baubles" width="600">
</div>

```html
<div class="christmas-lights cl-garland cl-frame cl-cascade cl-baubles-gold-silver"
     data-length="62" data-thickness="38">
```

### Animations

<img src="docs/media/animations.webp" alt="Twinkle, cascade, sequence, wave, breathe and steady animations" width="100%">

### Wind

Add `cl-wind` and the strands sway, more at the tips than at the top. It combines with any animation.

<img src="docs/media/wind.webp" alt="No wind, cl-wind, and cl-wind with data-wind-strength 3" width="100%">

```html
<div class="christmas-lights cl-wind cl-warm" data-length="220">
```

With a garland, the garland stays put and the strands move below it:

```html
<div class="christmas-lights cl-garland cl-wind cl-twinkle" data-droop="26" data-swags="3">
```

`data-wind-strength` sets how far they move and `data-speed` how fast. With a strong wind, raise
`data-margin` so the outer strands are not clipped at the edges.

### Drop-in effect

<img src="docs/media/drop-in.webp" alt="Strands unrolling as they appear" width="100%">

```html
<div class="christmas-lights cl-drop-in cl-steady" data-length="170">
```

### Color palettes

<img src="docs/media/palettes.webp" alt="Six of the color palettes" width="100%">

### Light backgrounds

The default colors are made for dark pages. On a white or light one, add `data-style="light"`:
brighter branches, pale unlit bulbs, softer shadows and halos, and a wire you can actually see.

<img src="docs/media/light-style.webp" alt="Garland frame on white, default colors above and data-style light below" width="100%">

```html
<div class="christmas-lights cl-garland cl-frame" data-style="light">
```

If your app has a theme switch, change the attribute and it redraws on its own.

### Garland styles

<img src="docs/media/garlands.webp" alt="Swag garland with red baubles, snowy garland and thick multicolor garland" width="100%">

## 🚀 Quick start

**1. Get the file.** Copy [`src/christmas-lights.js`](src/christmas-lights.js) into your project, or load it from jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/ZachrissonDev/christmas-lights@main/src/christmas-lights.js"></script>
```

**2. Add the class** `christmas-lights` to a container (`div`, `header`, `section`…), plus any modifiers:

```html
<div class="christmas-lights cl-twinkle cl-red-green" data-length="100">...</div>
```

**3. Try the playground:** use the [live demo](https://zachrissondev.github.io/christmas-lights/demo/), or open [`demo/index.html`](demo/index.html) locally. Move the controls and copy the generated HTML.

### Using a framework

The library touches the DOM, so load it on the client. It then watches for elements on its own.

<details>
<summary><b>React / Next.js</b></summary>

```jsx
import { useEffect } from 'react';

export default function Login() {
  useEffect(() => { import('./christmas-lights.js'); }, []);
  return <div className="christmas-lights cl-garland cl-frame">...</div>;
}
```
</details>

<details>
<summary><b>Vue</b></summary>

```vue
<script setup>
import { onMounted } from 'vue';
onMounted(() => import('./christmas-lights.js'));
</script>

<template>
  <div class="christmas-lights cl-cascade">...</div>
</template>
```
</details>

<details>
<summary><b>Angular</b></summary>

```ts
// main.ts
import './christmas-lights.js';
```

```html
<div class="christmas-lights cl-cascade">...</div>
```
</details>

## 📚 Reference

Every modifier goes next to the `christmas-lights` class. Defaults are in **bold**.

### Lights

| Group | Classes |
|---|---|
| Animation | **`cl-twinkle`**, `cl-cascade`, `cl-sequence`, `cl-wave`, `cl-breathe`, `cl-steady` |
| Palette | **`cl-multicolor`**, `cl-warm`, `cl-cool`, `cl-white`, `cl-gold`, `cl-rgb`, `cl-red-green`, `cl-red-white`, `cl-blue-white`, `cl-red-green-gold` |
| Side | **`cl-top`**, `cl-bottom`, `cl-left`, `cl-right` |
| Position | inside the element by default; `cl-outside` hangs them outside |
| Length | `cl-short`, `cl-long` |
| Density | `cl-dense`, `cl-sparse` |
| Bulb size | `cl-small`, `cl-large` |
| Speed | `cl-slow`, `cl-fast` |
| Wire | `cl-green-wire`, `cl-no-wire` |
| Effects | `cl-drop-in`, `cl-wind`, `cl-color-per-strand`, `cl-reverse`, `cl-no-sparkle` |
| State | `cl-off`, `cl-always-animate` |

| Attribute | Description | Default |
|---|---|---|
| `data-colors` | Your own colors: `"red, #0f0, rgb(0,80,255)"` | palette |
| `data-length` | Longest strand, px | `80` |
| `data-spacing` | Distance between strands, px | `22` |
| `data-bulb-spacing` | Distance between bulbs, px | size × 4.6 (min 9) |
| `data-size` | Bulb radius, px | `3` |
| `data-speed` | Speed multiplier; `0` stops | `1` |
| `data-wind-strength` | How far `cl-wind` moves the strands (multiplier) | `1` |
| `data-margin` | Free space at both ends of the wire, px | follows `border-radius` |
| `data-offset` | Moves the decoration out of the element, px (negative: inward) | `0` |
| `data-z-index` | `z-index` of the canvas | `1` |
| `data-style` | `light` for light backgrounds, `dark` for dark ones | `dark` |

### Garland

Add `cl-garland`. Pine branches take the place of the horizontal wire, and the strands hang from them.

| Class | Description |
|---|---|
| `cl-frame` | Wraps the garland all around the element |
| `cl-no-strands` | Garland only, no icicles |
| `cl-thin-garland`, `cl-thick-garland` | Thickness presets |
| `cl-swags` | Hangs in curves (also works without a garland) |
| `cl-snowy` | Snow-tipped branches |
| `cl-baubles-red`, `-gold`, `-silver`, `-gold-silver`, `-red-gold`, `-red-silver`, `-blue-silver`, `-multicolor` | Bauble sets (default: red, gold and silver) |
| `cl-no-baubles` | No baubles |
| `cl-no-garland-lights` | No lights on the garland |

| Attribute | Description | Default |
|---|---|---|
| `data-thickness` | Garland thickness, px | `36` |
| `data-foliage` | Branch color | `#2c7a34` |
| `data-baubles` | Your own bauble colors. Names: `red`, `wine`, `gold`, `silver`, `blue`, `green`, `white`, `purple`, `pink`, `orange`, `copper`, or any CSS color | set |
| `data-finish` | `mixed`, `glossy`, `matte`, `glitter` | `mixed` |
| `data-bauble-size` | Bauble radius, px | thickness × 0.25 |
| `data-bauble-spacing` | Distance between baubles, px | thickness × 1.25 |
| `data-garland-colors` | `warm`, `white`, `multicolor`, any palette name, `strands` (same as the icicles) or a color list | `warm` |
| `data-garland-light-spacing` | Distance between garland lights, px | `17` |
| `data-garland-light-size` | Garland light radius, px | `2.2` |
| `data-garland-animation` | `twinkle`, `steady`, `sequence`, `wave`, `breathe` | `twinkle` |
| `data-droop` | How far the swags hang, px | `0` (`36` with `cl-swags`) |
| `data-swags` | Number of curves | based on width |

#### Recipes

```html
<!-- garland straddling the top edge of a card, with icicles -->
<div class="christmas-lights cl-garland cl-cascade" data-offset="24">

<!-- a single hanging swag -->
<div class="christmas-lights cl-garland cl-no-strands cl-baubles-red"
     data-thickness="52" data-droop="60" data-swags="1">

<!-- frame only -->
<div class="christmas-lights cl-garland cl-frame cl-no-strands">

<!-- lights hanging below a header -->
<header class="christmas-lights cl-bottom cl-outside cl-wind">
```

In frame mode the garland is centered on the border, and `cl-outside`, the side classes and `data-droop` do not apply.

## 🧠 JavaScript API

Optional: classes are enough for most cases.

```js
// camelCase options become data attributes: baubleSize -> data-bauble-size
ChristmasLights.init('#login', {
  classes: 'cl-garland cl-cascade',
  colors: ['red', 'white'],
  length: 120,
  baubleSize: 12,
});

ChristmasLights.refresh();          // redraw everything
ChristmasLights.destroy('#login');  // remove one
ChristmasLights.destroy();          // remove all
ChristmasLights.palettes;           // built-in palettes
```

`init` and `destroy` accept a CSS selector or an element.

## 🎨 CSS-only version

Can't run JavaScript? [`src/christmas-lights.css`](src/christmas-lights.css) is a simpler take: a repeating pattern that glows or cascades. No garlands or sparkles.

```html
<link rel="stylesheet" href="christmas-lights.css">
<div class="christmas-lights-css christmas-lights-css--cascade">...</div>
```

| | |
|---|---|
| Palettes | `--warm`, `--cool`, `--red-green`, `--red-white`, `--blue-white`, `--red-green-gold` |
| Modifiers | `--below`, `--cascade`, `--steady`, `--slow`, `--fast` |
| Custom colors | `style="--cl-c1:#f0f; --cl-c2:#0ff; --cl-c3:#ff0; --cl-c4:#fff"` |

(Prefix each with `christmas-lights-css`.) It uses the element's `::before` and `::after`.

## 🩺 Troubleshooting

| Problem | Fix |
|---|---|
| Lights don't move | Your system has animations turned off (`prefers-reduced-motion`). Add `cl-always-animate` if you want to override it. |
| Decoration is cut off | The element or a parent has `overflow: hidden`. Wrap the element and put the classes on the wrapper, with the same size and `border-radius`. |
| Lights cover my content | Add padding, or lower `data-length` / `data-thickness`. |
| Dark edges or washed out on a white page | Add `data-style="light"`. |
| Nothing on an `input` or `img` | Use a container element. |

An element with `position: static` is switched to `relative` while decorated.

## 🧪 Tests

End-to-end tests run in a real browser with [Playwright](https://playwright.dev). They cover initialization, dynamic content, every side and frame layout, each animation, reduced motion, options, the JavaScript API, the CSS-only version and the demo page.

```bash
npm install
npx playwright install chromium
npm test
```

The suite currently targets Chromium.

## 🛠️ Development

```
src/      the library (JavaScript) and the CSS-only version
demo/     interactive playground
test/     Playwright tests
tools/    CSS generator and media recorder
docs/     animations used in this README
```

```bash
npm run build:css   # regenerate src/christmas-lights.css from tools/build-css.js
npm run media       # re-record docs/media (needs ffmpeg)
```

There is no build step for the JavaScript: edit `src/christmas-lights.js` and reload the demo.

Issues and pull requests are welcome. Please run `npm test` before opening one.

## 📄 License

[MIT](LICENSE) © czachrisson

<div align="center">

**Happy holidays! 🎅**

</div>
