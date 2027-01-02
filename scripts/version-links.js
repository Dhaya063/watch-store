// Adds a short code to each page's links to our CSS and JavaScript, e.g. JS/cart.js?v=1a2b3c4d.
// The code changes only when the file does, so visitors never mix old and new files after an update.
// Runs as part of: npm run build
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// Line endings are ignored, so the code is the same on Windows.
const getVersion = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);

for (const name of fs.readdirSync(ROOT).filter(name => name.endsWith('.html'))) {
  const page = path.join(ROOT, name);
  const html = fs.readFileSync(page, 'utf8');
  const versioned = html.replace(/((?:href|src)="(?:\/watch-store\/)?)((?:public|JS)\/[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, (link, start, file) => `${start}${file}?v=${getVersion(file)}"`);
  if (versioned !== html) {
    fs.writeFileSync(page, versioned);
  }
}
