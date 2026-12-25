// Hand-curated selection. Each entry: [source basename, output basename].
// Hero is the first entry for each cabin and feeds the page's LCP image.
// Rotate flag (optional) is for sideways camera-roll frames.
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs/promises';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const SRC = path.join(process.cwd(), 'photos-source');
const DST = path.join(process.cwd(), 'public/images');

// sharp's libvips build on macOS is missing the HEIC decoder plugin, so we
// shell out to sips for .heic -> .jpg before the normal pipeline picks it up.
function prepareInput(absPath) {
  if (!/\.heic$/i.test(absPath)) return absPath;
  const tmp = path.join(os.tmpdir(), `mpv-${path.basename(absPath, '.heic')}.jpg`);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '95', absPath, '--out', tmp]);
  return tmp;
}

const MAX_EDGE = 2000;
const QUALITY = 82;

const jobs = {
  'alys-oasis': [
    // Renovated spaces (Dec 2026 shoot — portrait orientation).
    ['Alys-open liv 1.PNG',            'alys-oasis-open-living.webp'],
    ['Alys-open liv 2.PNG',            'alys-oasis-kitchen.webp'],
    ['Alys-open liv 3.PNG',            'alys-oasis-breakfast-bar.webp'],
    ['Alys-open liv 4.PNG',            'alys-oasis-living-foosball.webp'],
    // Unchanged rooms — kept from the earlier shoot.
    ['Alys- front porch V-2.jpg',      'alys-oasis-exterior.webp'],
    ['Alys - Master Bedroom V-2.jpg',  'alys-oasis-master-bedroom.webp'],
    ['Alys - Bedroom V-1.jpg',         'alys-oasis-second-bedroom.webp'],
    ['Alys - First Bathroom.jpg',      'alys-oasis-bathroom.webp'],
    ['32-407 E Lake Drive23.jpg',      'alys-oasis-tub-shower.webp'],
    ['Alys - front porch V-3.jpg',     'alys-oasis-patio.webp'],
    ['407 E lake front.jpeg',          'alys-oasis-yard.webp'],
  ],
  'tosans-cottage': [
    ['Tosan_s front yard.jpg',                             'tosans-cottage-exterior.webp'],
    ['Tosan_s front patio looking towards driveway.jpg',   'tosans-cottage-front-porch.webp'],
    ['Tosan_s living room looking into kitchen.jpg',       'tosans-cottage-living-room.webp'],
    ['Tosan_s Living room_.jpg',                           'tosans-cottage-sitting-area.webp'],
    ['Tosan_s Kitchen.jpg',                                'tosans-cottage-kitchen.webp'],
    ['Tosan_s dining area_.jpg',                           'tosans-cottage-dining-nook.webp'],
    ['Tosan_s master bedroom(1).jpg',                      'tosans-cottage-master-bedroom.webp'],
    ['Tosan_s Bedroom Two.jpg',                            'tosans-cottage-second-bedroom.webp'],
    ['Tosan_s Three bedroom.jpg',                          'tosans-cottage-third-bedroom.webp'],
    ['Tosan_s main bathroom.jpg',                          'tosans-cottage-bathroom.webp'],
    ['Tosan_s Patio.jpg',                                  'tosans-cottage-back-patio.webp'],
    ['Tosan Hot tub.heic',                                 'tosans-cottage-hot-tub.webp'],
  ],
  'mountainview-lake-inn': [
    ['Mtview - Circle Drive.jpg',          'mountainview-lake-inn-exterior.webp'],
    ['Mtview - Front Porch.jpg',           'mountainview-lake-inn-front-porch.webp'],
    ['Mtview - Living Room V-1.jpg',       'mountainview-lake-inn-living-room.webp'],
    ['Mtview - living room V-3.jpg',       'mountainview-lake-inn-living-room-stairs.webp'],
    ['Mtview - Kitchen.jpg',               'mountainview-lake-inn-kitchen.webp'],
    ['Mtview - Dining room V-1.jpg',       'mountainview-lake-inn-dining-room.webp'],
    ['Mtview - Master bedroom V-1.jpg',    'mountainview-lake-inn-master-bedroom.webp'],
    ['Mtview - One Bedroom V-1.jpg',       'mountainview-lake-inn-upstairs-bedroom.webp'],
    ['Mtview - Loft area V-1.jpg',         'mountainview-lake-inn-loft.webp'],
    ['Mtview - Master Bathroom.jpg',       'mountainview-lake-inn-bathroom.webp'],
    ['Mtview - Backyard Patio.jpg',        'mountainview-lake-inn-back-patio.webp'],
    ['Mtview - Loft patio.jpg',            'mountainview-lake-inn-mountain-view.webp'],
  ],
};

let converted = 0;
for (const [slug, entries] of Object.entries(jobs)) {
  const outDir = path.join(DST, slug);
  await fs.mkdir(outDir, { recursive: true });
  for (const [srcName, outName] of entries) {
    const srcPath = prepareInput(path.join(SRC, slug, srcName));
    const outPath = path.join(outDir, outName);
    const img = sharp(srcPath, { failOn: 'none' }).rotate();
    const meta = await img.metadata();
    const long = Math.max(meta.width ?? 0, meta.height ?? 0);
    const resized = long > MAX_EDGE
      ? img.resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      : img;
    const info = await resized.webp({ quality: QUALITY }).toFile(outPath);
    const kb = (info.size / 1024).toFixed(0);
    console.log(`${slug}/${outName}  ${info.width}x${info.height}  ${kb}KB`);
    converted++;
  }
}
console.log(`\n${converted} files written.`);
