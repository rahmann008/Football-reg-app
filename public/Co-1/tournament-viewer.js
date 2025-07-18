document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('yearSelect');
  const tournamentSelect = document.getElementById('tournamentSelect');
  const tournamentDetails = document.getElementById('tournamentDetails');

  // Populate year dropdown with last 10 years
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= currentYear - 10; y--) {
    const option = document.createElement('option');
    option.value = y;
    option.textContent = y;
    yearSelect.appendChild(option);
  }

  yearSelect.addEventListener('change', async () => {
    const year = yearSelect.value;
    tournamentSelect.innerHTML = '<option value="">-- Choose Tournament --</option>';
    tournamentSelect.disabled = true;
    tournamentDetails.innerHTML = '';

    if (!year) return;

    try {
      const res = await fetch(`/api/tournament/by-year/${year}`);
      const tournaments = await res.json();

      tournaments.forEach(t => {
        const option = document.createElement('option');
        option.value = t._id;
        option.textContent = t.name;
        tournamentSelect.appendChild(option);
      });

      tournamentSelect.disabled = false;
    } catch (err) {
      console.error('Error fetching tournaments:', err);
    }
  });

  tournamentSelect.addEventListener('change', async () => {
    const tournamentId = tournamentSelect.value;
    tournamentDetails.innerHTML = '';

    if (!tournamentId) return;

    try {
      const res = await fetch(`/api/teams/by-tournament/${tournamentId}`);
      const teams = await res.json();

      teams.forEach(team => {
        const teamDiv = document.createElement('div');
        teamDiv.className = 'team';
        teamDiv.innerHTML = `<h3>Team: ${team.name}</h3>`;

        team.players.forEach(player => {
          const playerDiv = document.createElement('div');
          playerDiv.className = 'player';
          playerDiv.textContent = `Player: ${player.name}, Position: ${player.position}`;
          teamDiv.appendChild(playerDiv);
        });

        tournamentDetails.appendChild(teamDiv);
      });
    } catch (err) {
      console.error('Error fetching teams:', err);
    }
  });
});
