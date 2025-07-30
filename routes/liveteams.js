const express = require('express');
const router = express.Router();
const LiveTeam = require('../models/LiveTeam');

// GET all teams from LiveTeam.js
router.get('/teams', async (req, res) => {
  try {
    const teams = await LiveTeam.find({});
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
