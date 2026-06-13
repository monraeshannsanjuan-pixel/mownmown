// Church Ministry Scheduler JavaScript
// This file manages volunteers, assignments, local storage, UI updates, and export functions.

const storageKeys = {
  volunteers: 'churchSchedulerVolunteers',
  assignments: 'churchSchedulerAssignments',
  theme: 'churchSchedulerTheme'
};

const sampleVolunteers = [
  {
    id: 'v1',
    name: 'Grace Johnson',
    role: 'Worship Team',
    email: 'grace.johnson@example.com',
    phone: '555-0125',
    availability: ['Sunday', 'Wednesday']
  },
  {
    id: 'v2',
    name: 'David Kim',
    role: 'Musician',
    email: 'david.kim@example.com',
    phone: '555-0189',
    availability: ['Sunday', 'Friday']
  },
  {
    id: 'v3',
    name: 'Hannah Lee',
    role: 'Singer',
    email: 'hannah.lee@example.com',
    phone: '555-0111',
    availability: ['Sunday', 'Saturday']
  },
  {
    id: 'v4',
    name: 'Samuel Davis',
    role: 'Usher',
    email: 'samuel.davis@example.com',
    phone: '555-0153',
    availability: ['Sunday', 'Monday', 'Thursday']
  },
  {
    id: 'v5',
    name: 'Lydia Chen',
    role: 'Multimedia',
    email: 'lydia.chen@example.com',
    phone: '555-0168',
    availability: ['Sunday', 'Wednesday', 'Friday']
  },
  {
    id: 'v6',
    name: 'Peter Alvarez',
    role: 'Prayer Leader',
    email: 'peter.alvarez@example.com',
    phone: '555-0137',
    availability: ['Sunday', 'Tuesday']
  },
  {
    id: 'v7',
    name: 'Olivia Green',
    role: 'Speaker',
    email: 'olivia.green@example.com',
    phone: '555-0194',
    availability: ['Sunday', 'Saturday']
  }
];

const sampleAssignments = [
  {
    id: 'a1',
    date: getDateString(3),
    event: 'Sunday Morning Service',
    role: 'Worship Team',
    volunteerId: 'v1',
    notes: 'Lead opening worship'
  },
  {
    id: 'a2',
    date: getDateString(4),
    event: 'Youth Bible Study',
    role: 'Multimedia',
    volunteerId: 'v5',
    notes: 'Projector set up'
  }
];

let volunteers = [];
let assignments = [];
let currentView = 'calendar';

// UI element references
const dashboardSection = document.getElementById('dashboard-section');
const volunteersSection = document.getElementById('volunteers-section');
const scheduleSection = document.getElementById('schedule-section');
const menuButtons = document.querySelectorAll('.menu-item');
const volunteerTableBody = document.querySelector('#volunteerTable tbody');
const assignmentTableBody = document.querySelector('#assignmentTable tbody');
const nextAssignmentsList = document.getElementById('nextAssignmentsList');
const calendarGrid = document.getElementById('calendarGrid');
const volunteerSearch = document.getElementById('volunteerSearch');
const addVolunteerBtn = document.getElementById('addVolunteerBtn');
const addAssignmentBtn = document.getElementById('addAssignmentBtn');
const exportCSV = document.getElementById('exportCSV');
const printSchedule = document.getElementById('printSchedule');
const darkModeToggle = document.getElementById('darkModeToggle');
const viewToggleButtons = document.querySelectorAll('.view-toggle button');

const modalOverlay = document.getElementById('modalOverlay');
const volunteerModal = document.getElementById('volunteerModal');
const volunteerForm = document.getElementById('volunteerForm');
const volunteerModalTitle = document.getElementById('volunteerModalTitle');
const volunteerIdInput = document.getElementById('volunteerId');
const volunteerNameInput = document.getElementById('volunteerName');
const volunteerRoleInput = document.getElementById('volunteerRole');
const volunteerEmailInput = document.getElementById('volunteerEmail');
const volunteerPhoneInput = document.getElementById('volunteerPhone');
const availabilityInputs = document.querySelectorAll('#availabilityInputs input');
const cancelVolunteer = document.getElementById('cancelVolunteer');

