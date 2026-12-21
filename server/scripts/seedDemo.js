// Fills the database with sample properties (with full multi-photo galleries and rich details) and enquiries.
//   Add demo data:     node server/scripts/seedDemo.js
//   Remove demo data:  node server/scripts/seedDemo.js remove
require('dotenv').config();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const Enquiry = require('../models/Enquiry');

const TAG = 'demo-seed'; // marks demo records so they can be removed later

const PHOTO_LIBRARY = {
  hero: { url: '/images/hero-residence.jpg', publicId: TAG, caption: 'Architectural exterior & reflection courtyard', category: 'exterior' },
  living: { url: '/images/living-room.jpg', publicId: TAG, caption: 'Sunlit living room with terrazzo flooring & teak doors', category: 'living' },
  dining: { url: '/images/dining-room.jpg', publicId: TAG, caption: 'Airy dining room opening onto the living area', category: 'dining' },
  kitchen: { url: '/images/kitchen.jpg', publicId: TAG, caption: 'Bespoke white oak & brushed steel modular kitchen', category: 'kitchen' },
  bedroom: { url: '/images/master-bedroom.jpg', publicId: TAG, caption: 'Master suite with linen drapery & balcony access', category: 'bedroom' },
  bathroom: { url: '/images/bathroom.jpg', publicId: TAG, caption: 'Spa-style bathroom with terrazzo vanity & fluted glass shower', category: 'bathroom' },
  balcony: { url: '/images/balcony-sea-view.jpg', publicId: TAG, caption: 'Covered sea-facing balcony terrace at golden hour', category: 'balcony' }
};

function photoSet(order) {
  return order.map((key) => ({ ...PHOTO_LIBRARY[key] }));
}

