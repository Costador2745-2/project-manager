import { getSession } from "./session";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(method, path, body) {
  const headers = { Accept: "application/json" };
  const session = getSession();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new Error("Não foi possível contactar o servidor.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Erro HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const register = (user) => request("POST", "/users", user);
export const login = (email, password) => request("POST", "/auth/login", { email, password });

export const getProjects = () => request("GET", "/projects");
export const getProject = (id) => request("GET", `/projects/${id}`);
export const createProject = (name, teamId = null) => request("POST", "/projects", { name, teamId });
export const updateProject = (id, name) => request("PUT", `/projects/${id}`, { name });
export const deleteProject = (id) => request("DELETE", `/projects/${id}`);

export const getTeams = () => request("GET", "/teams");
export const getTeam = (id) => request("GET", `/teams/${id}`);
export const createTeam = (team) => request("POST", "/teams", team);
export const updateTeam = (id, team) => request("PUT", `/teams/${id}`, team);
export const deleteTeam = (id) => request("DELETE", `/teams/${id}`);
export const addTeamMember = (id, email) => request("POST", `/teams/${id}/members`, { email });
export const removeTeamMember = (id, userId) => request("DELETE", `/teams/${id}/members/${userId}`);

export const getProjectTasks = (projectId) => request("GET", `/projects/${projectId}/tasks`);
export const createTask = (projectId, task) => request("POST", `/projects/${projectId}/tasks`, task);
export const updateTask = (projectId, taskId, patch) => request("PUT", `/projects/${projectId}/tasks/${taskId}`, patch);
export const deleteTask = (projectId, taskId) => request("DELETE", `/projects/${projectId}/tasks/${taskId}`);
