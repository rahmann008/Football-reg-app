const express = require('express');
const { hashPassword, verifyPassword } = require('../utils/passwords');
const router = express.Router();
const User = require('../models/User');

router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ name: 1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/:id/admin', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isAdmin: Boolean(req.body.isAdmin) },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.put('/:id/password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }
    const hashedPassword = await hashPassword(password);
    const user = await User.findByIdAndUpdate(req.params.id, { password: hashedPassword });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ message: 'Password reset successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { idNumber, password } = req.body;
    if (!idNumber || !password) {
      return res.status(400).json({ error: 'idNumber and password are required' });
    }
    const user = await User.findOne({ idNumber: idNumber.trim() });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const verification = await verifyPassword(password, user.password);
    if (verification.passwordResetRequired) {
      return res.status(409).json({ error: 'Password reset required for this legacy account' });
    }
    if (!verification.valid) return res.status(401).json({ error: 'Invalid credentials' });
    if (verification.needsRehash) {
      user.password = await hashPassword(password);
      await user.save();
    }

    return res.json({
      message: 'Login successful',
      userId: user._id,
      isAdmin: user.isAdmin,
      isSuperAdmin: user.isSuperAdmin
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ message: 'User deleted' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
