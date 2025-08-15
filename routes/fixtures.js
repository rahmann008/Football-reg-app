
const express = require('express');
const router = express.Router();
const Fixture = require('../models/Fixture');
const LiveTeam = require('../models/LiveTeam');

// Route to generate fixtures dynamically
router.post('/generate-fixtures', async (req, res) => {
  const { tournamentType, groups } = req.body;

  try {
    const fixtures = [];

    for (const groupName in groups) {
      const teamIds = groups[groupName]; // Array of LiveTeam ObjectIds

      // League or Hybrid: Round-robin
      if (tournamentType === 'League' || tournamentType === 'Hybrid') {
        for (let i = 0; i < teamIds.length; i++) {
          for (let j = i + 1; j < teamIds.length; j++) {
            const fixture = new Fixture({
              teamA: teamIds[i],
              teamB: teamIds[j],
              groupName,
              matchType: 'group',
              status: 'scheduled',
            });
            await fixture.save();
            fixtures.push(fixture);
          }
        }
      }

      // Knockout or Hybrid: First round knockout
      if (tournamentType === 'Knockout' || tournamentType === 'Hybrid') {
        const shuffled = [...teamIds].sort(() => 0.5 - Math.random());
        for (let i = 0; i < shuffled.length; i += 2) {
          const fixture = new Fixture({
            teamA: shuffled[i],
            teamB: shuffled[i + 1] || null,
            groupName,
            matchType: 'knockout',
            status: 'scheduled',
          });
          await fixture.save();
          fixtures.push(fixture);
        }
      }
    }

    res.json({ fixtures });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fixture generation failed' });
  }
});

module.exports = router;
