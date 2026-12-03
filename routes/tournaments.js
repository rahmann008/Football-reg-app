const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Player = require('../models/Player');

const isValidId = (value) => mongoose.Types.ObjectId.isValid(value);
const allowedFields = [
  'name', 'type', 'format', 'location', 'startDate', 'endDate',
  'description', 'logoUrl', 'status', 'organizer'
];

function pickTournamentFields(body) {
  return allowedFields.reduce((result, field) => {
    if (body[field] !== undefined) result[field] = body[field];
    return result;
  }, {});
}

router.post('/', async (req, res) => {
  try {
    const payload = pickTournamentFields(req.body);
    if (!payload.name || !payload.type || !payload.startDate || !payload.endDate) {
      return res.status(400).json({
        error: 'name, type, startDate and endDate are required'
      });
    }

    const tournament = await Tournament.create(payload);
    return res.status(201).json(tournament);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// List tournaments. Optional filters: year, status and organizer.
router.get('/', async (req, res) => {
  try {
    const query = {};

    if (req.query.year) {
      const year = Number.parseInt(req.query.year, 10);
      if (!Number.isInteger(year)) {
        return res.status(400).json({ error: 'year must be a valid number' });
      }
      query.startDate = {
        $gte: new Date(Date.UTC(year, 0, 1)),
        $lt: new Date(Date.UTC(year + 1, 0, 1))
      };
    }

    if (req.query.status) query.status = req.query.status;
    if (req.query.organizer) query.organizer = req.query.organizer;

    const tournaments = await Tournament.find(query).sort({ startDate: -1, name: 1 });
    return res.json(tournaments);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/by-year/:year', async (req, res) => {
  try {
    const year = Number.parseInt(req.params.year, 10);
    if (!Number.isInteger(year)) {
      return res.status(400).json({ error: 'year must be a valid number' });
    }

    const tournaments = await Tournament.find({
      startDate: {
        $gte: new Date(Date.UTC(year, 0, 1)),
        $lt: new Date(Date.UTC(year + 1, 0, 1))
      }
    }).sort({ startDate: 1, name: 1 });

    return res.json(tournaments);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/:id/teams', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }

    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });

    const teams = await Team.find({ tournament: tournament._id })
      .populate('players')
      .populate('captain')
      .populate('viceCaptain')
      .sort({ name: 1 });

    // A permanent player may join different tournaments, but only one team in this tournament.
    const assignedPlayerIds = teams.flatMap((team) => team.players.map((player) => player._id));
    const unassignedPlayers = await Player.find({
      _id: { $nin: assignedPlayerIds }
    }).sort({ name: 1 });

    return res.json({ tournament, teams, unassignedPlayers });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/:id/teams', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }

    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Team name is required' });

    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });

    const duplicate = await Team.findOne({
      tournament: tournament._id,
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    });
    if (duplicate) {
      return res.status(409).json({ error: 'A team with this name already exists in the tournament' });
    }

    const team = await Team.create({ name, tournament: tournament._id, players: [] });
    return res.status(201).json(team);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    return res.json(tournament);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      pickTournamentFields(req.body),
      { new: true, runValidators: true }
    );
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    return res.json(tournament);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// Legacy update contract: callers must now supply _id to avoid modifying an arbitrary tournament.
router.put('/', async (req, res) => {
  if (!req.body._id) {
    return res.status(400).json({ error: '_id is required when updating at this path' });
  }
  req.params.id = req.body._id;
  try {
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      pickTournamentFields(req.body),
      { new: true, runValidators: true }
    );
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    return res.json(tournament);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }

    const teamCount = await Team.countDocuments({ tournament: req.params.id });
    if (teamCount > 0 && req.query.cascade !== 'true') {
      return res.status(409).json({
        error: 'Tournament has teams. Remove them first or use cascade=true.'
      });
    }

    if (req.query.cascade === 'true') {
      await Team.deleteMany({ tournament: req.params.id });
    }

    const tournament = await Tournament.findByIdAndDelete(req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    return res.json({ message: 'Tournament deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