const assignmentModal = document.getElementById('assignmentModal');
const assignmentForm = document.getElementById('assignmentForm');
const assignmentIdInput = document.getElementById('assignmentId');
const assignmentDateInput = document.getElementById('assignmentDate');
const assignmentEventInput = document.getElementById('assignmentEvent');
const assignmentRoleInput = document.getElementById('assignmentRole');
const assignmentVolunteerSelect = document.getElementById('assignmentVolunteer');
const assignmentNotesInput = document.getElementById('assignmentNotes');
const cancelAssignment = document.getElementById('cancelAssignment');
const suggestionInfo = document.getElementById('suggestionInfo');

const statsCounts = {
  worship: document.getElementById('stats-worship'),
  musicians: document.getElementById('stats-musicians'),
  speakers: document.getElementById('stats-speakers'),
  prayer: document.getElementById('stats-prayer'),
  multimedia: document.getElementById('stats-multimedia')
};

const counts = {
  upcoming: document.getElementById('upcomingServicesCount'),
  assigned: document.getElementById('assignedCount'),
  roles: document.getElementById('roleCount'),
  open: document.getElementById('openAssignmentsCount')
};

const adminStatusBanner = document.getElementById('adminStatusBanner');
const adminToggleBtn = document.getElementById('adminToggleBtn');
const logoutAdmin = document.getElementById('logoutAdmin');
const exportVolunteersBtn = document.getElementById('exportVolunteersBtn');
const scheduleFilterDate = document.getElementById('scheduleFilterDate');
const scheduleFilterRole = document.getElementById('scheduleFilterRole');
const clearScheduleFilters = document.getElementById('clearScheduleFilters');
const reportModal = document.getElementById('reportModal');
const reportContent = document.getElementById('reportContent');
const closeReport = document.getElementById('closeReport');
const adminModal = document.getElementById('adminModal');
const adminForm = document.getElementById('adminForm');
const cancelAdmin = document.getElementById('cancelAdmin');

let isAdmin = false;

// Load initial data from local storage or fallback to sample data.
function loadData() {
  const storedVolunteers = localStorage.getItem(storageKeys.volunteers);
  const storedAssignments = localStorage.getItem(storageKeys.assignments);

  volunteers = storedVolunteers ? JSON.parse(storedVolunteers) : sampleVolunteers;
  assignments = storedAssignments ? JSON.parse(storedAssignments) : sampleAssignments;

  if (!storedVolunteers) {
    localStorage.setItem(storageKeys.volunteers, JSON.stringify(volunteers));
  }
  if (!storedAssignments) {
    localStorage.setItem(storageKeys.assignments, JSON.stringify(assignments));
  }
}

function saveData() {
  localStorage.setItem(storageKeys.volunteers, JSON.stringify(volunteers));
  localStorage.setItem(storageKeys.assignments, JSON.stringify(assignments));
}

