const mongoose = require('mongoose');

const livePlayerSchema = new mongoose.Schema({
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LiveTeam',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  position: {
    type: String,
    default: '',
  },
  jerseyNumber: {
    type: Number,
    default: 0,
  },
  phoneNumber: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('LivePlayer', livePlayerSchema);
