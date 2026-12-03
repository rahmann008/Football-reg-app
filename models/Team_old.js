const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: String,
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null },
  viceCaptain: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null }

});

module.exports = mongoose.model('Team', teamSchema);
