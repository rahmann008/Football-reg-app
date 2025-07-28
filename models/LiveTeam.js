const mongoose = require('mongoose');

const liveTeamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  tournament: {
    type: String,
    default: '',
  },
  jerseyImageUrl: {
    type: String,
    default: '',
  },
}, {
  timestamps: true, // adds createdAt and updatedAt
});

module.exports = mongoose.model('LiveTeam', liveTeamSchema);
