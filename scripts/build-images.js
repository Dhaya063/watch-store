// Makes the resized WebP copies that the pages load. Run with: npm run build:images
// The originals in assets/products and assets/banner are only read, never changed.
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

async function main() {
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
