const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Team = require('../models/Team');
const Player = require('../models/Player');
const Tournament = require('../models/Tournament');

const isValidId = (value) => mongoose.Types.ObjectId.isValid(value);

async function populateTeam(query) {
  return query.populate('players').populate('captain').populate('viceCaptain');
}

router.get('/available-players', async (req, res) => {
  try {
    const teamFilter = {};
    if (req.query.tournamentId) {
      if (!isValidId(req.query.tournamentId)) {
        return res.status(400).json({ error: 'Invalid tournament ID' });
      }
      teamFilter.tournament = req.query.tournamentId;
    }

    const teams = await Team.find(teamFilter).select('players');
    const assignedIds = teams.flatMap((team) => team.players);
    const availablePlayers = await Player.find({ _id: { $nin: assignedIds } }).sort({ name: 1 });
    return res.json(availablePlayers);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/by-tournament/:tournamentId', async (req, res) => {
  try {
    if (!isValidId(req.params.tournamentId)) {
      return res.status(400).json({ error: 'Invalid tournament ID' });
    }
    const teams = await populateTeam(
      Team.find({ tournament: req.params.tournamentId }).sort({ name: 1 })
    );
    return res.json(teams);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.tournamentId) {
      if (!isValidId(req.query.tournamentId)) {
        return res.status(400).json({ error: 'Invalid tournament ID' });
      }
      query.tournament = req.query.tournamentId;
    }
    const teams = await populateTeam(Team.find(query).sort({ name: 1 }));
    return res.json(teams);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid team ID' });
    const team = await populateTeam(Team.findById(req.params.id));
    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.json(team);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const tournamentId = req.body.tournamentId || req.body.tournament || null;
    if (!name) return res.status(400).json({ error: 'Team name is required' });

    if (tournamentId) {
      if (!isValidId(tournamentId)) return res.status(400).json({ error: 'Invalid tournament ID' });
      const exists = await Tournament.exists({ _id: tournamentId });
      if (!exists) return res.status(404).json({ error: 'Tournament not found' });
    }

    const team = await Team.create({ name, tournament: tournamentId, players: [] });
    return res.status(201).json(team);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid team ID' });
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Team name is required' });
    const team = await Team.findByIdAndUpdate(req.params.id, { name }, { new: true, runValidators: true });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.json(team);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/:id/players', async (req, res) => {
  try {
    const { playerId } = req.body;
    if (!isValidId(req.params.id) || !isValidId(playerId)) {
      return res.status(400).json({ error: 'Invalid team or player ID' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!await Player.exists({ _id: playerId })) return res.status(404).json({ error: 'Player not found' });

    const assignmentQuery = { players: playerId, _id: { $ne: team._id } };
    if (team.tournament) assignmentQuery.tournament = team.tournament;
    const existingTeam = await Team.findOne(assignmentQuery);
    if (existingTeam) {
      return res.status(409).json({ error: 'Player is already assigned to another team in this tournament' });
    }

    if (!team.players.some((id) => id.toString() === playerId)) {
      team.players.push(playerId);
      await team.save();
    }
    return res.json(await populateTeam(Team.findById(team._id)));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/:id/players/:playerId', async (req, res) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.playerId)) {
      return res.status(400).json({ error: 'Invalid team or player ID' });
    }
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });

    team.players.pull(req.params.playerId);
    if (team.captain && team.captain.toString() === req.params.playerId) team.captain = null;
    if (team.viceCaptain && team.viceCaptain.toString() === req.params.playerId) team.viceCaptain = null;
    await team.save();
    return res.json(await populateTeam(Team.findById(team._id)));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/:id/roles', async (req, res) => {
  try {
    const { captainId, viceCaptainId } = req.body;
    if (!isValidId(req.params.id) || !isValidId(captainId) || !isValidId(viceCaptainId)) {
      return res.status(400).json({ error: 'Invalid team or player ID' });
    }
    if (captainId === viceCaptainId) {
      return res.status(400).json({ error: 'Captain and vice-captain cannot be the same player' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const members = team.players.map((id) => id.toString());
    if (!members.includes(captainId) || !members.includes(viceCaptainId)) {
      return res.status(400).json({ error: 'Both role holders must be members of the team' });
    }

    team.captain = captainId;
    team.viceCaptain = viceCaptainId;
    await team.save();
    return res.json(await populateTeam(Team.findById(team._id)));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid team ID' });
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
