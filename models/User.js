const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  fatherName: { type: String, trim: true, default: '' },
  dob: Date,
  idType: { type: String, trim: true, default: '' },
  idNumber: { type: String, required: true, trim: true, index: true },
  phone: { type: String, trim: true, default: '' },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  isSuperAdmin: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
