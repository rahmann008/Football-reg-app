const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: String,
  location: String,
  startDate: Date,
  endDate: Date,
  description: String
});

module.exports = mongoose.model('Tournament', tournamentSchema);
