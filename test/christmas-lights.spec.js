// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'src', 'christmas-lights.js');
const STYLES = path.join(ROOT, 'src', 'christmas-lights.css');

/** @type {string[]} */
let errors;

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});

test.afterEach(() => {
  expect(errors, 'no errors on the page').toEqual([]);
});

/** Renders `body` and loads the library. */
async function setup(page, body) {
  await page.goto('about:blank');   // a fresh window every time
  await page.setContent(`<style>body{margin:0;padding:100px;background:#000}
    .host{width:400px;height:300px}</style>${body}`);
  await page.addScriptTag({ path: SCRIPT });
}

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const canvases = (page, selector = '#a') => page.locator(`${selector} > canvas.cl-canvas`);
const pixels = (page) => page.evaluate(() => document.querySelector('#a > canvas').toDataURL());
const box = (page) => page.evaluate(() => {
  const host = document.querySelector('#a').getBoundingClientRect();
  const c = document.querySelector('#a > canvas').getBoundingClientRect();
  return { x: c.x - host.x, y: c.y - host.y, w: c.width, h: c.height };
});

async function expectAnimating(page) {
  const first = await pixels(page);
  await expect.poll(() => pixels(page)).not.toBe(first);
}

async function expectStill(page) {
  await page.waitForTimeout(200);
  const first = await pixels(page);
  await page.waitForTimeout(300);
  expect(await pixels(page)).toBe(first);
}

test.describe('initialization', () => {
  test('decorates elements with the class, without blocking clicks', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights"><button>go</button></div>');
    await expect(canvases(page)).toHaveCount(1);
    await expect(canvases(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(canvases(page)).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('#a')).toHaveCSS('position', 'relative');
    await page.getByRole('button', { name: 'go' }).click();
  });

  test('keeps an existing position', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights" style="position:absolute"></div>');
    await expect(page.locator('#a')).toHaveCSS('position', 'absolute');
  });

  test('follows elements added, rewritten and removed later', async ({ page }) => {
    await setup(page, '<main></main>');
    await page.evaluate(() => {
      document.querySelector('main').innerHTML = '<div id="a" class="host christmas-lights"></div>';
    });
    await expect(canvases(page)).toHaveCount(1);

    await page.evaluate(() => { document.querySelector('#a').innerHTML = '<p>new content</p>'; });
    await expect(canvases(page)).toHaveCount(1);

    await page.evaluate(() => document.querySelector('#a').classList.remove('christmas-lights'));
    await expect(canvases(page)).toHaveCount(0);
    await expect(page.locator('#a')).toHaveCSS('position', 'static');
  });

  test('redraws when the element is resized', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights"></div>');
    await page.evaluate(() => { document.querySelector('#a').style.width = '600px'; });
    await expect.poll(async () => (await box(page)).w).toBe(600);
  });

  test('draws once a hidden element is shown', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights" style="display:none"></div>');
    await page.evaluate(() => { document.querySelector('#a').style.display = 'block'; });
    await expect.poll(async () => (await box(page)).w).toBe(400);
  });
});

test.describe('layout', () => {
  const sides = {
    'cl-top': (b) => b.y === 0 && b.w === 400,
    'cl-top cl-outside': (b) => b.y === -b.h,
    'cl-bottom': (b) => b.y + b.h === 300,
    'cl-bottom cl-outside': (b) => b.y === 300,
    'cl-left': (b) => b.x === 0 && b.h === 300,
    'cl-left cl-outside': (b) => b.x === -b.w,
    'cl-right': (b) => b.x + b.w === 400,
    'cl-right cl-outside': (b) => b.x === 400,
  };
  for (const [classes, check] of Object.entries(sides)) {
    test(`places the canvas for ${classes}`, async ({ page }) => {
      await setup(page, `<div id="a" class="host christmas-lights ${classes}"></div>`);
      const b = await box(page);
      expect(check(b), JSON.stringify(b)).toBe(true);
    });
  }

  test('data-offset pushes the decoration outwards', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights cl-garland" data-offset="20"></div>');
    expect((await box(page)).y).toBe(-20);
  });

  test('cl-frame surrounds the element evenly', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights cl-garland cl-frame"></div>');
    const b = await box(page);
    expect(b.x).toBeLessThan(0);
    expect(b.y).toBe(b.x);
    expect(b.w).toBe(400 - 2 * b.x);
    expect(b.h).toBe(300 - 2 * b.y);
  });
});

