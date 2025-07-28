const express = require('express');
const router = express.Router();
const LiveTeam = require('../models/LiveTeam');
const LivePlayer = require('../models/LivePlayer');

// Get all teams with their players
router.get('/teams', async (req, res) => {
  try {
    const teams = await LiveTeam.find();
    const teamsWithPlayers = await Promise.all(teams.map(async (team) => {
      const players = await LivePlayer.find({ teamId: team._id });
      return { ...team.toObject(), players };
    }));
    res.json(teamsWithPlayers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new team
router.post('/team', async (req, res) => {
  try {
    const { name, tournament, jerseyImageUrl } = req.body;
    const team = new LiveTeam({ name, tournament, jerseyImageUrl });
    await team.save();
    res.status(201).json(team);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update team name
router.put('/team/:id', async (req, res) => {
  try {
    const { name } = req.body;
    const team = await LiveTeam.findByIdAndUpdate(req.params.id, { name }, { new: true });
    res.json(team);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a team and its players
router.delete('/team/:id', async (req, res) => {
  try {
    await LivePlayer.deleteMany({ teamId: req.params.id });
    await LiveTeam.findByIdAndDelete(req.params.id);
    res.json({ message: 'Team and players deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a player
router.post('/player', async (req, res) => {
  try {
    const { teamId, name, position, jerseyNumber, phoneNumber } = req.body;
    const player = new LivePlayer({ teamId, name, position, jerseyNumber, phoneNumber });
    await player.save();
    res.status(201).json(player);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a player
router.delete('/player/:id', async (req, res) => {
  try {
    await LivePlayer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Player deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update player details
router.put('/player/:id', async (req, res) => {
  try {
    const updatedPlayer = await LivePlayer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedPlayer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


module.exports = router;
