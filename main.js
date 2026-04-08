const API_URL = 'api.php';

// ── Theme Toggle ──
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeBtn.addEventListener('click', () => {
        const current = document.body.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });
}

function updateThemeIcon(theme) {
    if (!themeBtn) return;
    themeBtn.innerHTML = theme === 'light'
        ? '<i class="fa-solid fa-moon"></i>'
        : '<i class="fa-solid fa-sun" style="color:#fbbf24"></i>';
}

// ── Toast Notifications ──
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = type === 'success' ? 'var(--success)' : 'var(--danger)';
    const icon = type === 'success'
        ? '<i class="fa-solid fa-circle-check" style="color:var(--success)"></i>'
        : '<i class="fa-solid fa-circle-xmark" style="color:var(--danger)"></i>';
    toast.innerHTML = `${icon}<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

function createToastContainer() {
    const el = document.createElement('div');
    el.id = 'toast-container';
    document.body.appendChild(el);
    return el;
}

// ── Load Snippets ──
async function loadSnippets() {
    console.log('load snippets called');
    const grid = document.getElementById('snippets-grid');
    const adminList = document.getElementById('admin-snippets-list');
    if (!grid && !adminList) return;
    console.log('grid', grid);
    console.log('adminList', adminList);

    try {
        console.log('fetch called');
        const res = await fetch(`${API_URL}?action=get`);
        let snippets = await res.json();
        console.log(snippets);
        if (!Array.isArray(snippets)) {
            snippets = [];
        }
        if (grid) renderPublicSnippets(snippets, grid);
        if (adminList) renderAdminSnippets(snippets, adminList);
        // if (window.Prism) Prism.highlightAll();
    } catch (err) {
        console.error(err);
        showToast('Database se connect nahi ho paya.', 'error');
    }
}

// ── Public Gallery ──
function renderPublicSnippets(snippets, container) {
    // Update stats bar
    const total = document.getElementById('stat-total');
    const langs = document.getElementById('stat-langs');
    const copies = document.getElementById('stat-copies');
    if (total) animateCount(total, snippets.length);
    if (langs) animateCount(langs, new Set(snippets.map(s => s.language.toLowerCase())).size);
    if (copies) animateCount(copies, snippets.reduce((a, s) => a + parseInt(s.copies || 0), 0));

    // Render filter pills
    renderFilterPills(snippets);

    if (snippets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-folder-open empty-state-icon"></i>
                <h3>Library is Empty</h3>
                <p>No snippets yet. Head to the admin panel and add your first one.</p>
                <a href="admin.php" class="btn btn-primary">
                    <i class="fa-solid fa-plus"></i> Add First Snippet
                </a>
            </div>`;
        return;
    }

    container.innerHTML = snippets.map((s, i) => `
        <div class="snippet-card"
             style="animation-delay:${i * 55}ms"
             data-language="${escapeHTML(s.language.toLowerCase())}">

            <div class="snippet-header">
                <div>
                    <h3 class="snippet-title">${escapeHTML(s.title)}</h3>
                    <div class="tags">
                        <span class="badge lang-badge"
                              data-lang="${s.language.toLowerCase()}">${escapeHTML(s.language)}</span>
                        <span class="badge area-badge">${escapeHTML(s.area)}</span>
                    </div>
                </div>
            </div>

            <div class="code-container" data-lang="${escapeHTML(s.language)}">
                <button class="copy-btn" onclick="copySnippet(${s.id}, this)" title="Copy Code">
                    <i class="fa-regular fa-copy"></i> Copy
                </button>
                <pre><code class="language-${getPrismLanguage(s.language)}">${escapeHTML(s.code)}</code></pre>
            </div>

            <div class="snippet-footer">
                <span class="stats" title="Times Copied">
                    <i class="fa-solid fa-fire"></i>
                    <span id="copy-count-${s.id}">${s.copies}</span> copies
                </span>
                <span class="snippet-date">
                    ${new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
            </div>
        </div>
    `).join('');
}

