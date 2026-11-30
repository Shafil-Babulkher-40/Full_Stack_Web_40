const express = require('express');
const router = express.Router();
const c = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', c.getProducts);
router.get('/:id', c.getProductById);
router.post('/', protect, c.createProduct);
router.put('/:id', protect, c.updateProduct);
router.delete('/:id', protect, c.deleteProduct);

module.exports = router;
