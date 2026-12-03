const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // Football side size, retained for compatibility with the existing UI (3's, 5's, etc.).
  type: { type: String, required: true, trim: true },
  format: {
    type: String,
    enum: ['league', 'knockout', 'hybrid'],
    default: 'league'
  },
  location: { type: String, trim: true, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  description: { type: String, trim: true, default: '' },
  logoUrl: { type: String, trim: true, default: '' },
  status: {
    type: String,
    enum: ['draft', 'upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'draft'
  },
  // Optional now; this supports organizer ownership when authentication is upgraded.
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

tournamentSchema.path('endDate').validate(function validateDateRange(endDate) {
  return !this.startDate || !endDate || endDate >= this.startDate;
}, 'End date must be on or after the start date.');

tournamentSchema.index({ startDate: 1 });
tournamentSchema.index({ organizer: 1, status: 1 });

module.exports = mongoose.model('Tournament', tournamentSchema);