test.describe('animation', () => {
  for (const name of ['twinkle', 'cascade', 'sequence', 'wave', 'breathe']) {
    test(`cl-${name} animates`, async ({ page }) => {
      await setup(page, `<div id="a" class="host christmas-lights cl-${name}"></div>`);
      await expectAnimating(page);
    });
  }

  for (const classes of ['cl-steady', 'cl-off']) {
    test(`${classes} stays still`, async ({ page }) => {
      await setup(page, `<div id="a" class="host christmas-lights ${classes}"></div>`);
      await expectStill(page);
    });
  }

  test('cl-wind moves otherwise steady lights', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights cl-steady cl-wind"></div>');
    await expectAnimating(page);
  });

  test('data-wind-strength="0" cancels the wind', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights cl-steady cl-wind" data-wind-strength="0"></div>');
    await expectStill(page);
  });

  test('data-speed="0" stops the animation', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights" data-speed="0"></div>');
    await expectStill(page);
  });

  test('garland lights animate without strands', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights cl-garland cl-no-strands"></div>');
    await expectAnimating(page);
  });

  test('respects prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await setup(page, '<div id="a" class="host christmas-lights cl-cascade"></div>');
    await expectStill(page);
  });

  test('cl-always-animate overrides prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await setup(page, '<div id="a" class="host christmas-lights cl-cascade cl-always-animate"></div>');
    await expectAnimating(page);
  });
});

test.describe('options', () => {
  /** Draws a static frame and returns it, so two configurations can be compared. */
  async function still(page, classes, attrs = '') {
    await setup(page, `<div id="a" class="host christmas-lights ${classes}" data-speed="0" ${attrs}></div>`);
    await page.evaluate(frame);
    return pixels(page);
  }

  const variations = [
    ['cl-warm'], ['cl-red-green'], ['', 'data-colors="rgb(255, 0, 200), #0ef"'],
    ['cl-garland'], ['cl-garland cl-snowy'], ['cl-garland cl-no-baubles'],
    ['cl-garland cl-baubles-gold'], ['cl-garland', 'data-baubles="blue, pink"'],
    ['cl-garland', 'data-finish="glitter"'], ['cl-garland', 'data-foliage="#d4a321"'],
    ['cl-swags'], ['cl-no-wire'], ['', 'data-length="150"'],
  ];
  for (const [classes, attrs] of variations) {
    test(`${classes} ${attrs || ''} changes the drawing`, async ({ page }) => {
      const plain = await still(page, classes.includes('cl-garland') ? 'cl-garland' : '');
      const changed = await still(page, classes, attrs);
      if (classes === 'cl-garland' && !attrs) {
        expect(changed).toBe(plain);   // same input, same drawing (seeded random)
      } else {
        expect(changed).not.toBe(plain);
      }
    });
  }

  for (const classes of ['', 'cl-garland']) {
    test(`data-style="light" changes ${classes || 'the strands'}, "dark" is the default`, async ({ page }) => {
      const plain = await still(page, classes);
      expect(await still(page, classes, 'data-style="dark"')).toBe(plain);
      expect(await still(page, classes, 'data-style="light"')).not.toBe(plain);
    });
  }

  test('switching data-style redraws', async ({ page }) => {
    const dark = await still(page, 'cl-garland');
    await page.evaluate(() => document.querySelector('#a').setAttribute('data-style', 'light'));
    await expect.poll(() => pixels(page)).not.toBe(dark);
  });

  test('ignores invalid colors', async ({ page }) => {
    const expected = await still(page, '', 'data-colors="red"');
    const actual = await still(page, '', 'data-colors="red, not-a-color"');
    expect(actual).toBe(expected);
  });
});

