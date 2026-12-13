/**
 * scripts/import-legacy-assets.mjs
 *
 * Strictly READ-ONLY on legacy C:\Jeev Daya\uploads and C:\Jeev Daya\public.
 * Imports and optimizes ALL verified authentic Gaushala assets (favicons, emblem logo,
 * devotional banner, WhatsApp contact QR, all 21 team portraits, and all unique authentic
 * Gaushala photographs) into apps/client/public/media/legacy/ and writes docs/asset-manifest.json.
 *
 * Excludes only exact SHA-256 duplicates, unlabelled multer hash leftovers, and off-brand
 * stock photos (istockphoto / businessman). NEVER modifies or deletes any legacy file.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require(require.resolve('sharp', { paths: [path.resolve('apps/server')] }));

const NEW_ROOT = path.resolve('.');
const LEGACY_ROOT = path.resolve('..');
const CLIENT_PUBLIC = path.join(NEW_ROOT, 'apps/client/public');
const LEGACY_OUT = path.join(CLIENT_PUBLIC, 'media/legacy');

fs.mkdirSync(path.join(LEGACY_OUT, 'team'), { recursive: true });
fs.mkdirSync(path.join(LEGACY_OUT, 'gaushala'), { recursive: true });

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const ASSETS = [
  // Favicons (raw)
  { src: 'public/favicon.ico', dest: 'favicon.ico', raw: true, purpose: 'Site favicon (ICO)', referencedIn: 'index.html' },
  { src: 'public/favicon-32x32.png', dest: 'favicon-32x32.png', raw: true, purpose: 'Site favicon (32x32)', referencedIn: 'index.html' },
  { src: 'public/favicon-96x96.png', dest: 'favicon-96x96.png', raw: true, purpose: 'Site favicon (96x96)', referencedIn: 'index.html' },

  // Official Emblem Logo, Devotional Banner, WhatsApp QR, About Group Photos
  {
    src: 'public/image/logo/317662786_1202301980352607_156887145635820723_n-removebg-preview.png',
    dest: 'media/legacy/logo.png',
    maxWidth: 400,
    format: 'png',
    purpose: 'Sant Sudhasagar Gaushala official emblem logo (transparent)',
    referencedIn: 'Header, Footer, Admin Login',
  },
  {
    src: 'uploads/final.jpg',
    dest: 'media/legacy/hero-banner.jpg',
    maxWidth: 1600,
    format: 'jpeg',
    purpose: 'Original Sant Sudhasagar Gaushala official devotional hero banner',
    referencedIn: 'Home hero, OG Image, Admin Login, About Heritage',
  },
  {
    src: 'uploads/qrcode1.jpg',
    dest: 'media/legacy/whatsapp-qr.jpg',
    maxWidth: 640,
    format: 'jpeg',
    purpose: 'Original WhatsApp contact QR (Ayush Jain Ghetal — Contact QR, not UPI)',
    referencedIn: 'Donate page',
  },
  {
    src: 'uploads/WhatsApp Image 2025-06-18 at 12.18.57_14389427.jpg',
    dest: 'media/legacy/about-team-1.jpg',
    maxWidth: 1600,
    format: 'jpeg',
    purpose: 'Gaushala volunteers alongside the animal rescue ambulance',
    referencedIn: 'Home About section, About page, Gallery',
  },
  {
    src: 'uploads/WhatsApp Image 2025-06-18 at 12.11.39_e6430e66.jpg',
    dest: 'media/legacy/about-team-2.jpg',
    maxWidth: 1600,
    format: 'jpeg',
    purpose: 'Gaushala volunteer team group photograph',
    referencedIn: 'About page, Gallery',
    cloudId: 'Gaushala_Blogs/gk0tyzu7nleatokjxb2y',
  },

  // All 21 Verified Team Portraits (exact mapping from legacy views/pages/team.ejs)
  { src: 'uploads/adhaksh.jpg', dest: 'media/legacy/team/mahendra-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Mahendra Ji Jain (Adhyaksh)', referencedIn: 'Home Team Preview, Team page' },
  { src: 'uploads/IMG-20250619-WA0127.jpg', dest: 'media/legacy/team/divyansh-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Divyansh Jain (Sachiv)', referencedIn: 'Home Team Preview, Team page' },
  { src: 'uploads/pankaj.jpg', dest: 'media/legacy/team/pankaj-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Pankaj Jain (Koshadhyaksh)', referencedIn: 'Home Team Preview, Team page' },
  { src: 'uploads/raj.jpg', dest: 'media/legacy/team/rajkumar-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Rajkumar Ji Jain (Upadhyaksh)', referencedIn: 'Home Team Preview, Team page' },
  { src: 'uploads/shailesh.jpg', dest: 'media/legacy/team/shailesh-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Shailesh Jain (Upadhyaksh)', referencedIn: 'Team page' },
  { src: 'uploads/vivek.jpg', dest: 'media/legacy/team/vivek-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Vivek Jain (Upadhyaksh)', referencedIn: 'Team page' },
  { src: 'uploads/akash.jpg', dest: 'media/legacy/team/akash-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Akash Jain (Upadhyaksh)', referencedIn: 'Team page' },
  { src: 'uploads/mayank.jpg', dest: 'media/legacy/team/mayank-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Mayank Jain (Upadhyaksh)', referencedIn: 'Team page' },
  { src: 'uploads/nitin.jpg', dest: 'media/legacy/team/nitin-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Shri Nitin Jain (Upadhyaksh)', referencedIn: 'Team page' },
  { src: 'uploads/narendra.jpg', dest: 'media/legacy/team/narendra-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Narendra Jain (Sah Sachiv)', referencedIn: 'Team page' },
  { src: 'uploads/dipeshjain.jpg', dest: 'media/legacy/team/dipesh-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Dipesh Jain (Sah Sachiv)', referencedIn: 'Team page' },
  { src: 'uploads/ashish .jpg', dest: 'media/legacy/team/ashish-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Ashish Jain (Sah Sachiv)', referencedIn: 'Team page' },
  { src: 'uploads/anshul.jpg', dest: 'media/legacy/team/anshul-media-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Anshul Jain (Media Prabhari)', referencedIn: 'Team page' },
  { src: 'uploads/ankur.jpg', dest: 'media/legacy/team/ankur-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Ankur Jain (Media Prabhari)', referencedIn: 'Team page' },
  { src: 'uploads/IMG-20250619-WA0125.jpg', dest: 'media/legacy/team/ayush-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Ayush Jain (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/IMG-20250619-WA0123.jpg', dest: 'media/legacy/team/samveg-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Samveg Jain (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/rohan.jpg', dest: 'media/legacy/team/rohan.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Rohan (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/geetanh.jpg', dest: 'media/legacy/team/geetansh-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Geetansh Jain (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/aman.jpg', dest: 'media/legacy/team/aman-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Aman Jain (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/anshulgowseva.jpg', dest: 'media/legacy/team/anshul-gausevak-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Anshul Jain (Gau Sevak)', referencedIn: 'Team page' },
  { src: 'uploads/jainam .jpg', dest: 'media/legacy/team/jainam-jain.jpg', maxWidth: 640, format: 'jpeg', purpose: 'Team: Jainam Jain (Gau Sevak)', referencedIn: 'Team page' },

  // Authentic Gaushala Photographs (deduplicated, visually inspected from legacy uploads/)
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.08_3fb4b92c.jpg', dest: 'media/legacy/gaushala/shelter-wide.jpg', maxWidth: 1600, format: 'jpeg', purpose: 'Gaushala open yard & cattle shelter', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/nsa5gfq3tthydm87foy2' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.04_faf5fac6.jpg', dest: 'media/legacy/gaushala/shelter-shed.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Cattle resting inside clean Gaushala shed', referencedIn: 'Seva, Gallery', cloudId: 'Gaushala_Blogs/yfxcn68cgperz41ujdta' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.12_d8862137.jpg', dest: 'media/legacy/gaushala/cow-feeding.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Nutritious daily cow feeding', referencedIn: 'Home, Seva, Gallery', cloudId: 'Gaushala_Blogs/q75uqzjizxmlsk0wioy9' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.38_73187b5e.jpg', dest: 'media/legacy/gaushala/vet-care.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Veterinary treatment & medical care', referencedIn: 'Seva, Blog, Gallery', cloudId: 'Gaushala_Blogs/emd3mbcjg5rf2kemxyeg' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.13_d4ce5cee.jpg', dest: 'media/legacy/gaushala/herd-grazing.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Cattle herd in open sanctuary', referencedIn: 'Mission, Gallery', cloudId: 'Gaushala_Blogs/lndysoihdua56b8d7aoc' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.52.03_666de5eb.jpg', dest: 'media/legacy/gaushala/sanctuary-gate.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Sant Sudhasagar Gaushala entrance gate', referencedIn: 'About, Gallery', cloudId: 'Gaushala_Blogs/p1ytwy02fnnactwn4j9a' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.15_980a71a7.jpg', dest: 'media/legacy/gaushala/laddoo-campaign.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Medicinal laddoo distribution campaign', referencedIn: 'Seva, Blog, Gallery', cloudId: 'Gaushala_Blogs/zcasiwuahgx23prrzz64' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 15.36.59_bdf6ef7a.jpg', dest: 'media/legacy/gaushala/radium-belt-seva.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Night reflective radium belt safety drive', referencedIn: 'Mission, Gallery' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.00_8dfc7187.jpg', dest: 'media/legacy/gaushala/calf-mosquito-care.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Protective mosquito-net care for calves', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/iojmi5jiiezcv6byrjix' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.25_56df6654.jpg', dest: 'media/legacy/gaushala/hand-feeding.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Volunteer hand-feeding rescued cattle', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/uzoedwxe9nuerdbbmuvm' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.05_0e32224e.jpg', dest: 'media/legacy/gaushala/mother-calf.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Mother cow and calf in sanctuary', referencedIn: 'Home, Seva, Gallery', cloudId: 'Gaushala_Blogs/iakofbbdprqvbxwvghdw' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.16_8e2aa014.jpg', dest: 'media/legacy/gaushala/community-seva.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Community feeding & gau seva', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/htdclkdxlll7o2ek1lme' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.42_013f4884.jpg', dest: 'media/legacy/gaushala/open-pasture.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Cattle resting outdoors in natural pasture', referencedIn: 'Seva, Gallery', cloudId: 'Gaushala_Blogs/hjqq8moysfehrpinmpgl' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.44_2c265ec5.jpg', dest: 'media/legacy/gaushala/evening-herd.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Evening care at Gaushala', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/as0jvdkmhgjipbscmjly' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 15.36.50_8b8413d0.jpg', dest: 'media/legacy/gaushala/night-rescue-1.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Night animal rescue and road safety', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/wgj91zeudewqoxb8v0zf' },
  { src: 'uploads/WhatsApp Image 2025-06-18 at 12.21.52_74bdfe5e.jpg', dest: 'media/legacy/gaushala/laddoo-making.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Volunteers preparing medicinal laddoos', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/tvxcdrxxiakqr3sy15i7' },
  { src: 'uploads/WhatsApp Image 2025-06-18 at 12.21.57_605dc6f8.jpg', dest: 'media/legacy/gaushala/rescue-vehicle.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Field medical rescue for injured cattle', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/gt9pdfohhfsh0tq0fjmi' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.48.45_838a6ad3.jpg', dest: 'media/legacy/gaushala/gaushala-collage.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Sant Sudhasagar Gaushala Sironj activity collage', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/hxrykk96jottyxbfkzbd' },
  // Additional verified authentic photographs from legacy uploads/ (previously omitted)
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.16_266247f9.jpg', dest: 'media/legacy/gaushala/shelter-grazing-2.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Rescued cows grazing together in sanctuary', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/fg2lyohpuhnylpwvcqtu' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.16_460d01f2.jpg', dest: 'media/legacy/gaushala/water-trough-care.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Cows resting near clean feeding and water area', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/bdeyb71ox2z8kvx4vmsz' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 13.49.21_4f6680c8.jpg', dest: 'media/legacy/gaushala/calves-resting.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Young calves resting peacefully in shelter', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/cuuhvtppzrg4igrhjtjc' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.44.25_1711a189.jpg', dest: 'media/legacy/gaushala/winter-seva-visit.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Winter feeding visit by volunteers', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/asbno7uqvnq07pxgjsjb' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.04_fffd738d.jpg', dest: 'media/legacy/gaushala/shed-herd-closeup.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Sheltered cattle inside shaded barn', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/u4ydhqbfcerm7zjtknaf' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.06_baa58fcc.jpg', dest: 'media/legacy/gaushala/shed-rows.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Clean covered shelter rows', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/escu2uaxbjo0qiqgwqpt' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.07_a75d1efa.jpg', dest: 'media/legacy/gaushala/calf-portrait.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Close-up portrait of rescued calf', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/tfam8hs41tpg5xqiejul' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.10_e7c0a328.jpg', dest: 'media/legacy/gaushala/sanctuary-cow-portrait.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Sheltered cow portrait inside campus', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/w4g87oz154g3b4hjhgb7' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.11_b35fc33a.jpg', dest: 'media/legacy/gaushala/cow-closeup-2.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Calm cow in clean sanctuary enclosure', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/r170t86ntmlqm1rjcljl' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.13_b8984956.jpg', dest: 'media/legacy/gaushala/cow-horns-portrait.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Indigenous cow at Sant Sudhasagar Gaushala', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/nzesbdselk8kzzhrnzua' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.14_014fde94.jpg', dest: 'media/legacy/gaushala/open-yard-feeding.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Volunteer tending herd in open yard', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/s42q1idn60ze1vulhasz' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 14.46.43_3a580e85.jpg', dest: 'media/legacy/gaushala/night-shed-lighting.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Lit shelter enclosure during evening care', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/oaxsmc78t3mjjvvxnou4' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 15.36.51_60680e3d.jpg', dest: 'media/legacy/gaushala/night-belt-drive-2.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Volunteers fitting reflective belt at dusk', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/qu8ibq4ogqqcjf0wef3r' },
  { src: 'uploads/WhatsApp Image 2025-06-17 at 15.37.04_89029bf2.jpg', dest: 'media/legacy/gaushala/night-aid-treatment.jpg', maxWidth: 1400, format: 'jpeg', purpose: 'Evening medical check on stray cow', referencedIn: 'Gallery', cloudId: 'Gaushala_Blogs/wbge4d5v5brl6ywhx5x1' },
];

async function run() {
  const manifest = [];
  let totalOrigBytes = 0;
  let totalOutBytes = 0;
  let missing = 0;

  for (const item of ASSETS) {
    const srcPath = path.join(LEGACY_ROOT, item.src);
    const outPath = path.join(CLIENT_PUBLIC, item.dest);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    if (!fs.existsSync(srcPath)) {
      console.warn(`[MISSING] ${item.src}`);
      manifest.push({ ...item, status: 'MISSING_SOURCE' });
      missing++;
      continue;
    }

    const origStat = fs.statSync(srcPath);
    const hash = sha256(srcPath);
    totalOrigBytes += origStat.size;

    if (item.raw) {
      fs.copyFileSync(srcPath, outPath);
      const outStat = fs.statSync(outPath);
      totalOutBytes += outStat.size;
      manifest.push({
        source: item.src,
        publicUrl: '/' + item.dest.replace(/\\/g, '/'),
        cloudId: item.cloudId ?? '',
        purpose: item.purpose,
        referencedIn: item.referencedIn,
        originalBytes: origStat.size,
        optimizedBytes: outStat.size,
        sha256: hash,
        status: 'COPIED_RAW',
      });
      continue;
    }

    const pipeline = sharp(srcPath).rotate().resize({ width: item.maxWidth, withoutEnlargement: true });
    if (item.format === 'png') {
      await pipeline.png({ quality: 85, compressionLevel: 9 }).toFile(outPath);
    } else {
      await pipeline.jpeg({ quality: 82, mozjpeg: true }).toFile(outPath);
    }
    const meta = await sharp(outPath).metadata();
    const outStat = fs.statSync(outPath);
    totalOutBytes += outStat.size;

    manifest.push({
      source: item.src,
      publicUrl: '/' + item.dest.replace(/\\/g, '/'),
      cloudId: item.cloudId ?? '',
      purpose: item.purpose,
      referencedIn: item.referencedIn,
      width: meta.width,
      height: meta.height,
      originalBytes: origStat.size,
      optimizedBytes: outStat.size,
      sha256: hash,
      status: 'OPTIMIZED',
    });
  }

  const outManifest = {
    generatedAt: new Date().toISOString(),
    legacyRoot: LEGACY_ROOT,
    totalAssets: manifest.length,
    missingAssets: missing,
    originalTotalMB: +(totalOrigBytes / 1024 / 1024).toFixed(2),
    optimizedTotalMB: +(totalOutBytes / 1024 / 1024).toFixed(2),
    assets: manifest,
  };

  fs.writeFileSync(path.join(NEW_ROOT, 'docs/asset-manifest.json'), JSON.stringify(outManifest, null, 2));
  console.log(
    `Imported ${manifest.length - missing}/${manifest.length} assets: ${outManifest.originalTotalMB} MB -> ${outManifest.optimizedTotalMB} MB (missing: ${missing})`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
