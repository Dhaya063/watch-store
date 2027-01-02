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
  const file = path.join(ROOT, path.normalize(pathname === '/' ? '/index.html' : pathname));
  fs.readFile(file, function (error, content) {
    if (error) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(content);
  });
}).listen(4173, 'localhost');