function getDateString(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function getDayName(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function getVolunteerById(id) {
  return volunteers.find(v => v.id === id);
}

function countByRole(role) {
  return volunteers.filter(v => v.role === role).length;
}

function updateDashboard() {
  const upcoming = assignments.filter(a => new Date(a.date) >= new Date()).sort((a, b) => new Date(a.date) - new Date(b.date));
  counts.upcoming.textContent = `${upcoming.length} events`;
  counts.assigned.textContent = `${new Set(assignments.map(a => a.volunteerId)).size} volunteers`;
  counts.roles.textContent = `${new Set(volunteers.map(v => v.role)).size} roles`;
  counts.open.textContent = `${Math.max(0, volunteers.length - upcoming.length)} slots`;

  nextAssignmentsList.innerHTML = '';
  upcoming.slice(0, 5).forEach(item => {
    const volunteer = getVolunteerById(item.volunteerId);
    const listItem = document.createElement('li');
    listItem.innerHTML = `<strong>${item.event}</strong> on ${item.date} — ${item.role}<br><span>${volunteer ? volunteer.name : 'Unassigned'}</span>`;
    nextAssignmentsList.appendChild(listItem);
  });

  statsCounts.worship.textContent = countByRole('Worship Team');
  statsCounts.musicians.textContent = countByRole('Musician');
  statsCounts.speakers.textContent = countByRole('Speaker');
  statsCounts.prayer.textContent = countByRole('Prayer Leader');
  statsCounts.multimedia.textContent = countByRole('Multimedia');
}

function renderVolunteerTable(filter = '') {
  const query = filter.toLowerCase();
  volunteerTableBody.innerHTML = '';

  volunteers
    .filter(volunteer => {
      return (
        volunteer.name.toLowerCase().includes(query) ||
        volunteer.role.toLowerCase().includes(query) ||
        volunteer.email.toLowerCase().includes(query) ||
        volunteer.phone.toLowerCase().includes(query)
      );
    })
    .forEach(volunteer => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${volunteer.name}</td>
        <td>${volunteer.role}</td>
        <td>${volunteer.email} <br> ${volunteer.phone}</td>
        <td>${volunteer.availability.join(', ')}</td>
        <td>
          <div class="action-buttons">
            <button class="small-button edit admin-only" data-action="edit" data-id="${volunteer.id}">Edit</button>
            <button class="small-button delete admin-only" data-action="delete" data-id="${volunteer.id}">Delete</button>
          </div>
        </td>
      `;
      volunteerTableBody.appendChild(row);
    });
}

function getFilteredAssignments() {
  return assignments.filter(item => {
    const dateMatch = scheduleFilterDate.value ? item.date === scheduleFilterDate.value : true;
    const roleMatch = scheduleFilterRole.value ? item.role === scheduleFilterRole.value : true;
    return dateMatch && roleMatch;
  });
}

function renderAssignmentTable() {
  assignmentTableBody.innerHTML = '';
  getFilteredAssignments()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(item => {
      const volunteer = getVolunteerById(item.volunteerId);
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item.date}</td>
        <td>${item.event}</td>
        <td>${item.role}</td>
        <td>${volunteer ? volunteer.name : 'Unassigned'}</td>
        <td>${item.notes || ''}</td>
        <td>
          <div class="action-buttons">
            <button class="small-button edit" data-action="edit-assignment" data-id="${item.id}">Edit</button>
            <button class="small-button delete" data-action="delete-assignment" data-id="${item.id}">Delete</button>
          </div>
        </td>
      `;
      assignmentTableBody.appendChild(row);
    });
}

function renderCalendar() {
  calendarGrid.innerHTML = '';
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDayOffset = start.getDay();

  // Week day headings
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
    const headerCell = document.createElement('div');
    headerCell.className = 'calendar-cell';
    headerCell.innerHTML = `<h5>${day}</h5>`;
    calendarGrid.appendChild(headerCell);
  });

  for (let i = 0; i < firstDayOffset; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-cell';
    emptyCell.innerHTML = '<span>&nbsp;</span>';
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cell = document.createElement('div');
    cell.className = 'calendar-cell';
    const assignmentsForDay = getFilteredAssignments().filter(item => item.date === dateString);

    cell.innerHTML = `<h5>${day}</h5>`;
    assignmentsForDay.forEach(item => {
      const pill = document.createElement('span');
      pill.className = `assignment-pill role-${item.role.replace(/\s/g, '\\ ')}`;
      pill.textContent = `${item.role}: ${item.event}`;
      cell.appendChild(pill);
    });
    calendarGrid.appendChild(cell);
  }
}

function openModal(modal) {
  modal.showModal();
  modalOverlay.classList.remove('hidden');
}

function closeModal(modal) {
  modal.close();
  modalOverlay.classList.add('hidden');
}

function clearVolunteerForm() {
  volunteerIdInput.value = '';
  volunteerNameInput.value = '';
  volunteerEmailInput.value = '';
  volunteerPhoneInput.value = '';
  volunteerRoleInput.value = 'Worship Team';
  availabilityInputs.forEach(input => (input.checked = false));
}

