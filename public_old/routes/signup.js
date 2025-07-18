const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/signup
router.post('/', async (req, res) => {
  try {
    const {
      name,
      fatherName,
      dob,
      idType,
      idNumber,
      phone,
      password
    } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const user = new User({
      name,
      fatherName,
      dob,
      idType,
      idNumber,
      phone,
      password,
      isAdmin: false
    });

    await user.save();
    res.status(201).json({ message: 'Signup successful. Awaiting admin approval.' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;

