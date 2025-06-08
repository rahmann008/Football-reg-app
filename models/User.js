const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  fatherName: String,
  dob: Date,
  idType: String,
  idNumber: String,
  phone: String,
  isAdmin: { type: Boolean, default: false }
});

module.exports = mongoose.model('User', userSchema);
