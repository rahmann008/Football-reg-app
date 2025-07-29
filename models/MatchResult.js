const mongoose = require('mongoose');

const MatchResultSchema = new mongoose.Schema({
  fixtureId: { type: mongoose.Schema.Types.ObjectId, ref: 'Fixture' },
  teamAScore: Number,
  teamBScore: Number,
  goalScorers: [{
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'LivePlayer' },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveTeam' },
    goals: Number
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MatchResult', MatchResultSchema);
