const express = require('express');
const mongoose = require('mongoose');
const teamRoutes = require('./routes/teams');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Routes
app.use('/api/players', require('./routes/players'));
app.use('/api/tournament', require('./routes/tournament'));
app.use('/api/photos', require('./routes/photos'));
app.use('/api/signup', require('./routes/signup'));
app.use('/api/users', require('./routes/users'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/teams', teamRoutes);
app.use('/api/tournament', require('./routes/tournament'));
app.use('/api/teams', require('./routes/teams'));




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
