# Existing App vs Proposed Football Platform

## Executive finding

The repository is a useful prototype, not yet a production platform. It already contains player registration, tournament/team records, roster administration, fixture-generation code, photo storage, user records, and static admin/public screens. However, several visible screens are disconnected from the active API, and major platform capabilities—live match events, standings, cumulative player statistics, organizer ownership, subscriptions, and professional-league feeds—are not implemented.

## Feature comparison

| Proposed capability | Evidence in existing app | Assessment |
|---|---|---|
| Public football home | `Index.html`, `home.html`, several Stitch-style pages | Partial: navigation/static presentation; no unified live/upcoming/results data feed |
| Tournament creation and management | `Tournament` model, `tournaments.js`, `tournament-manager.html` | Partial: creation/year lookup exists, but singular/plural API paths were mismatched and update targeted an arbitrary first record |
| Multiple tournaments | Tournament collection and year filter | Partial: data can hold multiple records, but several routes/UI flows behaved as if only one tournament existed |
| Team management | `Team` model, `teams.js`, tournament team screens | Partial/broken in active server: team routes were imported but not mounted; one route used a nonexistent `tournamentId` model field |
| Permanent player registration | `Player` model and registration API/page | Basic: identity/contact/position fields only; no photo, account link, team history, awards, or cumulative statistics |
| Team roles | Captain and vice-captain fields/routes | Partial: backend exists; current active tournament-team page did not expose a complete role workflow |
| Fixture generation | Round-robin and first-round knockout generator | Prototype: route exists, but frontend casing/IDs and team model references are inconsistent; no scheduling, venue, validation, regeneration rules, or bracket progression |
| Live team/roster display | Separate `LiveTeam`/`LivePlayer` models and admin/user pages | Working concept for roster CRUD, not a live match center |
| Live scoring and timeline | `MatchResult` model with final score and aggregate goal scorers | Missing as an active module: no start/pause/finish clock, event timeline, assists, cards, substitutions, or spectator updates |
| Results | Old fixture route can save `MatchResult` | Dormant/incomplete: old route is not mounted by the active server |
| Standings | No standings service/model found | Missing |
| Player rankings/statistics | No cumulative stat service found | Missing |
| Player profile/history | Static player dashboard/details pages | Mostly presentation placeholders; no permanent history aggregation |
| Organizer self-service | Optional admin flags only | Missing: no organizer role, ownership enforcement, or tenant separation |
| Authentication/authorization | User model/login API plus hardcoded admin HTML logins | Launch blocker: hardcoded browser credentials, no session/token authorization, and original signup stored plaintext while login expected a hash |
| Photos/logos | Generic photo URL model/API; jersey image filename in live teams | Basic; no upload pipeline, ownership, validation, or tournament/player/team-specific media model |
| Professional leagues | No provider integration found | Missing; requires licensed football-data provider, caching, attribution, and rate-limit handling |
| Subscriptions | No plan/entitlement/payment models found | Missing; should follow organizer ownership and authorization |

## Confirmed integration defects

1. `server.js` imported `teams.js` but disabled `/api/teams`, breaking team and fixture UI calls.
2. The tournament manager called `/api/tournament`, while the active server mounted `/api/tournaments`.
3. The team summary frontend called `/api/tournaments/:id/teams`, but the route was accidentally declared under an extra nested `/api/tournament/...` segment.
4. Tournament-team queries used `tournamentId`, while the `Team` schema stores `tournament`; Mongoose therefore did not persist/query the intended relationship.
5. The active fixture route generated fixtures but did not expose `GET /api/fixtures`; that GET existed only in an unmounted old file.
6. The fixture page links to `live_match.html`, but no such attached page exists.
7. Tournament format casing differs (`league` in the UI, `League` in the route), so generation branches can be skipped.
8. Fixture references use `LiveTeam`, while the fixture generator UI loads regular `Team` records.
9. The user route defined `POST /login` twice; the first handler prevented the second from being reached.
10. Signup saved plaintext passwords while login used bcrypt comparison.
11. Admin and super-admin pages contain hardcoded credentials and trust browser `localStorage`; backend mutation routes have no authorization middleware.
12. Multiple current/old UI copies and hardcoded production API hosts make it unclear which page is authoritative and prevent reliable local/staging testing.

## Recommended delivery order

### Prerequisite — security and deployment stabilization

Replace hardcoded logins with server-issued sessions/tokens, enforce roles on every mutation route, move all API calls to relative/configured URLs, remove secrets and dependencies from source control, and create a staging deployment. Password hashing compatibility is started in the Module 1 package, but full authorization remains mandatory before public release.

### Module 1 — Tournament Foundation (started)

Create/list/update tournaments, attach teams to the selected tournament, assign permanent players to one team per tournament, and repair the active page/API contracts.

### Module 2 — Match Operations

Unify the regular and live team concepts, create scheduled fixtures, provide a match-control screen, record atomic events (goal, assist, cards, substitutions), and finalize results safely.

### Module 3 — Standings and Statistics

Derive tables from completed matches; calculate played/won/drawn/lost, goals for/against, goal difference, points, scorers, assists, cards, appearances, clean sheets, and player-of-the-match awards.

### Module 4 — Public Experience and Profiles

Build the public home, tournament center, match page, team pages, and permanent player profiles from the same APIs, with privacy rules for personal data.

### Module 5 — Organizer Platform

Add organizer role and ownership, invitations, audit logs, quotas/entitlements, and then subscription/payment integration.

### Module 6 — World Football

Integrate one licensed provider for selected professional leagues. Keep provider data separate from user-created tournaments and add cache/attribution/rate-limit controls.

## Module 1 acceptance criteria

- A tournament can be created and listed by year.
- The selected tournament opens its own team administration page.
- Teams created there persist with the correct `tournament` relationship.
- A player can be assigned to only one team within that tournament but can participate in another tournament.
- Team rename, player add, and player removal use active backend routes.
- Existing singular tournament API callers remain supported through a compatibility alias.
- Changed files pass JavaScript syntax, route-contract, password-hashing, and hardcoded-host checks.
