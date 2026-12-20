// Build an offline copy with one embedded copy of each image and recorded track.
const fs = require('node:fs');
const path = require('node:path');
const {soundtrackFiles} = require('./site.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const names = fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.webp'));
const media = Object.fromEntries(names.map(file=>[
  file.slice(0,-5),
  'data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets',file)).toString('base64')
]));
const soundtrack = Object.fromEntries(soundtrackFiles().map(file=>[
  path.basename(file,'.mp3'),
  'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
]));
const bootstrap = `<script>
  const media = ${JSON.stringify(media)};
  for (const [id,url] of Object.entries(media)) {
    document.documentElement.style.setProperty('--art-'+id,'url("'+url+'")');
  }
  for (const el of document.querySelectorAll('[data-img]')) el.src=media[el.dataset.img];
  const favicon=document.createElement('link');
  favicon.rel='icon'; favicon.href=media.logo; document.head.appendChild(favicon);
</script>`;
const css = read('style.css').replace(/url\(['"]?assets\/([a-z-]+)\.webp['"]?\)/g,(_,name)=>{
  if(!media[name]) throw Error('Missing image '+name);
  return 'var(--art-'+name+')';
});
let html = read('index.html')
  .replace(/^.*<link rel="(?:icon|preload)".*$/gm,'')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n'+css+'\n</style>')
  .replace(/src="assets\/([a-z-]+)\.webp"/g,'data-img="$1"')
  .replace(/<script src="(src\/[a-z-]+\.js)"><\/script>/g, (_,file)=>{
    let code=read(file);
    if(file==='src/art.js') code=code.replace('`assets/${name}.webp`','media[name]');
    if(file==='src/audio.js') code=code.replace('const embeddedSoundtrack = null;',()=>
      'const embeddedSoundtrack = '+JSON.stringify(soundtrack)+';');
    return (file==='src/art.js' ? bootstrap+'\n' : '')+'<script>\n'+code+'\n</script>';
  });
if (/<script src=|<link rel="stylesheet"|\bassets\/.*?\.webp/.test(html)) throw Error('Offline build contains a relative URL');
const dest=path.join(root,'风铃岛.html');
fs.writeFileSync(dest,html);
console.log('风铃岛.html  '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB  '+names.length+' images  '+Object.keys(soundtrack).length+' tracks');
