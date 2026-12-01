// These values persist across pages in this browser; the username is demo state,
// not proof of identity, and the password is never stored.
const USERNAME_STORAGE_KEY = 'pc-price-check-username';
const THEME_STORAGE_KEY = 'pc-price-check-theme';

// DOM events coordinate demo account state and a persistent light/dark preference.
document.addEventListener('DOMContentLoaded', function() {
    const loginLink = document.querySelector('nav a[href*="LoginPage.html"]');
    const loginForm = document.querySelector('#loginForm');
    const usernameInput = document.querySelector('#username');
    const loginHeading = loginForm && document.querySelector('main.panel h1');
    const loginStatus = document.querySelector('#login-status');
    let accountMenuContainer = null;
    let accountToggle = null;
    let themeButton = null;

    function setTheme(theme) {
        // The root data attribute drives CSS variables; storage keeps the choice on later visits.
        document.documentElement.dataset.theme = theme;
        localStorage.setItem(THEME_STORAGE_KEY, theme);
        if (themeButton) {
            themeButton.textContent = theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode';
            themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
        }
    }

    // Restore the saved preference before rendering account controls.
    document.documentElement.dataset.theme =
        localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';

    function closeAccountMenu() {
        if (!accountMenuContainer) {
            return;
        }
        const menu = accountMenuContainer.querySelector('.account-menu');
        menu.hidden = true;
        accountToggle.setAttribute('aria-expanded', 'false');
    }

    function showAccountMenu(username) {
        if (!loginLink || !loginLink.parentElement) {
            return;
        }

        // Replace the login link with page-wide account controls when a username exists.
        accountMenuContainer = document.createElement('div');
        accountMenuContainer.className = 'account-menu-container';

        accountToggle = document.createElement('button');
        accountToggle.type = 'button';
        accountToggle.className = 'account-menu-toggle';
        accountToggle.textContent = username;
        accountToggle.setAttribute('aria-expanded', 'false');
        accountToggle.setAttribute('aria-controls', 'account-menu');
        accountToggle.setAttribute('aria-label', `Account settings for ${username}`);
        if (loginLink.hasAttribute('aria-current')) {
            accountToggle.setAttribute('aria-current', loginLink.getAttribute('aria-current'));
        }

        const menu = document.createElement('div');
        menu.id = 'account-menu';
        menu.className = 'account-menu';
        menu.hidden = true;

        themeButton = document.createElement('button');
        themeButton.type = 'button';
        themeButton.setAttribute('aria-pressed',
            String(document.documentElement.dataset.theme === 'dark'));

        const logoutButton = document.createElement('button');
        logoutButton.type = 'button';
        logoutButton.textContent = 'Log out';

        menu.append(themeButton, logoutButton);
        accountMenuContainer.append(accountToggle, menu);
        loginLink.parentElement.replaceChild(accountMenuContainer, loginLink);
        setTheme(document.documentElement.dataset.theme);

        accountToggle.addEventListener('click', function() {
            // Keep the visual menu state and its accessible expanded state in sync.
            const isExpanded = accountToggle.getAttribute('aria-expanded') === 'true';
            accountToggle.setAttribute('aria-expanded', String(!isExpanded));
            menu.hidden = isExpanded;
        });

        themeButton.addEventListener('click', function() {
            setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
        });

        logoutButton.addEventListener('click', function() {
            localStorage.removeItem(USERNAME_STORAGE_KEY);
            if (loginForm) {
                loginForm.reset();
            }
            renderLoginState();
        });
    }

    function renderLoginState() {
        // One renderer keeps the navigation and login page consistent with stored state.
        const username = localStorage.getItem(USERNAME_STORAGE_KEY);
        if (username) {
            if (accountMenuContainer) {
                accountToggle.textContent = username;
                accountToggle.setAttribute('aria-label', `Account settings for ${username}`);
            } else {
                showAccountMenu(username);
            }
        } else if (accountMenuContainer) {
            accountMenuContainer.parentElement.replaceChild(loginLink, accountMenuContainer);
            loginLink.textContent = 'Login Page';
            accountMenuContainer = null;
            accountToggle = null;
            themeButton = null;
        }

        if (loginForm) {
            loginForm.hidden = Boolean(username);
        }
        if (loginHeading) {
            loginHeading.textContent = username ? 'Account Settings' : 'Login';
        }
        if (loginStatus) {
            loginStatus.hidden = !username;
            loginStatus.textContent = username
                ? `Signed in as ${username}. Use the username menu to change settings or log out.`
                : '';
        }
    }

    document.addEventListener('click', function(event) {
        // Close the menu after outside clicks so it does not obstruct other controls.
        if (accountMenuContainer && !accountMenuContainer.contains(event.target)) {
            closeAccountMenu();
        }
    });

    document.addEventListener('keydown', function(event) {
        // Escape closes the menu and returns focus to its toggle for keyboard users.
        if (event.key === 'Escape' && accountMenuContainer) {
            closeAccountMenu();
            accountToggle.focus();
        }
    });

    renderLoginState();

    if (loginForm && usernameInput) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const username = usernameInput.value.trim();
            if (!username) {
                alert('Enter a username.');
                return;
            }

            // Only the demo username is persisted; the password field is discarded on reset.
            localStorage.setItem(USERNAME_STORAGE_KEY, username);
            loginForm.reset();
            renderLoginState();
        });
    }
});
