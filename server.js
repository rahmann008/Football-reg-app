const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const playerRoutes = require('./routes/players');
const tournamentRoutes = require('./routes/tournaments');
const photoRoutes = require('./routes/photos');
const signupRoutes = require('./routes/signup');
const userRoutes = require('./routes/users');
const teamRoutes = require('./routes/teams');
const liveAdminRoutes = require('./routes/liveAdminRoutes');
const fixtureRoutes = require('./routes/fixtures');
const liveTeamRoutes = require('./routes/liveteams');

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.use('/api/players', playerRoutes);
app.use('/api/tournaments', tournamentRoutes);
// Backward-compatible alias for existing pages using the singular path.
app.use('/api/tournament', tournamentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/signup', signupRoutes);
app.use('/api/users', userRoutes);
app.use('/api/live', liveAdminRoutes);
app.use('/api', fixtureRoutes);
app.use('/api', liveTeamRoutes);

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'Index.html'));
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
