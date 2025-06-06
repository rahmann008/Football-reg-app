const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');

// Update tournament info
router.put('/', async (req, res) => {
  try {
    const tournament = await Tournament.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.status(200).send(tournament);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get tournament info
router.get('/', async (req, res) => {
  try {
    const tournament = await Tournament.findOne({});
    res.status(200).send(tournament);
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;