// Animate number counting up
function animateCount(el, target) {
    const duration = 800;
    const start = performance.now();
    const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

// ── Filter Pills ──
function renderFilterPills(snippets) {
    const container = document.getElementById('filter-pills');
    if (!container) return;

    const languages = [...new Set(snippets.map(s => s.language))];
    if (!languages.length) { container.innerHTML = ''; return; }

    container.innerHTML =
        `<span class="pill active" data-filter="all">All</span>` +
        languages.map(l =>
            `<span class="pill" data-filter="${l.toLowerCase()}">${l}</span>`
        ).join('');

    container.querySelectorAll('.pill').forEach(pill => {
        pill.addEventListener('click', () => {
            container.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            const filter = pill.dataset.filter;
            document.querySelectorAll('.snippet-card').forEach(card => {
                card.style.display =
                    (filter === 'all' || card.dataset.language === filter) ? 'flex' : 'none';
            });
        });
    });
}

// ── Admin List ──
function renderAdminSnippets(snippets, container) {
    const countBadge = document.getElementById('snippet-count');
    if (countBadge) countBadge.textContent = snippets.length;

    if (snippets.length === 0) {
        container.innerHTML = `
            <div style="padding:3rem;text-align:center;color:var(--text-muted);">
                Library is empty. Add a snippet using the form above.
            </div>`;
        return;
    }

    container.innerHTML = snippets.map(s => `
        <div class="admin-list-item">
            <div class="item-info">
                <h4>${escapeHTML(s.title)}</h4>
                <div class="item-meta">
                    <span class="badge lang-badge"
                          data-lang="${s.language.toLowerCase()}">${escapeHTML(s.language)}</span>
                    <span class="badge area-badge">${escapeHTML(s.area)}</span>
                    <span class="stats" style="margin-left:0.3rem">
                        <i class="fa-solid fa-fire"></i> ${s.copies}
                    </span>
                </div>
            </div>
            <div class="item-actions">
                <button class="btn btn-danger" onclick="deleteSnippet(${s.id})">
                    <i class="fa-solid fa-trash-can"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// ── Copy Snippet ──
async function copySnippet(id, btn) {
    const code = btn.nextElementSibling.innerText;
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
        } else {
            const ta = document.createElement('textarea');
            ta.value = code;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        }

        btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        btn.style.cssText = 'background:rgba(16,185,129,.2);border-color:#10b981;color:#10b981;opacity:1';
        setTimeout(() => {
            btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
            btn.style.cssText = '';
        }, 2000);

        showToast('Code copied to clipboard!');

        await fetch(`${API_URL}?action=copy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        const span = document.getElementById(`copy-count-${id}`);
        if (span) span.textContent = parseInt(span.textContent) + 1;

    } catch {
        showToast('Copy failed.', 'error');
    }
}

// ── Add Snippet ──
const addForm = document.getElementById('addSnippetForm');
if (addForm) {
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = addForm.querySelector('[type="submit"]');
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        btn.disabled = true;

        const data = Object.fromEntries(new FormData(addForm).entries());
        try {
            const res = await fetch(`${API_URL}?action=add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                showToast('Snippet saved successfully!');
                addForm.reset();
                loadSnippets();
            }
        } catch {
            showToast('Error saving snippet.', 'error');
        } finally {
            btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Save Snippet';
            btn.disabled = false;
        }
    });
}

// ── Delete Snippet ──
async function deleteSnippet(id) {
    if (!confirm('Delete this snippet?')) return;
    try {
        const res = await fetch(`${API_URL}?action=delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const result = await res.json();
        if (result.success) {
            showToast('Snippet deleted.');
            loadSnippets();
        }
    } catch {
        showToast('Delete failed.', 'error');
    }
}

// ── Live Search ──
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();

        // Reset filter pills
        document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        const allPill = document.querySelector('.pill[data-filter="all"]');
        if (allPill) allPill.classList.add('active');

        document.querySelectorAll('.snippet-card').forEach(card => {
            card.style.display = card.innerText.toLowerCase().includes(term) ? 'flex' : 'none';
        });
    });
}

// ── Helpers ──
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[c]));
}

function getPrismLanguage(lang) {
    const map = {
        'javascript': 'javascript', 'js': 'javascript',
        'typescript': 'typescript', 'ts': 'typescript',
        'python': 'python', 'php': 'php',
        'html': 'markup', 'css': 'css',
        'sql': 'sql', 'java': 'java',
        'react': 'jsx', 'jsx': 'jsx',
        'c++': 'cpp', 'cpp': 'cpp'
    };
    return map[lang.toLowerCase()] || 'clike';
}

document.addEventListener('DOMContentLoaded', () => {
    loadSnippets();
});
