const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/signup
router.post('/', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json({ message: 'Signup successful. Awaiting admin approval.' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
