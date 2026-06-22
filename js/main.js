 // ===========================
//  GLOBAL UTILITIES
// ===========================

function initScrollAnimations() {
  const targets = document.querySelectorAll('.fade-in');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar__fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        fill.style.width = fill.dataset.width;
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  toast.className = `toast ${type}`;

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { toast.classList.remove('show'); }, 3500);
}

function setActiveNav() {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
    }
  });
}

// ===========================
//  ACADEMIC PLANNER
// ===========================

const STORAGE_KEY = 'portfolioTasks_v1';
let tasks = [];

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    tasks = stored ? JSON.parse(stored) : getDefaultTasks();
  } catch {
    tasks = getDefaultTasks();
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Could not save tasks:', e);
  }
}

function getDefaultTasks() {
  return [
    {
      id: 'task-001',
      title: 'Complete Data Structures Assignment',
      category: 'Assignment',
      priority: 'high',
      dueDate: '2025-02-15',
      notes: 'Implement binary search tree with insertion, deletion, and traversal methods.',
      completed: false,
      createdAt: Date.now()
    },
    {
      id: 'task-002',
      title: 'Study for Database Management Exam',
      category: 'Exam Prep',
      priority: 'high',
      dueDate: '2025-02-18',
      notes: 'Focus on SQL joins, normalization, and indexing.',
      completed: false,
      createdAt: Date.now() - 1000
    },
    {
      id: 'task-003',
      title: 'Group Project Meeting – Web Dev',
      category: 'Project',
      priority: 'medium',
      dueDate: '2025-02-12',
      notes: 'Discuss frontend architecture and assign tasks.',
      completed: true,
      createdAt: Date.now() - 2000
    },
    {
      id: 'task-004',
      title: 'Read Chapter 7 – Operating Systems',
      category: 'Reading',
      priority: 'low',
      dueDate: '2025-02-20',
      notes: '',
      completed: false,
      createdAt: Date.now() - 3000
    }
  ];
}

function genId() {
  return 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
}

let currentFilter = 'all';

function renderTasks() {
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('plannerEmpty');
  if (!taskList) return;

  const filtered = tasks.filter(t => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  });

  filtered.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  filtered.forEach(task => {
    const el = createTaskElement(task);
    taskList.appendChild(el);
  });

  updatePlannerStats();
}

function createTaskElement(task) {
  const li = document.createElement('div');
  li.className = `task-item ${task.completed ? 'completed' : ''}`;
  li.dataset.id = task.id;

  const dueFormatted = task.dueDate
    ? new Date(task.dueDate + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'No due date';

  li.innerHTML = `
    <div class="task-checkbox" role="button" tabindex="0" aria-label="Toggle complete"></div>
    <div class="task-body">
      <div class="task-title">${escapeHtml(task.title)}</div>
      <div class="task-meta">
        <span class="task-due">📅 ${dueFormatted}</span>
        <span class="task-priority ${task.priority}">${task.priority}</span>
        <span class="task-category">${escapeHtml(task.category)}</span>
      </div>
      ${task.notes ? `<div class="task-notes">${escapeHtml(task.notes)}</div>` : ''}
    </div>
    <button class="task-delete" aria-label="Delete task">✕</button>
  `;

  const checkbox = li.querySelector('.task-checkbox');
  checkbox.addEventListener('click', () => toggleTask(task.id));
  checkbox.addEventListener('keydown', e => e.key === 'Enter' && toggleTask(task.id));
  li.querySelector('.task-delete').addEventListener('click', () => deleteTask(task.id));

  return li;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
  showToast(task.completed ? 'Task marked complete! 🎉' : 'Task reopened', task.completed ? 'success' : 'info');
}

function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  const title = tasks[idx].title;
  tasks.splice(idx, 1);
  saveTasks();
  renderTasks();
  showToast(`"${title.slice(0, 30)}" deleted`, 'error');
}

function addTask(formData) {
  const task = {
    id: genId(),
    title: formData.title,
    category: formData.category,
    priority: formData.priority,
    dueDate: formData.dueDate,
    notes: formData.notes,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(task);
  saveTasks();
  renderTasks();
  showToast('Task added successfully!', 'success');
}

function updatePlannerStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const pending = total - done;

  const elTotal = document.getElementById('statTotal');
  const elDone = document.getElementById('statDone');
  const elPending = document.getElementById('statPending');

  if (elTotal) elTotal.textContent = total;
  if (elDone) elDone.textContent = done;
  if (elPending) elPending.textContent = pending;
}

function initPlanner() {
  const addForm = document.getElementById('addTaskForm');
  if (!addForm) return;

  loadTasks();
  renderTasks();

  addForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const title = document.getElementById('taskTitle').value.trim();
    const category = document.getElementById('taskCategory').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDue').value;
    const notes = document.getElementById('taskNotes').value.trim();

    if (!title) {
      showToast('Please enter a task title', 'error');
      document.getElementById('taskTitle').focus();
      return;
    }

    addTask({ title, category, priority, dueDate, notes });
    addForm.reset();
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      currentFilter = this.dataset.filter;
      renderTasks();
    });
  });
}

// ===========================
//  CONTACT FORM VALIDATION
// ===========================

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    contactName: {
      validate: v => v.trim().length >= 2,
      message: 'Please enter your full name (at least 2 characters)'
    },
    contactEmail: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'Please enter a valid email address'
    },
    contactPhone: {
      validate: v => /^\+?[\d\s\-()]{7,15}$/.test(v.trim()),
      message: 'Phone number must contain only digits (7–15 digits)'
    },
    contactMessage: {
      validate: v => v.trim().length >= 10,
      message: 'Message must be at least 10 characters'
    }
  };

  Object.keys(fields).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id, fields[id]));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id, fields[id]);
    });
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    let valid = true;
    Object.keys(fields).forEach(id => {
      if (!validateField(id, fields[id])) valid = false;
    });

    if (!valid) {
      showToast('Please fix the errors above', 'error');
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    setTimeout(() => {
      const successMsg = document.getElementById('formSuccess');
      if (successMsg) successMsg.classList.add('visible');
      form.reset();
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
      showToast('Message sent successfully!', 'success');

      setTimeout(() => {
        if (successMsg) successMsg.classList.remove('visible');
      }, 5000);
    }, 1500);
  });
}

function validateField(id, config) {
  const input = document.getElementById(id);
  const errorEl = document.getElementById(id + 'Error');
  if (!input) return true;

  const isValid = config.validate(input.value);
  input.classList.toggle('error', !isValid);
  if (errorEl) {
    errorEl.textContent = config.message;
    errorEl.classList.toggle('visible', !isValid);
  }

  return isValid;
}

// ===========================
//  COUNTER ANIMATION
// ===========================

function animateCounter(el, end, duration = 1500) {
  let start = 0;
  const step = Math.ceil(end / (duration / 16));
  const timer = setInterval(() => {
    start = Math.min(start + step, end);
    el.textContent = start;
    if (start >= end) clearInterval(timer);
  }, 16);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target, parseInt(entry.target.dataset.counter));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

// ===========================
//  INIT
// ===========================

document.addEventListener('DOMContentLoaded', function() {
  setActiveNav();
  initMobileNav();
  initScrollAnimations();
  initSkillBars();
  initPlanner();
  initContactForm();
  initCounters();
});
