const mongoose = require('mongoose');

const FixtureSchema = new mongoose.Schema({
  teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveTeam' },
  teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveTeam' },
  groupName: String,
  round: String,
  matchDate: Date,
  matchType: { type: String, enum: ['group', 'knockout'] },
  status: { type: String, enum: ['scheduled', 'completed'], default: 'scheduled' }
});

module.exports = mongoose.model('Fixture', FixtureSchema);
