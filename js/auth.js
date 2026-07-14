// Simple client-side auth simulation using localStorage.
// Mirrors the logic implemented server-side in java/App.java for reference/demo purposes.

const USERS_KEY = "busgo_users";
const SESSION_KEY = "busgo_session";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, name: user.name }));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = "index.html";
    return null;
  }
  return session;
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("regError");

    if (password.length < 6) {
      errorEl.textContent = "Password must be at least 6 characters.";
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
      errorEl.textContent = "An account with this email already exists.";
      return;
    }

    users.push({ name, email, password });
    saveUsers(users);
    setSession({ name, email });
    window.location.href = "dashboard.html";
  });
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("loginError");

    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);

    if (!user) {
      errorEl.textContent = "Invalid email or password.";
      return;
    }

    setSession(user);
    window.location.href = "dashboard.html";
  });
}

// ---------- LOGOUT / GREETING (shared across app pages) ----------
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "index.html";
  });
}

const greetingEl = document.getElementById("userGreeting");
if (greetingEl) {
  const session = requireAuth();
  if (session) {
    greetingEl.textContent = `Hi, ${session.name.split(" ")[0]}`;
  }
}
