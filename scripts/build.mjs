// Construit le dossier dist/ : optimise les photos (webp + jpg), copie l'audio, génère media.js
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const exists = async (p) => !!(await fs.stat(p).catch(() => null));

await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(path.join(dist, 'images'), { recursive: true });
await fs.mkdir(path.join(dist, 'audio'), { recursive: true });

// Fichiers statiques
for (const f of ['index.html', 'content.js', 'robots.txt', '_headers']) {
  if (await exists(path.join(root, f))) await fs.copyFile(path.join(root, f), path.join(dist, f));
}
await fs.cp(path.join(root, 'css'), path.join(dist, 'css'), { recursive: true });
await fs.cp(path.join(root, 'js'), path.join(dist, 'js'), { recursive: true });
await fs.writeFile(path.join(dist, '.nojekyll'), '');

// Photos : tri alphabétique (insensible à la casse, numéros dans l'ordre naturel)
const collator = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' });
const photoFiles = (await fs.readdir(path.join(root, 'photos')))
  .filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f))
  .sort(collator.compare);

const skipped = (await fs.readdir(path.join(root, 'photos'))).filter((f) => /\.hei[cf]$/i.test(f));
if (skipped.length) console.warn(`⚠ Fichiers HEIC ignorés (convertis-les en JPG) : ${skipped.join(', ')}`);

const images = [];
for (const [i, file] of photoFiles.entries()) {
  const n = 'p' + String(i + 1).padStart(2, '0');
  const src = path.join(root, 'photos', file);
  // Photos très sombres : éclaircissement automatique (désactiver avec NO_BRIGHTEN=1)
  let brightness = 1;
  if (!process.env.NO_BRIGHTEN) {
    const st = await sharp(src, { failOn: 'none' }).rotate().resize(200).stats();
    const mean = (st.channels[0].mean + st.channels[1].mean + st.channels[2].mean) / 3;
    if (mean < 95) brightness = Math.min(2.3, 120 / Math.max(mean, 30));
  }
  let base = sharp(src, { failOn: 'none' }).rotate();
  if (brightness > 1.05) { base = base.modulate({ brightness }); console.log(`  ↑ éclaircie ×${brightness.toFixed(2)}`); }
  base = base.resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true });
  const webp = await base.clone().webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
  const jpg = await base.clone().jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  await fs.writeFile(path.join(dist, 'images', n + '.webp'), webp.data);
  await fs.writeFile(path.join(dist, 'images', n + '.jpg'), jpg);
  images.push({ n, w: webp.info.width, h: webp.info.height });
  console.log(`✓ ${file} → ${n} (${webp.info.width}×${webp.info.height})`);
}

// Publie uniquement les pistes déclarées dans content.js.
const content = await fs.readFile(path.join(root, 'content.js'), 'utf8');
const tracksBlock = content.match(/\btracks\s*:\s*\[([\s\S]*?)\]/);
const audio = [...(tracksBlock?.[1] || '').matchAll(/\bsrc\s*:\s*["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((file) => path.basename(file) === file && /\.(mp3|m4a|ogg|wav)$/i.test(file));
for (const f of audio) {
  if (await exists(path.join(root, 'audio', f))) await fs.copyFile(path.join(root, 'audio', f), path.join(dist, 'audio', f));
}

await fs.writeFile(path.join(dist, 'media.js'), 'window.MEDIA = ' + JSON.stringify({ images, audio }) + ';\n');
console.log(`\nBuild terminé : ${images.length} photo(s), ${audio.length} morceau(x) → dist/`);