function populateVolunteerForm(volunteer) {
  volunteerIdInput.value = volunteer.id;
  volunteerNameInput.value = volunteer.name;
  volunteerEmailInput.value = volunteer.email;
  volunteerPhoneInput.value = volunteer.phone;
  volunteerRoleInput.value = volunteer.role;
  availabilityInputs.forEach(input => {
    input.checked = volunteer.availability.includes(input.value);
  });
}

function openVolunteerModal(volunteer = null) {
  clearVolunteerForm();
  volunteerModalTitle.textContent = volunteer ? 'Edit Volunteer' : 'Add Volunteer';
  if (volunteer) populateVolunteerForm(volunteer);
  openModal(volunteerModal);
}

function getSelectedAvailability() {
  return Array.from(availabilityInputs)
    .filter(input => input.checked)
    .map(input => input.value);
}

function updateVolunteerData(event) {
  event.preventDefault();
  const id = volunteerIdInput.value || `v${Date.now()}`;
  const selectedAvailability = getSelectedAvailability();

  const volunteer = {
    id,
    name: volunteerNameInput.value.trim(),
    role: volunteerRoleInput.value,
    email: volunteerEmailInput.value.trim(),
    phone: volunteerPhoneInput.value.trim(),
    availability: selectedAvailability
  };

  if (!volunteer.name || !volunteer.email || !volunteer.phone || selectedAvailability.length === 0) {
    alert('Please complete every field and choose at least one availability day.');
    return;
  }

  const existingIndex = volunteers.findIndex(v => v.id === id);
  if (existingIndex >= 0) {
    volunteers[existingIndex] = volunteer;
  } else {
    volunteers.push(volunteer);
  }

  saveData();
  renderVolunteerTable(volunteerSearch.value);
  updateDashboard();
  renderCalendar();
  renderAssignmentTable();
  closeModal(volunteerModal);
}

function openAssignmentModal(assignment = null) {
  assignmentIdInput.value = assignment ? assignment.id : '';
  assignmentDateInput.value = assignment ? assignment.date : getDateString(0);
  assignmentEventInput.value = assignment ? assignment.event : '';
  assignmentRoleInput.value = assignment ? assignment.role : 'Worship Team';
  assignmentNotesInput.value = assignment ? assignment.notes : '';
  populateVolunteerOptions();
  if (assignment) {
    assignmentVolunteerSelect.value = assignment.volunteerId;
  }
  updateSuggestionInfo();
  openModal(assignmentModal);
}

function populateVolunteerOptions() {
  const selectedDate = assignmentDateInput.value;
  const selectedRole = assignmentRoleInput.value;
  assignmentVolunteerSelect.innerHTML = '';

  const currentAssignmentId = assignmentIdInput.value;
  const availableVolunteers = volunteers.filter(volunteer => {
    const alreadyAssigned = assignments.some(a => a.date === selectedDate && a.volunteerId === volunteer.id && a.id !== currentAssignmentId);
    const isAvailable = volunteer.availability.includes(getDayName(selectedDate));
    const roleMatches = volunteer.role === selectedRole;
    return roleMatches && isAvailable && !alreadyAssigned;
  });

  if (availableVolunteers.length === 0) {
    const option = document.createElement('option');
    option.textContent = 'No available volunteers found';
    option.value = '';
    assignmentVolunteerSelect.appendChild(option);
    return;
  }

  availableVolunteers.forEach(volunteer => {
    const option = document.createElement('option');
    option.value = volunteer.id;
    option.textContent = `${volunteer.name} (${volunteer.email})`;
    assignmentVolunteerSelect.appendChild(option);
  });
}

function updateSuggestionInfo() {
  const selectedDate = assignmentDateInput.value;
  const selectedRole = assignmentRoleInput.value;
  const availableVolunteers = volunteers.filter(volunteer => {
    const alreadyAssigned = assignments.some(a => a.date === selectedDate && a.volunteerId === volunteer.id);
    const isAvailable = volunteer.availability.includes(getDayName(selectedDate));
    return volunteer.role === selectedRole && isAvailable && !alreadyAssigned;
  });

  suggestionInfo.textContent = availableVolunteers.length > 0
    ? `${availableVolunteers.length} available volunteer(s) match this date and role.`
    : 'No available volunteers match this date and role. Try another date or role.';
}

