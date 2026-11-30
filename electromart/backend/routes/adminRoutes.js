const express = require('express');
const router = express.Router();
const { login, getStats, getUsers, deleteUser } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', login);
router.get('/stats', protect, getStats);
router.get('/users', protect, getUsers);
router.delete('/users/:id', protect, deleteUser);

module.exports = router;