const properties = [
  {
    title: 'Light Apartment, Bandra',
    location: 'Bandra West, Mumbai',
    propertyType: 'apartment',
    purpose: 'sale',
    furnishing: 'semi-furnished',
    price: 29000000,
    bedrooms: 3,
    bathrooms: 3,
    area: 1650,
    floor: '5th of 9 floors',
    parking: '2 covered stilt slots',
    facing: 'South-West (Sea breeze)',
    propertyAge: 'Ready to move · Restored 2024',
    maintenance: 12500,
    reraId: 'P51800049218',
    featured: true,
    availability: 'available',
    highlights: [
      'Original cream terrazzo flooring restored throughout',
      '11-ft tall ceilings with full-height Burma teak doors',
      'Private sea-facing sit-out balcony',
      'Cross-ventilated corner layout (only 2 apartments per floor)'
    ],
    nearby: [
      { label: 'Pali Hill Promenade', distance: '0.4 km' },
      { label: 'Carter Road Waterfront', distance: '0.9 km' },
      { label: 'Bandra Railway Station', distance: '2.1 km' },
      { label: 'Lilavati Hospital', distance: '2.4 km' },
      { label: 'BKC Business District', distance: '4.5 km' }
    ],
    amenities: ['Sea-facing balcony', 'Covered parking', 'Concierge', 'Lift', '24x7 Security', 'Power backup', 'EV charging', 'Gym'],
    description: 'A thoughtfully restored 1960s apartment in the leafy lanes of Bandra West, defined by 11-foot ceilings, polished cream terrazzo floors, and generous south-west windows that frame tropical canopies and ocean light.\n\nThe custom kitchen has been rebuilt in white oak and brushed stainless steel with honed marble counters. All three bedrooms are well proportioned with en-suite limewash bathrooms, and the living room flows seamlessly onto a deep, covered balcony designed for sunset evenings.',
    images: photoSet(['living', 'balcony', 'dining', 'kitchen', 'bedroom', 'bathroom', 'hero'])
  },
  {
    title: 'The Courtyard House',
    location: 'Alibaug, Maharashtra',
    propertyType: 'villa',
    purpose: 'sale',
    furnishing: 'furnished',
    price: 48500000,
    bedrooms: 4,
    bathrooms: 4,
    area: 4200,
    floor: 'Ground + 1 (Single-storey wings)',
    parking: '3 private covered bays',
    facing: 'East',
    propertyAge: 'Ready to move · Built 2023',
    maintenance: 18000,
    reraId: 'P52000051402',
    featured: true,
    availability: 'available',
    highlights: [
      'Board-formed concrete and teak louver architecture',
      'Natural green stone reflection pool and landscaped court',
      'Separate staff quarters and utility kitchen',
      '10 kW rooftop solar array with rainwater harvesting'
    ],
    nearby: [
      { label: 'Kihim Beach', distance: '1.8 km' },
      { label: 'Mandwa Jetty (Ro-Ro Ferry)', distance: '6.2 km' },
      { label: 'Alibaug Town Market', distance: '5.5 km' }
    ],
    amenities: ['Private courtyard', 'Plunge pool', 'Staff quarters', 'Solar power', 'Landscaped garden', 'Rainwater harvesting', 'Wi-Fi ready', 'Gated entry'],
    description: 'A serene contemporary villa arranged around a planted tropical courtyard and reflection pool, with deep shaded verandahs and natural materials that keep every room effortlessly cool through summer.\n\nFloor-to-ceiling sliding doors erase the boundary between indoors and the garden. Each of the four bedrooms enjoys private garden outlooks, bespoke teak joinery, and quiet lime-plastered baths.',
    images: photoSet(['hero', 'living', 'bedroom', 'dining', 'kitchen', 'bathroom'])
  },
  {
    title: 'Hillside Residence',
    location: 'Mussoorie, Uttarakhand',
    propertyType: 'villa',
    purpose: 'sale',
    furnishing: 'furnished',
    price: 52000000,
    bedrooms: 5,
    bathrooms: 5,
    area: 5100,
    floor: '3 terraced levels',
    parking: '3 private driveway spots',
    facing: 'North-West (Valley views)',
    propertyAge: 'Ready to move · Built 2022',
    maintenance: 15000,
    featured: true,
    availability: 'available',
    highlights: [
      'Stepped three-level layout with unobstructed views',
      'Double-height living room anchored by a stone hearth',
      'Dedicated study and reading room',
      'Wrap-around sunlit deck overlooking native flora'
    ],
    nearby: [
      { label: 'Landour Clock Tower', distance: '2.2 km' },
      { label: 'Mall Road', distance: '3.1 km' },
      { label: 'Dehradun Airport', distance: '54 km' }
    ],
    amenities: ['Valley views', 'Fireplace', 'Terraced garden', 'Library', 'Guest suite', 'Power backup', 'Private parking'],
    description: 'A warm timber and stone residence stepping gently down a quiet hillside so that every bedroom and living space frames long views across the valley.\n\nInteriors balance handmade lime plaster walls, natural oak cabinetry, and soft linen upholstery for an understated sanctuary ideal as a year-round home or weekend retreat.',
    images: photoSet(['bedroom', 'dining', 'living', 'kitchen', 'bathroom', 'hero'])
  },
  {
    title: 'The Garden Residence',
    location: 'Rajpur Road, Dehradun',
    propertyType: 'independent house',
    purpose: 'sale',
    furnishing: 'semi-furnished',
    price: 18500000,
    bedrooms: 3,
    bathrooms: 3,
    area: 2400,
    floor: 'Ground + First floor',
    parking: '2-car enclosed garage',
    facing: 'East',
    propertyAge: '4 years old',
    maintenance: 4500,
    featured: false,
    availability: 'available',
    highlights: [
      'Mature private orchard garden with mango and frangipani trees',
      'Sunlit ground-floor study / home office',
      'Breathable lime-plaster interiors with cross ventilation'
    ],
    nearby: [
      { label: 'Jakhan Market', distance: '1.1 km' },
      { label: 'Pacific Mall Dehradun', distance: '2.4 km' },
      { label: 'Max Super Speciality Hospital', distance: '2.8 km' }
    ],
    amenities: ['Mature garden', 'Home office', 'Two-car garage', 'Modular kitchen', 'Solar water heater', 'Security'],
    description: 'A calm family home tucked behind a mature screen of trees along Rajpur Road, featuring a quiet study, open-plan dining room, and a bright modular kitchen.\n\nCrafted with natural stone, teak doors, and breathable finishes, it stays comfortable across seasons while remaining minutes from Dehradun’s best schools and cafes.',
    images: photoSet(['dining', 'hero', 'kitchen', 'living', 'bedroom', 'bathroom'])
  },
  {
    title: 'Concrete Loft, Indiranagar',
    location: 'Indiranagar, Bengaluru',
    propertyType: 'apartment',
    purpose: 'rent',
    furnishing: 'furnished',
    price: 150000,
    deposit: 600000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1300,
    floor: 'Top floor (4th of 4)',
    parking: '1 covered basement slot',
    facing: 'South-East',
    propertyAge: '2 years old',
    maintenance: 8500,
    featured: false,
    availability: 'under offer',
    highlights: [
      'Top-floor privacy with abundant natural daylight',
      'Bespoke brushed-steel island kitchen with built-in appliances',
      'Walkable to Indiranagar Metro & 100 Feet Road'
    ],
    nearby: [
      { label: 'Indiranagar Metro Station', distance: '0.6 km' },
      { label: '100 Feet Road Cafes', distance: '0.3 km' },
      { label: 'Manipal Hospital', distance: '2.9 km' }
    ],
    amenities: ['Roof terrace', 'Lift', 'Covered parking', 'Power backup', 'High-speed fibre', '24x7 Security'],
    description: 'A top-floor designer apartment in the heart of Indiranagar combining clean architectural lines, natural oak joinery, and bright open spaces suited for modern city living.\n\nAvailable immediately on a long-term lease, fully furnished with custom teak pieces, linen drapery, and a chef-grade kitchen.',
    images: photoSet(['kitchen', 'living', 'bedroom', 'balcony', 'dining', 'bathroom'])
  },
  {
    title: 'Verandah Suite, Colaba',
    location: 'Colaba, Mumbai',
    propertyType: 'apartment',
    purpose: 'rent',
    furnishing: 'furnished',
    price: 210000,
    deposit: 800000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1480,
    floor: '6th of 7 floors',
    parking: '1 dedicated open slot',
    facing: 'West (Harbour light)',
    propertyAge: 'Heritage restored · 2024',
    maintenance: 10000,
    featured: false,
    availability: 'available',
    highlights: [
      'Restored heritage building steps from the seafront',
      'Deep private balcony ideal for outdoor dining',
      'Turnkey designer interiors ready to move in'
    ],
    nearby: [
      { label: 'Gateway of India', distance: '0.8 km' },
      { label: 'Kala Ghoda Art Precinct', distance: '1.3 km' },
      { label: 'Bombay Presidency Hospital', distance: '1.9 km' }
    ],
    amenities: ['Balcony terrace', 'Heritage lift', 'Concierge', 'Furnished kitchen', 'AC in all rooms', 'Security'],
    description: 'A serene two-bedroom heritage apartment on a quiet tree-lined lane in Colaba, pairing classic proportions with calm contemporary finishes.\n\nEnjoy morning light across the dining room, a spacious spa bathroom with fluted glass, and sunset views from the planted terrace balcony.',
    images: photoSet(['balcony', 'bedroom', 'living', 'bathroom', 'dining', 'kitchen'])
  }
];

