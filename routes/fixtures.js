const express = require('express');
const router = express.Router();
const Fixture = require('../models/Fixture');
const MatchResult = require('../models/MatchResult');

// Create a new fixture
router.post('/fixtures', async (req, res) => {
  try {
    const fixture = new Fixture(req.body);
    await fixture.save();
    res.status(201).json(fixture);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all fixtures
router.get('/fixtures', async (req, res) => {
  try {
    const fixtures = await Fixture.find().populate('teamA teamB');
    res.json(fixtures);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a match result
router.post('/match-results', async (req, res) => {
  try {
    const result = new MatchResult(req.body);
    await result.save();
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all match results
router.get('/match-results', async (req, res) => {
  try {
    const results = await MatchResult.find().populate('fixtureId goalScorers.playerId goalScorers.teamId');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
