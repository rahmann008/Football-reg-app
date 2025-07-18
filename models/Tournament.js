const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  
name: { type: String, required: true },
  type: { type: String, required: true }, 
  location: String,
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  description: String

});

module.exports = mongoose.model('Tournament', tournamentSchema);
