// Fills the database with sample properties and enquiries for demos.
//   Add demo data:     node server/scripts/seedDemo.js
//   Remove demo data:  node server/scripts/seedDemo.js remove
require('dotenv').config();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const Enquiry = require('../models/Enquiry');

const TAG = 'demo-seed'; // marks demo images so they can be removed later

// Draws a simple architectural placeholder picture (no outside image service needed)
function art(seed, v) {
  const pal = [
    ['#d8cdb9', '#a89b82', '#3b3a36'],
    ['#cfd3c4', '#8a9078', '#2f332a'],
    ['#e2d6c6', '#b49a7c', '#3a322b'],
    ['#c9cfd2', '#8d979b', '#2c3033']
  ][seed % 4];
  const [sky, mid, ink] = pal;
  const w = 380 + v * 70;
  const top = 330 + v * 35;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="#f4f2ee"/></linearGradient></defs>
<rect width="1200" height="900" fill="url(#g)"/>
<rect y="700" width="1200" height="200" fill="${mid}" opacity=".55"/>
<rect x="230" y="${top}" width="${w}" height="${700 - top}" fill="${ink}"/>
<rect x="${230 + w}" y="450" width="260" height="250" fill="${mid}"/>
<rect x="${260 + v * 20}" y="${top + 50}" width="${w - 90}" height="90" fill="${sky}" opacity=".85"/>
<rect x="${230 + w + 40}" y="500" width="70" height="200" fill="${ink}" opacity=".8"/>
<rect x="${230 + w + 140}" y="500" width="80" height="80" fill="${sky}" opacity=".85"/>
<rect x="180" y="690" width="${w + 380}" height="14" fill="${ink}" opacity=".35"/>
</svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

function images(seed) {
  return [0, 1, 2].map((v) => ({ url: art(seed, v), publicId: TAG }));
}

const properties = [
  {
    title: 'The Courtyard House', location: 'Alibaug, Maharashtra', propertyType: 'villa',
    price: 48500000, bedrooms: 4, bathrooms: 4, area: 4200, featured: true,
    amenities: ['Private courtyard', 'Plunge pool', 'Staff quarters', 'Solar power'],
    description: 'A single-storey house arranged around a planted courtyard, with deep verandahs and laterite walls that keep the interiors cool through summer.\n\nEvery bedroom opens onto the courtyard, and the long living room frames a view across the paddy fields.'
  },
  {
    title: 'Light Apartment, Bandra', location: 'Bandra West, Mumbai', propertyType: 'apartment',
    price: 29000000, bedrooms: 3, bathrooms: 2, area: 1650, featured: true,
    amenities: ['Sea-facing balcony', 'Covered parking', 'Concierge', 'Gym'],
    description: 'A restored 1960s apartment with tall ceilings, original terrazzo floors and generous south-facing windows.\n\nThe kitchen has been rebuilt in oak and steel, and the main bedroom has its own balcony.'
  },
  {
    title: 'Hillside Villa', location: 'Mussoorie, Uttarakhand', propertyType: 'villa',
    price: 52000000, bedrooms: 5, bathrooms: 5, area: 5100, featured: true,
    amenities: ['Valley views', 'Fireplace', 'Terraced garden', 'Library'],
    description: 'A stone and timber house set into the slope, stepping down in three levels so that every room has a view of the valley.\n\nThe double-height living room has a fireplace, and the terraced garden is planted with native species.'
  },
  {
    title: 'The Garden Residence', location: 'Rajpur Road, Dehradun', propertyType: 'independent house',
    price: 18500000, bedrooms: 3, bathrooms: 3, area: 2400, featured: false,
    amenities: ['Mature garden', 'Home office', 'Two-car garage'],
    description: 'A quiet family house behind a screen of old mango trees, with a home office and a kitchen that opens to the garden.\n\nBuilt in brick and lime plaster, it stays comfortable without air conditioning.'
  },
  {
    title: 'Concrete Loft', location: 'Indiranagar, Bengaluru', propertyType: 'apartment',
    price: 16500000, bedrooms: 2, bathrooms: 2, area: 1300, featured: false, availability: 'under offer',
    amenities: ['Double-height living room', 'Roof terrace', 'Lift'],
    description: 'A top-floor loft with exposed concrete, a mezzanine bedroom and a private roof terrace.\n\nThe steel-framed windows run the full height of the living room and bring in light all day.'
  },
  {
    title: 'Riverside Cottage', location: 'Rishikesh, Uttarakhand', propertyType: 'independent house',
    price: 9500000, bedrooms: 2, bathrooms: 2, area: 1150, featured: false,
    amenities: ['River access', 'Yoga deck', 'Open kitchen'],
    description: 'A compact two-bedroom cottage on a quiet bend of the river, with a timber yoga deck and an open kitchen.\n\nIt works well as a retreat or a long-stay rental.'
  }
];

const enquiries = [
  { name: 'Aarav Mehta', email: 'aarav.mehta@example.com', phone: '9810012345', message: 'We would like to arrange a viewing this weekend. Is the property still available?', pick: 0 },
  { name: 'Sana Kapoor', email: 'sana.kapoor@example.com', phone: '9899098990', message: 'Could you share the floor plan and the annual maintenance charges?', pick: 1 },
  { name: 'Rohan Verma', email: 'rohan.verma@example.com', phone: '', message: 'I am interested in properties near Dehradun. Please send me similar listings.', pick: null }
];

async function removeDemo() {
  const p = await Property.deleteMany({ 'images.publicId': TAG });
  const e = await Enquiry.deleteMany({ email: /@example\.com$/ });
  console.log(`Removed ${p.deletedCount} demo properties and ${e.deletedCount} demo enquiries.`);
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  await removeDemo(); // so running twice never creates duplicates

  if (process.argv[2] === 'remove') return;

  const created = [];
  for (let i = 0; i < properties.length; i++) {
    const rentPrices = { 4: 150000, 5: 85000 };
    created.push(await Property.create({ ...properties[i], purpose: i >= 4 ? 'rent' : 'sale', price: rentPrices[i] || properties[i].price, images: images(i), published: true }));
  }
  for (const e of enquiries) {
    await Enquiry.create({
      name: e.name, email: e.email, phone: e.phone, message: e.message,
      property: e.pick === null ? null : created[e.pick]._id
    });
  }
  console.log(`Added ${created.length} published demo properties and ${enquiries.length} demo enquiries.`);
}

run()
  .catch((err) => { console.error('Failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());