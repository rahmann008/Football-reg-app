const express = require('express');
const { hashPassword } = require('../utils/passwords');
const router = express.Router();
const User = require('../models/User');

router.post('/', async (req, res) => {
  try {
    const { name, fatherName, dob, idType, idNumber, phone, password } = req.body;
    if (!name || !idNumber || !password) {
      return res.status(400).json({ error: 'name, idNumber and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }
    if (await User.exists({ idNumber: idNumber.trim() })) {
      return res.status(409).json({ error: 'An account with this ID number already exists' });
    }

    const hashedPassword = await hashPassword(password);
    await User.create({
      name, fatherName, dob, idType,
      idNumber: idNumber.trim(),
      phone,
      password: hashedPassword,
      isAdmin: false,
      isSuperAdmin: false
    });

    return res.status(201).json({ message: 'Signup successful.' });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

module.exports = router;
