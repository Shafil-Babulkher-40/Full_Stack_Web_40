// PRACTICAL 9 - STEP 1: CRUD using a plain JavaScript array (no database)
// Run with:  npm run array-demo      (starts on http://localhost:5001)
// Data is LOST when the server restarts. That is why the real project uses MongoDB.
const express = require('express');
const app = express();
app.use(express.json());

let products = [
  { id: 1, name: 'LED Bulb 9W', price: 99 },
  { id: 2, name: 'Ceiling Fan 1200mm', price: 2499 },
];
let nextId = 3;

// READ all
app.get('/api/products', (req, res) => res.status(200).json(products));

// READ one
app.get('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// CREATE
app.post('/api/products', (req, res) => {
  const { name, price } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'name and price are required' });
  const product = { id: nextId++, name, price: Number(price) };
  products.push(product);
  res.status(201).json(product);
});

// UPDATE
app.put('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const { name, price } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'name and price are required' });
  product.name = name;
  product.price = Number(price);
  res.json(product);
});

// DELETE
app.delete('/api/products/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Product not found' });
  products.splice(index, 1);
  res.json({ message: 'Product deleted' });
});

app.listen(5001, () => console.log('Array CRUD demo running on http://localhost:5001'));
