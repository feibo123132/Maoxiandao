// Development only. Read a local name-to-source map and package the original artwork.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

function silhouettes(pixels, width, height) {
  const size = width * height;
  const alpha = new Uint8Array(size);
  const queue = new Uint32Array(size);
  const parts = [];
  for (let i = 0; i < size; i++) alpha[i] = pixels[4 * i + 3] > 120;
  for (let i = 0; i < size; i++) {
    if (!alpha[i]) continue;
    alpha[i] = 0;
    let left = width, right = 0, top = height, bottom = 0;
    let head = 0, tail = 1;
    queue[0] = i;
    const visit = j => {
      if (!alpha[j]) return;
      queue[tail++] = j;
      alpha[j] = 0;
    };
    while (head < tail) {
      const p = queue[head++];
      const x = p % width, y = Math.floor(p / width);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (x > 0) visit(p - 1);
      if (x + 1 < width) visit(p + 1);
      visit(p - width);
      visit(p + width);
    }
    if (tail > 450) parts.push([left, top, right + 1, bottom + 1]);
  }
  return parts;
}

async function packageArt() {
  const sources = JSON.parse(fs.readFileSync(process.argv[2] || 'tools/local-art.json'));
  fs.mkdirSync('assets', {recursive:true});
  for (const [name, source] of Object.entries(sources)) {
    if (!/^[a-z-]+$/.test(name)) throw Error('Invalid name');
    const file = path.join('assets', name + '.webp');
    if (fs.existsSync(file)) continue;
    const raw = sharp(source);
    const {width, height, hasAlpha} = await raw.metadata();
    console.log(name, width, height, hasAlpha ? 'alpha' : 'opaque');
    if (hasAlpha) {
      const pixels = await raw.clone().ensureAlpha().raw().toBuffer();
      const parts = silhouettes(pixels, width, height);
      console.log('Corner:', pixels[3], 'Parts:', JSON.stringify(parts));
    }
    await raw.webp({quality:name === 'cover' ? 94 : 90, alphaQuality:97, effort:5}).toFile(file);
  }
}

packageArt().catch(error => { console.error(error.message); process.exitCode = 1; });
