/* =============================================
   LeadFlow CRM — app.js
   Future Interns | Task 2 | Track: FS
   Repo: FUTURE_FS_02
   ============================================= */

// ---------- AUTH ----------
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

function handleLogin() {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value.trim();
  const err  = document.getElementById('loginError');

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    err.classList.add('hidden');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    refreshAll();
  } else {
    err.classList.remove('hidden');
  }
}

// Allow Enter key on login
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !document.getElementById('loginScreen').classList.contains('hidden')) {
    handleLogin();
  }
});

function handleLogout() {
  document.getElementById('app').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
}

// ---------- DATA STORE ----------
// Uses localStorage so data persists across page refreshes
function getLeads() {
  return JSON.parse(localStorage.getItem('crm_leads') || '[]');
}

function saveLeads(leads) {
  localStorage.setItem('crm_leads', JSON.stringify(leads));
}

// Seed with demo data if empty
function seedDemoData() {
  if (getLeads().length > 0) return;
  const demos = [
    { id: uid(), name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 43210', source: 'Website Form', status: 'new',       notes: 'Interested in web development services.',  createdAt: dateStr(-3) },
    { id: uid(), name: 'Rahul Verma',  email: 'rahul@gmail.com',   phone: '+91 99001 12345', source: 'LinkedIn',     status: 'contacted', notes: 'Called on Monday. Wants a quote by Friday.', createdAt: dateStr(-5) },
    { id: uid(), name: 'Anita Joshi',  email: 'anita@biz.in',      phone: '+91 87654 32109', source: 'Referral',     status: 'converted', notes: 'Signed contract for portfolio site.',        createdAt: dateStr(-10) },
    { id: uid(), name: 'Karan Mehta',  email: 'karan@startup.io',  phone: '',                source: 'Social Media', status: 'new',       notes: '',                                          createdAt: dateStr(-1) },
  ];
  saveLeads(demos);
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function dateStr(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

// ---------- NAVIGATION ----------
function showSection(name, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('active');
  if (btn) btn.classList.add('active');

  if (name === 'dashboard') renderDashboard();
  if (name === 'leads')     renderLeadsTable(getLeads());
  if (name === 'add') {
    resetForm();
    document.getElementById('formTitle').textContent = 'Add New Lead';
  }
}

// ---------- DASHBOARD ----------
function renderDashboard() {
  const leads = getLeads();
  const now = new Date();
  document.getElementById('dateTag').textContent =
    now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  document.getElementById('totalCount').textContent     = leads.length;
  document.getElementById('newCount').textContent       = leads.filter(l => l.status === 'new').length;
  document.getElementById('contactedCount').textContent = leads.filter(l => l.status === 'contacted').length;
  document.getElementById('convertedCount').textContent = leads.filter(l => l.status === 'converted').length;

  // Recent 5 leads
  const recent = [...leads].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  document.getElementById('recentLeads').innerHTML = buildTable(recent, true);
}

// ---------- LEADS TABLE ----------
function renderLeadsTable(leads) {
  document.getElementById('leadsTable').innerHTML = buildTable(leads, false);
}

function buildTable(leads, compact) {
  if (leads.length === 0) {
    return `<div class="empty-state">
      <div class="empty-icon">◈</div>
      <p>No leads found. Add your first lead!</p>
    </div>`;
  }

  const rows = leads.map(l => `
    <tr>
      <td style="font-weight:500">${escHtml(l.name)}</td>
      <td style="color:var(--text2)">${escHtml(l.email)}</td>
      ${compact ? '' : `<td style="color:var(--text2)">${escHtml(l.phone || '—')}</td>`}
      <td><span style="font-size:11px;color:var(--text2)">${escHtml(l.source)}</span></td>
      <td><span class="status-badge status-${l.status}">${l.status}</span></td>
      <td style="color:var(--text2);font-size:12px">${l.createdAt}</td>
      <td>
        <button class="action-btn" onclick="openModal('${l.id}')">View</button>
        ${compact ? '' : `<button class="action-btn" onclick="editLead('${l.id}')">Edit</button>
        <button class="action-btn del" onclick="deleteLead('${l.id}')">Del</button>`}
      </td>
    </tr>`).join('');

  return `<table class="lead-table">
    <thead>
      <tr>
        <th>Name</th>
        <th>Email</th>
        ${compact ? '' : '<th>Phone</th>'}
        <th>Source</th>
        <th>Status</th>
        <th>Added</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// ---------- FILTER / SEARCH ----------
function filterLeads() {
  const q      = document.getElementById('searchInput').value.toLowerCase();
  const status = document.getElementById('filterStatus').value;
  let leads    = getLeads();

  if (q) {
    leads = leads.filter(l =>
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      (l.phone || '').includes(q)
    );
  }
  if (status) {
    leads = leads.filter(l => l.status === status);
  }
  renderLeadsTable(leads);
}

// ---------- ADD / EDIT LEAD ----------
function saveLead() {
  const name   = document.getElementById('fName').value.trim();
  const email  = document.getElementById('fEmail').value.trim();
  const phone  = document.getElementById('fPhone').value.trim();
  const source = document.getElementById('fSource').value;
  const status = document.getElementById('fStatus').value;
  const notes  = document.getElementById('fNotes').value.trim();
  const editId = document.getElementById('editId').value;
  const errEl  = document.getElementById('formError');

  // Validation
  if (!name || !email || !source) {
    errEl.textContent = '⚠ Please fill in Name, Email, and Source.';
    errEl.classList.remove('hidden');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = '⚠ Please enter a valid email address.';
    errEl.classList.remove('hidden');
    return;
  }
  errEl.classList.add('hidden');

  const leads = getLeads();

  if (editId) {
    // Update existing
    const idx = leads.findIndex(l => l.id === editId);
    if (idx !== -1) {
      leads[idx] = { ...leads[idx], name, email, phone, source, status, notes };
      saveLeads(leads);
      showToast('✓ Lead updated successfully!');
    }
  } else {
    // Create new
    const lead = { id: uid(), name, email, phone, source, status, notes, createdAt: dateStr() };
    leads.unshift(lead);
    saveLeads(leads);
    showToast('✓ New lead added!');
  }

  resetForm();
  showSection('leads', document.querySelectorAll('.nav-item')[1]);
}

function resetForm() {
  ['fName','fEmail','fPhone','fNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fSource').value = '';
  document.getElementById('fStatus').value = 'new';
  document.getElementById('editId').value  = '';
  document.getElementById('formError').classList.add('hidden');
}

function editLead(id) {
  const lead = getLeads().find(l => l.id === id);
  if (!lead) return;

  document.getElementById('fName').value   = lead.name;
  document.getElementById('fEmail').value  = lead.email;
  document.getElementById('fPhone').value  = lead.phone || '';
  document.getElementById('fSource').value = lead.source;
  document.getElementById('fStatus').value = lead.status;
  document.getElementById('fNotes').value  = lead.notes || '';
  document.getElementById('editId').value  = lead.id;
  document.getElementById('formTitle').textContent = 'Edit Lead';

  showSection('add', document.querySelectorAll('.nav-item')[2]);
}

function deleteLead(id) {
  if (!confirm('Delete this lead? This cannot be undone.')) return;
  const leads = getLeads().filter(l => l.id !== id);
  saveLeads(leads);
  renderLeadsTable(leads);
  renderDashboard();
  showToast('Lead deleted.');
}

// ---------- MODAL ----------
function openModal(id) {
  const lead = getLeads().find(l => l.id === id);
  if (!lead) return;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-lead-name">${escHtml(lead.name)}</div>
    <div class="modal-row"><span class="modal-row-label">Email</span><span class="modal-row-val">${escHtml(lead.email)}</span></div>
    <div class="modal-row"><span class="modal-row-label">Phone</span><span class="modal-row-val">${escHtml(lead.phone || '—')}</span></div>
    <div class="modal-row"><span class="modal-row-label">Source</span><span class="modal-row-val">${escHtml(lead.source)}</span></div>
    <div class="modal-row">
      <span class="modal-row-label">Status</span>
      <select class="modal-status-select" id="modalStatus">
        <option value="new"       ${lead.status==='new'       ? 'selected' : ''}>New</option>
        <option value="contacted" ${lead.status==='contacted' ? 'selected' : ''}>Contacted</option>
        <option value="converted" ${lead.status==='converted' ? 'selected' : ''}>Converted</option>
      </select>
    </div>
    <div class="modal-row"><span class="modal-row-label">Added</span><span class="modal-row-val">${lead.createdAt}</span></div>
    <div style="margin-top:14px;font-size:11px;color:var(--text2);letter-spacing:1px;text-transform:uppercase">Notes / Follow-up</div>
    <textarea class="modal-notes" id="modalNotes" rows="3">${escHtml(lead.notes || '')}</textarea>
    <div class="modal-actions">
      <button class="modal-save-btn" onclick="saveFromModal('${lead.id}')">Save Changes</button>
    </div>
  `;

  document.getElementById('modal').classList.remove('hidden');
}

function saveFromModal(id) {
  const leads  = getLeads();
  const idx    = leads.findIndex(l => l.id === id);
  if (idx === -1) return;
  leads[idx].status = document.getElementById('modalStatus').value;
  leads[idx].notes  = document.getElementById('modalNotes').value.trim();
  saveLeads(leads);
  closeModal();
  renderDashboard();
  renderLeadsTable(getLeads());
  showToast('✓ Lead updated!');
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}

// ---------- TOAST ----------
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2800);
}

// ---------- HELPERS ----------
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function refreshAll() {
  seedDemoData();
  renderDashboard();
}

// ---------- INIT ----------
seedDemoData();
