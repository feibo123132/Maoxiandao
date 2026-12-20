const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { buildSite, soundtrackFiles } = require('../tools/site.cjs');

test('Pages build resolves resources under the repository path', t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'isle-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  buildSite(out);
  assert.deepEqual(fs.readdirSync(out).sort(), ['assets', 'index.html', 'src', 'style.css']);
  const base = new URL('https://example.org/Maoxiandao/');
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(out, 'style.css'), 'utf8');
  const refs = [
    ...html.matchAll(/(?:src|href)="([^"#]+)"/g),
    ...css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)
  ];
  for (const [, ref] of refs) {
    if (ref.startsWith('data:')) continue;
    const url = new URL(ref, base);
    assert.ok(url.href.startsWith(base.href), ref);
    assert.ok(fs.existsSync(path.join(out, url.pathname.slice(base.pathname.length))), ref);
  }
  assert.ok(fs.readdirSync(path.join(out, 'assets')).every(name => name==='music' || name.endsWith('.webp')));
  for (const track of soundtrackFiles()) {
    assert.equal(fs.statSync(path.join(out,track)).size,fs.statSync(path.join(__dirname,'..',track)).size);
  }
});
