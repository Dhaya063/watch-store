// Small local web server for the tests. Serves the site's own files only.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.xml': 'application/xml',
};

http.createServer(function (request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  const address = pathname.replace(/^\/watch-store\//, '/'); // The live site's folder, used by 404.html
  const file = path.join(ROOT, path.normalize(address === '/' ? '/index.html' : address));
  fs.readFile(file, function (error, content) {
    if (error) {
      // Like GitHub Pages, show 404.html for every wrong address
      response.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(fs.readFileSync(path.join(ROOT, '404.html')));
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(content);
  });
}).listen(4173, 'localhost');
