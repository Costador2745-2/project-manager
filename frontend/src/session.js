// A sessão tem o formato { token, user } devolvido por POST /auth/login.
const KEY = "session";

export function getSession() {
  return JSON.parse(localStorage.getItem(KEY));
}

export function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}
