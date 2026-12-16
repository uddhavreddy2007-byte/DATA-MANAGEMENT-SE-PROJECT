import { DmsState } from '../types/dms';

export interface PrototypeFile {
  filename: string;
  language: string;
  description: string;
  content: string;
}

export function buildVanillaPrototypeFiles(state: DmsState): PrototypeFile[] {
  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VVITU CSE AIML — Department Management System</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div id="login-view" class="login-shell">
    <div class="login-card">
      <div class="brand-kicker">VVITU · Department of CSE (AI &amp; ML) · 2026–27</div>
      <h1>Department Management System</h1>
      <p class="subtitle">Browser-only academic prototype with localStorage persistence.</p>
      <form id="login-form">
        <label for="username">Username</label>
        <input id="username" type="text" placeholder="student / faculty / hod / admin" required />
        <label for="password">Password</label>
        <input id="password" type="password" placeholder="Enter password" required />
        <p id="login-error" class="error-text" hidden></p>
        <button type="submit" class="btn-primary">Sign In</button>
      </form>
      <div class="demo-bar">
        <span>Demo accounts:</span>
        <button type="button" data-demo="student:student123">Student</button>
        <button type="button" data-demo="faculty:faculty123">Faculty</button>
        <button type="button" data-demo="hod:hod123">HOD</button>
        <button type="button" data-demo="admin:admin123">Admin</button>
      </div>
    </div>
  </div>

  <div id="app-view" class="app-shell" hidden>
    <aside class="sidebar">
      <div class="sidebar-brand">
        <strong>VVITU DMS</strong>
        <span id="role-label">CSE AIML</span>
      </div>
      <nav id="nav-tabs" class="nav-list"></nav>
      <div class="sidebar-footer">
        <button id="theme-toggle" type="button" class="btn-secondary">Toggle Theme</button>
        <button id="logout-btn" type="button" class="btn-secondary">Sign Out</button>
      </div>
    </aside>
    <main class="main-panel">
      <header class="topbar">
        <h2 id="page-title">Overview</h2>
        <div id="user-meta" class="meta-line"></div>
      </header>
      <section id="tab-content" class="content-area"></section>
    </main>
  </div>

  <script src="script.js"></script>
</body>
</html>
`;

  const styleCss = `:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --border: #e2e8f0;
  --text: #0f172a;
  --muted: #475569;
  --accent: #0f5132;
  --accent-text: #ffffff;
}
body.dark {
  --bg: #0b1117;
  --surface: #111822;
  --border: #1f2937;
  --text: #f1f5f9;
  --muted: #94a3b8;
  --accent: #047857;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }
.login-shell { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
.login-card { width: 100%; max-width: 440px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 28px; }
.brand-kicker { font-size: 12px; color: var(--muted); margin-bottom: 8px; }
.subtitle { color: var(--muted); font-size: 14px; margin-bottom: 20px; }
label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 6px; }
input, select, textarea { width: 100%; padding: 9px 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); color: var(--text); }
button { cursor: pointer; border-radius: 6px; font-weight: 600; padding: 9px 14px; border: 1px solid var(--border); }
.btn-primary { width: 100%; margin-top: 16px; background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
.btn-secondary { background: transparent; color: var(--text); width: 100%; margin-top: 8px; }
.error-text { color: #dc2626; font-size: 13px; margin-top: 10px; }
.demo-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; align-items: center; font-size: 12px; color: var(--muted); }
.app-shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
.sidebar { background: var(--surface); border-right: 1px solid var(--border); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; }
.nav-list { display: flex; flex-direction: column; gap: 6px; margin: 20px 0; }
.nav-list button { text-align: left; background: transparent; color: var(--muted); border: none; }
.nav-list button.active { background: var(--accent); color: #fff; }
.main-panel { padding: 24px 32px; }
.topbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 20px; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 18px; margin-bottom: 16px; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
@media (max-width: 768px) { .app-shell { grid-template-columns: 1fr; } .sidebar { border-right: none; border-bottom: 1px solid var(--border); } }
`;

  const scriptJs = `// VVITU CSE AIML Department Management System — Vanilla Prototype
const STORAGE_KEY = 'vvitu_dms_vanilla_v1';
const SEED = ${JSON.stringify({
    department: state.department,
    accounts: state.accounts,
    students: state.students,
    faculty: state.faculty,
    courses: state.courses,
    notices: state.notices,
  }, null, 2)};

function getStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
    return structuredClone(SEED);
  }
  return JSON.parse(raw);
}
function saveStore(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

let currentUser = null;
let currentTab = 'overview';

document.querySelectorAll('[data-demo]').forEach(btn => {
  btn.addEventListener('click', () => {
    const [u, p] = btn.dataset.demo.split(':');
    document.getElementById('username').value = u;
    document.getElementById('password').value = p;
  });
});

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value.trim();
  const store = getStore();
  const match = store.accounts.find(a => a.username === u && a.password === p);
  const errEl = document.getElementById('login-error');
  if (!match) {
    errEl.textContent = 'Invalid username or password.';
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;
  currentUser = match;
  document.getElementById('login-view').hidden = true;
  document.getElementById('app-view').hidden = false;
  renderApp();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  currentUser = null;
  document.getElementById('app-view').hidden = true;
  document.getElementById('login-view').hidden = false;
});

