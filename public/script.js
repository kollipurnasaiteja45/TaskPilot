const homeView = document.getElementById('home-view');
const homeLoginBtn = document.getElementById('home-login-btn');
const homeSignupBtn = document.getElementById('home-signup-btn');
const heroStartBtn = document.getElementById('hero-start-btn');
const heroLoginBtn = document.getElementById('hero-login-btn');
const backToHomeBtn = document.getElementById('back-to-home-btn');

const loginView = document.getElementById('login-view');
const appView = document.getElementById('app-view');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const passwordInput = document.getElementById('password-input');
const authTabLogin = document.getElementById('auth-tab-login');
const authTabRegister = document.getElementById('auth-tab-register');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authError = document.getElementById('auth-error');
const authSuccess = document.getElementById('auth-success');

const displayUsername = document.getElementById('display-username');
const logoutBtn = document.getElementById('logout-btn');

const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menu-toggle');
const sidebarClose = document.getElementById('sidebar-close');
const sidebarLogout = document.getElementById('sidebar-logout');
const sideItems = document.querySelectorAll('.side-item');

const dashboardPanel = document.getElementById('dashboard-panel');
const plannerPanel = document.getElementById('planner-panel');
const focusPanel = document.getElementById('focus-panel');
const notesPanel = document.getElementById('notes-panel');
const historyPanel = document.getElementById('history-panel');

const datePicker = document.getElementById('date-picker');
const prevDayBtn = document.getElementById('prev-day');
const nextDayBtn = document.getElementById('next-day');
const btnToday = document.getElementById('btn-today');
const btnTomorrow = document.getElementById('btn-tomorrow');
const dateLabel = document.getElementById('date-label');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');

const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDate = document.getElementById('task-date');
const taskTime = document.getElementById('task-time');
const taskPriority = document.getElementById('task-priority');
const taskCategory = document.getElementById('task-category');
const taskSearch = document.getElementById('task-search');
const categoryFilter = document.getElementById('category-filter');
const moveTomorrowBtn = document.getElementById('move-tomorrow-btn');
const filterChips = document.querySelectorAll('.filter-chip');
const aiBtn = document.getElementById('ai-btn');
const aiStatus = document.getElementById('ai-status');

const aiReviewBtn = document.getElementById('ai-review-btn');
const aiReviewText = document.getElementById('ai-review-text');
const exportCsvBtn = document.getElementById('export-csv-btn');

const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');

// Edit Modal
const editModal = document.getElementById('edit-modal');
const editTaskForm = document.getElementById('edit-task-form');
const editTaskId = document.getElementById('edit-task-id');
const editTaskTitle = document.getElementById('edit-task-title');
const editTaskDate = document.getElementById('edit-task-date');
const editTaskTime = document.getElementById('edit-task-time');
const editTaskPriority = document.getElementById('edit-task-priority');
const editTaskCategory = document.getElementById('edit-task-category');
const editCancelBtn = document.getElementById('edit-cancel-btn');

// Focus Timer
const timerDisplay = document.getElementById('timer-display');
const timerStart = document.getElementById('timer-start');
const timerPause = document.getElementById('timer-pause');
const timerReset = document.getElementById('timer-reset');

// Quick Notes
const noteForm = document.getElementById('note-form');
const noteInput = document.getElementById('note-input');
const notesList = document.getElementById('notes-list');

let currentUser = JSON.parse(localStorage.getItem('dayflow_user') || 'null');
let selectedDate = formatDate(new Date());
let authMode = 'login';
let activeFilter = 'all';

let timerSeconds = 25 * 60;
let timerInterval = null;
let timerBaseSeconds = 25 * 60;

function formatDate(date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split('T')[0];
}

function getRelativeDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

function setAuthMode(mode, keepSuccess = false) {
  authMode = mode;
  const isLogin = mode === 'login';
  authTabLogin.classList.toggle('active', isLogin);
  authTabRegister.classList.toggle('active', !isLogin);
  authSubmitBtn.textContent = isLogin ? 'Login' : 'Create Account';
  authError.classList.add('hidden');
  if (!keepSuccess) authSuccess.classList.add('hidden');
}

