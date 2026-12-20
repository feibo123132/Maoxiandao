const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function soundtrackFiles() {
  const music = path.join(root,'assets','music');
  const names = fs.existsSync(music) ? fs.readdirSync(music,{withFileTypes:true}) : [];
  return names.filter(file=>file.isFile() && /^(battle-0[1-9]|village-(morning|afternoon|night))\.mp3$/.test(file.name))
    .map(file=>path.join('assets','music',file.name)).sort();
}

function buildSite(out) {
  const files = ['index.html', 'style.css', ...soundtrackFiles()];
  for (const [dir, ext] of [['src', '.js'], ['assets', '.webp']]) {
    for (const name of fs.readdirSync(path.join(root, dir))) {
      if (name.endsWith(ext)) files.push(path.join(dir, name));
    }
  }
  for (const file of files) {
    const dest = path.join(out, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(root, file), dest);
  }
  return files.length;
}

if (require.main === module) {
  const out = path.join(root, 'dist');
  fs.rmSync(out, { recursive: true, force: true });
  console.log(`Built ${buildSite(out)} files in dist/`);
}

module.exports = { buildSite, soundtrackFiles };
