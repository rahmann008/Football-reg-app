
document.addEventListener('DOMContentLoaded', () => {
  const tournamentSelect = document.getElementById('tournamentSelect');
  const createTournamentBtn = document.getElementById('createTournamentBtn');
  const tournamentNameInput = document.getElementById('tournamentName');
  const teamListDiv = document.getElementById('teamList');
  const createTeamBtn = document.getElementById('createTeamBtn');
  const addPlayersBtn = document.getElementById('addPlayersBtn');
  const unassignedPlayersDiv = document.getElementById('unassignedPlayers');

  // Load tournaments on page load
  fetch('/api/tournament')
    .then(res => res.json())
    .then(data => {
      data.forEach(t => {
        const option = document.createElement('option');
        option.value = t._id;
        option.textContent = t.name;
        tournamentSelect.appendChild(option);
      });
    });

  // Create new tournament
  createTournamentBtn.addEventListener('click', () => {
    const name = tournamentNameInput.value.trim();
    if (!name) return alert('Enter tournament name');
    fetch('/api/tournament', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    })
    .then(res => res.json())
    .then(t => {
      const option = document.createElement('option');
      option.value = t._id;
      option.textContent = t.name;
      tournamentSelect.appendChild(option);
      tournamentSelect.value = t._id;
      loadTournamentDetails(t._id);
    });
  });

  // Load tournament details when selected
  tournamentSelect.addEventListener('change', () => {
    const id = tournamentSelect.value;
    if (id) loadTournamentDetails(id);
  });

  function loadTournamentDetails(tournamentId) {
    teamListDiv.innerHTML = '';
    unassignedPlayersDiv.innerHTML = '';

    fetch(`/api/teams/by-tournament/${tournamentId}`)
      .then(res => res.json())
      .then(teams => {
        teams.forEach(team => {
          const teamDiv = document.createElement('div');
          teamDiv.innerHTML = `<h3>${team.name}</h3><ul>` +
            team.players.map(p => `<li>${p.name}</li>`).join('') +
            '</ul>';
          teamListDiv.appendChild(teamDiv);
        });
      });
  }

  // Create team in selected tournament
  createTeamBtn.addEventListener('click', () => {
    const tournamentId = tournamentSelect.value;
    const teamName = prompt('Enter new team name:');
    if (!teamName) return;
    fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: teamName, tournamentId })
    })
    .then(() => loadTournamentDetails(tournamentId));
  });

  // Show unassigned players
  addPlayersBtn.addEventListener('click', () => {
    const tournamentId = tournamentSelect.value;
    fetch(`/api/players/unassigned/${tournamentId}`)
      .then(res => res.json())
      .then(players => {
        unassignedPlayersDiv.innerHTML = '<h4>Unassigned Players</h4><ul>' +
          players.map(p => `<li>${p.name}</li>`).join('') +
          '</ul>';
      });
  });
});