function updateAssignmentData(event) {
  event.preventDefault();
  const id = assignmentIdInput.value || `a${Date.now()}`;
  const date = assignmentDateInput.value;
  const role = assignmentRoleInput.value;
  const volunteerId = assignmentVolunteerSelect.value;

  if (!date || !assignmentEventInput.value.trim() || !role || !volunteerId) {
    alert('Please complete every field and select an available volunteer.');
    return;
  }

  const alreadyBooked = assignments.some(item => item.date === date && item.volunteerId === volunteerId && item.id !== id);
  if (alreadyBooked) {
    alert('This volunteer is already scheduled for the selected date. Choose someone else.');
    return;
  }

  const assignment = {
    id,
    date,
    event: assignmentEventInput.value.trim(),
    role,
    volunteerId,
    notes: assignmentNotesInput.value.trim()
  };

  const existingIndex = assignments.findIndex(item => item.id === id);
  if (existingIndex >= 0) {
    assignments[existingIndex] = assignment;
  } else {
    assignments.push(assignment);
  }

  saveData();
  updateDashboard();
  renderCalendar();
  renderAssignmentTable();
  closeModal(assignmentModal);
}

function deleteVolunteer(id) {
  if (!confirm('Delete this volunteer? This will also remove their assignments.')) return;
  volunteers = volunteers.filter(volunteer => volunteer.id !== id);
  assignments = assignments.filter(assignment => assignment.volunteerId !== id);
  saveData();
  renderVolunteerTable(volunteerSearch.value);
  renderAssignmentTable();
  updateDashboard();
  renderCalendar();
}

function deleteAssignment(id) {
  if (!confirm('Delete this assignment?')) return;
  assignments = assignments.filter(assignment => assignment.id !== id);
  saveData();
  renderAssignmentTable();
  updateDashboard();
  renderCalendar();
}

function switchSection(targetId) {
  document.querySelectorAll('.panel').forEach(section => {
    section.classList.toggle('active-panel', section.id === targetId);
  });
  menuButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.target === targetId);
  });
}

function switchScheduleView(view) {
  currentView = view;
  document.getElementById('calendarView').classList.toggle('hidden', view !== 'calendar');
  document.getElementById('tableView').classList.toggle('hidden', view !== 'table');
  viewToggleButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.view === view);
  });
}

