
document.addEventListener('DOMContentLoaded', function () {
  const createBtn = document.getElementById('createTournamentBtn');
  const modal = document.createElement('div');
  modal.id = 'tournamentModal';
  modal.style.display = 'none';
  modal.style.position = 'fixed';
  modal.style.top = '0';
  modal.style.left = '0';
  modal.style.width = '100%';
  modal.style.height = '100%';
  modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
  modal.style.justifyContent = 'center';
  modal.style.alignItems = 'center';
  modal.style.zIndex = '1000';

  const formContainer = document.createElement('div');
  formContainer.style.backgroundColor = '#fff';
  formContainer.style.padding = '20px';
  formContainer.style.borderRadius = '8px';
  formContainer.style.width = '400px';
  formContainer.innerHTML = `
    <h2>Create Tournament</h2>
    <form id="tournamentForm">
      <label>Tournament Name*:<br><input type="text" name="name" required></label><br><br>
      <label>Type*:<br><input type="text" name="type" required></label><br><br>
      <label>Start Date*:<br><input type="date" name="startDate" required></label><br><br>
      <label>End Date*:<br><input type="date" name="endDate" required></label><br><br>
      <label>Description:<br><textarea name="description"></textarea></label><br><br>
      <button type="submit">Create</button>
      <button type="button" id="cancelBtn">Cancel</button>
    </form>
  `;

  modal.appendChild(formContainer);
  document.body.appendChild(modal);

  createBtn.addEventListener('click', () => {
    modal.style.display = 'flex';
  });

  document.getElementById('cancelBtn').addEventListener('click', () => {
    modal.style.display = 'none';
  });

  document.getElementById('tournamentForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const formData = new FormData(this);
    const data = {
      name: formData.get('name'),
      type: formData.get('type'),
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
      description: formData.get('description')
    };

    try {
      const response = await fetch('/api/tournament', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error('Failed to create tournament');
      const newTournament = await response.json();

      const tournamentSelect = document.getElementById('tournamentSelect');
      const option = document.createElement('option');
      option.value = newTournament._id;
      option.textContent = newTournament.name;
      tournamentSelect.appendChild(option);
      tournamentSelect.value = newTournament._id;

      modal.style.display = 'none';
      this.reset();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  });
});
