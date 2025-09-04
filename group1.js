// . Print & CLI args
console.log('Hello' + (process.argv.slice(2).length ? '-' + process.argv.slice(2).join('-') : ''));

function add(a, b) { return a + b; }
module.exports = { add };
// index.js
const { add } = require('./math');
console.log(add(3, 4));

// . ESM import

export function addESM(a, b) { return a + b; }
// index.mjs
import { addESM } from './math.mjs';
console.log(addESM(3, 4));

// . process.env
const port = process.env.PORT || 3000;
console.log(`Listening on :${port}`);

// . Event loop order #1
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
process.nextTick(() => console.log('D'));
console.log('E');

//  Event loop order #2
const fs = require('fs');
fs.readFile('input.txt', () => {
  setImmediate(() => console.log('afterread'));
});

// . fs readFile vs readFileSync
const dataSync = fs.readFileSync('data.txt');
console.log('Sync bytes:', dataSync.length);
fs.readFile('data.txt', (e, d) => {
  console.log('Async bytes:', d.length);
});

// . fs write & append
fs.writeFileSync('out.txt', 'Hello');
fs.appendFileSync('out.txt', 'World');

// . fs/promises
const fsp = require('fs/promises');
(async () => {
  await fsp.writeFile('result.json', JSON.stringify({ ok: true }));
})();

// . path.join
const path = require('path');
console.log(path.join('/usr/app', 'assets', 'img', 'logo.png'));

// . url parsing
const { URL } = require('url');
const myUrl = new URL('https://example.com/api?x=10&y=test');
console.log(myUrl.searchParams.get('x'));
console.log(myUrl.searchParams.get('y'));

// . EventEmitter basics
const EventEmitter = require('events');
const emitter = new EventEmitter();
let count = 0;
emitter.on('ping', () => { count++; console.log('ping'); });
emitter.emit('ping');
emitter.emit('ping');
console.log('count:', count);

// . Remove listener
function log1() { console.log('log1'); }
function log2() { console.log('log2'); }
emitter.on('test', log1);
emitter.on('test', log2);
emitter.removeListener('test', log2);
emitter.emit('test');
// . HTTP server (core)
const http = require('http');
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok' }));
}).listen(3000);

// . HTTP routing (core)
http.createServer((req, res) => {
  if (req.url === '/hello') {
    res.writeHead(200);
    res.end('Hello');
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(3001);

// . Stream readable
const readline = require('readline');
let lineCount = 0;
const rl = readline.createInterface({ input: fs.createReadStream('input.txt') });
rl.on('line', () => lineCount++);
rl.on('close', () => console.log('Lines:', lineCount));

// . Stream pipe
const zlib = require('zlib');
fs.createReadStream('big.txt').pipe(zlib.createGzip()).pipe(fs.createWriteStream('big.txt.gz'));

// . Backpressure
const readable = fs.createReadStream('big.txt');
const writable = fs.createWriteStream('copy.txt');
readable.on('data', chunk => {
  if (!writable.write(chunk)) readable.pause();
});
writable.on('drain', () => readable.resume());
readable.on('end', () => writable.end());

// . Timers
function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// . OS info
const os = require('os');
console.log(os.platform(), os.cpus().length, (os.totalmem() / 1024 / 1024).toFixed(2), 'MB');

// . Console timing
console.time('read');
fs.readFile('large.bin', () => {
  console.timeEnd('read');
});

// . Buffer basics
const buf = Buffer.from('hello', 'utf8');
console.log(buf.toString('hex'));

// . Buffer concat
const buf1 = Buffer.from('Hello');
const buf2 = Buffer.from('World');
console.log(Buffer.concat([buf1, buf2]).toString());

// . AbortController
const { setTimeout: delay2 } = require('timers/promises');
const ac = new AbortController();
setTimeout(() => ac.abort(), 100);
(async () => {
  try {
    await delay2(1000, null, { signal: ac.signal });
  } catch {
    console.log('aborted');
  }
})();


// . Small CLI
if (process.argv[2] === '--upper' && process.argv[3]) {
  console.log(process.argv[3].toUpperCase());
} else {
  console.log('Usage: node cli.js --upper "text"');
}
