const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: String,
  fatherName: String,
  dob: Date,
  idType: String,
  idNumber: String,
  phone: String,
  position: String,
  division: String,
  registrationDate: Date
});

module.exports = mongoose.model('Player', playerSchema);
