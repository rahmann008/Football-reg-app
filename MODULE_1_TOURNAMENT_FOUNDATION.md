# Module 1 — Tournament Foundation

This starter module repairs the core relationship **Tournament → Teams → Players** while keeping existing URLs usable.

## Included

- Tournament creation, listing, year filtering, retrieval, update and guarded deletion.
- New tournament fields: `format`, `status`, `logoUrl`, optional `organizer`, and timestamps.
- Team routes mounted at `/api/teams` (they were imported but disabled in the original server).
- Team creation inside a selected tournament.
- Player assignment limited to one team per tournament while allowing the same permanent player in other tournaments.
- A working tournament-team administration page.
- Relative API URLs, so the same frontend works locally and after deployment.
- `/api/tournament` remains as a legacy alias; new code uses `/api/tournaments`.
- `/api/health` for basic service/database status.
- Signup passwords are hashed with Node’s built-in `crypto.scrypt` (no native password package); the duplicate login handler and hardcoded super-admin ID in the API were removed.

## Replace these files

- `server.js`
- `models/Tournament.js`
- `models/Team.js`
- `models/User.js`
- `routes/tournaments.js`
- `routes/teams.js`
- `routes/signup.js`
- `routes/users.js`
- `public/tournament-manager.html`
- `public/team_details_admin.html`

## Verify

```bash
npm install
npm run verify
npm start
```

Open `tournament-manager.html`, create/select a tournament, then create teams and assign registered players.

## Deliberately not included yet

Authentication/authorization, live match events, standings, permanent player statistics, subscriptions, and external professional-league feeds. The existing hardcoded admin login must be replaced before public production use.
