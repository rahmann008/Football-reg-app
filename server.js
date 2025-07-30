
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Route Imports
const playerRoutes = require('./routes/players');
const tournamentRoutes = require('./routes/tournaments');
const photoRoutes = require('./routes/photos');
const signupRoutes = require('./routes/signup');
const userRoutes = require('./routes/users');
const teamRoutes = require('./routes/teams');
const liveAdminRoutes = require('./routes/liveAdminRoutes');
const fixtureRoutes = require('./routes/fixtures');
const liveTeamRoutes = require('./routes/liveteams');


// Route Registration
app.use('/api/players', playerRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/signup', signupRoutes);
app.use('/api/users', userRoutes);
// app.use('/api/teams', teamRoutes);
app.use('/api/live', liveAdminRoutes);
app.use('/api', fixtureRoutes);
app.use('/api', liveTeamRoutes);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


app.get('/', (req, res) => {
  res.send('Server is running');
});

