// Makes the resized WebP copies that the pages load, and the tab icons. Run with: npm run build:images
// The originals in assets/products, assets/banner and assets/logo are only read, never changed.
// After adding a photo to JS/products.js, run this and commit the new files in assets/webp.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const { PRODUCTS, getPhotoCopies } = vm.runInNewContext(
  `${fs.readFileSync(path.join(ROOT, 'JS/products.js'), 'utf8')}; ({ PRODUCTS, getPhotoCopies })`
);

const BANNER = 'assets/banner/watch-banner.png';
const BANNER_WIDTHS = [800, 1280, 1920]; // Listed in products.html

async function saveCopy(original, width, copy) {
  const file = path.join(ROOT, copy);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(path.join(ROOT, original)).resize({ width }).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(file);
}

// The whole logo, without the empty edges around it. Phones need a solid background, so that icon gets the brand blue.
async function saveIcons() {
  const logo = await sharp(path.join(ROOT, 'assets/logo/Minute-Masters-Logo.png')).trim().toBuffer();
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const resize = size => sharp(logo).resize(size, size, { fit: 'contain', background: clear });
  for (const size of [32, 192]) {
    await resize(size).png({ palette: size > 32 }).toFile(path.join(ROOT, `assets/icons/favicon-${size}.png`));
  }
  await sharp(await resize(156).toBuffer())
    .extend({ top: 12, bottom: 12, left: 12, right: 12, background: clear })
    .flatten({ background: '#2563eb' })
    .png({ palette: true })
    .toFile(path.join(ROOT, 'assets/icons/apple-touch-icon.png'));
}

async function main() {
  await saveIcons();
  for (const photo of PRODUCTS.flatMap(product => product.images)) {
    const { width, height } = await sharp(path.join(ROOT, photo.src)).metadata();
    if (width !== photo.width || height !== photo.height) {
      throw new Error(`${photo.src} is ${width} x ${height}. Correct its size in JS/products.js.`);
    }
    for (const copy of getPhotoCopies(photo)) {
      await saveCopy(photo.src, copy.width, copy.src);
    }
  }
  for (const width of BANNER_WIDTHS) {
    await saveCopy(BANNER, width, `assets/webp/banner/watch-banner-${width}.webp`);
  }
}

main().catch(function (error) {
  console.error(error.message);
  process.exitCode = 1;
});