test.describe('main wire', () => {
  // with the default bulb size (3) the main wire is the only 1.65px line
  async function mainWireDrawn(page, classes) {
    await page.addInitScript(() => {
      const proto = CanvasRenderingContext2D.prototype;
      const original = Object.getOwnPropertyDescriptor(proto, 'lineWidth');
      Object.defineProperty(proto, 'lineWidth', {
        ...original,
        set(value) {
          if (Math.abs(value - 1.65) < 0.001) window.wireDrawn = true;
          original.set.call(this, value);
        },
      });
    });
    await setup(page, `<div id="a" class="host christmas-lights ${classes}"></div>`);
    return page.evaluate(() => !!window.wireDrawn);
  }

  test('is drawn above plain strands', async ({ page }) => {
    expect(await mainWireDrawn(page, '')).toBe(true);
  });

  for (const classes of ['cl-garland', 'cl-garland cl-frame']) {
    test(`is replaced by ${classes}`, async ({ page }) => {
      expect(await mainWireDrawn(page, classes)).toBe(false);
    });
  }
});

test.describe('JavaScript API', () => {
  test('init() maps options to classes and data attributes', async ({ page }) => {
    await setup(page, '<div id="a" class="host"></div>');
    await page.evaluate(() => window.ChristmasLights.init('#a', {
      classes: 'cl-garland cl-cascade', colors: ['red', 'white'], length: 60, baubleSize: 12, zIndex: 7,
    }));
    const host = page.locator('#a');
    await expect(host).toHaveClass(/christmas-lights/);
    await expect(host).toHaveClass(/cl-cascade/);
    await expect(host).toHaveAttribute('data-colors', 'red,white');
    await expect(host).toHaveAttribute('data-length', '60');
    await expect(host).toHaveAttribute('data-bauble-size', '12');
    await expect(canvases(page)).toHaveCSS('z-index', '7');
  });

  test('destroy() removes one or all instances', async ({ page }) => {
    await setup(page, `<div id="a" class="host christmas-lights"></div>
      <div id="b" class="host christmas-lights"></div>`);
    await page.evaluate(() => window.ChristmasLights.destroy('#a'));
    await expect(canvases(page, '#a')).toHaveCount(0);
    await expect(canvases(page, '#b')).toHaveCount(1);
    await page.evaluate(() => window.ChristmasLights.destroy());
    await expect(page.locator('canvas.cl-canvas')).toHaveCount(0);
  });

  test('refresh() and palettes are available', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights"></div>');
    const names = await page.evaluate(() => {
      window.ChristmasLights.refresh();
      return Object.keys(window.ChristmasLights.palettes);
    });
    expect(names).toContain('red-green-gold');
    await expect(canvases(page)).toHaveCount(1);
  });

  test('loading the script twice does not duplicate canvases', async ({ page }) => {
    await setup(page, '<div id="a" class="host christmas-lights"></div>');
    await page.addScriptTag({ path: SCRIPT });
    await page.evaluate(frame);
    await expect(canvases(page)).toHaveCount(1);
  });
});

test.describe('CSS-only version', () => {
  test('draws with pseudo-elements and supports variants', async ({ page }) => {
    await page.setContent(`<div id="a" class="christmas-lights-css" style="height:200px"></div>
      <div id="b" class="christmas-lights-css christmas-lights-css--steady" style="height:200px"></div>`);
    await page.addStyleTag({ path: STYLES });
    const read = (id) => page.evaluate((i) => {
      const s = getComputedStyle(document.getElementById(i), '::before');
      return { background: s.backgroundImage, animation: s.animationName };
    }, id);
    expect((await read('a')).background).toContain('radial-gradient');
    expect((await read('a')).animation).toBe('cl-css-glow');
    expect((await read('b')).animation).toBe('none');
  });
});

test('the demo page works', async ({ page }) => {
  await page.goto(pathToFileURL(path.join(ROOT, 'demo', 'index.html')).href);
  await expect(page.locator('#preview > canvas')).toHaveCount(1);
  await page.getByLabel('frame').check();
  await expect(page.locator('#code')).toContainText('cl-frame');
});

test('the demo switches between light and dark', async ({ page }) => {
  await page.goto(pathToFileURL(path.join(ROOT, 'demo', 'index.html')).href);
  const lights = page.locator('.christmas-lights');
  const lit = page.locator('.christmas-lights[data-style="light"]');

  await page.getByRole('button', { name: 'Light mode' }).click();
  await expect(page.locator('body')).toHaveClass('light');
  await expect(lit).toHaveCount(await lights.count());
  await expect(page.locator('#code')).toContainText('data-style="light"');

  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(lit).toHaveCount(0);
  await expect(page.locator('#code')).not.toContainText('data-style');
});
