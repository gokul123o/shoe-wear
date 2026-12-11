import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');

async function optimize() {
  const files = fs.readdirSync(IMAGES_DIR);
  let beforeBytes = 0;
  let afterBytes = 0;
  const results = [];

  for (const file of files) {
    const fullPath = path.join(IMAGES_DIR, file);
    if (!fs.statSync(fullPath).isFile()) continue;
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, ext);

    if (ext === '.webp') continue;

    const origSize = fs.statSync(fullPath).size;
    beforeBytes += origSize;

    // Skip generating duplicate .webp for hero-N.jpg since hero-N.png has transparency
    if (/^hero-[1-5]\.jpg$/i.test(file)) {
      fs.unlinkSync(fullPath);
      results.push({
        file,
        action: 'removed duplicate',
        beforeKB: (origSize / 1024).toFixed(1),
        afterKB: '0.0',
      });
      continue;
    }

    const targetWebp = path.join(IMAGES_DIR, `${base}.webp`);
    const isHeroOrJersey = /^(hero|jersey)-\d+$/i.test(base);
    const isLogo = /-logo$/i.test(base);
    const isCategory = /^cat-/i.test(base);

    const maxWidth = isLogo
      ? 256
      : isCategory
        ? 720
        : isHeroOrJersey
          ? 960
          : 1200;

    await sharp(fullPath)
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({
        quality: isLogo ? 85 : isHeroOrJersey ? 82 : 78,
        alphaQuality: 90,
        effort: 6,
      })
      .toFile(targetWebp);

    const newSize = fs.statSync(targetWebp).size;
    afterBytes += newSize;

    // Keep compact taperedx-logo.jpg (~15KB) for og:image compatibility
    if (file === 'taperedx-logo.jpg') {
      const tmpJpg = path.join(IMAGES_DIR, `${base}.tmp.jpg`);
      await sharp(fullPath)
        .resize({ width: 512, withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toFile(tmpJpg);
      fs.renameSync(tmpJpg, fullPath);
      afterBytes += fs.statSync(fullPath).size;
    } else {
      fs.unlinkSync(fullPath);
    }

    results.push({
      file: `${base}.webp`,
      action: 'converted',
      beforeKB: (origSize / 1024).toFixed(1),
      afterKB: (newSize / 1024).toFixed(1),
    });
  }

  console.table(results);
  console.log(
    `Total before: ${(beforeBytes / 1024 / 1024).toFixed(2)} MB -> Total after: ${(afterBytes / 1024 / 1024).toFixed(2)} MB`
  );
}

optimize();
