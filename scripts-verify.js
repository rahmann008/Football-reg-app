const fs = require('fs');
const assert = require('assert');

const read = (file) => fs.readFileSync(file, 'utf8');
const server = read('server.js');
const tournaments = read('routes/tournaments.js');
const teams = read('routes/teams.js');
const page = read('public/team_details_admin.html');

assert(server.includes("app.use('/api/teams', teamRoutes)"), 'Team routes are not mounted');
assert(server.includes("app.use('/api/tournaments', tournamentRoutes)"), 'Tournament routes are not mounted');
assert(tournaments.includes("router.get('/:id/teams'"), 'Tournament team summary route is missing');
assert(tournaments.includes("router.post('/:id/teams'"), 'Tournament team creation route is missing');
assert(teams.includes("router.post('/:id/players'"), 'Player assignment route is missing');
assert(page.includes('/api/tournaments/'), 'Team admin page is not using the tournament API');
assert(!page.includes('football-tournament-api.onrender.com'), 'Team admin page contains a hardcoded API host');
console.log('Module 1 contract verification passed.');
