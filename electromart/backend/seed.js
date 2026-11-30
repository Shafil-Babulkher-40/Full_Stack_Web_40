// Fills MongoDB with 20 sample electrical products.
// Run with:  npm run seed      (WARNING: deletes existing products first)
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const img = (text) => `https://placehold.co/600x600/EEF2F8/0B1F3A/png?text=${encodeURIComponent(text)}`;

const products = [
  { name: 'Philips 9W LED Bulb (Pack of 4)', description: 'Energy saving 9W cool daylight LED bulbs with B22 base. Long life of up to 15,000 hours and instant light.', price: 449, discountPrice: 349, category: 'LED Lights', brand: 'Philips', rating: 4.5, stock: 120 },
  { name: 'Syska 20W LED Batten Tube Light', description: '4 feet LED batten with 20W output and 2000 lumens. Slim body, easy to fit and low power consumption.', price: 599, discountPrice: 479, category: 'LED Lights', brand: 'Syska', rating: 4.3, stock: 85 },
  { name: 'Havells 1200mm Ceiling Fan', description: 'High speed 3 blade ceiling fan with powder coated finish and copper winding motor. Silent operation.', price: 3299, discountPrice: 2799, category: 'Fans', brand: 'Havells', rating: 4.6, stock: 40 },
  { name: 'Usha Maxx Air 400mm Table Fan', description: 'Powerful table fan with 3 speed settings and tilt adjustment. Ideal for bedroom and office desk.', price: 1899, discountPrice: 0, category: 'Fans', brand: 'Usha', rating: 4.2, stock: 30 },
  { name: 'Anchor Roma 6A Modular Switch (Set of 10)', description: 'Premium modular 1-way switches with a smooth finish. Fire retardant polycarbonate body.', price: 520, discountPrice: 430, category: 'Switches', brand: 'Anchor', rating: 4.4, stock: 200 },
  { name: 'Legrand Myrius 16A Power Socket', description: '16A 3-pin power socket with safety shutter, suitable for ACs and heavy appliances.', price: 189, discountPrice: 0, category: 'Switches', brand: 'Legrand', rating: 4.1, stock: 150 },
  { name: 'Polycab 1.5 sq mm Copper Wire (90 m)', description: 'FR PVC insulated 1.5 sq mm single core copper wire for home wiring. ISI marked.', price: 1750, discountPrice: 1599, category: 'Wires and Cables', brand: 'Polycab', rating: 4.7, stock: 60 },
  { name: 'Finolex 4 sq mm Copper Cable (90 m)', description: 'Heavy duty 4 sq mm flexible copper cable for AC and geyser connections.', price: 5200, discountPrice: 4799, category: 'Wires and Cables', brand: 'Finolex', rating: 4.6, stock: 25 },
  { name: 'Taparia 8 Piece Electrician Tool Kit', description: 'Complete kit with pliers, screwdrivers, cutter and tester with insulated handles.', price: 899, discountPrice: 749, category: 'Electrical Tools', brand: 'Taparia', rating: 4.5, stock: 70 },
  { name: 'Fluke-style Digital Multimeter DT-830', description: 'Digital multimeter to measure AC/DC voltage, current and resistance with continuity buzzer.', price: 699, discountPrice: 599, category: 'Electrical Tools', brand: 'Mastech', rating: 4.0, stock: 55 },
  { name: 'Schneider 63A Double Pole Isolator', description: '63A double pole isolator for the main supply switch. Easy DIN rail mounting.', price: 1150, discountPrice: 0, category: 'Circuit Breakers', brand: 'Schneider', rating: 4.3, stock: 35 },
  { name: 'Havells 100A Four Pole Changeover Switch', description: 'Four pole changeover switch for generator and mains supply. Heavy duty contacts.', price: 3400, discountPrice: 2999, category: 'Circuit Breakers', brand: 'Havells', rating: 4.4, stock: 18 },
  { name: 'Legrand 32A Single Pole MCB', description: 'C-curve 32A single pole MCB with 10kA breaking capacity. Protects against overload and short circuit.', price: 320, discountPrice: 275, category: 'MCB and RCCB', brand: 'Legrand', rating: 4.5, stock: 90 },
  { name: 'Schneider 40A 30mA RCCB (2 Pole)', description: 'Residual current circuit breaker that protects from electric shock and earth leakage.', price: 2450, discountPrice: 2199, category: 'MCB and RCCB', brand: 'Schneider', rating: 4.6, stock: 28 },
  { name: 'Wall Mount Cable Clips (Pack of 100)', description: 'Self adhesive and nail type cable clips to tidy up wires on walls. White colour.', price: 149, discountPrice: 0, category: 'Electrical Accessories', brand: 'Generic', rating: 3.9, stock: 300 },
  { name: 'Insulation Tape 10 Piece Combo', description: 'PVC electrical insulation tape, flame retardant, assorted colours, 10 rolls.', price: 249, discountPrice: 199, category: 'Electrical Accessories', brand: '3M', rating: 4.4, stock: 180 },
  { name: 'Goldmedal 4 Socket Extension Board 3m', description: '4 socket extension board with surge protector, individual switches and 3 metre cord.', price: 699, discountPrice: 579, category: 'Extension Boards', brand: 'Goldmedal', rating: 4.3, stock: 75 },
  { name: 'Belkin 6 Socket Surge Protector 2m', description: '6 socket surge protector with master switch and 2400 J protection for computers and TVs.', price: 1799, discountPrice: 1499, category: 'Extension Boards', brand: 'Belkin', rating: 4.5, stock: 33 },
  { name: 'Meanwell 12V 10A SMPS Power Supply', description: '12V 10A metal body power supply for CCTV cameras and LED strips.', price: 899, discountPrice: 799, category: 'Power Supplies', brand: 'Meanwell', rating: 4.4, stock: 48 },
  { name: 'Mi 65W USB-C Fast Charger', description: '65W GaN USB-C charger for laptops and phones. Compact design with multi device protection.', price: 2499, discountPrice: 1999, category: 'Power Supplies', brand: 'Xiaomi', rating: 4.2, stock: 60 },
].map((p) => ({ ...p, image: img(p.name.split(' ').slice(0, 3).join(' ')) }));

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany();
    const created = await Product.insertMany(products);
    console.log(`Seeded ${created.length} products.`);
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
  }
};

run();
