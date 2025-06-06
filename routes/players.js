const express = require('express');
const router = express.Router();
const Player = require('../models/Player');

// Create a new player
router.post('/', async (req, res) => {
  const player = new Player(req.body);
  try {
    await player.save();
    res.status(201).send(player);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all players
router.get('/', async (req, res) => {
  try {
    const players = await Player.find({});
    res.status(200).send(players);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get player by ID
router.get('/:id', async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) return res.status(404).send();
    res.status(200).send(player);
  } catch (error) {
    res.status(500).send(error);
  }
});


// Delete player by ID
router.delete('/:id', async (req, res) => {
  try {
    const player = await Player.findByIdAndDelete(req.params.id);
    if (!player) return res.status(404).send({ message: 'Player not found' });
    res.status(200).send(player);
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;
