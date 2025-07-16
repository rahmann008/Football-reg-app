
document.addEventListener('DOMContentLoaded', () => {
  const yearSelect = document.getElementById('yearSelect');
  const tournamentSelect = document.getElementById('tournamentSelect');
  const createButton = document.getElementById('createTournamentBtn');

  // Populate year dropdown with last 10 years
  const currentYear = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const year = currentYear - i;
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    yearSelect.appendChild(option);
  }

  // Handle year selection
  yearSelect.addEventListener('change', async () => {
    const selectedYear = yearSelect.value;
    tournamentSelect.innerHTML = '<option value="">-- Choose Tournament --</option>';
    tournamentSelect.disabled = true;

    if (selectedYear) {
      try {
        const response = await fetch(`/api/tournament/by-year/${selectedYear}`);
        const tournaments = await response.json();

        tournaments.forEach(t => {
          const option = document.createElement('option');
          option.value = t._id;
          option.textContent = t.name;
          tournamentSelect.appendChild(option);
        });

        tournamentSelect.disabled = false;
      } catch (error) {
        console.error('Error fetching tournaments:', error);
      }
    }
  });

  // Handle create tournament button
  createButton.addEventListener('click', () => {
    alert('Create Tournament button clicked. Implement creation logic here.');
  });
});