function exportToCSV() {
  const headers = ['Date', 'Event', 'Role', 'Volunteer', 'Contact', 'Notes'];
  const rows = assignments.map(item => {
    const volunteer = getVolunteerById(item.volunteerId);
    return [
      item.date,
      item.event,
      item.role,
      volunteer ? volunteer.name : 'Unassigned',
      volunteer ? volunteer.email : '',
      item.notes || ''
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(row => row.map(value => `"${value}"`).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'church-schedule.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function restoreTheme() {
  const storedTheme = localStorage.getItem(storageKeys.theme);
  if (storedTheme === 'dark') {
    document.body.classList.add('dark');
    darkModeToggle.textContent = 'Light Mode';
  } else {
    document.body.classList.remove('dark');
    darkModeToggle.textContent = 'Dark Mode';
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark');
  darkModeToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  localStorage.setItem(storageKeys.theme, isDark ? 'dark' : 'light');
}

function attachEventHandlers() {
  menuButtons.forEach(button => {
    button.addEventListener('click', () => switchSection(button.dataset.target));
  });

  volunteerSearch.addEventListener('input', () => renderVolunteerTable(volunteerSearch.value));

  addVolunteerBtn.addEventListener('click', () => openVolunteerModal());
  addAssignmentBtn.addEventListener('click', () => openAssignmentModal());

  cancelVolunteer.addEventListener('click', () => closeModal(volunteerModal));
  cancelAssignment.addEventListener('click', () => closeModal(assignmentModal));

  volunteerForm.addEventListener('submit', updateVolunteerData);
  assignmentForm.addEventListener('submit', updateAssignmentData);

  assignmentDateInput.addEventListener('change', () => {
    populateVolunteerOptions();
    updateSuggestionInfo();
  });
  assignmentRoleInput.addEventListener('change', () => {
    populateVolunteerOptions();
    updateSuggestionInfo();
  });
  assignmentVolunteerSelect.addEventListener('change', updateSuggestionInfo);

  document.addEventListener('click', event => {
    const editVolunteer = event.target.closest('[data-action="edit"]');
    const deleteVolunteerBtn = event.target.closest('[data-action="delete"]');
    const editAssignment = event.target.closest('[data-action="edit-assignment"]');
    const deleteAssignmentBtn = event.target.closest('[data-action="delete-assignment"]');

    if (editVolunteer) {
      const volunteer = volunteers.find(v => v.id === editVolunteer.dataset.id);
      if (volunteer) openVolunteerModal(volunteer);
    }

    if (deleteVolunteerBtn) {
      deleteVolunteer(deleteVolunteerBtn.dataset.id);
    }

    if (editAssignment) {
      const assignment = assignments.find(a => a.id === editAssignment.dataset.id);
      if (assignment) openAssignmentModal(assignment);
    }

    if (deleteAssignmentBtn) {
      deleteAssignment(deleteAssignmentBtn.dataset.id);
    }
  });

  exportCSV.addEventListener('click', exportToCSV);
  printSchedule.addEventListener('click', () => window.print());
  darkModeToggle.addEventListener('click', toggleTheme);
  adminToggleBtn.addEventListener('click', () => openModal(adminModal));
  logoutAdmin.addEventListener('click', disableAdminMode);
  cancelAdmin.addEventListener('click', () => closeModal(adminModal));
  adminForm.addEventListener('submit', handleAdminLogin);
  exportVolunteersBtn.addEventListener('click', openVolunteerReport);

  scheduleFilterDate.addEventListener('change', () => {
    renderAssignmentTable();
    renderCalendar();
  });
  scheduleFilterRole.addEventListener('change', () => {
    renderAssignmentTable();
    renderCalendar();
  });
  clearScheduleFilters.addEventListener('click', () => {
    scheduleFilterDate.value = '';
    scheduleFilterRole.value = '';
    renderAssignmentTable();
    renderCalendar();
  });

  viewToggleButtons.forEach(button => {
    button.addEventListener('click', () => switchScheduleView(button.dataset.view));
  });
}

function enableAdminMode() {
  isAdmin = true;
  adminStatusBanner.classList.remove('hidden');
  document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'inline-flex');
  closeModal(adminModal);
}

function disableAdminMode() {
  isAdmin = false;
  adminStatusBanner.classList.add('hidden');
  document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
}

function handleAdminLogin(event) {
  event.preventDefault();
  enableAdminMode();
}

function openVolunteerReport() {
  const assignmentCounts = volunteers.map(volunteer => {
    const volunteerAssignments = assignments.filter(a => a.volunteerId === volunteer.id);
    return {
      name: volunteer.name,
      role: volunteer.role,
      email: volunteer.email,
      phone: volunteer.phone,
      availability: volunteer.availability.join(', '),
      count: volunteerAssignments.length,
      upcoming: volunteerAssignments.filter(a => new Date(a.date) >= new Date()).length
    };
  });

  reportContent.innerHTML = assignmentCounts.map(record => `
    <div class="report-card">
      <h4>${record.name}</h4>
      <p><strong>Role:</strong> ${record.role}</p>
      <p><strong>Assignments:</strong> ${record.count}</p>
      <p><strong>Upcoming:</strong> ${record.upcoming}</p>
      <p><strong>Availability:</strong> ${record.availability}</p>
      <p><strong>Contact:</strong> ${record.email} | ${record.phone}</p>
    </div>
  `).join('');

  openModal(reportModal);
}

closeReport.addEventListener('click', () => closeModal(reportModal));

function initializeApp() {
  loadData();
  restoreTheme();
  updateDashboard();
  renderVolunteerTable();
  renderAssignmentTable();
  renderCalendar();
  attachEventHandlers();
  switchScheduleView('calendar');
}

initializeApp();
