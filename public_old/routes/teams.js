
const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const Player = require('../models/Player');

// GET available players not assigned to any team
router.get('/available-players', async (req, res) => {
  try {
    const assignedPlayers = await Team.aggregate([
      { $unwind: "$players" },
      { $group: { _id: null, allPlayers: { $addToSet: "$players" } } }
    ]);
    const assignedIds = Array.isArray(assignedPlayers) && assignedPlayers.length > 0
      ? assignedPlayers[0].allPlayers
      : [];
    const availablePlayers = await Player.find({ _id: { $nin: assignedIds } });
    res.json(availablePlayers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET teams by tournament ID
router.get('/by-tournament/:tournamentId', async (req, res) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId })
      .populate('players')
      .populate('captain')
      .populate('viceCaptain');
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET team by ID
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('players')
      .populate('captain')
      .populate('viceCaptain');
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all teams
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().populate('players');
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update team name
router.put('/:id', async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true });
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add player to team
router.post('/:id/players', async (req, res) => {
  try {
    const playerId = req.body.playerId;
    const existingTeam = await Team.findOne({ players: playerId });
    if (existingTeam) {
      return res.status(400).json({ error: 'Player is already assigned to another team.' });
    }
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Team not found.' });
    }
    team.players.push(playerId);
    await team.save();
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove player from team
router.delete('/:id/players/:playerId', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    team.players.pull(req.params.playerId);
    await team.save();
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new team with tournamentId
router.post('/', async (req, res) => {
  try {
    const team = new Team({
      name: req.body.name,
      tournament: req.body.tournamentId,
      players: []
    });
    await team.save();
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Set captain and vice-captain
router.put('/:id/roles', async (req, res) => {
  const { captainId, viceCaptainId } = req.body;
  if (captainId === viceCaptainId) {
    return res.status(400).json({ error: 'Captain and Vice-Captain cannot be the same player.' });
  }
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const isCaptainInTeam = team.players.some(p => p.toString() === captainId);
    const isViceInTeam = team.players.some(p => p.toString() === viceCaptainId);
    if (!isCaptainInTeam || !isViceInTeam) {
      return res.status(400).json({ error: 'Both players must be part of the team.' });
    }
    team.captain = captainId;
    team.viceCaptain = viceCaptainId;
    await team.save();
    res.json({ message: 'Roles updated successfully', team });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