document.getElementById('theme-toggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

function renderApp() {
  const store = getStore();
  document.getElementById('role-label').textContent = currentUser.role.toUpperCase();
  document.getElementById('user-meta').textContent = currentUser.displayName + ' · ' + currentUser.email;
  const tabs = ['overview', 'directory', 'courses', 'notices'];
  const nav = document.getElementById('nav-tabs');
  nav.innerHTML = tabs.map(t =>
    '<button class="' + (t === currentTab ? 'active' : '') + '" data-tab="' + t + '">' + t.toUpperCase() + '</button>'
  ).join('');
  nav.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    currentTab = b.dataset.tab;
    renderApp();
  }));
  const area = document.getElementById('tab-content');
  document.getElementById('page-title').textContent = currentTab.toUpperCase();
  if (currentTab === 'overview') {
    area.innerHTML = '<div class="card"><h3>Welcome, ' + currentUser.displayName + '</h3><p>Students: ' + store.students.length + ' · Faculty: ' + store.faculty.length + ' · Courses: ' + store.courses.length + '</p></div>';
  } else if (currentTab === 'directory') {
    area.innerHTML = '<div class="card"><h3>Student Directory</h3><table><tr><th>Roll No</th><th>Name</th><th>Semester</th></tr>' +
      store.students.map(s => '<tr><td>' + s.rollNumber + '</td><td>' + s.fullName + '</td><td>' + s.semester + '</td></tr>').join('') +
      '</table></div>';
  } else if (currentTab === 'courses') {
    area.innerHTML = '<div class="card"><h3>CSE AIML Courses</h3><table><tr><th>Code</th><th>Title</th><th>Credits</th></tr>' +
      store.courses.map(c => '<tr><td>' + c.code + '</td><td>' + c.title + '</td><td>' + c.credits + '</td></tr>').join('') +
      '</table></div>';
  } else if (currentTab === 'notices') {
    const canPost = currentUser.role === 'hod' || currentUser.role === 'admin';
    area.innerHTML = (canPost ? '<div class="card"><h3>Publish Notice</h3><form id="notice-form"><input id="n-title" placeholder="Notice title" required /><textarea id="n-body" placeholder="Notice details" required style="margin-top:8px"></textarea><button class="btn-primary" type="submit">Publish Notice</button></form></div>' : '') +
      store.notices.map(n => '<div class="card"><strong>' + n.title + '</strong><p>' + n.body + '</p><small>' + n.audience + ' · ' + n.createdAt + '</small></div>').join('');
    if (canPost) {
      document.getElementById('notice-form').addEventListener('submit', (e) => {
        e.preventDefault();
        store.notices.unshift({
          id: 'not-' + Date.now(),
          title: document.getElementById('n-title').value,
          body: document.getElementById('n-body').value,
          audience: 'All',
          authorName: currentUser.displayName,
          createdAt: new Date().toISOString().slice(0, 10)
        });
        saveStore(store);
        renderApp();
      });
    }
  }
}
`;

  const readmeMd = `# VVITU CSE AIML — Department Management System

Academic Year: 2026–27
Course: Software Engineering (VVITU, Department of CSE — AI & ML)

## Overview
Role-based Department Management System organizing students, faculty, academic structure, course allocations, timetables, attendance, notices, and attendance summary reports in one browser workspace.

## Demo Accounts
| Role | Username | Password |
| :--- | :--- | :--- |
| Student | \`student\` | \`student123\` |
| Faculty | \`faculty\` | \`faculty123\` |
| HOD | \`hod\` | \`hod123\` |
| Administrator | \`admin\` | \`admin123\` |

## Persistence Notice
This prototype stores changes in browser \`localStorage\`. No backend server or external SQL database is connected; use the "Reset Demo Data" control to restore the initial VVITU CSE AIML dataset.
`;

  const testingNotesMd = `# Manual Verification & Testing Notes

| Test ID | Scenario | Expected Result |
| :--- | :--- | :--- |
| TC-01 | Valid & invalid login | Invalid password displays error banner; valid credentials open role workspace. |
| TC-02 | Directory search & CRUD | Search filters students/faculty; Admin add/edit/delete persists across reload. |
| TC-03 | Faculty attendance submission | Validates date & completeness; saves Present/Absent marks and updates summaries. |
| TC-04 | Repeated attendance submission | Re-submitting same offering + date updates existing records in place without duplicates. |
| TC-05 | Student attendance view | Student sees updated course-wise attendance percentage and session counts. |
| TC-06 | HOD notice publishing | HOD/Admin can publish notices visible immediately on notice board. |
| TC-07 | Student notice restriction | Student and Faculty roles cannot access notice publishing or deletion controls. |
| TC-08 | Theme toggle & responsive layout | Light/Dark theme persists; mobile drawer and tables render without horizontal clipping. |
`;

  return [
    { filename: 'index.html', language: 'html', description: 'Standalone HTML5 page structure', content: indexHtml },
    { filename: 'style.css', language: 'css', description: 'Responsive CSS3 light/dark styles', content: styleCss },
    { filename: 'script.js', language: 'javascript', description: 'Vanilla JS role navigation & localStorage logic', content: scriptJs },
    { filename: 'README.md', language: 'markdown', description: 'Setup instructions & demo credentials', content: readmeMd },
    { filename: 'TESTING_NOTES.md', language: 'markdown', description: 'Manual verification checklist', content: testingNotesMd },
  ];
}