function openAuth(mode = 'login') {
  homeView.classList.add('hidden');
  appView.classList.add('hidden');
  loginView.classList.remove('hidden');
  setAuthMode(mode);
}

function showHome() {
  loginView.classList.add('hidden');
  appView.classList.add('hidden');
  homeView.classList.remove('hidden');
}

homeLoginBtn.addEventListener('click', () => openAuth('login'));
heroLoginBtn.addEventListener('click', () => openAuth('login'));
homeSignupBtn.addEventListener('click', () => openAuth('register'));
heroStartBtn.addEventListener('click', () => openAuth('register'));
backToHomeBtn.addEventListener('click', showHome);

authTabLogin.addEventListener('click', () => setAuthMode('login'));
authTabRegister.addEventListener('click', () => setAuthMode('register'));

menuToggle.addEventListener('click', () => sidebar.classList.add('open'));
sidebarClose.addEventListener('click', () => sidebar.classList.remove('open'));
sidebarLogout.addEventListener('click', () => logoutBtn.click());

function init() {
  if (currentUser) {
    showApp();
  } else {
    showHome();
  }
}

function showApp() {
  homeView.classList.add('hidden');
  loginView.classList.add('hidden');
  appView.classList.remove('hidden');
  displayUsername.textContent = currentUser.username;

  const sidebarUserEl = document.getElementById('sidebar-username');
  const sidebarAvatarEl = document.getElementById('sidebar-avatar');
  if (sidebarUserEl) sidebarUserEl.textContent = currentUser.username;
  if (sidebarAvatarEl) sidebarAvatarEl.textContent = currentUser.username.charAt(0).toUpperCase();

  setSelectedDate(selectedDate);
  switchTab('dashboard');
}

function switchTab(tab, activeBtn = null) {
  sideItems.forEach((btn) => btn.classList.remove('active'));
  if (activeBtn) {
    activeBtn.classList.add('active');
  } else {
    const match = document.querySelector(`.side-item[data-tab="${tab}"]`);
    if (match) match.classList.add('active');
  }

  dashboardPanel.classList.toggle('hidden', tab !== 'dashboard');
  plannerPanel.classList.toggle('hidden', tab !== 'planner');
  focusPanel.classList.toggle('hidden', tab !== 'focus');
  notesPanel.classList.toggle('hidden', tab !== 'notes');
  historyPanel.classList.toggle('hidden', tab !== 'history');

  sidebar.classList.remove('open');

  if (tab === 'dashboard') loadDashboard();
  if (tab === 'notes') loadNotes();
  if (tab === 'history') loadHistory();
}

