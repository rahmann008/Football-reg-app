
const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Player = require('../models/Player');

// Create a new tournament
/* router.post('/', async (req, res) => {
  try {
    const tournament = new Tournament(req.body);
    await tournament.save();
    res.status(201).json(tournament);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}); */

// router.post('/', async (req, res) => {
router.post('/', async (req, res) => {
  try {
    const { name, type, location, startDate, endDate, description } = req.body;

    // Manual validation
    if (!name || !type || !startDate || !endDate) {
      return res.status(400).json({ error: "Missing required fields: name, type, startDate, endDate" });
    }

    const tournament = new Tournament({
      name,
      type,
      location,
      startDate,
      endDate,
      description
    });

    await tournament.save();
    res.status(201).json(tournament);
  } catch (error) {
    console.error("Error creating tournament:", error);
    res.status(400).json({ error: error.message });
  }
});


// Update tournament details
router.put('/', async (req, res) => {
  try {
    const tournament = await Tournament.findOneAndUpdate({}, req.body, { new: true });
    res.status(200).json(tournament);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get a single tournament (currently returns the first one)
router.get('/', async (req, res) => {
  try {
    const tournament = await Tournament.findOne({});
    res.status(200).json(tournament);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get tournaments by year
//router.get('//by-year/:year', async (req, res) => {
router.get('/by-year/:year', async (req, res) => {  
  try {
    const year = parseInt(req.params.year);
    const start = new Date(`${year}-01-01`);
    const end = new Date(`${year}-12-31`);
    const tournaments = await Tournament.find({
      startDate: { $gte: start, $lte: end }
    });
    res.status(200).json(tournaments);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get teams by tournament ID
router.get('/teams/by-tournament/:id', async (req, res) => {
  try {
   const teams = await Team.find({ tournamentId: req.params.id }).populate('players')
   .populate('captain')
  .populate('viceCaptain');
    
/* const teams = await Team.find({ tournament: req.params.id })
  .populate('players')
  .populate('captain')
  .populate('viceCaptain');
 */
   res.status(200).json(teams);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Create a new team
router.post('/teams', async (req, res) => {
  try {
    const { name, tournamentId } = req.body;
    const team = new Team({ name, tournamentId, players: [] });
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get unassigned players for a tournament
router.get('/players/unassigned/:tournamentId', async (req, res) => {
  try {
    const teams = await Team.find({ tournamentId: req.params.tournamentId });
    const assignedPlayerIds = teams.flatMap(team => team.players);
    const unassignedPlayers = await Player.find({ _id: { $nin: assignedPlayerIds } });
    res.status(200).json(unassignedPlayers);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Add player to a team
router.post('/teams/:teamId/add-player', async (req, res) => {
  try {
    const { playerId } = req.body;
    const team = await Team.findById(req.params.teamId);
    if (!team.players.includes(playerId)) {
      team.players.push(playerId);
      await team.save();
    }
    res.status(200).json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});


// Delete a tournament by ID
router.delete('/:id', async (req, res) => {
  try {
    const result = await Tournament.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.status(200).json({ message: 'Tournament deleted successfully' });
  } catch (error) {
    console.error('Error deleting tournament:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tournaments/:id/teams
router.get('/api/tournament/:id/teams', async (req, res) => {
  try {
    const tournamentId = req.params.id;

    // Fetch teams for the tournament
    const teams = await Team.find({ tournament: tournamentId }).populate('players');

    // Get all players assigned to teams
    const assignedPlayerIds = teams.flatMap(team => team.players.map(p => p._id));

    // Get unassigned players (not in any team)
    const unassignedPlayers = await Player.find({
      _id: { $nin: assignedPlayerIds }
    });

    res.json({
      teams: teams.map(team => ({
        name: team.name,
        players: team.players.map(p => ({ name: p.name }))
      })),
      unassignedPlayers: unassignedPlayers.map(p => ({ name: p.name }))
    });
  } catch (err) {
    console.error('Error fetching teams:', err);
    res.status(500).json({ error: 'Failed to load team data' });
  }
});


module.exports = router;
