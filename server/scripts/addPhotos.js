// Gives every property its OWN photo gallery from your downloaded photos.
//   Step 1 (once):  node server/scripts/addPhotos.js setup     -> creates one folder per property, with room subfolders
//   Step 2:         node server/scripts/addPhotos.js           -> uploads each folder to its own property
//   Optional:       node server/scripts/addPhotos.js --replace -> also replaces galleries that already have real photos
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const Property = require('../models/Property');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const ROOT = path.join(__dirname, '..', '..', 'seed-photos');

// folder name (same as the category in your Property model), caption shown on the website
const CATEGORIES = [
  ['exterior', 'Exterior and entrance'],
  ['living', 'Living room'],
  ['dining', 'Dining area'],
  ['kitchen', 'Kitchen'],
  ['bedroom', 'Bedroom'],
  ['bathroom', 'Bathroom'],
  ['balcony', 'Balcony and terrace'],
  ['amenity', 'Amenities and common areas'],
  ['floorplan', 'Floor plan']
];

const IMG = /\.(jpe?g|png|webp)$/i;
const slug = (s) =>
  String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'property';

function withFolders(props) {
  const used = new Map();
  return props.map((p) => {
    let folder = slug(p.title);
    const n = (used.get(folder) || 0) + 1;
    used.set(folder, n);
    if (n > 1) folder += '-' + n;
    return { p, folder };
  });
}

function allowedCategories() {
  try {
    return Property.schema.path('images').schema.path('category').enumValues || [];
  } catch {
    return [];
  }
}

// Photos can sit inside a room subfolder (any file name) OR in the property folder named like living-1.jpg
function readFolder(folder) {
  const dir = path.join(ROOT, folder);
  if (!fs.existsSync(dir)) return null;
  const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true });
  const rootFiles = fs.readdirSync(dir).filter((f) => IMG.test(f));
  const result = [];

  for (const [key, label] of CATEGORIES) {
    const sub = path.join(dir, key);
    const inSub = fs.existsSync(sub) ? fs.readdirSync(sub).filter((f) => IMG.test(f)).sort(natural).map((f) => path.join(sub, f)) : [];
    const prefixed = rootFiles
      .filter((f) => {
        const base = path.parse(f).name.toLowerCase();
        return base === key || (base.startsWith(key) && /^[-_ ]/.test(base.slice(key.length)));
      })
      .sort(natural)
      .map((f) => path.join(dir, f));
    [...inSub, ...prefixed].forEach((file, i) => result.push({ file, key, label, n: i + 1 }));
  }

  const used = new Set(result.map((r) => path.basename(r.file)));
  rootFiles.filter((f) => !used.has(f)).forEach((f) => console.log(`  skipped "${f}": put it in a room subfolder, or start its name with a room name`));
  return result;
}

async function setup(entries) {
  fs.mkdirSync(ROOT, { recursive: true });
  console.log('Created these folders inside seed-photos (one per property):\n');
  for (const { p, folder } of entries) {
    for (const [key] of CATEGORIES) fs.mkdirSync(path.join(ROOT, folder, key), { recursive: true });
    console.log(`  seed-photos\\${folder}   <- for "${p.title}"`);
  }
  console.log('\nInside each property folder there are room folders:');
  console.log('  ' + CATEGORIES.map((c) => c[0]).join('  '));
  console.log('Drop that apartment\'s photos into the matching room folder. File names do not matter.');
}

async function upload(entries, replace) {
  for (const k of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    if (!process.env[k]) throw new Error(`${k} is missing in your .env file`);
  }
  const allowed = allowedCategories();
  const isReal = (i) => i.publicId && i.publicId !== 'demo-seed' && !String(i.publicId).startsWith('local:');

  for (const { p, folder } of entries) {
    console.log(`\n${p.title}  (seed-photos\\${folder})`);
    const files = readFolder(folder);
    if (!files || !files.length) {
      console.log('  no photos in this folder, property left unchanged');
      continue;
    }
    const real = p.images.filter(isReal);
    if (real.length && !replace) {
      console.log(`  already has ${real.length} real photo(s), left unchanged (use --replace to overwrite)`);
      continue;
    }

    const images = [];
    for (const f of files) {
      const res = await cloudinary.uploader.upload(f.file, {
        folder: `living-space/${folder}`,
        resource_type: 'image',
        transformation: [{ width: 1800, crop: 'limit' }, { quality: 'auto' }]
      });
      images.push({
        url: res.secure_url,
        publicId: res.public_id,
        caption: f.n > 1 ? `${f.label} ${f.n}` : f.label,
        category: !allowed.length || allowed.includes(f.key) ? f.key : 'other'
      });
      process.stdout.write('.');
    }
    await Property.updateOne({ _id: p._id }, { $set: { images } });
    console.log(`\n  ${images.length} photos saved for this property`);

    for (const old of real) {
      try {
        await cloudinary.uploader.destroy(old.publicId);
      } catch {}
    }
  }
}

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing in your .env file');
  await mongoose.connect(process.env.MONGODB_URI);
  const props = await Property.find().sort({ createdAt: 1 });
  const entries = withFolders(props);
  if (process.argv.includes('setup')) await setup(entries);
  else await upload(entries, process.argv.includes('--replace'));
  console.log('\nDone.');
}

run()
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());