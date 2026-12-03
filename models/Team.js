const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', default: null },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null },
  viceCaptain: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null }
}, { timestamps: true });

teamSchema.index({ tournament: 1, name: 1 });

module.exports = mongoose.model('Team', teamSchema);
