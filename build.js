// Construit le site dans dist/ à partir des dossiers de photos/.
// Chaque sous-dossier de photos/ est un album, nommé :
//   AAAA-MM-JJ Catégorie - Titre de l'album
// ex. « 2026-11-15 Seniors - Victoire contre le XV Voisin »
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'photos');
const OUT = path.join(ROOT, 'dist');
const club = JSON.parse(fs.readFileSync(path.join(ROOT, 'club.json'), 'utf8'));
const IMG = /\.(jpe?g|png|webp)$/i;

const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'album';

function parseName(name) {
  let rest = name.trim(), date = '', categorie = 'Autres';
  const m = rest.match(/^(\d{4}-\d{2}-\d{2})\s*(.*)$/);
  if (m) { date = m[1]; rest = m[2]; }
  const cat = (club.categories || []).find(c => rest.toLowerCase().startsWith(c.toLowerCase()));
  if (cat) { categorie = cat; rest = rest.slice(cat.length); }
  const titre = rest.replace(/^[\s\-–—:]+/, '').trim() || cat || name;
  return { date, categorie, titre };
}

const fresh = (out, src) => fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const albums = [];
  const dirs = fs.existsSync(SRC) ? fs.readdirSync(SRC, { withFileTypes: true }).filter(d => d.isDirectory()) : [];
  const used = new Set();

  for (const d of dirs) {
    const files = fs.readdirSync(path.join(SRC, d.name)).filter(f => IMG.test(f))
      .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
    if (!files.length) continue;
    const info = parseName(d.name);
    let slug = slugify(d.name), i = 2;
    while (used.has(slug)) slug = slugify(d.name) + '-' + i++;
    used.add(slug);

    const photos = [];
    for (const [n, f] of files.entries()) {
      const src = path.join(SRC, d.name, f);
      const base = String(n + 1).padStart(4, '0');
      const thumb = `thumbs/${slug}/${base}.webp`;
      const web = `web/${slug}/${base}.jpg`;
      for (const p of [thumb, web]) fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true });

      if (!fresh(path.join(OUT, thumb), src))
        await sharp(src).rotate().resize(640, 640, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(OUT, thumb));
      if (!fresh(path.join(OUT, web), src))
        await sharp(src).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, web));

      const meta = await sharp(path.join(OUT, web)).metadata();
      photos.push({ t: thumb, w: web, nom: f, l: meta.width, h: meta.height, taille: fs.statSync(path.join(OUT, web)).size });
      process.stdout.write('.');
    }
    albums.push({ slug, dossier: d.name, ...info, photos });
    console.log(` ${d.name} (${photos.length})`);
  }

  albums.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.titre.localeCompare(b.titre, 'fr'));
  fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify({ genere: new Date().toISOString(), albums }));

  for (const page of ['index.html', 'admin.html']) {
    let html = fs.readFileSync(path.join(ROOT, 'src', page), 'utf8');
    html = html.replace('"__CLUB__"', () => JSON.stringify(club).replace(/</g, '\\u003c'))
      .replace(/__NOM__/g, () => club.nom.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
    fs.writeFileSync(path.join(OUT, page), html);
  }
  for (const f of [club.logo, club.logoCouleur, club.favicon]) if (f && fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, path.basename(f)));
  fs.copyFileSync(require.resolve('jszip/dist/jszip.min.js'), path.join(OUT, 'jszip.min.js'));
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  console.log(`\n${albums.length} albums, ${albums.reduce((s, a) => s + a.photos.length, 0)} photos → dist/`);
}

main().catch(e => { console.error(e); process.exit(1); });