sideItems.forEach((btn) => {
  if (btn.id === 'sidebar-logout') return;
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    const action = btn.dataset.action;

    if (tab) {
      switchTab(tab, btn);
    } else if (action === 'today') {
      activeFilter = 'all';
      filterChips.forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
      setSelectedDate(getRelativeDate(0));
      switchTab('planner', btn);
    } else if (action === 'tomorrow') {
      activeFilter = 'all';
      filterChips.forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
      setSelectedDate(getRelativeDate(1));
      switchTab('planner', btn);
    } else if (action === 'high') {
      activeFilter = 'High';
      filterChips.forEach((c) => c.classList.toggle('active', c.dataset.filter === 'High'));
      switchTab('planner', btn);
      loadTasks();
    } else if (action === 'streak') {
      switchTab('history', btn);
      setTimeout(() => {
        document.getElementById('streak-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  });
});

function setSelectedDate(dateStr) {
  selectedDate = dateStr;
  datePicker.value = dateStr;
  taskDate.value = dateStr;

  const today = getRelativeDate(0);
  const tomorrow = getRelativeDate(1);
  btnToday.classList.toggle('active', dateStr === today);
  btnTomorrow.classList.toggle('active', dateStr === tomorrow);

  if (dateStr === today) dateLabel.textContent = "Today's Tasks";
  else if (dateStr === tomorrow) dateLabel.textContent = "Tomorrow's Tasks";
  else dateLabel.textContent = `Tasks for ${dateStr}`;

  loadTasks();
}

// Login or Create Account
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.classList.add('hidden');
  authSuccess.classList.add('hidden');

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  if (!username || !password) return;

  const endpoint = authMode === 'login' ? '/api/login' : '/api/register';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    authError.textContent = data.error || 'Something went wrong';
    authError.classList.remove('hidden');
    return;
  }

  if (authMode === 'register') {
    authSuccess.textContent = data.message || 'Account created successfully! Please log in.';
    authSuccess.classList.remove('hidden');
    passwordInput.value = '';
    setAuthMode('login', true);
    return;
  }

  currentUser = data;
  localStorage.setItem('dayflow_user', JSON.stringify(currentUser));
  passwordInput.value = '';
  showApp();
});

// Logout
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('dayflow_user');
  currentUser = null;
  usernameInput.value = '';
  passwordInput.value = '';
  authError.classList.add('hidden');
  authSuccess.classList.add('hidden');
  sidebar.classList.remove('open');
  setAuthMode('login');
  showHome();
});

// Date Navigation
datePicker.addEventListener('change', (e) => setSelectedDate(e.target.value));
btnToday.addEventListener('click', () => setSelectedDate(getRelativeDate(0)));
btnTomorrow.addEventListener('click', () => setSelectedDate(getRelativeDate(1)));

prevDayBtn.addEventListener('click', () => {
  const d = new Date(selectedDate + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  setSelectedDate(formatDate(d));
});

nextDayBtn.addEventListener('click', () => {
  const d = new Date(selectedDate + 'T00:00:00');
  d.setDate(d.getDate() + 1);
  setSelectedDate(formatDate(d));
});

// Search & Filter Listeners
taskSearch.addEventListener('input', loadTasks);
categoryFilter.addEventListener('change', loadTasks);

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filterChips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.dataset.filter;
    loadTasks();
  });
});

// Move Unfinished Tasks to Next Day
moveTomorrowBtn.addEventListener('click', async () => {
  const next = new Date(selectedDate + 'T00:00:00');
  next.setDate(next.getDate() + 1);
  const nextDateStr = formatDate(next);

  const res = await fetch('/api/tasks/move-unfinished', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: currentUser.id,
      from_date: selectedDate,
      to_date: nextDateStr,
    }),
  });
  const data = await res.json();
  if (data.moved > 0) {
    setSelectedDate(nextDateStr);
  }
});

// Inline Edit Modal
function openEditModal(task) {
  editTaskId.value = task.id;
  editTaskTitle.value = task.title;
  editTaskDate.value = task.task_date;
  editTaskTime.value = task.task_time || '';
  editTaskPriority.value = task.priority || 'Medium';
  editTaskCategory.value = task.category || 'Personal';
  editModal.classList.remove('hidden');
}

editCancelBtn.addEventListener('click', () => editModal.classList.add('hidden'));

editTaskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetch(`/api/tasks/${editTaskId.value}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: editTaskTitle.value.trim(),
      task_date: editTaskDate.value,
      task_time: editTaskTime.value,
      priority: editTaskPriority.value,
      category: editTaskCategory.value,
    }),
  });
  editModal.classList.add('hidden');
  setSelectedDate(editTaskDate.value);
});

// Load Daily Tasks
async function loadTasks() {
  const res = await fetch(`/api/tasks?user_id=${currentUser.id}&date=${selectedDate}`);
  const allTasks = await res.json();
  taskList.innerHTML = '';

  const total = allTasks.length;
  const done = allTasks.filter((t) => t.is_completed === 1).length;
  progressText.textContent = `${done} / ${total} completed`;
  progressFill.style.width = total ? `${(done / total) * 100}%` : '0%';

  const query = (taskSearch.value || '').trim().toLowerCase();
  const catFilter = categoryFilter.value || 'all';

  const tasks = allTasks.filter((t) => {
    const matchesStatus =
      activeFilter === 'High' ? (t.priority || 'Medium') === 'High' :
      activeFilter === 'pending' ? t.is_completed === 0 :
      activeFilter === 'completed' ? t.is_completed === 1 : true;
    const matchesCat = catFilter === 'all' || (t.category || 'Personal') === catFilter;
    const matchesSearch = !query || t.title.toLowerCase().includes(query);
    return matchesStatus && matchesCat && matchesSearch;
  });

  if (tasks.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.is_completed ? 'completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.is_completed === 1;
    checkbox.addEventListener('change', async () => {
      await fetch(`/api/tasks/${task.id}/toggle`, { method: 'PATCH' });
      loadTasks();
    });

    const info = document.createElement('div');
    info.className = 'task-info';

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    info.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    if (task.task_time) {
      const time = document.createElement('span');
      time.className = 'task-time';
      time.textContent = task.task_time;
      meta.appendChild(time);
    }

    const prio = task.priority || 'Medium';
    const prioPill = document.createElement('span');
    prioPill.className = `meta-pill prio-${prio.toLowerCase()}`;
    prioPill.textContent = prio;
    meta.appendChild(prioPill);

    const catPill = document.createElement('span');
    catPill.className = 'meta-pill cat-pill';
    catPill.textContent = task.category || 'Personal';
    meta.appendChild(catPill);

    info.appendChild(meta);

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(task));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.innerHTML = '&times;';
    delBtn.title = 'Delete task';
    delBtn.addEventListener('click', async () => {
      await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      loadTasks();
    });

    const actions = document.createElement('div');
    actions.className = 'task-actions';
    actions.append(editBtn, delBtn);

    li.append(checkbox, info, actions);
    taskList.appendChild(li);
  });
}

// Focus Timer
function updateTimerDisplay() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const s = String(timerSeconds % 60).padStart(2, '0');
  timerDisplay.textContent = `${m}:${s}`;
}

document.querySelectorAll('.timer-presets .chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerBaseSeconds = Number(btn.dataset.mins) * 60;
    timerSeconds = timerBaseSeconds;
    updateTimerDisplay();
  });
});

timerStart.addEventListener('click', () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert('Focus session complete! Great work.');
    }
  }, 1000);
});

timerPause.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

timerReset.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = timerBaseSeconds;
  updateTimerDisplay();
});

// Quick Notes
async function loadNotes() {
  const res = await fetch(`/api/notes/${currentUser.id}`);
  const notes = await res.json();
  notesList.innerHTML = '';

  if (notes.length === 0) {
    notesList.innerHTML = '<p class="empty-state">No notes yet. Write one above!</p>';
    return;
  }

  notes.forEach((n) => {
    const div = document.createElement('div');
    div.className = 'note-card';
    const contentDiv = document.createElement('div');
    const p = document.createElement('p');
    p.textContent = n.content;
    const time = document.createElement('span');
    time.className = 'note-time';
    time.textContent = n.updated_at;
    contentDiv.append(p, time);

    const del = document.createElement('button');
    del.className = 'btn-delete';
    del.innerHTML = '&times;';
    del.addEventListener('click', async () => {
      await fetch(`/api/notes/${n.id}`, { method: 'DELETE' });
      loadNotes();
    });

    div.append(contentDiv, del);
    notesList.appendChild(div);
  });
}

noteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const content = noteInput.value.trim();
  if (!content) return;
  await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: currentUser.id, content }),
  });
  noteInput.value = '';
  loadNotes();
});

// Render Daily Participation Streak Heatmap
function renderStreakHeatmap(tasks) {
  const grid = document.getElementById('heatmap-grid');
  const monthsRow = document.getElementById('heatmap-months');
  const currentStreakEl = document.getElementById('current-streak');
  const longestStreakEl = document.getElementById('longest-streak');
  if (!grid || !monthsRow) return;

  const completedByDate = {};
  tasks.forEach((t) => {
    if (t.is_completed === 1) {
      completedByDate[t.task_date] = (completedByDate[t.task_date] || 0) + 1;
    }
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let currentStreak = 0;
  let cursor = new Date(today);
  if (!completedByDate[formatDate(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedByDate[formatDate(cursor)]) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const activeDates = Object.keys(completedByDate).sort();
  let longestStreak = 0;
  let running = 0;
  let prevDate = null;
  activeDates.forEach((dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (prevDate && Math.round((d - prevDate) / 86400000) === 1) {
      running++;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = d;
  });

  currentStreakEl.textContent = currentStreak;
  longestStreakEl.textContent = longestStreak;

  const year = today.getFullYear();
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const startOffset = jan1.getDay();

  grid.innerHTML = '';
  monthsRow.innerHTML = '';

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;
  let totalCols = 0;

  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement('div');
    empty.className = 'heat-cell empty';
    grid.appendChild(empty);
  }

  let dayIndex = startOffset;
  for (let d = new Date(jan1); d <= dec31; d.setDate(d.getDate() + 1)) {
    const col = Math.floor(dayIndex / 7);
    if (col >= totalCols) {
      totalCols = col + 1;
      const mLabel = document.createElement('span');
      const m = d.getMonth();
      if (m !== lastMonth) {
        mLabel.textContent = monthNames[m];
        lastMonth = m;
      }
      monthsRow.appendChild(mLabel);
    }

    const dateStr = formatDate(d);
    const count = completedByDate[dateStr] || 0;
    const cell = document.createElement('div');
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;

    cell.className = `heat-cell lvl-${level}`;
    cell.title = `${dateStr}: ${count} task${count === 1 ? '' : 's'} completed`;
    cell.style.cursor = 'pointer';
    cell.addEventListener('click', () => {
      switchTab('planner');
      setSelectedDate(dateStr);
    });

    grid.appendChild(cell);
    dayIndex++;
  }
}

// Load Dashboard Overview
async function loadDashboard() {
  const res = await fetch(`/api/history/${currentUser.id}`);
  const data = await res.json();
  const tasks = data.tasks || [];

  const total = tasks.length;
  const completed = tasks.filter((t) => t.is_completed === 1).length;
  const rate = total ? Math.round((completed / total) * 100) : 0;

  const todayStr = getRelativeDate(0);
  const tomorrowStr = getRelativeDate(1);
  const todayTasks = tasks.filter((t) => t.task_date === todayStr);
  const todayDone = todayTasks.filter((t) => t.is_completed === 1).length;

  const doneDates = {};
  tasks.forEach((t) => {
    if (t.is_completed === 1) doneDates[t.task_date] = true;
  });
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!doneDates[formatDate(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while (doneDates[formatDate(cursor)]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const highPending = tasks.filter((t) => (t.priority || 'Medium') === 'High' && t.is_completed === 0);
  const tomorrowPending = tasks.filter((t) => t.task_date === tomorrowStr && t.is_completed === 0);

  document.getElementById('dash-rate').textContent = `${rate}%`;
  document.getElementById('dash-today').textContent = `${todayDone} / ${todayTasks.length}`;
  document.getElementById('dash-streak').textContent = `${streak}d`;
  document.getElementById('dash-high').textContent = highPending.length;
  document.getElementById('dash-total-label').textContent = `${total} total task${total === 1 ? '' : 's'}`;

  const cats = ['Personal', 'Study', 'Work', 'Health'];
  const catContainer = document.getElementById('dash-categories');
  catContainer.innerHTML = '';

  cats.forEach((cat) => {
    const catTasks = tasks.filter((t) => (t.category || 'Personal') === cat);
    const catDone = catTasks.filter((t) => t.is_completed === 1).length;
    const pct = catTasks.length ? Math.round((catDone / catTasks.length) * 100) : 0;

    const row = document.createElement('div');
    row.className = 'dash-bar-row';
    row.innerHTML = `
      <div class="dash-bar-meta">
        <span>${cat}</span>
        <span>${catDone} / ${catTasks.length} done (${pct}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%;"></div>
      </div>
    `;
    catContainer.appendChild(row);
  });

  const highList = document.getElementById('dash-high-list');
  highList.innerHTML = '';
  if (highPending.length === 0) {
    highList.innerHTML = '<p class="dash-mini-empty">No high-priority tasks pending.</p>';
  } else {
    highPending.slice(0, 5).forEach((t) => {
      const item = document.createElement('div');
      item.className = 'dash-mini-item';
      item.innerHTML = `<span>${t.title}</span><span class="meta-pill prio-high">${t.task_date}</span>`;
      item.addEventListener('click', () => {
        setSelectedDate(t.task_date);
        switchTab('planner');
      });
      highList.appendChild(item);
    });
  }

  const tomList = document.getElementById('dash-tomorrow-list');
  tomList.innerHTML = '';
  if (tomorrowPending.length === 0) {
    tomList.innerHTML = '<p class="dash-mini-empty">Nothing scheduled for tomorrow yet.</p>';
  } else {
    tomorrowPending.slice(0, 5).forEach((t) => {
      const item = document.createElement('div');
      item.className = 'dash-mini-item';
      item.innerHTML = `<span>${t.title}</span><span class="task-time">${t.task_time || 'Anytime'}</span>`;
      item.addEventListener('click', () => {
        setSelectedDate(tomorrowStr);
        switchTab('planner');
      });
      tomList.appendChild(item);
    });
  }
}

// AI Daily Review
aiReviewBtn.addEventListener('click', async () => {
  aiReviewBtn.disabled = true;
  aiReviewText.textContent = "Analyzing today's tasks...";
  try {
    const todayStr = getRelativeDate(0);
    const tRes = await fetch(`/api/tasks?user_id=${currentUser.id}&date=${todayStr}`);
    const todayTasks = await tRes.json();
    const completed = todayTasks.filter((t) => t.is_completed === 1).map((t) => t.title);
    const pending = todayTasks.filter((t) => t.is_completed === 0).map((t) => t.title);

    const res = await fetch('/api/ai/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed, pending }),
    });
    const data = await res.json();
    aiReviewText.textContent = data.review || 'Could not generate review right now.';
  } finally {
    aiReviewBtn.disabled = false;
  }
});

// Export Tasks to CSV
exportCsvBtn.addEventListener('click', async () => {
  const res = await fetch(`/api/history/${currentUser.id}`);
  const data = await res.json();
  const rows = [['Date', 'Time', 'Title', 'Priority', 'Category', 'Status']];
  (data.tasks || []).forEach((t) => {
    rows.push([
      t.task_date,
      t.task_time || '',
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.priority || 'Medium',
      t.category || 'Personal',
      t.is_completed ? 'Done' : 'Pending',
    ]);
  });

  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dayflow-tasks-${currentUser.username}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// Load Full User History
async function loadHistory() {
  const res = await fetch(`/api/history/${currentUser.id}`);
  const data = await res.json();

  document.getElementById('stat-logins').textContent = data.user.login_count;
  document.getElementById('stat-total').textContent = data.stats.total;
  document.getElementById('stat-completed').textContent = data.stats.completed;
  document.getElementById('stat-pending').textContent = data.stats.pending;

  renderStreakHeatmap(data.tasks);

  const loginList = document.getElementById('login-history-list');
  loginList.innerHTML = '';
  data.logins.forEach((entry) => {
    const li = document.createElement('li');
    li.textContent = entry.login_time;
    loginList.appendChild(li);
  });

  const historyContainer = document.getElementById('task-history-list');
  historyContainer.innerHTML = '';

  if (data.tasks.length === 0) {
    historyContainer.innerHTML = '<p class="subtitle">No tasks recorded yet.</p>';
    return;
  }

  const grouped = {};
  data.tasks.forEach((t) => {
    if (!grouped[t.task_date]) grouped[t.task_date] = [];
    grouped[t.task_date].push(t);
  });

  Object.keys(grouped).forEach((dateStr) => {
    const groupDiv = document.createElement('div');
    groupDiv.className = 'history-date-group';

    const header = document.createElement('div');
    header.className = 'history-date-header';
    header.textContent = `${dateStr} (click to open)`;
    header.addEventListener('click', () => {
      switchTab('planner');
      setSelectedDate(dateStr);
    });
    groupDiv.appendChild(header);

    grouped[dateStr].forEach((t) => {
      const row = document.createElement('div');
      row.className = `history-task-row ${t.is_completed ? 'done' : ''}`;

      const left = document.createElement('span');
      left.textContent = t.task_time ? `${t.task_time} — ${t.title}` : t.title;

      const badge = document.createElement('span');
      badge.className = `status-pill ${t.is_completed ? 'done' : 'pending'}`;
      badge.textContent = t.is_completed ? 'Done' : 'Pending';

      row.append(left, badge);
      groupDiv.appendChild(row);
    });

    historyContainer.appendChild(groupDiv);
  });
}

// Add Task
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  const date = taskDate.value;
  const time = taskTime.value;
  if (!title || !date) return;

  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: currentUser.id,
      title,
      task_date: date,
      task_time: time,
      priority: taskPriority.value,
      category: taskCategory.value,
    }),
  });

  taskTitle.value = '';
  taskTime.value = '';

  if (date !== selectedDate) {
    setSelectedDate(date);
  } else {
    loadTasks();
  }
});

// Gemini AI Auto-Plan
aiBtn.addEventListener('click', async () => {
  const goal = taskTitle.value.trim();
  if (!goal) {
    taskTitle.focus();
    return;
  }

  aiBtn.disabled = true;
  aiStatus.classList.remove('hidden');

  try {
    const res = await fetch('/api/ai/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal }),
    });
    const data = await res.json();

    if (data.tasks && Array.isArray(data.tasks)) {
      const targetDate = taskDate.value || selectedDate;
      for (const item of data.tasks) {
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: currentUser.id,
            title: item.title,
            task_date: targetDate,
            task_time: item.time || '',
            priority: taskPriority.value,
            category: taskCategory.value,
          }),
        });
      }
      taskTitle.value = '';
      setSelectedDate(targetDate);
    }
  } finally {
    aiBtn.disabled = false;
    aiStatus.classList.add('hidden');
  }
});

// Global 3D click animation for buttons
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  btn.classList.remove('anim-3d-click');
  void btn.offsetWidth;
  btn.classList.add('anim-3d-click');
});

// Unique Custom Spinning Crosshair Cursor + Trail
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');

if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let lastTrail = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;

    // Spawn a tiny fading orange square trail every 28ms
    const now = Date.now();
    if (now - lastTrail > 28) {
      lastTrail = now;
      const trail = document.createElement('div');
      trail.className = 'cursor-trail';
      trail.style.left = `${mouseX}px`;
      trail.style.top = `${mouseY}px`;
      document.body.appendChild(trail);
      setTimeout(() => trail.remove(), 360);
    }
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.addEventListener('mouseover', (e) => {
    const interactive = e.target.closest('button, a, input, select, textarea, .dash-mini-item, .heat-cell, .history-date-header');
    cursorDot.classList.toggle('is-hover', !!interactive);
    cursorRing.classList.toggle('is-hover', !!interactive);
  });

  document.addEventListener('mousedown', (e) => {
    cursorRing.classList.add('is-clicking');
    const ripple = document.createElement('div');
    ripple.className = 'cursor-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 420);
  });

  document.addEventListener('mouseup', () => {
    cursorRing.classList.remove('is-clicking');
  });
}

init();