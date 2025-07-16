
document.addEventListener('DOMContentLoaded', function () {
  const createBtn = document.getElementById('createTournamentBtn');
  const tournamentSelect = document.getElementById('tournamentSelect');

  createBtn.addEventListener('click', function () {
    const name = prompt('Enter Tournament Name:');
    if (!name) return;

    const location = prompt('Enter Location:');
    if (!location) return;

    const startDate = prompt('Enter Start Date (YYYY-MM-DD):');
    if (!startDate) return;

    const endDate = prompt('Enter End Date (YYYY-MM-DD):');
    if (!endDate) return;

    const description = prompt('Enter Description:');
    if (!description) return;

    const tournamentData = {
      name,
      location,
      startDate,
      endDate,
      description
    };

    fetch('/api/tournament', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(tournamentData)
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to create tournament');
      }
      return response.json();
    })
    .then(data => {
      alert('Tournament created successfully!');
      const option = document.createElement('option');
      option.value = data._id;
      option.textContent = data.name;
      tournamentSelect.appendChild(option);
      tournamentSelect.disabled = false;
      tournamentSelect.value = data._id;
    })
    .catch(error => {
      console.error('Error:', error);
      alert('Error creating tournament');
    });
  });
});