const enquiries = [
  { name: 'Aarav Mehta', email: 'aarav.mehta@example.com', phone: '9810012345', kind: 'viewing', preferredDate: '2026-12-27', preferredTime: '11:00 AM', message: 'We would like to arrange a viewing this weekend. Is the property still available?', pick: 0 },
  { name: 'Sana Kapoor', email: 'sana.kapoor@example.com', phone: '9899098990', kind: 'enquiry', message: 'Could you share the floor plan and the annual maintenance charges?', pick: 1 },
  { name: 'Rohan Verma', email: 'rohan.verma@example.com', phone: '9822011223', kind: 'enquiry', message: 'I am interested in properties near Dehradun. Please send me similar listings.', pick: null }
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
  for (const item of properties) {
    created.push(await Property.create({ ...item, published: true }));
  }
  for (const e of enquiries) {
    await Enquiry.create({
      name: e.name,
      email: e.email,
      phone: e.phone,
      kind: e.kind || 'enquiry',
      preferredDate: e.preferredDate || '',
      preferredTime: e.preferredTime || '',
      message: e.message,
      property: e.pick === null ? null : created[e.pick]._id
    });
  }
  console.log(`Added ${created.length} published demo properties (6-7 photos each) and ${enquiries.length} demo enquiries.`);
}

run()
  .catch((err) => { console.error('Failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());