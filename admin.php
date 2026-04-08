<?php
session_start();

// ── Change this password ──
define('ADMIN_PASSWORD', 'admin123');

// Logout
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: admin.php');
    exit;
}

// Login attempt
$auth_error = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['password'])) {
    if ($_POST['password'] === ADMIN_PASSWORD) {
        $_SESSION['CodeSnippets_auth'] = true;
        header('Location: admin.php');
        exit;
    }
    $auth_error = true;
}

$authenticated = !empty($_SESSION['CodeSnippets_auth']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin — CodeSnippets</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <!-- Animated background orbs -->
    <div class="bg-orbs" aria-hidden="true">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
    </div>

    <?php if (!$authenticated): ?>
    <!-- ── Auth Modal ── -->
    <div class="auth-overlay">
        <div class="auth-card">
            <div class="auth-icon">
                <i class="fa-solid fa-shield-halved"></i>
            </div>
            <h2 class="auth-title">Admin Access</h2>
            <p class="auth-sub">Enter your password to access the dashboard.</p>

            <?php if ($auth_error): ?>
            <div class="auth-error">
                <i class="fa-solid fa-circle-xmark"></i> Incorrect password. Try again.
            </div>
            <?php endif; ?>

            <form method="POST" id="authForm">
                <div class="form-group">
                    <label for="password">Password</label>
                    <div class="password-wrap">
                        <input type="password" id="password" name="password"
                               class="form-control <?= $auth_error ? 'input-error' : '' ?>"
                               placeholder="Enter admin password" autofocus required>
                        <button type="button" class="eye-btn" onclick="togglePassword()" tabindex="-1">
                            <i class="fa-regular fa-eye" id="eye-icon"></i>
                        </button>
                    </div>
                </div>
                <button type="submit" class="btn btn-primary auth-submit">
                    <i class="fa-solid fa-arrow-right-to-bracket"></i> Sign In
                </button>
            </form>
        </div>
    </div>

    <!-- Blurred content behind modal (decorative) -->
    <div class="auth-locked-content" aria-hidden="true">
        <header class="header-ghost">
            <span class="logo"><i class="fa-solid fa-code"></i> CodeSnippets</span>
        </header>
        <main class="container">
            <div class="admin-header">
                <h2><span class="gradient-text">Dashboard</span></h2>
                <p>Manage your snippet library.</p>
            </div>
            <div class="admin-form-card" style="height:220px"></div>
            <div style="height:300px;background:var(--surface);border-radius:var(--r-lg);border:1px solid var(--border);margin-top:2rem"></div>
        </main>
    </div>

    <script>
    function togglePassword() {
        const input = document.getElementById('password');
        const icon  = document.getElementById('eye-icon');
        if (input.type === 'password') {
            input.type = 'text';
            icon.className = 'fa-regular fa-eye-slash';
        } else {
            input.type = 'password';
            icon.className = 'fa-regular fa-eye';
        }
    }

    // Apply saved theme before render
    const t = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', t);

    // Spinner on submit
    document.getElementById('authForm').addEventListener('submit', function() {
        const btn = this.querySelector('[type="submit"]');
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Checking...';
        btn.disabled = true;
    });
    </script>

    <?php else: ?>
    <!-- ── Authenticated Admin Page ── -->

    <header>
        <a href="index.html" class="logo">
            <i class="fa-solid fa-code"></i> CodeSnippets
        </a>
        <div class="nav-actions">
            <a href="index.html" class="btn btn-outline">
                <i class="fa-solid fa-arrow-left"></i> Public View
            </a>
            <a href="admin.php?logout=1" class="btn btn-outline logout-btn" title="Sign out">
                <i class="fa-solid fa-arrow-right-from-bracket"></i> Logout
            </a>
            <button id="themeToggle" class="btn-icon" title="Toggle Theme"></button>
        </div>
    </header>

    <main class="container">

        <div class="admin-header">
            <h2><span class="gradient-text">Dashboard</span></h2>
            <p>Manage your snippet library — add, organize, and remove code snippets.</p>
        </div>

        <div class="admin-form-card">
            <div class="form-card-title">
                <span class="icon-box"><i class="fa-solid fa-plus"></i></span>
                Add New Snippet
            </div>
            <form id="addSnippetForm">
                <div class="form-group">
                    <label for="title">Snippet Title</label>
                    <input type="text" id="title" name="title" class="form-control" required
                        placeholder="e.g., Axios Interceptor Auth Setup">
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="language">Language / Engine</label>
                        <input type="text" id="language" name="language" class="form-control" required
                            placeholder="e.g., JS, PHP, Python">
                    </div>
                    <div class="form-group">
                        <label for="area">Category Area</label>
                        <input type="text" id="area" name="area" class="form-control" required
                            placeholder="e.g., Auth, Database, UI">
                    </div>
                </div>

                <div class="form-group">
                    <label for="code">Raw Code</label>
                    <textarea id="code" name="code" class="form-control" required
                        placeholder="Paste your clean code here..."></textarea>
                </div>

                <button type="submit" class="btn btn-primary">
                    <i class="fa-solid fa-cloud-arrow-up"></i> Save Snippet
                </button>
            </form>
        </div>

        <div class="list-section-title">
            <i class="fa-solid fa-layer-group"></i>
            Library Overview
            <span class="count-badge" id="snippet-count">0</span>
        </div>

        <div id="admin-snippets-list" class="admin-list"></div>

    </main>

    <script src="main.js"></script>
    <?php endif; ?>

</body>
</html>
